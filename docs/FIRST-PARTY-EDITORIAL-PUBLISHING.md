# First-party editorial publishing

StripUnion no longer treats WPWriter as critical publishing infrastructure.

## Primary high-throughput path

GitHub-tracked editorial guides under `src/data/guides/*.js` publish directly to the canonical Astro site through the existing Hostinger deployment from `main`.

The path is:

`hourly growth engine -> GitHub guide module -> PR/checks -> main -> Hostinger deploy -> live guide -> editorial-distribution.yml -> Buffer/X + Telegram`

This path:
- does not consume WPWriter post-generation credits;
- supports category rotation and many independent article files;
- generates indexable static URLs under `/guides/<slug>`;
- adds guides to the main sitemap automatically;
- exposes relevant guides from their category hubs;
- generates non-explicit category cover art without an image-generation quota;
- waits for the production URL to return HTTP 200 before social distribution.

## Current controlled WordPress path

As of 2026-12-06, `wordpress-editorial-publish.yml` is intentionally retired (`if: false`). Its two legacy queue files are historical payloads, not a new editorial workload. Do not re-enable that consumer or replay it. The current `blog-editorial-preview.yml` supports `prepare`, exact-review `publish`, and zero-POST `reconcile`; it has no scheduled authoring producer. This explains why healthy site checks and Astro guide production do not restore Blog cadence.

The new `inspect` mode performs authenticated GET inventory and journal reads only. Its sanitized artifact reports published/unpublished counts, latest published date, and held journal entries; it excludes draft titles, bodies, credentials and provider error text. Authentication and journal failures remain explicit blockers. This mode does not enable publishing or prove a live publication. Authenticated edit-context reads do not prove `publish_posts` capability; the sanitized report explicitly keeps publisher capability UNVERIFIED.

Before a controlled repair, run inspect, supply a fresh complete inventory to prepare, choose a Blog-specific brief distinct from existing Astro/Blog intents, and review the exact resulting artifact. Publication still requires the existing operator allowlist, main-only first attempt, enabled flag, review hash, and durable journal. Do not enable social sends or replay unknown outcomes.

The shared authenticated inventory reader also checks WordPress `X-WP-Total` and `X-WP-TotalPages`, expected page lengths, and unique positive post IDs. Missing/changing totals, duplicate identities and partial pages hold the scan without retries or publication; a genuine zero-count response is valid. This is a consistency check on observed pagination, not an atomic database snapshot: keep the existing fresh-inventory, create-only slug check, review, and durable intent gates authoritative. No reader can infer unpublished-content quality from a count. Official pagination contract: https://developer.wordpress.org/rest-api/using-the-rest-api/pagination/ .

## Historical first-party WordPress path

For content that belongs on `blog.stripunion.com`, GitHub publishes directly through the WordPress REST API using the dedicated publisher account and Application Password. WPWriter is not in the critical path.

Workflow:
`.github/workflows/wordpress-editorial-publish.yml`

Publisher:
`scripts/publish-wordpress-json.mjs`

Payloads:
`ops/editorial/wordpress-queue/*.json`

Publication ledger:
`ops/editorial/publication-ledger/wordpress/*.json`

The workflow runs automatically when queue JSON files are added or changed on `main`, and can also be run manually for a specific queue file.

Required GitHub configuration:
- repository variable `WP_SITE_URL=https://blog.stripunion.com`
- repository secret `WP_USERNAME`
- repository secret `WP_APP_PASSWORD`

Use a dedicated WordPress Editor user/application password. Never reuse or commit the normal administrator password.

### Supported first-party capabilities

The publisher now supports:
- idempotent create/update by slug;
- draft/private/publish status;
- category and tag resolution by real ID or by name;
- controlled creation of missing terms when `create_missing_terms=true`;
- repository, remote or quota-free generated featured images;
- media upload, alt text, title and caption;
- automatic Main-to-Blog cross-link fallback plus explicit related links;
- best-effort Yoast title/meta/focus-keyword writes when the site's REST configuration exposes those fields;
- live HTTP/canonical/noindex verification for published URLs;
- sitemap-evidence checks;
- a GitHub publication ledger for every queue item.

New first-publish transitions are also observed by the first-party StripUnion Growth Bridge WordPress plugin, which dispatches `social-distribution.yml` for Buffer/X and Telegram. The installed IndexNow/SEO layer can continue to react to the normal WordPress publish transition.

If Yoast private meta is not writable through WordPress core REST, the publisher does not fail the article. WordPress title/excerpt remain the safe fallback, and the ledger records whether Yoast REST writes were available. A future first-party plugin endpoint can expose only the required SEO keys if we decide the extra write control is worth maintaining.


## Historical production acceptance — 2026-10-04

This historical run verified the old path on that date; it does not establish current authentication or editorial cadence.

Verified:
- GitHub Actions authenticates to `blog.stripunion.com` with the dedicated WordPress publisher Application Password.
- Slug-based create/update is idempotent.
- Category-name resolution works and controlled category/tag creation is supported.
- Yoast title, meta description and focus-keyword fields are writable through the current WordPress REST configuration.
- Generated non-explicit editorial cover images upload successfully with alt text/title metadata.
- Published pages pass live HTTP 200, self-canonical/noindex checks and appear in the post sitemap.
- The first production post published through this path triggered the StripUnion Growth Bridge, and the downstream `social-distribution.yml` run completed both Buffer/X and Telegram steps successfully.
- Publication results are persisted under `ops/editorial/publication-ledger/wordpress/`.

This means WPWriter is no longer required for routine high-throughput Blog publishing. It remains optional for inspection or ad-hoc assistance.

## Example payload

```json
{
  "title": "Example Guide",
  "slug": "example-guide",
  "excerpt": "Concise search/social summary.",
  "content": "<h2>Section</h2><p>Production-ready HTML.</p>",
  "status": "publish",
  "categories": ["Adult Games"],
  "tags": ["privacy", "beginner guide"],
  "create_missing_terms": true,
  "seo": {
    "title": "Example Guide | StripUnion",
    "description": "A concise meta description.",
    "focus_keyword": "example guide"
  },
  "featured_image": {
    "mode": "auto",
    "alt_text": "Abstract editorial illustration for the example guide"
  },
  "related_links": [
    {
      "title": "StripUnion Guides",
      "url": "https://stripunion.com/guides/"
    }
  ]
}
```

## Tool independence

WPWriter is deprecated from the production critical path. It may remain connected temporarily for read-only CMS inspection or ad-hoc noncritical assistance, but hourly production must not depend on its credits, generation, images, SEO writes or publish action.

The same rule applies to future tools: if quotas, pricing, permissions or reliability constrain the content objective, preserve the useful capability and move the critical path to first-party or replaceable infrastructure.


## Structured hourly backlog and fallback behavior

The first-party publisher is fed by a repository-managed workload control plane at `ops/editorial/hourly-backlog.json`. This file tracks the 5/hour and 120/24h objectives, category/intents, source requirements, approved monetization constraints, and current status. It is deliberately separate from article bodies so workload planning can remain stable while individual Main or Blog payloads are independently authored, reviewed, and published.

Run `npm run check:editorial-backlog` to validate the queue. CI runs the same validation.

If one authoring or delivery tool is unavailable, use the fallback ladder documented in `docs/RESILIENT-GROWTH-RUNTIME.md`. A fallback is valid only when it is another normal authorized path for the same allowed work; it must not be used to evade a platform safety decision.


## Content Factory V1

The provider-neutral Content Factory is documented in `docs/CONTENT-FACTORY.md`. Approved workers emit JSON artifacts under `ops/editorial/content-artifacts/`; the deterministic compiler validates quality/evidence requirements and produces Astro guide modules. New Astro publications are recorded after live verification and social distribution in `ops/editorial/publication-ledger/astro/`, allowing precise rolling production accounting.
