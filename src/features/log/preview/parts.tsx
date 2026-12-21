import { LOOT_ICONS } from "../../../config/appearance";
import { factionIcon } from "../../../config/roles";
import { asset } from "../../../lib/asset";
import { fontStack, useAppearance } from "../../../shared/appearance";
import { host, lootLines, sortedCrew, tagline } from "../logic";
import type { Dive, LogData } from "../types";

function useFonts() {
  const { titleFont, bodyFont } = useAppearance();
  return { title: { fontFamily: fontStack(titleFont), fontWeight: 700 }, body: { fontFamily: fontStack(bodyFont) } };
}

export function Heading({ children }: { children: string }) {
  const f = useFonts();
  return <h3 className="mb-2 text-3xl" style={f.title}>{children}</h3>;
}

export function CrewManifest({ log }: { log: LogData }) {
  const f = useFonts();
  const crew = sortedCrew(log.crew);
  return (
    <div>
      <Heading>Crew Manifest</Heading>
      <ul className="space-y-1 text-xl" style={f.body}>
        {crew.length === 0 && <li>No crew assigned</li>}
        {crew.map((c) => (
          <li key={c.id}>
            <span className="font-semibold">{[c.rank, c.name].filter(Boolean).join(" ")}{c.isRep ? " [REP]" : ""}</span>
            {c.role && <span className="italic"> - {c.role}</span>}
          </li>
        ))}
      </ul>
    </div>
  );
}

export function EventsList({ lines }: { lines: string[] }) {
  const f = useFonts();
  return (
    <div>
      <Heading>Notable Events</Heading>
      <ul className="text-xl" style={f.body}>
        {lines.length === 0 && <li>None</li>}
        {lines.map((l, i) => <li key={i}>{l}</li>)}
      </ul>
    </div>
  );
}

export function Loot({ log }: { log: LogData }) {
  const f = useFonts();
  return (
    <div className="grid grid-cols-2 gap-x-6 gap-y-3 pl-4">
      {lootLines(log).map((l) => (
        <div key={l.key} className="flex items-center gap-2">
          <img src={asset(LOOT_ICONS[l.key])} alt={l.label} className="h-8 w-8" />
          <span className="text-3xl" style={f.body}>{l.value}</span>
        </div>
      ))}
    </div>
  );
}

export function Signature({ log }: { log: LogData }) {
  const f = useFonts();
  const h = host(log);
  const line = tagline(log);
  if (!h) return null;
  return (
    <div className="flex-1 text-right">
      <div className="text-5xl" style={f.title}>{[h.rank, h.name].filter(Boolean).join(" ")}</div>
      {line && <div className="mt-2 text-3xl" style={f.body}>{line}</div>}
    </div>
  );
}

export function DiveList({ dives, startNumber }: { dives: Dive[]; startNumber: number }) {
  const f = useFonts();
  return (
    <div>
      <Heading>Skirmish Dives</Heading>
      <div className="p-2 text-xl leading-relaxed" style={f.body}>
        {dives.map((d, i) => (
          <div key={d.id} className="mb-3">
            <div className="flex items-center gap-2 font-bold">
              <span>{startNumber + i}.</span>
              <img className="h-8 w-8" src={asset(factionIcon(d.ourTeam))} alt="" />
              <span>{d.ourTeam} vs {d.enemyTeam}</span>
              <img className="h-8 w-8" src={asset(factionIcon(d.enemyTeam))} alt="" />
              <span>({d.outcome})</span>
            </div>
            {d.notes.trim() && <div className="ml-4 italic">{d.notes}</div>}
          </div>
        ))}
      </div>
    </div>
  );
}
