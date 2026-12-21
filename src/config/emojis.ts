/**
 * Discord emoji configuration.
 * - Custom server emojis: full "<:name:id>" form (always works), or ":name:" which Discord
 *   converts on send when the poster is in the server that owns it.
 * - Unicode emojis are used as-is.
 * Everything here is a default; users can change it in Settings → Discord emojis.
 */
import { RANKS } from "./ranks";
import { ROLES } from "./roles";
import { DEFAULT_SHIP_ID, getShip } from "./ships";

export interface EmojiSettings {
  /** Prefix on each crew line (a sailor's own emoji overrides it) */
  ship: string;
  loot: { gold: string; doubloons: string; ancientCoins: string; fish: string; tea: string };
  roles: Record<string, string>;
  /** Rank insignia shown before each crew mention */
  ranks: Record<string, string>;
  /** User-saved quick-insert emojis */
  quick: string[];
}

export const DEFAULT_EMOJI_SETTINGS: EmojiSettings = {
  ship: getShip(DEFAULT_SHIP_ID).discordEmoji,
  loot: { gold: ":Gold:", doubloons: ":Doubloons:", ancientCoins: ":AncientCoin:", fish: "🐟", tea: "🫖" },
  roles: Object.fromEntries(ROLES.map((r) => [r.name, r.discordEmoji])),
  ranks: Object.fromEntries(RANKS.map((r) => [r.name, ""])),
  quick: [],
};

/** Built-in quick-insert row. */
export const DEFAULT_QUICK: { code: string; label: string }[] = [
  { code: getShip(DEFAULT_SHIP_ID).discordEmoji, label: "Genesis" },
  { code: "⚓", label: "Anchor" },
  { code: "🌅", label: "Sunrise" },
  { code: "🌊", label: "Wave" },
  { code: "🚢", label: "Ship" },
  { code: "🏴‍☠️", label: "Pirate flag" },
  { code: "💀", label: "Skull" },
  { code: "🐙", label: "Kraken" },
  { code: "💰", label: "Treasure" },
  { code: "🗺️", label: "Map" },
  { code: "⚔️", label: "Crossed swords" },
  { code: "🔥", label: "Fire" },
  { code: "⭐", label: "Star" },
  { code: "🎖️", label: "Military medal" },
  { code: "🏅", label: "Medal" },
  { code: "🫖", label: "Teapot" },
  { code: "🫡", label: "Salute" },
];

const CUSTOM_RE = /<(a?):(\w+):(\d{5,})>/g;
const SHORTCODE_RE = /:[A-Za-z][\w~]*:/g;

/** "<:name:id>" / "<a:name:id>" → parts, or null. */
export function parseCustomEmoji(code: string): { animated: boolean; name: string; id: string } | null {
  const m = code.trim().match(/^<(a?):(\w+):(\d{5,})>$/);
  return m ? { animated: m[1] === "a", name: m[2]!, id: m[3]! } : null;
}

export const isShortcode = (code: string) => /^:[A-Za-z][\w~]*:$/.test(code.trim());

export function customEmojiUrl(e: { animated: boolean; id: string }): string {
  return `https://cdn.discordapp.com/emojis/${e.id}.${e.animated ? "gif" : "webp"}?size=64`;
}

/** Remove Discord-only emoji markup (custom codes and :shortcodes:) for printed documents. */
export function stripDiscordEmoji(text: string): string {
  return text.replace(CUSTOM_RE, "").replace(SHORTCODE_RE, "").replace(/[ \t]{2,}/g, " ").replace(/[ \t]+$/gm, "");
}

/** Split text into plain strings and custom emoji tokens (shortcodes dropped). */
export function splitEmoji(text: string): ({ text: string } | { emoji: { animated: boolean; name: string; id: string } })[] {
  const out: ({ text: string } | { emoji: { animated: boolean; name: string; id: string } })[] = [];
  let last = 0;
  for (const m of text.matchAll(CUSTOM_RE)) {
    if (m.index! > last) out.push({ text: text.slice(last, m.index) });
    out.push({ emoji: { animated: m[1] === "a", name: m[2]!, id: m[3]! } });
    last = m.index! + m[0].length;
  }
  if (last < text.length) out.push({ text: text.slice(last) });
  return out.map((p) => ("text" in p ? { text: p.text.replace(SHORTCODE_RE, "") } : p));
}
