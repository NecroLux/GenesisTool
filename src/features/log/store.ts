import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";
import { normalizeRole } from "../../config/roles";
import { DEFAULT_SHIP_ID } from "../../config/ships";
import { uid } from "../../lib/format";
import type { CrewMember, Dive, LogData, LogEvent } from "./types";

export const emptyCrewMember = (): CrewMember => ({ id: uid(), rank: "", name: "", discordId: "", role: "", isRep: false });

export const defaultLog = (): LogData => ({
  mode: "patrol",
  shipId: DEFAULT_SHIP_ID,
  voyageNumber: "",
  crew: [emptyCrewMember()],
  hostId: "",
  body: "",
  tagline: "",
  events: [],
  startGold: "",
  endGold: "",
  goldEarnedOverride: null,
  doubloons: "",
  ancientCoins: "",
  fish: "",
  teaSaved: "",
  teaDumped: "",
  ourTeam: "Athena",
  dives: [],
});

interface LogActions {
  set: <K extends keyof LogData>(key: K, value: LogData[K]) => void;
  load: (data: LogData) => void;
  reset: () => void;

  addCrew: () => void;
  /** Add a crew row pre-filled from a roster sailor (fills a blank last row instead of appending). */
  addCrewFromSailor: (s: { id: string; rank: string; name: string; discordId: string; role: string; emoji?: string }) => void;
  updateCrew: (id: string, patch: Partial<CrewMember>) => void;
  removeCrew: (id: string) => void;

  addEvent: () => void;
  updateEvent: (id: string, patch: Partial<LogEvent>) => void;
  removeEvent: (id: string) => void;

  setOurTeam: (team: LogData["ourTeam"]) => void;
  addDive: () => void;
  updateDive: (id: string, patch: Partial<Dive>) => void;
  removeDive: (id: string) => void;
}

export type LogStore = LogData & LogActions;

const STORAGE_KEY = "genesis-tool:log";
const STORAGE_VERSION = 1;

export const useLogStore = create<LogStore>()(
  persist(
    (set) => ({
      ...defaultLog(),

      set: (key, value) => set({ [key]: value } as Partial<LogData>),
      load: (data) => set({ ...defaultLog(), ...data }),
      reset: () => set(defaultLog()),

      addCrew: () => set((s) => ({ crew: [...s.crew, emptyCrewMember()] })),
      addCrewFromSailor: (sailor) =>
        set((s) => {
          const row: CrewMember = { id: uid(), sailorId: sailor.id, rank: sailor.rank, name: sailor.name, discordId: sailor.discordId, role: sailor.role, isRep: false, emoji: sailor.emoji || undefined };
          const last = s.crew.at(-1);
          const lastBlank = last && !last.name.trim() && !last.rank && !last.discordId.trim() && !last.role;
          return { crew: lastBlank ? [...s.crew.slice(0, -1), row] : [...s.crew, row] };
        }),
      updateCrew: (id, patch) => set((s) => ({ crew: s.crew.map((c) => (c.id === id ? { ...c, ...patch } : c)) })),
      removeCrew: (id) =>
        set((s) => ({ crew: s.crew.filter((c) => c.id !== id), hostId: s.hostId === id ? "" : s.hostId })),

      addEvent: () => set((s) => ({ events: [...s.events, { id: uid(), count: 1, text: "", icons: "" }] })),
      updateEvent: (id, patch) => set((s) => ({ events: s.events.map((e) => (e.id === id ? { ...e, ...patch } : e)) })),
      removeEvent: (id) => set((s) => ({ events: s.events.filter((e) => e.id !== id) })),

      setOurTeam: (team) => set((s) => ({ ourTeam: team, dives: s.dives.map((d) => ({ ...d, ourTeam: team })) })),
      addDive: () =>
        set((s) => ({
          dives: [
            ...s.dives,
            { id: uid(), ourTeam: s.ourTeam, enemyTeam: s.ourTeam === "Athena" ? "Reaper" : "Athena", outcome: "win", notes: "" },
          ],
        })),
      updateDive: (id, patch) => set((s) => ({ dives: s.dives.map((d) => (d.id === id ? { ...d, ...patch } : d)) })),
      removeDive: (id) => set((s) => ({ dives: s.dives.filter((d) => d.id !== id) })),
    }),
    {
      name: STORAGE_KEY,
      version: STORAGE_VERSION,
      storage: createJSONStorage(() => localStorage),
      // Only persist data, never actions.
      partialize: (s): LogData => {
        const data = defaultLog();
        for (const k of Object.keys(data) as (keyof LogData)[]) (data as unknown as Record<string, unknown>)[k] = s[k];
        return data;
      },
      // Any saved state (old version, partial, or hand-edited) is merged over fresh defaults,
      // so a missing or malformed field can never crash the UI.
      merge: (persisted, current) => ({ ...current, ...sanitize(persisted) }),
      migrate: (persisted) => persisted as LogData,
    },
  ),
);

/** Keep only keys whose type matches the default; drop anything else. */
export function sanitize(input: unknown): Partial<LogData> {
  if (!input || typeof input !== "object") return {};
  const defaults = defaultLog() as unknown as Record<string, unknown>;
  const out: Record<string, unknown> = {};
  // v0.2 had a single "tea" field: carry it over as tea saved
  const legacy = input as Record<string, unknown>;
  if (typeof legacy.tea === "string" && legacy.teaSaved === undefined) out.teaSaved = legacy.tea;
  for (const [k, v] of Object.entries(input as Record<string, unknown>)) {
    if (!(k in defaults)) continue;
    const d = defaults[k];
    const ok =
      k === "goldEarnedOverride" ? v === null || typeof v === "string"
      : Array.isArray(d) ? Array.isArray(v)
      : typeof v === typeof d;
    if (ok) out[k] = v;
  }
  if (Array.isArray(out.crew)) out.crew = (out.crew as CrewMember[]).map((c) => ({ ...c, role: normalizeRole(String(c?.role ?? "")) }));
  return out as Partial<LogData>;
}
