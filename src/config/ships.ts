/**
 * Ship definitions. Adding or re-skinning a ship is a data change here — no component edits needed.
 */
export interface ShipConfig {
  id: string;
  /** Display name, e.g. "Genesis" */
  name: string;
  /** Prefix used in titles, e.g. "USS" */
  prefix: string;
  /** Path under /public for the watermark crest */
  logo: string;
  /** Default tagline shown under the host signature when no tagline is entered */
  motto: string;
  /** Discord custom emoji wrapped around the motto in the Discord message */
  discordEmoji: string;
  /** If set, the Discord message reads "…aboard the USS X, auxiliary to the USS <auxiliaryTo>" */
  auxiliaryTo?: string;
  /** Watermark sizing on the page (fraction of page width) and opacity */
  watermark: { width: number; opacity: number };
}

export const SHIPS: ShipConfig[] = [
  {
    id: "genesis",
    name: "Genesis",
    prefix: "USS",
    // TODO: replace placeholder crest (currently a copy of the Gullinbursti art)
    logo: "ships/genesis.png",
    // TODO: set the Genesis motto
    motto: "",
    discordEmoji: ":Genesis:",
    watermark: { width: 0.5, opacity: 0.2 },
  },
];

export const DEFAULT_SHIP_ID = SHIPS[0]!.id;

export function getShip(id: string): ShipConfig {
  return SHIPS.find((s) => s.id === id) ?? SHIPS[0]!;
}

export function shipFullName(ship: ShipConfig): string {
  return `${ship.prefix} ${ship.name}`;
}
