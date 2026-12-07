# Intent and historical indexing maintenance

Base: `3e33de1ba9466b65e2bfc538061a2a2d39bc047a`, including #235. The minimal README and current Hostinger rule/Force HTTPS configuration are preserved. Reserved-character HTTP handling remains the owner-deferred P3 limitation, not an implementation task in this change.

## Reviewed intent, not title similarity alone

`ops/seo-data-layer/config/intent-overlap-review.json` records an editorial review of the 43 guide modules identified by the previous 21 exact-title groups. It examines their excerpts, section headings and section text, with a reason for each classification. All have distinct prose; none is asserted to be a byte-identical page or a proven search-engine cannibalization outcome.

The review identifies **19 same-intent clusters**. Two title-only blind spots are material:

- Five adult-shop support guides span two title groups, but each evaluates contact routes, useful answers, privacy, policy clarity and escalation **before ordering**. “Before placing an order” versus “Before you place an order” does not establish different reader intent; escalation is already discussed by the broader guides.
- Four dating messaging guides span two title groups, but each maps initiation/replies, membership gates, discovery/privacy and account exit **before joining or paying**. The wording “creating an account” versus “choosing a membership” does not provide a separate task when both bodies cover both stages.

The remaining 17 clusters each represent the same reader decision with overlapping criteria. Their module-specific rationales are recorded in the registry. Adjacent topics are explicitly protected as distinct: product cleaning/storage versus end-of-life disposal; retailer support access versus concrete shipping/return terms; camera/microphone permissions versus cookies/browser storage. Shared vocabulary is insufficient to consolidate those tasks.

Every reviewed member has a SHA-256 of its exact source. The diagnostic emits excerpts/headings plus CURRENT, STALE_TEXT_CHANGED or SOURCE_MISSING. A changed source invalidates the cluster verdict, preventing stale reviews from silently applying to revised content. Distinct-intent controls also expose stale status. **No preferred surviving URL is selected**, and no URL, canonical, content, indexing directive or internal navigation is changed. A consolidation proposal needs a reviewed content combination, exact-URL query evidence and a separate controlled redirect/rollback decision.

## Query evidence and consistency

The reproducible diagnostic attaches exact-URL page observations and query-row counts from a single dated GSC snapshot, plus the count of queries shared by every member of a cluster. It does not output raw query text. Zero returned rows or shared queries means insufficient returned evidence, not zero demand, no indexing, or proof of distinct intent. It never combines Domain and Blog properties or compares unrelated windows.

At this base the default Domain snapshot is November 4–December 4, collected December 6 at 12:43 UTC. Rebuilt canonical/sitemap checks cover 2,907 URLs and found zero canonical issues. The two cross-title clusters have zero queries returned for every member in common; there is therefore no evidence-based ranking winner to select. Exact window/source metadata and all member counts are in the generated diagnostic artifact, not hard-coded as current operational truth.

## Historical official samples remain historical

The diagnostic now reads the existing official November 12 sample (`docs/audits/2026-11-12/search-first/index-evidence.json`, run 43252762665, observed 15:54:31 UTC). Its 45 inspected URLs had aggregate states: 3 submitted/indexed, 33 unknown, 8 discovered-not-indexed and 1 redirect. Only 10 hub-variant detail rows exist in that compact artifact. Aggregate counts are not expanded into invented per-URL rows.

Three detailed variant rows show different Google/user canonical values. They predate the November canonical repairs and are reported as historical differences, **not current broken tags or proof of recovery after recrawl**. The current compiled canonical checks remain separate. The current indexing-category field stays UNAVAILABLE without a current URL Inspection/export input.

The owner's later private export review, attested in #188 on December 6, is a separate historical sample: 1,000 discovered examples (975 guide paths), 27 noindex records on www, 13 historical Blog 404s, and 26 crawled-not-indexed rows reducing to 20 normalized addresses. Private originals are not available in this checkout; their provider as-of and exact URL identities must not be invented. The six normalization overlaps are not automatically six duplicate live pages. www records may now redirect and Blog records may be historical; no validation is marked complete before official recrawl/current evidence. These sample totals are never divided by today's sitemap or treated as domain-wide percentages.

Run `node scripts/search-integrity-diagnostics.mjs` after the production-indexable build. Existing public workflow artifacts now include `intentReview` and `historicalIndexing`, while retaining current `indexing` status separately. No provider requests, quota use, submissions or production mutations are added.
