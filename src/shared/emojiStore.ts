import { create } from "zustand";
import { persist } from "zustand/middleware";
import { DEFAULT_EMOJI_SETTINGS, type EmojiSettings } from "../config/emojis";

interface Actions {
  setShip: (code: string) => void;
  setLoot: (key: keyof EmojiSettings["loot"], code: string) => void;
  setRole: (role: string, code: string) => void;
  setRank: (rank: string, code: string) => void;
  saveQuick: (code: string) => void;
  removeQuick: (code: string) => void;
  resetDefaults: () => void;
}

const str = (v: unknown, d: string) => (typeof v === "string" ? v : d);
/** Carry an insignia saved for the old Able Seaman/Seawoman ranks over to Able. */
const withAble = (v: unknown) => {
  const m = { ...((v ?? {}) as Record<string, unknown>) };
  if (typeof m.Able !== "string" || !m.Able) m.Able = m["Able Seaman"] || m["Able Seawoman"] || "";
  return m;
};
const strMap = (v: unknown, d: Record<string, string>) =>
  Object.fromEntries(Object.entries(d).map(([k, def]) => [k, str((v as Record<string, unknown> | undefined)?.[k], def)]));

/** Discord emoji settings shared by the log and commendation message builders. */
export const useEmojis = create<EmojiSettings & Actions>()(
  persist(
    (set) => ({
      ...DEFAULT_EMOJI_SETTINGS,
      setShip: (code) => set({ ship: code }),
      setLoot: (key, code) => set((s) => ({ loot: { ...s.loot, [key]: code } })),
      setRole: (role, code) => set((s) => ({ roles: { ...s.roles, [role]: code } })),
      setRank: (rank, code) => set((s) => ({ ranks: { ...s.ranks, [rank]: code } })),
      saveQuick: (code) => set((s) => ({ quick: s.quick.includes(code) ? s.quick : [...s.quick, code] })),
      removeQuick: (code) => set((s) => ({ quick: s.quick.filter((c) => c !== code) })),
      resetDefaults: () => set((s) => ({ ...DEFAULT_EMOJI_SETTINGS, quick: s.quick })),
    }),
    {
      name: "genesis-tool:emojis",
      version: 1,
      partialize: ({ ship, loot, roles, ranks, quick }) => ({ ship, loot, roles, ranks, quick }),
      merge: (persisted, current) => {
        const p = (persisted ?? {}) as Partial<EmojiSettings>;
        const d = DEFAULT_EMOJI_SETTINGS;
        return {
          ...current,
          ship: str(p.ship, d.ship),
          loot: strMap(p.loot, d.loot) as EmojiSettings["loot"],
          roles: strMap(p.roles, d.roles),
          ranks: strMap(withAble(p.ranks), d.ranks),
          quick: Array.isArray(p.quick) ? p.quick.filter((c): c is string => typeof c === "string") : [],
        };
      },
    },
  ),
);

/** Plain snapshot (no actions) for the pure message formatters. */
export function emojiSnapshot(): EmojiSettings {
  const { ship, loot, roles, ranks, quick } = useEmojis.getState();
  return { ship, loot, roles, ranks, quick };
}
