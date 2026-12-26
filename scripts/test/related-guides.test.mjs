import test from 'node:test';
import assert from 'node:assert/strict';
import { relatedGuides } from '../../src/lib/related-guides.mjs';

const list = Array.from({ length: 10 }, (_, i) => ({ slug: 'a' + i, categorySlug: 'a' }))
  .concat([{ slug: 'b0', categorySlug: 'b' }, { slug: 'b1', categorySlug: 'b' }]);

test('picks neighbours on both sides, wrapping, same category only', () => {
  assert.deepEqual(relatedGuides(list, list[0]).map((g) => g.slug).sort(), ['a1', 'a2', 'a3', 'a7', 'a8', 'a9']);
  assert.ok(relatedGuides(list, list[0]).every((g) => g.categorySlug === 'a'));
});
test('every guide gets six inbound links in a ring', () => {
  const inbound = {};
  for (const g of list.filter((x) => x.categorySlug === 'a')) for (const r of relatedGuides(list, g)) inbound[r.slug] = (inbound[r.slug] || 0) + 1;
  assert.ok(Object.values(inbound).every((n) => n === 6));
});
test('tiny categories never link a guide to itself or duplicate', () => {
  const r = relatedGuides(list, list[10]);
  assert.deepEqual(r.map((g) => g.slug), ['b1']);
});
