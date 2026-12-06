import fs from 'node:fs/promises';
import path from 'node:path';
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
const result = { checkedAt: new Date().toISOString(), compiled: overlapDiagnostics(pages, gsc), indexing: indexingDiagnostics(bytes ? JSON.parse(bytes) : null), evidenceSha256: bytes ? evidenceHash(bytes) : null, writes: 'LOCAL_DIAGNOSTIC_ONLY_NO_NETWORK_OR_CONTENT_MUTATION' };
await fs.mkdir(path.dirname(output), { recursive: true }); await fs.writeFile(output, JSON.stringify(result, null, 2) + '\n');
console.log('SEARCH_INTEGRITY_DIAGNOSTICS ' + JSON.stringify({ output, pageCount: result.compiled.pageCount, titleCollisionGroups: result.compiled.collisionGroups.length, indexingStatus: result.indexing.status }));
