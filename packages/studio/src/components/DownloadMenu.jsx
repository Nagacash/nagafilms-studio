"use client";

import { useEffect, useRef, useState } from "react";

export async function saveUrl(url, filename) {
  const response = await fetch(url);
  if (!response.ok) throw new Error(`Download failed (${response.status})`);
  const blob = await response.blob();
  const blobUrl = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = blobUrl;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(blobUrl);
}

const OPTIONS = {
  image: [
    { label: "1K", note: "Original size (1K)", factor: null },
    { label: "4K", note: "Upscaled", factor: 4 },
  ],
  video: [
    { label: "Original", note: "Clip as generated", factor: null },
    { label: "2×", note: "Upscaled", factor: 2 },
    { label: "4×", note: "Upscaled", factor: 4 },
  ],
};

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

/**
 * Download menu for a finished image. 1K saves the original. 2K and 4K upscale
 * on the server and save the result. Nothing is added to the history.
 */
export default function DownloadMenu({ url, filename, kind = "image", className = "", onClick }) {
  const [open, setOpen] = useState(false);
  const [busy, setBusy] = useState(null);
  const [error, setError] = useState(null);
  const rootRef = useRef(null);

  useEffect(() => {
    if (!open) return undefined;
    const close = (e) => {
      if (rootRef.current && !rootRef.current.contains(e.target)) setOpen(false);
    };
    document.addEventListener("mousedown", close);
    return () => document.removeEventListener("mousedown", close);
  }, [open]);

  async function choose(opt, e) {
    e.stopPropagation();
    setError(null);
    if (opt.factor == null) {
      setOpen(false);
      const ext = kind === "video" ? "mp4" : "jpg";
      await saveUrl(url, `${filename}.${ext}`).catch(() => window.open(url, "_blank"));
      return;
    }
    setBusy(opt.label);
    try {
      const res = await fetch("/api/upscale", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ kind, url, factor: opt.factor }),
      });
      let data = await res.json().catch(() => ({}));
      if (!res.ok && res.status !== 202) throw new Error(data.error || `Upscale failed (${res.status})`);
      // Videos can take minutes: poll the signed token until the file is ready.
      for (let i = 0; !data.url && i < 120; i++) {
        await sleep(3000);
        const poll = await fetch(`/api/upscale?token=${encodeURIComponent(data.token)}`, { credentials: "include" });
        data = await poll.json().catch(() => ({}));
        if (poll.status !== 202 && !poll.ok) throw new Error(data.error || `Upscale failed (${poll.status})`);
      }
      if (!data.url) throw new Error("Still processing after several minutes. Try this again shortly.");
      const ext = kind === "video" ? "mp4" : "jpg";
      await saveUrl(data.url, `${filename}-${opt.label.toLowerCase().replace("×", "x")}.${ext}`);
      setOpen(false);
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(null);
    }
  }

  return (
    <div ref={rootRef} className={`relative ${className}`} onClick={onClick}>
      <button
        type="button"
        title="Download"
        onClick={(e) => {
          e.stopPropagation();
          setOpen((v) => !v);
        }}
        className="p-2 bg-black/60 backdrop-blur-md rounded-xl text-white hover:bg-accent hover:text-black transition-all border border-white/10"
      >
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
          <path d="M21 15v4a2 2 0 01-2 2H5a2 2 0 01-2-2v-4M7 10l5 5 5-5M12 15V3" />
        </svg>
      </button>

      {open && (
        <div
          role="menu"
          onClick={(e) => e.stopPropagation()}
          className="absolute right-full top-0 mr-2 z-50 w-48 rounded-2xl border border-white/10 bg-[#141414] p-1.5 shadow-2xl"
        >
          {OPTIONS[kind].map((opt) => (
            <button
              key={opt.label}
              type="button"
              role="menuitem"
              disabled={busy != null}
              onClick={(e) => choose(opt, e)}
              className="flex w-full items-center justify-between gap-3 rounded-xl px-3 py-2 text-left hover:bg-white/[0.06] disabled:opacity-50"
            >
              <span>
                <span className="block text-[13px] font-semibold text-white">{opt.label}</span>
                <span className="block text-[11px] text-white/50">{opt.note}</span>
              </span>
              {busy === opt.label && <span className="text-[11px] text-white/60">Upscaling…</span>}
            </button>
          ))}
          {error && <p className="px-3 pt-1 pb-1 text-[11px] text-amber-400/90">{error}</p>}
        </div>
      )}
    </div>
  );
}
