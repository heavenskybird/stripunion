import test from 'node:test';
import assert from 'node:assert/strict';
import { searchCanonical } from '../../src/config/search-canonical.mjs';

test('page paths converge to the slash URL the host actually serves', () => {
  for (const slug of ['stripchat-alternatives', 'stripchat-app', 'livejasmin', 'chaturbate-alternatives', 'xhamster',
    'avcams', 'stripchat-pricing', 'how-stripchat-tokens-work', 'best-live-cam-sites', 'live-cams', 'guides']) {
    assert.equal(searchCanonical('/' + slug), '/' + slug + '/');
    assert.equal(searchCanonical('/' + slug + '/'), '/' + slug + '/');
  }
});

test('guide canonical ends at the observed production redirect destination', () => {
  assert.equal(searchCanonical('/guides/example'), '/guides/example/');
  assert.equal(searchCanonical('/guides/example/'), '/guides/example/');
});

test('root, files, absolute URLs, queries and deeper paths are untouched', () => {
  for (const p of ['/', '/robots.txt', '/sitemap.xml', 'https://stripunion.com/unrelated', '/guides/a/b', '/guides/example?x=1', '/a//b']) {
    assert.equal(searchCanonical(p), p);
  }
});
