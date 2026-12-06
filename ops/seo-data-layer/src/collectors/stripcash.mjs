import fs from 'node:fs/promises';
import path from 'node:path';
import os from 'node:os';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { daysAgo, writeSnapshot } from '../lib/io.mjs';

const API_URL = 'https://api.stripcash.com/external/v1/user/statistics';
const packageRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const token = process.env.STRIPCASH_STATS_API_TOKEN?.trim();
const snapshotDate = process.env.SEO_END_DATE || daysAgo(1);

export const STATISTICS_GUIDE = 'https://help.stripcash.com/hc/en-us/articles/30210343874076-How-do-I-use-the-Stripcash-Statistics-API';
export async function privateStatisticsRoot(root=os.tmpdir()) {
  const resolved=await fs.realpath(root), temporary=await fs.realpath('/tmp');
  const repository=await fs.realpath(path.resolve(packageRoot,'../..'));
  const inside=(parent,child)=>child===parent || child.startsWith(parent+path.sep);
  if(!inside(temporary,resolved) || inside(repository,resolved)) throw Error('STRIPCASH_PRIVATE_OUTPUT_LOCATION_REFUSED');
  return resolved;
}
export function buildStatisticsQuery({userId,from,to}={}) {
  if(!/^[a-f0-9]{64}$/i.test(userId || '')) throw Error('STRIPCASH_ACCOUNT_ID_INVALID');
  const query=new URLSearchParams({userId});
  if(from==null && to==null)return {query,requestedWindow:null};
  const date=value=>typeof value==='string' && /^\d{4}-\d{2}-\d{2}$/.test(value) && Number.isFinite(Date.parse(value)) && new Date(value).toISOString().slice(0,10)===value;
  if(!date(from)||!date(to)||to<from||Date.parse(to)-Date.parse(from)>30*86400000) throw Error('STRIPCASH_WINDOW_REQUIRES_1_TO_31_VALID_DAYS');
  query.set('groups[]','groupTotal');query.set('filters[includeTraffic]','true');
  query.set('filters[from]',from);query.set('filters[to]',to);
  return {query,requestedWindow:{from,to,group:'groupTotal',includeTraffic:true,timezone:'UNKNOWN_PROVIDER_ACCOUNT_TIMEZONE',status:'REQUESTED_NOT_PROVIDER_VALIDATED',documentation:STATISTICS_GUIDE}};
}

const allowedMetricFields = [
  'clicks',
  'signup',
  'verifiedSignup',
  'verifiedSignupRate',
  'newCustomersCount',
  'firstPurchasesRate',
  'purchasesCount',
  'purchasesSumAmount',
  'purchaseEarnings',
  'rebillsRate',
  'uniqueSpenders',
  'newUniqueSpenders',
  'returningUniqueSpenders',
  'uniqueRevenueGenerators',
  'subscriptionCount',
  'subscriptionFirstCount',
  'subscriptionRebillsCount',
  'subscriptionSumAmount',
  'subscriptionFirstSumAmount',
  'subscriptionRebillsSumAmount',
  'subscriptionEarnings',
  'refundsCount',
  'refundsSumAmount',
  'refundDeductions',
  'modelsReferralEarnings',
  'webmasterRegistration',
  'webmasterReferralEarnings',
  'schemeEarnings',
  'totalEarnings'
];

async function readConfiguredUserId() {
  const envUserId = process.env.STRIPCASH_USER_ID?.trim();
  if (envUserId) return envUserId;

  const siteConfigPath = path.resolve(packageRoot, '../../src/config/site.js');
  const siteConfig = await fs.readFile(siteConfigPath, 'utf8');
  const match = siteConfig.match(/STRIPCASH_USER_ID\s*=\s*['"]([a-f0-9]{64})['"]/i);
  if (!match) throw new Error('Could not resolve STRIPCASH_USER_ID from environment or src/config/site.js.');
  return match[1];
}

function pickNumericMetrics(row) {
  const metrics = {};
  for (const key of allowedMetricFields) {
    if (!Object.hasOwn(row, key)) continue;
    if (row[key] == null || row[key] === '' || typeof row[key] === 'boolean') throw new Error(`StripCash field ${key} was not a reported numeric value.`);
    const value = Number(row[key]);
    if (!Number.isFinite(value)) throw new Error(`StripCash field ${key} was not numeric.`);
    metrics[key] = value;
  }
  return metrics;
}

export function normalizeStripCashPayload(payload, {requestedWindow=null}={}) {
  const statistics = payload?.statistics;
  const report = statistics?.data;
  const rows = Array.isArray(report?.data) ? report.data : [];

  if (!statistics || typeof statistics !== 'object') {
    throw new Error('StripCash response is missing statistics.');
  }
  if (!report || typeof report !== 'object') {
    throw new Error('StripCash response is missing statistics.data.');
  }
  if (rows.length !== 1 || !rows[0] || typeof rows[0] !== 'object') {
    throw new Error(`StripCash default report returned ${rows.length} rows; expected exactly one aggregate row.`);
  }

  const metrics = pickNumericMetrics(rows[0]);
  const required = ['signup', 'verifiedSignup', 'purchasesCount', 'purchaseEarnings', 'totalEarnings'];
  const missing = required.filter((key) => !Object.hasOwn(metrics, key));
  if (missing.length) {
    throw new Error(`StripCash aggregate row is missing required fields: ${missing.join(', ')}.`);
  }

  return {
    source: 'stripcash-statistics-api',
    collectedAt: new Date().toISOString(),
    reportScope: requestedWindow ? 'StripCash explicitly requested dated aggregate; provider timezone and returned period require validation.' : 'StripCash API default aggregate scope; date-window semantics are not documented in the supplied API reference.',
    requestedWindow,
    businessBaseCurrency: 'USD',
    businessCurrencyEvidence: 'Owner confirmation in Issue174 on 2026-11-14; does not repair historical postbacks',
    reportingPeriod: null,
    reportingPeriodStatus: requestedWindow ? 'REQUESTED_NOT_PROVIDER_VALIDATED' : 'UNKNOWN_DEFAULT_SCOPE',
    monetaryStatus: 'PROVIDER_REPORTED_NOT_RECONCILED_FINANCIAL_STATEMENT',
    reportStatus: typeof statistics.status === 'string' ? statistics.status : null,
    rowCount: rows.length,
    metrics
  };
}

async function runSelfTest() {
  const normalized = normalizeStripCashPayload({
    statistics: {
      status: 'finished',
      data: {
        data: [{
          signup: 10,
          verifiedSignup: 8,
          purchasesCount: 4,
          purchaseEarnings: 1.25,
          totalEarnings: 2.5,
          modelsReferralEarnings: 0,
          webmasterReferralEarnings: 0
        }]
      }
    }
  });
  if (normalized.metrics.signup !== 10) throw new Error('signup self-test failed');
  if (normalized.metrics.totalEarnings !== 2.5) throw new Error('earnings self-test failed');
  console.log('StripCash statistics collector self-test passed.');
}

async function main() {
  if (process.argv.includes('--self-test')) {
    await runSelfTest();
    return;
  }

  if (!token) {
    console.error('StripCash collection skipped: STRIPCASH_STATS_API_TOKEN is not configured.');
    process.exitCode = 1;
    return;
  }

  const userId = await readConfiguredUserId();
  const url = new URL(API_URL);
  const {query,requestedWindow}=buildStatisticsQuery({userId,from:process.env.STRIPCASH_STATS_FROM,to:process.env.STRIPCASH_STATS_TO});
  if(requestedWindow && process.env.GITHUB_ACTIONS==='true') throw Error('STRIPCASH_SCOPED_PRIVATE_EXECUTION_ONLY');
  const privateRoot=requestedWindow ? await privateStatisticsRoot() : null;
  url.search=query.toString();

  const response = await fetch(url, {
    headers: {
      Authorization: `Bearer ${token}`,
      Accept: 'application/json'
    },
    signal: AbortSignal.timeout(20000)
  });

  if (!response.ok) {
    throw new Error(`StripCash Statistics API returned HTTP ${response.status}. Response body is intentionally not logged.`);
  }

  const payload = await response.json();
  const normalized = normalizeStripCashPayload(payload,{requestedWindow});
  // Dated account evidence is private: never write it to tracked snapshots or CI artifacts.
  if(requestedWindow) {
    if(process.env.GITHUB_ACTIONS==='true') throw Error('STRIPCASH_SCOPED_PRIVATE_EXECUTION_ONLY');
    const directory=await fs.mkdtemp(path.join(privateRoot,'stripunion-stripcash-scoped-'));
    await fs.chmod(directory,0o700);
    await fs.writeFile(path.join(directory,'snapshot.json'),JSON.stringify(normalized,null,2)+'\n',{mode:0o600});
    console.log('Private dated snapshot saved outside the repository: '+path.join(directory,'snapshot.json'));
  } else await writeSnapshot('stripcash', snapshotDate, normalized);
  console.log(`StripCash aggregate snapshot collected with ${Object.keys(normalized.metrics).length} approved metrics.`);
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) main().catch((error) => {
  console.error(error instanceof Error ? error.message : String(error));
  process.exitCode = 1;
});
