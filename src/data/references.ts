import { portraitThumb, outfitThumb, poseThumb } from "../lib/placeholder";

export type RefKind = "portrait" | "outfit" | "pose";

export interface ReferenceItem {
  id: string;
  kind: RefKind;
  title: string;
  tags: string[];
  /** Pose-only: whether the reference is a depth map vs. a plain mannequin. */
  depth?: boolean;
  thumb: string;
}

const portraitsRaw: Omit<ReferenceItem, "kind" | "thumb">[] = [
  { id: "p-01", title: "Tapered short cut (long nape, wispy bangs)", tags: ["short hair", "bangs", "soft"] },
  { id: "p-02", title: "Long wavy hair, center part", tags: ["long hair", "wavy"] },
  { id: "p-03", title: "Blunt bob, straight fringe", tags: ["bob", "fringe"] },
  { id: "p-04", title: "High ponytail, loose strands", tags: ["ponytail", "dynamic"] },
  { id: "p-05", title: "Braided crown, freckles", tags: ["braid", "freckles"] },
  { id: "p-06", title: "Undercut, sharp jawline", tags: ["undercut", "masc"] },
  { id: "p-07", title: "Curly shoulder-length, round face", tags: ["curly", "round"] },
  { id: "p-08", title: "Silver pixie, angular features", tags: ["pixie", "silver"] },
  { id: "p-09", title: "Space buns, soft cheeks", tags: ["buns", "cute", "round"] },
  { id: "p-10", title: "Slicked-back long hair, strong brows", tags: ["long hair", "bold"] },
  { id: "p-11", title: "Shaggy mullet, freckled nose", tags: ["mullet", "freckles"] },
  { id: "p-12", title: "Half-up half-down, gentle waves", tags: ["half-up", "wavy", "soft"] },
  { id: "p-13", title: "Shaved sides, top knot", tags: ["undercut", "knot", "masc"] },
  { id: "p-14", title: "Finger waves, vintage glam", tags: ["vintage", "glam"] },
];

const outfitsRaw: Omit<ReferenceItem, "kind" | "thumb">[] = [
  { id: "o-01", title: "Ribbon knit mini dress · brown tights · loafers", tags: ["knit", "dress", "casual"] },
  { id: "o-02", title: "Oversized hoodie · cargo pants · sneakers", tags: ["street", "relaxed"] },
  { id: "o-03", title: "Tailored blazer · pleated skirt · heels", tags: ["formal", "office"] },
  { id: "o-04", title: "Denim jacket · white tee · straight jeans", tags: ["denim", "everyday"] },
  { id: "o-05", title: "Trench coat · turtleneck · ankle boots", tags: ["autumn", "layered"] },
  { id: "o-06", title: "Summer slip dress · sandals", tags: ["summer", "light"] },
  { id: "o-07", title: "Athleisure set · windbreaker", tags: ["sport", "active"] },
  { id: "o-08", title: "Vintage cardigan · corduroy trousers", tags: ["vintage", "cozy"] },
  { id: "o-09", title: "Leather jacket · band tee · combat boots", tags: ["edgy", "street"] },
  { id: "o-10", title: "Silk blouse · wide-leg trousers", tags: ["formal", "elegant"] },
  { id: "o-11", title: "Puffer coat · beanie · snow boots", tags: ["winter", "layered"] },
  { id: "o-12", title: "Linen shirt · chino shorts · espadrilles", tags: ["summer", "casual"] },
  { id: "o-13", title: "Sequined evening gown · heels", tags: ["formal", "glam"] },
  { id: "o-14", title: "Overalls · striped long-sleeve", tags: ["everyday", "cozy"] },
  { id: "o-15", title: "Kimono robe · obi sash", tags: ["traditional", "layered"] },
  { id: "o-16", title: "Racing jumpsuit · utility belt", tags: ["sport", "active", "edgy"] },
];

const posesRaw: Omit<ReferenceItem, "kind" | "thumb">[] = [
  { id: "z-01", title: "M-shape open legs (seated, hands on knees)", tags: ["seated", "relaxed"], depth: true },
  { id: "z-02", title: "Standing contrapposto, weight on one leg", tags: ["standing", "classic"] },
  { id: "z-03", title: "Walking stride, mid-step", tags: ["dynamic", "walk"], depth: true },
  { id: "z-04", title: "Arms crossed, confident stance", tags: ["standing", "confident"] },
  { id: "z-05", title: "Crouched, looking up", tags: ["crouch", "low angle"], depth: true },
  { id: "z-06", title: "Hand on hip, head tilted", tags: ["standing", "casual"] },
  { id: "z-07", title: "Reaching upward, full extension", tags: ["dynamic", "reach"] },
  { id: "z-08", title: "Leaning on wall, relaxed", tags: ["lean", "chill"], depth: true },
  { id: "z-09", title: "Mid-jump, knees tucked", tags: ["dynamic", "jump"], depth: true },
  { id: "z-10", title: "Kneeling, hands clasped", tags: ["kneel", "calm"] },
  { id: "z-11", title: "Back turned, glance over shoulder", tags: ["back", "subtle"] },
  { id: "z-12", title: "Sitting cross-legged on floor", tags: ["seated", "relaxed", "low angle"] },
  { id: "z-13", title: "Running full tilt, arms pumping", tags: ["dynamic", "run"], depth: true },
  { id: "z-14", title: "Arms raised in victory", tags: ["dynamic", "confident", "reach"] },
  { id: "z-15", title: "Lying on side, propped on elbow", tags: ["reclined", "relaxed"], depth: true },
  { id: "z-16", title: "Dramatic spin, fabric flaring", tags: ["dynamic", "spin"] },
];

function build(
  kind: RefKind,
  raw: Omit<ReferenceItem, "kind" | "thumb">[],
): ReferenceItem[] {
  return raw.map((r) => ({
    ...r,
    kind,
    thumb:
      kind === "portrait"
        ? portraitThumb(r.id)
        : kind === "outfit"
          ? outfitThumb(r.id)
          : poseThumb(r.id, r.depth),
  }));
}

export const PORTRAITS = build("portrait", portraitsRaw);
export const OUTFITS = build("outfit", outfitsRaw);
export const POSES = build("pose", posesRaw);

export const LIBRARY: Record<RefKind, ReferenceItem[]> = {
  portrait: PORTRAITS,
  outfit: OUTFITS,
  pose: POSES,
};

export const STYLE_PRESETS = [
  "Default",
  "Anime",
  "Semi-real",
  "Photographic",
  "Watercolor",
  "3D render",
  "Line art",
  "Cyberpunk",
  "Oil painting",
  "Pixel art",
  "Storybook",
  "Noir",
] as const;

export type StylePreset = (typeof STYLE_PRESETS)[number];
