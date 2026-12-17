/**
 * Read-only affiliate exit coverage inventory for shared Astro guides.
 * Run after building: node scripts/affiliate-coverage-audit.mjs
 * Source-only fallback is explicitly not a rendered/live audit.
 * Prints only page paths and categories, never tracked URLs or userId values.
 *
 * Each guide is compared with src/config/guide-commercial-policy.mjs (the single source of truth
 * for which guides should carry a sponsored exit). With --check the script exits 1 when a
 * compiled page that the policy routes has no paid exit, or a page the policy does not route
 * has one, so a template regression cannot silently drop revenue coverage.
 */
import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { guideCommercialOffer } from '../src/config/guide-commercial-policy.mjs';

const repoRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const rootArg = process.argv.find((arg) => arg.startsWith('--root='));
const root = rootArg ? path.resolve(rootArg.slice(7)) : repoRoot;

async function files(dir, suffix) {
  try {
    const entries = await fs.readdir(dir, { withFileTypes: true });
    const children = await Promise.all(entries.map((entry) => {
      const p = path.join(dir, entry.name);
      return entry.isDirectory() ? files(p, suffix) :
        Promise.resolve(entry.isFile() && entry.name.endsWith(suffix) ? [p] : []);
    }));
    return children.flat().sort();
  } catch (error) {
    if (error.code === 'ENOENT') return [];
    throw error;
  }
}

function classifyCompiled(html) {
  const article = html.match(/<article\b[^>]*class=["'][^"']*guide-body[^"']*["'][^>]*>([\s\S]*?)<\/article>/i);
  if (!article) return 'article_scope_unknown';
  const anchors = article[1].match(/<a\b[^>]*>/gi) || [];
  const paid = anchors.filter((anchor) => {
    if (/data-affiliate-partner\s*=/i.test(anchor)) return true;
    return /href=["']https:\/\/(?:go\.whitetrafsa\.com\/|stripcash\.com\/sign-up\/stripunion(?:[\/?"'])|bongacams4\.com\/track\?)/i.test(anchor);
  });
  return paid.length ? 'contextual_affiliate_present' : 'no_contextual_affiliate';
}

const sourceFiles = await files(path.join(root, 'src/data/guides'), '.js');
const categoryBySlug = new Map();
for (const source of sourceFiles) {
  const data = await fs.readFile(source, 'utf8');
  const slug = data.match(/["']slug["']\s*:\s*["']([^"']+)["']/)?.[1] || path.basename(source, '.js');
  const category = data.match(/["']categorySlug["']\s*:\s*["']([^"']+)["']/)?.[1] || 'unknown';
  categoryBySlug.set(slug, category);
}
const template = await fs.readFile(path.join(root, 'src/components/GuideTemplate.astro'), 'utf8').catch(() => '');
const templateHasDirectCta = /<(?:AffiliateButton|StripCashReferralButton)\b|data-affiliate-partner\s*=/.test(template);
const compiled = (await files(path.join(root, 'dist/guides'), '.html')).filter((f) =>
  path.basename(f) === 'index.html' && path.relative(path.join(root, 'dist/guides'), f).split(path.sep).length > 1
);
const mode = compiled.length ? 'compiled_article_html' : 'source_template_inference';
const rows = [];

if (compiled.length) {
  for (const f of compiled) {
    const slug = path.relative(path.join(root, 'dist/guides'), path.dirname(f)).split(path.sep)[0];
    const html = await fs.readFile(f, 'utf8');
    const category = categoryBySlug.get(slug) || 'unknown';
    rows.push({ slug, category, policyOffer: guideCommercialOffer({ slug, categorySlug: category }), state: classifyCompiled(html) });
  }
} else {
  for (const [slug, category] of categoryBySlug) {
    rows.push({
      slug,
      category,
      policyOffer: guideCommercialOffer({ slug, categorySlug: category }),
      state: templateHasDirectCta ? 'dynamic_template_unverified' : 'no_contextual_affiliate_in_shared_template'
    });
  }
}

const isPaid = (row) => row.state === 'contextual_affiliate_present';
const byCategory = new Map();
for (const row of rows) {
  const summary = byCategory.get(row.category) || { category: row.category, total: 0, contextualPaid: 0, missingOrUnknown: 0, policyEligible: 0 };
  summary.total += 1;
  if (isPaid(row)) summary.contextualPaid += 1;
  else summary.missingOrUnknown += 1;
  if (row.policyOffer) summary.policyEligible += 1;
  byCategory.set(row.category, summary);
}

// Policy vs reality. In compiled mode these are exact; in source mode they are policy-derived only.
const policyEligible = rows.filter((r) => r.policyOffer).length;
const expectedButMissing = mode === 'compiled_article_html' ? rows.filter((r) => r.policyOffer && !isPaid(r)) : [];
const unexpectedPaid = mode === 'compiled_article_html' ? rows.filter((r) => !r.policyOffer && isPaid(r)) : [];
const policy = {
  eligible: policyEligible,
  eligiblePct: rows.length ? Math.round((policyEligible / rows.length) * 1000) / 10 : 0,
  expectedButMissing: expectedButMissing.length,
  unexpectedPaid: unexpectedPaid.length,
  basis: mode === 'compiled_article_html' ? 'compiled_article_html' : 'policy_only_not_a_rendered_check'
};
const checkRequested = process.argv.includes('--check');
const checkFailures = [];
if (checkRequested) {
  if (mode === 'compiled_article_html') {
    for (const row of expectedButMissing.slice(0, 20)) checkFailures.push(`MISSING_EXPECTED_CTA ${row.category}/${row.slug}`);
    for (const row of unexpectedPaid.slice(0, 20)) checkFailures.push(`UNEXPECTED_CTA ${row.category}/${row.slug}`);
  } else if (policyEligible > 0 && !templateHasDirectCta) {
    checkFailures.push('TEMPLATE_HAS_NO_CTA_BUT_POLICY_ROUTES_GUIDES');
  }
}

console.log(JSON.stringify({
  schemaVersion: 1,
  source: mode,
  sourceGuideFiles: sourceFiles.length,
  compiledGuidePages: compiled.length,
  sharedGuideTemplateDirectCta: templateHasDirectCta,
  assessed: rows.length,
  contextualAffiliatePresent: rows.filter((r) => r.state === 'contextual_affiliate_present').length,
  missingOrUnknown: rows.filter((r) => r.state !== 'contextual_affiliate_present').length,
  policy,
  ...(checkRequested ? { check: { passed: checkFailures.length === 0, failures: checkFailures } } : {}),
  byCategory: [...byCategory.values()].sort((a, b) => b.total - a.total || a.category.localeCompare(b.category)),
  ...(process.argv.includes('--details') ? { rows } : {}),
  examples: rows.filter((r) => r.state !== 'contextual_affiliate_present').slice(0, 12),
  caveat: 'Audit lead only: many neutral guides should not have unrelated affiliate links. Confirm topical relevance, exact approved partner and commission attribution. Source inference is not a live deployment test.'
}, null, 2));

if (checkFailures.length) {
  console.error(`AFFILIATE_COVERAGE_CHECK_FAILED ${checkFailures.length} issue(s) shown; ${expectedButMissing.length} expected-missing, ${unexpectedPaid.length} unexpected-paid`);
  process.exitCode = 1;
}
