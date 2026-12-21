import { create } from "zustand";
import { persist } from "zustand/middleware";
import { FONTS, FRAMES, GENESIS_FRAME_ID, PARCHMENTS, type FontName } from "../config/appearance";

/** Look-and-feel settings. Kept separate from log data so "Reset log" doesn't wipe them. */
export interface Appearance {
  titleFont: FontName;
  bodyFont: FontName;
  parchment: number;
  frame: number;
}

export const DEFAULT_APPEARANCE: Appearance = { titleFont: "Cinzel", bodyFont: "IM Fell English", parchment: 0, frame: GENESIS_FRAME_ID };

const isFont = (v: unknown): v is FontName => FONTS.some((f) => f.name === v);

export const useAppearance = create<Appearance & { update: (patch: Partial<Appearance>) => void; restoreDefaults: () => void }>()(
  persist(
    (set) => ({ ...DEFAULT_APPEARANCE, update: (patch) => set(patch), restoreDefaults: () => set(DEFAULT_APPEARANCE) }),
    {
      name: "genesis-tool:appearance",
      // v2: Genesis restyle — move everyone onto the new defaults once.
      version: 2,
      migrate: () => DEFAULT_APPEARANCE,
      partialize: ({ titleFont, bodyFont, parchment, frame }) => ({ titleFont, bodyFont, parchment, frame }),
      merge: (persisted, current) => {
        const p = (persisted ?? {}) as Partial<Appearance>;
        return {
          ...current,
          titleFont: isFont(p.titleFont) ? p.titleFont : current.titleFont,
          bodyFont: isFont(p.bodyFont) ? p.bodyFont : current.bodyFont,
          parchment: PARCHMENTS.some((x) => x.id === p.parchment) ? p.parchment! : current.parchment,
          frame: FRAMES.some((x) => x.id === p.frame) ? p.frame! : current.frame,
        };
      },
    },
  ),
);

export const fontStack = (font: string) => `'${font}', Georgia, serif`;
