import test from 'node:test';
import assert from 'node:assert/strict';
import { blogReadonlyReadiness } from '../blog-readonly-readiness.mjs';
test('read-only acceptance counts scopes without exporting private draft content', async () => {
  let reads = 0;
  const result = await blogReadonlyReadiness({now: Date.parse('2026-12-06T00:00:00Z'),
    prerequisiteReader: async () => ({capability:'UNVERIFIED_READ_ONLY_INSPECTION',publicationTested:false}),
    inventoryReader: async () => { reads++; return {complete:true,checkedAt:'2026-12-06T00:00:00Z',rows:[
      {destination:'astro',title:'Existing guide'}, {destination:'blog',status:'publish',publishedAt:'2026-10-04T00:00:00Z'},
      {destination:'blog',status:'draft',title:'PRIVATE DRAFT',content:'PRIVATE BODY'}]}; },
    journalReader: async () => { reads++; return {state:{version:1,entries:[{state:'confirmed'},{state:'reconcile_required'}]}}; }});
  assert.equal(reads,2);assert.equal(result.writes,0);assert.equal(result.sends,0);
  assert.equal(result.inventory.published,1);assert.equal(result.inventory.unpublished,1);
  assert.equal(result.inventory.latestPublishedAt,'2026-10-04T00:00:00Z');assert.equal(result.heldEntries,1);
  assert.doesNotMatch(JSON.stringify(result),/PRIVATE/);assert.equal(result.publicationEnabled,false);assert.equal(result.publisherCapability,'UNVERIFIED_READ_ONLY_INSPECTION');
});
test('unavailable authentication and corrupt journal remain explicit blockers', async () => {
 const report=await blogReadonlyReadiness({prerequisiteReader:async()=>({capability:'UNVERIFIED_READ_ONLY_INSPECTION',publicationTested:false}),inventoryReader:async()=>{throw Error('secret-bearing provider error');},journalReader:async()=>({state:{entries:[]}})});
 assert.equal(report.status,'BLOCKED');assert.equal(report.authentication,'BLOCKED_AUTH_OR_INCOMPLETE_INVENTORY');
 assert.equal(report.journal,'BLOCKED_MISSING_OR_INVALID_JOURNAL');assert.doesNotMatch(JSON.stringify(report),/secret/);
});
