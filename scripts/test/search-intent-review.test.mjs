import test from 'node:test';import assert from 'node:assert/strict';import {createHash} from 'node:crypto';
import {reviewedIntentEvidence,historicalIndexingEvidence} from '../lib/search-intent-review.mjs';
const hash = s => createHash('sha256').update(s).digest('hex');
const registry = {schemaVersion:1,reviewedAt:'2026-12-06',baseSha:'abc',clusters:[{id:'support',classification:'SAME_INTENT_DISTINCT_PROSE',rationale:'Same reader task despite title wording.',members:[{slug:'a',sourceSha256:hash('a')},{slug:'b',sourceSha256:hash('b')}],nextAction:'REVIEW_ONLY'}],distinctIntentControls:[]};
const sources = new Map([['a',{bytes:Buffer.from('a'),data:{title:'Before ordering',excerpt:'Check support',sections:[{heading:'Contact routes'}]}}],['b',{bytes:Buffer.from('b'),data:{title:'Before checkout',excerpt:'Inspect help',sections:[{heading:'Escalation'}]}}]]);
test('cross-title same-intent reviews retain exact source and query window without exposing query text',()=>{
 const report=reviewedIntentEvidence(registry,sources,{siteUrl:'sc-domain:stripunion.com',startDate:'2026-11-01',endDate:'2026-11-30',collectedAt:'2026-12-01',pageRows:[],queryPageRows:[{page:'https://stripunion.com/guides/a/',date:'2026-11-02',query:'private query'},{page:'https://stripunion.com/guides/b/',date:'2026-11-03',query:'private query'},{page:'https://stripunion.com/guides/b/',date:'2026-12-01',query:'outside window'}]});
 assert.equal(report.clusters[0].crossTitle,true);assert.equal(report.clusters[0].sharedObservedQueryCount,1);assert.equal(report.clusters[0].members[1].observedQueryRows,1);assert.equal(JSON.stringify(report).includes('private query'),false);assert.equal(report.clusters[0].members[0].interpretation,'NO_RETURNED_ROWS_NOT_PROOF_OF_NOT_INDEXED');
});
test('changed or missing source invalidates editorial review rather than retaining an old verdict',()=>{
 const modified=new Map(sources);modified.set('a',{...sources.get('a'),bytes:Buffer.from('changed')});modified.delete('b');const report=reviewedIntentEvidence(registry,modified,null);
 assert.equal(report.clusters[0].classification,'REVIEW_STALE');assert.deepEqual(report.clusters[0].members.map(x=>x.reviewStatus),['STALE_TEXT_CHANGED','SOURCE_MISSING']);
});
test('duplicate membership and unresolved distinct-intent controls reject misleading registries',()=>{
 assert.throws(()=>reviewedIntentEvidence({...registry,clusters:[...registry.clusters,...registry.clusters]},sources,null),/INVALID_INTENT_CLUSTER/);
 assert.throws(()=>reviewedIntentEvidence({...registry,clusters:[...registry.clusters,{...registry.clusters[0],id:'other'}]},sources,null),/DUPLICATE_INTENT_MEMBER/);
 assert.throws(()=>reviewedIntentEvidence({...registry,distinctIntentControls:[{ids:['support','unknown'],reason:'Separate'}]},sources,null),/INVALID_DISTINCT/);
});
test('historical aggregates never fabricate detailed URLs or imply current recovery',()=>{
 const report=historicalIndexingEvidence({sourceRun:'official-run',checkedAt:'2026-11-12T15:54:31Z',scope:{requested:45,observed:45},googleExactUrlCoverage:{'Submitted and indexed':3,'URL is unknown to Google':33,'Discovered - currently not indexed':8,'Page with redirect':1},hubVariants:[{url:'https://stripunion.com/a/',googleCanonical:'https://stripunion.com/a/',userCanonical:'https://stripunion.com/a'}]});
 assert.equal(report.aggregateCount,45);assert.equal(report.detailedVariantRows,1);assert.equal(report.canonicalDifferences.length,1);assert.equal(report.currentIndexingStatus,'UNKNOWN_RECRAWL_OR_CURRENT_EXPORT_REQUIRED');assert.equal(report.indexPercentage,null);assert.throws(()=>historicalIndexingEvidence({checkedAt:'bad'}),/INVALID_HISTORICAL/);
});
