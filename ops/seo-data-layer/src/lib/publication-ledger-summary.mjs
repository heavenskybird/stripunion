// Source-ledger reporting only: never infer live availability or indexation.
export function summarizePublicationLedger(ledger) {
  const scope = 'editorial backlog entries; not verified live URLs or search-engine index coverage';
  const unavailable = (status) => ({ status, scope, updatedAt: null, totalEntries: null, publishedEntries: null, otherEntries: null });
  if (ledger == null) return unavailable('unavailable');
  if (!Array.isArray(ledger.queue)) return unavailable('invalid');
  const ids = new Set();
  let published = 0;
  for (const entry of ledger.queue) {
    if (!entry || typeof entry.id !== 'string' || !entry.id.trim() || ids.has(entry.id.trim()) ||
        typeof entry.status !== 'string' || !entry.status.trim()) return unavailable('invalid');
    ids.add(entry.id.trim());
    if (entry.status === 'published') published++;
  }
  return { status: 'available', scope, updatedAt: typeof ledger.updated_at === 'string' ? ledger.updated_at : null,
    totalEntries: ids.size, publishedEntries: published, otherEntries: ids.size - published };
}
