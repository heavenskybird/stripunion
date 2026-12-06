import test from 'node:test';
import assert from 'node:assert/strict';
import { pageEvidence, overlapDiagnostics, indexingDiagnostics } from '../lib/search-integrity-diagnostics.mjs';
const url = 'https://stripunion.com/guides/a/';
test('title overlaps expose distinct prose and source-window page scope without claiming indexing', () => {
  const pages = [pageEvidence(url, '<title>Same</title><link href="'+url+'" rel="canonical"><main><h1>Safety</h1>alpha beta</main>'), pageEvidence(url+'b/', '<title>Same</title><main><h1>Safety</h1>alpha gamma</main>')];
  const report = overlapDiagnostics(pages, { siteUrl: 'sc-domain:stripunion.com', startDate: '2026-11-01', endDate: '2026-11-30', collectedAt: '2026-12-01T00:00:00Z', pageRows: [{ page: url, date: '2026-11-20', impressions: 4, clicks: 1 }, { page: url, date: '2026-12-01', impressions: 100 }] });
  assert.equal(report.collisionGroups.length, 1); assert.equal(report.collisionGroups[0].pairs[0].identicalMainText, false); assert.equal(report.collisionGroups[0].pairs[0].mainTokenJaccard, .5); assert.equal(report.collisionGroups[0].pageObservations[0].impressions, 4); assert.equal(report.collisionGroups[0].pageObservations[1].interpretation, 'NO_RETURNED_ROWS_NOT_PROOF_OF_NOT_INDEXED'); assert.equal(report.canonicalIssues.length, 1);
});
test('missing indexing export stays unknown rather than zero indexed', () => { const report = indexingDiagnostics(); assert.equal(report.categories.NOT_FOUND.observedRows, null); assert.equal(report.indexPercentage, null); });
test('inspection categories remain a dated returned sample including exclusions and mismatches', () => {
  const rows = ['Discovered - currently not indexed', 'Crawled - currently not indexed', 'Redirect error', 'Excluded by noindex tag', 'Not found (404)', 'Duplicate, Google chose different canonical', 'Indexed'].map((category, i) => ({ url: url+i, category }));
  const report = indexingDiagnostics({ source: 'GSC_UI_EXPORT', property: 'sc-domain:stripunion.com', sourceAsOf: '2026-12-06', rows });
  for (const category of ['DISCOVERED_NOT_INDEXED','CRAWLED_NOT_INDEXED','REDIRECT_ERROR','NOINDEX','NOT_FOUND','CANONICAL_MISMATCH','INDEXED']) assert.equal(report.categories[category].observedRows, 1);
  assert.equal(report.status, 'SAMPLE_ONLY'); assert.equal(report.indexPercentage, null);
});
test('export strips query privacy, rejects other hosts and respects URL-prefix property', () => {
  const report = indexingDiagnostics({ property: 'https://blog.stripunion.com/', sourceAsOf: '2026-12-06', rows: [{ url: url, category: 'NOT_FOUND' }, { url: 'https://blog.stripunion.com/post/?private=token', category: 'NOT_FOUND' }, { url: 'https://evil.example/secret', category: 'INDEXED' }] });
  assert.equal(report.rejectedRows, 2); assert.deepEqual(report.categories.NOT_FOUND.sampleUrls, ['https://blog.stripunion.com/post/']); assert.equal(JSON.stringify(report).includes('token'), false);
  assert.throws(() => indexingDiagnostics({ rows: [] }), /METADATA/);
});

test('expected alternate canonical and page redirects remain separate from errors', () => {
  const report = indexingDiagnostics({ property: 'sc-domain:stripunion.com', sourceAsOf: '2026-12-06', rows: [
    { url, coverageState: 'Alternate page with proper canonical tag' }, { url, coverageState: 'Page with redirect' },
    { url, coverageState: 'Submitted and indexed' }, { url, coverageState: 'URL is unknown to Google' }
  ] });
  for (const category of ['EXCLUDED_ALTERNATE','REDIRECTED','INDEXED','UNKNOWN']) assert.equal(report.categories[category].observedRows, 1);
  assert.equal(report.categories.REDIRECT_ERROR.observedRows, 0); assert.equal(report.categories.CANONICAL_MISMATCH.observedRows, 0);
});
