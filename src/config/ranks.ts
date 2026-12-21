/**
 * Ranks in ascending seniority. Variants that share a seniority (e.g. Seaman/Seawoman)
 * share a tier so sorting treats them equally.
 */
export const RANKS = [
  { name: "Recruit", tier: 0 },
  { name: "Apprentice", tier: 1 },
  { name: "Seaman", tier: 2 },
  { name: "Seawoman", tier: 2 },
  { name: "Marine", tier: 3 },
  { name: "Lance Corporal", tier: 4 },
  { name: "Able", tier: 5 },
  { name: "Corporal", tier: 6 },
  { name: "Junior Petty Officer", tier: 7 },
  { name: "Staff Sergeant", tier: 8 },
  { name: "Petty Officer", tier: 9 },
  { name: "Gunnery Sergeant", tier: 10 },
  { name: "Chief Petty Officer", tier: 11 },
  { name: "Master Sergeant", tier: 12 },
  { name: "Senior Chief Petty Officer", tier: 13 },
  { name: "Second Lieutenant", tier: 14 },
  { name: "Midshipman", tier: 15 },
  { name: "Midshipwoman", tier: 15 },
  { name: "Marine Captain", tier: 16 },
  { name: "Lieutenant", tier: 17 },
  { name: "Major", tier: 18 },
  { name: "Lieutenant Commander", tier: 19 },
  { name: "Lieutenant Colonel", tier: 20 },
  { name: "Commander", tier: 21 },
  { name: "Colonel", tier: 22 },
  { name: "Captain", tier: 23 },
  { name: "Brigadier General", tier: 24 },
  { name: "Commodore", tier: 25 },
  { name: "Major General", tier: 26 },
  { name: "Rear Admiral", tier: 27 },
  { name: "Vice Admiral", tier: 28 },
  { name: "Admiral", tier: 29 },
] as const;

export type RankName = (typeof RANKS)[number]["name"];

const tierByName = new Map<string, number>(RANKS.map((r) => [r.name, r.tier]));

/** Seniority tier for a rank; unknown/empty ranks sort lowest. */
export function rankTier(rank: string): number {
  return tierByName.get(rank) ?? -1;
}

/** Older saves used "Able Seaman"/"Able Seawoman"; the Genesis now uses a single "Able" rank. */
export function normalizeRank(rank: string): string {
  return rank === "Able Seaman" || rank === "Able Seawoman" ? "Able" : rank;
}
