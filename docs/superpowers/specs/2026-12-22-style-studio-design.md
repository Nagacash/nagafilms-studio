# Style Studio: design

## Intent
Naga users pay credits to turn a reference editing style plus their own script into a video, on the site.
(Assumption from the conversation: this is a paid user feature.)

## Flow (v1)
1. Upload 3–5 reference clips. Uploads only; no scraping of Instagram, TikTok or YouTube.
2. AI produces an editable style card: pacing, shot types, colours, captions, transitions. Saved per user.
3. User pastes a script. Result is a shot list with the credit cost shown before anything is generated.
4. Generate a 3-second hook. User approves or corrects it.
5. Generate the remaining shots and open them in the Film Editor.

## Added after first build: product or logo
The user can upload one product or logo image. Each shot is then a still made from that image, approved by the user, then animated. Both prices are shown before each click. Logo lettering may be distorted by the model, which is why the still comes first. This does not render on-screen text.

## Goals
- Reuse existing generation, credits, storyboard and Film Editor code.
- Saved style cards can be reused with new scripts.

## Non-goals (v1)
- Rendered motion graphics (captions, overlays, zooms, custom transitions). Later phase; needs the render service extended.
- Multi-model review loop. Costs credits every round.

## Anti-goals
- Copying a creator's footage, face, voice or branding. A style card holds rules only.
- Spending credits without a shown price and a user action.

## Approaches
- **A. Style card + hook on existing generators and editor (chosen).** Smallest; no new renderer. Output lacks motion graphics.
- **B. Full editing-style clone with a new overlay renderer.** Closest to the clip; largest work.
- **C. Keep it as the local `naga-films` skill.** No site work; users cannot use it.

## Constraints
- App runs on Vercel serverless: no long-running or local ffmpeg work in a request.
- Reference clips are untrusted input and may be copyrighted.

## Decided after approval
- Reference analysis uses a free OpenRouter model (user's choice). Default `google/gemma-4-31b-it:free`, overridable by env. Analysis costs users no credits.
- Free models are rate limited per day on one shared key, and free providers may log or train on inputs. The upload screen says so.
- The hook is one 5-second shot (the default video model's standard length), not 3 seconds.

## Left to the builder
Storage of style cards, page layout.
