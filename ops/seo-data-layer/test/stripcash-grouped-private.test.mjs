import test from 'node:test';
import assert from 'node:assert/strict';
import { buildGroupedStatisticsQuery, fetchGroupedStatistics } from '../src/collectors/stripcash-grouped-private.mjs';

const window = { from: '2026-09-07', to: '2026-12-06' };
test('matches the UI external query exactly, with no identity or secret in URL', () => {
  const result = buildGroupedStatisticsQuery(window);
  assert.equal(result.query.toString(), 'filters%5BincludeImpressions%5D=true&filters%5BincludeClicks%5D=true&filters%5Bfrom%5D=2026-09-07&filters%5Bto%5D=2026-12-06&groups%5B0%5D=groupDay&groups%5B1%5D=groupCampaign&groups%5B2%5D=groupSource&groups%5B3%5D=p1&groups%5B4%5D=p2');
  assert.equal(result.requestedWindow.status, 'REQUESTED_NOT_PROVIDER_VALIDATED');
});
test('rejects missing, invalid, reversed and oversized date ranges', () => {
  for (const range of [{}, {from:'2026-02-31',to:'2026-03-01'}, {from:'2026-12-06',to:'2026-12-05'}, {from:'2026-09-06',to:'2026-12-06'}, {from:'2026-09-07&bad=1',to:'2026-12-06'}]) {
    assert.throws(() => buildGroupedStatisticsQuery(range), /WINDOW_INVALID/);
  }
});
test('public CI is refused before any request', async () => {
  for (const env of [{GITHUB_ACTIONS:'true'}, {CI:'true'}]) {
    await assert.rejects(() => fetchGroupedStatistics({...window, token:'synthetic', env,
      fetchImpl: () => assert.fail('network called')}), /PRIVATE_EXECUTION_ONLY/);
  }
});
test('mocked request uses bearer only, fixed GET endpoint and no redirects', async () => {
  const payload = {statistics:{status:'finished',data:{data:[{synthetic:1}]}}};
  const result = await fetchGroupedStatistics({...window, token:'synthetic-only', env:{}, fetchImpl: async (url, options) => {
    assert.equal(url.origin + url.pathname, 'https://api.stripcash.com/external/v1/user/statistics');
    assert.equal(url.searchParams.has('token'), false);
    assert.equal(options.method, 'GET'); assert.equal(options.redirect, 'error');
    assert.equal(options.headers.Authorization, 'Bearer synthetic-only');
    return new Response(JSON.stringify(payload));
  }});
  assert.deepEqual(result.payload, payload);
  assert.equal(result.reportingPeriod, null);
  assert.equal(result.reconciliationStatus, 'UNREVIEWED_PRIVATE_PROVIDER_RESPONSE');
});
test('transport and provider failures do not leak provider text', async () => {
  await assert.rejects(() => fetchGroupedStatistics({...window, token:'synthetic', env:{}, fetchImpl: async () => {throw Error('private provider URL');}}), /^Error: STRIPCASH_GROUPED_TRANSPORT_FAILURE$/);
  await assert.rejects(() => fetchGroupedStatistics({...window, token:'synthetic', env:{}, fetchImpl: async () => new Response('private body',{status:401})}), /^Error: STRIPCASH_GROUPED_HTTP_401$/);
  await assert.rejects(() => fetchGroupedStatistics({...window, token:'synthetic', env:{}, fetchImpl: async () => new Response('private invalid JSON')}), /INVALID_JSON/);
});
