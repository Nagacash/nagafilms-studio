import test from 'node:test';
import assert from 'node:assert/strict';
import { isStoryboardPath, isEmptyResult, shortError } from './storyboard-rules.js';

test('project creation is not billed as a model generation', () => {
  assert.equal(isStoryboardPath('storyboard-projects'), true);
  assert.equal(isStoryboardPath('storyboard-episodes/add'), true);
  assert.equal(isStoryboardPath('openai-sora-2-pro-storyboard'), false);
});

test('empty library is not chargeable', () => {
  const empty = { status: 'completed', data: { characters: [], backgrounds: [] } };
  assert.equal(isEmptyResult('generateLibrary', empty), true);
  assert.equal(isEmptyResult('generateLibrary', { data: { characters: [{}], backgrounds: [] } }), false);
  assert.equal(isEmptyResult('generateLibrary', { status: 'processing' }), false);
  assert.equal(isEmptyResult('addEpisode', empty), false);
});

test('upstream errors are shortened', () => {
  assert.match(shortError('1 validation error for ShotDecomposition\nvariation_type'), /invalid shot plan/);
  assert.equal(shortError('Episode 1 not found\nmore'), 'Episode 1 not found');
});
