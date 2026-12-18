import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {
  GUIDE_OFFER_RULES,
  GUIDE_CATEGORIES_NOT_ROUTED,
  isTrustSensitiveGuide,
  guideCommercialOffer,
  guideCommercialVariant
} from '../../src/config/guide-commercial-policy.mjs';

const offers = JSON.parse(fs.readFileSync('ops/growth/offers/direct-offers.json')).offers;

test('every routed category points at an approved_active offer', () => {
  for (const [category, rule] of Object.entries(GUIDE_OFFER_RULES)) {
    const offer = offers.find((o) => o.id === rule.offer);
    assert.ok(offer, `${category}: offer ${rule.offer} missing from direct-offers.json`);
    assert.equal(offer.approval_status, 'approved_active', `${category}: ${rule.offer} is not approved_active`);
  }
});

test('routed categories send every guide to the category offer', () => {
  for (const slug of ['any-guide', 'another-guide']) {
    assert.equal(guideCommercialOffer({ slug, categorySlug: 'live-cams' }), 'avcams');
    assert.equal(guideCommercialOffer({ slug, categorySlug: 'hentai-anime' }), 'avcams');
    assert.equal(guideCommercialOffer({ slug, categorySlug: 'adult-games' }), 'avcams');
    assert.equal(guideCommercialOffer({ slug, categorySlug: 'creator-platforms' }), 'avcams');
    assert.equal(guideCommercialOffer({ slug, categorySlug: 'webmaster-affiliate' }), 'stripcash-affiliate-referral');
  }
  assert.equal(guideCommercialVariant({ categorySlug: 'live-cams' }), 'live-cams');
  assert.equal(guideCommercialVariant({ categorySlug: 'adult-games' }), 'catalog');
  assert.equal(guideCommercialVariant({ categorySlug: 'creator-platforms' }), 'creator');
  assert.equal(guideCommercialVariant({ categorySlug: 'webmaster-affiliate' }), 'webmaster');
});

test('second-wave entertainment categories route to the AVCams catalog exit (owner decision 2026-12-18)', () => {
  for (const categorySlug of ['vr-ar', 'free-videos', 'dating-hookups', 'premium-videos', 'adult-shops']) {
    const guide = { slug: 'compare-catalog-options', categorySlug };
    assert.equal(guideCommercialOffer(guide), 'avcams', categorySlug);
    assert.equal(guideCommercialVariant(guide), 'catalog', categorySlug);
  }
});

test('second-wave safety guides stay ad-free, matching whole slug words only', () => {
  for (const slug of [
    'adult-dating-account-deletion-and-deactivation-audit',
    'free-adult-video-mobile-privacy-guide',
    'premium-video-account-security-control-preflight',
    'adult-shop-age-check-data-transparency-review',
    'adult-dating-account-login-security-and-recovery-review',
    'vr-adult-headset-browser-history-autofill-privacy-check'
  ]) {
    assert.ok(isTrustSensitiveGuide({ slug }), slug);
    assert.equal(guideCommercialOffer({ slug, categorySlug: 'dating-hookups' }), null, slug);
    assert.equal(guideCommercialVariant({ slug, categorySlug: 'dating-hookups' }), null, slug);
  }
  for (const slug of [
    'adult-shop-bundle-included-items-verification',
    'vr-adult-platform-catalog-availability-verification',
    'premium-adult-video-subscription-value-comparison'
  ]) {
    assert.ok(!isTrustSensitiveGuide({ slug }), slug);
    assert.equal(guideCommercialOffer({ slug, categorySlug: 'adult-shops' }), 'avcams', slug);
  }
});

test('first-wave categories keep routing every guide, safety slugs included (no behaviour change)', () => {
  for (const categorySlug of ['live-cams', 'hentai-anime', 'adult-games']) {
    assert.equal(guideCommercialOffer({ slug: 'x-privacy-check', categorySlug }), 'avcams', categorySlug);
  }
});

test('the five original pilot guides keep their offer (production acceptance script depends on them)', () => {
  for (const slug of ['live-cam-platform-model-fit-comparison', 'live-cam-private-interaction-visibility-choice']) {
    assert.equal(guideCommercialOffer({ slug, categorySlug: 'live-cams' }), 'avcams');
    assert.equal(guideCommercialVariant({ slug, categorySlug: 'live-cams' }), 'live-cams');
  }
  for (const slug of [
    'adult-affiliate-webmaster-program-evaluation-guide',
    'adult-affiliate-program-business-model-structure-comparison',
    'adult-affiliate-program-application-readiness'
  ]) {
    assert.equal(guideCommercialOffer({ slug, categorySlug: 'webmaster-affiliate' }), 'stripcash-affiliate-referral');
  }
});

test('trust-sensitive and unrouted categories never render a sponsored exit', () => {
  assert.equal(guideCommercialOffer({ slug: 'x', categorySlug: 'privacy-safety-payment' }), null);
  for (const category of Object.keys(GUIDE_CATEGORIES_NOT_ROUTED)) {
    assert.equal(guideCommercialOffer({ slug: 'x', categorySlug: category }), null, category);
  }
  assert.equal(guideCommercialOffer({ slug: 'x', categorySlug: 'no-such-category' }), null);
  assert.equal(guideCommercialOffer({ slug: 'x' }), null);
  assert.equal(guideCommercialOffer(undefined), null);
});

test('routed and not-routed category lists do not overlap', () => {
  for (const category of Object.keys(GUIDE_CATEGORIES_NOT_ROUTED)) {
    assert.ok(!(category in GUIDE_OFFER_RULES), `${category} is both routed and not routed`);
  }
});

test('every guide category in the source is either routed or explicitly listed as not routed', () => {
  const dir = 'src/data/guides';
  const seen = new Set();
  for (const file of fs.readdirSync(dir).filter((f) => f.endsWith('.js'))) {
    const category = fs.readFileSync(`${dir}/${file}`, 'utf8').match(/"categorySlug"\s*:\s*"([^"]+)"/)?.[1];
    if (category) seen.add(category);
  }
  for (const category of seen) {
    assert.ok(
      category in GUIDE_OFFER_RULES || category in GUIDE_CATEGORIES_NOT_ROUTED,
      `guide category "${category}" is neither routed nor listed in GUIDE_CATEGORIES_NOT_ROUTED`
    );
  }
});

test('targets and non-cash rewards never become approved commercial products', () => {
  for (const id of ['lovense', 'lovehoney', 'dlsite', 'nutaku', 'fakku', 'erolabs']) {
    assert.notEqual(offers.find((o) => o.id === id).approval_status, 'approved_active');
  }
  assert.equal(offers.find((o) => o.id === 'erolabs').status, 'ineligible_non_cash');
});

test('creator exits keep the model-referral guardrails in the shared template', () => {
  const template = fs.readFileSync('src/components/GuideTemplate.astro', 'utf8');
  const creator = template.slice(template.indexOf('creator: {'), template.indexOf('const viewerCopy ='));
  assert.ok(creator.includes('never guaranteed'), 'creator copy must state earnings are never guaranteed');
  assert.ok(creator.includes('not a job offer'), 'creator disclosure must say this is not a job offer');
  assert.ok(creator.includes('Age and identity verification apply'), 'creator disclosure must mention age and identity verification');
  assert.ok(!/\$\s?\d|per (day|week|month)|earn up to|guaranteed income/i.test(creator.replace(/never guaranteed/g, '')), 'creator copy must not state income figures');
  assert.ok(template.includes("'/signup/model'"), 'creator exits must use the existing model signup route');
});
