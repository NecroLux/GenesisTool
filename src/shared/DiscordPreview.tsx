import { useState, type ReactNode } from "react";
import { asset } from "../lib/asset";

/**
 * A faithful mock of a Discord message (cozy display mode) so posts can be checked before they are sent.
 * Colours, sizes and spacing follow Discord's own stylesheet; unicode emoji are drawn with Twemoji like Discord does.
 * Discord's own font (gg sans) isn't licensed for redistribution, so Noto Sans — Discord's fallback — stands in for it.
 */

export type DiscordTheme = "dark" | "onyx" | "ash" | "light";

interface Palette { bg: string; text: string; header: string; muted: string; mentionBg: string; mentionText: string; quote: string; code: string; border: string; tagBg: string }

const PALETTES: Record<DiscordTheme, Palette> = {
  dark: { bg: "#1a1a1e", text: "#dbdee1", header: "#f2f3f5", muted: "#949ba4", mentionBg: "rgba(88,101,242,.3)", mentionText: "#c9cdfb", quote: "#4e5058", code: "#2b2d31", border: "#2e2e34", tagBg: "#2b2d31" },
  onyx: { bg: "#070709", text: "#d7d8dc", header: "#f2f3f5", muted: "#8f939c", mentionBg: "rgba(88,101,242,.3)", mentionText: "#c9cdfb", quote: "#3f4147", code: "#151518", border: "#1c1c20", tagBg: "#1c1c21" },
  ash: { bg: "#313338", text: "#dbdee1", header: "#f2f3f5", muted: "#949ba4", mentionBg: "rgba(88,101,242,.3)", mentionText: "#c9cdfb", quote: "#4e5058", code: "#2b2d31", border: "#3f4147", tagBg: "#232428" },
  light: { bg: "#ffffff", text: "#313338", header: "#060607", muted: "#5c5e66", mentionBg: "rgba(88,101,242,.15)", mentionText: "#505cdc", quote: "#c4c9ce", code: "#f2f3f5", border: "#e3e5e8", tagBg: "#ebedef" },
};

const THEME_LABEL: Record<DiscordTheme, string> = { dark: "Dark", onyx: "Onyx", ash: "Ash", light: "Light" };
const THEME_KEY = "genesis-tool:discord-theme";

export const DISCORD_FONT = "'gg sans','Noto Sans','Helvetica Neue',Helvetica,Arial,sans-serif";

export interface DiscordAuthor { name: string; avatar?: string; color?: string; tag?: string }

function useTheme(): [DiscordTheme, (t: DiscordTheme) => void] {
  const [theme, setTheme] = useState<DiscordTheme>(() => {
    const saved = typeof localStorage !== "undefined" ? localStorage.getItem(THEME_KEY) : null;
    return saved && saved in PALETTES ? (saved as DiscordTheme) : "dark";
  });
  return [theme, (t) => { setTheme(t); try { localStorage.setItem(THEME_KEY, t); } catch { /* private mode */ } }];
}

export function DiscordPreview({ text, names = {}, author }: { text: string; names?: Record<string, string>; author?: DiscordAuthor }) {
  const [theme, setTheme] = useTheme();
  const p = PALETTES[theme];
  const time = new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
  const who: DiscordAuthor = { avatar: asset("img/genesis-emblem.webp"), color: "#f47fff", tag: "USN", ...author, name: author?.name || "Genesis Officer" };

  return (
    <div className="overflow-hidden rounded-lg shadow-xl shadow-black/40" style={{ background: p.bg, border: `1px solid ${p.border}` }}>
      <div className="flex items-center gap-2 px-4 py-2.5 text-[15px]" style={{ fontFamily: DISCORD_FONT, borderBottom: `1px solid ${p.border}`, color: p.header }}>
        <span className="text-xl leading-none" style={{ color: p.muted }}>#</span>
        <span className="font-semibold">commendations</span>
        <div className="ml-auto flex gap-1" role="radiogroup" aria-label="Discord theme">
          {(Object.keys(PALETTES) as DiscordTheme[]).map((t) => (
            <button
              key={t}
              type="button"
              role="radio"
              aria-checked={theme === t}
              onClick={() => setTheme(t)}
              className="rounded px-2 py-0.5 text-xs font-medium transition"
              style={{ color: theme === t ? p.header : p.muted, background: theme === t ? p.tagBg : "transparent" }}
            >
              {THEME_LABEL[t]}
            </button>
          ))}
        </div>
      </div>

      <div className="relative py-4 pr-4 pl-[72px]" style={{ fontFamily: DISCORD_FONT, fontSize: 16, lineHeight: "1.375rem", color: p.text }}>
        <img src={who.avatar} alt="" className="absolute top-4 left-4 h-10 w-10 rounded-full object-cover" />
        <div className="flex min-h-[1.375rem] flex-wrap items-center">
          <span className="font-medium" style={{ color: who.color }}>{who.name}</span>
          {who.tag && (
            <span className="ml-1 inline-flex h-[18px] items-center gap-[3px] rounded px-1 text-[12px] leading-none font-semibold" style={{ background: p.tagBg, color: p.header }}>
              <img src={asset("img/USN_Logo.svg")} alt="" className="h-3 w-3" />
              {who.tag}
            </span>
          )}
          <span className="ml-1.5 text-xs" style={{ color: p.muted }}>Today at {time}</span>
        </div>
        <Message text={text} names={names} p={p} />
      </div>
    </div>
  );
}

function Message({ text, names, p }: { text: string; names: Record<string, string>; p: Palette }) {
  const lines = text.split("\n");
  // Discord shows emoji-only messages (up to 30) with "jumbo" 48px emoji
  const jumbo = isEmojiOnly(text);
  return (
    <div className="break-words whitespace-pre-wrap">
      {lines.map((line, i) => {
        const ctx: Ctx = { names, p, jumbo };
        const h = line.match(/^(#{1,3})\s+(.*)$/);
        if (h) {
          const size = [24, 20, 16][h[1]!.length - 1];
          return (
            <div key={i} className="font-bold" style={{ fontSize: size, lineHeight: 1.375, color: p.header, margin: i === 0 ? "0 0 4px" : "8px 0 4px" }}>
              {inline(h[2]!, ctx)}
            </div>
          );
        }
        const sub = line.match(/^-#\s+(.*)$/);
        if (sub) return <div key={i} className="text-[13px] leading-[1.11rem]" style={{ color: p.muted }}>{inline(sub[1]!, ctx)}</div>;
        const quote = line.match(/^>\s?(.*)$/);
        if (quote)
          return (
            <div key={i} className="flex">
              <div className="mr-3 w-1 shrink-0 rounded" style={{ background: p.quote }} />
              <div className="min-h-[1.375rem] min-w-0">{inline(quote[1]!, ctx)}</div>
            </div>
          );
        const li = line.match(/^(\s*)[-*]\s+(.*)$/);
        if (li)
          return (
            <div key={i} className="flex" style={{ paddingLeft: 16 + li[1]!.length * 8 }}>
              <span className="mr-2 select-none">•</span>
              <span className="min-w-0">{inline(li[2]!, ctx)}</span>
            </div>
          );
        return <div key={i} className="min-h-[1.375rem]">{inline(line, ctx)}</div>;
      })}
    </div>
  );
}

interface Ctx { names: Record<string, string>; p: Palette; jumbo: boolean }

const EMOJI = String.raw`(?:\p{RI}\p{RI}|[#*0-9]\uFE0F?\u20E3|\p{Extended_Pictographic}(?:\uFE0F|\p{EMod})?(?:\u200D\p{Extended_Pictographic}(?:\uFE0F|\p{EMod})?)*)`;
const TOKEN = new RegExp(
  String.raw`(\*\*\*.+?\*\*\*|\*\*.+?\*\*|__.+?__|~~.+?~~|\*[^*\s](?:[^*]*[^*\s])?\*|\x60[^\x60]+\x60|<a?:\w+:\d+>|<@&\d+>|<@!?\w+>|:[A-Za-z][\w~]*:|${EMOJI})`,
  "gu",
);
const EMOJI_ONLY = new RegExp(String.raw`^(?:\s|<a?:\w+:\d+>|${EMOJI})+$`, "u");

function isEmojiOnly(text: string) {
  if (!EMOJI_ONLY.test(text)) return false;
  const count = (text.match(new RegExp(String.raw`<a?:\w+:\d+>|${EMOJI}`, "gu")) ?? []).length;
  return count > 0 && count <= 30;
}

/** Twemoji file name for an emoji: code points in hex, dropping FE0F unless the emoji is a ZWJ sequence. */
export function twemojiCode(emoji: string): string {
  const s = emoji.includes("\u200D") ? emoji : emoji.replace(/\uFE0F/g, "");
  return Array.from(s).map((c) => c.codePointAt(0)!.toString(16)).join("-");
}

const twemojiUrl = (emoji: string) => `https://cdn.jsdelivr.net/gh/jdecked/twemoji@15.1.0/assets/svg/${twemojiCode(emoji)}.svg`;

function EmojiImg({ src, alt, jumbo }: { src: string; alt: string; jumbo: boolean }) {
  const size = jumbo ? 48 : 22;
  return (
    <img
      src={src}
      alt={alt}
      title={alt}
      draggable={false}
      className="inline-block object-contain"
      style={{ width: size, height: size, verticalAlign: jumbo ? "-0.2em" : "-0.3em", margin: "0 .05em 0 .1em" }}
    />
  );
}

function inline(text: string, ctx: Ctx): ReactNode[] {
  const { p, names, jumbo } = ctx;
  return text.split(TOKEN).filter(Boolean).map((part, i) => {
    let m;
    if ((m = part.match(/^\*\*\*(.+)\*\*\*$/))) return <strong key={i} className="font-bold"><em>{inline(m[1]!, ctx)}</em></strong>;
    if ((m = part.match(/^\*\*(.+)\*\*$/))) return <strong key={i} className="font-bold">{inline(m[1]!, ctx)}</strong>;
    if ((m = part.match(/^__(.+)__$/))) return <u key={i}>{inline(m[1]!, ctx)}</u>;
    if ((m = part.match(/^~~(.+)~~$/))) return <s key={i}>{inline(m[1]!, ctx)}</s>;
    if ((m = part.match(/^\*(.+)\*$/))) return <em key={i}>{inline(m[1]!, ctx)}</em>;
    if ((m = part.match(/^`(.+)`$/)))
      return <code key={i} className="rounded px-[.2em] text-[0.85em]" style={{ background: p.code, fontFamily: "Consolas,'Andale Mono WT','Andale Mono',monospace" }}>{m[1]}</code>;
    if ((m = part.match(/^<(a?):(\w+):(\d+)>$/)))
      return <EmojiImg key={i} alt={`:${m[2]}:`} jumbo={jumbo} src={`https://cdn.discordapp.com/emojis/${m[3]}.${m[1] ? "gif" : "webp"}?size=${jumbo ? 96 : 48}&quality=lossless`} />;
    if (/^<@&\d+>$/.test(part)) return <Mention key={i} p={p}>@role</Mention>;
    if ((m = part.match(/^<@!?(\w+)>$/))) return <Mention key={i} p={p}>@{names[m[1]!] || (/^\d+$/.test(m[1]!) ? "unknown-user" : m[1])}</Mention>;
    if ((m = part.match(/^:([A-Za-z][\w~]*):$/)))
      // A server emoji typed as :name: — Discord swaps it for the image on send; we can't know the image, so show a placeholder
      return <span key={i} title="Server emoji — Discord converts this when you post" className="rounded px-[3px] text-[0.8em]" style={{ background: p.code, color: p.muted }}>:{m[1]}:</span>;
    if (new RegExp(`^${EMOJI}$`, "u").test(part)) return <EmojiImg key={i} alt={part} jumbo={jumbo} src={twemojiUrl(part)} />;
    return <span key={i}>{part}</span>;
  });
}

const Mention = ({ children, p }: { children: ReactNode; p: Palette }) => (
  <span className="rounded-[3px] px-0.5 font-medium" style={{ background: p.mentionBg, color: p.mentionText }}>{children}</span>
);
