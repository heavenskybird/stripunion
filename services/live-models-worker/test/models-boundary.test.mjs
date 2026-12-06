import test from 'node:test';
import assert from 'node:assert/strict';
import worker from '../src/index.js';

const origin = 'https://stripunion.com';
function fixture(fetch) {
  return {
    ALLOWED_ORIGINS: origin,
    CATALOG: {
      idFromName(name) { assert.equal(name, 'global'); return 'catalog'; },
      get(id) { assert.equal(id, 'catalog'); return { fetch }; }
    }
  };
}

test('models boundary forwards trusted geography and retains CORS/no-store on catalog failure', async () => {
  const request = new Request('https://worker.example/models?limit=3', {
    headers: { origin, 'accept-language': 'fr-CA', 'x-su-country': 'US', 'x-su-region': 'NY' }
  });
  Object.defineProperty(request, 'cf', { value: { country: 'CA', regionCode: 'QC' } });
  const env = fixture(async internal => {
    assert.equal(internal.url, 'https://catalog.internal/models?limit=3');
    assert.equal(internal.headers.get('x-su-country'), 'CA');
    assert.equal(internal.headers.get('x-su-region'), 'QC');
    assert.equal(internal.headers.get('x-su-languages'), 'fr-CA');
    throw new Error('private storage diagnostic');
  });
  const response = await worker.fetch(request, env);
  assert.equal(response.status, 503);
  assert.equal(response.headers.get('access-control-allow-origin'), origin);
  assert.equal(response.headers.get('cache-control'), 'no-store');
  assert.deepEqual(await response.json(), { ok: false, error: 'models_unavailable' });
});

test('models boundary preserves verified freshness and strips spoofed geography when cf is absent', async () => {
  const request = new Request('https://worker.example/models', { headers: { origin, 'x-su-country': 'US' } });
  const payload = { ok: true, stale: false, refreshedAt: '2026-12-06T00:00:00.000Z', validUntil: '2026-12-06T00:01:30.000Z', models: [], count: 0 };
  const response = await worker.fetch(request, fixture(async internal => {
    assert.equal(internal.headers.get('x-su-country'), '');
    return Response.json(payload, { headers: { 'cache-control': 'no-store' } });
  }));
  assert.equal(response.status, 200);
  assert.equal(response.headers.get('cache-control'), 'no-store');
  assert.equal(response.headers.get('access-control-allow-origin'), origin);
  assert.deepEqual(await response.json(), payload);
});
