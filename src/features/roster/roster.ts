/** Pure roster logic — matching and merging sailors. No React, fully unit-tested. */
import { rankTier } from "../../config/ranks";
import { normalizeRole } from "../../config/roles";
import { uid } from "../../lib/format";

export interface Sailor {
  id: string;
  rank: string;
  name: string;
  discordId: string;
  /** Preferred role, pre-filled when added to a crew */
  role: string;
  notes: string;
  /** Emoji before this sailor in Discord logs (blank = ship emoji) */
  emoji: string;
}

export type SailorInput = Partial<Omit<Sailor, "id">> & { name: string };

const norm = (s: string) => s.trim().toLowerCase();
const digits = (s: string) => s.replace(/\D/g, "");

/** Find an existing sailor: by id, then Discord ID, then exact (case-insensitive) name. */
export function findSailor(roster: Sailor[], q: { sailorId?: string; discordId?: string; name?: string }): Sailor | undefined {
  if (q.sailorId) {
    const byId = roster.find((s) => s.id === q.sailorId);
    if (byId) return byId;
  }
  const d = digits(q.discordId ?? "");
  if (d) {
    const byDiscord = roster.find((s) => digits(s.discordId) === d);
    if (byDiscord) return byDiscord;
  }
  const n = norm(q.name ?? "");
  return n ? roster.find((s) => norm(s.name) === n) : undefined;
}

/** Insert or update. Blank incoming fields never overwrite saved ones. Returns the new roster and the sailor. */
export function upsertSailor(roster: Sailor[], input: SailorInput & { sailorId?: string }): { roster: Sailor[]; sailor: Sailor } {
  const clean = (v?: string) => (v ?? "").trim();
  const existing = findSailor(roster, { sailorId: input.sailorId, discordId: input.discordId, name: input.name });
  if (existing) {
    const updated: Sailor = {
      ...existing,
      name: clean(input.name) || existing.name,
      rank: clean(input.rank) || existing.rank,
      discordId: digits(input.discordId ?? "") || existing.discordId,
      role: clean(input.role) || existing.role,
      notes: input.notes !== undefined ? input.notes : existing.notes,
      emoji: clean(input.emoji) || existing.emoji,
    };
    return { roster: roster.map((s) => (s.id === existing.id ? updated : s)), sailor: updated };
  }
  const sailor: Sailor = {
    id: uid(),
    name: clean(input.name),
    rank: clean(input.rank),
    discordId: digits(input.discordId ?? ""),
    role: clean(input.role),
    notes: input.notes ?? "",
    emoji: clean(input.emoji),
  };
  return { roster: [...roster, sailor], sailor };
}

/** Is the given crew/recipient data already fully reflected in the roster? */
export function isSynced(roster: Sailor[], q: { sailorId?: string; name: string; rank?: string; discordId?: string }): boolean {
  const s = findSailor(roster, q);
  if (!s) return false;
  return (
    norm(s.name) === norm(q.name) &&
    (q.rank === undefined || !q.rank || s.rank === q.rank) &&
    (!digits(q.discordId ?? "") || digits(s.discordId) === digits(q.discordId ?? ""))
  );
}

/** Most senior first, then alphabetical. */
export function sortRoster(roster: Sailor[]): Sailor[] {
  return [...roster].sort((a, b) => rankTier(b.rank) - rankTier(a.rank) || a.name.localeCompare(b.name));
}

export function searchRoster(roster: Sailor[], query: string, excludeIds: string[] = []): Sailor[] {
  const q = norm(query);
  return sortRoster(roster)
    .filter((s) => !excludeIds.includes(s.id))
    .filter((s) => !q || norm(s.name).includes(q) || norm(s.rank).includes(q) || s.discordId.includes(q));
}

/** Parse an exported roster file; tolerant of missing fields, rejects anything without a name. */
export function parseRosterFile(json: string): SailorInput[] {
  const data = JSON.parse(json) as unknown;
  const list = Array.isArray(data) ? data : (data as { sailors?: unknown })?.sailors;
  if (!Array.isArray(list)) throw new Error("Not a roster file");
  return list
    .filter((x): x is Record<string, unknown> => !!x && typeof x === "object")
    .map((x) => ({
      name: String(x.name ?? "").trim(),
      rank: String(x.rank ?? ""),
      discordId: String(x.discordId ?? ""),
      role: normalizeRole(String(x.role ?? "")),
      notes: String(x.notes ?? ""),
      emoji: String(x.emoji ?? ""),
    }))
    .filter((x) => x.name);
}
