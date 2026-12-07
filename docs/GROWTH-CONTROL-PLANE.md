# Growth Control Plane v1

## Purpose

The first Control Plane stage moves operational state away from Git without making a database a publication dependency before it has been proven.

Current repository files remain authoritative during **shadow mode**:

- `ops/editorial/hourly-backlog.json`
- `ops/editorial/publication-ledger/astro/*.json`
- `ops/growth/opportunities/latest.json`
- `ops/growth/offers/direct-offers.json`

`scripts/sync-growth-control-plane.mjs` mirrors that state into PostgreSQL/Supabase. The producer continues to work normally when the database is absent or temporarily unavailable.

## Why shadow mode first

A direct cutover would turn a new database into a single point of failure for an hourly system that is already publishing successfully. Shadow mode provides a reconciliation period where Git and PostgreSQL can be compared before claims, retries and publication state are switched to database authority.

## Tables

The schema in `ops/control-plane/schema.sql` creates:

- `control_plane_runs`
- `growth_opportunities`
- `content_jobs`
- `publications`
- `affiliate_offers`
- `growth_observations`
- `growth_experiments`
- `visual_checks`
- `dead_letters`

The Control Plane now writes all of these operational layers: repository state, normalized observations, experiment state, visual QA history and dead-letter audit records.

Row Level Security is enabled with no anonymous policies. GitHub Actions uses a service-role credential server-side only.

## One-time setup

1. Create a Supabase Free project (or compatible PostgreSQL instance with a PostgREST endpoint).
2. Apply `ops/control-plane/schema.sql` in the SQL editor.
3. Add repository variable `SUPABASE_URL`.
4. Create a Supabase **secret API key** (`sb_secret_...`) and add it as repository secret `SUPABASE_SECRET_KEY`. The legacy `SUPABASE_SECRET_KEY` is supported only as a fallback.
5. Run `npm run sync:growth-control-plane` through the hourly producer or a manual Actions run.

Never put the service-role key in source, chat, browser JavaScript or public logs.

## Runtime behavior

Without both settings:

```
SUPABASE_URL
SUPABASE_SERVICE_ROLE_KEY
```

the sync prints a structured skip and exits successfully.

`ops/control-plane/mode.json` controls authority. In `shadow` mode, sync/read failures remain non-blocking for publishing. After a separately reviewed promotion to `authoritative`, Control Plane reads and writes become required and failures stop the producer rather than allowing stale queue state.

## Migration gates

Do not promote PostgreSQL to operational authority until all are true:

1. at least 24 consecutive hourly syncs succeed;
2. job counts reconcile with the repository backlog;
3. publication counts and slugs reconcile with the publication ledger;
4. opportunity and offer mirrors show no destructive overwrite or missing rows;
5. credentials remain server-side and RLS remains enabled.

The repository now implements these layers before promotion:
1. batch claim/lease checkpoint in `content_jobs`;
2. retry audit through `dead_letters`;
3. visual-QA persistence;
4. experiment state and attribution observations;
5. opportunity and publication mirrors;
6. an hourly readiness evaluator.

`.github/workflows/control-plane-authority-promotion.yml` evaluates readiness automatically. The workflow has read-only contents permission and no persistence step. Reliability R1 keeps `AUTO_PROMOTE=false`, and the evaluator itself cannot write `mode.json` even if a caller sets it true. Passing readiness is diagnostic only. Promotion requires a separately authorized change after R1 acceptance; this sprint retains shadow mode.

Git should continue to store code, content artifacts and durable reports, not real-time locks or leases.

R1 uses GitHub Actions job concurrency for the Producer lock. A small audit/admission receipt on the isolated `codex/editorial-r1-runtime` branch survives workflow interruption and enforces cadence/retry limits; it does not introduce a database lease or promote Supabase. The canonical five-guide checkpoint remains with content on `main`. See `docs/RELIABILITY-R1.md`.

Mirror diagnostics use primary-key ordered, exact-count/range checked pages and repeat the entire identity scan. Smaller server caps are followed until the exact total; changed counts, duplicate/invalid identities, incomplete ranges, scan-budget exhaustion or changed ordered identity sequences fail closed. Repeated equality detects observed identity churn; separate REST requests and tables are not a transactional snapshot, and changes that occur and reverse between requests cannot be excluded. Only primary-key identities are retained. Cadence acceptance remains independently required; no database backfill or authority change is authorized by mirror completeness.

The bounded branch acceptance job for PR #238 reads only the four mirror primary keys through existing authorized credentials and reports counts plus MD5 of UTF-8 byte-ordered, byte-length-prefixed identities. It logs no identities or credentials, verifies `mode.json` is unchanged and shadow, and performs no database writes. Compare those fingerprints with independent read-only SQL before/after observations from the same fixed repository/source window; MD5 is a diagnostic comparison, not a security or atomicity guarantee. The independent cadence gate is unchanged.

Pagination guidance was checked against the current [Supabase changelog](https://supabase.com/changelog.md), [ordered inclusive ranges](https://supabase.com/docs/reference/javascript/range) and [exact count option](https://supabase.com/docs/reference/javascript/select). The raw fetch client does not inherit SDK automatic retries; transient failures hold diagnostics rather than silently changing the observation window.
