import test from 'node:test';
import assert from 'node:assert/strict';
import { gateBlogArticle, insertCtas, paidExitCount } from '../blog-auto-gates.mjs';

const filler = (n) => Array.from({ length: n }, (_, i) => `word${i}`).join(' ');
const good = () => ({
  title: 'Best Sites Like Example for Decision Makers',
  excerpt: 'A practical comparison of how to choose between options and decide when you are ready to act today.',
  content: '<h2>One</h2><p>' + filler(200) + '</p><h2>Two</h2><p>' + filler(200) + '</p>[[CTA_MID]]<h2>Three</h2><p>' + filler(200) +
    '</p><h2>How to choose</h2><p>' + filler(200) + '</p><h2>FAQ</h2><p>' + filler(200) + '</p>[[CTA_END]]'
});

test('a complete article passes', () => assert.deepEqual(gateBlogArticle(good(), { slug: 'a-b' }).reasons, []));
test('missing CTA placeholder, claims, explicit and unplanned links are blocked', () => {
  const a = good(); a.content = a.content.replace('[[CTA_END]]', '');
  assert.ok(gateBlogArticle(a).reasons.includes('CTA_END_PLACEHOLDER'));
  const b = good(); b.content += '<p>Earn $50 guaranteed</p>';
  assert.ok(gateBlogArticle(b).reasons.includes('UNSUPPORTED_CLAIM_PATTERN'));
  const c = good(); c.content += '<p>hardcore sex</p>';
  assert.ok(gateBlogArticle(c).reasons.includes('EXPLICIT_LANGUAGE'));
  const d = good(); d.content += '<a href="https://evil.example">x</a>';
  assert.ok(gateBlogArticle(d).reasons.includes('UNSAFE_OR_UNPLANNED_HTML'));
  const e = good(); e.content += '<p>teen</p>';
  assert.ok(gateBlogArticle(e).reasons.includes('MINOR_RELATED_TERM'));
});
test('too short is blocked', () => assert.ok(gateBlogArticle({ ...good(), content: '<h2>a</h2>[[CTA_MID]][[CTA_END]]' }).reasons.some(r => r.startsWith('WORD_COUNT'))));
test('CTA insertion creates two labelled paid exits and a disclosure', () => {
  const build = ({ placement }) => ({ url: `https://go.whitetrafsa.com/?p2=${placement}` });
  const html = insertCtas(good().content, { slug: 'a-b', build, rel: 'sponsored nofollow noopener noreferrer' });
  assert.equal(paidExitCount(html), 2);
  assert.ok(!/\[\[CTA/.test(html) && /Paid link/.test(html) && /Disclosure/.test(html) && /rel="sponsored nofollow/.test(html));
});
