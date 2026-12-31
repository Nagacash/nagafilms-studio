"use client";

/**
 * Shared empty state for the studios: a short headline, three numbered steps
 * and optional one-click example prompts. Keeps every studio's first screen
 * consistent and guides new users toward their first generation.
 */
import ShowcaseStrip from "./ShowcaseStrip.jsx";
import AccentTitle from "./AccentTitle.jsx";

export default function StudioEmptyState({ label, title, subtitle, steps = [], ideas = [], onPickIdea, showcase = [], showcaseLabel, showcaseHint, docked = false }) {
  return (
    <div className={`flex flex-col items-center justify-center min-h-full animate-fade-in-up px-4 py-8 ${docked ? "pb-80 lg:pb-8" : "pb-56"}`}>
      <span className="mb-6 rounded-xl border border-white/10 bg-white/5 px-3 py-1 text-[11px] font-medium text-white/50">
        {label}
      </span>
      <h1 className="text-4xl sm:text-5xl md:text-6xl font-semibold text-white tracking-[-0.035em] leading-[1.02] mb-4 text-center [text-wrap:balance]">
        <AccentTitle text={title} />
      </h1>
      <p className="text-white/68 text-sm md:text-base text-center max-w-md leading-relaxed [text-wrap:pretty]">
        {subtitle}
      </p>
      {steps.length > 0 && (
        <ol className="mt-10 grid w-full max-w-4xl grid-cols-1 gap-3 sm:grid-cols-3">
          {steps.map(([title, body], i) => (
            <li key={title} className="rounded-[1.75rem] bg-white/[0.04] p-1.5 ring-1 ring-white/10">
              <div className="h-full rounded-[calc(1.75rem-0.375rem)] bg-[var(--bg-panel)]/90 p-5 shadow-[inset_0_1px_0_rgba(255,255,255,0.06)]">
                <span className="font-mono text-xs tabular-nums text-[#bef264]">{String(i + 1).padStart(2, "0")}</span>
                <p className="mt-4 text-base font-semibold tracking-[-0.01em] text-white">{title}</p>
                <p className="mt-1 text-[13px] leading-relaxed text-white/68">{body}</p>
              </div>
            </li>
          ))}
        </ol>
      )}
      {ideas.length > 0 && (
        <div className="mt-8 flex max-w-2xl flex-wrap items-center justify-center gap-2">
          {ideas.map((idea) => (
            <button
              key={idea}
              type="button"
              onClick={() => onPickIdea?.(idea)}
              className="rounded-xl border border-white/10 bg-white/[0.03] px-4 py-2 text-[13px] text-white/60 transition-colors duration-300 hover:bg-white/[0.07] hover:text-white"
            >
              {idea}
            </button>
          ))}
        </div>
      )}
      <ShowcaseStrip items={showcase} onPick={onPickIdea} label={showcaseLabel} hint={showcaseHint} />
    </div>
  );
}
