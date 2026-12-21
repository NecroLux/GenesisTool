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
/** Teapot for tea saved; a cracked red teapot with a shard broken off for tea dumped. */
export function TeaIcon({ size = 32, broken = false }: { size?: number; broken?: boolean }) {
  const c = broken
    ? { body: "#b83a32", shade: "#7d2019", line: "#4a130e", trim: "#e2b45a", hi: "#e87a6d" }
    : { body: "#3f7f8c", shade: "#265760", line: "#163238", trim: "#e2b45a", hi: "#86c0c9" };
  return (
    <svg width={size} height={size} viewBox="0 0 32 32" aria-hidden="true">
      {/* handle */}
      <path d="M8.5 13.5 C2.5 13 2.5 22.5 8.5 21.5" fill="none" stroke={c.line} strokeWidth="3.2" strokeLinecap="round" />
      <path d="M8.5 13.5 C2.5 13 2.5 22.5 8.5 21.5" fill="none" stroke={c.shade} strokeWidth="1.8" strokeLinecap="round" />
      {/* spout */}
      <path d="M23.5 15.5 C27 15 28.5 12 29.6 9.2 L31 9.8 C30.2 14 28.4 19.6 24.5 21 Z" fill={c.shade} stroke={c.line} strokeWidth="1" strokeLinejoin="round" />
      {/* body */}
      <path d="M7.5 15 C7.5 9.8 24.5 9.8 24.5 15 L24.5 19.5 C24.5 26 7.5 26 7.5 19.5 Z" fill={c.body} stroke={c.line} strokeWidth="1.1" />
      <path d="M10 14.5 C10.5 12.6 13 12 15 12" fill="none" stroke={c.hi} strokeWidth="1.3" strokeLinecap="round" opacity="0.8" />
      <path d="M7.9 17 H24.1" stroke={c.trim} strokeWidth="1" />
      {/* foot */}
      <path d="M10.5 24.2 H21.5 L20.6 26.6 H11.4 Z" fill={c.shade} stroke={c.line} strokeWidth="1" strokeLinejoin="round" />
      {/* lid + knob */}
      <path d="M10.6 11.6 C11 8.4 21 8.4 21.4 11.6 Z" fill={c.shade} stroke={c.line} strokeWidth="1" strokeLinejoin="round" />
      <circle cx="16" cy="7.4" r="1.7" fill={c.trim} stroke={c.line} strokeWidth="0.9" />
      {broken && (
        <>
          {/* missing chunk and crack */}
          <path d="M24.5 17.2 L21.2 18.6 L22.4 20.6 L20.4 22.2 L22.6 24.4 C23.8 23.2 24.5 21.6 24.5 19.5 Z" fill="#2a0c09" stroke={c.line} strokeWidth="0.9" strokeLinejoin="round" />
          <path d="M21.2 18.6 L18.6 16.4 L19.4 14.6 L17.2 12.4" fill="none" stroke={c.line} strokeWidth="1" strokeLinejoin="round" />
          {/* the shard that broke off */}
          <path d="M26.2 25.4 L29.6 24 L29 27.4 L26.8 28.2 Z" fill={c.body} stroke={c.line} strokeWidth="0.9" strokeLinejoin="round" />
        </>
      )}
    </svg>
  );
}
