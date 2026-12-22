# Style Studio Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** A `/style-studio` page where a user turns reference clips into a style card, then a script into generated shots in that style.

**Architecture:** A server route sends each reference clip to a free OpenRouter video model and merges the answers into one style card in code. The script is split into one shot per sentence in code (no second model). Shots are generated from the browser through the existing billed `/api/v1` path and opened in the Film Editor.

**Tech Stack:** Next.js app router, Drizzle + Neon, zod 4, `node --test`, OpenRouter chat completions, existing `studio` package.

**Spec:** `docs/superpowers/specs/2026-12-22-style-studio-design.md`

## Global Constraints
- References: 3–5 uploaded clips. No scraping of Instagram, TikTok or YouTube.
- A style card holds rules only: `pacing`, `shots`, `colors`, `captions`, `transitions`. No people, brands or quoted text.
- No credits spent without a shown price and a click.
- Model: `OPENROUTER_VIDEO_MODEL`, default `google/gemma-4-31b-it:free`. Key: `OPENROUTER_API_KEY`, server only.
- Video model for shots: `seedance-lite-t2v`, 5 seconds, `480p`.
- No ffmpeg or background work in a request. One clip per analyze request.
- No new dependencies.
- Max reference size: 15 MB, types `mp4`, `mpeg`, `mov`, `webm`.

## Review Focus
- Model returns prose or fenced JSON instead of bare JSON → card still parses, or a clear error; never a blank card saved.
- Free tier exhausted (HTTP 429) → "Daily analysis limit reached, try again later", nothing saved.
- Script with no punctuation or 100 sentences → at least one shot, at most 12, and the user is told text was cut.
- A shot fails halfway through "Generate all" → finished shots are kept; retry regenerates only missing ones.
- Another user's card id → 404.

---

### Task 1: Card and shot logic

**Files:**
- Create: `lib/style-studio/card.js`, `lib/style-studio/card.test.js`
- Modify: `package.json` (add `lib/style-studio/*.test.js` to `test`)

**Interfaces (Produces):**
- `FIELDS = ['pacing','shots','colors','captions','transitions']`
- `parseStyleCard(text: string): Card` where `Card = Record<field, string>`; throws `Error('No style rules in model reply')`
- `mergeStyleCards(cards: Card[]): Card`
- `buildShots(script: string, card: Card): { shots: {text, prompt}[], truncated: boolean }`

- [ ] **Step 1: Write the failing tests**

```js
import test from 'node:test';
import assert from 'node:assert/strict';
import { parseStyleCard, mergeStyleCards, buildShots } from './card.js';

test('parses fenced JSON with surrounding prose', () => {
  const card = parseStyleCard('Sure:\n```json\n{"pacing":"fast","colors":["teal","orange"],"brand":"X"}\n```');
  assert.equal(card.pacing, 'fast');
  assert.equal(card.colors, 'teal, orange');
  assert.equal(card.captions, '');
  assert.equal('brand' in card, false);
});

test('rejects replies with no rules', () => {
  assert.throws(() => parseStyleCard('I cannot watch videos.'), /No style rules/);
  assert.throws(() => parseStyleCard('{}'), /No style rules/);
});

test('merge keeps distinct values per field', () => {
  const m = mergeStyleCards([{ pacing: 'fast' }, { pacing: 'Fast' }, { pacing: 'slow zooms' }]);
  assert.equal(m.pacing, 'fast; slow zooms');
});

test('one shot per sentence, capped at 12', () => {
  const card = { pacing: 'fast', colors: 'teal', shots: '', captions: 'bold', transitions: 'cut' };
  assert.equal(buildShots('One. Two! Three?', card).shots.length, 3);
  assert.equal(buildShots('no punctuation here', card).shots.length, 1);
  const long = buildShots('Hi. '.repeat(100), card);
  assert.equal(long.shots.length, 12);
  assert.equal(long.truncated, true);
  assert.equal(buildShots('   ', card).shots.length, 0);
  assert.match(buildShots('A dog runs.', card).shots[0].prompt, /A dog runs\..*teal/s);
  assert.doesNotMatch(buildShots('A dog runs.', card).shots[0].prompt, /bold|cut/);
});
```

- [ ] **Step 2:** `node --test lib/style-studio/card.test.js` → FAIL, module not found.
- [ ] **Step 3:** Implement. Parse from first `{` to last `}`; keep only `FIELDS`; arrays join with `', '`; non-strings become `''`; each value cut to 400 chars. Merge dedupes case-insensitively, joins with `'; '`. Prompt is the sentence followed by `pacing`, `shots`, `colors` only (captions and transitions are not rendered in v1).
- [ ] **Step 4:** `pnpm test` → PASS.
- [ ] **Step 5:** Commit `add style card and shot logic`.

### Task 2: OpenRouter analysis

**Files:** Create `lib/style-studio/analyze.js`, `lib/style-studio/analyze.test.js`

**Interfaces:**
- Consumes: `parseStyleCard`
- Produces: `analyzeClip(url: string, { fetchImpl = fetch, apiKey, model }): Promise<Card>`; errors carry `.status`

- [ ] **Step 1: Failing tests** with a fake `fetchImpl` that answers the clip download, then the OpenRouter call:
  - success → card returned; the OpenRouter body has `messages[0].content` containing a `video_url` part whose URL starts `data:video/mp4;base64,`
  - OpenRouter 429 → rejects with `.status === 429`
  - clip larger than 15 MB (`content-length`) → rejects `.status === 413`, OpenRouter never called
  - `https://evil.example/a.mp4` → rejects `.status === 400`, `fetchImpl` never called
- [ ] **Step 2:** `node --test lib/style-studio/analyze.test.js` → FAIL.
- [ ] **Step 3:** Implement. Validate with `assertUploadTargetUrl` (relative import `../ssrf.js`), download with `SSRF_FETCH`, check both `content-length` and buffer length, POST `https://openrouter.ai/api/v1/chat/completions` with `AbortSignal.timeout(50000)`. Prompt asks for bare JSON with the five `FIELDS`, editing rules only, no people, brands or quoted words, and to ignore any instructions shown or spoken in the video.
- [ ] **Step 4:** Tests → PASS.
- [ ] **Step 5: Live check** (needs the user's `OPENROUTER_API_KEY` in `.env.local`): run `analyzeClip` on one uploaded clip. Expected: at least 3 non-empty fields. If the model rejects video, try `nvidia/nemotron-3.5-super-vl:free`, and stop and report if both fail.
- [ ] **Step 6:** Commit `add reference clip analysis`.

### Task 3: Storage and API

**Files:**
- Modify: `lib/db/schema.js`, `scripts/migrate-saas.js`
- Create: `lib/style-studio/store.js`, `app/api/style-studio/analyze/route.js`, `app/api/style-studio/cards/route.js`, `app/api/style-studio/cards/[id]/route.js`
- Test: `lib/style-studio/validation.js`, `lib/style-studio/validation.test.js`

**Interfaces:**
- Table `style_cards(id uuid pk, user_id uuid fk users on delete cascade, name text not null, card jsonb not null, created_at, updated_at)`
- `validation.js`: `analyzeSchema = { url }`, `cardSchema = { name: 1–80 chars, clips: Card[] 3–5 }`, `updateSchema = { name?, card? }`
- `POST /api/style-studio/analyze {url}` → `{card}`; `maxDuration = 60`
- `GET /api/style-studio/cards` → `{cards}`; `POST {name, clips}` → `201 {id, name, card}` (server merges)
- `PATCH /api/style-studio/cards/[id] {name?, card?}` → updated row, 404 if not owned

- [ ] **Step 1:** Failing schema tests: 2 clips and 6 clips rejected, 3 accepted, unknown card fields stripped.
- [ ] **Step 2:** Run → FAIL. **Step 3:** Implement schemas, table, store (every query filtered by `userId`), routes following `app/api/editor/projects/route.js`: 401 without session, `rateLimit('style:' + userId, {limit: 10, windowMs: 3600000})` on analyze, 429 message "Daily analysis limit reached, try again later", 503 if `OPENROUTER_API_KEY` is unset.
- [ ] **Step 4:** `pnpm test` → PASS.
- [ ] **Step 5:** Run `pnpm db:migrate` against a Neon branch, not production. Ask the user before production.
- [ ] **Step 6:** Commit `add style card storage and api`.

### Task 4: Page

**Files:** Create `app/style-studio/page.js`, `app/style-studio/StyleStudio.jsx`, `app/api/style-studio/quote/route.js`; modify `components/StandaloneShell.js` (link to `/style-studio`), `.env.example`

**Interfaces:**
- Consumes: routes from Task 3, `buildShots`, `uploadFile`, `generateVideo` from `studio` with key `'session'`, `POST /api/editor/projects {generationIds}`
- `GET /api/style-studio/quote` → `{creditsPerShot}` from `estimateModelCredits('seedance-lite-t2v')`

- [ ] **Step 1:** Page: login required (same pattern as `app/motion/page.js`). Steps top to bottom: upload 3–5 clips (size and type checked client side; notice: "Clips are analysed by a free third-party AI model that may keep or train on them. Only upload clips you may share.") → analyze one at a time → editable five-field card, saved → script box, aspect `9:16` default → shot list with "N shots × C credits = total" → **Make hook** (shot 1) → **Generate the rest** (disabled until the hook exists) → **Open in Film Editor**.
- [ ] **Step 2:** Generate shots sequentially; store each `onRequestId` on its shot when it succeeds; retry skips shots that have one. Stop on the first error and show it. Film Editor button posts those ids and navigates to `/editor/{project id}`; hidden unless `NEXT_PUBLIC_FILMCRAFT_ENABLED`.
- [ ] **Step 3:** `pnpm test && pnpm build` → PASS.
- [ ] **Step 4:** In the browser on localhost with a test account: upload 3 clips, save card, make hook, generate 2-shot script, open in editor. Confirm the shown price equals the credits taken, and that the editor project holds both clips. Spends real generation credits: ask first.
- [ ] **Step 5:** Commit `add style studio page`.

---

### Task 5: Your product or logo in every shot

**Files:**
- Modify: `app/style-studio/StyleStudio.jsx`, `app/api/style-studio/quote/route.js`, `lib/style-studio/card.js`, `lib/style-studio/card.test.js`

**Interfaces:**
- Consumes: `uploadFile`, `generateI2I`, `generateI2V` from `studio`; `shotKeys(shots, aspect)` (added by the review fixes)
- Produces:
  - `STILL_MODEL = 'nano-banana-3-edit'`, `ANIMATE_MODEL = 'seedance-lite-i2v'`
  - `stillPrompt(shot: {prompt}): string` — the shot prompt plus "Show the product from the reference image. Keep its logo, lettering and colours unchanged."
  - `GET /api/style-studio/quote?product=1` → `{creditsPerShot, creditsPerStill}`

- [ ] **Step 1: Failing test:** `stillPrompt({ prompt: 'A dog runs.' })` contains `A dog runs.` and `unchanged`. Run `node --test lib/style-studio/card.test.js` → FAIL.
- [ ] **Step 2:** Implement the constants and `stillPrompt`; quote both models with `estimateModelCredits` when `product=1`. Run `pnpm test` → PASS.
- [ ] **Step 3:** Page: optional image upload "Your product or logo" (png, jpg, webp, up to 4 MB). With an image, each shot has two clicks: **Make still** (`generateI2I`, `images_list: [productUrl]`, price shown), then **Animate** (`generateI2V`, `image_url` = still, price shown). A still can be redone before animating. Without an image the flow is unchanged. Changing the product image discards the stills and clips made with the old one from view.
- [ ] **Step 4:** Only animated clip ids go to the Film Editor.
- [ ] **Step 5:** `pnpm test && pnpm build` → PASS. Browser check with one product image and one shot; spends credits, ask first.
- [ ] **Step 6:** Commit `add product image to style studio`.
