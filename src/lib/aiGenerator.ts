import type { Settings } from "../store/settings";
import type { ReferenceItem } from "../data/references";
import { generatedImage } from "./placeholder";

export interface Combo {
  portrait: ReferenceItem | null;
  outfit: ReferenceItem | null;
  pose: ReferenceItem | null;
  style: string;
}

/** Turn the reference combo into a natural-language image prompt. */
export function buildPrompt(combo: Combo): string {
  const { portrait, outfit, pose, style } = combo;
  const parts: string[] = [];
  parts.push(`${style} style.`);
  parts.push("A single full-body character, centered, clean studio background.");
  if (portrait) parts.push(`Face and hair: ${portrait.title}.`);
  if (outfit) parts.push(`Outfit: ${outfit.title}.`);
  if (pose) parts.push(`Pose: ${pose.title}.`);
  parts.push("High detail, coherent anatomy.");
  return parts.join(" ");
}

function shortLabel(combo: Combo): string {
  const seg = [combo.portrait?.title, combo.outfit?.title, combo.pose?.title]
    .filter(Boolean)
    .map((t) => (t as string).split(/[·(]/)[0].trim());
  return [combo.style, ...seg].join(" · ") || combo.style;
}

// ---- Mock -----------------------------------------------------------------

function mockGenerate(combo: Combo, count: number): Promise<string[]> {
  const base = `${combo.portrait?.id ?? "_"}|${combo.outfit?.id ?? "_"}|${combo.pose?.id ?? "_"}|${combo.style}`;
  const label = shortLabel(combo);
  return new Promise((resolve) =>
    setTimeout(
      () =>
        resolve(
          Array.from({ length: count }, (_, i) =>
            generatedImage(`${base}|${Date.now()}|${i}`, label),
          ),
        ),
      650,
    ),
  );
}

// ---- Gemini ---------------------------------------------------------------
// Calls go through the Vite dev proxy (/gapi → generativelanguage.googleapis.com)
// to avoid browser CORS. One image per request, so we fan out `count` calls.

async function geminiOne(
  settings: Settings,
  prompt: string,
  signal: AbortSignal,
): Promise<string> {
  const { apiKey, model } = settings.gemini;
  const res = await fetch(
    `/gapi/v1beta/models/${encodeURIComponent(model)}:generateContent?key=${encodeURIComponent(apiKey)}`,
    {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      signal,
      body: JSON.stringify({
        contents: [{ parts: [{ text: prompt }] }],
        generationConfig: { responseModalities: ["IMAGE"] },
      }),
    },
  );
  const json = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(json?.error?.message || `Gemini error ${res.status}`);
  }
  const parts = json?.candidates?.[0]?.content?.parts ?? [];
  const inline = parts.find((p: { inlineData?: unknown }) => p.inlineData)?.inlineData;
  if (!inline?.data) throw new Error("Gemini returned no image (check the model id)");
  return `data:${inline.mimeType || "image/png"};base64,${inline.data}`;
}

async function geminiGenerate(
  settings: Settings,
  prompt: string,
  count: number,
  signal: AbortSignal,
): Promise<string[]> {
  if (!settings.gemini.apiKey) throw new Error("Add a Gemini API key in Settings.");
  return Promise.all(
    Array.from({ length: count }, () => geminiOne(settings, prompt, signal)),
  );
}

// ---- OpenAI ---------------------------------------------------------------
// /oai → api.openai.com via the dev proxy. One call returns `n` images.

async function openaiGenerate(
  settings: Settings,
  prompt: string,
  count: number,
  signal: AbortSignal,
): Promise<string[]> {
  const { apiKey, model, size } = settings.openai;
  if (!apiKey) throw new Error("Add an OpenAI API key in Settings.");
  const res = await fetch("/oai/v1/images/generations", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${apiKey}`,
    },
    signal,
    body: JSON.stringify({ model, prompt, n: count, size }),
  });
  const json = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(json?.error?.message || `OpenAI error ${res.status}`);
  const data = json?.data ?? [];
  if (!data.length) throw new Error("OpenAI returned no image");
  return data.map((d: { b64_json?: string; url?: string }) =>
    d.b64_json ? `data:image/png;base64,${d.b64_json}` : (d.url as string),
  );
}

// ---- Dispatch -------------------------------------------------------------

export async function generate(
  settings: Settings,
  combo: Combo,
  count: number,
  signal: AbortSignal,
): Promise<string[]> {
  const prompt = buildPrompt(combo);
  switch (settings.provider) {
    case "gemini":
      return geminiGenerate(settings, prompt, count, signal);
    case "openai":
      return openaiGenerate(settings, prompt, count, signal);
    case "mock":
    default:
      return mockGenerate(combo, count);
  }
}

export { shortLabel };
