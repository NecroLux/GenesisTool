import { DEFAULT_EMOJI_SETTINGS, type EmojiSettings } from "../../config/emojis";
import { getShip, shipFullName } from "../../config/ships";
import { formatAmount, ordinal, parseAmount } from "../../lib/format";
import { crewTags, goldEarned, host, sortedCrew, tagline } from "./logic";
import type { LogData } from "./types";

/**
 * The Genesis Discord log post, e.g.
 *   **@Host's Official Log (Patrol) for the 42nd Voyage of the USS Genesis.**
 *   …entry… / **Requisition:** / **Events:** / **Crew:** / motto footer
 */
export function formatDiscordMessage(log: LogData, e: EmojiSettings = DEFAULT_EMOJI_SETTINGS): string {
  const ship = getShip(log.shipId);
  const h = host(log);
  const hostMention = h?.discordId.trim() ? `<@${h.discordId.trim()}>` : h?.name.trim() || "@host";
  const voyage = ordinal(log.voyageNumber) || "nth";
  const modeLabel = log.mode === "patrol" ? "Patrol" : "Skirmish";
  const aux = ship.auxiliaryTo ? `, auxiliary to the ${ship.prefix} ${ship.auxiliaryTo}` : "";
  const shipEmoji = e.ship.trim() || ship.discordEmoji;

  const crew =
    sortedCrew(log.crew)
      .map((c) => {
        const who = c.discordId.trim() ? `<@${c.discordId.trim()}>` : c.name.trim();
        const prefix = `${c.emoji?.trim() || shipEmoji}${e.ranks[c.rank]?.trim() ?? ""}`;
        const role = c.role ? ` - ${[c.role, e.roles[c.role]?.trim()].filter(Boolean).join(" ")}` : "";
        return `${prefix}${who}${role}${crewTags(c, log.mode).map((t) => ` [${t}]`).join("")}`;
      })
      .join("\n") || "No crew assigned";

  const sections: string[] = [
    `**${hostMention}'s Official Log (${modeLabel}) for the ${voyage} Voyage of the ${shipFullName(ship)}${aux}.**`,
    log.body.trim(),
  ];

  if (log.mode === "patrol") {
    const amount = (emoji: string, label: string, v: string) => `${emoji.trim() || label} : ${formatAmount(v)}`;
    const loot = [
      amount(e.loot.gold, "Gold", goldEarned(log)),
      amount(e.loot.doubloons, "Doubloons", log.doubloons),
      amount(e.loot.ancientCoins, "Ancient Coins", log.ancientCoins),
    ];
    if (parseAmount(log.fish) > 0) loot.push(amount(e.loot.fish, "Fish", log.fish));
    const tea = (label: string, v: string) => `${label}: ${formatAmount(v)}${e.loot.tea.trim() ? ` ${e.loot.tea.trim()}` : ""}`;
    if (parseAmount(log.teaSaved) > 0) loot.push(tea("Tea Crates Saved", log.teaSaved));
    if (parseAmount(log.teaDumped) > 0) loot.push(tea("Tea Crates Dumped", log.teaDumped));
    const events = log.events
      .filter((ev) => ev.text.trim())
      .map((ev) => `${ev.text.trim()} x${ev.count}${ev.icons?.trim() ? ` ${ev.icons.trim()}` : ""}`)
      .join("\n");
    sections.push(`**Requisition:**\n${loot.join("\n")}`);
    sections.push(`**Events:**\n${events || "None"}`);
    sections.push(`**Crew:**\n${crew}`);
  } else {
    const dives =
      log.dives
        .map((d, i) => `${i + 1}. ${d.ourTeam} vs ${d.enemyTeam} (${d.outcome})${d.notes.trim() ? ` - ${d.notes.trim()}` : ""}`)
        .join("\n") || "No dives recorded";
    sections.push(`**Team:** ${log.ourTeam}`);
    sections.push(`**Dives:**\n${dives}`);
    sections.push(`**Crew:**\n${crew}`);
  }

  const body = sections.filter(Boolean).join("\n\n");
  const motto = tagline(log);
  return motto ? `${body}\n\n\n${shipEmoji} ***${motto}*** ${shipEmoji}` : body;
}
