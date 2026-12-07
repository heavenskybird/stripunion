// WordPress pagination must prove a stable complete read before novelty review.
// Any changing/partial page holds the run; never retry a drifting scan as complete.
export async function readBlogPostsInventory({ env = process.env, fetchImpl = fetch } = {}) {
  if (!env.WP_USERNAME || !env.WP_APP_PASSWORD) throw new Error('BLOG_FRESH_PRIVATE_INVENTORY_CREDENTIALS_REQUIRED');
  const rows = [], ids = new Set();
  let expectedTotal, expectedPages;
  for (let page = 1; page <= 50; page++) {
    const url = `https://blog.stripunion.com/wp-json/wp/v2/posts?context=edit&status=any&per_page=100&page=${page}&_fields=id,slug,title,status,date_gmt,modified_gmt`;
    const response = await fetchImpl(url, { redirect: 'error', signal: AbortSignal.timeout(20000), headers: {
      authorization: 'Basic ' + Buffer.from(env.WP_USERNAME + ':' + env.WP_APP_PASSWORD.replace(/\s+/g, '')).toString('base64') } });
    if (!response.ok) throw new Error('BLOG_INVENTORY_API_REFUSED_HTTP' + response.status);
    const headerInteger = name => {
      const value = response.headers.get(name);
      return /^\d+$/.test(value || '') ? Number(value) : NaN;
    };
    const total = headerInteger('x-wp-total'), pages = headerInteger('x-wp-totalpages');
    if (!Number.isSafeInteger(total) || total < 0 || !Number.isSafeInteger(pages) || pages < 0 || pages > 50 ||
        pages !== Math.ceil(total / 100)) throw new Error('BLOG_INVENTORY_PAGINATION_NOT_PROVEN_COMPLETE');
    if (page === 1) { expectedTotal = total; expectedPages = pages; }
    if (total !== expectedTotal || pages !== expectedPages) throw new Error('BLOG_INVENTORY_CHANGED_DURING_READ');
    const posts = await response.json();
    const expectedLength = total === 0 ? 0 : page < pages ? 100 : total - 100 * (page - 1);
    if (!Array.isArray(posts) || posts.length !== expectedLength) throw new Error('BLOG_INVENTORY_PARTIAL_PAGE');
    for (const post of posts) {
      if (!Number.isSafeInteger(post?.id) || post.id <= 0 || ids.has(post.id) ||
          typeof post.slug !== 'string' || typeof post.status !== 'string') throw new Error('BLOG_INVENTORY_INVALID_OR_DUPLICATE_IDENTITY');
      ids.add(post.id);
      rows.push({ slug: post.slug, title: post.title?.raw || post.title?.rendered,
        destination: 'blog', status: post.status, postId: post.id, publishedAt: post.date_gmt ? post.date_gmt + 'Z' : null });
    }
    if (total === 0 || page === pages) {
      if (ids.size !== total) throw new Error('BLOG_INVENTORY_COUNT_MISMATCH');
      return rows;
    }
  }
  throw new Error('BLOG_INVENTORY_INCOMPLETE');
}
