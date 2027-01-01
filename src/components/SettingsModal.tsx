import { useState } from "react";
import type { Provider, Settings } from "../store/settings";
import { CloseIcon } from "./icons";

interface Props {
  settings: Settings;
  onSave: (s: Settings) => void;
  onClose: () => void;
}

const PROVIDERS: { id: Provider; name: string; note: string }[] = [
  { id: "mock", name: "Mock (offline)", note: "Local SVG placeholders. No key, no network." },
  { id: "gemini", name: "Google Gemini", note: "Image model via generativelanguage API." },
  { id: "openai", name: "OpenAI GPT Image", note: "images/generations endpoint." },
];

export function SettingsModal({ settings, onSave, onClose }: Props) {
  const [draft, setDraft] = useState<Settings>(settings);

  function update(patch: Partial<Settings>) {
    setDraft((d) => ({ ...d, ...patch }));
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        className="w-full max-w-lg rounded-2xl border border-white/10 bg-[#101015] p-5"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="mb-4 flex items-center justify-between">
          <h3 className="text-lg font-semibold text-white">Generation settings</h3>
          <button
            onClick={onClose}
            className="rounded-md p-1.5 text-white/50 hover:bg-white/5 hover:text-white"
          >
            <CloseIcon className="h-5 w-5" />
          </button>
        </div>

        {/* Provider choice */}
        <div className="space-y-2">
          {PROVIDERS.map((p) => (
            <label
              key={p.id}
              className={
                "flex cursor-pointer items-start gap-3 rounded-xl border p-3 transition " +
                (draft.provider === p.id
                  ? "border-indigo-400/60 bg-indigo-500/10"
                  : "border-white/10 bg-[#0e0e12] hover:border-white/20")
              }
            >
              <input
                type="radio"
                name="provider"
                checked={draft.provider === p.id}
                onChange={() => update({ provider: p.id })}
                className="mt-1 accent-indigo-400"
              />
              <div>
                <div className="text-sm font-medium text-white">{p.name}</div>
                <div className="text-xs text-white/45">{p.note}</div>
              </div>
            </label>
          ))}
        </div>

        {/* Provider-specific fields */}
        {draft.provider === "gemini" && (
          <div className="mt-4 space-y-3 rounded-xl border border-white/8 bg-[#0e0e12] p-3">
            <Field
              label="Gemini API key"
              type="password"
              placeholder="AIza…"
              value={draft.gemini.apiKey}
              onChange={(v) => update({ gemini: { ...draft.gemini, apiKey: v } })}
            />
            <Field
              label="Model"
              value={draft.gemini.model}
              onChange={(v) => update({ gemini: { ...draft.gemini, model: v } })}
            />
            <p className="text-xs text-white/40">
              Key is stored only in this browser (localStorage) and sent straight to Google
              through the dev proxy. Works under <code className="text-white/60">pnpm dev</code>.
            </p>
          </div>
        )}

        {draft.provider === "openai" && (
          <div className="mt-4 space-y-3 rounded-xl border border-white/8 bg-[#0e0e12] p-3">
            <Field
              label="OpenAI API key"
              type="password"
              placeholder="sk-…"
              value={draft.openai.apiKey}
              onChange={(v) => update({ openai: { ...draft.openai, apiKey: v } })}
            />
            <div className="grid grid-cols-2 gap-3">
              <Field
                label="Model"
                value={draft.openai.model}
                onChange={(v) => update({ openai: { ...draft.openai, model: v } })}
              />
              <div>
                <label className="mb-1.5 block text-xs font-medium text-white/50">Size</label>
                <select
                  value={draft.openai.size}
                  onChange={(e) => update({ openai: { ...draft.openai, size: e.target.value } })}
                  className="h-10 w-full rounded-xl border border-white/10 bg-[#0b0b0e] px-3 text-sm text-white/85 outline-none focus:border-white/30"
                >
                  <option value="1024x1024">1024×1024</option>
                  <option value="1024x1536">1024×1536</option>
                  <option value="1536x1024">1536×1024</option>
                </select>
              </div>
            </div>
            <p className="text-xs text-white/40">
              Key is stored only in this browser and sent to OpenAI through the dev proxy.
              <code className="text-white/60"> gpt-image-1</code> may require a verified org.
            </p>
          </div>
        )}

        <div className="mt-5 flex justify-end gap-2">
          <button
            onClick={onClose}
            className="rounded-xl border border-white/10 px-4 py-2 text-sm text-white/70 hover:bg-white/5"
          >
            Cancel
          </button>
          <button
            onClick={() => {
              onSave(draft);
              onClose();
            }}
            className="rounded-xl bg-white px-4 py-2 text-sm font-semibold text-black hover:bg-white/90"
          >
            Save
          </button>
        </div>
      </div>
    </div>
  );
}

function Field({
  label,
  value,
  onChange,
  type = "text",
  placeholder,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  type?: string;
  placeholder?: string;
}) {
  return (
    <div>
      <label className="mb-1.5 block text-xs font-medium text-white/50">{label}</label>
      <input
        type={type}
        value={value}
        placeholder={placeholder}
        onChange={(e) => onChange(e.target.value)}
        className="h-10 w-full rounded-xl border border-white/10 bg-[#0b0b0e] px-3 text-sm text-white/85 outline-none placeholder:text-white/25 focus:border-white/30"
      />
    </div>
  );
}
