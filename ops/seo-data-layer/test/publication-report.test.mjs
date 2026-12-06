import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { execFileSync } from 'node:child_process';

const repo = fileURLToPath(new URL('../../../', import.meta.url));

test('report CLI keeps legacy inventory and ledger distinct, including unreadable ledgers', async () => {
  const root = await fs.mkdtemp(path.join(os.tmpdir(), 'publication-report-'));
  try {
    for (const file of [
      'ops/seo-data-layer/src/reports/weekly.mjs',
      'ops/seo-data-layer/src/lib/bing-crawl-evidence.mjs',
      'ops/seo-data-layer/src/lib/publication-ledger-summary.mjs',
      'ops/growth/snapshot-freshness.mjs'
    ]) {
      await fs.mkdir(path.dirname(path.join(root, file)), { recursive: true });
      await fs.copyFile(path.join(repo, file), path.join(root, file));
    }
    await fs.mkdir(path.join(root, 'ops/growth/content-inventory'), { recursive: true });
    await fs.writeFile(path.join(root, 'ops/growth/content-inventory/latest.json'), JSON.stringify({
      inventorySize: 27, inventoryBreakdown: { astroPages: 19, dataDrivenReviews: 8 }
    }));
    await fs.mkdir(path.join(root, 'ops/editorial'), { recursive: true });
    const ledgerFile = path.join(root, 'ops/editorial/hourly-backlog.json');
    for (const [ledger, status] of [
      [JSON.stringify({ updated_at: '2026-12-06', queue: [{ id: 'guide-a', status: 'published' }, { id: 'guide-b', status: 'draft' }] }), 'available'],
      [null, 'unavailable'],
      ['{broken JSON', 'invalid']
    ]) {
      if (ledger == null) await fs.rm(ledgerFile, { force: true });
      else await fs.writeFile(ledgerFile, ledger);
      execFileSync(process.execPath, [path.join(root, 'ops/seo-data-layer/src/reports/weekly.mjs')], { stdio: 'pipe' });
      const reports = path.join(root, 'ops/seo-data-layer/data/reports');
      const jsonFile = (await fs.readdir(reports)).find(file => file.endsWith('.json'));
      const summary = JSON.parse(await fs.readFile(path.join(reports, jsonFile), 'utf8'));
      const counts = summary.trafficControlPlane.publishedContentCount;
      assert.equal(counts.trackedMainSitePages, 27);
      assert.equal(counts.guidePublicationLedger.status, status);
      assert.equal(counts.guidePublicationLedger.publishedEntries, status === 'available' ? 1 : null);
      const markdown = await fs.readFile(path.join(reports, jsonFile.replace(/json$/, 'md')), 'utf8');
      assert.match(markdown, /Tracked legacy main-site inventory: 27/);
      assert.match(markdown, /generated guides excluded from this count/);
      assert.match(markdown, /not verified live URLs or search-engine index coverage/);
      assert.doesNotMatch(markdown, /Published content count:/);
    }
  } finally {
    await fs.rm(root, { recursive: true, force: true });
  }
});
