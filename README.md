# AI Studio — Reference Combo (UI clone)

A from-scratch reproduction of the **Studio** page from
[ai-pose-gallery-zh](https://github.com/anhao/ai-pose-gallery-zh): a
*Mix & Match* workbench that combines a **Portrait + Outfit + Pose**
reference into a single generation request.

This is a **UI clone with mock generation** — it ships with its own sample
data and generates placeholder images locally. There are **no API keys and no
network calls**. It does not include the original project's image library.

## Features

- **Reference combo** — Portrait / Outfit / Pose cards, each with a
  `Similar` / `Any` shuffle mode and a **Shuffle** button.
- **Mode tabs** — *Mix & Match (Portrait + Outfit + Pose)* and
  *Character Sheet Mode (Card + Pose)*.
- **Random** — reshuffle the whole combo at once.
- **Reference collage** — composes the selected references onto an
  1800×1200 canvas and exports a PNG.
- **Add references** — upload, drag-and-drop, paste (Ctrl/⌘+V), or image URL.
- **Generate** — pick a style preset and a batch size (1 / 2 / 4 / 8); the
  button produces seeded placeholder images and keeps a simple history.

All reference thumbnails and generated results are rendered as local SVG
placeholders — the app runs fully offline.

## Tech stack

React 19 · Vite · TypeScript · Tailwind CSS v4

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
    GenerationPanel.tsx    style preset, batch, mock generate + history
    CollageModal.tsx       canvas collage + PNG export
    icons.tsx              inline SVG icons
  data/references.ts       sample portraits / outfits / poses + style presets
  lib/placeholder.ts       offline SVG thumbnail + result generators
```

## Notes

Credit for the original concept and design: the
[ai-pose-gallery-zh](https://github.com/anhao/ai-pose-gallery-zh) project
(MIT-licensed code). This clone reuses none of its images or data; everything
here is generated placeholder content. To wire a real image model, replace the
`setTimeout` mock in `GenerationPanel.tsx` with a call to your provider of
choice and supply the key yourself.
