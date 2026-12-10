<div align="center">

![Naga Films Studio](https://pub.hyperagent.com/api/published/pbf01KZTV47BC_3TFGH8RNDSZASZFN/4f8427c9-dbcf-4a27-babc-61b56df17000.png)

# Naga Films Studio

**Self-hostable AI image, video, cinema and lip-sync production suite — built and curated by Naga Codex.**

[![Built for Naga Codex](https://img.shields.io/badge/Built%20for-Naga%20Codex-FF6B35?style=flat-square)](https://nagacodex.cloud)
[![Next.js](https://img.shields.io/badge/Next.js-15-black?style=flat-square&logo=next.js)](https://nextjs.org)
[![React](https://img.shields.io/badge/React-19-61DAFB?style=flat-square&logo=react&logoColor=black)](https://react.dev)
[![Electron](https://img.shields.io/badge/Electron-33-47848F?style=flat-square&logo=electron&logoColor=white)](https://www.electronjs.org)
[![Tailwind](https://img.shields.io/badge/Tailwind-3.4-06B6D4?style=flat-square&logo=tailwindcss&logoColor=white)](https://tailwindcss.com)

</div>

---

## Overview

A self-hostable generative video production platform combining image generation, video synthesis, cinematic AI workflows, and lip-sync capabilities. Designed for creators, studios, and teams who want full control over their AI media pipeline.

![Naga Films Studio Live Interface](https://pub.hyperagent.com/api/published/pbf01KZTVBNAV_04ZVAYZMBD20HSZV/d56f547c-77ab-4237-9e8c-68ca3746f22f.jpg)

### What ships

- **Image studio** — AI image generation with in-canvas editing
- **Video synthesis** — text-to-video pipeline with timeline control
- **Cinema workflows** — AI narrative direction, master shots, coverage
- **Lip-sync engine** — character animation with audio sync
- **Self-hosted** — run on your infrastructure; full data privacy
- **SaaS-ready** — built-in auth (NextAuth 5), payments (Stripe), multi-tenant ready
- **Electron desktop** — macOS, Windows, Linux native apps

---

## Built with

| Layer | Stack |
|---|---|
| Frontend | Next.js 15 + React 19 + Tailwind CSS 3.4 |
| Desktop | Electron 33 (macOS, Windows, Linux) |
| Backend | Next.js API + Drizzle ORM |
| Database | Neon (PostgreSQL serverless) |
| Auth | NextAuth 5 (OAuth + credentials) |
| Payments | Stripe (optional) |
| Build tools | Vite 5, pnpm 10 |

---

## Architecture

```
workspaces:
  packages/studio/                Next.js app + UI
  packages/Vibe-Workflow/         Workflow builder (React)
  packages/Open-Poe-AI/           AI agents (LangGraph-style)
```

---

## Naga Film Editor (beta)

In-browser timeline editor on `/editor` (FilmCraft web WASM, hosted under `public/filmcraft-web/`). Studio multi-select sends clips into a project; optional OTIO zip for [FilmCraft](https://github.com/storytold/filmcraft) desktop. No ArtCraft branding in the Naga UI.

### Setup

1. Build web assets (sibling clone): `cd ../filmcraft && cargo xtask web`, copy `target/web/dist` → `public/filmcraft-web/`.
2. Run DB migration: `pnpm db:migrate`
3. Enable flags:

| Variable | Purpose |
|----------|---------|
| `FILMCRAFT_ENABLED=true` | Server APIs |
| `NEXT_PUBLIC_FILMCRAFT_ENABLED=true` | Studio select UI |
| `NEXT_PUBLIC_FILMCRAFT_WEB_ENABLED=true` | In-page WASM editor |
| `FILMCRAFT_MODE=download` | OTIO + media zip fallback |
| `FILMCRAFT_MODE=render` | Remote ffmpeg render service (see `docs/RENDER-SERVICE.md`); needs `FILMCRAFT_RENDER_URL` and `FILMCRAFT_RENDER_TOKEN` |
| `FILMCRAFT_PROJECT_BUCKET` | Local package cache (Vercel uses `/tmp`) |

### Workflow

1. Generate in Image or Video Studio.
2. Select → **Edit in FilmCraft** → cut on `/editor/[id]`.
3. Optional: **Download package** → import `timeline.otio` in FilmCraft desktop.

License notices: `third_party/filmcraft/`.

---

## Motion & VFX (beta)

In-browser Motion & VFX on `/motion` (EffectCraft web WASM under `public/effectcraft-web/`). Studio/Editor send clips into a project; optional zip for desktop. UI says **Motion & VFX** only — no ArtCraft trademarks. Naga does not invent `.ecproj` files.

### Setup

1. Build web assets (sibling clone):  
   `cd ../effectcraft && CARGO_TARGET_DIR=./target cargo xtask web`  
   copy `target/web/dist` → `public/effectcraft-web/`.
2. Run DB migration: `pnpm db:migrate`
3. Enable flags:

| Variable | Purpose |
|----------|---------|
| `MOTION_ENABLED=true` | Server APIs |
| `NEXT_PUBLIC_MOTION_ENABLED=true` | Nav + Studio buttons |
| `NEXT_PUBLIC_EFFECTCRAFT_WEB_ENABLED=true` | In-page WASM editor |
| `EFFECTCRAFT_WEB_ENABLED=true` | Server handoff mode `web` |
| `EFFECTCRAFT_MODE=download` | Zip package still built as fallback |
| `MOTION_PROJECT_BUCKET` | Local package/output cache (Vercel uses `/tmp`) |

### Workflow

1. Generate in Image or Video Studio (or open a Film Editor project).
2. Select → **Open Motion & VFX** → edit on `/motion/[id]`.
3. Optional: **Download for Motion & VFX** for desktop.
4. **Import Motion Render** → **Add to Film Timeline** (when linked to an editor project).

Zip contents: `media/`, `naga-motion-project.json`, `OPEN_IN_MOTION.md`, `third_party/effectcraft/` licenses.

License notices: `third_party/effectcraft/`. Upstream: [EffectCraft](https://github.com/storytold/effectcraft) (MIT OR Apache-2.0).

---

## License & Attribution

**© 2026 Naga Films / Naga Codex — All Rights Reserved (where applicable)**

This project builds on open source foundations (see individual package licenses), but the Naga Films Studio distribution, UI, integrations, and production workflows are **proprietary work by Maurice Holda** and subject to usage restrictions.

**You may NOT:**
- Redistribute this as your own work
- Use the Naga Films brand or logo without permission
- Clone and resell as a competing product

**You MAY (with credit):**
- Fork and modify for internal use
- Reference the architecture or techniques in your own projects
- Link to this repository and cite the original work

For commercial licensing, partnerships, or derivative work permission: **[contact Naga Codex](https://nagacodex.cloud)**

---

## Built by

**[Maurice Holda](https://nagacodex.cloud)** — Hamburg, Germany  
AI filmmaker, software architect, security consultant

---

<div align="center">

**[Naga Codex](https://nagacodex.cloud) · [Naga Films Studio](https://github.com/Nagacash/nagafilms-studio)**

</div>
