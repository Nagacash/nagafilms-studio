/**
 * Render the timeline as it stands (trims included) with the FilmCraft web editor's
 * own exporter. `api` is window.filmcraft from the editor iframe.
 *
 * Exports run as background jobs: a blocking export (`wait: true`) fails with "media
 * data is still loading" on anything longer than a single short clip. Picture and sound
 * are exported separately and joined, because the editor's MP4 cuts the sound short.
 */
const PREFIX = 'naga-cut';

/** The editor downloads every export itself; keep our two half-files off the user's disk. */
function hidePartDownloads(win) {
  const proto = win?.HTMLAnchorElement?.prototype;
  if (!proto || proto.nagaPartsHidden) return;
  const click = proto.click;
  proto.click = function () {
    if (!this.download?.startsWith(PREFIX)) click.call(this);
  };
  proto.nagaPartsHidden = true;
}

async function runExport(api, path, params, pollMs) {
  const { job } = await api.execute('file.exportMedia', { path, range: 'entire', wait: false, ...params });
  for (;;) {
    const reply = await api.execute('jobs.list', {});
    const state = (Array.isArray(reply) ? reply : reply.jobs).find((j) => j.id === job);
    if (!state) throw new Error('The export stopped unexpectedly. Try again.');
    if (state.result?.error) throw new Error(`Export failed: ${state.result.error}`);
    if (state.finished) return api.readFile(path);
    await new Promise((done) => setTimeout(done, pollMs));
  }
}

const loadAddSound = async () => (await import('./add-sound.js')).addSound;

export async function exportCut(api, { pollMs = 1000, frame, join } = {}) {
  const commands = await api.commands();
  const list = Array.isArray(commands) ? commands : Object.values(commands.commands || commands);
  if (!list.find((c) => c.id === 'file.exportMedia')?.enabled) {
    throw new Error('Put a clip on the timeline first, then export.');
  }
  hidePartDownloads(frame);
  const video = await runExport(api, `/${PREFIX}.mp4`, { format: 'h264', audio: false }, pollMs);
  const sound = await runExport(api, `/${PREFIX}.wav`, { format: 'wav' }, pollMs);
  return (join || (await loadAddSound()))(video, sound);
}
