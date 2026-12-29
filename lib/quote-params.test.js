import { test } from 'node:test';
import assert from 'node:assert/strict';
import { numericParams } from './quote-params.js';

test('numeric strings are quoted as numbers; prompt and labels stay', () => {
  assert.deepEqual(numericParams({ duration: '10', resolution: '720p', prompt: '7' }), {
    duration: 10,
    resolution: '720p',
    prompt: '7',
  });
});
