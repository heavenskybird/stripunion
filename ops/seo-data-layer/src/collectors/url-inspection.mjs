// Official Google URL Inspection API sample: explains WHY pages are not indexed.
// Read-only (webmasters.readonly). Quota is 2,000/day/property; we use <= 200 per run.
import fs from 'node:fs/promises';
import path from 'node:path';
import { createHash } from 'node:crypto';
import { pathToFileURL } from 'node:url';
import { google } from 'googleapis';
import { googleAuth } from '../lib/google-auth.mjs';
import { isoDate } from '../lib/io.mjs';

const siteUrl = process.env.GSC_SITE_URL || 'sc-domain:stripunion.com';
const SAMPLE = Math.min(Number(process.env.URL_INSPECTION_SAMPLE || 150), 400);
const guidesDir = path.resolve(import.meta.dirname, '../../../../src/data/guides');
const CORE = ['/', '/stripchat-alternatives/', '/stripchat-app/', '/chaturbate-alternatives/', '/how-stripchat-tokens-work/',
  '/stripchat-pricing/', '/best-live-cam-sites/', '/best-free-live-cam-sites/', '/stripchat-vs-chaturbate/', '/avcams/', '/live-cams/'];

export function seededShuffle(items, seed) {
  const rows = items.map(item => ({ item, k: createHash('sha256').update(seed + '|' + item.url).digest('hex') }));
  return rows.sort((a, b) => a.k.localeCompare(b.k)).map(row => row.item);
}

export function summarize(results) {
  const by = (key) => results.reduce((acc, row) => { const v = row[key] ?? 'unknown'; acc[v] = (acc[v] || 0) + 1; return acc; }, {});
  const byCategoryState = {};
  for (const row of results) {
    const c = byCategoryState[row.category || 'core'] ??= { inspected: 0, indexed: 0 };
    c.inspected += 1; if (row.verdict === 'PASS') c.indexed += 1;
  }
  return { inspected: results.length, verdict: by('verdict'), coverageState: by('coverageState'),
    pageFetchState: by('pageFetchState'), robotsTxtState: by('robotsTxtState'), indexingState: by('indexingState'),
    canonicalMismatch: results.filter(r => r.googleCanonical && r.userCanonical && r.googleCanonical !== r.userCanonical).length,
    byCategory: byCategoryState };
}

async function loadGuides() {
  const rows = [];
  for (const name of (await fs.readdir(guidesDir)).filter(n => n.endsWith('.js')).sort()) {
    const mod = await import(pathToFileURL(path.join(guidesDir, name)).href);
    const g = mod.default;
    if (g?.slug) rows.push({ url: `https://stripunion.com/guides/${g.slug}/`, category: g.categorySlug || 'unknown', publishedAt: g.publishedAt || null });
  }
  return rows;
}

async function main() {
  const date = isoDate();
  const sample = [...CORE.map(p => ({ url: 'https://stripunion.com' + p, category: 'core' })),
    ...seededShuffle(await loadGuides(), date).slice(0, SAMPLE - CORE.length)];
  const client = google.searchconsole({ version: 'v1', auth: googleAuth(['https://www.googleapis.com/auth/webmasters.readonly']) });
  const results = [];
  let stop = false;
  const inspectOne = async (item) => {
    if (stop) return;
    try {
      const { data } = await client.urlInspection.index.inspect({ requestBody: { inspectionUrl: item.url, siteUrl, languageCode: 'en-US' } });
      const r = data.inspectionResult?.indexStatusResult || {};
      results.push({ ...item, verdict: r.verdict, coverageState: r.coverageState, indexingState: r.indexingState,
        pageFetchState: r.pageFetchState, robotsTxtState: r.robotsTxtState, lastCrawlTime: r.lastCrawlTime || null,
        googleCanonical: r.googleCanonical || null, userCanonical: r.userCanonical || null, crawledAs: r.crawledAs || null });
    } catch (error) {
      results.push({ ...item, error: String(error?.code || error?.status || error?.message || 'error').slice(0, 60) });
      if (error?.code === 429 || error?.status === 429) stop = true;
    }
  };
  const deadline = Date.now() + 12 * 60_000;
  for (let i = 0; i < sample.length && !stop && Date.now() < deadline; i += 5) {
    await Promise.all(sample.slice(i, i + 5).map(inspectOne));
  }
  const ok = results.filter(r => !r.error);
  const payload = { source: 'google-url-inspection-api', collectedAt: new Date().toISOString(), siteUrl, sampleRequested: sample.length,
    errors: results.length - ok.length, summary: summarize(ok), results };
  const dir = path.resolve(import.meta.dirname, '../../data/url-inspection');
  await fs.mkdir(dir, { recursive: true });
  await fs.writeFile(path.join(dir, 'latest.json'), JSON.stringify(payload, null, 2) + '\n');
  console.log('URL_INSPECTION_SUMMARY ' + JSON.stringify(payload.summary));
}
if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) await main();
