'use client';

import { useEffect, useState } from 'react';
import { FILM_STILLS, SHOWCASE_CLIPS, SHOWCASE_STILLS } from '../packages/studio/src/showcase.js';
import AccentTitle from '../packages/studio/src/components/AccentTitle.jsx';

const COPY = {
  en: { title: 'What do you want to make?', placeholder: 'A dancer spins on a rooftop at golden hour…', image: 'Image', video: 'Video', go: 'Open in studio', note: 'Nothing is generated or charged until you press Generate.', examples: 'Examples', use: 'Use this prompt', recent: 'Your recent work', local: 'Saved on this device only.' },
  de: { title: 'Was willst du machen?', placeholder: 'Eine Tänzerin dreht sich zur goldenen Stunde auf einem Dach…', image: 'Bild', video: 'Video', go: 'Im Studio öffnen', note: 'Erst wenn du auf Generate drückst, wird etwas erzeugt und berechnet.', examples: 'Beispiele', use: 'Prompt verwenden', recent: 'Deine letzten Werke', local: 'Nur auf diesem Gerät gespeichert.' },
  fr: { title: 'Que veux-tu créer ?', placeholder: 'Une danseuse tourne sur un toit à l’heure dorée…', image: 'Image', video: 'Vidéo', go: 'Ouvrir dans le studio', note: 'Rien n’est généré ni facturé avant que tu appuies sur Generate.', examples: 'Exemples', use: 'Utiliser ce prompt', recent: 'Tes créations récentes', local: 'Enregistré sur cet appareil uniquement.' },
  es: { title: '¿Qué quieres crear?', placeholder: 'Una bailarina gira en una azotea a la hora dorada…', image: 'Imagen', video: 'Vídeo', go: 'Abrir en el estudio', note: 'No se genera ni se cobra nada hasta que pulses Generate.', examples: 'Ejemplos', use: 'Usar este prompt', recent: 'Tus trabajos recientes', local: 'Guardado solo en este dispositivo.' },
};

const NEW_CLIPS = [
  { id: 'rooftop', type: 'video', src: '/video/example-rooftop.mp4', poster: '/video/example-rooftop.jpg', caption: 'Rooftop spin', prompt: 'Wide shot, slow pull back. A dancer in a flowing yellow dress stands on a flat city rooftop at golden hour, skyline behind, no signs or lettering. She holds still, then spins once and the dress flares out in a full circle. Low golden sun from behind rims her hair and the fabric. Soft haze, cinematic film look.' },
  { id: 'harbour', type: 'video', src: '/video/example-harbour.mp4', poster: '/video/example-harbour.jpg', caption: 'Harbour blue hour', prompt: 'Wide shot, slow push in. A lone woman in a long red coat stands on a wet Hamburg harbour quay at blue hour, cargo cranes behind her in mist. She holds still, then turns her head toward the camera as the crane lights switch on one after another. Cool blue air, warm orange points of light reflected in the water. Cinematic film look, shallow haze.' },
];

const EXAMPLES = [
  ...NEW_CLIPS,
  ...FILM_STILLS.slice(0, 1),
  FILM_STILLS.find((s) => s.id === "f9"),
  ...FILM_STILLS.slice(1).filter((s) => s.id !== "f9"),
  ...SHOWCASE_CLIPS,
  ...['s9', 's13', 's10', 's12', 's14', 's11'].map((id) => SHOWCASE_STILLS.find((s) => s.id === id)),
];

/** Newest gallery entries across the studios, read from this browser. */
function readRecent(persist) {
  const items = [];
  for (const [tab, { key, field }] of Object.entries(persist)) {
    try {
      const list = JSON.parse(localStorage.getItem(key))?.[field];
      for (const e of Array.isArray(list) ? list : []) {
        if (e?.url) items.push({ ...e, tab });
      }
    } catch {
      /* unreadable gallery: skip it */
    }
  }
  return items.sort((a, b) => new Date(b.timestamp || 0) - new Date(a.timestamp || 0)).slice(0, 8);
}

const isVideoTab = (tab) => tab === 'video' || tab === 'lipsync' || tab === 'marketing';

export default function StudioHome({ lang, persist, onOpen }) {
  const t = COPY[lang] || COPY.en;
  const [prompt, setPrompt] = useState('');
  const [kind, setKind] = useState('video');
  const [recent, setRecent] = useState([]);

  useEffect(() => {
    setRecent(readRecent(persist));
  }, [persist]);

  // The studios restore their prompt from storage when they mount, so writing it there hands it over.
  function open(tab, text) {
    const { key } = persist[tab];
    try {
      const saved = JSON.parse(localStorage.getItem(key)) || {};
      localStorage.setItem(key, JSON.stringify({ ...saved, prompt: text }));
    } catch {
      /* storage disabled: the studio opens with an empty prompt */
    }
    onOpen(tab);
  }

  return (
    <div className="h-full w-full overflow-y-auto custom-scrollbar px-4 pb-24">
      <div className="mx-auto max-w-5xl">
        <h1 className="pt-10 text-center text-3xl font-bold tracking-tight md:text-4xl"><AccentTitle text={t.title} /></h1>
        <form
          className="mx-auto mt-6 max-w-2xl rounded-2xl border border-white/10 bg-white/[0.03] p-3 focus-within:border-[#bef264]/50"
          onSubmit={(e) => {
            e.preventDefault();
            open(kind, prompt.trim());
          }}
        >
          <textarea
            value={prompt}
            onChange={(e) => setPrompt(e.target.value)}
            placeholder={t.placeholder}
            aria-label={t.title}
            rows={3}
            className="w-full resize-none bg-transparent p-2 text-[15px] text-white outline-none placeholder:text-white/60"
          />
          <div className="flex items-center justify-between gap-3">
            <div className="flex gap-1">
              {['video', 'image'].map((k) => (
                <button
                  key={k}
                  type="button"
                  aria-pressed={kind === k}
                  onClick={() => setKind(k)}
                  className={`rounded-lg px-3 py-1.5 text-[13px] font-medium ${kind === k ? 'bg-white/10 text-white' : 'text-white/68 hover:text-white'}`}
                >
                  {t[k]}
                </button>
              ))}
            </div>
            <button type="submit" disabled={!prompt.trim()} className="rounded-lg bg-[#bef264] px-4 py-2 text-[13px] font-bold text-black disabled:opacity-40">
              {t.go}
            </button>
          </div>
        </form>
        <p className="mt-2 text-center text-[12px] text-white/62">{t.note}</p>

        {recent.length > 0 && (
          <section className="mt-12">
            <h2 className="text-lg font-bold">{t.recent}</h2>
            <p className="text-[12px] text-white/62">{t.local}</p>
            <div className="mt-4 grid grid-cols-2 gap-3 md:grid-cols-4">
              {recent.map((item) => (
                <button key={`${item.tab}-${item.id || item.url}`} type="button" onClick={() => onOpen(item.tab)} className="aspect-video overflow-hidden rounded-xl ring-1 ring-white/10 hover:ring-[#bef264]/40">
                  {isVideoTab(item.tab) ? (
                    <video src={item.url} muted playsInline preload="metadata" className="h-full w-full object-cover" />
                  ) : (
                    <img src={item.url} alt={item.prompt?.slice(0, 60) || ''} loading="lazy" className="h-full w-full object-cover" />
                  )}
                </button>
              ))}
            </div>
          </section>
        )}

        <section className="mt-12">
          <h2 className="text-lg font-bold">{t.examples}</h2>
          <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {EXAMPLES.map((item) => (
              <article key={item.id} className="overflow-hidden rounded-2xl border border-white/10">
                {item.type === 'video' ? (
                  <video src={item.src} poster={item.poster} autoPlay muted loop playsInline preload="none" className="aspect-video w-full object-cover" />
                ) : (
                  <img src={item.src} alt={item.caption} loading="lazy" className="aspect-video w-full object-cover" />
                )}
                <div className="flex items-center justify-between gap-2 p-3">
                  <span className="text-[13px] font-medium text-white/80">{item.caption}</span>
                  <button type="button" onClick={() => open(item.type === 'video' ? 'video' : 'image', item.prompt)} className="shrink-0 text-[12px] font-semibold text-[#bef264]/80 hover:text-[#bef264]">
                    {t.use} →
                  </button>
                </div>
              </article>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}
