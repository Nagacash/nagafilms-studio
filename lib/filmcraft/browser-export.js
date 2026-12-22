/**
 * Render the timeline as it stands (trims included) with the FilmCraft web editor's
 * own exporter. `api` is window.filmcraft from the editor iframe.
 */
export async function exportCut(api) {
  const commands = await api.commands();
  const list = Array.isArray(commands) ? commands : Object.values(commands.commands || commands);
  if (!list.find((c) => c.id === 'file.exportMedia')?.enabled) {
    throw new Error('Put a clip on the timeline first, then export.');
  }
  const path = '/naga-cut.mp4';
  await api.execute('file.exportMedia', { path, format: 'h264', range: 'entire', wait: true });
  return api.readFile(path);
}
