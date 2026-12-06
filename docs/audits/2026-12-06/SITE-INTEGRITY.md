# Site integrity acceptance evidence, 2026-12-06

Base: `b751ddbfc86b3b4798157f8df733b2a0b40184e8`. This is a source and reporting repair; it does not deploy or change hosting.

## Separate inventories

- Local production-indexable build: 2,887 distinct sitemap URLs, including 2,845 guide URLs; 2,840 Astro publication-ledger files, and 2,835 published jobs in `hourly-backlog.json` (the last count is the backlog reporting scope used by #228). These three inventories intentionally use different source datasets. These are source/build inventories, not proof of live deployment, submission, or indexing. Five guide modules have no corresponding ledger file; do not fabricate ledger history to equalize counts.
- Latest stored official Bing snapshot: `ops/seo-data-layer/data/raw/2026-12-04/bing.json`, collected December 5 at 09:13 UTC. Provider crawl date December 3: main InIndex 768, Blog InIndex 26. Keep the properties separate. Main CrawlErrors 2, returned crawlIssues empty: no failed URL identities can be inferred.
- Bing main feed records main sitemap UrlCount 2,737 and a separate Blog sitemap index UrlCount 27. Feed acceptance/counts describe the provider's observation, not the current 2,887-URL local artifact or a deployed/indexed percentage.
- Latest stored Domain GSC snapshot: `ops/seo-data-layer/data/raw/2026-12-03/gsc.json`, collected December 5 at 09:12 UTC, November 3–December 3 window. Search Analytics rows measure observed search activity, not a complete index inventory. Domain includes Blog; do not sum it with the Blog URL-prefix property.

## Public evidence and limits

Latest inspected main ecosystem health run: https://github.com/heavenskybird/stripunion/actions/runs/47605612166 (December 6 03:54 UTC, source `17c7693d`). Actual main job logs passed sitemap origin and staging-safe canonical checks; oracle job logged PASS. This does not establish deployment of the current `b751ddbf` source, complete live URL coverage, or a www redirect.

Direct public audit from the current Cloud runtime returned WEB_FETCH_LIMITATION for hosts and sitemap. The live sitemap total and www redirect acceptance remain UNKNOWN, not zero or production downtime. No provider API requests, index submissions, DNS, nameserver, CDN, WAF, or redirect configuration changes were made.

The new public-only workflow archives actual GET/HEAD observations, exact expected path/query redirects, and bounded sitemap traversal. Workflow success means evidence collection completed, not that redirects were accepted; inspect each `accepted` field (true/false/null) and sitemap COMPLETE/INCOMPLETE state.

Hostinger-managed DNS/CDN is the latest owner evidence in #188; prior Cloudflare-zone instructions are superseded. Minimum owner-only action, if hosted observations confirm failure: ask Hostinger whether the existing plan supports a host-only www 301 preserving path/query with rollback. Do not create a broad root redirect or change DNS/CDN blindly.

## Verification

- Six focused tests: passed, including sitemap-index traversal, duplicates, foreign-origin flags, HTTP/error scope, HTTP-to-HTTPS apex acceptance, exact GET/HEAD path/query redirect acceptance, and transport unknowns.
- Root tests: 213 passed / 0 failed at the implementation revision.
- `npm run check`: passed across 2,908 source/public files.
- Production-indexable build and `npm run check:prod-seo`: passed after disabling Astro telemetry in this sandbox. Initial build could not create the home telemetry directory; no application failure was inferred.
- Compiled internal-link scan: 121,936 local anchor targets checked, 0 missing files/routes. This does not establish external destination health or editorial intent uniqueness.
- These are local tests, not production acceptance or provider index improvements. Exact final-head CI and hosted observation artifacts must be checked separately.
