/**
 * Document layout primitives shared by the page renderer AND the paginator.
 * Anything that affects text height lives here so measurement can't drift from rendering.
 */
import type { CSSProperties } from "react";
import { fontScale, PAGE } from "../../config/appearance";
import { Ornament } from "../art";
import { fontStack } from "../appearance";

export const CONTENT_WIDTH = PAGE.width - PAGE.padding * 2;
export const CONTENT_HEIGHT = PAGE.height - PAGE.padding * 2 - PAGE.footer;

export const bodyTextStyle = (font: string): CSSProperties => ({
  fontFamily: fontStack(font),
  fontSize: Math.round(PAGE.bodyFontSize * fontScale(font)),
  lineHeight: PAGE.bodyLineHeight,
  whiteSpace: "pre-wrap",
  overflowWrap: "break-word",
  padding: 8,
  boxSizing: "border-box",
  width: CONTENT_WIDTH,
});

const TITLE_SIDE_MARGIN = 40;
export const titleTextStyle = (font: string): CSSProperties => ({
  fontFamily: fontStack(font),
  fontSize: Math.round(PAGE.titleFontSize * fontScale(font)),
  fontWeight: 700,
  lineHeight: 1.18,
  textAlign: "center",
  whiteSpace: "pre-wrap",
  boxSizing: "border-box",
  width: CONTENT_WIDTH - TITLE_SIDE_MARGIN * 2,
  margin: `0 ${TITLE_SIDE_MARGIN}px`,
});

/** Fixed-height parts of the first-page header (kicker, gaps, ornament). Title height is measured. */
const HEADER = { top: 6, kicker: 22, kickerGap: 12, ornamentGap: 16, ornament: 20, bottom: 22 } as const;
export const HEADER_FIXED_HEIGHT = Object.values(HEADER).reduce((a, b) => a + b, 0);

export const kickerStyle: CSSProperties = {
  fontFamily: "'Cinzel', serif",
  fontWeight: 700,
  fontSize: 15,
  letterSpacing: "0.32em",
  textTransform: "uppercase",
  color: PAGE.accentInk,
  textAlign: "center",
};

/** Small-caps kicker + title + ornament. Heights are pinned to HEADER so pagination stays exact. */
export function DocHeader({ kicker, title, titleFont }: { kicker: string; title: string; titleFont: string }) {
  return (
    <div style={{ paddingTop: HEADER.top, paddingBottom: HEADER.bottom }}>
      <div style={{ ...kickerStyle, height: HEADER.kicker, lineHeight: `${HEADER.kicker}px`, marginBottom: HEADER.kickerGap }}>{kicker}</div>
      <h2 style={titleTextStyle(titleFont)}>{title}</h2>
      <div style={{ marginTop: HEADER.ornamentGap, height: HEADER.ornament }}>
        <Ornament width={300} />
      </div>
    </div>
  );
}
