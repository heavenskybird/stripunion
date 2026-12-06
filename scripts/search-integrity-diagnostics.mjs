import fs from 'node:fs/promises';
import path from 'node:path';
import { reviewedIntentEvidence, historicalIndexingEvidence } from './lib/search-intent-review.mjs';
import { overlapDiagnostics, pageEvidence, indexingDiagnostics, evidenceHash } from './lib/search-integrity-diagnostics.mjs';
const option = name => { const i = process.argv.indexOf(name); return i < 0 ? null : process.argv[i + 1]; };
const dist = option('--dist') || 'dist';
const output = option('--output') || 'artifacts/search-growth/integrity-diagnostics.json';
const xml = await fs.readFile(path.join(dist, 'sitemap.xml'), 'utf8');
const urls = [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map(x => x[1]);
const pages = [];
for (const url of urls) { const u = new URL(url); if (u.origin !== 'https://stripunion.com') throw Error('NONCANONICAL_SITEMAP_ORIGIN'); const file = path.join(dist, decodeURIComponent(u.pathname), 'index.html'); pages.push(pageEvidence(url, await fs.readFile(file, 'utf8'))); }
const raw = 'ops/seo-data-layer/data/raw';
let gscPath = option('--gsc-snapshot');
if (!gscPath) for (const date of (await fs.readdir(raw)).sort().reverse()) { try { await fs.access(path.join(raw, date, 'gsc.json')); gscPath = path.join(raw, date, 'gsc.json'); break; } catch {} }
const gsc = gscPath ? JSON.parse(await fs.readFile(gscPath, 'utf8')) : null;
const input = option('--index-evidence') || option('--gsc-export');
const bytes = input ? await fs.readFile(input, 'utf8') : null;
const registry = JSON.parse(await fs.readFile('ops/seo-data-layer/config/intent-overlap-review.json', 'utf8'));
const sources = new Map();
for (const cluster of registry.clusters) for (const member of cluster.members) {
  try { const bytes = await fs.readFile('src/data/guides/' + member.slug + '.js'); const data = (await import(new URL('../src/data/guides/' + member.slug + '.js', import.meta.url))).default; sources.set(member.slug, { bytes, data }); } catch (error) { if (error.code !== 'ENOENT' && error.code !== 'ERR_MODULE_NOT_FOUND') throw error; }
}
const historical = JSON.parse(await fs.readFile('docs/audits/2026-11-12/search-first/index-evidence.json', 'utf8'));
const result = { intentReview: reviewedIntentEvidence(registry, sources, gsc), historicalIndexing: historicalIndexingEvidence(historical), checkedAt: new Date().toISOString(), compiled: overlapDiagnostics(pages, gsc), indexing: indexingDiagnostics(bytes ? JSON.parse(bytes) : null), evidenceSha256: bytes ? evidenceHash(bytes) : null, writes: 'LOCAL_DIAGNOSTIC_ONLY_NO_NETWORK_OR_CONTENT_MUTATION' };
await fs.mkdir(path.dirname(output), { recursive: true }); await fs.writeFile(output, JSON.stringify(result, null, 2) + '\n');
console.log('SEARCH_INTEGRITY_DIAGNOSTICS ' + JSON.stringify({ output, pageCount: result.compiled.pageCount, titleCollisionGroups: result.compiled.collisionGroups.length, indexingStatus: result.indexing.status }));
