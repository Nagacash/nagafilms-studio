import { test } from 'node:test';
import assert from 'node:assert/strict';
import { pollUpscale, upscale } from './upscale-poll.js';

test('keeps the token across pending polls', async () => {
  const seen = [];
  const replies = [{ pending: true }, { pending: true }, { url: 'https://x/a.png' }];
  const fetch = async (path) => {
    seen.push(path);
    const body = replies.shift();
    return { ok: true, status: body.url ? 200 : 202, json: async () => body };
  };
  const url = await pollUpscale({ token: 't1' }, { fetch, sleep: async () => {} });
  assert.equal(url, 'https://x/a.png');
  assert.deepEqual(seen, Array(3).fill('/api/upscale?token=t1'));
});

const memory = () => {
  const m = new Map();
  return { getItem: (k) => m.get(k) ?? null, setItem: (k, v) => m.set(k, v), removeItem: (k) => m.delete(k) };
};
const reply = (status, body) => ({ ok: status < 300, status, json: async () => body });
const job = { kind: 'video', url: 'https://x/a.mp4', factor: 2 };
const sleep = async () => {};

/** Fake server: counts POSTs (each one charges) and answers every GET with `poll`. */
function server(poll) {
  const s = { posts: 0, poll };
  s.fetch = async (path, init) => {
    if (init?.method === 'POST') {
      s.posts++;
      return reply(202, { pending: true, token: `t${s.posts}` });
    }
    return s.poll();
  };
  return s;
}

test('a retry after giving up resumes the paid job', async () => {
  const s = server(() => reply(202, { pending: true }));
  const storage = memory();
  await assert.rejects(upscale(job, { fetch: s.fetch, sleep, storage }), /Still processing/);
  s.poll = () => reply(200, { url: 'https://x/b.mp4' });
  const done = await upscale(job, { fetch: s.fetch, sleep, storage });
  assert.equal(done.url, 'https://x/b.mp4');
  assert.equal(s.posts, 1);
});

test('a dropped connection keeps the job', async () => {
  const s = server(() => { throw new TypeError('Failed to fetch'); });
  const storage = memory();
  await assert.rejects(upscale(job, { fetch: s.fetch, sleep, storage }));
  s.poll = () => reply(200, { url: 'https://x/b.mp4' });
  await upscale(job, { fetch: s.fetch, sleep, storage });
  assert.equal(s.posts, 1);
});

test('a refunded failure forgets the job, so a retry starts again', async () => {
  const s = server(() => reply(502, { error: 'Upscale failed' }));
  const storage = memory();
  await assert.rejects(upscale(job, { fetch: s.fetch, sleep, storage }), /Upscale failed/);
  s.poll = () => reply(200, { url: 'https://x/b.mp4' });
  await upscale(job, { fetch: s.fetch, sleep, storage });
  assert.equal(s.posts, 2);
});

test('the job is forgotten only once the caller has saved the file', async () => {
  const s = server(() => reply(200, { url: 'https://x/b.mp4' }));
  const storage = memory();
  await upscale(job, { fetch: s.fetch, sleep, storage });
  const again = await upscale(job, { fetch: s.fetch, sleep, storage });
  assert.equal(s.posts, 1);
  again.forget();
  await upscale(job, { fetch: s.fetch, sleep, storage });
  assert.equal(s.posts, 2);
});
