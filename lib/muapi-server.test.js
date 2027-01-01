import { test } from 'node:test';
import assert from 'node:assert/strict';
import { getPredictionResult, isPredictionDone } from './muapi-server.js';

process.env.MUAPI_API_KEY = 'test';
const answer = (status, body) => {
  globalThis.fetch = async () => ({ ok: status < 300, status, text: async () => JSON.stringify(body) });
};

// MuAPI reports a failed job as HTTP 400 with the job inside `detail`.
test('a failed job is returned as failed, not thrown', async () => {
  answer(400, { detail: { id: 'r1', status: 'failed', error: 'timed out' } });
  const result = await getPredictionResult('r1');
  assert.equal(isPredictionDone(result), 'failed');
  assert.equal(result.error, 'timed out');
});

test('other errors still throw', async () => {
  answer(500, { detail: 'Internal error' });
  await assert.rejects(getPredictionResult('r1'));
});
