import { getShip } from "../../../config/ships";
import { useAppearance } from "../../../shared/appearance";
import { PageShell } from "../../../shared/page/PageShell";
import { ScaledPage } from "../../../shared/page/ScaledPage";
import { bodyTextStyle, titleStyle, usePagination } from "../../../shared/page/usePagination";
import { eventLines, logTitle } from "../logic";
import { useLogStore } from "../store";
import { CrewManifest, DiveList, EventsList, Loot, Signature } from "./parts";

const DIVES_PER_PAGE = 12;

/** Builds the full page list: body pages, then summary page(s). */
export function LogPreview() {
  const log = useLogStore();
  const { titleFont, bodyFont } = useAppearance();
  const ship = getShip(log.shipId);
  const title = logTitle(log);
  const bodyPages = usePagination(log.body, title, titleFont, bodyFont);

  const summaries: React.ReactNode[] = [];
  if (log.mode === "patrol") {
    summaries.push(
      <>
        <div className="mt-8 grid shrink-0 grid-cols-2 gap-6 pl-2">
          <EventsList lines={eventLines(log)} />
          <CrewManifest log={log} />
        </div>
        <div className="mt-auto flex shrink-0 items-end justify-between pt-8">
          <Loot log={log} />
          <Signature log={log} />
        </div>
      </>,
    );
  } else {
    const chunks = [];
    for (let i = 0; i < Math.max(1, log.dives.length); i += DIVES_PER_PAGE) chunks.push(log.dives.slice(i, i + DIVES_PER_PAGE));
    chunks.forEach((chunk, ci) => {
      const last = ci === chunks.length - 1;
      summaries.push(
        <>
          <div className={`shrink-0 gap-6 p-2 ${last ? "grid grid-cols-2" : ""}`}>
            {chunk.length > 0 ? <DiveList dives={chunk} startNumber={ci * DIVES_PER_PAGE + 1} /> : <div />}
            {last && <CrewManifest log={log} />}
          </div>
          {last && <div className="mt-auto flex justify-end pt-8"><Signature log={log} /></div>}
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
            {i === 0 && <h2 style={titleStyle(titleFont)}>{title}</h2>}
            <div style={bodyTextStyle(bodyFont)}>{text || (i === 0 ? "Your log entry will appear here…" : "")}</div>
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
