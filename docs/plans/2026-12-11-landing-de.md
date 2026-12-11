# Landing page in German (`/de`) — scope

Status: scope only, nothing built. Decisions at the end need an answer before build.

## Why

Hamburg is the home market and the blog already ships in de/en/fr/pt/es. The landing page (`/`) is the only public page without a German version, and it is where sign-up decisions happen.

## What exists today

- `app/page.js` (~740 lines): all copy hardcoded in English, inline in the component, plus constant arrays (`STUDIOS`, `PACKS`, `ONBOARDING`, `STATS`, `MCP_STEPS`, `MCP_TOOLS`, `MCP_GUARDRAILS`).
- `components/LandingFaq.js`: 13 Q&A pairs hardcoded in a `FAQ` array.
- Shared, already language-neutral: `LandingHeroVideo`, `LandingShowreel`, `LandingShowcaseClip`, `NeonMediaOverlays`, `LandingBlogSection` (blog titles come from the blog locales).
- `lib/showcase-clips.js` and `packages/studio/src/showcase.js`: clip titles and captions, English.
- Blog locale system (reuse, do not rebuild): `LOCALES`, `DEFAULT_LOCALE`, `localeFromLanguage`, `useBlogLocale` in `lib/blog/config.js` and `components/blog/useBlogLocale.js`.
- `middleware.js` is a pass-through (`matcher: []`), so a new route needs no middleware change.
- `app/sitemap.js` lists blog alternates only; the landing page has no hreflang yet.

## Approach

1. **One layout, two copy sets.** Move the English copy out of `app/page.js` into `lib/landing/copy.js` as `{ en: {...}, de: {...} }`. One `LandingPage({ lang })` component renders both. `app/page.js` renders `en`, and a new `app/de/page.js` renders `de`. Avoids a second 740-line file that drifts from the first.
2. **URL path, not a client-side toggle.** `/de` is a real, indexable page. The blog already uses this pattern, so the URL scheme stays consistent.
3. **No auto-redirect by browser language.** Googlebot and first-time visitors should get a stable page. Instead, add a small `EN | DE` switch in the nav and footer, and rely on the existing `useBlogLocale` only if we later want a suggestion banner.
4. **SEO:** metadata `alternates.languages` on both pages (`en` → `/`, `de` → `/de`), canonical per page, `og:locale` `de_DE` on `/de`, and both URLs in `app/sitemap.js`.
5. **FAQ:** move the 13 pairs into `copy.js` too, and make `LandingFaq` take them as a prop.
6. **Fix while translating:** the "Six studios, one wallet" heading does not match the 8 studio cards. Use a count-neutral heading in both languages.

## Strings to translate (approx.)

| Block | Count |
|---|---|
| Nav, hero, CTA buttons and captions | ~20 |
| Onboarding (3 steps) | 6 |
| Packs (3 packs, copy, refund note) | ~12 |
| Stats (4) | 8 |
| Showreel, promo, urban section copy | ~12 |
| Studios (8 names, descriptions, how-to lines) | ~24 |
| Why block (intro + 4 bullets) | ~10 |
| MCP section (steps, tools, guardrails) | ~20 |
| FAQ (13 Q&A) | ~26 |
| Footer and legal labels | ~8 |

Total roughly 130 strings. Legal pages (Terms, Privacy, Impressum) stay English for now.

## Out of scope for this pass

- The studio app itself (`/studio/*`, `/editor`, `/motion`, `/credits`). Those are large and stay English. A German landing page that drops into an English app is a real trade-off; see decision 1.
- Showcase clip titles and captions (`lib/showcase-clips.js`, `packages/studio/src/showcase.js`). Stay English unless we decide otherwise.
- Blog: already localized.

## Quality

- Write German by hand or with a translation pass, then have a native speaker review the marketing copy. Machine-translated sales copy reads stiff.
- Keep product names and tool identifiers untranslated (`generate_image`, `list_models`, "Naga Film Editor", "Motion & VFX").

## Verification

- `next build` passes with `app/de/page.js` present.
- `/` and `/de` each return 200 and render the right language.
- `curl /sitemap.xml` shows `/de` and `alternates` for both.
- Browser pass on mobile and desktop widths for both pages (the MCP grid and the 8-card studio grid are the tight spots).

## Decisions needed

1. **Language of the app after the German landing page.** Option A: landing only, app stays English (cheap, slightly jarring). Option B: app UI translated too (large, separate project). Recommend A for now.
2. **Currency on `/de`.** Packs are shown as `$9 / $15 / $59`. German visitors expect EUR. Decide whether Stripe prices change too, or whether `/de` shows EUR while checkout stays USD. This is a pricing decision, not just copy.
3. **Showcase captions.** Translate, or keep English as the "real generations" label?
