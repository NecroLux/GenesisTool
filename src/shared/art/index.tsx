/**
 * Genesis artwork, drawn as inline SVG so it scales cleanly, themes easily and exports reliably.
 * Motif: a compass at sea with the sun rising over the horizon — rebirth, "Ex Nihilo Creatus".
 */
import { PAGE } from "../../config/appearance";

/** 4-point compass star path centred on 0,0 with radius r (long) and w (waist). */
const star = (r: number, w: number) => `M0 ${-r} L${w} ${-w} L${r} 0 L${w} ${w} L0 ${r} L${-w} ${w} L${-r} 0 L${-w} ${-w} Z`;

/** Classic 32-point compass rose for use as a faint watermark. */
export function CompassRose({ size, color, opacity }: { size: number; color: string; opacity: number }) {
  return (
    <svg width={size} height={size} viewBox="-100 -100 200 200" style={{ opacity }} aria-hidden="true">
      <g fill="none" stroke={color}>
        <circle r="96" strokeWidth="1.2" />
        <circle r="90" strokeWidth="0.6" />
        <circle r="40" strokeWidth="0.6" />
        {Array.from({ length: 64 }, (_, i) => (
          <line key={i} x1="0" y1="-90" x2="0" y2={i % 2 ? -86 : -82} strokeWidth="0.6" transform={`rotate(${i * 5.625})`} />
        ))}
      </g>
      {[45, 0].map((rot, k) => (
        <g key={rot} transform={`rotate(${rot})`}>
          {[0, 90, 180, 270].map((a) => (
            <g key={a} transform={`rotate(${a})`}>
              <path d={`M0 0 L${k ? 9 : 6} ${k ? -9 : -6} L0 ${k ? -86 : -60} Z`} fill={color} />
              <path d={`M0 0 L${k ? -9 : -6} ${k ? -9 : -6} L0 ${k ? -86 : -60} Z`} fill="none" stroke={color} strokeWidth="0.8" />
            </g>
          ))}
        </g>
      ))}
    </svg>
  );
}

/** Generated chart paper: warm stock, faint grid, rhumb lines and a compass rose. */
export function GenesisPaper() {
  const rhumbs = Array.from({ length: 16 }, (_, i) => i * 22.5);
  return (
    <div
      className="absolute inset-0"
      style={{
        backgroundColor: "#f2e8d5",
        backgroundImage: [
          "radial-gradient(120% 90% at 50% 45%, transparent 55%, rgb(150 110 70 / 0.28) 100%)",
          "radial-gradient(60% 40% at 50% 0%, rgb(224 132 58 / 0.10), transparent 70%)",
          "linear-gradient(rgb(60 40 90 / 0.055) 1px, transparent 1px)",
          "linear-gradient(90deg, rgb(60 40 90 / 0.055) 1px, transparent 1px)",
        ].join(","),
        backgroundSize: "auto, auto, 34px 34px, 34px 34px",
      }}
    >
      <svg className="absolute inset-0" width={PAGE.width} height={PAGE.height} aria-hidden="true">
        <filter id="paper-grain">
          <feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="2" stitchTiles="stitch" />
          <feColorMatrix values="0 0 0 0 0.35  0 0 0 0 0.25  0 0 0 0 0.15  0 0 0 0.5 0" />
        </filter>
        <rect width="100%" height="100%" filter="url(#paper-grain)" opacity="0.18" />
        <g stroke="#4f3f78" strokeOpacity="0.09" strokeWidth="1">
          {rhumbs.map((a) => (
            <line key={a} x1={170} y1={PAGE.height - 190} x2={170 + 1600 * Math.cos((a * Math.PI) / 180)} y2={PAGE.height - 190 - 1600 * Math.sin((a * Math.PI) / 180)} />
          ))}
        </g>
      </svg>
      <div className="absolute" style={{ left: 170 - 110, top: PAGE.height - 190 - 110 }}>
        <CompassRose size={220} color="#4f3f78" opacity={0.13} />
      </div>
    </div>
  );
}

/** Generated border: double ink rule, dotted rope line, compass stars at corners and midpoints. */
export function GenesisFrame() {
  const W = PAGE.width;
  const H = PAGE.height;
  const o = 24; // outer inset
  const i = 34; // inner inset
  const ink = PAGE.ink;
  const accent = PAGE.accentInk;
  const corners = [[i, i], [W - i, i], [i, H - i], [W - i, H - i]];
  const mids = [[W / 2, i], [W / 2, H - i], [i, H / 2], [W - i, H / 2]];
  return (
    <svg className="absolute inset-0 pointer-events-none" width={W} height={H} aria-hidden="true">
      <rect x={o} y={o} width={W - 2 * o} height={H - 2 * o} fill="none" stroke={ink} strokeWidth="2.5" strokeOpacity="0.85" />
      <rect x={(o + i) / 2} y={(o + i) / 2} width={W - o - i} height={H - o - i} fill="none" stroke={accent} strokeWidth="1.6" strokeDasharray="0.5 5" strokeLinecap="round" />
      <rect x={i} y={i} width={W - 2 * i} height={H - 2 * i} fill="none" stroke={accent} strokeWidth="1" strokeOpacity="0.9" />
      {corners.map(([x, y], k) => (
        <g key={k} transform={`translate(${x} ${y})`}>
          <circle r="11" fill="#f2e8d5" stroke={ink} strokeWidth="1" />
          <path d={star(16, 3)} fill={ink} />
          <path d={star(8, 2)} fill={accent} transform="rotate(45)" />
        </g>
      ))}
      {mids.map(([x, y], k) => (
        <g key={k} transform={`translate(${x} ${y})`}>
          <rect x="-26" y="-6" width="52" height="12" fill="#f2e8d5" transform={k < 2 ? undefined : "rotate(90)"} />
          <path d={star(7, 2)} fill={accent} />
          <circle r="2" fill={ink} cx={k < 2 ? -16 : 0} cy={k < 2 ? 0 : -16} />
          <circle r="2" fill={ink} cx={k < 2 ? 16 : 0} cy={k < 2 ? 0 : 16} />
        </g>
      ))}
    </svg>
  );
}

/** Horizontal divider: rule — star — rule. */
export function Ornament({ width = 320, color = PAGE.accentInk }: { width?: number; color?: string }) {
  const c = width / 2;
  return (
    <svg width={width} height="20" viewBox={`0 0 ${width} 20`} aria-hidden="true" style={{ display: "block", margin: "0 auto" }}>
      <line x1="0" y1="10" x2={c - 22} y2="10" stroke={color} strokeWidth="1" />
      <line x1={c + 22} y1="10" x2={width} y2="10" stroke={color} strokeWidth="1" />
      <circle cx={c - 16} cy="10" r="1.8" fill={color} />
      <circle cx={c + 16} cy="10" r="1.8" fill={color} />
      <path d={star(9, 2.2)} transform={`translate(${c} 10)`} fill={color} />
    </svg>
  );
}

/** Tea crate icon for the loot ledger. */
export function TeaIcon({ size = 32 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 32 32" aria-hidden="true">
      <rect x="4" y="9" width="24" height="18" rx="1.5" fill="#a8743f" stroke="#5a3a1c" strokeWidth="1.4" />
      <path d="M4 15 H28 M4 21 H28" stroke="#5a3a1c" strokeWidth="1" />
      <path d="M8 9 L8 27 M24 9 L24 27" stroke="#7a4f27" strokeWidth="1" />
      <path d="M16 3 C11 5 11 9 16 9 C21 9 21 5 16 3 Z" fill="#4f7a3a" stroke="#2f4f22" strokeWidth="1" />
      <path d="M16 4 V9" stroke="#2f4f22" strokeWidth="0.8" />
    </svg>
  );
}
