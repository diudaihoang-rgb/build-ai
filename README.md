# AI Studio — Reference Combo (UI clone)

A from-scratch reproduction of the **Studio** page from
[ai-pose-gallery-zh](https://github.com/anhao/ai-pose-gallery-zh): a
*Mix & Match* workbench that combines a **Portrait + Outfit + Pose**
reference into a single generation request.

It ships with its own sample data and **defaults to offline mock generation**
(local SVG placeholders, no key, no network). You can optionally plug in your
**own** Gemini or OpenAI key to generate for real. It does not include the
original project's image library.

## Features

- **Reference combo** — Portrait / Outfit / Pose cards, each with a
  `Similar` / `Any` shuffle mode and a **Shuffle** button.
- **Mode tabs** — *Mix & Match (Portrait + Outfit + Pose)* and
  *Character Sheet Mode (Card + Pose)*.
- **Random** — reshuffle the whole combo at once.
- **Reference collage** — composes the selected references onto an
  1800×1200 canvas and exports a PNG.
- **Add references** — upload, drag-and-drop, paste (Ctrl/⌘+V), or image URL.
- **Generate** — pick a style preset and a batch size (1 / 2 / 4 / 8). Three
  backends behind a Settings dialog:
  - **Mock** (default) — seeded local SVG placeholders, fully offline.
  - **Google Gemini** — image model via `generativelanguage` API.
  - **OpenAI GPT Image** — `images/generations` endpoint.
- **Persistent history** — every batch is saved to **IndexedDB** and restored
  on reload; delete a batch or clear all.

## Real generation (bring your own key)

Open **Settings** in the Generate panel, pick a provider, and paste your API
key. Keys are stored **only in your browser** (localStorage) and sent straight
to the provider through a same-origin **Vite dev proxy** (`/gapi`, `/oai`) so
there are no CORS issues.

Real generation therefore works under `pnpm dev`. The proxy is a dev-server
feature, so a plain static `pnpm build` has mock generation only — for a
deployed build, put the same two routes behind your own server/worker.

Notes:
- Model ids drift; if a call 404s on the model, change it in Settings
  (defaults: `gemini-2.5-flash-image`, `gpt-image-1`).
- `gpt-image-1` may require a verified OpenAI organization.

## Tech stack

React 19 · Vite (dev proxy) · TypeScript · Tailwind CSS v4 · IndexedDB

## Getting started

```bash
pnpm install   # or: npm install
pnpm dev       # http://localhost:5173
```

Build / preview:

```bash
pnpm build
pnpm preview
```

## Project layout

```
src/
  App.tsx                  app shell + header
  components/
    StudioPage.tsx         reference combo + tabs + wiring
    ReferenceCard.tsx      one Portrait/Outfit/Pose card
    GenerationPanel.tsx    style preset, batch, generate + history UI
    SettingsModal.tsx      provider + API key settings
    CollageModal.tsx       canvas collage + PNG export
    icons.tsx              inline SVG icons
  data/references.ts       sample portraits / outfits / poses + style presets
  lib/
    placeholder.ts         offline SVG thumbnail + result generators
    aiGenerator.ts         provider dispatch (mock / gemini / openai) + prompt
    idb.ts                 IndexedDB history store
    types.ts               shared types
  store/settings.ts        provider + key settings (localStorage)
```

## Notes

Credit for the original concept and design: the
[ai-pose-gallery-zh](https://github.com/anhao/ai-pose-gallery-zh) project
(MIT-licensed code). This clone reuses none of its images or data; the sample
reference thumbnails are all generated placeholder content.
