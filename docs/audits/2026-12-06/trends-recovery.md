# Official Trends recovery acceptance (2026-12-06)

Production source evidence: [run 47599521820](https://github.com/heavenskybird/stripunion/actions/runs/47599521820), actual collect job 145924263124, main SHA `17c7693db56bcd4755ea4ce8da7fd7bb6144e8f4`. Official US RSS collected at `2026-12-06T02:41:53.612Z`, one request, 10 items, zero eligible adult-commercial candidates. The restored history cache came from run 47567885717. This is a historical source snapshot, not a current live claim.

| Archived snapshot window | Observations | Status | Maximum observed gap (minutes) |
| --- | ---: | --- | ---: |
| 4h | 1 | OBSERVATION_GAPS | 349.7 |
| 24h | 3 | OBSERVATION_GAPS | 595.5 |
| 48h | 6 | OBSERVATION_GAPS | 807.7 |
| 7d | 14 | OBSERVATION_GAPS | 1427.3 |

The hourly cron declaration does not establish hourly execution. These source-dated observation gaps remain unresolved; no history was manufactured or backfilled. Counts are archived RSS sampling, never search volume or Google Explore interest. Alpha API remains NOT_GRANTED. Official reference: https://support.google.com/trends/answer/3076011 .

Repair: report source freshness separately from provider publication timestamps. A retained snapshot older than 90 minutes cannot yield a timely review candidate or opportunity proposal, even if its item timestamp is within the existing 24-hour relevance window. Preserve archived candidates and history for diagnosis. Expose age, last attempt, and source date in summaries. A fresh empty feed remains distinct from missing source evidence. Collection backoff and provider restrictions remain unchanged.

Local direct RSS collection on 2026-12-06 returned TRANSPORT_FAILURE, no source snapshot; the report correctly said UNAVAILABLE and all windows INSUFFICIENT_HISTORY. This runtime limitation does not override the verified production job or prove production failure. No publishing, queue writes, social sends, or provider API access bypass was performed.

Remaining acceptance: merge only after exact-head CI review; observe the next normal production radar report for freshness fields. A bounded official current feed still cannot supply missing 7-day history. Scheduler reliability must be established from actual run timestamps and retained archives, independently of this reporting fix.
