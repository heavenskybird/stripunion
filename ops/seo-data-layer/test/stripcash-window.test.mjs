import test from 'node:test';
import assert from 'node:assert/strict';
import {buildStatisticsQuery,normalizeStripCashPayload,privateStatisticsRoot} from '../src/collectors/stripcash.mjs';
const userId='a'.repeat(64);
test('default request remains unchanged and does not infer a dated cohort',()=>{
 const r=buildStatisticsQuery({userId});assert.equal(r.query.size,1);assert.equal(r.requestedWindow,null);
});
test('documented bounded request includes traffic and total grouping without currency or timezone guesses',()=>{
 const r=buildStatisticsQuery({userId,from:'2026-10-16',to:'2026-10-29'});
 assert.equal(r.query.get('filters[from]'),'2026-10-16');assert.equal(r.query.get('filters[to]'),'2026-10-29');
 assert.equal(r.query.get('groups[]'),'groupTotal');assert.equal(r.query.get('filters[includeTraffic]'),'true');
 assert.equal(r.query.has('currency'),false);assert.equal(r.requestedWindow.status,'REQUESTED_NOT_PROVIDER_VALIDATED');
});
test('malformed partial reversed or oversized windows fail before provider request',()=>{
 for(const pair of [['2026-10-23',undefined],['2026-02-31','2026-03-01'],['2026-10-24','2026-10-23'],['2026-10-01','2026-11-01'],['2026-10-23&token=private','2026-10-24']])
  assert.throws(()=>buildStatisticsQuery({userId,from:pair[0],to:pair[1]}),/WINDOW/);
 assert.throws(()=>buildStatisticsQuery({userId:'not-an-account'}),/ACCOUNT/);
});
test('requested dates and reported clicks never become verified reporting periods or settlement',()=>{
 const {requestedWindow}=buildStatisticsQuery({userId,from:'2026-10-16',to:'2026-10-29'});
 const r=normalizeStripCashPayload({statistics:{status:'finished',data:{data:[{clicks:12,signup:0,verifiedSignup:0,purchasesCount:0,purchaseEarnings:0,totalEarnings:0}]}}},{requestedWindow});
 assert.equal(r.metrics.clicks,12);assert.equal(r.reportingPeriod,null);assert.equal(r.reportingPeriodStatus,'REQUESTED_NOT_PROVIDER_VALIDATED');
 assert.equal(r.monetaryStatus,'PROVIDER_REPORTED_NOT_RECONCILED_FINANCIAL_STATEMENT');
});
test('scoped CI execution fails before network and does not expose credentials or account identity',async()=>{
 const {spawnSync}=await import('node:child_process');
 const script=new URL('../src/collectors/stripcash.mjs',import.meta.url);
 const result=spawnSync(process.execPath,[script.pathname],{encoding:'utf8',env:{...process.env,GITHUB_ACTIONS:'true',STRIPCASH_STATS_API_TOKEN:'offline-secret-never-send',STRIPCASH_USER_ID:userId,STRIPCASH_STATS_FROM:'2026-10-16',STRIPCASH_STATS_TO:'2026-10-29'}});
 assert.equal(result.status,1);assert.match(result.stderr,/SCOPED_PRIVATE_EXECUTION_ONLY/);
 assert(!result.stderr.includes('offline-secret'));assert(!result.stderr.includes(userId));
});

test('repository-contained or symlinked TMPDIR is refused before any private write',async()=>{
 const fs=await import('node:fs/promises');
 const repo=new URL('../../../',import.meta.url).pathname;
 await assert.rejects(()=>privateStatisticsRoot(repo),/LOCATION_REFUSED/);
 const dir=await fs.mkdtemp('/tmp/stripcash-location-test-');
 try {
  await fs.symlink(repo,dir+'/linked-repo');
  await assert.rejects(()=>privateStatisticsRoot(dir+'/linked-repo'),/LOCATION_REFUSED/);
  assert.equal(await privateStatisticsRoot(dir),await fs.realpath(dir));
 } finally {await fs.rm(dir,{recursive:true,force:true});}
});
