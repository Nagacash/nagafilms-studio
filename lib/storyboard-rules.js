// Pure storyboard billing rules (no DB imports, so node --test can load them).

/** Storyboard paths are billed by storyboard-billing only, never as model generations. */
export function isStoryboardPath(rel) {
  return /^storyboard[-/]|^storyboard$/.test(String(rel || ''));
}

/** MuAPI reports "completed" for a library with nothing in it; that must not be charged. */
export function isEmptyResult(step, payload) {
  if (step !== 'generateLibrary') return false;
  const d = payload?.data ?? payload;
  return (
    !d?.already_generated &&
    d?.characters?.length === 0 &&
    d?.backgrounds?.length === 0
  );
}

/** One readable line out of an upstream error (they can contain whole SQL dumps). */
export function shortError(message) {
  const lines = String(message || 'Step failed').split('\n').map((l) => l.trim()).filter(Boolean);
  const line = /validation error/i.test(lines[0] || '')
    ? 'The AI returned an invalid shot plan. Try again.'
    : /sqlalchemy|connection is closed/i.test(lines[0] || '')
      ? 'The storyboard service had a temporary database error. Try again.'
      : lines[0];
  return String(line).slice(0, 160);
}
