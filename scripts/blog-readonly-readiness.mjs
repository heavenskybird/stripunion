// Read-only diagnostic: never imports a publisher, writes CMS state or emits draft content.
import fs from 'node:fs/promises';
import { pathToFileURL } from 'node:url';
import { currentBlogInventory } from './blog-production-cli.mjs';
import { githubBlogJournal } from './blog-production-adapters.mjs';

export async function blogReadonlyReadiness({ inventoryReader = currentBlogInventory,
  journalReader = () => githubBlogJournal({ token: process.env.GH_TOKEN }).read(), now = Date.now() } = {}) {
  const report = { version: 1, checkedAt: new Date(now).toISOString(), mode: 'READ_ONLY',
    publicationEnabled: false, publisherCapability: 'UNVERIFIED_READ_ONLY_INSPECTION', writes: 0, sends: 0, authentication: 'UNVERIFIED', journal: 'UNVERIFIED' };
  try {
    const inventory = await inventoryReader();
    if (inventory.complete !== true || !Array.isArray(inventory.rows)) throw Error('INCOMPLETE');
    const posts = inventory.rows.filter(row => row.destination === 'blog');
    const published = posts.filter(row => row.status === 'publish');
    report.authentication = 'AUTHENTICATED_COMPLETE_INVENTORY';
    report.inventory = { checkedAt: inventory.checkedAt, published: published.length,
      unpublished: posts.length - published.length, astroAndArtifactRows: inventory.rows.length - posts.length,
      latestPublishedAt: published.map(row => row.publishedAt).filter(date => Number.isFinite(Date.parse(date)) && Date.parse(date) <= now).sort().at(-1) || null };
  } catch { report.authentication = 'BLOCKED_AUTH_OR_INCOMPLETE_INVENTORY'; }
  try {
    const snapshot = await journalReader();
    if (snapshot.state?.version !== 1 || !Array.isArray(snapshot.state.entries)) throw Error('INVALID');
    report.journal = 'READABLE';
    report.journalEntries = snapshot.state.entries.length;
    report.heldEntries = snapshot.state.entries.filter(entry => entry.state !== 'confirmed').length;
  } catch { report.journal = 'BLOCKED_MISSING_OR_INVALID_JOURNAL'; }
  report.status = report.authentication === 'AUTHENTICATED_COMPLETE_INVENTORY' && report.journal === 'READABLE'
    ? 'READS_VERIFIED_PUBLICATION_STILL_REQUIRES_REVIEW' : 'BLOCKED';
  return report;
}
if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const report = await blogReadonlyReadiness();
  await fs.mkdir('artifacts/blog-recovery', { recursive: true });
  await fs.writeFile('artifacts/blog-recovery/readiness.json', JSON.stringify(report, null, 2) + '\n');
  console.log(JSON.stringify(report));
  if (report.status === 'BLOCKED') process.exitCode = 1;
}
