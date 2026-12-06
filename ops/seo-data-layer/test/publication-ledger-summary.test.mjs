import test from 'node:test';
import assert from 'node:assert/strict';
import { summarizePublicationLedger } from '../src/lib/publication-ledger-summary.mjs';

for (const [input, status, publishedEntries] of [
  [
    null,
    "unavailable",
    null
  ],
  [
    {},
    "invalid",
    null
  ],
  [
    {
      "queue": []
    },
    "available",
    0
  ],
  [
    {
      "updated_at": "2026-12-06",
      "queue": [
        {
          "id": "a",
          "status": "published"
        },
        {
          "id": "b",
          "status": "draft"
        }
      ]
    },
    "available",
    1
  ],
  [
    {
      "queue": [
        {
          "id": "a",
          "status": "published"
        },
        {
          "id": "a",
          "status": "published"
        }
      ]
    },
    "invalid",
    null
  ],
  [
    {
      "queue": [
        {
          "id": "a",
          "status": null
        }
      ]
    },
    "invalid",
    null
  ]
]) {
  test(`publication ledger ${status}: ${JSON.stringify(input)}`, () => {
    const report = summarizePublicationLedger(input);
    assert.equal(report.status, status);
    assert.equal(report.publishedEntries, publishedEntries);
    assert.match(report.scope, /not verified live URLs/);
    if (status === 'available') assert.equal(report.totalEntries, report.publishedEntries + report.otherEntries);
    else assert.equal(report.totalEntries, null);
  });
}
