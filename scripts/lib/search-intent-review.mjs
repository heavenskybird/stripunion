import { createHash } from 'node:crypto';
const sha = value => createHash('sha256').update(value).digest('hex');
export function reviewedIntentEvidence(registry, sources, gsc) {
  if (registry.schemaVersion !== 1 || !Array.isArray(registry.clusters)) throw Error('INVALID_INTENT_REVIEW');
  const seen = new Set(); const ids = new Set();
  const window = gsc ? { property: gsc.siteUrl, startDate: gsc.startDate, endDate: gsc.endDate, collectedAt: gsc.collectedAt, scope: 'RETURNED_EXACT_URL_ROWS_IN_ONE_SEARCH_ANALYTICS_WINDOW_NOT_INDEX_STATE' } : null;
  const validDate = row => gsc && row.date >= gsc.startDate && row.date <= gsc.endDate;
  const clusters = registry.clusters.map(cluster => {
    if (!cluster.id || ids.has(cluster.id) || cluster.classification !== 'SAME_INTENT_DISTINCT_PROSE' || !cluster.rationale || cluster.members.length < 2) throw Error('INVALID_INTENT_CLUSTER'); ids.add(cluster.id);
    const members = cluster.members.map(member => {
      if (seen.has(member.slug)) throw Error('DUPLICATE_INTENT_MEMBER'); seen.add(member.slug);
      const source = sources.get(member.slug); const url = 'https://stripunion.com/guides/' + member.slug + '/';
      const status = !source ? 'SOURCE_MISSING' : sha(source.bytes) === member.sourceSha256 ? 'CURRENT' : 'STALE_TEXT_CHANGED';
      const pageRows = (gsc?.pageRows || []).filter(row => row.page === url && validDate(row));
      const queryRows = (gsc?.queryPageRows || []).filter(row => row.page === url && validDate(row) && typeof row.query === 'string' && row.query.trim());
      return { slug: member.slug, url, reviewStatus: status, title: source?.data.title ?? null, excerpt: source?.data.excerpt ?? null, headings: source?.data.sections.map(s => s.heading) ?? [], observedPageRows: pageRows.length, observedClicks: pageRows.reduce((n,r)=>n+(Number(r.clicks)||0),0), observedImpressions: pageRows.reduce((n,r)=>n+(Number(r.impressions)||0),0), observedQueryRows: queryRows.length, querySet: new Set(queryRows.map(row => row.query)), interpretation: pageRows.length ? 'OBSERVED_SEARCH_ROWS_NOT_INDEX_PROOF' : 'NO_RETURNED_ROWS_NOT_PROOF_OF_NOT_INDEXED' };
    });
    const crossTitle = new Set(members.map(m=>m.title)).size > 1;
    const querySets = members.map(m=>m.querySet); const sharedQueryCount = querySets.length ? [...querySets[0]].filter(q=>querySets.every(set=>set.has(q))).length : 0;
    return { id: cluster.id, intent: cluster.intent, classification: members.every(m=>m.reviewStatus==='CURRENT') ? cluster.classification : 'REVIEW_STALE', rationale: cluster.rationale, crossTitle, sharedObservedQueryCount: sharedQueryCount, members: members.map(({querySet,...m})=>m), nextAction: cluster.nextAction };
  });
  for (const control of registry.distinctIntentControls || []) if (control.ids.length !== 2 || control.ids.some(id=>!ids.has(id)) || !control.reason) throw Error('INVALID_DISTINCT_INTENT_CONTROL');
  return { reviewedAt: registry.reviewedAt, reviewBaseSha: registry.baseSha, sourceWindow: window, clusters, distinctIntentControls: (registry.distinctIntentControls || []).map(control => ({ ...control, reviewStatus: control.ids.every(id => clusters.find(c => c.id === id)?.classification === 'SAME_INTENT_DISTINCT_PROSE') ? 'CURRENT' : 'STALE_TEXT_CHANGED' })), note: 'Editorial intent judgments are source-bound. Query overlap is limited to returned rows, not proven competition or full demand. No preferred survivor, redirect, deletion or noindex is selected.' };
}
export function historicalIndexingEvidence(snapshot) {
  const entries = Object.entries(snapshot.googleExactUrlCoverage || {});
  if (!snapshot.checkedAt || !Number.isFinite(Date.parse(snapshot.checkedAt)) || entries.some(([,n])=>!Number.isSafeInteger(n)||n<0)) throw Error('INVALID_HISTORICAL_INDEXING_EVIDENCE');
  return { sourceRun: snapshot.sourceRun ?? null, observedAt: snapshot.checkedAt, scope: 'HISTORICAL_OFFICIAL_SAMPLE_AGGREGATES_NOT_CURRENT_URL_STATUS', requested: snapshot.scope?.requested ?? null, observed: snapshot.scope?.observed ?? null, aggregateCoverage: Object.fromEntries(entries), aggregateCount: entries.reduce((n,[,v])=>n+v,0), detailedVariantRows: snapshot.hubVariants?.length ?? 0, canonicalDifferences: (snapshot.hubVariants || []).filter(r=>r.googleCanonical&&r.userCanonical&&r.googleCanonical!==r.userCanonical).map(r=>({url:r.url,googleCanonical:r.googleCanonical,userCanonical:r.userCanonical})), currentIndexingStatus: 'UNKNOWN_RECRAWL_OR_CURRENT_EXPORT_REQUIRED', indexPercentage:null, note:'Aggregate rows are never expanded into invented URL identities; hub detail and total sample have different scope. Differences may predate the November canonical repairs.' };
}
