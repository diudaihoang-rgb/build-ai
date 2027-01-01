import type { ReferenceItem, RefKind } from "../data/references";
import { CloseIcon, DiceIcon, ChevronDownIcon } from "./icons";

export type ShuffleMode = "similar" | "any";

const KIND_LABEL: Record<RefKind, string> = {
  portrait: "Portrait",
  outfit: "Outfit",
  pose: "Pose",
};

interface Props {
  item: ReferenceItem | null;
  kind: RefKind;
  mode: ShuffleMode;
  onModeChange: (m: ShuffleMode) => void;
  onShuffle: () => void;
  onRemove: () => void;
}

export function ReferenceCard({
  item,
  kind,
  mode,
  onModeChange,
  onShuffle,
  onRemove,
}: Props) {
  return (
    <div className="flex flex-col rounded-2xl border border-white/8 bg-[#131318] p-3">
      <div className="flex items-start gap-3">
        <div className="h-14 w-14 shrink-0 overflow-hidden rounded-lg bg-black/40">
          {item ? (
            <img src={item.thumb} alt={item.title} className="h-full w-full object-cover" />
          ) : (
            <div className="h-full w-full" />
          )}
        </div>

        <div className="min-w-0 flex-1">
          <div className="mb-1 flex items-center gap-2">
            <span className="text-sm font-medium text-white/80">{KIND_LABEL[kind]}</span>
            {kind === "pose" && item && (
              <>
                <Badge active>Mannequin</Badge>
                {item.depth && <Badge>Depth</Badge>}
              </>
            )}
          </div>
          <p className="line-clamp-2 text-[15px] font-semibold leading-snug text-white">
            {item ? item.title : "— empty —"}
          </p>
        </div>

        <button
          onClick={onRemove}
          disabled={!item}
          aria-label={`Clear ${KIND_LABEL[kind]}`}
          className="shrink-0 rounded-md p-1 text-white/40 transition hover:bg-white/5 hover:text-white/80 disabled:opacity-30"
        >
          <CloseIcon className="h-4 w-4" />
        </button>
      </div>

      <div className="mt-3 h-px bg-white/6" />

      <div className="mt-3 grid grid-cols-2 gap-2">
        <div className="relative">
          <select
            value={mode}
            onChange={(e) => onModeChange(e.target.value as ShuffleMode)}
            className="h-10 w-full cursor-pointer appearance-none rounded-xl border border-white/10 bg-[#0e0e12] px-3 pr-8 text-sm text-white/80 outline-none transition hover:border-white/20 focus:border-white/30"
          >
            <option value="similar">Similar</option>
            <option value="any">Any</option>
          </select>
          <ChevronDownIcon className="pointer-events-none absolute right-2.5 top-1/2 h-4 w-4 -translate-y-1/2 text-white/40" />
        </div>

        <button
          onClick={onShuffle}
          className="flex h-10 items-center justify-center gap-2 rounded-xl border border-white/10 bg-[#0e0e12] text-sm font-medium text-white/85 transition hover:border-white/20 hover:bg-white/5"
        >
          <DiceIcon className="h-4 w-4" />
          Shuffle
        </button>
      </div>
    </div>
  );
}

function Badge({ children, active }: { children: React.ReactNode; active?: boolean }) {
  return (
    <span
      className={
        "rounded-md px-1.5 py-0.5 text-[11px] font-medium " +
        (active ? "bg-white/12 text-white/85" : "bg-white/5 text-white/55")
      }
    >
      {children}
    </span>
  );
}
