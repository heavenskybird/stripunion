// Deterministic sibling links: each guide links to the 3 guides after and the
// 3 before it in its category ring, so every guide receives 6 internal links
// and Google can walk the whole category from any entry page.
export function relatedGuides(list, guide, perSide = 3) {
  const ring = list.filter((item) => item.categorySlug === guide.categorySlug);
  const index = ring.findIndex((item) => item.slug === guide.slug);
  if (index < 0 || ring.length < 2) return [];
  const picked = [];
  const seen = new Set([guide.slug]);
  for (let step = 1; step <= perSide; step += 1) {
    for (const offset of [step, -step]) {
      const item = ring[(index + offset + ring.length * 2) % ring.length];
      if (!seen.has(item.slug)) { seen.add(item.slug); picked.push(item); }
    }
  }
  return picked;
}
