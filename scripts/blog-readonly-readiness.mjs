// Read-only diagnostic: never imports a publisher, writes CMS state or emits draft content.
import fs from 'node:fs/promises';
import { pathToFileURL } from 'node:url';
import { currentBlogInventory } from './blog-production-cli.mjs';
import { githubBlogJournal } from './blog-production-adapters.mjs';

// Capability declarations are read-only evidence, never an end-to-end write test.
export async function readBlogPublisherPrerequisites({ env = process.env, fetchImpl = fetch } = {}) {
  const reviewers = String(env.BLOG_AUTHORIZED_REVIEWERS || '').split(',').map(s => s.trim().toLowerCase()).filter(Boolean);
  const result = { capability: 'UNVERIFIED_READ_ONLY_INSPECTION', publishPosts: null, editPosts: null,
    operatorEnabled: env.BLOG_OPERATOR_PUBLISH_ENABLED === 'true',
    reviewerAllowlistConfigured: reviewers.length > 0,
    currentActorAllowlisted: Boolean(env.GITHUB_ACTOR && reviewers.includes(env.GITHUB_ACTOR.toLowerCase())),
    journalWriteCapability: 'UNVERIFIED_NO_WRITE_ATTEMPT', publicationTested: false };
  if (!env.WP_USERNAME || !env.WP_APP_PASSWORD) return result;
  try {
    const response = await fetchImpl('https://blog.stripunion.com/wp-json/wp/v2/users/me?context=edit&_fields=capabilities', {
      method: 'GET', redirect: 'error', signal: AbortSignal.timeout(20000), headers: {
        authorization: 'Basic ' + Buffer.from(env.WP_USERNAME + ':' + env.WP_APP_PASSWORD.replace(/\s+/g, '')).toString('base64') } });
    if (!response.ok) return result;
    if (Number(response.headers.get('content-length')) > 65536) return result;
    const reader = response.body.getReader(); let size = 0; const chunks = [];
    try {
      while (true) { const { done, value } = await reader.read(); if (done) break;
        size += value.byteLength; if (size > 65536) { await reader.cancel(); return result; } chunks.push(Buffer.from(value)); }
    } finally { reader.releaseLock(); }
    const capabilities = JSON.parse(Buffer.concat(chunks).toString('utf8')).capabilities;
    if (!capabilities || typeof capabilities !== 'object' || Array.isArray(capabilities)) return result;
    result.publishPosts = capabilities.publish_posts === true;
    result.editPosts = capabilities.edit_posts === true;
    result.capability = result.publishPosts ? 'PUBLISH_POSTS_REPORTED_NOT_WRITE_TESTED' : 'PUBLISH_POSTS_NOT_REPORTED';
  } catch { /* Do not expose provider bodies, identity, credentials or secret-bearing errors. */ }
  return result;
}

export async function blogReadonlyReadiness({ inventoryReader = currentBlogInventory,
  prerequisiteReader = readBlogPublisherPrerequisites,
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
  try { report.publisherPrerequisites = await prerequisiteReader();
    report.publisherCapability = report.publisherPrerequisites.capability;
  } catch { report.publisherPrerequisites = { capability: 'UNVERIFIED_READ_ONLY_INSPECTION', publicationTested: false }; }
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
