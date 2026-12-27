const { after, before, test } = require('node:test');
const assert = require('node:assert/strict');
const { once } = require('node:events');
const app = require('./index');

let server;
let baseUrl;

before(async () => {
  server = app.listen(0, '127.0.0.1');
  await once(server, 'listening');
  baseUrl = 'http://127.0.0.1:' + server.address().port;
});

after(() => new Promise((resolve) => server.close(resolve)));

function post(path, body) {
  return fetch(baseUrl + path, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });
}

test('health and unknown endpoints return JSON', async () => {
  const health = await fetch(baseUrl + '/api/health');
  assert.deepEqual(await health.json(), { status: 'ok' });
  const missing = await fetch(baseUrl + '/api/missing');
  assert.equal(missing.status, 404);
  assert.equal((await missing.json()).error, 'Endpoint not found');
});

test('operations insights use the submitted workload', async () => {
  const response = await post('/api/admin-ai', {
    prompt: 'Review schedule',
    context: { doctors: [{ name: 'Demo Doctor', patientsHandled: 35 }] },
  });
  assert.equal(response.status, 200);
  assert.match((await response.json()).insight, /Demo Doctor/);
});

test('demo clinical scenarios preserve the output contract', async () => {
  const response = await post('/api/patient-symptom-icu', { symptoms: 'Demo chest pain' });
  assert.equal(response.status, 200);
  const decision = await response.json();
  assert.equal(decision.icd10Code, 'I21.9');
  assert.equal(decision.icuRequired, true);
});

test('invalid payloads receive actionable 400 responses', async () => {
  for (const [path, body] of [
    ['/api/admin-ai', { prompt: '', context: {} }],
    ['/api/admin-ai', { prompt: 'schedule', context: { doctors: [null] } }],
    ['/api/patient-symptom-icu', { symptoms: [] }],
  ]) {
    const response = await post(path, body);
    assert.equal(response.status, 400);
    assert.ok((await response.json()).error);
  }
});

test('malformed and oversized JSON are rejected', async () => {
  const malformed = await fetch(baseUrl + '/api/admin-ai', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: '{',
  });
  assert.equal(malformed.status, 400);
  assert.equal((await post('/api/admin-ai', { prompt: 'x'.repeat(33000) })).status, 413);
});
