import test from 'node:test';
import assert from 'node:assert/strict';
import { limitError } from './model-limits.js';

test('lengths outside a model are refused with the allowed range', () => {
  const list = { duration: { enum: [4, 5, 12] } };
  assert.match(limitError(list, { duration: 15 }), /Allowed: 4, 5, 12/);
  assert.equal(limitError(list, { duration: '12' }), null);
  const range = { duration: { minimum: 3, maximum: 45 } };
  assert.match(limitError(range, { duration: 60 }), /3 to 45/);
  assert.equal(limitError(range, { duration: 15 }), null);
  assert.equal(limitError(undefined, { duration: 99 }), null);
});
