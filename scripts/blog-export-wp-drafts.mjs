// Read-only export of unpublished WordPress posts (GET only) so drafts can be reviewed offline.
import fs from 'node:fs/promises';
import path from 'node:path';
import { createHash } from 'node:crypto';

const site = String(process.env.WP_SITE_URL || '').replace(/\/+$/, '');
const auth = Buffer.from(`${process.env.WP_USERNAME || ''}:${String(process.env.WP_APP_PASSWORD || '').replace(/\s+/g, '')}`).toString('base64');
if (!site || !process.env.WP_USERNAME || !process.env.WP_APP_PASSWORD) throw new Error('WP credentials required');

const words = (html) => (String(html).replace(/<[^>]*>/g, ' ').match(/[A-Za-z0-9']+/g) || []).length;
const rows = [];
for (const status of ['draft', 'pending', 'future', 'private']) {
  for (let page = 1; page < 20; page += 1) {
    const response = await fetch(`${site}/wp-json/wp/v2/posts?status=${status}&per_page=50&page=${page}&context=edit&_fields=id,slug,status,date,modified,title,excerpt,content,categories,link`, {
      headers: { Authorization: `Basic ${auth}`, Accept: 'application/json', 'User-Agent': 'StripUnion-Blog-Export/1.0' },
      redirect: 'error', signal: AbortSignal.timeout(30000)
    });
    if (response.status === 400) break;
    if (!response.ok) throw new Error(`WP_EXPORT_HTTP_${response.status}_${status}`);
    const batch = await response.json();
    for (const post of batch) {
      const content = post.content?.raw ?? post.content?.rendered ?? '';
      rows.push({ id: post.id, slug: post.slug, status: post.status, date: post.date, modified: post.modified,
        title: post.title?.raw ?? post.title?.rendered ?? '', excerpt: String(post.excerpt?.raw ?? post.excerpt?.rendered ?? '').replace(/<[^>]*>/g, '').trim(),
        words: words(content), hasCta: /go\.whitetrafsa|avcams|stripunion\.com/i.test(content), sha256: createHash('sha256').update(content).digest('hex'), content });
    }
    if (batch.length < 50) break;
  }
}
const dir = path.resolve('ops/editorial/blog-drafts');
await fs.mkdir(dir, { recursive: true });
await fs.writeFile(path.join(dir, 'drafts.json'), JSON.stringify({ exportedAt: new Date().toISOString(), count: rows.length, posts: rows }, null, 1) + '\n');
console.log('BLOG_DRAFT_EXPORT ' + JSON.stringify({ count: rows.length, byStatus: rows.reduce((a, r) => (a[r.status] = (a[r.status] || 0) + 1, a), {}), medianWords: rows.map(r => r.words).sort((a, b) => a - b)[Math.floor(rows.length / 2)] }));
