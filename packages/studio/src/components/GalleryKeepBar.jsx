"use client";

import { useEffect, useState } from "react";
import { saveUrl } from "./DownloadMenu.jsx";

/**
 * Line above a gallery: says the files live on this device only, and saves them
 * all (or the ticked ones) in one click. Nothing is stored on our servers.
 */
export default function GalleryKeepBar({ entries, selectedIds, kind = "image" }) {
  const [busy, setBusy] = useState(null); // "3/12" while saving
  const [failed, setFailed] = useState(0);
  const files = entries.filter((e) => e?.url);
  const picked = files.filter((e) => selectedIds?.has(e.id));
  const list = picked.length ? picked : files;

  // Ask the browser not to clear our gallery when disk space runs low.
  const hasFiles = files.length > 0;
  useEffect(() => {
    if (hasFiles) navigator.storage?.persist?.().catch(() => {});
  }, [hasFiles]);

  if (!hasFiles) return null;

  async function downloadAll() {
    setFailed(0);
    let errors = 0;
    for (const [i, entry] of list.entries()) {
      setBusy(`${i + 1}/${list.length}`);
      const ext = kind === "video" ? "mp4" : "jpg";
      await saveUrl(entry.url, `naga-${kind}-${entry.id || i + 1}.${ext}`).catch(() => {
        errors += 1;
      });
    }
    setFailed(errors);
    setBusy(null);
  }

  return (
    <div className="flex flex-wrap items-center justify-between gap-3 w-full pt-4 text-[12px] text-white/68">
      <span>
        Saved on this device only. Download to keep your work.
        {failed > 0 && (
          <span className="ml-2 text-amber-400/90">
            {failed} file{failed === 1 ? "" : "s"} could not be downloaded. The link may have expired.
          </span>
        )}
      </span>
      <button
        type="button"
        onClick={downloadAll}
        disabled={busy !== null}
        className="rounded-md border border-white/15 px-3 py-1.5 font-semibold text-white/80 hover:border-accent/60 hover:text-white disabled:opacity-60"
      >
        {busy ? `Downloading ${busy}` : picked.length ? `Download selected (${list.length})` : `Download all (${list.length})`}
      </button>
    </div>
  );
}
