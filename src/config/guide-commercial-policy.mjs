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
// - AGENTS.md: no unrelated monetization on noncommercial safety content, so second-wave categories
//   skip guides whose slug is about privacy, security, safety, scams, deletion or identity checks
//
// Owner decision 2026-12-18: release the remaining entertainment categories now, because too small a
// share of guides carried a clickable exit. They route to the same AVCams catalog exit as hentai-anime.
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
  'webmaster-affiliate': Object.freeze({ offer: 'stripcash-affiliate-referral', variant: 'webmaster' }),
  // Second wave (owner decision 2026-12-18). Safety-flavoured guides inside these categories stay ad-free.
  'vr-ar': Object.freeze({ offer: 'avcams', variant: 'catalog', skipTrustSensitiveSlugs: true }),
  'free-videos': Object.freeze({ offer: 'avcams', variant: 'catalog', skipTrustSensitiveSlugs: true }),
  'dating-hookups': Object.freeze({ offer: 'avcams', variant: 'catalog', skipTrustSensitiveSlugs: true }),
  'premium-videos': Object.freeze({ offer: 'avcams', variant: 'catalog', skipTrustSensitiveSlugs: true }),
  'adult-shops': Object.freeze({ offer: 'avcams', variant: 'catalog', skipTrustSensitiveSlugs: true })
});

// Whole-word slug match, so "verification" or "catalog" never trip it but "privacy", "account-deletion"
// or "age-check" do. Slugs are the only signal: cheap, deterministic, and visible to the CI audit.
const TRUST_SENSITIVE_SLUG = /(^|-)(privacy|private-data|security|safety|safe|safer|scam|scams|fraud|phishing|deletion|deactivation|identity|password|login|consent|harassment|cookie|cookies|age-check|age-verification)(-|$)/;

export function isTrustSensitiveGuide(guide) {
  return TRUST_SENSITIVE_SLUG.test(String(guide?.slug || ''));
}

function ruleFor(guide) {
  const rule = GUIDE_OFFER_RULES[guide?.categorySlug];
  if (!rule) return null;
  if (rule.skipTrustSensitiveSlugs && isTrustSensitiveGuide(guide)) return null;
  return rule;
}

// Categories deliberately outside the current rollout, with the reason on record.
export const GUIDE_CATEGORIES_NOT_ROUTED = Object.freeze({
  'privacy-safety-payment': 'trust-sensitive safety content: no sponsored exits'
});

export function guideCommercialOffer(guide) {
  return ruleFor(guide)?.offer ?? null;
}

export function guideCommercialVariant(guide) {
  return ruleFor(guide)?.variant ?? null;
}
