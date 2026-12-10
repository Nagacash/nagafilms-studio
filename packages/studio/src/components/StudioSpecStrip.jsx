"use client";

/**
 * Hairline spec readout shown at the top of the docked control panel (large
 * screens only): the current model and settings at a glance, set in mono.
 */
export default function StudioSpecStrip({ label, items = [] }) {
  const shown = items.filter(Boolean);
  return (
    <div className="hidden lg:flex items-center justify-between gap-3 border-b border-white/[0.07] px-1 pb-3 font-mono text-[11px] text-white/45">
      <span className="text-white/80">{label}</span>
      <span className="flex min-w-0 items-center gap-2 truncate">
        {shown.map((item, i) => (
          <span key={`${item}-${i}`} className="flex items-center gap-2">
            {i > 0 && <span className="text-white/20" aria-hidden>/</span>}
            <span className="truncate">{item}</span>
          </span>
        ))}
      </span>
    </div>
  );
}
