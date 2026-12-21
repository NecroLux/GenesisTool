import { getAward, KIND_PLURAL } from "../../config/awards";
import { getShip, DEFAULT_SHIP_ID } from "../../config/ships";
import type { AwardDraft } from "./store";

/** Accepts "1234", "<@1234>", "<@!1234>" or "@1234" and returns the bare numeric id. */
export function cleanId(raw: string): string {
  return raw.replace(/\D/g, "");
}

export function isValidDiscordId(raw: string): boolean {
  return /^\d{17,20}$/.test(cleanId(raw));
}

function joinList(items: string[]): string {
  if (items.length <= 1) return items.join("");
  return `${items.slice(0, -1).join(", ")} and ${items.at(-1)}`;
}

/** "Medal" / "Medals" / "Awards" depending on what's being presented. */
export function awardNoun(awardIds: string[]): string {
  const kinds = [...new Set(awardIds.map((id) => getAward(id)?.kind).filter(Boolean))];
  if (kinds.length === 0) return "Medal";
  if (kinds.length > 1) return "Awards";
  const kind = kinds[0]!;
  return awardIds.length > 1 ? KIND_PLURAL[kind] : kind;
}

export function formatAwardMessage(draft: Pick<AwardDraft, "signer" | "recipients" | "awards"> & { note?: string }, shipId = DEFAULT_SHIP_ID): string {
  const { signer } = draft;
  const ship = getShip(shipId);
  const emoji = signer.emoji.trim();
  const wrap = (s: string) => (emoji ? `${emoji} ${s} ${emoji}` : s);

  const mentions = draft.recipients.map((r) => cleanId(r.discordId)).filter(Boolean).map((id) => `<@${id}>`);
  const who = mentions.length ? joinList(mentions) : "<@recipient>";
  const sailor = mentions.length > 1 ? "sailors" : "a sailor";

  const awards = draft.awards.filter((a) => getAward(a.awardId));
  const noun = awardNoun(awards.map((a) => a.awardId));
  const awardLines = awards.length
    ? awards.map((a) => `**${getAward(a.awardId)!.name}**: ${a.citation.trim()}`).join("\n\n")
    : "**Award**: Citation…";

  const signerId = cleanId(signer.discordId);
  const signed = [
    "Signed, ",
    [signerId ? `<@${signerId}>` : "<@signer>", emoji].filter(Boolean).join(" ") + " ",
    [signer.title.trim() ? `*${signer.title.trim()}*` : "", cleanId(signer.roleId) ? `<@&${cleanId(signer.roleId)}>` : ""]
      .filter(Boolean)
      .join(" | "),
  ].filter((l) => l.trim()).join("\n");

  return [
    `## ${wrap(`**${signer.heading.trim() || "Commendations"}**`)} `,
    `In recognition of honourable duty and exemplary conduct, it is my distinct honour to deliver the following ${noun} to ${who}, ${sailor} of hearty spirit & valour:`,
    awardLines,
    draft.note?.trim() ?? "",
    signed,
    `${ship.discordEmoji} ***${ship.motto}*** ${ship.discordEmoji}`,
  ].filter(Boolean).join("\n\n");
}
