import test from 'node:test';
import assert from 'node:assert/strict';
import { selectAllIdentities } from '../../ops/control-plane/client.mjs';

const config = {configured:true,url:'https://example.invalid',secretKey:'synthetic'};
function page(rows, range) { return new Response(JSON.stringify(rows),{headers:{'content-range':range}}); }
function fixture(total, cap=1000) {
  const calls=[];
  const fetchImpl=async (url, options)=>{
    const p=new URL(url).searchParams;
    const offset=Number(p.get('offset'));
    const size=Math.min(Number(p.get('limit')),cap,total-offset);
    calls.push(offset);
    assert.equal(options.method,'GET'); assert.equal(options.redirect,'error');
    assert.equal(options.headers.Prefer,'count=exact');
    assert.equal(p.get('order'),'job_id.asc'); assert.equal(p.get('select'),'job_id');
    return page(Array.from({length:size},(_,i)=>({job_id:'id-'+(offset+i)})),size?offset+'-'+(offset+size-1)+'/'+total:'*/0');
  };
  return {calls,fetchImpl};
}
test('reads 2885 identities across bounded pages',async()=>{
  const f=fixture(2885); const rows=await selectAllIdentities(config,'content_jobs','job_id',f);
  assert.equal(rows.length,2885); assert.deepEqual(f.calls,[0,500,1000,1500,2000,2500,0,500,1000,1500,2000,2500]);
});
test('honors a smaller server cap rather than assuming short page means end',async()=>{
  const f=fixture(1100,300); assert.equal((await selectAllIdentities(config,'content_jobs','job_id',f)).length,1100);
  assert.deepEqual(f.calls,[0,300,600,900,0,300,600,900]);
});
test('handles verified empty and exact-multiple results',async()=>{
  for(const total of [0,1000]){const f=fixture(total);assert.equal((await selectAllIdentities(config,'content_jobs','job_id',f)).length,total);}
});
test('rejects missing count, over-bound and partial ranges',async()=>{
  for(const range of ['','0-0/*','0-0/100001','1-1/2','0-1/2']) await assert.rejects(()=>selectAllIdentities(config,'content_jobs','job_id',{fetchImpl:async()=>page([{job_id:'a'}],range)}));
});
test('rejects changed counts, duplicates and premature empty page',async()=>{
  for(const second of [page([{job_id:'b'}],'1-1/3'),page([{job_id:'a'}],'1-1/2'),page([],'*/0')]){
    let calls=0;await assert.rejects(()=>selectAllIdentities(config,'content_jobs','job_id',{pageSize:1,fetchImpl:async()=>++calls===1?page([{job_id:'a'}],'0-0/2'):second}));
  }
});
test('rejects non-OK responses without exposing response body',async()=>{
  await assert.rejects(()=>selectAllIdentities(config,'content_jobs','job_id',{fetchImpl:async()=>new Response('private body',{status:403})}),/^Error: Mirror read failed for content_jobs: HTTP 403$/);
});
test('same-count identity replacement between complete scans fails closed',async()=>{
 let calls=0;await assert.rejects(()=>selectAllIdentities(config,'content_jobs','job_id',{fetchImpl:async()=>page([{job_id:++calls===1?'a':'b'}],'0-0/1')}),/changed between scans/);
});
test('page budget and transport errors fail closed without exposing request detail',async()=>{
 const f=fixture(2,1);await assert.rejects(()=>selectAllIdentities(config,'content_jobs','job_id',{...f,maxPages:1}),/budget exceeded/);
 await assert.rejects(()=>selectAllIdentities(config,'content_jobs','job_id',{fetchImpl:async()=>{throw Error('secret URL and key');}}),/^Error: Mirror transport failed for content_jobs$/);
});
test('identity projection excludes unexpected nonidentity response fields',async()=>{
 const rows=await selectAllIdentities(config,'content_jobs','job_id',{fetchImpl:async()=>page([{job_id:'a',private:'never-retain'}],'0-0/1')});assert.deepEqual(rows,[{job_id:'a'}]);
});
test('a response that consumes the scan deadline is rejected',async()=>{
 await assert.rejects(()=>selectAllIdentities(config,'content_jobs','job_id',{scanTimeoutMs:1,fetchImpl:async()=>{await new Promise(resolve=>setTimeout(resolve,5));return page([{job_id:'a'}],'0-0/1');}}),/budget exceeded/);
});
