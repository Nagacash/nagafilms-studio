export const FIELDS = ['pacing', 'shots', 'colors', 'captions', 'transitions'];
const PROMPT_FIELDS = ['pacing', 'shots', 'colors']; // captions/transitions are not rendered in v1
export const MAX_SHOTS = 12;
export const MAX_FIELD = 400;

export function parseStyleCard(text) {
  const s = String(text || '');
  let raw = null;
  try {
    raw = JSON.parse(s.slice(s.indexOf('{'), s.lastIndexOf('}') + 1));
  } catch {
    // handled below
  }
  const card = Object.fromEntries(
    FIELDS.map((f) => {
      const v = Array.isArray(raw?.[f]) ? raw[f].join(', ') : raw?.[f];
      return [f, typeof v === 'string' ? v.trim().slice(0, MAX_FIELD) : ''];
    })
  );
  if (!FIELDS.some((f) => card[f])) throw new Error('No style rules in model reply');
  return card;
}

export function mergeStyleCards(cards) {
  // Every clip gets an equal share of the field, so later clips are not cut off.
  const share = Math.floor(MAX_FIELD / cards.length) - 2;
  return Object.fromEntries(
    FIELDS.map((f) => {
      const seen = new Map();
      for (const c of cards) {
        const v = String(c?.[f] || '').trim().slice(0, share).trim();
        if (v && !seen.has(v.toLowerCase())) seen.set(v.toLowerCase(), v);
      }
      return [f, [...seen.values()].join('; ').slice(0, MAX_FIELD)];
    })
  );
}

export function buildShots(script, card) {
  const sentences = String(script || '')
    .split(/(?<=[.!?])\s+|\n+/)
    .map((s) => s.trim())
    .filter(Boolean);
  const style = PROMPT_FIELDS.filter((f) => card?.[f])
    .map((f) => `${f}: ${card[f]}`)
    .join('. ');
  return {
    shots: sentences.slice(0, MAX_SHOTS).map((text) => ({
      text,
      prompt: style ? `${text}\nStyle: ${style}` : text,
    })),
    truncated: sentences.length > MAX_SHOTS,
  };
}

export const SHOT_MODEL = 'seedance-lite-t2v';
export const SHOT_PARAMS = { duration: 5, resolution: '480p' };

/** One key per shot, so a repeated sentence is its own shot with its own result. */
export function shotKeys(shots, aspect) {
  const seen = new Map();
  return shots.map(({ prompt }) => {
    const n = seen.get(prompt) || 0;
    seen.set(prompt, n + 1);
    return `${aspect}|${n}|${prompt}`;
  });
}
