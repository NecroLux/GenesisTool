import { create } from "zustand";
import { persist } from "zustand/middleware";
import { normalizeRank } from "../../config/ranks";
import { upsertSailor, type Sailor, type SailorInput } from "./roster";

interface RosterState {
  sailors: Sailor[];
  /** Insert or update a sailor; returns the saved record. */
  save: (input: SailorInput & { sailorId?: string }) => Sailor;
  update: (id: string, patch: Partial<Omit<Sailor, "id">>) => void;
  remove: (id: string) => void;
  importMany: (inputs: SailorInput[]) => number;
}

export const useRoster = create<RosterState>()(
  persist(
    (set, get) => ({
      sailors: [],
      save: (input) => {
        const { roster, sailor } = upsertSailor(get().sailors, input);
        set({ sailors: roster });
        return sailor;
      },
      update: (id, patch) => set((s) => ({ sailors: s.sailors.map((x) => (x.id === id ? { ...x, ...patch } : x)) })),
      remove: (id) => set((s) => ({ sailors: s.sailors.filter((x) => x.id !== id) })),
      importMany: (inputs) => {
        let roster = get().sailors;
        for (const i of inputs) roster = upsertSailor(roster, i).roster;
        set({ sailors: roster });
        return inputs.length;
      },
    }),
    {
      name: "genesis-tool:roster",
      version: 1,
      partialize: ({ sailors }) => ({ sailors }),
      merge: (persisted, current) => {
        const p = persisted as { sailors?: unknown } | undefined;
        const sailors = Array.isArray(p?.sailors)
          ? (p!.sailors as Partial<Sailor>[])
              .filter((s): s is Partial<Sailor> & Pick<Sailor, "id" | "name"> => !!s && typeof s.id === "string" && typeof s.name === "string")
              // Older saves also had role/notes/emoji; only the current fields are kept
              .map((s): Sailor => ({ id: s.id, name: s.name, rank: normalizeRank(s.rank ?? ""), discordId: s.discordId ?? "", host: s.host === true }))
          : [];
        return { ...current, sailors };
      },
    },
  ),
);
