import { StudioPage } from "./components/StudioPage";

export default function App() {
  return (
    <div className="min-h-full">
      <header className="sticky top-0 z-40 border-b border-white/8 bg-[#0b0b0e]/85 backdrop-blur">
        <div className="mx-auto flex max-w-5xl items-center justify-between px-4 py-3">
          <div className="flex items-center gap-2.5">
            <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-gradient-to-br from-indigo-400 to-fuchsia-500 text-sm font-bold text-white">
              AI
            </div>
            <div>
              <h1 className="text-sm font-semibold leading-tight text-white">AI Studio</h1>
              <p className="text-[11px] leading-tight text-white/40">Reference combo · UI clone</p>
            </div>
          </div>
          <span className="rounded-full border border-white/10 px-2.5 py-1 text-[11px] text-white/45">
            reference studio
          </span>
        </div>
      </header>

      <main>
        <StudioPage />
      </main>

      <footer className="mx-auto max-w-5xl px-4 py-8 text-center text-xs text-white/30">
        Studio UI reproduction with sample data. Defaults to offline mock generation; add a
        Gemini or OpenAI key in Settings to generate for real. History is saved in your browser.
      </footer>
    </div>
  );
}
