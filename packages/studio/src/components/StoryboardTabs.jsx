"use client";

import { useState } from "react";
import QuickBoard from "./QuickBoard.jsx";
import StoryboardStudio from "./StoryboardStudio.jsx";

/** Quick board first; the multi-episode workflow sits in the second tab. */
export default function StoryboardTabs({ apiKey, onOpen }) {
  const [tab, setTab] = useState("quick");
  return (
    <div className="flex h-full w-full flex-col">
      <div className="flex justify-center gap-1 py-2" role="tablist">
        {[["quick", "Quick board"], ["series", "Series"]].map(([id, label]) => (
          <button
            key={id}
            type="button"
            role="tab"
            aria-selected={tab === id}
            onClick={() => setTab(id)}
            className={`rounded-full px-4 py-1.5 text-[13px] font-semibold ${tab === id ? "bg-[#bef264] text-black" : "text-white/74 hover:text-white"}`}
          >
            {label}
          </button>
        ))}
      </div>
      <div className="min-h-0 flex-1">
        {tab === "quick" ? <QuickBoard apiKey={apiKey} onOpen={onOpen} /> : <StoryboardStudio apiKey={apiKey} />}
      </div>
    </div>
  );
}
