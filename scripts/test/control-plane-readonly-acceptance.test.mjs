import test from 'node:test';
import assert from 'node:assert/strict';
import crypto from 'node:crypto';
import fs from 'node:fs/promises';
import {identityFingerprint} from '../control-plane-mirror-readonly.mjs';
test('fingerprints use UTF8 byte order and byte length prefixes, never serialize identities',()=>{
 const actual=identityFingerprint([{id:'é'},{id:'a:1'},{id:'a'}],'id');
 assert.deepEqual(actual,{count:3,md5:crypto.createHash('md5').update('1:a3:a:12:é').digest('hex')});
 assert.deepEqual(Object.keys(actual).sort(),['count','md5']);
});
test('authority workflow is read-only and has no promotion persistence path',async()=>{
 const source=await fs.readFile(new URL('../../.github/workflows/control-plane-authority-promotion.yml',import.meta.url),'utf8');
 assert.match(source,/contents: read/);assert.match(source,/AUTO_PROMOTE: 'false'/);
 assert(!/git (push|commit|add)|contents: write/.test(source));
 const evaluator=await fs.readFile(new URL('../control-plane-readiness.mjs',import.meta.url),'utf8');
 assert(!/fs\.writeFile|CONTROL_PLANE_PROMOTED/.test(evaluator));assert.match(evaluator,/authorityPromotionAllowed: false/);
});
test('even fully ready mocked evidence and AUTO_PROMOTE=true cannot change shadow authority',async()=>{
 const {spawnSync}=await import('node:child_process');
 const root=new URL('../../',import.meta.url).pathname;
 const modeUrl=new URL('../../ops/control-plane/mode.json',import.meta.url);
 const before=await fs.readFile(modeUrl);
 const code=`
 import fs from 'node:fs';
 const read=p=>JSON.parse(fs.readFileSync(p,'utf8'));
 const tables={
 content_jobs:read('ops/editorial/hourly-backlog.json').queue.map(x=>({job_id:x.id})),
 publications:fs.readdirSync('ops/editorial/publication-ledger/astro').filter(x=>x.endsWith('.json')).map(x=>({publication_id:'astro:'+x.slice(0,-5)})),
 growth_opportunities:read('ops/growth/opportunities/latest.json').opportunities.map(x=>({opportunity_id:x.id})),
 affiliate_offers:read('ops/growth/offers/direct-offers.json').offers.map(x=>({offer_id:x.id}))};
 globalThis.fetch=async(url,options)=>{
 if(options.method!=='GET')throw Error('NO_WRITES');
 const u=new URL(url),table=u.pathname.split('/').at(-1);
 if(table==='control_plane_runs')return new Response(JSON.stringify(Array.from({length:24},(_,i)=>({id:String(i),status:'succeeded',started_at:new Date(Date.parse('2026-12-01T00:00:00Z')+i*3600000).toISOString(),error:null}))));
 const all=tables[table];if(!all)throw Error('UNEXPECTED_TABLE');
 const offset=Number(u.searchParams.get('offset')),size=Number(u.searchParams.get('limit')),rows=all.slice(offset,offset+size);
 return new Response(JSON.stringify(rows),{headers:{'content-range':all.length?offset+'-'+(offset+rows.length-1)+'/'+all.length:'*/0'}});
 };
 await import('./scripts/control-plane-readiness.mjs');`;
 const result=spawnSync(process.execPath,['--input-type=module','-e',code],{cwd:root,encoding:'utf8',env:{...process.env,SUPABASE_URL:'https://offline.invalid',SUPABASE_SECRET_KEY:'synthetic',SUPABASE_SERVICE_ROLE_KEY:'',AUTO_PROMOTE:'true'}});
 assert.equal(result.status,0,result.stderr);
 const line=result.stdout.split('\n').find(x=>x.startsWith('CONTROL_PLANE_READINESS '));
 const report=JSON.parse(line.slice('CONTROL_PLANE_READINESS '.length));
 assert.equal(report.ready,true);assert.equal(report.currentMode,'shadow');assert.equal(report.authorityPromotionAllowed,false);
 assert.match(result.stdout,/CONTROL_PLANE_PROMOTION_BLOCKED/);
 assert.deepEqual(await fs.readFile(modeUrl),before);
});
