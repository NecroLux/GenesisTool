import { getShip, shipFullName } from "../../config/ships";
import { roleEmoji } from "../../config/roles";
import { ordinal } from "../../lib/format";
import { eventLines, host, lootLines, sortedCrew, tagline } from "./logic";
import type { LogData } from "./types";

const LOOT_EMOJI = { gold: ":Gold:", doubloons: ":Doubloons:", ancientCoins: ":AncientCoin:", fish: ":fish:", tea: ":tea:" } as const;

export function formatDiscordMessage(log: LogData): string {
  const ship = getShip(log.shipId);
  const hostMention = host(log)?.discordId ? `<@${host(log)!.discordId}>` : "@host";
  const voyage = ordinal(log.voyageNumber) || "nth";
  const modeLabel = log.mode === "patrol" ? "Patrol" : "Skirmish";
  const aux = ship.auxiliaryTo ? `, auxiliary to the ${ship.prefix} ${ship.auxiliaryTo}` : "";

  const crew =
    sortedCrew(log.crew)
      .filter((c) => c.discordId.trim())
      .map((c) => `<@${c.discordId.trim()}> - ${[c.role, roleEmoji(c.role)].filter(Boolean).join(" ")}${c.isRep ? " [REP]" : ""}`)
      .join("\n") || "No crew assigned";

  const sections: string[] = [
    `${hostMention}'s log of the ${voyage} voyage (${modeLabel}) aboard the ${shipFullName(ship)}${aux}.`,
    `**Entry Log**\n${log.body.trim()}`,
  ];

  if (log.mode === "patrol") {
    const loot = lootLines(log).map((l) => `${LOOT_EMOJI[l.key]} ${l.label}: ${l.value}`).join("\n");
    sections.push(`**Loot Confiscated:**\n${loot}`);
    sections.push(`**Events:**\n${eventLines(log).join("\n") || "None"}`);
    sections.push(`**Crew:**\n${crew}`);
  } else {
    const dives =
      log.dives
        .map((d, i) => `${i + 1}. ${d.ourTeam} vs ${d.enemyTeam} (${d.outcome})${d.notes.trim() ? ` - ${d.notes.trim()}` : ""}`)
        .join("\n") || "No dives recorded";
    sections.push(`**Team:** ${log.ourTeam}`);
    sections.push(`**Crew:**\n${crew}`);
    sections.push(`**Dives:**\n${dives}`);
  }

  const motto = tagline(log);
  if (motto) sections.push(`${ship.discordEmoji} ${motto} ${ship.discordEmoji}`);

  return sections.join("\n\n");
}
