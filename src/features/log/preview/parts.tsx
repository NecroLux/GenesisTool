import { LOOT_ICONS, PAGE } from "../../../config/appearance";
import { factionIcon } from "../../../config/roles";
import { asset } from "../../../lib/asset";
import { fontStack, useAppearance } from "../../../shared/appearance";
import { Ornament, TeaIcon } from "../../../shared/art";
import { kickerStyle } from "../../../shared/page/layout";
import { crewTags, host, lootLines, sortedCrew, tagline } from "../logic";
import type { Dive, LogData, LogEvent } from "../types";
import { customEmojiUrl, splitEmoji, stripDiscordEmoji } from "../../../config/emojis";

/** Inline text with Discord custom emojis drawn as images (Discord CDN allows cross-origin export). */
function RichEmoji({ text, size }: { text: string; size: number }) {
  return (
    <span className="inline-flex items-center gap-0.5 align-middle">
      {splitEmoji(text).map((p, i) =>
        "emoji" in p ? (
          <img key={i} src={customEmojiUrl(p.emoji)} alt="" crossOrigin="anonymous" width={size} height={size} style={{ display: "inline-block" }} />
        ) : (
          <span key={i}>{p.text.trim()}</span>
        ),
      )}
    </span>
  );
}
import { fontScale } from "../../../config/appearance";

function useFonts() {
  const { titleFont, bodyFont } = useAppearance();
  const b = fontScale(bodyFont);
  const t = fontScale(titleFont);
  return {
    title: (px: number) => ({ fontFamily: fontStack(titleFont), fontWeight: 700, fontSize: Math.round(px * t) }),
    body: (px: number) => ({ fontFamily: fontStack(bodyFont), fontSize: Math.round(px * b) }),
  };
}

/** Section label: small caps in accent ink over a thin rule. */
export function SectionLabel({ children }: { children: string }) {
  return (
    <div className="mb-3">
      <div style={{ ...kickerStyle, textAlign: "left", fontSize: 14, letterSpacing: "0.26em" }}>{children}</div>
      <div style={{ height: 1, marginTop: 6, background: `linear-gradient(90deg, ${PAGE.accentInk}, transparent)` }} />
    </div>
  );
}

/** Top-of-page kicker + ornament for summary pages. */
export function SummaryHeader({ label }: { label: string }) {
  return (
    <div className="mb-6 shrink-0">
      <div style={{ ...kickerStyle, marginBottom: 10 }}>{label}</div>
      <Ornament width={260} />
    </div>
  );
}

export function CrewManifest({ log }: { log: LogData }) {
  const f = useFonts();
  const crew = sortedCrew(log.crew);
  return (
    <div>
      <SectionLabel>Crew Manifest</SectionLabel>
      <ul className="space-y-1.5">
        {crew.length === 0 && <li style={f.body(22)}>No crew assigned</li>}
        {crew.map((c) => (
          <li key={c.id} style={f.body(22)} className="leading-snug">
            {c.rank && <span style={{ fontFamily: "'Cinzel', serif", fontSize: 13, letterSpacing: "0.08em", fontWeight: 700, color: PAGE.accentInk }}>{c.rank.toUpperCase()} </span>}
            <span className="font-bold">{c.name}</span>
            {crewTags(c, log.mode).map((t) => <span key={t} style={{ fontFamily: "'Cinzel', serif", fontSize: 12, fontWeight: 700 }}> [{t.toUpperCase()}]</span>)}
            {c.role && <span className="italic opacity-80"> · {c.role}</span>}
          </li>
        ))}
      </ul>
    </div>
  );
}

export function EventsList({ events }: { events: LogEvent[] }) {
  const f = useFonts();
  const list = events.filter((e) => e.text.trim());
  return (
    <div>
      <SectionLabel>Notable Events</SectionLabel>
      <ul className="space-y-1.5" style={f.body(22)}>
        {list.length === 0 && <li>Calm seas, nothing of note.</li>}
        {list.map((e) => (
          <li key={e.id} className="leading-snug">
            {e.count}× {stripDiscordEmoji(e.text).trim()} {e.icons && <RichEmoji text={e.icons} size={22} />}
          </li>
        ))}
      </ul>
    </div>
  );
}

export function Loot({ log }: { log: LogData }) {
  const f = useFonts();
  return (
    <div>
      <SectionLabel>Spoils & Cargo</SectionLabel>
      <div className="grid grid-cols-3 gap-x-6 gap-y-4">
        {lootLines(log).map((l) => {
          const icon = LOOT_ICONS[l.key];
          return (
            <div key={l.key} className="flex items-center gap-2.5">
              {icon ? <img src={asset(icon)} alt="" className="h-9 w-9" /> : <TeaIcon size={36} broken={l.key === "teaDumped"} />}
              <div className="leading-none">
                <div style={f.body(30)}>{l.value}</div>
                <div style={{ fontFamily: "'Cinzel', serif", fontSize: 11, letterSpacing: "0.12em", fontWeight: 700, color: PAGE.accentInk, marginTop: 4 }}>
                  {l.label.toUpperCase()}
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

export function Signature({ log }: { log: LogData }) {
  const f = useFonts();
  const h = host(log);
  const line = tagline(log);
  if (!h) return null;
  return (
    <div className="text-right">
      <div className="italic opacity-80" style={f.body(22)}>Entered into the log by</div>
      <div style={{ ...f.title(44), lineHeight: 1.15, marginTop: 4 }}>{[h.rank, h.name].filter(Boolean).join(" ")}</div>
      <div style={{ height: 1, width: 280, marginLeft: "auto", marginTop: 8, background: `linear-gradient(270deg, ${PAGE.ink}, transparent)` }} />
      {line && <div className="mt-2 italic" style={f.body(24)}>{line}</div>}
    </div>
  );
}

export function DiveList({ dives, startNumber }: { dives: Dive[]; startNumber: number }) {
  const f = useFonts();
  return (
    <div>
      <SectionLabel>Skirmish Dives</SectionLabel>
      <div className="space-y-2.5" style={f.body(22)}>
        {dives.map((d, i) => (
          <div key={d.id}>
            <div className="flex items-center gap-2">
              <span style={{ fontFamily: "'Cinzel', serif", fontWeight: 700, fontSize: 15, color: PAGE.accentInk, width: 26 }}>{startNumber + i}.</span>
              <img className="h-7 w-7" src={asset(factionIcon(d.ourTeam))} alt="" />
              <span className="font-bold">{d.ourTeam}</span>
              <span className="italic opacity-70">vs</span>
              <span className="font-bold">{d.enemyTeam}</span>
              <img className="h-7 w-7" src={asset(factionIcon(d.enemyTeam))} alt="" />
              <span style={{ fontFamily: "'Cinzel', serif", fontWeight: 700, fontSize: 13, letterSpacing: "0.14em", marginLeft: 6, color: d.outcome === "win" ? "#3d5f2e" : "#8a2d2d" }}>
                {d.outcome === "win" ? "VICTORY" : "DEFEAT"}
              </span>
            </div>
            {d.notes.trim() && <div className="ml-8 italic opacity-85">{d.notes}</div>}
          </div>
        ))}
      </div>
    </div>
  );
}
