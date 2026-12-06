// Private, read-only report request matching the provider UI's external API link.
import fs from 'node:fs/promises';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { privateStatisticsRoot } from './stripcash.mjs';

const ENDPOINT = 'https://api.stripcash.com/external/v1/user/statistics';
const GROUPS = Object.freeze(['groupDay', 'groupCampaign', 'groupSource', 'p1', 'p2']);
const DAY = 86400000;
const MAX_RESPONSE_BYTES = 16 * 1024 * 1024;
const validDate = value => typeof value === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(value) &&
  Number.isFinite(Date.parse(value)) && new Date(value).toISOString().slice(0, 10) === value;

export function buildGroupedStatisticsQuery({ from, to } = {}) {
  // The UI's Last 90d selection supplied a start/end difference of 90 calendar days.
  if (!validDate(from) || !validDate(to) || to < from || Date.parse(to) - Date.parse(from) > 90 * DAY) {
    throw Error('STRIPCASH_GROUPED_WINDOW_INVALID');
  }
  const query = new URLSearchParams();
  query.set('filters[includeImpressions]', 'true');
  query.set('filters[includeClicks]', 'true');
  query.set('filters[from]', from);
  query.set('filters[to]', to);
  GROUPS.forEach((group, index) => query.set('groups[' + index + ']', group));
  return { query, requestedWindow: { from, to, groups: [...GROUPS], includeImpressions: true,
    includeClicks: true, timezone: 'UNKNOWN_PROVIDER_ACCOUNT_TIMEZONE', status: 'REQUESTED_NOT_PROVIDER_VALIDATED' } };
}

export async function fetchGroupedStatistics({ from, to, token, env = process.env, fetchImpl = fetch } = {}) {
  if (env.GITHUB_ACTIONS || env.CI) throw Error('STRIPCASH_GROUPED_PRIVATE_EXECUTION_ONLY');
  const { query, requestedWindow } = buildGroupedStatisticsQuery({ from, to });
  if (typeof token !== 'string' || !token.trim()) throw Error('STRIPCASH_STATS_API_TOKEN_REQUIRED');
  const url = new URL(ENDPOINT);
  url.search = query.toString();
  let response;
  try {
    response = await fetchImpl(url, { method: 'GET', headers: {
      Authorization: 'Bearer ' + token.trim(), Accept: 'application/json'
    }, redirect: 'error', signal: AbortSignal.timeout(30000) });
  } catch { throw Error('STRIPCASH_GROUPED_TRANSPORT_FAILURE'); }
  if (!response.ok) throw Error('STRIPCASH_GROUPED_HTTP_' + response.status);
  let payload;
  const reader=response.body?.getReader();
  if(!reader) throw Error('STRIPCASH_GROUPED_INVALID_JSON');
  const chunks=[];let bytes=0;
  try {
    for(;;) {
      const {done,value}=await reader.read();if(done)break;
      bytes+=value.byteLength;
      if(bytes>MAX_RESPONSE_BYTES) {await reader.cancel();throw Error('STRIPCASH_GROUPED_RESPONSE_TOO_LARGE');}
      chunks.push(Buffer.from(value));
    }
    payload=JSON.parse(Buffer.concat(chunks).toString('utf8'));
  } catch(error) {
    throw Error(error?.message==='STRIPCASH_GROUPED_RESPONSE_TOO_LARGE' ? error.message : 'STRIPCASH_GROUPED_INVALID_JSON');
  }
  if (!payload || typeof payload !== 'object' || Array.isArray(payload)) throw Error('STRIPCASH_GROUPED_INVALID_PAYLOAD');
  // Preserve the raw provider response privately; no flattening, summing or inferred period.
  return { source: 'stripcash-grouped-statistics-api', collectedAt: new Date().toISOString(),
    requestedWindow, reportingPeriod: null, reportingPeriodStatus: 'REQUESTED_NOT_PROVIDER_VALIDATED',
    reconciliationStatus: 'UNREVIEWED_PRIVATE_PROVIDER_RESPONSE',
    responseReview:{schema:'UNVERIFIED',pagination:'UNKNOWN_SINGLE_RESPONSE',completeness:'NOT_ESTABLISHED',currency:'UNKNOWN_PROVIDER_SEMANTICS',timezone:'UNKNOWN_PROVIDER_ACCOUNT_TIMEZONE'},
    payload };
}

export async function writePrivateGroupedSnapshot(snapshot, root) {
  // Validate again at write time; exported callers cannot opt into repository output.
  const privateRoot=await privateStatisticsRoot(root);
  const directory=await fs.mkdtemp(path.join(privateRoot,'stripunion-stripcash-grouped-'));
  await fs.chmod(directory,0o700);
  const output=path.join(directory,'snapshot.json');
  await fs.writeFile(output,JSON.stringify(snapshot,null,2)+'\n',{mode:0o600,flag:'wx'});
  return output;
}

async function main() {
  if (process.env.GITHUB_ACTIONS || process.env.CI) throw Error('STRIPCASH_GROUPED_PRIVATE_EXECUTION_ONLY');
  const root = await privateStatisticsRoot();
  const snapshot = await fetchGroupedStatistics({ from: process.env.STRIPCASH_STATS_FROM,
    to: process.env.STRIPCASH_STATS_TO, token: process.env.STRIPCASH_STATS_API_TOKEN });
  const output=await writePrivateGroupedSnapshot(snapshot,root);
  console.log('Private unreviewed grouped response saved outside repository: ' + output);
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  main().catch(error => {
    // Never log provider text, URLs, headers, credentials or raw response.
    const code = String(error?.message || '');
    console.error(/^STRIPCASH_[A-Z0-9_]+$/.test(code) ? code : 'STRIPCASH_GROUPED_PRIVATE_COLLECTION_FAILED');
    process.exitCode = 1;
  });
}
