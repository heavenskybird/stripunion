// Submits new/changed sitemap URLs to IndexNow (Bing, Yandex etc.). Key file is public by design.
import fs from 'node:fs/promises';
const HOST = 'stripunion.com';
const KEY = '5f562a3c7f22a34662ea00c60945f7d2';
const LEDGER = 'ops/seo-data-layer/data/indexnow/submitted.json';
const MAX = Number(process.env.INDEXNOW_MAX_URLS || 9000);

const xml = await (await fetch(`https://${HOST}/sitemap.xml`, { signal: AbortSignal.timeout(30000) })).text();
const items = [...xml.matchAll(/<url>([\s\S]*?)<\/url>/g)].map((m) => ({
  loc: (m[1].match(/<loc>([^<]+)<\/loc>/) || [])[1],
  lastmod: (m[1].match(/<lastmod>([^<]+)<\/lastmod>/) || [])[1] || '',
})).filter((i) => i.loc && new URL(i.loc).hostname === HOST);
if (!items.length) throw new Error('sitemap empty; refusing to submit');

let ledger = {};
try { ledger = JSON.parse(await fs.readFile(LEDGER, 'utf8')); } catch {}
const todo = items.filter((i) => ledger[i.loc] !== i.lastmod).slice(0, MAX);
console.log(JSON.stringify({ sitemap: items.length, toSubmit: todo.length }));
if (!todo.length) process.exit(0);

for (let i = 0; i < todo.length; i += 3000) {
  const batch = todo.slice(i, i + 3000);
  const body = JSON.stringify({ host: HOST, key: KEY, keyLocation: `https://${HOST}/${KEY}.txt`, urlList: batch.map((b) => b.loc) });
  let ok = false;
  for (const endpoint of ['https://api.indexnow.org/indexnow', 'https://www.bing.com/indexnow', 'https://yandex.com/indexnow']) {
    const res = await fetch(endpoint, { method: 'POST', headers: { 'Content-Type': 'application/json; charset=utf-8' }, body, signal: AbortSignal.timeout(60000) });
    const text = (await res.text()).slice(0, 200);
    console.log('indexnow', new URL(endpoint).host, 'batch', i / 3000, 'HTTP', res.status, text);
    if (res.status === 200 || res.status === 202) { ok = true; break; }
  }
  if (!ok) throw new Error('IndexNow rejected by all endpoints');
  for (const b of batch) ledger[b.loc] = b.lastmod;
  await fs.mkdir('ops/seo-data-layer/data/indexnow', { recursive: true });
  await fs.writeFile(LEDGER, JSON.stringify(ledger));
}
