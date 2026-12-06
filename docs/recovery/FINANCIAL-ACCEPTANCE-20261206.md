# Financial attribution acceptance — 2026-12-06

Source base: `b751ddbfc86b3b4798157f8df733b2a0b40184e8`. Issue #174 remains open.

## Settlement evidence

The owner confirms USD settlement currency and receipt of an actual historical payout. This is **owner-attested historical settlement evidence**, not a reviewed provider-ledger reconciliation. The machine-readable revenue truth keeps this attestation separate from confirmed scoped commission, source windows and page attribution. No payout amount, wallet, transaction identifier or statement is included here. Historical UNKNOWN postback currencies remain unchanged.

## Observed scope

Latest committed attribution snapshot was collected 2026-12-05T09:13:22.217Z and has 17 postbacks, 4 matched, 13 unmatched. Diagnostic counters cover 4 events since 2026-11-12T05:23:11.967Z: 3 matched and 1 missing-member-ID event. Therefore one missing-ID cause is evidenced; the other 12 unmatched causes remain unproven. These are cumulative counters, not a 7/28-day cohort. The receiver does not expose event-level records through its summary API. Event counts are not unique buyers, and missing transaction IDs leave economic-event deduplication unproven. The existing receiver fingerprint includes member ID, normalized event type, amount, currency and transaction ID; without a transaction ID, equal-valued repeated economic events may share a fingerprint. No production deduplication migration is attempted without a provider identity contract and reviewed rollback.

Partner snapshot collected 2026-12-05T09:13:21.862Z uses the default aggregate endpoint with undocumented date-window semantics. It cannot reconcile historical payout receipt, Today dashboard activity, first-party cumulative events or GA4's consented analytics population. Provider evidence: [SEO collection run](https://github.com/heavenskybird/stripunion/actions/runs/47503056856), actual collection job log, and tracked source snapshots. This run predates the current implementation and is not its CI/deployment evidence.

## Implemented safeguards

- Reject contradictory total/matched/unmatched or diagnostic-window counters as `COUNTER_SCOPE_UNKNOWN`, rather than subtracting impossible causes from history.
- Use the same evidence rules in funnel diagnostics; do not clamp an impossible count into an apparent explanation.
- An ambiguous, untimed, reversed or expired click identity cannot establish a source-page attribution claim.
- Record owner payout attestation without an amount or invented reconciliation.

No Worker writes, production consent changes, synthetic clicks/conversions, financial reassignment or offer activation are performed. Existing GA4 denied/granted/revoked behavior is evaluated by offline tests, which do not prove production GA4 ingestion. Commercial CTA/disclosure changes remain independent open PRs; unapproved destinations remain disabled.

## Remaining acceptance

1. Privately review same-window provider Statistics and Payout History, timezone, campaign/source/SubID, currency and amount semantics, transaction identity and approved/paid statuses. Keep original records and exact amounts outside the public repository; publish only approved non-sensitive reconciliation status.
2. Explain historical unmatched records only when event-level source evidence supports the classification. Do not infer consent loss, expiry or parser defects from aggregate counters.
3. Verify an owner-consented production GA4 trace, without a purchase/postback or partner diagnostic click. Offline consent fixtures do not satisfy this acceptance.
4. Merge only after exact-head checks; deployment and post-merge production acceptance remain separate.
