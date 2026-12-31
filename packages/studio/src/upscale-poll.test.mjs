import { test } from 'node:test';
import assert from 'node:assert/strict';
import { pollUpscale } from './upscale-poll.js';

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
