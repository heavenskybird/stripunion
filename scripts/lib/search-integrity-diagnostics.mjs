import { createHash } from 'node:crypto';
export const categories = ['DISCOVERED_NOT_INDEXED', 'CRAWLED_NOT_INDEXED', 'REDIRECT_ERROR', 'NOINDEX', 'NOT_FOUND', 'CANONICAL_MISMATCH', 'EXCLUDED_ALTERNATE', 'REDIRECTED', 'INDEXED', 'OTHER', 'UNKNOWN'];
const text = html => html.replace(/<(script|style)\b[^>]*>[\s\S]*?<\/\1>/gi, ' ').replace(/<[^>]*>/g, ' ').replace(/&(?:amp|nbsp);/g, ' ').replace(/\s+/g, ' ').trim();
const tokens = value => new Set(value.toLowerCase().match(/[a-z0-9]+/g) || []);
const similarity = (a, b) => { const union = new Set([...a, ...b]); return union.size ? Number(([...a].filter(x => b.has(x)).length / union.size).toFixed(3)) : null; };
export function publicUrl(value) { try { const url = new URL(value); if (url.protocol !== 'https:' || url.username || url.password || !['stripunion.com', 'www.stripunion.com', 'blog.stripunion.com'].includes(url.hostname)) return null; url.search = ''; url.hash = ''; return url.href; } catch { return null; } }
export function pageEvidence(url, html) {
  const main = text(html.match(/<main\b[^>]*>([\s\S]*?)<\/main>/i)?.[1] || '');
  return { url, title: text(html.match(/<title\b[^>]*>([\s\S]*?)<\/title>/i)?.[1] || ''), main, headings: [...html.matchAll(/<h[1-3]\b[^>]*>([\s\S]*?)<\/h[1-3]>/gi)].map(x => text(x[1])).join(' '), canonical: [...html.matchAll(/<link\b[^>]*>/gi)].filter(x => /\brel=["']canonical["']/i.test(x[0])).map(x => x[0].match(/\bhref=["']([^"']+)/i)?.[1] || null) };
}
export function overlapDiagnostics(pages, gsc = null) {
  const groups = new Map(); for (const page of pages) { if (page.title) { const group = groups.get(page.title) || []; group.push(page); groups.set(page.title, group); } }
  const source = gsc ? { property: gsc.siteUrl, startDate: gsc.startDate, endDate: gsc.endDate, collectedAt: gsc.collectedAt, scope: 'OBSERVED_SEARCH_ANALYTICS_PAGE_ROWS_NOT_INDEX_INVENTORY' } : null;
  const rows = gsc?.pageRows || [];
  return { pageCount: pages.length, canonicalIssues: pages.filter(p => p.canonical.length !== 1 || p.canonical[0] !== p.url).map(p => ({ url: p.url, canonical: p.canonical })), gscSource: source,
    collisionGroups: [...groups].filter(([, group]) => group.length > 1).map(([title, group]) => ({ title, urls: group.map(p => p.url), pairs: group.flatMap((a, i) => group.slice(i + 1).map(b => ({ urls: [a.url, b.url], identicalMainText: Boolean(a.main && a.main === b.main), mainTokenJaccard: similarity(tokens(a.main), tokens(b.main)), headingTokenJaccard: similarity(tokens(a.headings), tokens(b.headings)), decision: 'EDITORIAL_REVIEW_REQUIRED_NOT_AUTOMATIC_CONSOLIDATION' }))), pageObservations: group.map(page => { const observed = rows.filter(row => row.page === page.url && row.date >= gsc.startDate && row.date <= gsc.endDate); return { url: page.url, observedRows: observed.length, clicks: observed.reduce((n, r) => n + (Number(r.clicks) || 0), 0), impressions: observed.reduce((n, r) => n + (Number(r.impressions) || 0), 0), interpretation: observed.length ? 'OBSERVED_IN_SOURCE_WINDOW' : 'NO_RETURNED_ROWS_NOT_PROOF_OF_NOT_INDEXED' }; }) })),
    limitation: 'Token overlap is a reproducible lexical review signal, not semantic equivalence, a ranking outcome or permission to merge/delete/redirect pages.' };
}
export function indexCategory(row) {
  const reason = String(row.category || row.coverageState || '').toLowerCase().replace(/_/g, ' ');
  if (/discovered.*not.*index/.test(reason)) return 'DISCOVERED_NOT_INDEXED';
  if (/crawled.*not.*index/.test(reason)) return 'CRAWLED_NOT_INDEXED';
  if (/redirect.*error/.test(reason)) return 'REDIRECT_ERROR';
  if (/page with redirect/.test(reason)) return 'REDIRECTED';
  if (/alternate page with proper canonical/.test(reason)) return 'EXCLUDED_ALTERNATE';
  if (/noindex/.test(reason) || /BLOCKED_BY_META_TAG|BLOCKED_BY_HTTP_HEADER/.test(row.indexingState || '')) return 'NOINDEX';
  if (/not found|404/.test(reason)) return 'NOT_FOUND';
  if (/canonical|duplicate/.test(reason) || (row.googleCanonical && row.userCanonical && row.googleCanonical !== row.userCanonical)) return 'CANONICAL_MISMATCH';
  if (row.verdict === 'PASS' || /^(indexed|submitted and indexed|indexed, not submitted in sitemap)$/.test(reason)) return 'INDEXED';
  if (/unknown|url is unknown to google/.test(reason)) return 'UNKNOWN';
  if (reason) return 'OTHER'; return 'UNKNOWN';
}
export function indexingDiagnostics(evidence = null, { limitPerCategory = 5 } = {}) {
  if (!evidence) return { status: 'UNAVAILABLE', scope: 'NO_URL_INSPECTION_OR_PAGE_INDEXING_EXPORT_SUPPLIED', categories: Object.fromEntries(categories.map(c => [c, { observedRows: null, sampleUrls: [] }])), indexPercentage: null };
  const google = evidence.google;
  const property = google?.property || evidence.property;
  const sourceAsOf = evidence.sourceAsOf || evidence.checkedAt;
  if (!property || !sourceAsOf || !Number.isFinite(Date.parse(sourceAsOf))) throw Error('INDEX_EVIDENCE_SOURCE_METADATA_REQUIRED');
  const rows = google?.inspections || evidence.rows;
  if (!Array.isArray(rows)) throw Error('INDEX_EVIDENCE_ROWS_REQUIRED');
  if (!['sc-domain:stripunion.com', 'https://stripunion.com/', 'https://blog.stripunion.com/'].includes(property)) throw Error('INDEX_EVIDENCE_PROPERTY_OUT_OF_SCOPE');
  const grouped = Object.fromEntries(categories.map(c => [c, { observedRows: 0, sampleUrls: [] }])); let rejectedRows = 0;
  for (const row of rows) { const url = publicUrl(row.url); if (!url || (property.startsWith('https:') && !url.startsWith(property))) { rejectedRows++; continue; } const bucket = grouped[indexCategory(row)]; bucket.observedRows++; if (bucket.sampleUrls.length < limitPerCategory && !bucket.sampleUrls.includes(url)) bucket.sampleUrls.push(url); }
  return { status: 'SAMPLE_ONLY', source: google ? 'URL_INSPECTION_INPUT_NOT_REVALIDATED' : (evidence.source || 'OWNER_SUPPLIED_EXPORT_NOT_REVALIDATED'), property, sourceAsOf, exportedAt: evidence.exportedAt || null, requested: google?.scope?.requested ?? null, providerErrors: google?.errors?.length ?? null, rejectedRows, categories: grouped, indexPercentage: null, scope: 'RETURNED_URL_SAMPLE_NOT_DOMAIN_TOTAL_OR_CURRENT_SITEMAP_DENOMINATOR', note: 'Missing rows/categories do not prove absent problems. Successful sitemap submission is separate from index state. Domain totals may include alternate, redirect and excluded URLs.' };
}
export const evidenceHash = value => createHash('sha256').update(value).digest('hex');
