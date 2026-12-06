import fs from 'node:fs/promises';
import { createHash } from 'node:crypto';
import { pathToFileURL } from 'node:url';
import { STRIPCASH_SOURCE_ID, STRIPCASH_USER_ID } from '../src/config/site.js';

const hash = text => createHash('sha256').update(text).digest('hex');
const decode = text => text.replaceAll('&amp;', '&').replaceAll('&#38;', '&');

export function modelLinks(html) {
  return [...html.matchAll(/<a\b[^>]*>/gi)]
    .map(match => match[0])
    .filter(tag => /data-affiliate-mode=["']model-referral["']/.test(tag))
    .map(tag => {
      const read = name => {
        const doubleQuoted = tag.match(new RegExp(name + '="([^"]+)"'));
        const singleQuoted = tag.match(new RegExp(name + "='([^']+)'"));
        return decode(doubleQuoted?.[1] || singleQuoted?.[1] || '');
      };
      return {
        href: read('href'),
        source: read('data-affiliate-source'),
        mode: read('data-affiliate-mode'),
        rel: read('rel'),
        targetDomain: read('data-avcams-target-domain'),
        path: read('data-avcams-path')
      };
    });
}

export function allowedReferralUrl(raw, expectedUserId = STRIPCASH_USER_ID) {
  const url = new URL(raw);
  if (
    url.protocol !== 'https:' ||
    url.username ||
    url.password ||
    url.port ||
    !['stripchat.com', 'www.stripchat.com'].includes(url.hostname) ||
    url.pathname !== '/become-a-model'
  ) throw new Error('MODEL_REFERRAL_MAIN_SITE_REQUIRED');
  if (url.searchParams.get('userId') !== expectedUserId) throw new Error('MODEL_REFERRAL_ID_MISMATCH');
  if (url.searchParams.get('sourceId') !== STRIPCASH_SOURCE_ID) throw new Error('MODEL_REFERRAL_SOURCE_ID_MISMATCH');
  if (url.searchParams.has('memberId') || url.searchParams.has('p3')) throw new Error('SYNTHETIC_CLICK_ID_REFUSED');
  return url;
}

export function urlEvidence(raw, expectedUserId = STRIPCASH_USER_ID) {
  const url = new URL(raw);
  return {
    host: url.hostname,
    path: url.pathname,
    queryKeys: [...url.searchParams.keys()].sort(),
    expectedReferralIdPresent: url.searchParams.get('userId') === expectedUserId,
    sourceId: url.searchParams.get('sourceId') || null
  };
}

export function inspectReferralUrl(raw, expectedUserId = STRIPCASH_USER_ID) {
  try {
    const url = allowedReferralUrl(raw, expectedUserId);
    return { state: 'OFFICIAL_MAIN_SITE_ROUTE', ...urlEvidence(url.href, expectedUserId) };
  } catch (error) {
    let url = null;
    try { url = new URL(raw); } catch {}
    return {
      state: error.message || 'UNVERIFIED_DESTINATION',
      host: url?.hostname || null,
      path: url?.pathname || null,
      queryKeys: url ? [...url.searchParams.keys()].sort() : []
    };
  }
}

async function main() {
  const output = 'artifacts/model-referral';
  await fs.mkdir(output, { recursive: true });
  const expectedUserId = process.env.STRIPCASH_USER_ID || STRIPCASH_USER_ID;
  const report = {
    checkedAt: new Date().toISOString(),
    sourceSha: process.env.GITHUB_SHA || 'LOCAL',
    requests: 'STRIPUNION_PAGE_HTML_GET_ONLY',
    affiliateRedirectsFollowed: 0,
    externalAffiliateRequests: 0,
    memberIdsGenerated: 0,
    signupSubmissions: 0,
    clickReceiverRequests: 0,
    warning: 'This audit inspects link HTML only. It never follows an affiliate URL, appends a click ID, submits a signup, or tests provider credit.'
  };

  const compiled = await fs.readFile('dist/become-a-cam-model/index.html', 'utf8');
  const compiledLinks = modelLinks(compiled);
  report.compiled = {
    modelCtas: compiledLinks.length,
    paidReferral: /Paid referral/.test(compiled),
    candidateMarker: compiled.includes('data-model-referral-version="2026-11-29"'),
    links: compiledLinks.map(link => ({
      ...inspectReferralUrl(link.href, expectedUserId),
      source: link.source,
      sponsored: link.rel.includes('sponsored'),
      dataTargetDomain: link.targetDomain,
      dataPath: link.path
    }))
  };

  try {
    const response = await fetch('https://stripunion.com/become-a-cam-model/', {
      method: 'GET',
      redirect: 'follow',
      signal: AbortSignal.timeout(20000)
    });
    const html = await response.text();
    const links = modelLinks(html);
    const linkEvidence = links.map(link => ({
      ...inspectReferralUrl(link.href, expectedUserId),
      source: link.source,
      sponsored: link.rel.includes('sponsored'),
      dataTargetDomain: link.targetDomain,
      dataPath: link.path
    }));
    report.production = {
      http: response.status,
      modelCtas: links.length,
      htmlSha256: hash(html),
      candidateDeployed: html.includes('data-model-referral-version="2026-11-29"'),
      paidReferral: /Paid referral/.test(html),
      links: linkEvidence,
      modelReferralRoute: linkEvidence.length === 3 && linkEvidence.every(link => link.state === 'OFFICIAL_MAIN_SITE_ROUTE')
        ? 'OFFICIAL_MAIN_SITE_ROUTE'
        : 'NEEDS_DEPLOYMENT_OR_FIX'
    };
  } catch {
    report.production = { state: 'WEB_FETCH_LIMITATION' };
  }

  report.studioReferral = 'NO_REFERRAL_PROGRAM_DO_NOT_PROMOTE';
  report.partnerCredit = 'UNPROVEN_REQUIRES_PROVIDER_REPORT';
  await fs.writeFile(output + '/report.json', JSON.stringify(report, null, 2) + '\n');
  console.log('MODEL_REFERRAL_READ_ONLY ' + JSON.stringify(report));

  if (
    report.compiled.modelCtas !== 3 ||
    !report.compiled.paidReferral ||
    !report.compiled.candidateMarker ||
    !report.compiled.links.every(link => link.state === 'OFFICIAL_MAIN_SITE_ROUTE')
  ) throw new Error('COMPILED_MODEL_CTA_CONTRACT_FAILED');
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) await main();
