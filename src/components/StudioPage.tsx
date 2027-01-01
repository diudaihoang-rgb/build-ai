import { useRef, useState } from "react";
import {
  LIBRARY,
  type ReferenceItem,
  type RefKind,
} from "../data/references";
import { ReferenceCard, type ShuffleMode } from "./ReferenceCard";
import { GenerationPanel } from "./GenerationPanel";
import { CollageModal } from "./CollageModal";
import { DiceIcon, CollageIcon, ImagePlusIcon, LinkIcon } from "./icons";

type Mode = "mix" | "sheet";

interface ExtraRef {
  id: string;
  src: string;
  name: string;
}

function pick(kind: RefKind, current: ReferenceItem | null, mode: ShuffleMode): ReferenceItem {
  const pool = LIBRARY[kind];
  let candidates = pool.filter((r) => r.id !== current?.id);
  if (mode === "similar" && current) {
    const similar = candidates.filter((r) =>
      r.tags.some((t) => current.tags.includes(t)),
    );
    if (similar.length) candidates = similar;
  }
  if (!candidates.length) candidates = pool;
  return candidates[Math.floor(Math.random() * candidates.length)];
}

export function StudioPage() {
  const [mode, setMode] = useState<Mode>("mix");
  const [portrait, setPortrait] = useState<ReferenceItem | null>(LIBRARY.portrait[0]);
  const [outfit, setOutfit] = useState<ReferenceItem | null>(LIBRARY.outfit[0]);
  const [pose, setPose] = useState<ReferenceItem | null>(LIBRARY.pose[0]);
  const [modes, setModes] = useState<Record<RefKind, ShuffleMode>>({
    portrait: "similar",
    outfit: "similar",
    pose: "similar",
  });
  const [extras, setExtras] = useState<ExtraRef[]>([]);
  const [collage, setCollage] = useState(false);

  const fileRef = useRef<HTMLInputElement>(null);

  const setters: Record<RefKind, (v: ReferenceItem | null) => void> = {
    portrait: setPortrait,
    outfit: setOutfit,
    pose: setPose,
  };
  const values: Record<RefKind, ReferenceItem | null> = { portrait, outfit, pose };

  function shuffle(kind: RefKind) {
    setters[kind](pick(kind, values[kind], modes[kind]));
  }

  function randomAll() {
    const kinds: RefKind[] = mode === "mix" ? ["portrait", "outfit", "pose"] : ["portrait", "pose"];
    kinds.forEach((k) => setters[k](pick(k, null, "any")));
    if (mode === "sheet") setOutfit(null);
  }

  function setModeFor(kind: RefKind, m: ShuffleMode) {
    setModes((prev) => ({ ...prev, [kind]: m }));
  }

  function addExtra(src: string, name: string) {
    setExtras((prev) => [...prev, { id: `${Date.now()}-${Math.random()}`, src, name }]);
  }

  function onFiles(files: FileList | null) {
    if (!files) return;
    Array.from(files)
      .filter((f) => f.type.startsWith("image/"))
      .forEach((f) => addExtra(URL.createObjectURL(f), f.name));
  }

  function onPaste(e: React.ClipboardEvent) {
    const items = e.clipboardData?.items;
    if (!items) return;
    for (const it of items) {
      if (it.type.startsWith("image/")) {
        const f = it.getAsFile();
        if (f) addExtra(URL.createObjectURL(f), f.name || "pasted");
      }
    }
  }

  function enterUrl() {
    const url = window.prompt("Paste an image URL");
    if (url) addExtra(url, url.split("/").pop() || "url");
  }

  const cards: RefKind[] = mode === "mix" ? ["portrait", "outfit", "pose"] : ["portrait", "pose"];

  return (
    <div className="mx-auto max-w-5xl px-4 py-8">
      <section className="rounded-3xl border border-white/8 bg-[#0d0d11] p-5 sm:p-6">
        <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <span className="flex h-7 w-7 items-center justify-center rounded-md bg-white/10 text-sm font-semibold text-white">
              1
            </span>
            <h2 className="text-xl font-semibold text-white">Reference image combo</h2>
          </div>

          <div className="flex gap-2">
            <button
              onClick={randomAll}
              className="flex h-9 items-center gap-2 rounded-xl border border-white/10 bg-[#131318] px-3 text-sm font-medium text-white/80 transition hover:border-white/20 hover:bg-white/5"
            >
              <DiceIcon className="h-4 w-4" />
              Random
            </button>
            <button
              onClick={() => setCollage(true)}
              className="flex h-9 items-center gap-2 rounded-xl border border-white/10 bg-[#131318] px-3 text-sm font-medium text-white/80 transition hover:border-white/20 hover:bg-white/5"
            >
              <CollageIcon className="h-4 w-4" />
              Reference collage
            </button>
          </div>
        </div>

        {/* Mode tabs */}
        <div className="mb-5 inline-flex rounded-2xl border border-white/10 bg-[#0e0e12] p-1">
          <TabButton active={mode === "mix"} onClick={() => setMode("mix")}>
            Mix &amp; Match (Portrait + Outfit + Pose)
          </TabButton>
          <TabButton active={mode === "sheet"} onClick={() => setMode("sheet")}>
            Character Sheet Mode (Card + Pose)
            <span className="ml-2 rounded bg-rose-500 px-1.5 py-0.5 text-[10px] font-bold text-white">
              NEW
            </span>
          </TabButton>
        </div>

        {/* Reference cards */}
        <div className={"grid gap-4 " + (mode === "mix" ? "md:grid-cols-3" : "md:grid-cols-2")}>
          {cards.map((kind) => (
            <ReferenceCard
              key={kind}
              kind={kind}
              item={values[kind]}
              mode={modes[kind]}
              onModeChange={(m) => setModeFor(kind, m)}
              onShuffle={() => shuffle(kind)}
              onRemove={() => setters[kind](null)}
            />
          ))}
        </div>

        {/* Extra uploaded references */}
        {extras.length > 0 && (
          <div className="mt-4 flex flex-wrap gap-2">
            {extras.map((x) => (
              <div key={x.id} className="group relative h-16 w-16 overflow-hidden rounded-lg border border-white/10">
                <img src={x.src} alt={x.name} className="h-full w-full object-cover" />
                <button
                  onClick={() => setExtras((p) => p.filter((e) => e.id !== x.id))}
                  className="absolute inset-0 flex items-center justify-center bg-black/60 text-xs text-white opacity-0 transition group-hover:opacity-100"
                >
                  Remove
                </button>
              </div>
            ))}
          </div>
        )}

        {/* Add reference dropzone */}
        <div
          onPaste={onPaste}
          onDragOver={(e) => e.preventDefault()}
          onDrop={(e) => {
            e.preventDefault();
            onFiles(e.dataTransfer.files);
          }}
          className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-dashed border-white/12 bg-[#0e0e12] px-4 py-4 text-sm text-white/45"
        >
          <button
            onClick={() => fileRef.current?.click()}
            className="flex items-center gap-2 text-left hover:text-white/70"
          >
            <ImagePlusIcon className="h-5 w-5 shrink-0" />
            <span>
              Add additional reference image: click to upload, drag an image here, or press
              Ctrl+V / ⌘V to paste
            </span>
          </button>
          <button
            onClick={enterUrl}
            className="flex shrink-0 items-center gap-2 rounded-lg px-2 py-1 hover:text-white/70"
          >
            <LinkIcon className="h-4 w-4" />
            Enter image URL
          </button>
          <input
            ref={fileRef}
            type="file"
            accept="image/*"
            multiple
            className="hidden"
            onChange={(e) => onFiles(e.target.files)}
          />
        </div>
      </section>

      <div className="mt-6">
        <GenerationPanel portrait={portrait} outfit={mode === "mix" ? outfit : null} pose={pose} />
      </div>

      {collage && (
        <CollageModal
          portrait={portrait}
          outfit={mode === "mix" ? outfit : null}
          pose={pose}
          onClose={() => setCollage(false)}
        />
      )}
    </div>
  );
}

function TabButton({
  active,
  onClick,
  children,
}: {
  active: boolean;
  onClick: () => void;
  children: React.ReactNode;
}) {
  return (
    <button
      onClick={onClick}
      className={
        "flex items-center rounded-xl px-4 py-2 text-sm font-medium transition " +
        (active ? "bg-white/12 text-white" : "text-white/55 hover:text-white/80")
      }
    >
      {children}
    </button>
  );
}
