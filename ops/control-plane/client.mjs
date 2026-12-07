const tablePattern = /^[a-z_][a-z0-9_]*$/;

function boolEnv(name, fallback = false) {
  const value = process.env[name];
  if (value == null || value === '') return fallback;
  return ['1', 'true', 'yes', 'on'].includes(String(value).toLowerCase());
}

export function controlPlaneConfig() {
  const url = String(process.env.SUPABASE_URL || '').trim().replace(/\/+$/, '');
  const secretKey = String(process.env.SUPABASE_SECRET_KEY || process.env.SUPABASE_SERVICE_ROLE_KEY || '').trim();
  const required = boolEnv('CONTROL_PLANE_REQUIRED', false);

  return {
    url,
    secretKey,
    required,
    configured: Boolean(url && secretKey)
  };
}

function assertTable(table) {
  if (!tablePattern.test(table)) throw new Error('Invalid control-plane table name.');
}

async function request(config, table, rows, onConflict) {
  assertTable(table);
  if (!Array.isArray(rows) || !rows.length) return;

  const query = onConflict ? '?on_conflict=' + encodeURIComponent(onConflict) : '';
  const response = await fetch(config.url + '/rest/v1/' + table + query, {
    method: 'POST',
    headers: {
      apikey: config.secretKey,
      ...(config.secretKey.startsWith('sb_secret_') ? {} : { Authorization: 'Bearer ' + config.secretKey }),
      'Content-Type': 'application/json',
      Prefer: 'resolution=merge-duplicates,return=minimal'
    },
    body: JSON.stringify(rows)
  });

  if (!response.ok) {
    const body = (await response.text()).slice(0, 800);
    throw new Error('Control-plane upsert failed for ' + table + ': HTTP ' + response.status + ' ' + body);
  }
}

export function uniqueUpsertRows(rows, onConflict) {
  if (!onConflict || !Array.isArray(rows)) return { rows, duplicates: 0 };
  const columns = onConflict.split(',').map((key) => key.trim());
  const seen = new Set();
  const unique = [];
  let duplicates = 0;
  for (const row of rows) {
    const identity = columns.map((key) => {
      if (row?.[key] == null || row[key] === '') throw new Error('Missing upsert conflict key: ' + key);
      return String(row[key]);
    });
    const signature = JSON.stringify(identity);
    if (seen.has(signature)) {
      duplicates++;
      continue; // Sorted input preserves highest-priority occurrence.
    }
    seen.add(signature);
    unique.push(row);
  }
  return { rows: unique, duplicates };
}

export async function upsertRows(config, table, rows, onConflict, chunkSize = 100) {
  if (!config?.configured) throw new Error('Control plane is not configured.');
  const prepared = uniqueUpsertRows(rows, onConflict);
  if (prepared.duplicates) {
    console.warn('CONTROL_PLANE_UPSERT_DUPLICATES ' + JSON.stringify({
      table, conflictKey: onConflict, skippedDuplicates: prepared.duplicates
    }));
  }
  for (let index = 0; index < prepared.rows.length; index += chunkSize) {
    await request(config, table, prepared.rows.slice(index, index + chunkSize), onConflict);
  }
}


export async function selectRows(config, table, query = '') {
  assertTable(table);
  if (!config?.configured) throw new Error('Control plane is not configured.');

  const suffix = query ? (query.startsWith('?') ? query : '?' + query) : '';
  const response = await fetch(config.url + '/rest/v1/' + table + suffix, {
    method: 'GET',
    headers: {
      apikey: config.secretKey,
      ...(config.secretKey.startsWith('sb_secret_') ? {} : { Authorization: 'Bearer ' + config.secretKey }),
      Accept: 'application/json'
    }
  });

  if (!response.ok) {
    const body = (await response.text()).slice(0, 800);
    throw new Error('Control-plane read failed for ' + table + ': HTTP ' + response.status + ' ' + body);
  }

  const payload = await response.json();
  if (!Array.isArray(payload)) throw new Error('Control-plane read returned a non-array payload for ' + table + '.');
  return payload;
}

// Complete identity-only reads for mirror diagnostics. Never silently accept a
// server row cap, changing count, repeated identity or incomplete page.
export async function selectAllIdentities(config, table, key, { pageSize = 500, maxRows = 100000, maxPages = 1000, scanTimeoutMs = 60000, fetchImpl = fetch } = {}) {
  assertTable(table);
  assertTable(key);
  if (!config?.configured) throw new Error('Control plane is not configured.');
  if (!Number.isSafeInteger(pageSize) || pageSize < 1 || pageSize > 1000 ||
      !Number.isSafeInteger(maxRows) || maxRows < 1 || maxRows > 100000 ||
      !Number.isSafeInteger(maxPages) || maxPages<1 || maxPages>1000 ||
      !Number.isSafeInteger(scanTimeoutMs) || scanTimeoutMs<1 || scanTimeoutMs>60000) throw new Error('Invalid mirror pagination bounds.');
  const deadline=Date.now()+scanTimeoutMs;
  async function scan() {
    const rows = [];
    const seen = new Set();
    let total = null, pages=0;
    do {
      if(++pages>maxPages || Date.now()>=deadline) throw Error("Mirror scan budget exceeded for "+table);
      const offset = rows.length;
      const params = new URLSearchParams({ select: key, order: key + '.asc', limit: String(pageSize), offset: String(offset) });
      let response;
      try { response = await fetchImpl(config.url + '/rest/v1/' + table + '?' + params, {
        method: 'GET',
        redirect: 'error',
        signal: AbortSignal.timeout(Math.max(1,Math.min(15000,deadline-Date.now()))),
        headers: {
          apikey: config.secretKey,
          ...(config.secretKey.startsWith('sb_secret_') ? {} : { Authorization: 'Bearer ' + config.secretKey }),
          Accept: 'application/json',
          Prefer: 'count=exact'
        }
      });
      } catch {throw Error('Mirror transport failed for '+table);}
      if (!response.ok) throw new Error('Mirror read failed for ' + table + ': HTTP ' + response.status);
      const match = /^(\d+)-(\d+)\/(\d+)$|^\*\/(0)$/.exec(response.headers.get('content-range') || '');
      if (!match) throw new Error('Missing or invalid mirror range for ' + table);
      const observed = Number(match[3] ?? match[4]);
      if (!Number.isSafeInteger(observed) || observed > maxRows || (total !== null && total !== observed)) {
        throw new Error('Mirror count changed or exceeds bounds for ' + table);
      }
      total = observed;
      let page;try {page=await response.json();}catch {throw Error('Invalid mirror JSON for '+table);}
      if(Date.now()>=deadline)throw Error('Mirror scan budget exceeded for '+table);
      if (!Array.isArray(page) || page.length > pageSize ||
          (total === 0 ? page.length !== 0 || match[4] !== '0' :
            !page.length || Number(match[1]) !== offset || Number(match[2]) !== offset + page.length - 1 || offset + page.length > total)) {
        throw new Error('Incomplete mirror page for ' + table);
      }
      for (const row of page) {
        const id = row?.[key];
        if (typeof id !== 'string' || !id || seen.has(id)) throw new Error('Invalid or repeated mirror identity for ' + table);
        seen.add(id);
        rows.push({[key]:id});
      }
    } while (rows.length < total);
    return rows;
  }
  const first=await scan(), second=await scan();
  if(first.length!==second.length || first.some((row,index)=>row[key]!==second[index][key])) throw Error('Mirror identities changed between scans for '+table);
  // Repeated equality detects observed churn; REST requests are not a transactional snapshot.
  return second;
}
