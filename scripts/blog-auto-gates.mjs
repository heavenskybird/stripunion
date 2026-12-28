// Automated release gates for autonomous Blog publication (owner decision 2026-12-28:
// no per-article human review; every article must carry a tracked AVCams paid exit).
const words = (html) => (String(html).replace(/<[^>]*>/g, ' ').match(/[A-Za-z0-9']+/g) || []).length;
const EXPLICIT = /\b(porn\s*star|cum(shot)?|blowjob|anal sex|hardcore sex|pussy|dick|cock|fuck(ing|ed)?|orgasm|masturbat\w*|creampie|gangbang|bdsm scene)\b/i;
const CLAIMS = /(\$\s?\d|€\s?\d|£\s?\d|\b\d+(?:\.\d+)?\s?%|guarantee[sd]?|#\s?1\b|number one|no\.\s?1\b|best in the world|earn(s|ed)? (up to )?\$|commission rate|payout)/i;
const MINORS = /\b(teen|schoolgirl|underage|loli|shota|child|minor|barely legal|incest)\b/i;

export function gateBlogArticle(article, { slug } = {}) {
  const reasons = [];
  const { title, excerpt, content } = article || {};
  if (typeof title !== 'string' || title.length < 15 || title.length > 70) reasons.push('TITLE_LENGTH');
  if (typeof excerpt !== 'string' || excerpt.length < 60 || excerpt.length > 170) reasons.push('EXCERPT_LENGTH');
  if (typeof content !== 'string') return { ok: false, reasons: [...reasons, 'NO_CONTENT'] };
  const n = words(content);
  if (n < 850 || n > 1800) reasons.push('WORD_COUNT_' + n);
  if ((content.match(/<h2\b/gi) || []).length < 5) reasons.push('INSUFFICIENT_SECTIONS');
  if ((content.match(/\[\[CTA_MID\]\]/g) || []).length !== 1) reasons.push('CTA_MID_PLACEHOLDER');
  if ((content.match(/\[\[CTA_END\]\]/g) || []).length !== 1) reasons.push('CTA_END_PLACEHOLDER');
  if (/<(?:script|iframe|form|style|object|embed|img)\b|\bon\w+\s*=|javascript:|<a\b/i.test(content)) reasons.push('UNSAFE_OR_UNPLANNED_HTML');
  if (EXPLICIT.test(`${title} ${excerpt} ${content}`)) reasons.push('EXPLICIT_LANGUAGE');
  if (MINORS.test(`${title} ${excerpt} ${content}`)) reasons.push('MINOR_RELATED_TERM');
  if (CLAIMS.test(`${title} ${excerpt} ${content.replace(/<[^>]*>/g, ' ')}`)) reasons.push('UNSUPPORTED_CLAIM_PATTERN');
  if (slug && !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug)) reasons.push('INVALID_SLUG');
  return { ok: reasons.length === 0, reasons, words: n };
}

export function insertCtas(content, { slug, build, rel }) {
  const link = (placement, label) => build({ pagePath: `/blog/${slug}`, placement, label }).url;
  const block = (placement, lead, text) =>
    `<p>${lead} <a href="${link(placement, 'blog_browse_avcams')}" rel="${rel}" target="_blank"><strong>${text}</strong></a> <span style="font-size:0.85em;opacity:0.75">(Paid link)</span></p>`;
  const out = content
    .replace('[[CTA_MID]]', block('blog_mid', 'Want to see what is live right now?', 'Browse live rooms on AVCams →'))
    .replace('[[CTA_END]]', block('blog_end', 'Ready to look for yourself?', 'Open AVCams and browse live models →'));
  const disclosure = '<p><em>Disclosure: links marked “Paid link” are affiliate links. StripUnion may earn a commission if you sign up, at no extra cost to you. Adults 18+ only.</em></p>';
  return disclosure + '\n' + out;
}

export function paidExitCount(html) {
  return (String(html).match(/go\.whitetrafsa\.com/g) || []).length;
}
