/**
 * Document look-and-feel options. Fonts are self-hosted via @fontsource (see index.css).
 * `scale` evens out optical size: handwriting faces run small, printed faces run large.
 */
export const FONTS = [
  { name: "IM Fell English", scale: 0.8, label: "IM Fell English (printed)" },
  { name: "Cinzel", scale: 0.68, label: "Cinzel (engraved capitals)" },
  { name: "Charm", scale: 1, label: "Charm (handwritten)" },
  { name: "Quintessential", scale: 0.95, label: "Quintessential" },
  { name: "Felipa", scale: 1, label: "Felipa" },
  { name: "Parisienne", scale: 1, label: "Parisienne" },
  { name: "Jim Nightshade", scale: 1, label: "Jim Nightshade" },
  { name: "Niconne", scale: 1.05, label: "Niconne" },
] as const;
export type FontName = (typeof FONTS)[number]["name"];

export function fontScale(name: string): number {
  return FONTS.find((f) => f.name === name)?.scale ?? 1;
}

/** id 0 is the generated Genesis chart paper; the rest are the original parchment images. */
export const PARCHMENTS = [
  { id: 0, label: "Genesis chart paper", src: null },
  { id: 1, label: "Parchment 1", src: "img/parchment.png" },
  { id: 2, label: "Parchment 2", src: "img/parchment2.png" },
  { id: 3, label: "Parchment 3", src: "img/parchment3.png" },
  { id: 4, label: "Parchment 4", src: "img/parchment4.png" },
  { id: 5, label: "Parchment 5", src: "img/parchment5.png" },
] as const;

/** "genesis" is the generated compass border; numbered frames are the original images. */
export const FRAMES = [
  { id: 6, label: "Genesis compass border", src: null },
  { id: 0, label: "None", src: null },
  { id: 1, label: "Frame 1", src: "img/frame1.png" },
  { id: 2, label: "Frame 2", src: "img/frame2.png" },
  { id: 3, label: "Frame 3", src: "img/frame3.png" },
  { id: 4, label: "Frame 4", src: "img/frame4.png" },
  { id: 5, label: "Frame 5", src: "img/frame5.png" },
] as const;
export const GENESIS_FRAME_ID = 6;

export const LOOT_ICONS = {
  gold: "img/gold.webp",
  doubloons: "img/doubloon.webp",
  ancientCoins: "img/ANCI.webp",
  fish: "img/FISH.webp",
  teaSaved: null, // drawn inline (TeaIcon)
  teaDumped: null,
} as const;

/** Page geometry shared by the preview, the paginator and the exporter. */
export const PAGE = {
  width: 816,
  height: 1190,
  padding: 72,
  footer: 50,
  /** deep indigo ink */
  ink: "#221a30",
  /** rust-orange accent ink for labels and rules */
  accentInk: "#9a4f1e",
  bodyFontSize: 30,
  bodyLineHeight: 1.45,
  titleFontSize: 62,
} as const;
