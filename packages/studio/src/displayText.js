/**
 * Prompts carry `@character:<id>` because the model needs the id; people should
 * see the name from their character library instead.
 */
const TAG = /@(omni-)?character:[\w-]+/g;
const escapeRegExp = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

/** Saved characters whose name is unique, so `@Name` maps back to exactly one. */
function named(library) {
  const count = {};
  for (const e of library) count[e.name] = (count[e.name] || 0) + 1;
  return library.filter((e) => e.id && e.tag && e.name && count[e.name] === 1);
}

export function showNames(prompt, library = []) {
  const byId = new Map(named(library).map((e) => [e.id, e.name]));
  return String(prompt || "").replace(TAG, (tag) => {
    const name = byId.get(tag.slice(tag.indexOf(":") + 1));
    return name ? `@${name}` : tag;
  });
}

/** Read-only places: an unknown id is just "@character". */
export function readablePrompt(prompt, library = []) {
  return showNames(prompt, library).replace(TAG, "@$1character");
}

export function restoreTags(text, library = []) {
  return named(library)
    .sort((a, b) => b.name.length - a.name.length)
    .reduce(
      (out, e) => out.replace(new RegExp(`@${escapeRegExp(e.name)}(?![\\w-])`, "g"), () => e.tag),
      String(text || ""),
    );
}

export function modelLabel(id, models = []) {
  return models.find((m) => m.id === id)?.name || String(id || "").replace(/-/g, " ");
}

/** APIs return errors as strings, objects or lists; never show "[object Object]". */
export function errorText(detail) {
  if (typeof detail === "string") return detail;
  if (Array.isArray(detail)) return detail.map(errorText).join(", ");
  return detail?.message || detail?.msg || errorText(detail?.error || detail?.detail || JSON.stringify(detail) || "unknown error");
}
