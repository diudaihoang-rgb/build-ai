import { useEffect, useRef, useState } from "react";
import type { ReferenceItem } from "../data/references";
import { STYLE_PRESETS, type StylePreset } from "../data/references";
import type { ResultBatch } from "../lib/types";
import { generate, shortLabel } from "../lib/aiGenerator";
import { loadHistory, saveBatch, deleteBatch, clearHistory } from "../lib/idb";
import { useSettings } from "../store/settings";
import { SettingsModal } from "./SettingsModal";
import { SparklesIcon, ChevronDownIcon, SettingsIcon, TrashIcon, CloseIcon } from "./icons";

interface Props {
  portrait: ReferenceItem | null;
  outfit: ReferenceItem | null;
  pose: ReferenceItem | null;
}

const BATCH = [1, 2, 4, 8] as const;

const PROVIDER_LABEL: Record<string, string> = {
  mock: "Mock",
  gemini: "Gemini",
  openai: "OpenAI",
};

export function GenerationPanel({ portrait, outfit, pose }: Props) {
  const [settings, setSettings] = useSettings();
  const [style, setStyle] = useState<StylePreset>("Default");
  const [count, setCount] = useState<(typeof BATCH)[number]>(4);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [history, setHistory] = useState<ResultBatch[]>([]);
  const [showSettings, setShowSettings] = useState(false);
  const abortRef = useRef<AbortController | null>(null);

  useEffect(() => {
    loadHistory().then(setHistory);
  }, []);

  const hasAny = Boolean(portrait || outfit || pose);
  const combo = { portrait, outfit, pose, style };

  async function onGenerate() {
    if (!hasAny || busy) return;
    setError(null);
    setBusy(true);
    const controller = new AbortController();
    abortRef.current = controller;
    try {
      const images = await generate(settings, combo, count, controller.signal);
      const batch: ResultBatch = {
        id: Date.now(),
        label: shortLabel(combo),
        provider: settings.provider,
        images,
        createdAt: Date.now(),
      };
      setHistory((h) => [batch, ...h]);
      saveBatch(batch).catch(() => {});
    } catch (e) {
      if ((e as Error).name !== "AbortError") {
        setError((e as Error).message || "Generation failed");
      }
    } finally {
      setBusy(false);
      abortRef.current = null;
    }
  }

  function cancel() {
    abortRef.current?.abort();
  }

  async function removeBatch(id: number) {
    setHistory((h) => h.filter((b) => b.id !== id));
    deleteBatch(id).catch(() => {});
  }

  async function clearAll() {
    setHistory([]);
    clearHistory().catch(() => {});
  }

  return (
    <section className="rounded-2xl border border-white/8 bg-[#0f0f14] p-5">
      <div className="mb-4 flex flex-wrap items-center gap-2">
        <span className="flex h-6 w-6 items-center justify-center rounded-md bg-white/10 text-sm font-semibold text-white">
          2
        </span>
        <h2 className="text-lg font-semibold text-white">Generate</h2>
        <span
          className={
            "ml-1 rounded-md px-2 py-0.5 text-[11px] font-medium " +
            (settings.provider === "mock"
              ? "bg-amber-400/15 text-amber-300"
              : "bg-emerald-400/15 text-emerald-300")
          }
        >
          {settings.provider === "mock" ? "mock · no API" : PROVIDER_LABEL[settings.provider]}
        </span>
        <button
          onClick={() => setShowSettings(true)}
          className="ml-auto flex h-8 items-center gap-1.5 rounded-lg border border-white/10 px-2.5 text-sm text-white/70 transition hover:border-white/20 hover:bg-white/5"
        >
          <SettingsIcon className="h-4 w-4" />
          Settings
        </button>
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

        {busy ? (
          <button
            onClick={cancel}
            className="flex h-11 items-center gap-2 rounded-xl border border-white/15 bg-white/5 px-6 text-sm font-semibold text-white/80 transition hover:bg-white/10"
          >
            <CloseIcon className="h-4 w-4" />
            Cancel
          </button>
        ) : (
          <button
            onClick={onGenerate}
            disabled={!hasAny}
            className="flex h-11 items-center gap-2 rounded-xl bg-indigo-500 px-6 text-sm font-semibold text-white transition hover:bg-indigo-400 disabled:cursor-not-allowed disabled:bg-white/10 disabled:text-white/40"
          >
            <SparklesIcon className="h-4 w-4" />
            Generate {count}
          </button>
        )}
      </div>

      {!hasAny && (
        <p className="mt-4 text-sm text-white/40">
          Pick at least one reference above (Portrait, Outfit, or Pose) to generate.
        </p>
      )}

      {error && (
        <div className="mt-4 flex items-start gap-2 rounded-xl border border-rose-500/30 bg-rose-500/10 px-3 py-2 text-sm text-rose-200">
          <span className="font-medium">Error:</span>
          <span className="min-w-0 flex-1 break-words">{error}</span>
          <button onClick={() => setError(null)} className="text-rose-200/70 hover:text-rose-100">
            <CloseIcon className="h-4 w-4" />
          </button>
        </div>
      )}

      {history.length > 0 && (
        <div className="mt-6">
          <div className="mb-3 flex items-center justify-between">
            <h3 className="text-sm font-medium text-white/60">
              History · {history.length} {history.length === 1 ? "batch" : "batches"}
            </h3>
            <button
              onClick={clearAll}
              className="flex items-center gap-1.5 rounded-lg px-2 py-1 text-xs text-white/45 transition hover:bg-white/5 hover:text-white/70"
            >
              <TrashIcon className="h-3.5 w-3.5" />
              Clear all
            </button>
          </div>

          <div className="space-y-6">
            {history.map((batch) => (
              <div key={batch.id}>
                <div className="mb-2 flex items-center gap-2">
                  <span className="rounded bg-white/8 px-1.5 py-0.5 text-[10px] font-medium text-white/60">
                    {PROVIDER_LABEL[batch.provider] ?? batch.provider}
                  </span>
                  <p className="min-w-0 flex-1 truncate text-xs text-white/45">{batch.label}</p>
                  <button
                    onClick={() => removeBatch(batch.id)}
                    className="text-white/30 transition hover:text-white/70"
                    aria-label="Delete batch"
                  >
                    <CloseIcon className="h-3.5 w-3.5" />
                  </button>
                </div>
                <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                  {batch.images.map((src, i) => (
                    <a key={i} href={src} target="_blank" rel="noreferrer">
                      <img
                        src={src}
                        alt={`result ${i + 1}`}
                        className="aspect-[4/5] w-full rounded-xl border border-white/8 object-cover transition hover:border-white/25"
                      />
                    </a>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {showSettings && (
        <SettingsModal
          settings={settings}
          onSave={setSettings}
          onClose={() => setShowSettings(false)}
        />
      )}
    </section>
  );
}
