import { useEffect, useRef, useState } from "react";
import type { ReferenceItem } from "../data/references";
import { CloseIcon } from "./icons";

interface Props {
  portrait: ReferenceItem | null;
  outfit: ReferenceItem | null;
  pose: ReferenceItem | null;
  onClose: () => void;
}

const W = 1800;
const H = 1200;

function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = reject;
    img.src = src;
  });
}

// Draw one labeled panel with the reference image "object-fit: cover".
function drawPanel(
  ctx: CanvasRenderingContext2D,
  img: HTMLImageElement | null,
  x: number,
  y: number,
  w: number,
  h: number,
  label: string,
) {
  ctx.fillStyle = "#131318";
  ctx.fillRect(x, y, w, h);
  if (img) {
    const scale = Math.max(w / img.width, h / img.height);
    const dw = img.width * scale;
    const dh = img.height * scale;
    ctx.save();
    ctx.beginPath();
    ctx.rect(x, y, w, h);
    ctx.clip();
    ctx.drawImage(img, x + (w - dw) / 2, y + (h - dh) / 2, dw, dh);
    ctx.restore();
  }
  // label chip
  ctx.fillStyle = "rgba(0,0,0,0.55)";
  ctx.fillRect(x, y + h - 56, w, 56);
  ctx.fillStyle = "#ffffff";
  ctx.font = "600 30px sans-serif";
  ctx.fillText(label, x + 20, y + h - 20);
}

export function CollageModal({ portrait, outfit, pose, onClose }: Props) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [url, setUrl] = useState<string>("");

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      const canvas = canvasRef.current;
      if (!canvas) return;
      const ctx = canvas.getContext("2d");
      if (!ctx) return;

      ctx.fillStyle = "#0b0b0e";
      ctx.fillRect(0, 0, W, H);

      const [pImg, oImg, zImg] = await Promise.all([
        portrait ? loadImage(portrait.thumb) : Promise.resolve(null),
        outfit ? loadImage(outfit.thumb) : Promise.resolve(null),
        pose ? loadImage(pose.thumb) : Promise.resolve(null),
      ]);
      if (cancelled) return;

      const gap = 30;
      const pad = 30;
      const panelW = (W - pad * 2 - gap * 2) / 3;
      const panelH = H - pad * 2;
      drawPanel(ctx, pImg, pad, pad, panelW, panelH, "Portrait");
      drawPanel(ctx, oImg, pad + panelW + gap, pad, panelW, panelH, "Outfit");
      drawPanel(ctx, zImg, pad + (panelW + gap) * 2, pad, panelW, panelH, "Pose");

      setUrl(canvas.toDataURL("image/png"));
    })();
    return () => {
      cancelled = true;
    };
  }, [portrait, outfit, pose]);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        className="w-full max-w-3xl rounded-2xl border border-white/10 bg-[#101015] p-5"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="mb-4 flex items-center justify-between">
          <h3 className="text-lg font-semibold text-white">Reference collage</h3>
          <button
            onClick={onClose}
            className="rounded-md p-1.5 text-white/50 hover:bg-white/5 hover:text-white"
          >
            <CloseIcon className="h-5 w-5" />
          </button>
        </div>

        <canvas ref={canvasRef} width={W} height={H} className="hidden" />
        {url ? (
          <img src={url} alt="collage" className="w-full rounded-xl border border-white/8" />
        ) : (
          <div className="flex h-64 items-center justify-center text-white/40">Composing…</div>
        )}

        <div className="mt-4 flex justify-end gap-2">
          <a
            href={url || "#"}
            download="reference-collage.png"
            className={
              "rounded-xl px-4 py-2 text-sm font-medium transition " +
              (url
                ? "bg-white text-black hover:bg-white/90"
                : "pointer-events-none bg-white/10 text-white/40")
            }
          >
            Download PNG · {W}×{H}
          </a>
        </div>
      </div>
    </div>
  );
}
