# Financial attribution acceptance — 2026-12-06

Source base: `b751ddbfc86b3b4798157f8df733b2a0b40184e8`. Issue #174 remains open.

## Settlement evidence

The owner confirms USD settlement currency and receipt of an actual historical payout. This is **owner-attested historical settlement evidence**, not a reviewed provider-ledger reconciliation. The machine-readable revenue truth keeps this attestation separate from confirmed scoped commission, source windows and page attribution. No payout amount, wallet, transaction identifier or statement is included here. Historical UNKNOWN postback currencies remain unchanged.

## Observed scope

At Sprint 1 source base, the attribution snapshot was collected 2026-12-05T09:13:22.217Z and has 17 postbacks, 4 matched, 13 unmatched. Diagnostic counters cover 4 events since 2026-11-12T05:23:11.967Z: 3 matched and 1 missing-member-ID event. Therefore one missing-ID cause is evidenced; the other 12 unmatched causes remain unproven. These are cumulative counters, not a 7/28-day cohort. The receiver does not expose event-level records through its summary API. Event counts are not unique buyers, and missing transaction IDs leave economic-event deduplication unproven. The existing receiver fingerprint includes member ID, normalized event type, amount, currency and transaction ID; without a transaction ID, equal-valued repeated economic events may share a fingerprint. No production deduplication migration is attempted without a provider identity contract and reviewed rollback.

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

## Sprint 2 — October 23 investigation and bounded official collection

Current reconciled-main snapshot (file date 2026-12-05, actual collection 2026-12-06T07:31:44.415Z) has 20 postbacks, 4 matched and 16 unmatched. Seven diagnostic events comprise 3 matched and 4 missing-member-ID events. Four unmatched causes are now evidenced; the same 12 historical causes remain unproven. The directory date is a snapshot label, not a provider reporting period.

The owner's latest Issue #174 comment corroborates that private official dashboard, Statistics and Payout History screenshots support account-level historical settlement and recent commission. The screenshots themselves were unavailable to this execution; their exact values remain private. This does not establish transaction/page joins or change the 12 unexplained historical events.

Repository history shows no tracked changes to central affiliate routes, CTA code, site configuration, analytics layout or Worker services in October 20–25. The nearby October 22 commit `6f81ef0d78bb42cc5b062005a2be70b508258ba4` isolates R1 metadata kick branches from Hostinger deployments and changes four workflow files. This is a chronology candidate, not proof of a click-count cause or of an actual deployed change. Deployment records and external provider changes remain separate evidence. Git history alone cannot explain human traffic, bot filtering or partner deduplication.

Existing October daily StripCash files are collection observations of a **default aggregate**. Their retained metric allowlist has no click counts or explicit provider reporting period/timezone. File dates must not be used as daily provider click cohorts, and absence of retained clicks does not prove the provider API lacks clicks. Therefore these files cannot quantify or establish the owner-observed October 23 discontinuity.

The official [Statistics API guide](https://help.stripcash.com/hc/en-us/articles/30210343874076-How-do-I-use-the-Stripcash-Statistics-API), checked 2026-12-06, documents copying dashboard filters and explicitly demonstrates `groups[]=groupTotal`, `filters[includeTraffic]=true`, `filters[from]`, `filters[to]`. It does not establish the account timezone, currency semantics, supported daily grouping name or response-period acknowledgement. The [official attribution guide](https://help.stripcash.com/hc/en-us/articles/30210859495196-How-long-is-a-visitor-attributed-to-my-userId) distinguishes a 90-day pre-registration tracking cookie from persistent registered-member commission attribution. Neither should be equated to the Worker's local retention window.

The existing collector now supports **opt-in** `STRIPCASH_STATS_FROM` and `STRIPCASH_STATS_TO`: both valid dates, 1–31 inclusive days, documented total grouping and traffic filter only. It retains `clicks` when actually returned. `requestedWindow` is labeled REQUESTED_NOT_PROVIDER_VALIDATED; `reportingPeriod` stays null. No guessed currency, timezone, grouping or SubID filter is sent. With no new environment variables the existing default request stays unchanged. No provider call was made to validate the scoped response here.

Dated execution is deliberately blocked in GitHub Actions before the request. Run only in the existing private authorized credential environment; the collector writes a mode-0600 snapshot in a mode-0700 temporary directory outside the repository and logs only its local path plus metric count. Do not upload it as a public Actions artifact or commit it. Do not dispatch the older revenue `--live` workflow until its monetary logs/artifacts have been separately privacy-reviewed.

For a defensible discontinuity comparison, privately compare October 16–22 and October 23–29 under identical account, timezone, UI traffic definition and filters. Retain provider-acknowledged dates and UI/API metadata; distinguish click events from unique people. Review actual deployment timestamps and provider reporting/filter changes. Report only a non-sensitive comparison verdict after owner review, with no financial amounts, identifiers or transaction records. These missing diagnostics do not block the independent safe counter/attestation repair in PR #230.


## Provider-generated grouped query contract (owner UI, 2026-12-06)

The Statistics UI's Get API for external action supplies indexed groups `groupDay`, `groupCampaign`, `groupSource`, `p1`, `p2` plus `filters[includeImpressions]`, `filters[includeClicks]`, `filters[from]`, `filters[to]` at the existing statistics endpoint. This confirms the request syntax, not the returned schema, timezone, pagination or period acknowledgement. The UI export spans a date difference of 90 days; the private query builder bounds requests to that maximum. No user identifier or token is included in the generated query. Bearer authorization follows the official Statistics API guide above.

The separate `stripcash-grouped-private.mjs` CLI accepts `STRIPCASH_STATS_FROM`, `STRIPCASH_STATS_TO` and the existing `STRIPCASH_STATS_API_TOKEN` environment variable in an authorized private Linux environment only. It refuses CI/GitHub Actions, writes unreviewed raw JSON in a protected temporary directory outside the repository, and does not print payloads or financial data. The normal scheduled aggregate collector remains unchanged. Run `node ops/seo-data-layer/src/collectors/stripcash-grouped-private.mjs` only where credentials are already securely available. Compare the actual response privately with the same-window UI export before designing a normalizer; never sum nested subtotals, infer currency or rewrite historical attribution from the requested dates alone. Do not commit the output or upload it as an Actions artifact. No live grouped API request has yet been validated.

The grouped response is a single unreviewed response: schema, pagination/completeness, provider currency semantics and timezone are explicitly unverified. The client does not follow guessed pagination URLs or sum nested subtotals; an operator must inspect returned metadata privately before claiming complete coverage. Response reading is capped at 16 MiB with a fixed sanitized failure, so a large grouped export requires reviewed narrower date windows rather than uncontrolled fetching. The maximum is a 90-day **date difference** (up to 91 inclusive civil dates), matching the owner-provided UI query; it is not a verified 90-day provider reporting cohort. Private writer permissions and refusal of repository output roots are covered by offline fixtures.
