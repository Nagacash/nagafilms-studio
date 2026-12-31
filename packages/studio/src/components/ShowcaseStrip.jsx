"use client";

/** "Made with Naga" examples. Click a tile to load its prompt. */
export default function ShowcaseStrip({ items = [], onPick, label = "Made with Naga", hint = "Tap one to use its prompt" }) {
  if (!items.length) return null;
  return (
    <section className="mt-12 w-full max-w-5xl" aria-label={label}>
      <div className="mb-3 flex items-center justify-between border-b border-white/[0.07] pb-2 font-mono text-[11px] text-white/45">
        <span className="text-white/80">{label}</span>
        <span>{hint}</span>
      </div>
      <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
        {items.map((item) => (
          <button
            key={item.id}
            type="button"
            onClick={() => onPick?.(item.prompt)}
            className="group relative aspect-video overflow-hidden rounded-2xl bg-[var(--bg-card)] ring-1 ring-white/10 transition duration-500 ease-[cubic-bezier(0.32,0.72,0,1)] hover:ring-[#bef264]/40 active:scale-[0.98]"
          >
            {item.type === "video" ? (
              <video
                src={item.src}
                poster={item.poster}
                autoPlay
                muted
                loop
                playsInline
                preload="metadata"
                className="h-full w-full object-cover transition-transform duration-700 ease-[cubic-bezier(0.32,0.72,0,1)] group-hover:scale-[1.04]"
              />
            ) : (
              <img
                src={item.src}
                alt={item.caption}
                loading="lazy"
                className="h-full w-full object-cover transition-transform duration-700 ease-[cubic-bezier(0.32,0.72,0,1)] group-hover:scale-[1.04]"
              />
            )}
            <span className="pointer-events-none absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/80 to-transparent px-3 pb-2 pt-8 text-left text-[12px] font-medium text-white/90">
              {item.caption}
            </span>
          </button>
        ))}
      </div>
    </section>
  );
}
