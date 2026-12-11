import Link from 'next/link';
import LandingFaq from '@/components/LandingFaq';
import LandingShowreel from '@/components/LandingShowreel';
import LandingHeroVideo from '@/components/LandingHeroVideo';
import { NeonMediaOverlays } from '@/components/NeonMediaFrame';
import LandingShowcaseClip from '@/components/LandingShowcaseClip';
import { SHOWCASE_CLIPS } from '@/lib/showcase-clips';
import BlogNavLink from '@/components/blog/BlogNavLink';
import LandingBlogSection from '@/components/blog/LandingBlogSection';
import { LOCALES, blogPath } from '@/lib/blog/config';
import { getPostsByLocale } from '@/lib/blog/posts';
import { SHOWCASE_STILLS } from '../packages/studio/src/showcase.js';

const URBAN_IDS = ['s9', 's10', 's11', 's12', 's13', 's14'];
const URBAN = URBAN_IDS.map((id) => SHOWCASE_STILLS.find((x) => x.id === id)).filter(Boolean);

// Latest two posts per language; the client picks one set by browser language (English by default).
const BLOG_POSTS = Object.fromEntries(
  LOCALES.map((l) => [
    l,
    getPostsByLocale(l)
      .slice(0, 2)
      .map((p) => ({ title: p.title, description: p.description, href: blogPath(p.locale, p.slug), cover: p.cover, date: p.date })),
  ]),
);

export const metadata = {
  title: 'Naga Films Studio — Generative Production Stack',
  description:
    'AI image, video, cinema, lip sync, Naga Film Editor, and Motion & VFX across 200+ models. Buy credit packs, generate and cut in the studio — no subscription, no API key required.',
};

const STUDIOS = [
  {
    name: 'Image Studio',
    href: '/studio/image',
    desc: 'Still images from text, or edit a photo you already have.',
    howTo: 'Open → pick a model → write a prompt → Generate',
  },
  {
    name: 'Video Studio',
    href: '/studio/video',
    desc: 'Short clips from text, or turn a still into motion.',
    howTo: 'Open → pick a model → prompt (optional start frame) → Generate',
  },
  {
    name: 'Naga Film Editor',
    href: '/editor',
    desc: 'Cut Studio clips in the browser — timeline, bins, playback. Built in.',
    howTo: 'Generate → select clips → Edit in FilmCraft → cut on /editor',
  },
  {
    name: 'Motion & VFX',
    href: '/motion',
    desc: 'Download a Motion package, finish effects on desktop, import the render back.',
    howTo: 'Select clip → Open Motion & VFX → download → import render → Add to Film Timeline',
  },
  {
    name: 'Cinema Studio',
    href: '/studio/cinema',
    desc: 'Shot-level camera and lens control for stills that cut together.',
    howTo: 'Open → set camera/lens → write the shot → Generate',
  },
  {
    name: 'Lip Sync',
    href: '/studio/lipsync',
    desc: 'Make a portrait or video talk to your audio track.',
    howTo: 'Open → upload face + audio → pick a model → Generate',
  },
  {
    name: 'Storyboard',
    href: '/studio/storyboard',
    desc: 'Multi-episode boards: create a project, then library → shots → PDF.',
    howTo: 'Open → create project → Generate library → Generate shots',
  },
  {
    name: 'Marketing Studio',
    href: '/studio/marketing',
    desc: 'Product and brand ads with reference images for consistency.',
    howTo: 'Open → add refs → describe the ad → Generate',
  },
];

const PACKS = [
  { name: 'Starter', price: 9, credits: 500, blurb: 'Try the studios' },
  { name: 'Creator', price: 15, credits: 1000, blurb: 'Regular production work' },
  { name: 'Pro', price: 59, credits: 5000, blurb: 'Volume / shoot days' },
];

const ONBOARDING = [
  { step: '01', title: 'Create account', desc: 'Sign up with email — free, no API key, no subscription.' },
  { step: '02', title: 'Buy credits', desc: 'One-time Stripe checkout. Credits land in your wallet instantly.' },
  { step: '03', title: 'Open Studio', desc: 'Pick a model, see the credit cost, generate. Failed jobs restore credits.' },
];

const MCP_STEPS = [
  { step: '01', title: 'Add the connector', desc: 'In Claude: Settings → Connectors → Add custom connector.' },
  { step: '02', title: 'Paste the server URL', desc: 'Use the address below. Claude opens the Naga sign-in.' },
  { step: '03', title: 'Sign in and approve', desc: 'Your own Naga account and credits pay for every generation.' },
];

const MCP_TOOLS = [
  { name: 'list_models', desc: 'Models per category with approximate credit prices.' },
  { name: 'check_credits', desc: 'Your balance and today’s spending limit.' },
  { name: 'estimate_cost', desc: 'Free price check. Runs before every generation.' },
  { name: 'generate_image', desc: 'Image generation. Spends credits only after you approve the price.' },
  { name: 'generate_video', desc: 'Video generation, same approval step. Videos take minutes.' },
  { name: 'get_task', desc: 'Status and result links for a running or finished job.' },
];

const MCP_GUARDRAILS = [
  { title: 'Price first', desc: 'The assistant shows the cost. Nothing runs until you approve it.' },
  { title: 'Daily cap', desc: 'Each connection has its own spending limit.' },
  { title: 'Failed jobs refunded', desc: 'Credits return automatically when a generation fails.' },
  { title: 'Your wallet only', desc: 'Your token, your credits, and only your own generations.' },
];

const STATS = [
  { figure: '200+', label: 'Live models' },
  { figure: '7', label: 'Studios + editor' },
  { figure: '0', label: 'Subscriptions' },
  { figure: '100%', label: 'Pay per use' },
];

export default function Home() {
  return (
    <main className="min-h-screen bg-[#050505] text-white antialiased overflow-x-hidden">
      {/* nav — floats over hero */}
      <header className="absolute inset-x-0 top-0 z-20 mx-auto flex max-w-6xl items-center justify-between px-6 py-6">
        <div className="flex items-center gap-3">
          <img src="/assets/NAGA_round.png" alt="Naga Films" width={36} height={36} className="h-9 w-9 object-contain drop-shadow-[0_0_12px_rgba(0,0,0,0.6)]" />
          <span className="text-sm font-bold tracking-tight drop-shadow-[0_1px_8px_rgba(0,0,0,0.7)]">
            NAGA FILMS <span className="font-medium text-white/50">Studio</span>
          </span>
        </div>
        <div className="flex items-center gap-3">
          <Link
            href="#faq"
            title="Common questions: credits, refunds, how generation works"
            className="hidden text-[13px] font-semibold text-white/70 hover:text-[#bef264] sm:inline"
          >
            FAQ
          </Link>
          <Link
            href="/credits"
            title="Buy a one-time credit pack — no subscription"
            className="hidden text-[13px] font-semibold text-white/70 hover:text-[#bef264] sm:inline"
          >
            Buy credits
          </Link>
          <BlogNavLink
            title="Blog: how Naga Films works and how to make AI films"
            className="hidden text-[13px] font-semibold text-white/70 hover:text-[#bef264] sm:inline"
          />
          <Link
            href="/film"
            title="Naga Film — movie stills, TV frames & cinematic references"
            className="hidden text-[13px] font-semibold text-white/70 hover:text-[#bef264] sm:inline"
          >
            Film
          </Link>
          <Link
            href="/login"
            title="Sign in to use your Naga credit wallet in the studio"
            className="rounded-xl border border-white/20 bg-black/40 px-4 py-2 text-[13px] font-semibold text-white backdrop-blur-md transition-colors hover:border-[#bef264]/50 hover:bg-black/60 hover:text-[#bef264]"
          >
            Log in
          </Link>
        </div>
      </header>

      {/* hero — full-bleed animated portrait */}
      <section className="relative z-10 flex min-h-[100svh] flex-col justify-end overflow-hidden">
        <LandingHeroVideo className="absolute inset-0 h-full w-full scale-[1.04] object-cover object-[center_20%]" />
        <NeonMediaOverlays />

        <div className="relative z-10 mx-auto w-full max-w-6xl px-6 pb-16 pt-32 md:pb-20 md:pt-40">
          <p className="mb-5 animate-fade-in-up text-[11px] font-semibold uppercase tracking-[0.25em] text-[#bef264]/80">
            Hamburg · Generative Production Stack
          </p>
          <h1 className="max-w-3xl animate-fade-in-up text-5xl font-black leading-[1.02] tracking-tight [animation-delay:80ms] md:text-7xl">
            NAGA FILMS
            <br />
            <span className="text-white/40">Every model. No gatekeeper.</span>
          </h1>
          <p className="mt-7 max-w-lg animate-fade-in-up text-[15px] leading-relaxed text-white/55 [animation-delay:160ms]">
            Generate with 200+ models, then cut in Naga Film Editor — in the browser. Credit packs, no subscription.
          </p>

          <div className="mt-10 flex flex-wrap items-start gap-4 animate-fade-in-up [animation-delay:240ms]">
            <div>
              <Link
                href="/signup"
                title="Create a free account — then buy credits and open the studio"
                className="group inline-flex items-center gap-2 rounded-xl bg-[#bef264] px-7 py-3.5 text-sm font-bold text-black shadow-lg shadow-[#bef264]/15 transition-all hover:bg-[#d9f99d] hover:shadow-[#bef264]/30"
              >
                Get started
                <span className="transition-transform group-hover:translate-x-0.5">→</span>
              </Link>
              <p className="mt-2 max-w-[14rem] text-[11px] leading-snug text-white/40">
                New here? Make an account first — takes about a minute.
              </p>
            </div>
            <div>
              <Link
                href="/credits"
                title="Buy Starter, Creator, or Pro credit packs with Stripe"
                className="inline-flex rounded-xl border border-white/20 bg-black/30 px-7 py-3.5 text-sm font-semibold text-white/80 backdrop-blur-sm transition-colors hover:border-[#bef264]/40 hover:text-[#bef264]"
              >
                Buy credit packs
              </Link>
              <p className="mt-2 max-w-[14rem] text-[11px] leading-snug text-white/40">
                Already signed up? Load credits, then open Studio.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* how it works */}
      <section id="how-it-works" className="relative z-10 border-t border-white/[0.06] py-24">
        <div className="mx-auto max-w-6xl px-6">
          <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#bef264]/70">Onboarding</p>
          <h2 className="mt-3 text-2xl font-bold tracking-tight md:text-3xl">Up and running in three steps</h2>
          <p className="mt-3 max-w-lg text-[15px] leading-relaxed text-white/45">
            No API key, no monthly bill. Create an account, load credits, start generating.
          </p>

          <div className="mt-14 grid gap-6 md:grid-cols-3">
            {ONBOARDING.map((item) => (
              <div
                key={item.step}
                className="rounded-xl border border-white/[0.07] bg-[#080808] p-8"
              >
                <span className="text-[11px] font-black tracking-widest text-[#bef264]/60">{item.step}</span>
                <h3 className="mt-3 text-[15px] font-bold">{item.title}</h3>
                <p className="mt-2 text-[13px] leading-relaxed text-white/40">{item.desc}</p>
              </div>
            ))}
          </div>

          <div className="mt-10 flex flex-wrap gap-4">
            <div>
              <Link
                href="/signup"
                title="Create your free Naga Films account"
                className="inline-flex rounded-xl bg-[#bef264] px-6 py-3 text-sm font-bold text-black hover:bg-[#d9f99d]"
              >
                Create account
              </Link>
              <p className="mt-2 text-[11px] text-white/40">Step 1 — email signup, free</p>
            </div>
            <div>
              <Link
                href="/studio/image"
                title="Open Image Studio (sign in required)"
                className="inline-flex rounded-xl border border-white/15 px-6 py-3 text-sm font-semibold text-white/70 hover:border-[#bef264]/40 hover:text-[#bef264]"
              >
                Open Studio →
              </Link>
              <p className="mt-2 text-[11px] text-white/40">Step 3 — after you have credits</p>
            </div>
          </div>
        </div>
      </section>

      {/* packs */}
      <section id="packs" className="relative z-10 border-t border-white/[0.06] py-24">
        <div className="mx-auto max-w-6xl px-6">
          <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#bef264]/70">Pricing</p>
          <h2 className="mt-3 text-2xl font-bold tracking-tight md:text-3xl">Credit packs — no subscription</h2>
          <p className="mt-3 max-w-2xl text-[15px] leading-relaxed text-white/45">
            One-time Stripe checkout. Credits never expire on your account. Each model shows its approximate
            cost in the picker before you generate. Video and some models use dynamic pricing (shown as
            “from ~X credits”).
          </p>

          <div className="mt-12 grid gap-4 md:grid-cols-3">
            {PACKS.map((p) => (
              <Link
                key={p.name}
                href="/credits"
                title={`Buy the ${p.name} pack — $${p.price} for ${p.credits.toLocaleString()} credits`}
                className="block rounded-xl border border-white/[0.07] bg-[#080808] p-8 transition-colors hover:border-[#bef264]/20"
              >
                <h3 className="text-lg font-bold">{p.name}</h3>
                <p className="mt-2 text-3xl font-black text-[#bef264]">${p.price}</p>
                <p className="text-xs uppercase tracking-wider text-white/35">
                  {p.credits.toLocaleString()} credits
                </p>
                <p className="mt-3 text-[13px] text-white/40">{p.blurb}</p>
                <p className="mt-4 text-[12px] font-semibold text-[#bef264]/80">
                  Choose this pack →
                </p>
              </Link>
            ))}
          </div>

          <p className="mt-8 max-w-2xl text-[13px] leading-relaxed text-white/35">
            Failed generations restore credits to your wallet — you are not charged for jobs that do not
            complete. Pack purchases are non-refundable once paid; unused credits stay in your account until
            you use them.
          </p>

          <Link
            href="/credits"
            className="mt-8 inline-flex rounded-xl bg-[#bef264] px-6 py-3 text-sm font-bold text-black hover:bg-[#d9f99d]"
          >
            Buy credits →
          </Link>
        </div>
      </section>

      {/* stats — below first viewport */}
      <section className="relative z-10 mx-auto max-w-6xl px-6 pb-20 pt-8">
        <dl className="grid grid-cols-2 gap-px overflow-hidden rounded-xl border border-white/[0.07] bg-white/[0.03] md:grid-cols-4">
          {STATS.map((s) => (
            <div key={s.label} className="bg-[#080808] px-6 py-7">
              <dt className="text-3xl font-black tracking-tight text-[#bef264]">{s.figure}</dt>
              <dd className="mt-1 text-[12px] font-medium uppercase tracking-wider text-white/35">{s.label}</dd>
            </div>
          ))}
        </dl>
      </section>

      {/* showreel — same hero portrait, animated for lower sections */}
      <section className="relative z-10 border-t border-white/[0.06] py-24">
        <div className="mx-auto grid max-w-6xl items-center gap-10 px-6 md:grid-cols-2 md:gap-14">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#bef264]/70">
              In motion
            </p>
            <h2 className="mt-3 text-2xl font-bold tracking-tight md:text-3xl">
              Same character. Studio lighting. One click to video.
            </h2>
            <p className="mt-4 text-[15px] leading-relaxed text-white/45">
              The hero above is already in motion — this is the same portrait loop. Generate your own clips
              inside Video Studio from a still or straight from text.
            </p>
            <Link
              href="/studio/video"
              className="mt-8 inline-flex rounded-xl border border-[#bef264]/30 bg-[#bef264]/10 px-5 py-3 text-[12px] font-bold uppercase tracking-[0.08em] text-[#bef264] transition-colors hover:bg-[#bef264]/20"
            >
              Open Video Studio →
            </Link>
          </div>
          <div className="border border-white/10 bg-[#080808]">
            <LandingShowreel
              poster="/hero.jpg"
              className="aspect-square w-full object-cover object-top"
              compact
            />
          </div>
        </div>
      </section>

      {/* promo — 13s vertical spot, served from ImageKit */}
      <section className="relative z-10 border-t border-white/[0.06] py-24">
        <div className="mx-auto grid max-w-6xl items-center gap-12 px-6 md:grid-cols-2">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#bef264]/70">The 13-second version</p>
            <h2 className="mt-3 max-w-md text-3xl font-black leading-tight tracking-tight md:text-4xl">
              Stop scrolling. Hit enter.
            </h2>
            <p className="mt-4 max-w-md text-[15px] leading-relaxed text-white/45">
              One student, one laptop, and every studio in one wallet. The whole spot was generated in Naga Films.
            </p>
            <Link
              href="/studio"
              className="mt-8 inline-flex rounded-xl border border-[#bef264]/30 bg-[#bef264]/10 px-5 py-3 text-[12px] font-bold uppercase tracking-[0.08em] text-[#bef264] transition-colors hover:bg-[#bef264]/20"
            >
              Open the studio →
            </Link>
          </div>
          <div className="mx-auto w-full max-w-[300px] overflow-hidden rounded-2xl border border-[#bef264]/25 bg-black shadow-[0_0_80px_rgba(190,242,100,0.18)]">
            <video
              src="https://ik.imagekit.io/bambi/naga-films/landing/naga-promo.mp4"
              poster="https://ik.imagekit.io/bambi/naga-films/landing/naga-promo-poster.jpg?tr=w-600,q-auto,f-auto"
              autoPlay
              muted
              loop
              playsInline
              controls
              preload="metadata"
              className="aspect-[9/16] w-full object-cover"
            />
          </div>
        </div>
      </section>

      {/* made with Naga — bright urban set (AI-generated) */}
      <section className="relative z-10 border-t border-white/[0.06] py-24">
        <div className="mx-auto max-w-6xl px-6">
          <div className="flex flex-wrap items-end justify-between gap-6">
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#bef264]/70">Made with Naga</p>
              <h2 className="mt-3 max-w-xl text-3xl font-black leading-tight tracking-tight md:text-4xl">
                Every block, every crowd, every vibe
              </h2>
              <p className="mt-4 max-w-md text-[15px] leading-relaxed text-white/45">
                Courts, murals, barbershops and rooftops: bright, warm scenes made in the studio. Tap a prompt, change one
                word, make it yours.
              </p>
            </div>
            <Link
              href="/studio/image"
              className="inline-flex rounded-xl border border-[#bef264]/30 bg-[#bef264]/10 px-5 py-3 text-[13px] font-semibold text-[#bef264] transition-colors hover:bg-[#bef264]/20"
            >
              Open Image Studio →
            </Link>
          </div>

          <div className="mt-12 grid auto-rows-[11rem] grid-cols-2 gap-3 md:auto-rows-[13rem] md:grid-cols-4">
            {URBAN.map((item, i) => (
              <figure
                key={item.id}
                className={`group relative overflow-hidden rounded-2xl bg-[#080808] ring-1 ring-white/10 ${
                  i === 0 ? 'col-span-2 row-span-2' : i >= 3 ? 'md:col-span-2' : ''
                }`}
              >
                <img
                  src={item.src}
                  alt={item.caption}
                  loading="lazy"
                  className="h-full w-full object-cover transition-transform duration-700 ease-[cubic-bezier(0.32,0.72,0,1)] group-hover:scale-[1.04]"
                />
                <figcaption className="pointer-events-none absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/75 to-transparent px-4 pb-3 pt-10 text-[13px] font-medium text-white/90">
                  {item.caption}
                </figcaption>
              </figure>
            ))}
          </div>
          <p className="mt-4 text-[11px] text-white/30">All images and clips on this page are AI-generated.</p>
        </div>
      </section>

      {/* real studio generations — additive showcase; hero/showreel unchanged */}
      {SHOWCASE_CLIPS.length > 0 && (
        <section className="relative z-10 border-t border-white/[0.06] py-24">
          <div className="mx-auto max-w-6xl px-6">
            <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#bef264]/70">
              From the studio
            </p>
            <h2 className="mt-3 text-2xl font-bold tracking-tight md:text-3xl">
              Real generations, not stock
            </h2>
            <p className="mt-4 max-w-lg text-[15px] leading-relaxed text-white/45">
              Clips made inside Naga Films Studio — same tools you get when you sign in.
            </p>

            <div className="mt-12 grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
              {SHOWCASE_CLIPS.map((clip) => (
                <article
                  key={clip.id}
                  className="overflow-hidden border border-white/10 bg-[#080808]"
                >
                  <LandingShowcaseClip
                    src={clip.src}
                    poster={clip.poster}
                    className="aspect-video w-full object-cover"
                  />
                  <div className="border-t border-white/[0.06] p-4">
                    <h3 className="text-[14px] font-bold tracking-tight">{clip.title}</h3>
                    <p className="mt-1 text-[12px] leading-relaxed text-white/40">{clip.caption}</p>
                    {clip.studioHref && (
                      <Link
                        href={clip.studioHref}
                        className="mt-3 inline-flex text-[11px] font-semibold uppercase tracking-[0.08em] text-[#bef264]/80 hover:text-[#bef264]"
                      >
                        Try Video Studio →
                      </Link>
                    )}
                  </div>
                </article>
              ))}
            </div>
          </div>
        </section>
      )}

      <LandingBlogSection postsByLocale={BLOG_POSTS} />

      {/* capabilities */}
      <section id="capabilities" className="relative z-10 border-t border-white/[0.06] py-24">
        <div className="mx-auto max-w-6xl px-6">
          <h2 className="text-2xl font-bold tracking-tight md:text-3xl">Six studios, one wallet</h2>
          <p className="mt-3 max-w-lg text-[15px] leading-relaxed text-white/45">
            Pick a studio below — each card tells you what it does and the exact steps to run.
          </p>

          <div className="mt-14 grid gap-px overflow-hidden rounded-xl border border-white/[0.07] bg-white/[0.05] md:grid-cols-2 lg:grid-cols-3">
            {STUDIOS.map((s) => (
              <Link
                key={s.name}
                href={s.href}
                title={`${s.name}: ${s.howTo}`}
                className="group block bg-[#080808] p-8 transition-colors hover:bg-[#0c0c0c]"
              >
                <div className="mb-4 h-[2px] w-8 rounded-full bg-[#bef264]/50 transition-all group-hover:w-14 group-hover:bg-[#bef264]" />
                <h3 className="text-[15px] font-bold tracking-tight">{s.name}</h3>
                <p className="mt-2.5 text-[13px] leading-relaxed text-white/40">{s.desc}</p>
                <p className="mt-3 text-[11px] font-medium leading-relaxed text-white/30">
                  {s.howTo}
                </p>
                <p className="mt-4 text-[12px] font-semibold text-[#bef264]/80 group-hover:text-[#bef264]">
                  Open {s.name.replace(' Studio', '')} →
                </p>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* claude connector — MCP */}
      <section id="mcp" className="relative z-10 border-t border-white/[0.06] py-24">
        <div className="mx-auto max-w-6xl px-6">
          <div className="flex flex-wrap items-center gap-3">
            <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#bef264]/70">Claude connector</p>
            <span className="rounded-full border border-[#bef264]/30 bg-[#bef264]/10 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-[0.12em] text-[#bef264]">
              MCP
            </span>
          </div>
          <h2 className="mt-3 max-w-2xl text-2xl font-bold tracking-tight md:text-3xl">Generate from inside Claude</h2>
          <p className="mt-3 max-w-2xl text-[15px] leading-relaxed text-white/45">
            Naga Films runs a Model Context Protocol server. Add it to Claude once and the studio’s models become
            tools in your chat: same wallet, same catalog, same spending rules as the website. No API key to create.
          </p>

          <div className="mt-14 grid gap-12 md:grid-cols-2">
            <div>
              <h3 className="text-[14px] font-bold">Connect in three steps</h3>
              <ol className="mt-6 space-y-6">
                {MCP_STEPS.map((item) => (
                  <li key={item.step} className="flex gap-4">
                    <span className="text-[11px] font-black tracking-widest text-[#bef264]/60">{item.step}</span>
                    <div>
                      <p className="text-[14px] font-bold">{item.title}</p>
                      <p className="mt-1 text-[13px] leading-relaxed text-white/40">{item.desc}</p>
                    </div>
                  </li>
                ))}
              </ol>
              <div className="mt-8 rounded-xl border border-white/10 bg-[#080808] px-5 py-4">
                <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-white/30">Server URL</p>
                <code className="mt-2 block break-all font-mono text-[14px] text-[#bef264]">
                  https://mcp.naga-films.com/mcp
                </code>
              </div>
            </div>

            <div>
              <h3 className="text-[14px] font-bold">Six tools, all metered</h3>
              <ul className="mt-6 divide-y divide-white/[0.06] rounded-xl border border-white/[0.07] bg-[#080808]">
                {MCP_TOOLS.map((tool) => (
                  <li key={tool.name} className="flex flex-col gap-1 px-5 py-4 sm:flex-row sm:items-baseline sm:gap-6">
                    <code className="shrink-0 font-mono text-[13px] font-semibold text-[#bef264]/90 sm:w-36">{tool.name}</code>
                    <span className="text-[13px] leading-relaxed text-white/40">{tool.desc}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          <dl className="mt-12 grid gap-px overflow-hidden rounded-xl border border-white/[0.07] bg-white/[0.03] md:grid-cols-4">
            {MCP_GUARDRAILS.map((g) => (
              <div key={g.title} className="bg-[#080808] px-6 py-7">
                <dt className="text-[13px] font-bold">{g.title}</dt>
                <dd className="mt-2 text-[12px] leading-relaxed text-white/40">{g.desc}</dd>
              </div>
            ))}
          </dl>

          <div className="mt-10 flex flex-wrap items-center gap-4">
            <Link
              href="/signup"
              title="Create a Naga account, buy credits, then connect Claude"
              className="inline-flex rounded-xl bg-[#bef264] px-6 py-3 text-sm font-bold text-black hover:bg-[#d9f99d]"
            >
              Create account
            </Link>
            <p className="text-[12px] text-white/35">The connector draws on the credits in your Naga wallet.</p>
          </div>
        </div>
      </section>

      {/* why */}
      <section className="relative z-10 border-t border-white/[0.06] py-24">
        <div className="mx-auto grid max-w-6xl gap-16 px-6 md:grid-cols-2">
          <div>
            <h2 className="text-2xl font-bold tracking-tight md:text-3xl">Built for a film pipeline</h2>
            <p className="mt-5 text-[15px] leading-relaxed text-white/45">
              Naga Films is a Hamburg production company. This studio exists because generative tooling
              inside a real production has requirements hosted platforms don&apos;t meet — period subject matter
              that consumer filters reject, unreleased material that shouldn&apos;t sit in someone else&apos;s account,
              and enough model breadth to pick the right one per shot.
            </p>
          </div>
          <ul className="space-y-6">
            {[
              ['Credit packs', 'One-time Stripe packs — no subscription. See cost per model before you generate.'],
              ['Failed job protection', 'Credits restore automatically when a generation fails.'],
              ['Live model catalog', '200+ models synced from the provider — with credit estimates in the picker.'],
              ['Open source', 'MIT licensed codebase — self-hostable for teams that need full control.'],
            ].map(([title, body]) => (
              <li key={title} className="flex gap-4 border-b border-white/[0.06] pb-6 last:border-0">
                <span className="mt-[7px] h-1.5 w-1.5 flex-shrink-0 rounded-full bg-[#bef264]" />
                <div>
                  <h3 className="text-[14px] font-bold">{title}</h3>
                  <p className="mt-1 text-[13px] leading-relaxed text-white/40">{body}</p>
                </div>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* faq */}
      <section id="faq" className="relative z-10 border-t border-white/[0.06] py-24">
        <div className="mx-auto max-w-6xl px-6">
          <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#bef264]/70">FAQ</p>
          <h2 className="mt-3 text-2xl font-bold tracking-tight md:text-3xl">Common questions</h2>
          <p className="mt-3 max-w-lg text-[15px] leading-relaxed text-white/45">
            Onboarding, pricing, credits, refunds, and what you need to get started.
          </p>
          <div className="mt-12">
            <LandingFaq />
          </div>
        </div>
      </section>

      {/* cta — soft loop backdrop */}
      <section className="relative z-10 min-h-[28rem] overflow-hidden border-t border-white/[0.06] py-28">
        <div className="pointer-events-none absolute inset-0">
          <LandingShowreel blur className="h-full w-full object-cover object-top" />
          <div className="absolute inset-0 bg-[#0a0812]/65" />
        </div>
        <div className="relative mx-auto max-w-6xl px-6 text-center">
          <img src="/assets/NAGA_round.png" alt="" width={56} height={56} className="mx-auto mb-8 h-14 w-14 object-contain opacity-90" />
          <h2 className="mx-auto max-w-xl text-3xl font-black leading-tight tracking-tight md:text-4xl">
            Start with the shot you can&apos;t get anywhere else.
          </h2>
          <Link
            href="/signup"
            className="mt-10 inline-flex items-center gap-2 rounded-xl bg-[#bef264] px-8 py-4 text-sm font-bold text-black transition-all hover:bg-[#d9f99d]"
          >
            Create account →
          </Link>
          <p className="mt-5 text-[12px] text-white/25">
            Already have an account?{' '}
            <Link href="/login" className="text-white/40 underline-offset-4 transition-colors hover:text-[#bef264]">
              Log in
            </Link>
            {' · '}
            <Link href="/credits" className="text-white/40 underline-offset-4 transition-colors hover:text-[#bef264]">
              Buy credits
            </Link>
          </p>
        </div>
      </section>

      {/* footer */}
      <footer className="relative z-10 border-t border-white/[0.06] py-10">
        <div className="mx-auto flex max-w-6xl flex-col gap-4 px-6 text-[12px] text-white/30">
          <div className="flex flex-col items-center justify-between gap-4 md:flex-row md:items-start">
            <div className="space-y-1 text-center md:text-left">
              <p>© {new Date().getFullYear()} Naga Films · Hamburg</p>
              <p>
                Official brand:{' '}
                <a
                  href="https://nagaclub.de"
                  target="_blank"
                  rel="noreferrer"
                  className="text-white/50 transition-colors hover:text-[#bef264]"
                >
                  Naga Apparel
                </a>{' '}
                —{' '}
                <a
                  href="https://nagaclub.de"
                  target="_blank"
                  rel="noreferrer"
                  className="text-white/50 transition-colors hover:text-[#bef264]"
                >
                  https://nagaclub.de
                </a>
              </p>
              <p>
                Designed by{' '}
                <a
                  href="https://nagacodex.cloud"
                  target="_blank"
                  rel="noreferrer"
                  className="text-white/50 transition-colors hover:text-[#bef264]"
                >
                  Naga Codex
                </a>
                :{' '}
                <a
                  href="https://nagacodex.cloud"
                  target="_blank"
                  rel="noreferrer"
                  className="text-white/50 transition-colors hover:text-[#bef264]"
                >
                  https://nagacodex.cloud
                </a>
              </p>
            </div>
            <nav aria-label="Legal" className="flex flex-wrap items-center justify-center gap-x-4 gap-y-2">
              <BlogNavLink className="text-white/50 transition-colors hover:text-[#bef264]" />
              <Link href="/terms" className="text-white/50 transition-colors hover:text-[#bef264]">
                Terms
              </Link>
              <Link href="/policy" className="text-white/50 transition-colors hover:text-[#bef264]">
                Privacy
              </Link>
              <Link href="/impressum" className="text-white/50 transition-colors hover:text-[#bef264]">
                Impressum
              </Link>
              <Link href="/policy#eu-ai-act" className="text-white/50 transition-colors hover:text-[#bef264]">
                AI Act notice
              </Link>
              <span>
                Built on{' '}
                <a
                  href="https://github.com/Anil-matcha/Open-Generative-AI"
                  target="_blank"
                  rel="noreferrer"
                  className="text-white/50 transition-colors hover:text-[#bef264]"
                >
                  Open Generative AI
                </a>{' '}
                · MIT
              </span>
            </nav>
          </div>
          <p className="text-center text-[11px] leading-relaxed text-white/25 md:text-left">
            Studio outputs are AI-generated or AI-manipulated. Disclose deepfakes when you publish where
            required by law.
          </p>
        </div>
      </footer>
    </main>
  );
}
