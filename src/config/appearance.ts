/**
 * Fonts are self-hosted via @fontsource (imported in index.css) so exports never
 * depend on Google Fonts loading in time.
 */
export const FONTS = ["Charm", "Quintessential", "Felipa", "Parisienne", "Jim Nightshade", "Niconne"] as const;
export type FontName = (typeof FONTS)[number];

export const PARCHMENTS = [
  { id: 1, label: "Parchment 1", src: "img/parchment.png" },
  { id: 2, label: "Parchment 2", src: "img/parchment2.png" },
  { id: 3, label: "Parchment 3", src: "img/parchment3.png" },
  { id: 4, label: "Parchment 4", src: "img/parchment4.png" },
  { id: 5, label: "Parchment 5", src: "img/parchment5.png" },
] as const;

export const FRAMES = [
  { id: 0, label: "None", src: null },
  { id: 1, label: "Frame 1", src: "img/frame1.png" },
  { id: 2, label: "Frame 2", src: "img/frame2.png" },
  { id: 3, label: "Frame 3", src: "img/frame3.png" },
  { id: 4, label: "Frame 4", src: "img/frame4.png" },
  { id: 5, label: "Frame 5", src: "img/frame5.png" },
] as const;

export const LOOT_ICONS = {
  gold: "img/gold.webp",
  doubloons: "img/doubloon.webp",
  ancientCoins: "img/ANCI.webp",
  fish: "img/FISH.webp",
} as const;

/** Page geometry shared by the preview, the paginator and the exporter. */
export const PAGE = {
  width: 816,
  height: 1190,
  padding: 64,
  footer: 50,
  ink: "#262626",
  bodyFontSize: 30,
  bodyLineHeight: 1.4,
} as const;
