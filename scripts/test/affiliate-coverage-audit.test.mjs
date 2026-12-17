import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const script = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../affiliate-coverage-audit.mjs');

async function run(html, { args = [], category = 'adult-games', expectStatus = 0 } = {}) {
  const root = await fs.mkdtemp(path.join(os.tmpdir(), 'su-audit-'));
  try {
    await fs.mkdir(path.join(root, 'src/data/guides'), { recursive: true });
    await fs.mkdir(path.join(root, 'src/components'), { recursive: true });
    await fs.mkdir(path.join(root, 'dist/guides/test-page'), { recursive: true });
    await fs.writeFile(path.join(root, 'src/data/guides/test-page.js'), `export default {"slug":"test-page","categorySlug":"${category}"};`);
    await fs.writeFile(path.join(root, 'src/components/GuideTemplate.astro'), '<article class="guide-body"></article>');
    await fs.writeFile(path.join(root, 'dist/guides/index.html'), '<main><a href="/guides/test-page">Guide index</a></main>');
    await fs.writeFile(path.join(root, 'dist/guides/test-page/index.html'), html);
    const r = spawnSync(process.execPath, [script, '--root=' + root, ...args], { encoding: 'utf8' });
    assert.equal(r.status, expectStatus, r.stderr);
    return JSON.parse(r.stdout);
  } finally {
    await fs.rm(root, { recursive: true, force: true });
  }
}

test('footer or generic sitewide links are not contextual affiliate links', async () => {
  const r = await run('<article class="guide-body"><a href="/guides">More</a></article><footer><a data-affiliate-partner="avcams">go</a></footer>');
  assert.equal(r.contextualAffiliatePresent, 0);
  assert.equal(r.compiledGuidePages, 1); // exclude /guides index listing
  assert.equal(r.byCategory[0].category, 'adult-games');
});

test('a tracked paid link inside guide article is detected', async () => {
  const r = await run('<article class="article-body guide-body"><a data-affiliate-partner="avcams" href="https://go.whitetrafsa.com/">Go</a></article>');
  assert.equal(r.contextualAffiliatePresent, 1);
  assert.equal(r.missingOrUnknown, 0);
});

test('ordinary unapproved vendor link never falsely counts as monetized', async () => {
  const r = await run('<article class="guide-body"><a href="https://example.org/store">Visit</a></article>');
  assert.equal(r.contextualAffiliatePresent, 0);
});

test('absence of explicit article scope is unknown rather than paid', async () => {
  const r = await run('<main><a data-affiliate-partner="avcams">Go</a></main>');
  assert.equal(r.contextualAffiliatePresent, 0);
  assert.equal(r.missingOrUnknown, 1);
});

const PAID = '<article class="guide-body"><a data-affiliate-partner="avcams" href="https://go.whitetrafsa.com/">Go</a></article>';
const NO_PAID = '<article class="guide-body"><a href="/guides">More</a></article>';

test('--check fails when a policy-routed guide has no paid exit', async () => {
  const r = await run(NO_PAID, { args: ['--check'], category: 'adult-games', expectStatus: 1 });
  assert.equal(r.policy.eligible, 1);
  assert.equal(r.policy.expectedButMissing, 1);
  assert.equal(r.check.passed, false);
  assert.match(r.check.failures[0], /MISSING_EXPECTED_CTA adult-games\/test-page/);
});

test('--check passes when every policy-routed guide has a paid exit', async () => {
  const r = await run(PAID, { args: ['--check'], category: 'adult-games' });
  assert.equal(r.policy.expectedButMissing, 0);
  assert.equal(r.check.passed, true);
});

test('--check fails when a trust-sensitive guide carries a paid exit', async () => {
  const r = await run(PAID, { args: ['--check'], category: 'privacy-safety-payment', expectStatus: 1 });
  assert.equal(r.policy.eligible, 0);
  assert.equal(r.policy.unexpectedPaid, 1);
  assert.match(r.check.failures[0], /UNEXPECTED_CTA privacy-safety-payment\/test-page/);
});

test('without --check the audit never fails the build, only reports', async () => {
  const r = await run(NO_PAID, { category: 'adult-games' });
  assert.equal(r.policy.expectedButMissing, 1);
  assert.equal(r.check, undefined);
});
