import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {
  GUIDE_OFFER_RULES,
  GUIDE_CATEGORIES_NOT_ROUTED,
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
    assert.equal(guideCommercialOffer({ slug, categorySlug: 'webmaster-affiliate' }), 'stripcash-affiliate-referral');
  }
  assert.equal(guideCommercialVariant({ categorySlug: 'live-cams' }), 'live-cams');
  assert.equal(guideCommercialVariant({ categorySlug: 'adult-games' }), 'catalog');
  assert.equal(guideCommercialVariant({ categorySlug: 'webmaster-affiliate' }), 'webmaster');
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
