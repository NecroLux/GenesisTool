/** Pure roster logic — matching and merging sailors. No React, fully unit-tested. */
import { normalizeRank, rankTier } from "../../config/ranks";
import { uid } from "../../lib/format";

export interface Sailor {
  id: string;
  rank: string;
  name: string;
  discordId: string;
  /** Hosts are offered in the host dropdown on the log page */
  host: boolean;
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
      rank: normalizeRank(clean(input.rank)) || existing.rank,
      discordId: digits(input.discordId ?? "") || existing.discordId,
      host: input.host ?? existing.host,
    };
    return { roster: roster.map((s) => (s.id === existing.id ? updated : s)), sailor: updated };
  }
  const sailor: Sailor = {
    id: uid(),
    name: clean(input.name),
    rank: normalizeRank(clean(input.rank)),
    discordId: digits(input.discordId ?? ""),
    host: input.host ?? false,
  };
  return { roster: [...roster, sailor], sailor };
}

/**
 * Add the built-in hosts. A host already on the roster (same Discord ID) is just marked as a host;
 * their saved name and rank are kept.
 */
export function seedHosts(roster: Sailor[], hosts: { rank: string; name: string; discordId: string }[]): Sailor[] {
  let out = roster;
  for (const h of hosts) {
    const existing = out.find((s) => digits(s.discordId) === digits(h.discordId));
    out = existing
      ? out.map((s) => (s === existing ? { ...s, host: true } : s))
      : upsertSailor(out, { ...h, host: true }).roster;
  }
  return out;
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
      rank: normalizeRank(String(x.rank ?? "")),
      discordId: String(x.discordId ?? ""),
      host: x.host === true,
    }))
    .filter((x) => x.name);
}
