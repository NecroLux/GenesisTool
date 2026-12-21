import type { ReactNode } from "react";
import { FRAMES, GENESIS_FRAME_ID, PAGE, PARCHMENTS } from "../../config/appearance";
import type { ShipConfig } from "../../config/ships";
import { asset } from "../../lib/asset";
import { useAppearance } from "../appearance";
import { GenesisFrame, GenesisPaper } from "../art";

interface Props {
  ship: ShipConfig;
  pageNumber?: number;
  totalPages?: number;
  /** Groups pages for export, e.g. "log" */
  exportGroup: string;
  children: ReactNode;
}

/**
 * One fixed-size document page: paper, optional border, ship crest watermark, content, folio.
 * Always rendered at full size (PAGE.width × PAGE.height); <ScaledPage> shrinks it for display.
 * Raster layers are <img> (not CSS backgrounds) so the exporter can wait for them to load.
 */
export function PageShell({ ship, pageNumber, totalPages = 1, exportGroup, children }: Props) {
  const { parchment, frame } = useAppearance();
  const parchmentSrc = PARCHMENTS.find((p) => p.id === parchment)?.src ?? null;
  const frameSrc = FRAMES.find((f) => f.id === frame)?.src ?? null;
  const layer = "absolute inset-0 w-full h-full pointer-events-none select-none";

  return (
    <div data-export-page={exportGroup} className="relative overflow-hidden" style={{ width: PAGE.width, height: PAGE.height, color: PAGE.ink }}>
      {parchmentSrc ? <img src={asset(parchmentSrc)} alt="" className={`${layer} object-cover`} draggable={false} /> : <GenesisPaper />}
      <img
        src={asset(ship.logo)}
        alt=""
        draggable={false}
        className="absolute inset-0 m-auto pointer-events-none select-none"
        style={{ width: `${ship.watermark.width * 100}%`, height: "auto", opacity: ship.watermark.opacity }}
      />
      {frame === GENESIS_FRAME_ID ? <GenesisFrame /> : frameSrc && <img src={asset(frameSrc)} alt="" className={`${layer} object-fill`} draggable={false} />}

      <div className="absolute inset-0 flex flex-col" style={{ padding: PAGE.padding, paddingBottom: PAGE.padding + PAGE.footer }}>
        {children}
      </div>

      {totalPages > 1 && pageNumber !== undefined && (
        <div
          className="absolute inset-x-0 text-center"
          style={{ bottom: 50, fontFamily: "'Cinzel', serif", fontWeight: 700, fontSize: 15, letterSpacing: "0.3em", color: PAGE.accentInk }}
        >
          · {pageNumber} of {totalPages} ·
        </div>
      )}
    </div>
  );
}
