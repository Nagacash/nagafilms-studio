import test from 'node:test';
import assert from 'node:assert/strict';
import { generateVideo, resumeGeneration } from '../../packages/studio/src/muapi.js';

test('a failed job is reported on the first poll, not retried', { timeout: 15000 }, async (t) => {
  let polls = 0;
  t.mock.method(globalThis, 'fetch', async (url) => {
    if (!String(url).includes('/predictions/')) return new Response('{"request_id":"r1"}');
    polls += 1;
    return new Response('{"status":"failed","error":"boom"}');
  });
  await assert.rejects(generateVideo('k', { model: 'm', prompt: 'p' }), /Generation failed: boom/);
  assert.equal(polls, 1);
});

test('a shot already paid for is picked up without submitting again', { timeout: 15000 }, async (t) => {
  const urls = [];
  t.mock.method(globalThis, 'fetch', async (url) => {
    urls.push(String(url));
    return new Response('{"status":"completed","outputs":["https://cdn.muapi.ai/r1.mp4"]}');
  });
  assert.equal((await resumeGeneration('k', 'r1')).url, 'https://cdn.muapi.ai/r1.mp4');
  assert.equal(urls.length, 1);
  assert.match(urls[0], /predictions\/r1\/result/);
});
