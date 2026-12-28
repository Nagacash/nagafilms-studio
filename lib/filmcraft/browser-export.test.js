import test from 'node:test';
import assert from 'node:assert/strict';
import { exportCut } from './browser-export.js';

function fakeApi({ enabled = true, states = [{ finished: false }, { finished: true, result: {} }, { finished: true, result: {} }] } = {}) {
  const calls = [];
  return {
    calls,
    commands: async () => [{ id: 'file.exportMedia', enabled }],
    execute: async (id, params) => {
      calls.push([id, params]);
      if (id !== 'jobs.list') return { job: 7 };
      const state = states.shift();
      return state ? [{ id: 7, ...state }] : [];
    },
    readFile: async () => new Uint8Array([1, 2, 3]),
  };
}

test('renders the whole timeline as a job and returns the MP4 bytes', async () => {
  const api = fakeApi();
  const clicked = [];
  class Anchor {
    constructor(download) { this.download = download; }
    click() { clicked.push(this.download); }
  }
  const join = async (video, sound) => new Uint8Array([...video, ...sound]);
  const bytes = await exportCut(api, { pollMs: 0, join, frame: { HTMLAnchorElement: Anchor } });
  new Anchor('naga-cut.wav').click();
  new Anchor('mine.mp4').click();
  assert.deepEqual(clicked, ['mine.mp4'], 'only our part files are kept off disk');
  assert.equal(bytes.length, 6);
  const [id, params] = api.calls[0];
  assert.equal(id, 'file.exportMedia');
  assert.equal(params.range, 'entire');
  assert.equal(params.wait, false);
  assert.equal(params.audio, false);
  assert.deepEqual(
    api.calls.filter(([c]) => c === 'file.exportMedia').map(([, p]) => p.format),
    ['h264', 'wav'],
  );
});

test('reports a failed or vanished job instead of returning a broken file', async () => {
  await assert.rejects(
    exportCut(fakeApi({ states: [{ finished: true, result: { error: 'disk full' } }] }), { pollMs: 0 }),
    /disk full/,
  );
  await assert.rejects(exportCut(fakeApi({ states: [] }), { pollMs: 0 }), /unexpectedly/);
});

test('explains what to do when the timeline is empty', async () => {
  const api = fakeApi({ enabled: false });
  await assert.rejects(exportCut(api), /timeline/);
  assert.equal(api.calls.length, 0);
});

test('never asks the editor for a blocking export, which fails while media is loading', async () => {
  const api = fakeApi();
  const { execute } = api;
  api.execute = async (id, params) => {
    if (params.wait) throw new Error('export failed: I/O: media data is still loading; run the export as a stepped job');
    return execute(id, params);
  };
  await exportCut(api, { pollMs: 0, join: async (video) => video });
});
