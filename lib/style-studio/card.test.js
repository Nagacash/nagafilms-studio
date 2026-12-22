import test from 'node:test';
import assert from 'node:assert/strict';
import { parseStyleCard, mergeStyleCards, buildShots, shotKeys } from './card.js';

test('parses fenced JSON with surrounding prose', () => {
  const card = parseStyleCard('Sure:\n```json\n{"pacing":"fast","colors":["teal","orange"],"brand":"X"}\n```');
  assert.equal(card.pacing, 'fast');
  assert.equal(card.colors, 'teal, orange');
  assert.equal(card.captions, '');
  assert.equal('brand' in card, false);
});

test('rejects replies with no rules', () => {
  assert.throws(() => parseStyleCard('I cannot watch videos.'), /No style rules/);
  assert.throws(() => parseStyleCard('{}'), /No style rules/);
  assert.throws(() => parseStyleCard('{broken'), /No style rules/);
});

test('merge keeps distinct values per field', () => {
  const m = mergeStyleCards([{ pacing: 'fast' }, { pacing: 'Fast' }, { pacing: 'slow zooms' }]);
  assert.equal(m.pacing, 'fast; slow zooms');
});

test('one shot per sentence, capped at 12', () => {
  const card = { pacing: 'fast', colors: 'teal', shots: '', captions: 'bold', transitions: 'cut' };
  assert.equal(buildShots('One. Two! Three?', card).shots.length, 3);
  assert.equal(buildShots('no punctuation here', card).shots.length, 1);
  const long = buildShots('Hi. '.repeat(100), card);
  assert.equal(long.shots.length, 12);
  assert.equal(long.truncated, true);
  assert.equal(buildShots('   ', card).shots.length, 0);
  assert.match(buildShots('A dog runs.', card).shots[0].prompt, /A dog runs\..*teal/s);
  assert.doesNotMatch(buildShots('A dog runs.', card).shots[0].prompt, /bold|cut/);
});

test('keeps decimals inside one sentence', () => {
  assert.equal(buildShots('It costs 2.5 euros.', {}).shots.length, 1);
});

test('merge keeps something from every clip', () => {
  const clips = [1, 2, 3, 4, 5].map((n) => ({ pacing: `clip${n} ${'x'.repeat(180)}` }));
  const merged = mergeStyleCards(clips).pacing;
  for (const n of [1, 2, 3, 4, 5]) assert.match(merged, new RegExp(`clip${n}`));
  assert.ok(merged.length <= 400);
});

test('repeated sentences get their own key', () => {
  const { shots } = buildShots('Never stop. Work. Never stop.', {});
  const keys = shotKeys(shots, '9:16');
  assert.equal(new Set(keys).size, 3);
  assert.equal(keys[0], shotKeys(buildShots('Never stop.', {}).shots, '9:16')[0]);
});
