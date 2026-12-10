"use client";

import { useState } from "react";
import { useLiveModels, creditLabel } from "../useLiveModels.js";
import { filterSupportedModels } from "../videoModelSelection.js";
import { t2iModels, i2iModels, t2vModels, i2vModels, v2vModels } from "../models.js";

function CheckSvg() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3">
      <path d="M20 6L9 17l-5-5" />
    </svg>
  );
}

const NEW_MODEL_RE = /^(nano-banana-3|happywan)/;

const STATIC_META = new Map(
  [...t2iModels, ...i2iModels, ...t2vModels, ...i2vModels, ...v2vModels].map((m) => [m.id, m]),
);

function specChips(model) {
  const meta = STATIC_META.get(model.id);
  const chips = [];
  const res = meta?.inputs?.resolution?.enum;
  if (res?.length) chips.push(res.length > 1 ? `${res[0]}–${res[res.length - 1]}` : String(res[0]));
  const dur = meta?.inputs?.duration?.enum;
  if (dur?.length) chips.push(dur.length > 1 ? `${dur[0]}s–${dur[dur.length - 1]}s` : `${dur[0]}s`);
  return chips;
}

function ModelRow({ model, selected, onSelect, onClose, accent = "primary" }) {
  const credits = creditLabel(model);
  const chips = specChips(model);
  const isSelected = selected === model.id;
  const isNew = NEW_MODEL_RE.test(model.id);
  const tileClass =
    accent === "orange" ? "bg-orange-500/10 text-orange-300" : "bg-white/[0.06] text-white/80";

  return (
    <div
      onClick={(e) => {
        e.stopPropagation();
        onSelect(model);
        onClose();
      }}
      className={`flex items-center justify-between gap-3 rounded-2xl p-2.5 cursor-pointer transition-colors duration-300 hover:bg-white/[0.06] ${
        isSelected ? "bg-white/[0.07] ring-1 ring-white/10" : ""
      }`}
    >
      <div className="flex items-center gap-3 min-w-0">
        <div
          className={`h-11 w-11 shrink-0 rounded-xl ${tileClass} flex items-center justify-center text-sm font-semibold uppercase shadow-[inset_0_1px_0_rgba(255,255,255,0.08)]`}
        >
          {model.name.charAt(0)}
        </div>
        <div className="flex min-w-0 flex-col gap-1">
          <span className="flex items-center gap-2 min-w-0">
            <span className="truncate text-[13px] font-semibold tracking-[-0.01em] text-white">{model.name}</span>
            {isNew && (
              <span className="shrink-0 rounded-md bg-[#bef264] px-1.5 py-px text-[10px] font-bold uppercase leading-4 text-black">
                New
              </span>
            )}
          </span>
          <span className="flex flex-wrap items-center gap-1">
            {chips.map((c) => (
              <span key={c} className="rounded-md bg-white/[0.06] px-1.5 py-0.5 text-[11px] tabular-nums text-white/55">
                {c}
              </span>
            ))}
            {credits && (
              <span className="rounded-md bg-[#bef264]/10 px-1.5 py-0.5 text-[11px] font-medium tabular-nums text-[#bef264]/90">
                {credits}
              </span>
            )}
          </span>
        </div>
      </div>
      {isSelected && (
        <span className="shrink-0 text-[#bef264]">
          <CheckSvg />
        </span>
      )}
    </div>
  );
}

function ModelSection({ title, models, search, selectedModel, onSelect, onClose, accent }) {
  const lf = search.toLowerCase();
  const filtered = models.filter(
    (m) => m.name.toLowerCase().includes(lf) || m.id.toLowerCase().includes(lf),
  );

  if (!filtered.length) return null;

  return (
    <>
      {title && (
        <div className="px-2 pb-1 pt-3 text-[11px] font-medium text-white/40 shrink-0">
          {title}
        </div>
      )}
      {filtered.map((m) => (
        <ModelRow
          key={m.id}
          model={m}
          selected={selectedModel}
          onSelect={onSelect}
          onClose={onClose}
          accent={accent}
        />
      ))}
    </>
  );
}

/**
 * Live MuAPI model picker with Naga credit estimates.
 */
export default function LiveModelDropdown({
  category,
  secondaryCategory = null,
  secondaryLabel = null,
  selectedModel,
  onSelect,
  onClose,
  fallbackModels = [],
  secondaryFallback = [],
  listTitle = "Available models",
  supportedOnly = true,
}) {
  const [search, setSearch] = useState("");
  const { models, loading, error, source } = useLiveModels(category);
  const secondary = useLiveModels(secondaryCategory || '', {
    enabled: Boolean(secondaryCategory),
  });

  const pickList = (live, fallback) => {
    const base = live.length ? live : fallback;
    return supportedOnly ? filterSupportedModels(base, fallback) : base;
  };

  const primaryModels = pickList(models, fallbackModels);
  const secondaryModels = pickList(secondary.models, secondaryFallback);
  const totalCount = primaryModels.length + secondaryModels.length;

  return (
    <div className="flex flex-col gap-2 h-full max-h-[min(60vh,calc(100vh-27rem))]">
      <div className="shrink-0">
        <div className="flex items-center gap-3 bg-white/[0.05] rounded-xl px-4 py-2.5 ring-1 ring-white/10 focus-within:ring-white/25 transition-shadow">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" className="text-muted">
            <circle cx="11" cy="11" r="8" />
            <path d="M21 21l-4.35-4.35" />
          </svg>
          <input
            type="text"
            placeholder="Search models"
            value={search}
            onClick={(e) => e.stopPropagation()}
            onChange={(e) => setSearch(e.target.value)}
            className="bg-transparent border-none text-xs text-white focus:ring-0 w-full p-0 focus:outline-none"
          />
        </div>
      </div>

      <div className="flex items-center justify-between text-xs font-medium text-secondary py-1 shrink-0 px-1">
        <span>{listTitle}</span>
        <span className="text-white/25">
          {loading ? "syncing…" : `${totalCount} live`}
          {source === "static" && " (offline)"}
        </span>
      </div>

      {error && (
        <p className="text-[10px] text-amber-400/80 px-1 shrink-0">
          Could not refresh catalog — using fallback list.
        </p>
      )}

      <div className="flex flex-col gap-0.5 overflow-y-auto custom-scrollbar pr-1 pb-2">
        <ModelSection
          models={primaryModels}
          search={search}
          selectedModel={selectedModel}
          onSelect={onSelect}
          onClose={onClose}
        />
        {secondaryCategory && (
          <ModelSection
            title={secondaryLabel || "More models"}
            models={secondaryModels}
            search={search}
            selectedModel={selectedModel}
            onSelect={onSelect}
            onClose={onClose}
            accent="orange"
          />
        )}
      </div>
    </div>
  );
}
