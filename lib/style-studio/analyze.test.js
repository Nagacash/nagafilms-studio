import test from 'node:test';
import assert from 'node:assert/strict';
import { analyzeFrames, keyProvider, OWN_KEY } from './analyze.js';

const FRAMES = ['data:image/jpeg;base64,AQID', 'data:image/jpeg;base64,BAUG'];
const reply = (content) => new Response(JSON.stringify({ choices: [{ message: { content } }] }));
const busy = (status) => new Response('{}', { status });

function fake(...responses) {
  const bodies = [];
  const fetchImpl = async (url, init) => {
    bodies.push(JSON.parse(init.body));
    return responses[Math.min(bodies.length, responses.length) - 1].clone();
  };
  return { bodies, opts: { fetchImpl, apiKey: 'test-key', model: 'm' } };
}

test('sends the frames as images, with the clip length, and returns a card', async () => {
  const f = fake(reply('{"pacing":"fast"}'));
  assert.equal((await analyzeFrames(FRAMES, 12.4, f.opts)).pacing, 'fast');
  const parts = f.bodies[0].messages[0].content;
  assert.deepEqual(parts.filter((p) => p.type === 'image_url').map((p) => p.image_url.url), FRAMES);
  assert.match(parts[0].text, /12 second/);
});

test('a busy free model falls back to the next one', async () => {
  const f = fake(busy(429), busy(503), reply('{"pacing":"fast"}'));
  await analyzeFrames(FRAMES, 10, f.opts);
  assert.equal(new Set(f.bodies.map((b) => b.model)).size, 3);
  assert.equal(f.bodies[0].model, 'm');
});

test('all models busy is a 429', async () => {
  const f = fake(busy(429));
  await assert.rejects(analyzeFrames(FRAMES, 10, f.opts), { status: 429 });
});

test('a reply without rules is a 502', async () => {
  const f = fake(reply('I cannot see.'));
  await assert.rejects(analyzeFrames(FRAMES, 10, f.opts), { status: 502 });
});

test('a model that hangs is skipped, and all hanging reads as busy', async () => {
  const timeout = () => Promise.reject(Object.assign(new Error('timeout'), { name: 'TimeoutError' }));
  let calls = 0;
  await assert.rejects(
    analyzeFrames(['data:image/jpeg;base64,AA'], 5, { apiKey: 'k', fetchImpl: () => (calls++, timeout()) }),
    { status: 429 },
  );
  assert.equal(calls, 4);
});

test('an own key uses that service and its paid models', async () => {
  assert.equal(keyProvider('sk-or-v1-abcdefghij'), 'openrouter');
  assert.equal(keyProvider('sk-proj-abcdefghij'), 'openai');
  assert.equal(keyProvider('nonsense'), null);
  const f = fake(busy(404), reply('{"pacing":"fast"}'));
  await analyzeFrames(FRAMES, 5, { ...f.opts, provider: 'openai' });
  assert.deepEqual(f.bodies.map((b) => b.model), OWN_KEY.openai.models);
  await assert.rejects(analyzeFrames(FRAMES, 5, { ...fake(busy(401)).opts, provider: 'openrouter' }), { status: 400 });
});
