import { create } from "zustand";
import { persist } from "zustand/middleware";
import { FONTS, FRAMES, PARCHMENTS, type FontName } from "../config/appearance";

/** Look-and-feel settings. Kept separate from log data so "Reset log" doesn't wipe them. */
export interface Appearance {
  titleFont: FontName;
  bodyFont: FontName;
  parchment: number;
  frame: number;
}

const defaults: Appearance = { titleFont: "Charm", bodyFont: "Charm", parchment: 1, frame: 1 };

export const useAppearance = create<Appearance & { update: (patch: Partial<Appearance>) => void }>()(
  persist(
    (set) => ({ ...defaults, update: (patch) => set(patch) }),
    {
      name: "genesis-tool:appearance",
      version: 1,
      partialize: ({ titleFont, bodyFont, parchment, frame }) => ({ titleFont, bodyFont, parchment, frame }),
      merge: (persisted, current) => {
        const p = (persisted ?? {}) as Partial<Appearance>;
        return {
          ...current,
          titleFont: FONTS.includes(p.titleFont as FontName) ? p.titleFont! : current.titleFont,
          bodyFont: FONTS.includes(p.bodyFont as FontName) ? p.bodyFont! : current.bodyFont,
          parchment: PARCHMENTS.some((x) => x.id === p.parchment) ? p.parchment! : current.parchment,
          frame: FRAMES.some((x) => x.id === p.frame) ? p.frame! : current.frame,
        };
      },
    },
  ),
);

export const fontStack = (font: string) => `'${font}', cursive`;
