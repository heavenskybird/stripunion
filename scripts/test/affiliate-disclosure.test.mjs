import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';

const read = (path) => fs.readFile(new URL(path, import.meta.url), 'utf8');

test('paid AVCams wrapper adds disclosure without changing the underlying approved link contract', async () => {
  const button = await read('../../src/components/AffiliateButton.astro');
  const wrapper = await read('../../src/components/PaidAffiliateButton.astro');
  assert.match(button, /data-affiliate-partner="avcams"/);
  assert.match(button, /rel=\{AFFILIATE_REL\}/);
  assert.match(button, /href=\{tracking\.url\}/);
  assert.doesNotMatch(button, /Paid link|paid-link-label/i);
  assert.match(wrapper, /<AffiliateButton/);
  assert.match(wrapper, /<small class="paid-link-label">Paid link<\/small>/);
});

test('StripCash webmaster referral button shows adjacent Paid link and retains central approved URL', async () => {
  const component = await read('../../src/components/StripCashReferralButton.astro');
  assert.match(component, /data-affiliate-partner="stripcash_referral"/);
  assert.match(component, /rel=\{AFFILIATE_REL\}/);
  assert.match(component, /href=\{STRIPCASH_AFFILIATE_REFERRAL_URL\}/);
  assert.match(component, /<small class="paid-link-label">Paid link<\/small>/);
});

test('dynamic live-model cards disclose the tracked AVCams exit', async () => {
  const component = await read('../../src/components/LiveModelsGrid.astro');
  assert.match(component, /imageLink\.rel = 'sponsored nofollow noopener noreferrer'/);
  assert.match(component, /cta\.rel = imageLink\.rel/);
  assert.match(component, /aria-label', `Open \$\{model\.username\} on AVCams \(paid affiliate link\)`/);
  assert.match(component, /disclosure\.textContent = 'Paid link'/);
  assert.match(component, /body\.append\(titleRow, meta, cta, disclosure\)/);
  assert.match(component, /PaidAffiliateButton/);
});

test('shared guide uses the disclosure wrapper and keeps official StripCash eligibility accurate', async () => {
  const template = await read('../../src/components/GuideTemplate.astro');
  assert.match(template, /PaidAffiliateButton/);
  assert.match(template, /pays 5% of revenue generated/);
  assert.match(template, /onboarding on the main site/);
  assert.match(template, /Studio acquisition is not commissionable/);
  assert.doesNotMatch(template, /https:\/\/help\.stripcash\.com/);
  assert.doesNotMatch(template, /<span class="paid-link-label">Paid link<\/span>/);
});

test('all commercial page templates use the paid disclosure wrapper rather than a raw AVCams button', async () => {
  const paths = [
    '../../src/pages/index.astro',
    '../../src/pages/avcams.astro',
    '../../src/pages/become-a-cam-model.astro',
    '../../src/pages/best-free-live-cam-sites.astro',
    '../../src/pages/best-live-cam-sites.astro',
    '../../src/pages/chaturbate-alternatives.astro',
    '../../src/pages/live-cams.astro',
    '../../src/pages/stripchat-alternatives.astro',
    '../../src/pages/stripchat-app.astro',
    '../../src/pages/stripchat-magic-search.astro',
    '../../src/pages/stripchat-pricing.astro',
    '../../src/pages/stripchat-private-shows.astro',
    '../../src/pages/stripchat-vs-chaturbate.astro',
    '../../src/pages/stripchat-vs-livejasmin.astro'
  ];
  for (const path of paths) {
    const page = await read(path);
    assert.match(page, /PaidAffiliateButton/, path);
    assert.doesNotMatch(page, /<AffiliateButton\b/, path);
  }
});
