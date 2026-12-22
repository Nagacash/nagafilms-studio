import test from 'node:test';
import assert from 'node:assert/strict';
import { exportCut } from './browser-export.js';

function fakeApi({ enabled = true } = {}) {
  const calls = [];
  return {
    calls,
    commands: async () => [{ id: 'file.exportMedia', enabled }],
    execute: async (id, params) => calls.push([id, params]),
    readFile: async () => new Uint8Array([1, 2, 3]),
  };
}

test('renders the whole timeline and returns the MP4 bytes', async () => {
  const api = fakeApi();
  const bytes = await exportCut(api);
  assert.equal(bytes.length, 3);
  const [id, params] = api.calls[0];
  assert.equal(id, 'file.exportMedia');
  assert.equal(params.format, 'h264');
  assert.equal(params.range, 'entire');
  assert.equal(params.wait, true);
});

test('explains what to do when the timeline is empty', async () => {
  const api = fakeApi({ enabled: false });
  await assert.rejects(exportCut(api), /timeline/);
  assert.equal(api.calls.length, 0);
});
