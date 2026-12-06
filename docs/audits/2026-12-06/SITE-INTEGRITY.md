# Site integrity acceptance evidence, 2026-12-06

Base: `b751ddbfc86b3b4798157f8df733b2a0b40184e8`. This is a source and reporting repair; it does not deploy or change hosting.

## Separate inventories

- Local production-indexable build: 2,887 distinct sitemap URLs, including 2,845 guide URLs; 2,840 Astro publication-ledger files, and 2,835 published jobs in `hourly-backlog.json` (the last count is the backlog reporting scope used by #228). These three inventories intentionally use different source datasets. These are source/build inventories, not proof of live deployment, submission, or indexing. Five guide modules have no corresponding ledger file; do not fabricate ledger history to equalize counts.
- Latest stored official Bing snapshot: `ops/seo-data-layer/data/raw/2026-12-04/bing.json`, collected December 5 at 09:13 UTC. Provider crawl date December 3: main InIndex 768, Blog InIndex 26. Keep the properties separate. Main CrawlErrors 2, returned crawlIssues empty: no failed URL identities can be inferred.
- Bing main feed records main sitemap UrlCount 2,737 and a separate Blog sitemap index UrlCount 27. Feed acceptance/counts describe the provider's observation, not the current 2,887-URL local artifact or a deployed/indexed percentage.
- Latest stored Domain GSC snapshot: `ops/seo-data-layer/data/raw/2026-12-03/gsc.json`, collected December 5 at 09:12 UTC, November 3–December 3 window. Search Analytics rows measure observed search activity, not a complete index inventory. Domain includes Blog; do not sum it with the Blog URL-prefix property.

## Public evidence and limits

Latest inspected main ecosystem health run: https://github.com/heavenskybird/stripunion/actions/runs/47605612166 (December 6 03:54 UTC, source `17c7693d`). Actual main job logs passed sitemap origin and staging-safe canonical checks; oracle job logged PASS. This does not establish deployment of the current `b751ddbf` source, complete live URL coverage, or a www redirect.

Direct public audit from the Cloud runtime returned WEB_FETCH_LIMITATION, so hosted observation was used. Actual GitHub-hosted run [47621928690](https://github.com/heavenskybird/stripunion/actions/runs/47621928690), observed December 6 at approximately 07:15 UTC, fetched the live sitemap HTTP 200: **2,887 unique URLs, zero duplicate entries, zero foreign-origin URLs**. This verifies public sitemap inventory, not the deployed body/fingerprint of every listed URL or a deployed source SHA.

The same actual artifact confirms **www redirect acceptance FAILED**: HTTPS www root, `/stripchat-alternatives/` and `/guides/creator-platform-public-search-indexing-audit/`, each with query parameters, returned HTTP 200 to GET and HEAD without Location. HTTP www returned 301 to HTTPS **www**, preserving path/query but retaining the wrong host. All twelve www acceptance probes therefore recorded `accepted:false`. The five sampled apex hub slash URLs returned 200, apex canonical and no noindex; their unslashed variants returned 301 to the slash canonical. This is a production observation of a remaining host-convergence defect, not a repaired redirect.

No provider API requests, index submissions, DNS, nameserver, CDN, WAF, or redirect configuration changes were made. The public-only workflow has contents:read, no service credentials and no production writer. Workflow success means observation completed; inspect each `accepted` field and COMPLETE/INCOMPLETE inventory state.

Hostinger-managed DNS/CDN is the latest owner evidence in #188; prior Cloudflare-zone instructions are superseded. Repository inspection found no `.htaccess`, `_redirects`, or request-serving redirect configuration. Astro is static and cannot issue an HTTP host-based 301 from a route component. There is no evidence this Hostinger Web App honors Apache or Cloudflare Pages configuration; adding an unverified rule would not establish a fix.

**Minimum owner-only action:** ask Hostinger support to confirm and persist a rule at the existing request-serving edge that matches only `www.stripunion.com`, returns 301 to `https://stripunion.com` plus the unchanged path and query, and leaves apex and Blog unaffected. Require a reversible rule identifier/rollback, then rerun the public evidence workflow and confirm GET/HEAD root, hub and guide acceptances. Do not use a broad hPanel domain-forward rule, change DNS/CDN, or configure avcams.online. This remains BLOCKED on a supported host-only rule; no production fix is claimed.

## Compiled canonical, duplication and link audit

Full local production build audit of all 2,887 sitemap URLs found zero missing/multiple/mismatched canonical tags and zero duplicate canonical groups. A full HTML anchor scan checked 121,936 internal absolute-path targets against actual built files/routes with zero missing targets. External URLs, fragment IDs and relative non-root paths were not asserted by that scan.

Normalized rendered `<main>` text excluding script/style found zero exactly identical body groups. Exact title matching found **21 collision groups across 43 guide URLs**. These are overlap candidates, not proof of identical content or a search-engine cannibalization outcome. For example, both geographic-eligibility guides have the same title and visitor-routing intent, but distinct summaries and checklist bodies; both first-meeting guides share a title and safety-planning intent but different wording. Do not automatically merge, redirect or noindex them without per-URL official query/canonical evidence and editorial selection of the best destination. Their current self-canonicals are syntactically valid; duplicate title intent remains a content consolidation backlog.

Collision groups (paths without `/guides/` prefix):

- `affiliate-program-geographic-eligibility-and-routing-audit` ; `affiliate-program-geographic-eligibility-review`
- `adult-dating-first-meetup-planning-checklist` ; `adult-dating-first-meeting-safety-planning`
- `dating-platform-message-access-model-comparison` ; `dating-platforms-compare-messaging-access-before-signing-up`
- `adult-shop-checkout-total-cost-transparency-audit` ; `adult-shop-order-total-price-transparency-audit`
- `free-video-cookie-storage-privacy-audit` ; `free-video-platform-browser-storage-privacy-audit`
- `adult-platform-upload-image-metadata-privacy-checklist` ; `adult-upload-image-metadata-privacy-check`
- `adult-games-community-feature-dependency-preflight` ; `adult-games-community-required-play-dependency-audit`
- `adult-shop-customer-support-escalation-prepurchase-check` ; `adult-shop-customer-support-preorder-readiness` ; `adult-shop-prepurchase-customer-support-readiness-audit`
- `adult-platform-managed-work-device-privacy-check` ; `adult-platform-managed-device-privacy-review`
- `adult-game-input-controls-accessibility-and-device-support-checklist` ; `adult-games-input-controls-accessibility-audit`
- `adult-shop-shipping-returns-and-discretion-checklist` ; `adult-shop-shipping-returns-prepurchase-checklist`
- `live-cam-credits-check-expiration-refund-and-unused-balance-terms` ; `live-cam-platform-unused-credit-policy-audit`
- `vr-adult-platform-controller-input-alternatives-fit` ; `vr-platform-controller-input-alternatives-fit`
- `adult-shop-recyclable-packaging-and-disposal-check` ; `adult-shop-packaging-end-of-life-information-check`
- `adult-shop-customer-support-prepurchase-audit` ; `adult-shop-prepurchase-customer-support-evidence-check`
- `adult-anime-platform-format-fit-comparison` ; `adult-anime-platforms-choose-streaming-manga-or-games`
- `premium-video-content-labels-filtering-fit` ; `premium-video-content-label-filter-audit`
- `adult-games-version-specific-review-context-check` ; `adult-games-review-demo-context-workflow`
- `live-cam-platform-audio-video-permission-boundary-check` ; `live-cam-platform-device-permission-audit`
- `dating-platform-paid-messaging-access-audit` ; `dating-platform-messaging-access-fit-checklist`
- `adult-shop-product-care-documentation-review` ; `adult-shop-product-care-instructions-comparison`

## Verification

- Six focused tests: passed, including sitemap-index traversal, duplicates, foreign-origin flags, HTTP/error scope, HTTP-to-HTTPS apex acceptance, exact GET/HEAD path/query redirect acceptance, and transport unknowns.
- Root tests: 213 passed / 0 failed at the implementation revision.
- `npm run check`: passed across 2,908 source/public files.
- Production-indexable build and `npm run check:prod-seo`: passed after disabling Astro telemetry in this sandbox. Initial build could not create the home telemetry directory; no application failure was inferred.
- Compiled internal-link scan: 121,936 local anchor targets checked, 0 missing files/routes. This does not establish external destination health or editorial intent uniqueness.
- These are local tests, not production acceptance or provider index improvements. Exact final-head CI and hosted observation artifacts must be checked separately.

## Sprint 2 reproducible diagnostics and release acceptance

Current main `228e64cc4159aa20eb70c7519b752c1cb7898c23` reconciled without rewriting prior work. The rebuilt sitemap has 2,892 URLs; the reproducible diagnostic confirms 21 title groups / 43 URLs and zero canonical issues. Stored GSC page evidence is November 4–December 4, collected December 6 at 07:31 UTC. No current URL Inspection/private category export is attached to this runtime; category diagnostics truthfully return UNAVAILABLE rather than invented counts. Owner's December 6 #188 comment attests successful main and Blog sitemaps from private GSC screenshots. Those statuses establish submission acceptance only. Domain Page Indexing totals may include alternative, redirect and excluded URLs; never divide them by the current sitemap count. Private screenshots/exports remain outside Git.

After a production-indexable build, run `node scripts/search-integrity-diagnostics.mjs`. It writes a local artifact containing all duplicate-title groups, each pair's normalized-main-text identity and heading/body token overlap, exact-window observed GSC page rows and canonical issues. Token overlap is a reproducible triage signal, not semantic equivalence. All collision groups require editorial intent review and exact-window query/page evidence before consolidation; no content deletion, redirect or noindex is authorized by a score. Missing Search Analytics rows are not proof of absence from the index.

For category diagnostics, add `--index-evidence /private/path/index-evidence.json` for an existing `collect-search-index-evidence.mjs` artifact, or `--gsc-export /private/path/normalized-export.json`. A normalized export has `source`, `property`, `sourceAsOf`, optional `exportedAt`, and `rows` with public `url` plus `category` (original GSC reason text or DISCOVERED_NOT_INDEXED / CRAWLED_NOT_INDEXED / REDIRECT_ERROR / NOINDEX / NOT_FOUND / CANONICAL_MISMATCH / INDEXED; expected alternate-canonical and page-with-redirect exclusions are separately categorized). Do not put private export files in the repository. Query strings and fragments are removed from diagnostic sample URLs; foreign hosts and property mismatches are rejected. Output contains category counts within the **returned sample**, at most five example URLs per category, provenance timestamp and input hash; it never computes an index percentage. Missing category exports remain UNAVAILABLE/unknown, not zero. URL Inspection itself does not expose the complete Page Indexing dashboard. Select export samples of discovered-not-indexed, crawled-not-indexed, redirect errors, unexpected noindex/404 and canonical mismatch from official GSC; distinguish intentional excluded/redirect URLs before any repair. No provider network calls or quota consumption occur in this diagnostic.

Safe postmerge acceptance (read-only, public requests only): `gh workflow run search-public-inventory.yml --repo heavenskybird/stripunion --ref main`; inspect the resulting `public-search-inventory-<run>` artifact. A green collection run does not accept a failed www redirect. `node scripts/search-public-audit.mjs` is the equivalent local read-only command. These commands do not publish content, submit URLs, change social flags or modify hosting. The diagnostic workflow also builds and audits the merged source; that is source acceptance, not a live fingerprint of every page or proof of ranking uplift.
