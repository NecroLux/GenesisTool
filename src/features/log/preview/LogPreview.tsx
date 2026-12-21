import { stripDiscordEmoji } from "../../../config/emojis";
import { getShip, shipFullName } from "../../../config/ships";
import { useAppearance } from "../../../shared/appearance";
import { bodyTextStyle, DocHeader } from "../../../shared/page/layout";
import { PageShell } from "../../../shared/page/PageShell";
import { ScaledPage } from "../../../shared/page/ScaledPage";
import { usePagination } from "../../../shared/page/usePagination";
import { logTitle } from "../logic";
import { useLogStore } from "../store";
import { CrewManifest, DiveList, EventsList, Loot, Signature, SummaryHeader } from "./parts";

const DIVES_PER_PAGE = 10;

/** Builds the full page list: entry pages, then summary page(s). */
export function LogPreview() {
  const log = useLogStore();
  const { titleFont, bodyFont } = useAppearance();
  const ship = getShip(log.shipId);
  const title = logTitle(log);
  const kicker = `Ship's Log · ${shipFullName(ship)}`;
  const bodyPages = usePagination(stripDiscordEmoji(log.body), title, titleFont, bodyFont);
  const modeLabel = log.mode === "patrol" ? "Patrol" : "Skirmish";

  const summaries: React.ReactNode[] = [];
  if (log.mode === "patrol") {
    summaries.push(
      <>
        <SummaryHeader label={`Voyage Summary · ${modeLabel}`} />
        <div className="grid shrink-0 grid-cols-2 gap-10">
          <EventsList events={log.events} />
          <CrewManifest log={log} />
        </div>
        <div className="mt-10 shrink-0"><Loot log={log} /></div>
        <div className="mt-auto pt-8"><Signature log={log} /></div>
      </>,
    );
  } else {
    const chunks = [];
    for (let i = 0; i < Math.max(1, log.dives.length); i += DIVES_PER_PAGE) chunks.push(log.dives.slice(i, i + DIVES_PER_PAGE));
    chunks.forEach((chunk, ci) => {
      const last = ci === chunks.length - 1;
      summaries.push(
        <>
          <SummaryHeader label={`Voyage Summary · ${modeLabel} · Team ${log.ourTeam}`} />
          <div className="shrink-0">{chunk.length > 0 && <DiveList dives={chunk} startNumber={ci * DIVES_PER_PAGE + 1} />}</div>
          {last && <div className="mt-8 shrink-0"><CrewManifest log={log} /></div>}
          {last && <div className="mt-auto pt-8"><Signature log={log} /></div>}
        </>,
      );
    });
  }

  const total = bodyPages.length + summaries.length;

  return (
    <div className="flex flex-col items-center gap-6">
      {bodyPages.map((text, i) => (
        <ScaledPage key={`b${i}`}>
          <PageShell ship={ship} exportGroup="log" pageNumber={i + 1} totalPages={total}>
            {i === 0 && <DocHeader kicker={kicker} title={title} titleFont={titleFont} />}
            <div style={bodyTextStyle(bodyFont)}>
              {text || (i === 0 ? <span className="italic opacity-50">The entry for this voyage will be written here…</span> : "")}
            </div>
          </PageShell>
        </ScaledPage>
      ))}
      {summaries.map((content, i) => (
        <ScaledPage key={`s${i}`}>
          <PageShell ship={ship} exportGroup="log" pageNumber={bodyPages.length + i + 1} totalPages={total}>
            {content}
          </PageShell>
        </ScaledPage>
      ))}
    </div>
  );
}
