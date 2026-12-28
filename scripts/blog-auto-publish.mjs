// Autonomous Blog publisher: rewrite one unpublished WordPress draft into a monetized, non-explicit
// comparison guide, run automated gates, publish through the existing publisher, record in a ledger.
import fs from 'node:fs/promises';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { gateBlogArticle, insertCtas, paidExitCount } from './blog-auto-gates.mjs';

const apiKey = process.env.OPENAI_API_KEY;
const model = process.env.EDITORIAL_MODEL || 'gpt-6-luna';
const perRun = Math.min(Number(process.env.BLOG_AUTO_PER_RUN || 1), 2);
if (!apiKey) throw new Error('OPENAI_API_KEY is required');

const ledgerPath = 'ops/editorial/blog-auto/ledger.json';
const ledger = JSON.parse(await fs.readFile(ledgerPath, 'utf8').catch(() => '{"published":[],"failed":{}}'));
const { posts } = JSON.parse(await fs.readFile('ops/editorial/blog-drafts/drafts.json', 'utf8'));

async function loadAffiliate() {
  const config = (await fs.readFile('src/config/site.js', 'utf8')).replace(/^const allowIndexing.*\n/, 'const allowIndexing=false;\n');
  const configUrl = 'data:text/javascript,' + encodeURIComponent(config);
  const source = (await fs.readFile('src/lib/affiliate.js', 'utf8')).replace("'../config/site.js'", JSON.stringify(configUrl));
  const siteConfig = await import(configUrl);
  const mod = await import('data:text/javascript,' + encodeURIComponent(source));
  return { build: mod.buildAvcamsUrl, rel: siteConfig.AFFILIATE_REL };
}
const affiliate = await loadAffiliate();

const extractText = (data) => (data.output || []).flatMap(i => i.content || []).filter(c => c.type === 'output_text').map(c => c.text).join('\n').trim();
const plain = (html) => String(html).replace(/<!--[\s\S]*?-->/g, ' ').replace(/<[^>]*>/g, ' ').replace(/&amp;/g, '&').replace(/\s+/g, ' ').trim();

async function rewrite(draft, errors) {
  const instructions = [
    'You write commercial decision guides for StripUnion, an adult-platform comparison site whose business goal is to move ready-to-act readers to AVCams (an adult live-cam site) through paid links.',
    'Audience: adults 18+. Tone: practical, confident, non-explicit. Never describe sex acts. No minors-related themes.',
    'Hard rules: no prices, percentages, rankings claims ("#1", "best in the world"), earnings or payout claims, guarantees or invented statistics. Do not name real people. Do not include any links or images.',
    'Structure: HTML only using p, h2, h3, ul, li, strong. At least 5 h2 sections including "How to choose", "Who each option suits" and "FAQ" (3 short Q&As as h3 + p). 950-1300 words.',
    'Place the literal text [[CTA_MID]] on its own after the second section and [[CTA_END]] on its own at the very end. Each must appear exactly once.',
    'Frame the article around helping the reader decide and act now; where natural, explain that live rooms let readers see a model before committing.',
    'Return ONLY JSON: {"title": string (30-65 chars), "excerpt": string (90-160 chars), "content": string}.'
  ].join('\n');
  const input = `Rewrite this older draft into a stronger, original, monetization-oriented guide on the same search intent. Keep the topic and slug intent.\n\nORIGINAL TITLE: ${draft.title.replace(/&amp;/g, '&')}\nORIGINAL EXCERPT: ${draft.excerpt}\nORIGINAL TEXT:\n${plain(draft.content).slice(0, 6000)}\n\n${errors.length ? 'Previous attempt failed automated checks, fix them: ' + errors.join(', ') : ''}`;
  const response = await fetch('https://api.openai.com/v1/responses', {
    method: 'POST', headers: { Authorization: 'Bearer ' + apiKey, 'Content-Type': 'application/json' },
    signal: AbortSignal.timeout(240_000), body: JSON.stringify({ model, instructions, input, max_output_tokens: 12000, store: false })
  });
  if (!response.ok) throw new Error('OPENAI_HTTP_' + response.status);
  const text = extractText(await response.json()).replace(/^```(?:json)?\s*/i, '').replace(/\s*```$/, '');
  return JSON.parse(text);
}

const queue = posts.filter(p => !ledger.published.includes(p.slug) && (ledger.failed[p.slug] || 0) < 3);
let published = 0;
for (const draft of queue) {
  if (published >= perRun) break;
  let article = null, errors = [];
  for (let attempt = 1; attempt <= 3 && !article; attempt += 1) {
    try {
      const candidate = await rewrite(draft, errors);
      const gate = gateBlogArticle(candidate, { slug: draft.slug });
      if (gate.ok) article = candidate; else { errors = gate.reasons; console.log('BLOG_AUTO_GATE_FAIL', draft.slug, attempt, gate.reasons.join(',')); }
    } catch (error) { errors = ['PROVIDER_OR_JSON_ERROR']; console.log('BLOG_AUTO_ERROR', draft.slug, attempt, String(error.message).slice(0, 80)); }
  }
  if (!article) { ledger.failed[draft.slug] = (ledger.failed[draft.slug] || 0) + 1; continue; }

  const content = insertCtas(article.content, { slug: draft.slug, ...affiliate });
  if (paidExitCount(content) < 2) { ledger.failed[draft.slug] = (ledger.failed[draft.slug] || 0) + 1; console.log('BLOG_AUTO_NO_PAID_EXIT', draft.slug); continue; }
  const payload = { title: article.title, slug: draft.slug, excerpt: article.excerpt, content, status: 'publish',
    related_links: [{ title: 'More StripUnion guides', url: 'https://stripunion.com/guides/' }] };
  const file = path.join(process.env.RUNNER_TEMP || '/tmp', `blog-auto-${draft.slug}.json`);
  await fs.writeFile(file, JSON.stringify(payload));
  const hash = createHash('sha256').update(JSON.stringify(JSON.parse(await fs.readFile(file, 'utf8')))).digest('hex');
  const run = spawnSync('node', ['scripts/publish-wordpress-json.mjs', file], { stdio: 'inherit',
    env: { ...process.env, BLOG_PUBLISH_ENABLED: 'true', BLOG_REVIEW_HASH: hash } });
  if (run.status !== 0) { ledger.failed[draft.slug] = (ledger.failed[draft.slug] || 0) + 1; console.log('BLOG_AUTO_PUBLISH_FAILED', draft.slug); continue; }
  ledger.published.push(draft.slug);
  ledger.log = [...(ledger.log || []).slice(-200), { slug: draft.slug, at: new Date().toISOString(), words: gateBlogArticle(article).words, paidExits: paidExitCount(content) }];
  published += 1;
  console.log('BLOG_AUTO_PUBLISHED', draft.slug);
}
await fs.mkdir(path.dirname(ledgerPath), { recursive: true });
await fs.writeFile(ledgerPath, JSON.stringify(ledger, null, 1) + '\n');
console.log('BLOG_AUTO_SUMMARY ' + JSON.stringify({ published, remaining: queue.length - published, failedSlugs: Object.keys(ledger.failed).length }));
