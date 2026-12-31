'use client';

import { useEffect, useState } from 'react';
import { generateVideo, resumeGeneration } from 'studio';
import { buildShots, FIELDS, MAX_FIELD, MAX_SHOTS, SHOT_MODEL, SHOT_PARAMS, shotKeys } from '@/lib/style-studio/card';

// Frames are taken in the browser, so the clip itself is never uploaded.
const FRAME_COUNT = 8;
const FRAME_SIDE = 384;

async function sampleFrames(file) {
  const url = URL.createObjectURL(file);
  const video = document.createElement('video');
  video.muted = true;
  video.playsInline = true;
  video.preload = 'auto';
  // Rejects instead of hanging on a clip this browser cannot decode.
  const next = (event) =>
    new Promise((resolve, reject) => {
      const stop = () => reject(new Error(`${file.name}: this browser cannot read the clip`));
      const timer = setTimeout(stop, 15000);
      video.addEventListener(event, () => (clearTimeout(timer), resolve()), { once: true });
      video.addEventListener('error', () => (clearTimeout(timer), stop()), { once: true });
    });
  try {
    const loaded = next('loadeddata');
    video.src = url;
    await loaded;
    const { duration, videoWidth, videoHeight } = video;
    if (!videoWidth || !Number.isFinite(duration)) throw new Error(`${file.name}: this browser cannot read the clip`);
    const scale = Math.min(1, FRAME_SIDE / Math.max(videoWidth, videoHeight));
    const canvas = document.createElement('canvas');
    canvas.width = Math.round(videoWidth * scale);
    canvas.height = Math.round(videoHeight * scale);
    const frames = [];
    for (let i = 0; i < FRAME_COUNT; i++) {
      const seeked = next('seeked');
      video.currentTime = (duration * (i + 0.5)) / FRAME_COUNT;
      await seeked;
      canvas.getContext('2d').drawImage(video, 0, 0, canvas.width, canvas.height);
      frames.push(canvas.toDataURL('image/jpeg', 0.7));
    }
    return { frames, duration };
  } finally {
    URL.revokeObjectURL(url);
  }
}

const NONE = {}; // nothing loaded yet, do not overwrite what is stored
const box = 'rounded-xl border border-white/10 bg-[#0a0a0a] p-4';
const input = 'w-full rounded-md border border-white/10 bg-black px-3 py-2 text-sm';
const button =
  'rounded-full bg-[#bef264] px-4 py-2 text-sm font-semibold text-black disabled:opacity-40';

async function api(url, method = 'GET', body, ownKey) {
  const res = await fetch(url, {
    method,
    headers: { 'Content-Type': 'application/json', ...(ownKey && { 'x-ai-key': ownKey }) },
    body: body ? JSON.stringify(body) : undefined,
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.error || `Request failed (${res.status})`);
  return data;
}

export default function StyleStudio({ editorEnabled }) {
  const [files, setFiles] = useState([]);
  const [analyzed, setAnalyzed] = useState([]); // one card per clip, so a retry skips finished clips
  const [cards, setCards] = useState([]);
  const [card, setCard] = useState(null);
  const [name, setName] = useState('');
  const [script, setScript] = useState('');
  const [aspect, setAspect] = useState('9:16');
  const [price, setPrice] = useState(null);
  const [done, setDone] = useState(NONE); // shot key -> { requestId, url }, no url while rendering
  const [busy, setBusy] = useState('');
  const [error, setError] = useState('');
  const [ownKey, setOwnKey] = useState('');

  // Kept for this tab only, so it is gone when the tab closes.
  useEffect(() => {
    try {
      setOwnKey(sessionStorage.getItem('style-studio-ai-key') || '');
    } catch {
      // blocked storage: the key stays in memory
    }
  }, []);

  function changeKey(value) {
    setOwnKey(value);
    try {
      if (value) sessionStorage.setItem('style-studio-ai-key', value);
      else sessionStorage.removeItem('style-studio-ai-key');
    } catch {
      // blocked storage
    }
  }

  // Submitted shots are paid for, so they survive a reload of this browser.
  useEffect(() => {
    try {
      setDone(JSON.parse(localStorage.getItem('style-studio-done')) || NONE);
    } catch {
      // unreadable or blocked storage: start empty
    }
  }, []);

  useEffect(() => {
    if (done === NONE) return;
    try {
      localStorage.setItem('style-studio-done', JSON.stringify(done));
    } catch {
      // storage full or blocked
    }
  }, [done]);

  useEffect(() => {
    api('/api/style-studio/cards')
      .then((d) => setCards(d.cards))
      .catch((e) => setError(e.message));
  }, []);

  useEffect(() => {
    let stale = false;
    setPrice(null);
    api(`/api/style-studio/quote?aspect_ratio=${aspect}`)
      .then((d) => !stale && setPrice(d.creditsPerShot))
      .catch((e) => !stale && setError(e.message));
    return () => {
      stale = true;
    };
  }, [aspect]);

  const rules = card?.card;
  const { shots, truncated } = rules ? buildShots(script, rules) : { shots: [], truncated: false };
  const keys = shotKeys(shots, aspect);
  const missing = shots.map((s, i) => ({ ...s, key: keys[i] })).filter((s) => !done[s.key]?.url);
  const hookDone = shots.length > 0 && Boolean(done[keys[0]]?.url);
  const ready = shots.length > 0 && missing.length === 0;

  async function run(label, fn) {
    setError('');
    setBusy(label);
    try {
      await fn();
    } catch (e) {
      setError(e.message);
    } finally {
      setBusy('');
    }
  }

  function pickFiles(list) {
    const picked = [...list];
    setFiles([]);
    setAnalyzed([]);
    setError('');
    if (picked.length < 3 || picked.length > 5) return setError('Choose 3 to 5 clips.');
    const bad = picked.find((f) => !/\.(mp4|mpeg|mov|webm)$/i.test(f.name));
    if (bad) return setError(`${bad.name}: use mp4, mpeg, mov or webm.`);
    setFiles(picked);
  }

  const analyze = () =>
    run('Analysing', async () => {
      const results = [...analyzed];
      for (let i = results.length; i < files.length; i++) {
        setBusy(`Analysing clip ${i + 1} of ${files.length}`);
        const sample = await sampleFrames(files[i]);
        results.push((await api('/api/style-studio/analyze', 'POST', sample, ownKey.trim())).card);
        setAnalyzed([...results]);
      }
      const saved = await api('/api/style-studio/cards', 'POST', {
        name: name.trim() || `Style ${new Date().toISOString().slice(0, 10)}`,
        clips: results,
      });
      setCards((c) => [saved, ...c]);
      setCard(saved);
    });

  const saveCard = () =>
    run('Saving', async () => {
      const saved = await api(`/api/style-studio/cards/${card.id}`, 'PATCH', { card: rules });
      setCards((c) => c.map((x) => (x.id === saved.id ? saved : x)));
      setCard(saved);
    });

  // One shot at a time, so a failure stops before more credits are spent.
  const generate = (list) =>
    run('Generating', async () => {
      for (let i = 0; i < list.length; i++) {
        setBusy(`Generating shot ${i + 1} of ${list.length} (this takes a few minutes)`);
        const { key } = list[i];
        let requestId = done[key]?.requestId ?? null;
        try {
          // A stored id without a video was paid for already: wait for it instead of submitting again.
          const result = requestId
            ? await resumeGeneration('session', requestId)
            : await generateVideo('session', {
                model: SHOT_MODEL,
                prompt: list[i].prompt,
                aspect_ratio: aspect,
                ...SHOT_PARAMS,
                onRequestId: (id) => {
                  requestId = id;
                  setDone((d) => ({ ...d, [key]: { requestId: id } }));
                },
              });
          setDone((d) => ({ ...d, [key]: { requestId, url: result.url } }));
        } catch (e) {
          // A failed job is refunded, so forget it and let the next click submit a new one.
          if (e.terminal) setDone(({ [key]: _failed, ...rest }) => rest);
          throw e;
        }
      }
    });

  const openInEditor = () =>
    run('Opening the editor', async () => {
      const { project } = await api('/api/editor/projects', 'POST', {
        name: card.name,
        generationIds: keys.map((k) => done[k].requestId),
      });
      window.location.href = `/editor/${project.id}`;
    });

  return (
    <div className="space-y-4">
      {error && <p role="alert" className="text-sm text-red-400">{error}</p>}
      {busy && <p role="status" className="text-sm text-[#bef264]">{busy}…</p>}

      <section className={box}>
        <h2 className="mb-2 font-semibold">1. Reference clips</h2>
        <p className="mb-3 text-xs text-white/45">
          3 to 5 clips. They stay on your device: only 8 still frames from each are sent to a third-party AI model,
          which may keep or train on them. Only use clips you may share. Free, unless you add your own key below.
        </p>
        <input
          type="file"
          multiple
          accept="video/mp4,video/mpeg,video/quicktime,video/webm"
          disabled={Boolean(busy)}
          onChange={(e) => pickFiles(e.target.files)}
          className="mb-3 block text-sm"
        />
        <input
          className={`${input} mb-3`}
          aria-label="Style name"
          placeholder="Name this style"
          maxLength={80}
          value={name}
          onChange={(e) => setName(e.target.value)}
        />
        <details className="mb-3 text-xs text-white/45">
          <summary className="cursor-pointer">Free models busy? Use your own OpenRouter or OpenAI key (optional)</summary>
          <input
            type="password"
            autoComplete="off"
            className={`${input} mt-2`}
            aria-label="Your OpenRouter or OpenAI key"
            placeholder="sk-or-... (OpenRouter) or sk-... (OpenAI)"
            value={ownKey}
            onChange={(e) => changeKey(e.target.value)}
          />
          <p className="mt-2">
            Analysis then uses a small paid model (Mistral through OpenRouter, or GPT through OpenAI), billed to your
            account. Your key is sent with the request, not saved on our server, and forgotten when you close this tab.
            Give it a spending limit.
          </p>
        </details>
        <button className={button} disabled={Boolean(busy) || files.length === 0} onClick={analyze}>
          Make style card
        </button>
      </section>

      <section className={box}>
        <h2 className="mb-2 font-semibold">2. Style card</h2>
        <select
          aria-label="Saved style cards"
          className={`${input} mb-3`}
          value={card?.id || ''}
          disabled={Boolean(busy)}
          onChange={(e) => setCard(cards.find((c) => c.id === e.target.value) || null)}
        >
          <option value="">Choose a saved style</option>
          {cards.map((c) => (
            <option key={c.id} value={c.id}>{c.name}</option>
          ))}
        </select>
        {rules && (
          <>
            {FIELDS.map((f) => (
              <label key={f} className="mb-2 block text-xs capitalize text-white/45">
                {f}
                {(f === 'captions' || f === 'transitions') && ' (saved, not rendered yet)'}
                <textarea
                  className={`${input} mt-1 text-white`}
                  rows={2}
                  maxLength={MAX_FIELD}
                  value={rules[f] || ''}
                  disabled={Boolean(busy)}
                  onChange={(e) => setCard({ ...card, card: { ...rules, [f]: e.target.value } })}
                />
              </label>
            ))}
            <button className={button} disabled={Boolean(busy)} onClick={saveCard}>Save changes</button>
          </>
        )}
      </section>

      {rules && (
        <section className={box}>
          <h2 className="mb-2 font-semibold">3. Script</h2>
          <textarea
            aria-label="Script"
            className={`${input} mb-2`}
            rows={5}
            placeholder="One sentence becomes one shot."
            value={script}
            disabled={Boolean(busy)}
            onChange={(e) => setScript(e.target.value)}
          />
          <select
            aria-label="Aspect ratio"
            className={`${input} mb-3`}
            value={aspect}
            disabled={Boolean(busy)}
            onChange={(e) => setAspect(e.target.value)}
          >
            <option value="9:16">9:16 vertical</option>
            <option value="16:9">16:9 wide</option>
          </select>
          {truncated && (
            <p className="mb-2 text-sm text-amber-300">
              Only the first {MAX_SHOTS} sentences are used. The rest is cut.
            </p>
          )}
          {shots.length > 0 && price != null && (
            <p className="mb-3 text-sm text-white/70">
              {missing.length} shots to make × {price} credits = {missing.length * price} credits
            </p>
          )}
          <ol className="mb-3 space-y-2">
            {shots.map((s, i) => (
              <li key={`${i}-${s.text}`} className="text-sm text-white/70">
                {i + 1}. {s.text}
                {done[keys[i]]?.url && (
                  <video src={done[keys[i]].url} controls playsInline className="mt-1 max-h-64 rounded-md" />
                )}
              </li>
            ))}
          </ol>
          <div className="flex flex-wrap gap-2">
            <button
              className={button}
              disabled={Boolean(busy) || price == null || shots.length === 0 || hookDone}
              onClick={() => generate(missing.slice(0, 1))}
            >
              Make hook{price != null && ` (${price} credits)`}
            </button>
            <button
              className={button}
              disabled={Boolean(busy) || price == null || !hookDone || ready}
              onClick={() => generate(missing)}
            >
              Generate the rest{price != null && hookDone && ` (${missing.length * price} credits)`}
            </button>
            {editorEnabled && (
              <button className={button} disabled={Boolean(busy) || !ready} onClick={openInEditor}>
                Open in Film Editor
              </button>
            )}
          </div>
        </section>
      )}
    </div>
  );
}
