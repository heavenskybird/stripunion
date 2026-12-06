import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import {
  AVCAMS,
  STRIPCASH_SOURCE_ID,
  STRIPCASH_TRACKING_URL,
  STRIPCASH_USER_ID
} from '../../src/config/site.js';
import { buildAvcamsUrl } from '../../src/lib/affiliate.js';

const read = (path) => fs.readFile(new URL(path, import.meta.url), 'utf8');

test('model referral goes to the official Stripchat main-site registration route', () => {
  const tracking = buildAvcamsUrl({
    pagePath: '/become-a-cam-model/',
    placement: 'become_model_hero',
    label: 'Start Model Registration →',
    program: 'model-referral'
  });
  const url = new URL(tracking.url);

  assert.equal(url.origin, 'https://stripchat.com');
  assert.equal(url.pathname, '/become-a-model');
  assert.equal(url.searchParams.get('userId'), STRIPCASH_USER_ID);
  assert.equal(url.searchParams.get('sourceId'), STRIPCASH_SOURCE_ID);
  assert.equal(url.searchParams.has('targetDomain'), false);
  assert.equal(url.searchParams.has('path'), false);
  assert.equal(tracking.program, 'model-referral');
  assert.equal(tracking.campaignId, 'su_model_referral');
  assert.equal(tracking.targetDomain, 'stripchat.com');
  assert.equal(tracking.destinationPath, '/become-a-model');
  assert.notEqual(tracking.targetDomain, AVCAMS.domain);
});

test('legacy white-label /signup/model intent is safely mapped to main-site registration', () => {
  const tracking = buildAvcamsUrl({
    pagePath: '/avcams/',
    placement: 'legacy_model_signup',
    label: 'Model registration',
    destinationPath: '/signup/model'
  });
  const url = new URL(tracking.url);

  assert.equal(url.origin, 'https://stripchat.com');
  assert.equal(url.pathname, '/become-a-model');
  assert.equal(tracking.program, 'model-referral');
});

test('viewer links retain the approved tracking host and AVCams white-label destination', () => {
  const tracking = buildAvcamsUrl({
    pagePath: '/stripchat-alternatives/',
    placement: 'stripchat_alternatives_hero',
    label: 'Explore AVCams →'
  });
  const url = new URL(tracking.url);

  assert.equal(url.origin, new URL(STRIPCASH_TRACKING_URL).origin);
  assert.equal(url.searchParams.get('userId'), STRIPCASH_USER_ID);
  assert.equal(url.searchParams.get('sourceId'), STRIPCASH_SOURCE_ID);
  assert.equal(url.searchParams.get('targetDomain'), AVCAMS.domain);
  assert.equal(url.searchParams.get('path'), AVCAMS.defaultPath);
  assert.equal(tracking.program, 'viewer');
});

test('model CTA components pass the explicit model-referral program and preserve GA4 metadata', async () => {
  const button = await read('../../src/components/AffiliateButton.astro');
  const paid = await read('../../src/components/PaidAffiliateButton.astro');
  const avcams = await read('../../src/pages/avcams.astro');
  const creator = await read('../../src/pages/become-a-cam-model.astro');
  const layout = await read('../../src/layouts/BaseLayout.astro');

  assert.match(button, /program = 'viewer'/);
  assert.match(button, /program\s*\n\}\);/);
  assert.match(paid, /program=\{program\}/);
  assert.match(avcams, /program="model-referral"/);
  assert.match(creator, /program="model-referral"/);
  assert.doesNotMatch(avcams, /destinationPath="\/signup\/model"/);
  assert.doesNotMatch(creator, /destinationPath="\/signup\/model"/);
  assert.match(layout, /data-stripcash-campaign-id/);
  assert.match(layout, /data-avcams-target-domain/);
  assert.match(layout, /data-avcams-path/);
  assert.match(layout, /getAttribute\('data-stripcash-campaign-id'\)/);
  assert.match(layout, /getAttribute\('data-avcams-target-domain'\)/);
  const offers = JSON.parse(await read('../../ops/growth/offers/direct-offers.json'));
  const avcamsOffer = offers.offers.find((item) => item.id === 'avcams');
  const stripchatOffer = offers.offers.find((item) => item.id === 'stripchat');
  const approvedModelUrl = new URL(avcamsOffer.model_direct_tracking_url);
  assert.equal(avcamsOffer.model_signup_path, '/become-a-model');
  assert.equal(approvedModelUrl.origin, 'https://stripchat.com');
  assert.equal(approvedModelUrl.pathname, '/become-a-model');
  assert.equal(approvedModelUrl.searchParams.get('userId'), STRIPCASH_USER_ID);
  assert.equal(approvedModelUrl.searchParams.get('sourceId'), STRIPCASH_SOURCE_ID);
  assert.equal(avcamsOffer.model_whitelabel_navigation_url, undefined);
  assert.equal(avcamsOffer.studio_referral_monetization, 'none_do_not_promote');
  assert.equal(stripchatOffer.model_referral_route, '/become-a-model');
  assert.equal(stripchatOffer.model_referral_status, 'main_site_route_required_credit_not_yet_verified');
});
