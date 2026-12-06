import test from 'node:test';
import assert from 'node:assert/strict';
import { sitemapInventory, observeRedirect } from '../lib/search-public-evidence.mjs';
const root = 'https://stripunion.com/sitemap.xml';
test('sitemap index documents are not counted as page URLs; duplicate entries are separate', async () => {
  const result = await sitemapInventory(root, { fetchImpl: async url => new Response(url === root ? '<sitemapindex><sitemap><loc>https://stripunion.com/pages.xml</loc></sitemap></sitemapindex>' : '<urlset><url><loc>https://stripunion.com/a?x=1&amp;y=2</loc></url><url><loc>https://stripunion.com/a?x=1&amp;y=2</loc></url></urlset>') });
  assert.equal(result.urlCount, 1); assert.equal(result.duplicateEntries, 1); assert.equal(result.documents.length, 2); assert.equal(result.indexPercentage, null);
});
test('failed or malformed sitemap cannot report a complete zero URL inventory', async () => {
  for (const response of [new Response('denied', { status: 403 }), new Response('<html>error</html>')]) {
    const result = await sitemapInventory(root, { fetchImpl: async () => response });
    assert.equal(result.urlCount, null); assert.equal(result.status, 'INCOMPLETE');
  }
});
test('sitemap traversal is bounded and refuses external documents', async () => {
  const result = await sitemapInventory(root, { fetchImpl: async () => new Response('<sitemapindex><loc>https://other.example/sitemap.xml</loc></sitemapindex>') });
  assert.equal(result.urlCount, null); assert.equal(result.errors[0].code, 'OUT_OF_SCOPE_SITEMAP');
});
test('www acceptance requires actual 301 and exact path and query for GET and HEAD', async () => {
  const url = 'https://www.stripunion.com/guide/?utm_source=a&test=1';
  for (const method of ['GET', 'HEAD']) {
    const good = await observeRedirect(url, method, { fetchImpl: async (_, options) => { assert.equal(options.redirect, 'manual'); assert.equal(options.method, method); return new Response(null, { status: 301, headers: { location: 'https://stripunion.com/guide/?utm_source=a&test=1' } }); } });
    assert.equal(good.accepted, true);
    const lost = await observeRedirect(url, method, { fetchImpl: async () => new Response(null, { status: 301, headers: { location: 'https://stripunion.com/guide/' } }) }); assert.equal(lost.accepted, false);
    const duplicate = await observeRedirect(url, method, { fetchImpl: async () => new Response(null) }); assert.equal(duplicate.accepted, false);
  }
});
test('transport failure is unknown redirect acceptance, not production failure', async () => {
  const result = await observeRedirect(root, 'GET', { fetchImpl: async () => { throw Error('private transport detail'); } }); assert.equal(result.accepted, null); assert.equal(result.classification, 'WEB_FETCH_LIMITATION');
});

test('foreign sitemap page origins remain visible and HTTP www expects HTTPS apex', async () => {
  const sitemap = await sitemapInventory(root, { fetchImpl: async () => new Response('<urlset><loc>https://www.stripunion.com/a</loc></urlset>') });
  assert.deepEqual(sitemap.nonCanonicalUrls, ['https://www.stripunion.com/a']);
  const redirect = await observeRedirect('http://www.stripunion.com/a?x=1', 'HEAD', { fetchImpl: async () => new Response(null, { status: 301, headers: { location: 'https://stripunion.com/a?x=1' } }) });
  assert.equal(redirect.accepted, true);
});

test('bounded chains distinguish direct apex redirect from Hostinger preliminary HTTPS hop', async () => {
  const { observeRedirectChain } = await import('../lib/search-public-evidence.mjs');
  const source = 'http://www.stripunion.com/a%20b/?x=1&x=2';
  const responses = [new Response(null, { status: 301, headers: { location: 'https://www.stripunion.com/a%20b/?x=1&x=2' } }), new Response(null, { status: 301, headers: { location: 'https://stripunion.com/a%20b/?x=1&x=2' } }), new Response('missing', { status: 404 })];
  const result = await observeRedirectChain(source, 'HEAD', { fetchImpl: async () => responses.shift() });
  assert.equal(result.direct301, false); assert.equal(result.convergedToExpectedUrl, true); assert.equal(result.redirectCount, 2); assert.equal(result.finalStatus, 404); assert.equal(result.allRedirectsPermanent, true);
});
test('chain observation stops on loops and foreign hosts without following them', async () => {
  const { observeRedirectChain } = await import('../lib/search-public-evidence.mjs');
  let calls = 0;
  const result = await observeRedirectChain('https://www.stripunion.com/', 'GET', { fetchImpl: async () => { calls++; return new Response(null, { status: 301, headers: { location: 'https://foreign.example/' } }); } });
  assert.equal(result.failure, 'OUT_OF_SCOPE_REDIRECT'); assert.equal(result.convergedToExpectedUrl, null); assert.equal(calls, 1);
});

test('Blog control preserves its own host and malformed redirects remain bounded evidence', async () => {
  const { observeRedirectChain } = await import('../lib/search-public-evidence.mjs');
  const blog = await observeRedirectChain('https://blog.stripunion.com/?x=1', 'HEAD', { fetchImpl: async () => new Response(null) });
  assert.equal(blog.convergedToExpectedUrl, true); assert.equal(blog.expectedLocation, 'https://blog.stripunion.com/?x=1');
  const bad = await observeRedirectChain('https://www.stripunion.com/', 'HEAD', { fetchImpl: async () => new Response(null, { status: 301, headers: { location: 'http://[' } }) });
  assert.equal(bad.direct301, false); assert.equal(bad.convergedToExpectedUrl, null);
});
