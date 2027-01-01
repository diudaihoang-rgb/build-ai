// Fully-offline SVG placeholder generators.
// Everything renders locally as a data: URI — no network, no real image library.

function encode(svg: string): string {
  return `data:image/svg+xml;utf8,${encodeURIComponent(svg.trim())}`;
}

// Deterministic tiny hash → used to vary colors per reference id.
function hash(seed: string): number {
  let h = 2166136261;
  for (let i = 0; i < seed.length; i++) {
    h ^= seed.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

function hue(seed: string, spread = 360, base = 0): number {
  return base + (hash(seed) % spread);
}

/** Portrait reference: head + shoulders silhouette on a soft gradient. */
export function portraitThumb(id: string): string {
  const h = hue(id);
  return encode(`
<svg xmlns="http://www.w3.org/2000/svg" width="200" height="200" viewBox="0 0 200 200">
  <defs>
    <linearGradient id="bg" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="hsl(${h},35%,42%)"/>
      <stop offset="1" stop-color="hsl(${(h + 40) % 360},40%,22%)"/>
    </linearGradient>
  </defs>
  <rect width="200" height="200" fill="url(#bg)"/>
  <g transform="translate(100,118)">
    <path d="M-62,62 C-62,18 -34,2 0,2 C34,2 62,18 62,62 Z" fill="hsla(${h},20%,92%,0.92)"/>
    <circle cx="0" cy="-30" r="34" fill="hsla(${h},20%,95%,0.95)"/>
    <path d="M-36,-34 C-36,-66 36,-66 36,-34 C36,-48 -36,-48 -36,-34 Z" fill="hsl(${(h + 200) % 360},30%,18%)"/>
  </g>
</svg>`);
}

/** Outfit reference: clothed full-body silhouette on a light/tan studio sweep. */
export function outfitThumb(id: string): string {
  const h = hue(id, 60, 20); // warm tones
  return encode(`
<svg xmlns="http://www.w3.org/2000/svg" width="200" height="280" viewBox="0 0 200 280">
  <rect width="200" height="280" fill="hsl(${h},28%,82%)"/>
  <rect y="190" width="200" height="90" fill="hsl(${h},22%,74%)"/>
  <g transform="translate(100,40)" fill="hsl(${h},30%,46%)">
    <circle cx="0" cy="6" r="15" fill="hsl(${h},25%,60%)"/>
    <path d="M-26,24 L26,24 L34,120 L-34,120 Z"/>
    <rect x="-16" y="118" width="14" height="96" rx="6"/>
    <rect x="2" y="118" width="14" height="96" rx="6"/>
    <rect x="-34" y="30" width="12" height="78" rx="6"/>
    <rect x="22" y="30" width="12" height="78" rx="6"/>
  </g>
</svg>`);
}

/** Pose reference: white mannequin / depth-map line figure. */
export function poseThumb(id: string, depth = false): string {
  const bg = depth ? "#1d1f26" : "#f4f5f7";
  const body = depth ? "hsl(210,60%,62%)" : "#c9cdd6";
  const joint = depth ? "hsl(210,80%,78%)" : "#8b93a3";
  const r = hash(id) % 20;
  return encode(`
<svg xmlns="http://www.w3.org/2000/svg" width="200" height="200" viewBox="0 0 200 200">
  <rect width="200" height="200" fill="${bg}"/>
  <g transform="translate(100,40) rotate(${r - 10})" stroke="${body}" stroke-width="12" stroke-linecap="round" fill="none">
    <path d="M0,0 L0,70"/>
    <path d="M0,18 L-38,50"/>
    <path d="M0,18 L40,44"/>
    <path d="M0,70 L-26,128"/>
    <path d="M0,70 L30,126"/>
  </g>
  <g transform="translate(100,40) rotate(${r - 10})" fill="${joint}">
    <circle cx="0" cy="-16" r="15"/>
    <circle cx="0" cy="18" r="6"/>
    <circle cx="0" cy="70" r="7"/>
    <circle cx="-38" cy="50" r="6"/>
    <circle cx="40" cy="44" r="6"/>
    <circle cx="-26" cy="128" r="6"/>
    <circle cx="30" cy="126" r="6"/>
  </g>
</svg>`);
}

/** Mock generated result: abstract character card seeded by the combo. */
export function generatedImage(seed: string, label: string): string {
  const h = hue(seed);
  const h2 = (h + 150) % 360;
  const safeLabel = label
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .slice(0, 42);
  return encode(`
<svg xmlns="http://www.w3.org/2000/svg" width="512" height="640" viewBox="0 0 512 640">
  <defs>
    <linearGradient id="g" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="hsl(${h},45%,30%)"/>
      <stop offset="1" stop-color="hsl(${h2},50%,18%)"/>
    </linearGradient>
    <radialGradient id="glow" cx="0.5" cy="0.38" r="0.6">
      <stop offset="0" stop-color="hsla(${h},60%,70%,0.55)"/>
      <stop offset="1" stop-color="hsla(${h},60%,70%,0)"/>
    </radialGradient>
  </defs>
  <rect width="512" height="640" fill="url(#g)"/>
  <rect width="512" height="640" fill="url(#glow)"/>
  <g transform="translate(256,300)">
    <path d="M-120,340 C-120,170 -66,120 0,120 C66,120 120,170 120,340 Z" fill="hsla(0,0%,100%,0.14)"/>
    <circle cx="0" cy="40" r="78" fill="hsla(0,0%,100%,0.2)"/>
  </g>
  <text x="256" y="600" text-anchor="middle" font-family="sans-serif" font-size="22"
        fill="hsla(0,0%,100%,0.8)">${safeLabel}</text>
  <text x="256" y="628" text-anchor="middle" font-family="monospace" font-size="13"
        fill="hsla(0,0%,100%,0.45)">mock · seed ${hash(seed).toString(16).slice(0, 6)}</text>
</svg>`);
}
