// Utility-branch observation only. Exactly three public HTTPS GETs; no retries.
import fs from 'node:fs/promises';
import { createHash } from 'node:crypto';
import assert from 'node:assert/strict';
const targets = [
  { slug: 'adult-shop-customer-support-escalation-prepurchase-check', phrase: 'Never share an account password with a support representative', old: 'identity documents unless a clearly explained process' },
  { slug: 'adult-shop-prepurchase-customer-support-evidence-check', phrase: 'Never share an account password with support; a claim that a process is secure does not create an exception.', old: 'ordinary email unless the retailer provides' }
];
const hash = bytes => createHash('sha256').update(bytes).digest('hex');
const plain = html => html.replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ').trim();
function article(html, target, expectedTitle, header = '') {
  const canonical = [...html.matchAll(/<link\b[^>]*>/gi)].find(x=>/\brel=["']canonical["']/i.test(x[0]))?.[0].match(/\bhref=["']([^"']+)/i)?.[1] ?? null;
  const robots = [...html.matchAll(/<meta\b[^>]*>/gi)].find(x=>/\bname=["']robots["']/i.test(x[0]))?.[0].match(/\bcontent=["']([^"']+)/i)?.[1] ?? null;
  const h1 = [...html.matchAll(/<h1\b[^>]*>([\s\S]*?)<\/h1>/gi)].map(x=>plain(x[1]));
  const headings = [...html.matchAll(/<h2\b[^>]*>([\s\S]*?)<\/h2>/gi)].map(x=>plain(x[1]));
  const text = plain(html);
  return { canonical, robotsMeta: robots, xRobotsTag: header || null, noindex: /noindex/i.test((robots || '') + ' ' + header), h1, headings, expectedTitle, headingMatches: h1.length === 1 && h1[0] === expectedTitle, correctedPhrasePresent: text.includes(target.phrase), oldExceptionAbsent: !text.includes(target.old), htmlSha256: hash(html) };
}
if (process.argv.includes('--self-test')) {
  const t = targets[0], url = 'https://stripunion.com/guides/' + t.slug + '/';
  const good = '<link href="' + url + '" rel="canonical"><meta content="index,follow" name="robots"><h1>Title</h1><h2>Privacy</h2><p>' + t.phrase + '</p>';
  assert.equal(article(good,t,'Title').correctedPhrasePresent,true);
  assert.equal(article(good,t,'Title').headingMatches,true);
  assert.equal(article(good,t,'Title','noindex').noindex,true);
  assert.equal(article(good+'<p>'+t.old+'</p>',t,'Title').oldExceptionAbsent,false);
  assert.equal(article(good.replace(t.phrase,'old copy'),t,'Title').correctedPhrasePresent,false);
  console.log('SUPPORT_COPY_READONLY_SELF_TEST 5 assertions passed; no network calls');
  process.exit(0);
}
async function read(url) {
  try { const response = await fetch(url, { redirect:'manual', signal:AbortSignal.timeout(15000) }); return { status:response.status, location:response.headers.get('location'), xRobotsTag:response.headers.get('x-robots-tag'), body:await response.text() }; }
  catch { return { status:0, classification:'WEB_FETCH_LIMITATION', body:'' }; }
}
const local = JSON.parse(await fs.readFile('dist/publication-deployment.json','utf8'));
const manifest = await read('https://stripunion.com/publication-deployment.json');
let remote = null; try { if(manifest.status===200)remote=JSON.parse(manifest.body); } catch {}
const rows=[];
for(const target of targets){
  const file='src/data/guides/'+target.slug+'.js';
  const sourceHash=hash(await fs.readFile(file));
  const data=(await import(new URL('../'+file,import.meta.url))).default;
  const url='https://stripunion.com/guides/'+target.slug+'/';
  const response=await read(url);
  const details=article(response.body,target,data.title,response.xRobotsTag);
  const remoteHash=remote?.guides?.[target.slug]??null;
  const builtHash=local.guides?.[target.slug]??null;
  const verified=response.status===200&&manifest.status===200&&sourceHash===builtHash&&sourceHash===remoteHash&&details.correctedPhrasePresent&&details.oldExceptionAbsent&&details.headingMatches&&details.canonical===url&&!details.noindex;
  rows.push({url,sourceFile:file,status:response.status,location:response.location??null,classification:response.classification??null,expectedSourceSha256:sourceHash,builtSourceSha256:builtHash,productionSourceSha256:remoteHash,fingerprintMatches:sourceHash===builtHash&&sourceHash===remoteHash,...details,verified});
}
const result={checkedAt:new Date().toISOString(),deployedChangeSource:'98da7175a3fa0399b12352e2991447c4d0289f31',observationSource:process.env.GITHUB_SHA??'LOCAL',requestCount:3,maxObservations:1,manifest:{url:'https://stripunion.com/publication-deployment.json',status:manifest.status,classification:manifest.classification??null,valid:remote?.version===1&&Boolean(remote.guides)},rows,status:rows.every(row=>row.verified)?'PRODUCTION_VERIFIED':'NOT_YET_VERIFIED',note:'Three public read-only HTTPS GETs only. Source fingerprints and live copy are jointly required. No exact provider deployment Git SHA is inferred. No affiliate destinations, HTTP redirect probes, provider APIs or configuration writes.'};
await fs.mkdir('artifacts/search-growth',{recursive:true});await fs.writeFile('artifacts/search-growth/support-copy-production.json',JSON.stringify(result,null,2)+'\n');console.log('SUPPORT_COPY_PRODUCTION_EVIDENCE '+JSON.stringify(result));
