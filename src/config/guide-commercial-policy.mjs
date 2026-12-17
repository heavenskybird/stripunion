// Category-level commercial routing for editorial guides.
//
// Owner decision 2026-12-16: the earlier exact five-guide allowlist, and the rule that kept
// anime/game readers away from the AVCams cam offer, are retired. Adult-entertainment guide
// categories may route readers to the approved AVCams viewer offer.
//
// What still applies (honesty and trust, not traffic routing):
// - only offers that are approved_active in ops/growth/offers/direct-offers.json may render
// - every sponsored button carries rel="sponsored" and a compact "Paid link" label
// - no income, earnings or safety claims, and no suggestion that the guide topic itself
//   is connected to the offer
// - trust-sensitive categories (privacy-safety-payment) stay free of sponsored exits
//
// Adding a category is a one-line change to GUIDE_OFFER_RULES. The policy test fails if a new
// guide category is added without being routed or listed in GUIDE_CATEGORIES_NOT_ROUTED.

export const GUIDE_OFFER_RULES = Object.freeze({
  'live-cams': Object.freeze({ offer: 'avcams', variant: 'live-cams' }),
  'hentai-anime': Object.freeze({ offer: 'avcams', variant: 'catalog' }),
  'adult-games': Object.freeze({ offer: 'avcams', variant: 'catalog' }),
  // Owner approved 2026-12-17: referral to official Stripchat model registration through the existing
  // AVCams /signup/model route. Referral only; never an income claim, job offer or studio route.
  'creator-platforms': Object.freeze({ offer: 'avcams', variant: 'creator' }),
  'webmaster-affiliate': Object.freeze({ offer: 'stripcash-affiliate-referral', variant: 'webmaster' })
});

// Categories deliberately outside the current rollout, with the reason on record.
export const GUIDE_CATEGORIES_NOT_ROUTED = Object.freeze({
  'privacy-safety-payment': 'trust-sensitive safety content: no sponsored exits',
  'adult-shops': 'second wave: route after the first rollout has measured clicks',
  'vr-ar': 'second wave: route after the first rollout has measured clicks',
  'free-videos': 'second wave: route after the first rollout has measured clicks',
  'dating-hookups': 'second wave: route after the first rollout has measured clicks',
  'premium-videos': 'second wave: route after the first rollout has measured clicks'
});

export function guideCommercialOffer(guide) {
  return GUIDE_OFFER_RULES[guide?.categorySlug]?.offer ?? null;
}

export function guideCommercialVariant(guide) {
  return GUIDE_OFFER_RULES[guide?.categorySlug]?.variant ?? null;
}
