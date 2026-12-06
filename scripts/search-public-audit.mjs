import fs from 'node:fs/promises';import {sitemapInventory,observeRedirect} from './lib/search-public-evidence.mjs';import {hubs} from './search-growth-decisions.mjs';
const rows=[],targets=['',...hubs].flatMap(slug=>['stripunion.com','www.stripunion.com'].map(host=>({host,path:slug?'/'+slug+'/':'/'})));
targets.push(...hubs.map(slug=>({host:'stripunion.com',path:'/'+slug})));
for(let i=0;i<targets.length;i+=3)await Promise.all(targets.slice(i,i+3).map(async({host,path})=>{try{const r=await fetch('https://'+host+path,{redirect:'manual',signal:AbortSignal.timeout(8000)});const html=r.status===200?await r.text():'';rows.push({host,path,status:r.status,location:r.headers.get('location'),canonical:html.match(/rel="canonical"[^>]+href="([^"]+)/)?.[1]||null,noindex:/<meta[^>]+name="robots"[^>]+noindex/.test(html)});}catch{rows.push({host,path,status:0,classification:'WEB_FETCH_LIMITATION',convergence:'UNKNOWN'});}}));
const sitemap=await sitemapInventory('https://stripunion.com/sitemap.xml');
const redirects=[];for(const path of ['/?utm_source=redirect_acceptance&test=1','/stripchat-alternatives/?utm_source=redirect_acceptance&test=1','/guides/creator-platform-public-search-indexing-audit/?utm_source=redirect_acceptance&test=1'])for(const protocol of ['https:','http:'])for(const method of ['GET','HEAD'])redirects.push(await observeRedirect(protocol+'//www.stripunion.com'+path,method));
const result={checkedAt:new Date().toISOString(),rows,sitemap,redirects,note:'Sitemap URLs, sampled GSC indexing, Bing indexed pages and publication jobs differ in scope. No site-wide index percentage. Transport failure is not proof of production downtime.'};
await fs.mkdir('artifacts/search-growth',{recursive:true});await fs.writeFile('artifacts/search-growth/public-health.json',JSON.stringify(result,null,2)+'\n');console.log('SEARCH_PUBLIC_AUDIT '+JSON.stringify(result));

// Observation-only extension: fake encoded paths may correctly terminate in 404.
// Redirect preservation and final content status are reported separately.
const { observeRedirectChain } = await import('./lib/search-public-evidence.mjs');
const probePaths = ['/', '/stripchat-alternatives/', '/guides/creator-platform-public-search-indexing-audit/', '/redirect-acceptance%20space/', '/redirect-acceptance%23hash/', '/redirect-acceptance%3Fquestion/', '/redirect-acceptance%2520double/', '/redirect-acceptance%2Fslash/'];
const query = '?probe=redirect_acceptance&repeat=1&repeat=2&encoded=%2F%3F%26&space=a%20b';
const probes = probePaths.flatMap(path => ['http:', 'https:'].flatMap(protocol => ['GET', 'HEAD'].map(method => ({ url: protocol + '//www.stripunion.com' + path + query, method, kind: path.includes('redirect-acceptance%') ? 'ENCODED_NONEXISTENT_PATH' : 'EXISTING_PATH' }))));
probes.push(...['https://stripunion.com/', 'https://stripunion.com/stripchat-alternatives/', 'https://blog.stripunion.com/', 'http://blog.stripunion.com/'].flatMap(url => ['GET', 'HEAD'].map(method => ({ url: url + query, method, kind: 'APEX_OR_BLOG_CONTROL' }))));
const chains = [];
for (let i = 0; i < probes.length; i += 3) await Promise.all(probes.slice(i, i + 3).map(async probe => chains.push({ ...await observeRedirectChain(probe.url, probe.method), kind: probe.kind })));
const chainResult = { checkedAt: new Date().toISOString(), source: 'READ_ONLY_OBSERVATIONAL_PROBE_BRANCH_NOT_DEPLOYED_RULE_SOURCE', probes: chains, note: 'Direct 301, chained convergence, final HTTP content status and Blog/apex controls are separate. Encoded nonexistent paths can end in 404 after successful path-preserving redirect.' };
await fs.writeFile('artifacts/search-growth/redirect-chains.json', JSON.stringify(chainResult, null, 2) + '\n');
console.log('SEARCH_REDIRECT_CHAIN_EVIDENCE ' + JSON.stringify(chainResult));
