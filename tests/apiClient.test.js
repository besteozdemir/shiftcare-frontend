import assert from 'node:assert/strict';
import { test } from 'node:test';
import { ApiError, createApiClient } from '../src/services/apiClient.js';

const base = 'http://localhost:3001/api/v1';

test('reads the success envelope, preserving an empty list', async () => {
  const request = createApiClient(`${base}/`, async (url, options) => {
    assert.equal(url, `${base}/nurses?status=all`);
    assert.equal(options.headers.get('Accept'), 'application/json');
    assert.equal(options.headers.get('Content-Type'), null);
    return Response.json({ data: [] });
  });
  assert.deepEqual(await request('/nurses?status=all'), { data: [], status: 200, location: null });
});

test('serializes writes and preserves creation metadata', async () => {
  const body = { name: 'fixture' };
  const request = createApiClient(base, async (_url, options) => {
    assert.equal(options.method, 'POST');
    assert.equal(options.headers.get('Content-Type'), 'application/json');
    assert.deepEqual(JSON.parse(options.body), body);
    return Response.json({ data: { id: 1 } }, { status: 201, headers: { Location: '/api/v1/nurses/1' } });
  });
  assert.deepEqual(await request('/nurses', { method: 'POST', body }), {
    data: { id: 1 }, status: 201, location: '/api/v1/nurses/1',
  });
});

test('handles a 204 response without reading JSON', async () => {
  const request = createApiClient(base, async () => ({
    status: 204,
    headers: new Headers(),
    json() { assert.fail('A 204 response has no body'); },
  }));
  assert.deepEqual(await request('/nurses/1', { method: 'DELETE' }), { data: null, status: 204, location: null });
});

test('exposes the backend error code, message, details and status', async () => {
  const details = [{ field: 'id', message: 'Geçersiz alan.' }];
  const request = createApiClient(base, async () => Response.json({
    error: { code: 'VALIDATION_ERROR', message: 'Geçersiz istek.', details },
  }, { status: 400 }));
  await assert.rejects(request('/nurses/example'), (error) => {
    assert.ok(error instanceof ApiError);
    assert.equal(error.message, 'Geçersiz istek.');
    assert.equal(error.code, 'VALIDATION_ERROR');
    assert.equal(error.status, 400);
    assert.deepEqual(error.details, details);
    return true;
  });
});

test('separates malformed successes from HTTP and network failures', async () => {
  const invalid = createApiClient(base, async () => new Response('invalid'));
  const unavailable = createApiClient(base, async () => new Response(null, { status: 503 }));
  const offline = createApiClient(base, async () => { throw new TypeError('Fetch failed'); });
  await assert.rejects(invalid('/health'), { code: 'INVALID_RESPONSE', status: 200 });
  await assert.rejects(unavailable('/health'), { code: 'HTTP_ERROR', status: 503 });
  await assert.rejects(offline('/health'), { code: 'NETWORK_ERROR' });
});

test('preserves cancellation and reports missing configuration before fetch', async () => {
  const abort = new AbortController();
  abort.abort();
  const request = createApiClient(base, async (_url, { signal }) => signal.throwIfAborted());
  await assert.rejects(request('/health', { signal: abort.signal }), { name: 'AbortError' });
  const misconfigured = createApiClient(undefined, () => assert.fail('Fetch should not run'));
  await assert.rejects(misconfigured('/health'), { code: 'API_CONFIGURATION_ERROR' });
});
