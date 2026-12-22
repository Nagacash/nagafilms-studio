/** Stable key for a gallery history entry */
export function historyEntryKey(entry, idx) {
  if (entry?.id != null) return String(entry.id);
  if (entry?.url) return entry.url;
  if (entry?.timestamp != null) return String(entry.timestamp);
  return `idx-${idx}`;
}

/** Return a new list with one entry removed */
export function removeHistoryEntry(list, entry, idx) {
  const key = historyEntryKey(entry, idx);
  return list.filter((e, i) => historyEntryKey(e, i) !== key);
}

/** Best-effort DB cleanup when a generation row id is stored on the entry */
export async function deleteGenerationRecord(generationId) {
  if (!generationId) return;
  try {
    await fetch(`/api/generations/${generationId}`, {
      method: "DELETE",
      credentials: "include",
    });
  } catch {
    /* local gallery removal still succeeds */
  }
}

const CHARACTERS_KEY = "hg_studio_characters";

/** Saved characters: { id, name, identity, canonUrl }. Browser-local, like the gallery. */
export function loadCharacters() {
  try {
    const list = JSON.parse(localStorage.getItem(CHARACTERS_KEY));
    return Array.isArray(list) ? list : [];
  } catch {
    return [];
  }
}

export function saveCharacters(list) {
  try {
    localStorage.setItem(CHARACTERS_KEY, JSON.stringify(list));
  } catch {
    /* storage full or disabled: characters stay in memory for this session */
  }
}
