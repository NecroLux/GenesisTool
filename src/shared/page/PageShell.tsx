import type { ReactNode } from "react";
import { FRAMES, PAGE, PARCHMENTS } from "../../config/appearance";
import type { ShipConfig } from "../../config/ships";
import { asset } from "../../lib/asset";
import { fontStack, useAppearance } from "../appearance";

interface Props {
  ship: ShipConfig;
  pageNumber?: number;
  totalPages?: number;
  /** Groups pages for export, e.g. "log" or "award" */
  exportGroup: string;
  children: ReactNode;
}

/**
 * One fixed-size document page: parchment, optional frame, ship watermark, content, page number.
 * Always rendered at full size (PAGE.width × PAGE.height); <ScaledPage> shrinks it for display.
 * Everything is an <img> (not a CSS background) so the exporter can wait for it to load.
 */
export function PageShell({ ship, pageNumber, totalPages = 1, exportGroup, children }: Props) {
  const { parchment, frame, bodyFont } = useAppearance();
  const parchmentSrc = PARCHMENTS.find((p) => p.id === parchment)?.src ?? PARCHMENTS[0].src;
  const frameSrc = FRAMES.find((f) => f.id === frame)?.src ?? null;
  const layer = "absolute inset-0 w-full h-full pointer-events-none select-none";

  return (
    <div
      data-export-page={exportGroup}
      className="relative overflow-hidden"
      style={{ width: PAGE.width, height: PAGE.height, color: PAGE.ink }}
    >
      <img src={asset(parchmentSrc)} alt="" className={`${layer} object-cover`} draggable={false} />
      <img
        src={asset(ship.logo)}
        alt=""
        draggable={false}
        className="absolute inset-0 m-auto pointer-events-none select-none"
        style={{ width: `${ship.watermark.width * 100}%`, height: "auto", opacity: ship.watermark.opacity }}
      />
      {frameSrc && <img src={asset(frameSrc)} alt="" className={`${layer} object-fill`} draggable={false} />}

      <div className="absolute inset-0 flex flex-col" style={{ padding: PAGE.padding, paddingBottom: PAGE.padding + PAGE.footer }}>
        {children}
      </div>

      {totalPages > 1 && pageNumber !== undefined && (
        <div
          className="absolute font-bold opacity-70"
          style={{ bottom: 58, right: PAGE.padding, fontFamily: fontStack(bodyFont), fontSize: 22 }}
        >
          {pageNumber}
        </div>
      )}
    </div>
  );
}
