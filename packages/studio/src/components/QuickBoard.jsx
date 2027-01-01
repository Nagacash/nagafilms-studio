"use client";

import { useEffect, useState } from "react";
import { generateImage, generateI2I, uploadFile } from "../muapi.js";
import { i2vModels } from "../models.js";
import { FILM_STILLS } from "../showcase.js";
import { saveUrl } from "./DownloadMenu.jsx";
import GalleryKeepBar from "./GalleryKeepBar.jsx";

const STORE = "hg_quickboard";
const VIDEO_STORE = "hg_video_studio_persistent";
const T2I = "nano-banana";
const EDIT = "nano-banana-edit"; // takes reference images, which keeps characters the same
const SHOTS = [
  "Establishing wide shot",
  "Medium shot",
  "Close-up",
  "Over-the-shoulder shot",
  "Low-angle shot",
  "Detail insert shot",
  "Reaction close-up",
  "Closing wide shot",
];

// What the camera does in each shot. Without this the edit model just copies frame 1.
const CAMERA = [
  "Camera far away: the whole place is visible and the main character is small in the frame",
  "Camera moves inside, two metres away: the main character from the waist up, busy with their hands",
  "Extreme close-up: the main character's face fills most of the frame, soft blurred background",
  "Camera behind another person's shoulder, looking at the main character who faces them",
  "Camera near the floor looking up at the main character from below",
  "Macro shot of hands and the key object only, no face visible",
  "Tight close-up of another person's face reacting with surprise and joy",
  "Camera far back and high up, looking down on the whole scene as the story ends",
];

const IDEAS = [
  ["Noodle bar", "A young chef opens a tiny noodle bar on a rainy night in Hamburg. Warm lantern light, friendly faces, cinematic film look."],
  ["Rooftop dance", "A dancer in a yellow dress practises on a city rooftop at golden hour while friends arrive one by one. Joyful, cinematic."],
  ["Skate summer", "Two friends race their skateboards down a sunny street to reach the harbour before sunset. Bright summer colour."],
];
const PREVIEW = FILM_STILLS.slice(0, 4);

async function price(model, ratio) {
  const res = await fetch("/api/estimate", {
    method: "POST",
    credentials: "include",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ model, params: { aspect_ratio: ratio } }),
  });
  if (!res.ok) return null;
  return (await res.json()).costCredits ?? null;
}

function load() {
  try {
    return JSON.parse(localStorage.getItem(STORE)) || {};
  } catch {
    return {};
  }
}

function store(data) {
  try {
    localStorage.setItem(STORE, JSON.stringify({ ...load(), ...data }));
  } catch {
    /* storage full or disabled: the board stays in memory */
  }
}

export default function QuickBoard({ apiKey, onOpen }) {
  const [story, setStory] = useState("");
  const [mode, setMode] = useState("auto");
  const [scenes, setScenes] = useState(["", "", "", ""]);
  const [count, setCount] = useState(4);
  const [ratio, setRatio] = useState("16:9");
  const [refs, setRefs] = useState([]);
  const [frames, setFrames] = useState([]); // { id, url, prompt }
  const [hero, setHero] = useState(""); // character picture every frame is built from
  const [busy, setBusy] = useState(null); // index of the frame being made, -1 = character picture
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState("");
  const [unit, setUnit] = useState(null);

  useEffect(() => {
    const s = load();
    if (s.story) setStory(s.story);
    if (s.mode) setMode(s.mode);
    if (s.scenes?.length) setScenes(s.scenes);
    if (s.count) setCount(s.count);
    if (s.ratio) setRatio(s.ratio);
    if (s.refs) setRefs(s.refs);
    if (s.frames) setFrames(s.frames);
    if (s.hero) setHero(s.hero);
  }, []);

  useEffect(() => {
    let live = true;
    price(EDIT, ratio).then((c) => live && setUnit(c)).catch(() => {});
    return () => {
      live = false;
    };
  }, [ratio]);

  const total = mode === "auto" ? count : scenes.length;
  const ready = mode === "auto" ? story.trim() : scenes.every((s) => s.trim());

  const sceneText = (i) => (mode === "auto" ? story.trim() : `${story.trim()} ${scenes[i].trim()}`.trim());

  function promptFor(i, hasReference) {
    if (!hasReference) return `${CAMERA[i]}. ${sceneText(i)} No text or lettering.`;
    return `Make a NEW shot from the same film, clearly different from the reference image in camera distance, angle and pose. ${CAMERA[i]}. Keep only the same people, outfits, place and lighting. Every face must be exactly the person in the reference: same face shape, age, skin, hair, beard colour and earrings. Light faces clearly, never in deep shadow. Story: ${sceneText(i)} No text or lettering.`;
  }

  // Without uploaded references, one clear character picture is made first and
  // every frame is built from it. A wide first frame has no face to copy.
  async function makeHero() {
    const res = await generateImage(apiKey, {
      model: T2I,
      prompt: `Character picture of the main character of this story, waist up, facing the camera, face sharp and clearly lit, standing in the story's setting. Story: ${sceneText(0)} No text or lettering.`,
      aspect_ratio: ratio,
    });
    if (!res?.url) throw new Error("No image came back");
    return res.url;
  }

  async function makeFrame(i, anchor) {
    const prompt = promptFor(i, anchor.length > 0);
    const res = anchor.length
      ? await generateI2I(apiKey, { model: EDIT, prompt, images_list: anchor, aspect_ratio: ratio })
      : await generateImage(apiKey, { model: T2I, prompt, aspect_ratio: ratio });
    if (!res?.url) throw new Error("No image came back");
    return { id: res.generationId || res.id || `${Date.now()}-${i}`, url: res.url, prompt, text: `${sceneText(i)} ${SHOTS[i]}.` };
  }

  async function run(from) {
    setError("");
    const next = frames.slice(0, from);
    let character = from === 0 ? "" : hero;
    setFrames(next);
    setHero(character);
    store({ story, mode, scenes, count, ratio, refs, frames: next, hero: character });
    if (!refs.length && !character) {
      setBusy(-1);
      try {
        character = await makeHero();
      } catch (e) {
        setError(`Character picture failed: ${e.message.slice(0, 120)}`);
        setBusy(null);
        return;
      }
      setHero(character);
      store({ hero: character });
    }
    const anchor = refs.length ? refs : [character];
    for (let i = from; i < total; i += 1) {
      setBusy(i);
      try {
        next[i] = await makeFrame(i, anchor);
      } catch (e) {
        setError(`Frame ${i + 1} failed: ${e.message.slice(0, 120)}`);
        break;
      }
      setFrames([...next]);
      store({ frames: next }); // saved as we go, so switching tabs keeps finished frames
    }
    setBusy(null);
  }

  async function redo(i) {
    setError("");
    setBusy(i);
    try {
      const next = [...frames];
      next[i] = await makeFrame(i, refs.length ? refs : hero ? [hero] : []);
      setFrames(next);
      store({ frames: next });
    } catch (e) {
      setError(`Frame ${i + 1} failed: ${e.message.slice(0, 120)}`);
    }
    setBusy(null);
  }

  async function addRefs(files) {
    setUploading(true);
    setError("");
    try {
      const urls = [];
      for (const file of [...files].slice(0, 4 - refs.length)) urls.push(await uploadFile(apiKey, file));
      const next = [...refs, ...urls];
      setRefs(next);
      store({ refs: next });
    } catch (e) {
      setError(`Upload failed: ${e.message.slice(0, 120)}`);
    }
    setUploading(false);
  }

  // The Video studio restores its settings from storage when it opens.
  function toVideo(frame) {
    const model = i2vModels[0];
    try {
      const saved = JSON.parse(localStorage.getItem(VIDEO_STORE)) || {};
      localStorage.setItem(
        VIDEO_STORE,
        JSON.stringify({
          localHistory: saved.localHistory,
          imageMode: true,
          selectedModel: model.id,
          selectedModelName: model.name,
          selectedModelEndpoint: model.endpoint,
          uploadedImageUrl: frame.url,
          uploadedImageUrls: [frame.url],
          prompt: frame.text || frame.prompt,
        }),
      );
    } catch {
      /* storage disabled: Video opens empty */
    }
    onOpen?.("video");
  }

  const chip = (on) =>
    `rounded-full px-3.5 py-1.5 text-[13px] font-medium transition ${on ? "bg-white text-black" : "text-white/74 hover:bg-white/5 hover:text-white"}`;
  const running = busy !== null;

  return (
    <div className="custom-scrollbar h-full w-full overflow-y-auto px-4 pb-24">
      <div className="mx-auto max-w-5xl">
        <h1 className="pt-6 text-center text-3xl font-black tracking-tight md:text-5xl">
          Turn a story into <span className="bg-gradient-to-r from-[#bef264] to-[#5eead4] bg-clip-text text-transparent">frames</span>
        </h1>
        <p className="mt-2 text-center text-[14px] text-white/68">Plan your shots first, then turn any frame into video.</p>

        <div className="mx-auto mt-6 max-w-3xl space-y-3 rounded-3xl border border-white/10 bg-gradient-to-b from-white/[0.07] to-white/[0.02] p-4 shadow-[0_30px_80px_-30px_rgba(190,242,100,0.25)] backdrop-blur-xl focus-within:border-[#bef264]/40">
          <div className="inline-flex gap-1 rounded-full bg-black/40 p-1">
            {["auto", "manual"].map((m) => (
              <button key={m} type="button" aria-pressed={mode === m} onClick={() => setMode(m)} className={chip(mode === m)}>
                {m === "auto" ? "Auto" : "Scene by scene"}
              </button>
            ))}
          </div>
          <textarea
            value={story}
            onChange={(e) => setStory(e.target.value)}
            rows={mode === "auto" ? 3 : 2}
            aria-label="Story"
            placeholder={mode === "auto" ? "A young chef opens a tiny noodle bar on a rainy night…" : "Who is in it and where (used in every scene)…"}
            className="w-full resize-none rounded-lg bg-transparent p-2 text-[15px] text-white outline-none placeholder:text-white/60"
          />
          {mode === "manual" && (
            <div className="space-y-2">
              {scenes.map((scene, i) => (
                <div key={i} className="flex items-center gap-2">
                  <span className="w-6 text-center text-[13px] text-white/68">{i + 1}</span>
                  <input
                    value={scene}
                    onChange={(e) => setScenes(scenes.map((s, j) => (j === i ? e.target.value : s)))}
                    placeholder={`What happens in scene ${i + 1}?`}
                    aria-label={`Scene ${i + 1}`}
                    className="flex-1 rounded-lg border border-white/10 bg-transparent px-3 py-2 text-[14px] outline-none focus:border-[#bef264]/50"
                  />
                  {scenes.length > 2 && (
                    <button type="button" onClick={() => setScenes(scenes.filter((_, j) => j !== i))} aria-label={`Remove scene ${i + 1}`} className="px-2 text-white/62 hover:text-white">
                      ×
                    </button>
                  )}
                </div>
              ))}
              {scenes.length < SHOTS.length && (
                <button type="button" onClick={() => setScenes([...scenes, ""])} className="text-[13px] text-[#bef264]/80 hover:text-[#bef264]">
                  + Add scene
                </button>
              )}
            </div>
          )}

          <div className="flex flex-wrap items-center gap-2">
            {refs.map((url) => (
              <button key={url} type="button" title="Remove reference" onClick={() => { const next = refs.filter((r) => r !== url); setRefs(next); store({ refs: next }); }}>
                <img src={url} alt="Reference" className="h-10 w-10 rounded-md object-cover ring-1 ring-white/15" />
              </button>
            ))}
            {refs.length < 4 && (
              <label className="cursor-pointer rounded-lg border border-dashed border-white/20 px-3 py-2 text-[12px] text-white/74 hover:text-white">
                {uploading ? "Uploading…" : "+ Reference image (optional)"}
                <input type="file" accept="image/*" multiple hidden disabled={uploading} onChange={(e) => { addRefs(e.target.files); e.target.value = ""; }} />
              </label>
            )}
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-1">
              {mode === "auto" && [4, 6, 8].map((n) => (
                <button key={n} type="button" aria-pressed={count === n} onClick={() => setCount(n)} className={chip(count === n)}>
                  {n} frames
                </button>
              ))}
              <select value={ratio} onChange={(e) => setRatio(e.target.value)} aria-label="Frame shape" className="rounded-lg border border-white/10 bg-[#111] px-2 py-1.5 text-[13px]">
                <option value="16:9">16:9 wide</option>
                <option value="21:9">21:9 cinema</option>
                <option value="9:16">9:16 tall</option>
                <option value="1:1">1:1 square</option>
              </select>
            </div>
            <button type="button" disabled={!ready || running || uploading} onClick={() => run(0)} className="rounded-full bg-[#bef264] px-6 py-2.5 text-[14px] font-bold text-black shadow-[0_0_30px_-6px_rgba(190,242,100,0.6)] transition hover:brightness-110 active:scale-[0.98] disabled:opacity-40 disabled:shadow-none">
              {running ? (busy < 0 ? "Making the character picture…" : `Making frame ${busy + 1} of ${total}…`) : `${frames.length ? "Make a new board" : "Make storyboard"}${unit ? ` · ${unit * (total + (refs.length ? 0 : 1))} cr` : ""}`}
            </button>
          </div>
        </div>
        {!story && mode === "auto" && !frames.length && (
          <div className="mt-3 flex flex-wrap justify-center gap-2">
            {IDEAS.map(([name, text]) => (
              <button key={name} type="button" onClick={() => setStory(text)} className="rounded-full border border-white/10 px-3.5 py-1.5 text-[12px] text-white/74 transition hover:border-[#bef264]/50 hover:text-white">
                {name}
              </button>
            ))}
          </div>
        )}
        <ol className="mt-6 grid gap-3 sm:grid-cols-3" aria-label="How it works">
          {[
            ["Tell your story", "Type it, or write each scene yourself. Add a picture of your character if you have one."],
            ["Get your frames", "Without your own picture, a character picture is made first. Every frame is built from it."],
            ["Turn a frame into video", "Redo any frame you don't like, download it, or press Make video."],
          ].map(([title, text], i) => (
            <li key={title} className="rounded-2xl border border-white/10 bg-white/[0.03] p-4">
              <span className="font-mono text-xs text-[#bef264]">{`0${i + 1}`}</span>
              <p className="mt-2 text-[14px] font-semibold text-white">{title}</p>
              <p className="mt-1 text-[13px] leading-relaxed text-white/70">{text}</p>
            </li>
          ))}
        </ol>
        {!frames.length && !running && (
          <section className="mt-10" aria-label="Example layout">
            <p className="text-center text-[11px] font-semibold uppercase tracking-[0.2em] text-white/60">Example layout · your frames appear here</p>
            <ol className="mt-3 grid grid-cols-2 gap-3 lg:grid-cols-4">
              {PREVIEW.map((still, i) => (
                <li key={still.id} className="relative aspect-video overflow-hidden rounded-2xl ring-1 ring-white/10">
                  <img src={still.src} alt="" loading="lazy" className="h-full w-full object-cover opacity-80" />
                  <span className="absolute left-2 top-2 rounded-full bg-black/70 px-2 py-0.5 text-[11px] font-bold">{i + 1}</span>
                  <span className="absolute bottom-2 left-2 text-[11px] font-medium text-white/80">{SHOTS[i]}</span>
                </li>
              ))}
            </ol>
          </section>
        )}
        {running && <p className="mt-2 text-center text-[12px] text-white/68">Keep this tab open while the frames are made.</p>}
        {error && <p role="alert" className="mt-3 text-center text-[13px] text-amber-400/90">{error}</p>}

        {hero && !refs.length && (
          <figure className="mt-6 flex items-center gap-3">
            <img src={hero} alt="Character picture used for every frame" className="h-16 w-24 rounded-xl object-cover ring-1 ring-white/10" />
            <figcaption className="text-[12px] text-white/70">Your character. Every frame is built from this picture.</figcaption>
          </figure>
        )}
        <GalleryKeepBar entries={frames} kind="image" />
        {(frames.length > 0 || running) && (
          <ol className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {Array.from({ length: Math.max(total, frames.length) }, (_, i) => {
              const frame = frames[i];
              return (
                <li key={i} className="group overflow-hidden rounded-2xl border border-white/10 bg-white/[0.02] transition hover:-translate-y-0.5 hover:border-[#bef264]/40">
                  <div className="relative bg-black/40" style={{ aspectRatio: ratio.replace(":", " / ") }}>
                    <span className="absolute left-2 top-2 rounded-full bg-black/70 px-2 py-0.5 text-[11px] font-bold">{i + 1}</span>
                    {frame ? (
                      <img src={frame.url} alt={`Frame ${i + 1}`} className="h-full w-full object-cover" />
                    ) : (
                      <div className={`flex h-full items-center justify-center text-[12px] text-white/62 ${busy === i ? "animate-pulse bg-white/5" : ""}`}>{busy === i ? "Making…" : "Waiting"}</div>
                    )}
                  </div>
                  {frame && (
                    <div className="flex items-center justify-between gap-2 p-2 text-[12px]">
                      <button type="button" onClick={() => saveUrl(frame.url, `naga-frame-${i + 1}.jpg`).catch(() => window.open(frame.url, "_blank"))} className="text-white/60 hover:text-white">
                        Download
                      </button>
                      <button type="button" disabled={running} onClick={() => redo(i)} className="text-white/60 hover:text-white disabled:opacity-40">
                        Redo{unit ? ` · ${unit} cr` : ""}
                      </button>
                      <button type="button" onClick={() => toVideo(frame)} className="font-semibold text-[#bef264]/80 hover:text-[#bef264]">
                        Make video →
                      </button>
                    </div>
                  )}
                </li>
              );
            })}
          </ol>
        )}
        {!running && frames.length > 0 && frames.length < total && (
          <div className="mt-4 text-center">
            <button type="button" onClick={() => run(frames.length)} className="rounded-lg border border-white/15 px-4 py-2 text-[13px] font-semibold hover:border-[#bef264]/60">
              Make the remaining frames{unit ? ` · ${unit * (total - frames.length + (refs.length || hero ? 0 : 1))} cr` : ""}
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
