import test from 'node:test';
import assert from 'node:assert/strict';
import { modelLinks, allowedReferralUrl, inspectReferralUrl, urlEvidence } from '../model-referral-audit.mjs';

const expectedUserId = 'public-test';
const official = 'https://stripchat.com/become-a-model?userId=public-test&sourceId=stripunion';

test('model destination uses the documented main-site route and keeps referral identity', () => {
  const url = allowedReferralUrl(official, expectedUserId);
  assert.equal(url.hostname, 'stripchat.com');
  assert.equal(url.pathname, '/become-a-model');
  assert.equal(url.searchParams.get('userId'), expectedUserId);
  assert.equal(url.searchParams.get('sourceId'), 'stripunion');
  assert.equal(inspectReferralUrl(official, expectedUserId).state, 'OFFICIAL_MAIN_SITE_ROUTE');
  assert.equal(urlEvidence(official, expectedUserId).expectedReferralIdPresent, true);
});

test('white-label and tracking-host destinations are rejected without following them', () => {
  for (const url of [
    'https://avcams.online/signup/model?userId=public-test&sourceId=stripunion',
    'https://go.whitetrafsa.com/?targetDomain=avcams.online&path=/signup/model&userId=public-test&sourceId=stripunion',
    'https://evil.com/become-a-model?userId=public-test&sourceId=stripunion'
  ]) assert.equal(inspectReferralUrl(url, expectedUserId).state, 'MODEL_REFERRAL_MAIN_SITE_REQUIRED');
});

test('unapproved hosts, unsafe protocols and synthetic click identifiers are refused', () => {
  for (const url of [
    'http://stripchat.com/become-a-model?userId=public-test&sourceId=stripunion',
    'https://stripchat.com.evil.com/become-a-model?userId=public-test&sourceId=stripunion',
    'https://u:p@stripchat.com/become-a-model?userId=public-test&sourceId=stripunion',
    'https://stripchat.com/become-a-model?userId=public-test&sourceId=wrong',
    'https://stripchat.com/become-a-model?userId=public-test&sourceId=stripunion&memberId=fake',
    'https://stripchat.com/become-a-model?userId=public-test&sourceId=stripunion&p3=qa'
  ]) assert.throws(() => allowedReferralUrl(url, expectedUserId));
});

test('HTML extraction selects only model-referral CTAs and never follows their hrefs', () => {
  const html = '<a href="' + official + '" data-avcams-path="/become-a-model" data-avcams-target-domain="stripchat.com" data-affiliate-mode="model-referral" data-affiliate-source="hero" rel="sponsored nofollow">Model</a>' +
    '<a href="https://go.whitetrafsa.com/?path=/girls" data-avcams-path="/girls" data-affiliate-mode="avcams-tracked">Viewer</a>';
  const links = modelLinks(html);
  assert.equal(links.length, 1);
  assert.equal(links[0].source, 'hero');
  assert.equal(links[0].mode, 'model-referral');
  assert.equal(links[0].targetDomain, 'stripchat.com');
  assert.equal(links[0].path, '/become-a-model');
  assert.equal(links[0].rel, 'sponsored nofollow');
  assert.equal(inspectReferralUrl(links[0].href, expectedUserId).state, 'OFFICIAL_MAIN_SITE_ROUTE');
  assert(!JSON.stringify(urlEvidence(official, expectedUserId)).includes(expectedUserId));
});
