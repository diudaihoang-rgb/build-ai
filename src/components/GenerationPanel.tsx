import { useState } from "react";
import type { ReferenceItem } from "../data/references";
import { STYLE_PRESETS, type StylePreset } from "../data/references";
import { generatedImage } from "../lib/placeholder";
import { SparklesIcon, ChevronDownIcon } from "./icons";

interface Props {
  portrait: ReferenceItem | null;
  outfit: ReferenceItem | null;
  pose: ReferenceItem | null;
}

const BATCH = [1, 2, 4, 8] as const;

interface ResultBatch {
  id: number;
  label: string;
  images: string[];
}

export function GenerationPanel({ portrait, outfit, pose }: Props) {
  const [style, setStyle] = useState<StylePreset>("Default");
  const [count, setCount] = useState<(typeof BATCH)[number]>(4);
  const [busy, setBusy] = useState(false);
  const [history, setHistory] = useState<ResultBatch[]>([]);

  const hasAny = Boolean(portrait || outfit || pose);

  const label = [portrait?.title, outfit?.title, pose?.title]
    .filter(Boolean)
    .map((t) => (t as string).split(/[·(]/)[0].trim())
    .join(" + ") || "empty combo";

  function generate() {
    if (!hasAny || busy) return;
    setBusy(true);
    // Simulate an async generation call (no real API, no key).
    window.setTimeout(() => {
      const base = `${portrait?.id ?? "_"}|${outfit?.id ?? "_"}|${pose?.id ?? "_"}|${style}`;
      const images = Array.from({ length: count }, (_, i) =>
        generatedImage(`${base}|${Date.now()}|${i}`, `${style} · ${label}`),
      );
      setHistory((h) => [{ id: Date.now(), label: `${style} · ${label}`, images }, ...h]);
      setBusy(false);
    }, 650);
  }

  return (
    <section className="rounded-2xl border border-white/8 bg-[#0f0f14] p-5">
      <div className="mb-4 flex items-center gap-2">
        <span className="flex h-6 w-6 items-center justify-center rounded-md bg-white/10 text-sm font-semibold text-white">
          2
        </span>
        <h2 className="text-lg font-semibold text-white">Generate</h2>
        <span className="ml-2 rounded-md bg-amber-400/15 px-2 py-0.5 text-[11px] font-medium text-amber-300">
          mock · no API
        </span>
      </div>

      <div className="flex flex-wrap items-end gap-4">
        <div>
          <label className="mb-1.5 block text-xs font-medium text-white/50">Style preset</label>
          <div className="relative">
            <select
              value={style}
              onChange={(e) => setStyle(e.target.value as StylePreset)}
              className="h-11 w-56 cursor-pointer appearance-none rounded-xl border border-white/10 bg-[#0e0e12] px-3 pr-9 text-sm text-white/85 outline-none hover:border-white/20 focus:border-white/30"
            >
              {STYLE_PRESETS.map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </select>
            <ChevronDownIcon className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-white/40" />
          </div>
        </div>

        <div>
          <label className="mb-1.5 block text-xs font-medium text-white/50">Batch</label>
          <div className="flex gap-1.5">
            {BATCH.map((n) => (
              <button
                key={n}
                onClick={() => setCount(n)}
                className={
                  "h-11 w-11 rounded-xl border text-sm font-medium transition " +
                  (count === n
                    ? "border-white/30 bg-white/12 text-white"
                    : "border-white/10 bg-[#0e0e12] text-white/60 hover:border-white/20")
                }
              >
                {n}
              </button>
            ))}
          </div>
        </div>

        <button
          onClick={generate}
          disabled={!hasAny || busy}
          className="flex h-11 items-center gap-2 rounded-xl bg-indigo-500 px-6 text-sm font-semibold text-white transition hover:bg-indigo-400 disabled:cursor-not-allowed disabled:bg-white/10 disabled:text-white/40"
        >
          <SparklesIcon className="h-4 w-4" />
          {busy ? "Generating…" : `Generate ${count}`}
        </button>
      </div>

      {!hasAny && (
        <p className="mt-4 text-sm text-white/40">
          Pick at least one reference above (Portrait, Outfit, or Pose) to generate.
        </p>
      )}

      {history.length > 0 && (
        <div className="mt-6 space-y-6">
          {history.map((batch) => (
            <div key={batch.id}>
              <p className="mb-2 truncate text-xs text-white/45">{batch.label}</p>
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                {batch.images.map((src, i) => (
                  <img
                    key={i}
                    src={src}
                    alt={`result ${i + 1}`}
                    className="aspect-[4/5] w-full rounded-xl border border-white/8 object-cover"
                  />
                ))}
              </div>
            </div>
          ))}
        </div>
      )}
    </section>
  );
}
