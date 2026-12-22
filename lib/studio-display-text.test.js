import test from 'node:test';
import assert from 'node:assert/strict';
import {
  showNames,
  readablePrompt,
  restoreTags,
  modelLabel,
  errorText,
} from '../packages/studio/src/displayText.js';

const library = [{ id: 'abc-1', name: 'Naga Queen', tag: '@character:abc-1' }];

test('character ids show as names and map back to the same tag', () => {
  const shown = showNames('@character:abc-1 walks', library);
  assert.equal(shown, '@Naga Queen walks');
  assert.equal(restoreTags(shown, library), '@character:abc-1 walks');
});

test('unknown ids are hidden on read-only cards', () => {
  assert.equal(readablePrompt('@omni-character:zzz runs', library), '@omni-character runs');
});

test('model ids get a readable label', () => {
  assert.equal(modelLabel('m-1', [{ id: 'm-1', name: 'Muse' }]), 'Muse');
  assert.equal(modelLabel('seedance-lite'), 'seedance lite');
});

test('error objects become readable text', () => {
  assert.equal(errorText('nope'), 'nope');
  assert.equal(errorText({ message: 'too large' }), 'too large');
  assert.equal(errorText([{ msg: 'bad type' }]), 'bad type');
  assert.equal(errorText({ error: { message: 'bad image' } }), 'bad image');
  assert.equal(errorText({ code: 7 }), '{"code":7}');
});
