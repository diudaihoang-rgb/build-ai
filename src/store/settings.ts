import { useCallback, useEffect, useState } from "react";

export type Provider = "mock" | "gemini" | "openai";

export interface Settings {
  provider: Provider;
  gemini: { apiKey: string; model: string };
  openai: { apiKey: string; model: string; size: string };
}

export const DEFAULT_SETTINGS: Settings = {
  provider: "mock",
  // Model names drift over time — override here if a call 404s on the model id.
  gemini: { apiKey: "", model: "gemini-2.5-flash-image" },
  openai: { apiKey: "", model: "gpt-image-1", size: "1024x1024" },
};

const KEY = "studio.settings.v1";
const EVT = "studio-settings-change";

export function loadSettings(): Settings {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return DEFAULT_SETTINGS;
    const parsed = JSON.parse(raw) as Partial<Settings>;
    return {
      ...DEFAULT_SETTINGS,
      ...parsed,
      gemini: { ...DEFAULT_SETTINGS.gemini, ...parsed.gemini },
      openai: { ...DEFAULT_SETTINGS.openai, ...parsed.openai },
    };
  } catch {
    return DEFAULT_SETTINGS;
  }
}

export function saveSettings(s: Settings): void {
  localStorage.setItem(KEY, JSON.stringify(s));
  window.dispatchEvent(new CustomEvent(EVT));
}

/** Reactive settings shared across components via a window event. */
export function useSettings(): [Settings, (s: Settings) => void] {
  const [settings, setLocal] = useState<Settings>(loadSettings);

  useEffect(() => {
    const sync = () => setLocal(loadSettings());
    window.addEventListener(EVT, sync);
    window.addEventListener("storage", sync);
    return () => {
      window.removeEventListener(EVT, sync);
      window.removeEventListener("storage", sync);
    };
  }, []);

  const set = useCallback((s: Settings) => {
    saveSettings(s);
    setLocal(s);
  }, []);

  return [settings, set];
}
