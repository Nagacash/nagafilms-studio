import test from 'node:test';
import assert from 'node:assert/strict';
import { analyzeSchema, cardSchema, updateSchema } from './validation.js';

const clips = (n) => Array.from({ length: n }, () => ({ pacing: 'fast' }));

test('a card needs 3 to 5 clips', () => {
  assert.equal(cardSchema.safeParse({ name: 'a', clips: clips(2) }).success, false);
  assert.equal(cardSchema.safeParse({ name: 'a', clips: clips(3) }).success, true);
  assert.equal(cardSchema.safeParse({ name: 'a', clips: clips(6) }).success, false);
});

test('strips unknown card fields', () => {
  const out = updateSchema.parse({ card: { pacing: 'x', brand: 'y' } });
  assert.equal('brand' in out.card, false);
});

test('name is bounded', () => {
  assert.equal(cardSchema.safeParse({ name: '', clips: clips(3) }).success, false);
  assert.equal(cardSchema.safeParse({ name: 'a'.repeat(81), clips: clips(3) }).success, false);
  assert.equal(updateSchema.safeParse({}).success, false);
});

test('analysis takes only a few small jpeg frames', () => {
  const frame = 'data:image/jpeg;base64,AQID';
  const ok = (frames, duration = 10) => analyzeSchema.safeParse({ frames, duration }).success;
  assert.equal(ok([frame, frame, frame]), true);
  assert.equal(ok([frame, frame]), false);
  assert.equal(ok(Array(13).fill(frame)), false);
  assert.equal(ok([frame, frame, 'https://evil.example/a.jpg']), false);
  assert.equal(ok([frame, frame, frame + 'A'.repeat(200000)]), false);
  assert.equal(ok([frame, frame, frame], 0), false);
});
