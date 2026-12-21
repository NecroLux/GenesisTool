/** Pure helpers derived from LogData, no React, no DOM, fully unit-tested. */
import { getShip, shipFullName } from "../../config/ships";
import { rankTier } from "../../config/ranks";
import { formatAmount, ordinal, parseAmount } from "../../lib/format";
import type { CrewMember, LogData } from "./types";

export function goldEarned(log: LogData): string {
  if (log.goldEarnedOverride !== null) return log.goldEarnedOverride;
  if (!log.startGold.trim() && !log.endGold.trim()) return "";
  return String(parseAmount(log.endGold) - parseAmount(log.startGold));
}

/** Named crew, most senior first. Stable for equal ranks. */
export function sortedCrew(crew: CrewMember[]): CrewMember[] {
  return crew
    .filter((c) => c.name.trim())
    .map((c, i) => ({ c, i }))
    .sort((a, b) => rankTier(b.c.rank) - rankTier(a.c.rank) || a.i - b.i)
    .map(({ c }) => c);
}

/** Tags shown after a crew member, e.g. [REP] [Grenadier]. Surgeon only counts on skirmishes. */
export function crewTags(c: CrewMember, mode: LogData["mode"]): string[] {
  return [c.isRep && "REP", c.isGrenadier && "Grenadier", mode === "skirmish" && c.isSurgeon && "Surgeon"].filter((t): t is string => !!t);
}

export function host(log: LogData): CrewMember | undefined {
  return log.crew.find((c) => c.id === log.hostId);
}

/** "Maiden" for the first voyage, otherwise "5th" etc. */
export function voyageLabel(voyageNumber: string): string {
  return Number(voyageNumber) === 1 ? "Maiden" : ordinal(voyageNumber);
}

export function logTitle(log: LogData): string {
  const ship = shipFullName(getShip(log.shipId));
  const label = voyageLabel(log.voyageNumber);
  return label ? `${label} Voyage Log of the ${ship}` : `Voyage Log of the ${ship}`;
}

export function exportBaseName(log: LogData): string {
  const ship = shipFullName(getShip(log.shipId));
  const label = ordinal(log.voyageNumber) || "nth";
  return `${ship} - ${label} Voyage Log`;
}

export function tagline(log: LogData): string {
  return log.tagline.trim() || getShip(log.shipId).motto;
}

export function eventLines(log: LogData): string[] {
  return log.events.filter((e) => e.text.trim()).map((e) => `${e.count}x ${e.text.trim()}`);
}

export interface LootLine {
  key: "gold" | "doubloons" | "ancientCoins" | "fish" | "teaSaved" | "teaDumped";
  label: string;
  value: string;
}

/** Gold and doubloons always show; ancient coins, fish and tea only when > 0. */
export function lootLines(log: LogData): LootLine[] {
  const lines: LootLine[] = [
    { key: "gold", label: "Gold", value: formatAmount(goldEarned(log)) },
    { key: "doubloons", label: "Doubloons", value: formatAmount(log.doubloons) },
  ];
  if (parseAmount(log.ancientCoins) > 0)
    lines.push({ key: "ancientCoins", label: "Ancient Coins", value: formatAmount(log.ancientCoins) });
  if (parseAmount(log.fish) > 0) lines.push({ key: "fish", label: "Fish", value: formatAmount(log.fish) });
  if (parseAmount(log.teaSaved) > 0) lines.push({ key: "teaSaved", label: "Tea Saved", value: formatAmount(log.teaSaved) });
  if (parseAmount(log.teaDumped) > 0) lines.push({ key: "teaDumped", label: "Tea Dumped", value: formatAmount(log.teaDumped) });
  return lines;
}
