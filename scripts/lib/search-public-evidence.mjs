// Public observations only: inventory and redirect checks never infer index coverage.
const decode = text => text.replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&apos;/g, "'");
export async function sitemapInventory(root, { fetchImpl = fetch, maxDocuments = 20 } = {}) {
  const pending = [root], seen = new Set(), urls = new Set(), documents = [], errors = [];
  let duplicates = 0;
  while (pending.length && seen.size < maxDocuments) {
    const url = pending.shift(); if (seen.has(url)) continue; seen.add(url);
    try {
      if (new URL(url).origin !== new URL(root).origin) throw Error('OUT_OF_SCOPE_SITEMAP');
      const response = await fetchImpl(url, { redirect: 'manual', signal: AbortSignal.timeout(15000) });
      documents.push({ url, http: response.status });
      if (response.status !== 200) { await response.body?.cancel(); errors.push({ url, code: 'HTTP_' + response.status }); continue; }
      const xml = await response.text();
      const locations = [...xml.matchAll(/<loc\b[^>]*>\s*([^<]+)\s*<\/loc>/gi)].map(match => decode(match[1].trim()));
      if (/<sitemapindex\b/i.test(xml)) pending.push(...locations);
      else if (/<urlset\b/i.test(xml)) for (const location of locations) {
        const parsed = new URL(location);
        if (!['https:', 'http:'].includes(parsed.protocol)) throw Error('INVALID_URL');
        if (urls.has(location)) duplicates++; else urls.add(location);
      }
      else errors.push({ url, code: 'INVALID_SITEMAP_XML' });
    } catch (error) { errors.push({ url, code: ['OUT_OF_SCOPE_SITEMAP', 'INVALID_URL'].includes(error.message) ? error.message : 'WEB_FETCH_LIMITATION' }); }
  }
  if (pending.some(url => !seen.has(url))) errors.push({ code: 'DOCUMENT_LIMIT' });
  const complete = errors.length === 0;
  const nonCanonicalUrls = [...urls].filter(url => new URL(url).origin !== new URL(root).origin);
  return { http: documents[0]?.http ?? 0, status: complete ? 'COMPLETE' : 'INCOMPLETE', urlCount: complete ? urls.size : null, observedUniqueUrlCount: urls.size, duplicateEntries: duplicates, nonCanonicalUrls, documents, errors, urls: [...urls].sort(), indexPercentage: null, scope: 'PUBLIC_SITEMAP_INVENTORY_NOT_SUBMISSION_DEPLOYMENT_OR_INDEX_PROOF' };
}
export async function observeRedirect(url, method, { fetchImpl = fetch } = {}) {
  const expected = new URL(url); expected.hostname = 'stripunion.com'; expected.protocol = 'https:';
  try {
    const response = await fetchImpl(url, { method, redirect: 'manual', signal: AbortSignal.timeout(8000) });
    const location = response.headers.get('location');
    let resolved = null; try { if (location) resolved = new URL(location, url).href; } catch { /* invalid Location is a failed observation */ }
    await response.body?.cancel();
    return { url, method, status: response.status, location, expectedLocation: expected.href, pathAndQueryPreserved: resolved === expected.href, accepted: response.status === 301 && resolved === expected.href };
  } catch { return { url, method, status: 0, accepted: null, classification: 'WEB_FETCH_LIMITATION' }; }
}

// Manual bounded chains expose Hostinger HTTPS hops without weakening acceptance.
export async function observeRedirectChain(url, method, { fetchImpl = fetch, maxHops = 5 } = {}) {
  const expected = new URL(url); expected.protocol = 'https:'; if (expected.hostname === 'www.stripunion.com') expected.hostname = 'stripunion.com';
  const chain = []; const seen = new Set(); let current = url; let failure = null;
  for (let i = 0; i <= maxHops; i++) {
    if (seen.has(current)) { failure = 'REDIRECT_LOOP'; break; } seen.add(current);
    try {
      const parsed = new URL(current);
      if (!['stripunion.com', 'www.stripunion.com', 'blog.stripunion.com'].includes(parsed.hostname) || !['http:', 'https:'].includes(parsed.protocol)) { failure = 'OUT_OF_SCOPE_REDIRECT'; break; }
      const response = await fetchImpl(current, { method, redirect: 'manual', signal: AbortSignal.timeout(10000) });
      const location = response.headers.get('location');
      let canonical = null;
      if (method === 'GET' && response.status === 200) { const html = await response.text(); canonical = html.match(/rel=["']canonical["'][^>]*href=["']([^"']+)/i)?.[1] || null; } else await response.body?.cancel();
      chain.push({ url: current, status: response.status, location, canonical });
      if (![301, 302, 303, 307, 308].includes(response.status) || !location) break;
      current = new URL(location, current).href;
      if (i === maxHops) failure = 'HOP_LIMIT';
    } catch { failure = 'WEB_FETCH_LIMITATION'; break; }
  }
  const redirects = chain.filter(row => [301, 302, 303, 307, 308].includes(row.status));
  const final = chain.at(-1);
  let direct301 = false; try { direct301 = chain[0]?.status === 301 && new URL(chain[0]?.location || url, url).href === expected.href; } catch {}
  return { url, method, expectedLocation: expected.href, chain, failure, redirectCount: redirects.length, direct301,
    convergedToExpectedUrl: failure ? null : final?.url === expected.href, allRedirectsPermanent: redirects.every(row => row.status === 301), finalStatus: final?.status ?? null };
}
