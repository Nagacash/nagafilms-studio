import Link from 'next/link';

export const metadata = {
  title: 'Kling 4.5 for AI anime: prompts, settings and MCP | Naga Films',
  description:
    'A short Naga Films guide to Kling 4.5: what it does, how we write the prompts, two example shots with their full prompts, and how to use our MCP server from Claude.',
  alternates: { canonical: '/resources' },
};

// Clips are rendered at 480p (draft) on Kling 4.5 and stored in /public/assets/resources.
const CLIPS = [
  {
    title: 'Shot 1: rooftop duel (text to video)',
    src: '/assets/resources/shot-1.mp4',
    settings: '5 s · 480p draft · 16:9',
    prompt:
      'Hand-drawn 2D anime, bold ink lines, flat cel shading, teal night with neon-lime rim light. A young swordswoman with a short black bob and a long grey coat stands on a rain-soaked rooftop. A tall masked opponent lunges from the left. She sidesteps at the last moment, turns on her heel and draws her blade in one clean arc. Water sprays off the floor in a ring. Camera: low angle, one slow push-in, then a fast whip pan that follows the blade. Sound: rain, one sharp steel ring, no music.',
  },
  {
    title: 'Shot 2: the quiet after (start frame to video)',
    src: '/assets/resources/shot-2.mp4',
    settings: '5 s · 480p draft · from a start frame',
    prompt:
      'Keep the character, line style and colours of @image_1. She lowers the blade and breathes out; her breath shows in the cold air. Loose strands of hair and the coat hem move in the wind. Neon signs flicker behind her, reflected in the puddles. She looks up toward the camera and holds the look. Camera: locked, very slow push-in. Sound: rain easing, distant traffic.',
  },
];

const PROMPT_PARTS = [
  ['Style first', 'Name the medium, line work and light before anything else. It sets the whole shot.'],
  ['One subject', 'Describe the character by what you can see: hair, clothes, posture. Keep the same words in every shot.'],
  ['Actions in order', 'Write what happens first, then next, then last. Short sentences work better than one long one.'],
  ['One camera idea', 'Pick one move, such as a slow push-in or a whip pan. Two or three fighting moves look messy.'],
  ['Sound', 'Say what we hear, and say "no music" if you plan to score it yourself.'],
];

const MCP_TOOLS = [
  ['list_models', 'models per category with approximate credit prices'],
  ['check_credits', 'your balance and today’s limit'],
  ['estimate_cost', 'price of one generation, free to call'],
  ['generate_image', 'starts an image'],
  ['generate_video', 'starts a video'],
  ['get_task', 'status and result links'],
];

const H2 = 'mb-4 mt-16 text-2xl font-bold tracking-tight';
const CARD = 'rounded-2xl border border-white/10 bg-white/[0.02] p-5';
const LINK = 'text-[#bef264] underline-offset-4 hover:underline';

export default function ResourcesPage() {
  return (
    <div className="min-h-screen bg-[#050505] text-white antialiased">
      <header className="mx-auto flex max-w-4xl items-center justify-between px-6 py-6">
        <Link href="/" className="flex items-center gap-3">
          <img src="/assets/NAGA_round.png" alt="Naga Films" width={32} height={32} className="h-8 w-8 object-contain" />
          <span className="text-sm font-bold tracking-tight">
            NAGA FILMS <span className="font-medium text-white/50">Resources</span>
          </span>
        </Link>
        <Link href="/studio/video" className="rounded-xl bg-[#bef264] px-4 py-2 text-[13px] font-bold text-black hover:bg-[#d9f99d]">
          Open the studio
        </Link>
      </header>

      <main className="mx-auto max-w-4xl px-6 pb-24 pt-8">
        <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#bef264]">Guide</p>
        <h1 className="mt-3 text-4xl font-black tracking-tight sm:text-5xl">Kling 4.5 for AI anime</h1>
        <p className="mt-4 max-w-2xl text-white/60">
          What the model does, how we write its prompts, two shots with the full text, and how to run Naga models from Claude.
        </p>

        <h2 className={H2}>Quick rundown</h2>
        <ul className={`${CARD} list-disc space-y-2 pl-9 text-white/70`}>
          <li>Clips from 3 to 45 seconds, at 1080p. No 4K.</li>
          <li>Text to video, or a start frame with an optional end frame.</li>
          <li>480p Draft Mode is the cheaper way to test a prompt.</li>
          <li>It is labelled Preview by the provider, so behaviour may change.</li>
          <li>Longer and sharper clips cost more. Start with 5 seconds.</li>
        </ul>

        <h2 className={H2}>How we write the prompt</h2>
        <ol className="grid gap-3 sm:grid-cols-2">
          {PROMPT_PARTS.map(([name, text], i) => (
            <li key={name} className={CARD}>
              <h3 className="font-bold">
                <span className="mr-2 text-[#bef264]">{i + 1}</span>
                {name}
              </h3>
              <p className="mt-2 text-sm text-white/60">{text}</p>
            </li>
          ))}
        </ol>

        <h2 className={H2}>Two shots, two prompts</h2>
        <div className="space-y-6">
          {CLIPS.map((clip) => (
            <article key={clip.title} className={CARD}>
              <h3 className="font-bold">{clip.title}</h3>
              <p className="mt-1 text-xs text-white/40">{clip.settings}</p>
              {clip.src ? (
                <video src={clip.src} controls playsInline preload="metadata" className="mt-4 aspect-video w-full rounded-xl bg-black" />
              ) : (
                <div className="mt-4 flex aspect-video w-full items-center justify-center rounded-xl border border-dashed border-white/15 text-sm text-white/40">
                  Clip not rendered yet
                </div>
              )}
              <pre className="mt-4 select-all whitespace-pre-wrap rounded-xl bg-black/60 p-4 text-[13px] leading-relaxed text-white/70">
                {clip.prompt}
              </pre>
            </article>
          ))}
        </div>

        <h2 className={H2}>Use Naga from Claude (MCP)</h2>
        <div className={`${CARD} text-white/70`}>
          <p>In Claude, open Settings → Connectors → Add custom connector, paste this address and sign in with your Naga account:</p>
          <p className="mt-3 select-all rounded-xl bg-black/60 p-4 font-mono text-[13px] text-[#bef264]">https://mcp.naga-films.com/mcp</p>
          <ul className="mt-4 space-y-1 text-sm">
            {MCP_TOOLS.map(([name, text]) => (
              <li key={name}>
                <code className="text-white">{name}</code>: {text}
              </li>
            ))}
          </ul>
          <p className="mt-4 text-sm text-white/50">
            Each generation needs your approval of the price. The connector also has per-generation and daily credit limits, so long video
            renders belong in the studio.{' '}
            <Link href="/blog/en/naga-films-mcp" className={LINK}>
              Read the full MCP guide
            </Link>
            .
          </p>
        </div>

        <h2 className={H2}>Which model to use</h2>
        <div className="grid gap-3 sm:grid-cols-3">
          {[
            ['Kling 4.5', 'Stylised action and long continuous shots, with start and end frames.'],
            ['Muse Video 2', 'Clips with dialogue and sound, reference images, or editing existing footage.'],
            ['Stills first', 'Make the frame in an image model, then animate it. Cheapest way to fix the look.'],
          ].map(([name, text]) => (
            <div key={name} className={CARD}>
              <h3 className="font-bold">{name}</h3>
              <p className="mt-2 text-sm text-white/60">{text}</p>
            </div>
          ))}
        </div>

        <p className="mt-16 text-sm text-white/50">
          Next:{' '}
          <Link href="/blog/en/make-an-ai-short-film" className={LINK}>
            how we make an AI short film
          </Link>
          {' · '}
          <Link href="/studio/video" className={LINK}>
            open the video studio
          </Link>
        </p>
      </main>
    </div>
  );
}
