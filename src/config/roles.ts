export const ROLES = [
  { name: "Helm", discordEmoji: ":Wheel:" },
  { name: "Cannons", discordEmoji: ":Cannon:" },
  { name: "Carpenter", discordEmoji: ":Planks:" },
  { name: "Flex", discordEmoji: ":SwordFight:" },
] as const;

export type RoleName = (typeof ROLES)[number]["name"];

/** Older saves used "Gunner"; the Genesis calls it "Cannons". */
export function normalizeRole(role: string): string {
  return role === "Gunner" ? "Cannons" : role;
}

export const FACTIONS = [
  { name: "Athena", icon: "img/athena.webp" },
  { name: "Reaper", icon: "img/reaper.webp" },
] as const;

export type Faction = (typeof FACTIONS)[number]["name"];

export function factionIcon(name: Faction): string {
  return FACTIONS.find((f) => f.name === name)!.icon;
}
