import type { ReactNode } from "react";

/**
 * Approximate Discord rendering for previewing generated messages:
 * "## " headings, ***bold italic***, **bold**, *italic*, <@user>, <@&role>, <:emoji:id>.
 */
export function DiscordPreview({ text, names = {} }: { text: string; names?: Record<string, string> }) {
  return (
    <div className="rounded-lg bg-[#313338] p-4 text-[15px] leading-[1.375] text-[#dbdee1]" style={{ fontFamily: "'gg sans','Noto Sans',Helvetica,Arial,sans-serif" }}>
      {text.split("\n").map((line, i) => {
        const h = line.match(/^##\s+(.*)$/);
        if (h) return <div key={i} className="mt-2 mb-1 text-xl font-bold text-white">{inline(h[1]!, names)}</div>;
        return <div key={i} className="min-h-[1.375em] whitespace-pre-wrap break-words">{inline(line, names)}</div>;
      })}
    </div>
  );
}

const TOKEN = /(\*\*\*[^*]+\*\*\*|\*\*[^*]+\*\*|\*[^*\s][^*]*\*|<a?:\w+:\d+>|<@&\d+>|<@!?\w+>)/g;

function inline(text: string, names: Record<string, string>): ReactNode[] {
  return text.split(TOKEN).filter(Boolean).map((part, i) => {
    let m;
    if ((m = part.match(/^\*\*\*(.+)\*\*\*$/))) return <strong key={i}><em>{inline(m[1]!, names)}</em></strong>;
    if ((m = part.match(/^\*\*(.+)\*\*$/))) return <strong key={i} className="text-white">{inline(m[1]!, names)}</strong>;
    if ((m = part.match(/^\*(.+)\*$/))) return <em key={i}>{inline(m[1]!, names)}</em>;
    if ((m = part.match(/^<(a?):(\w+):(\d+)>$/)))
      return (
        <img
          key={i}
          alt={`:${m[2]}:`}
          title={`:${m[2]}:`}
          className="inline-block h-[1.375em] w-[1.375em] object-contain align-bottom"
          src={`https://cdn.discordapp.com/emojis/${m[3]}.${m[1] ? "gif" : "webp"}?size=48`}
        />
      );
    if (/^<@&\d+>$/.test(part)) return <Mention key={i}>@role</Mention>;
    if ((m = part.match(/^<@!?(\w+)>$/))) return <Mention key={i}>@{names[m[1]!] || (/^\d+$/.test(m[1]!) ? "user" : m[1])}</Mention>;
    return <span key={i}>{part}</span>;
  });
}

const Mention = ({ children }: { children: ReactNode }) => (
  <span className="rounded bg-[#5865f2]/30 px-0.5 font-medium text-[#c9cdfb]">{children}</span>
);
