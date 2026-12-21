import { useLayoutEffect, useState } from "react";
import { PAGE } from "../../config/appearance";
import { fontStack } from "../appearance";
import { paginate } from "./paginate";

/** Styles for the body text block — shared by the page renderer and the measurer so they can't drift. */
export const bodyTextStyle = (font: string): React.CSSProperties => ({
  fontFamily: fontStack(font),
  fontSize: PAGE.bodyFontSize,
  lineHeight: PAGE.bodyLineHeight,
  whiteSpace: "pre-wrap",
  overflowWrap: "break-word",
  padding: 8,
  boxSizing: "border-box",
  width: PAGE.width - PAGE.padding * 2,
});

export const titleStyle = (font: string): React.CSSProperties => ({
  fontFamily: fontStack(font),
  fontSize: 60,
  fontWeight: 700,
  lineHeight: 1.3,
  textAlign: "center",
  whiteSpace: "pre-wrap",
  margin: "48px 64px 32px",
  boxSizing: "border-box",
  width: PAGE.width - PAGE.padding * 2 - 128,
});

const TITLE_MARGIN_Y = 48 + 32;
const CONTENT_HEIGHT = PAGE.height - PAGE.padding * 2 - PAGE.footer;

const UNITLESS = new Set(["lineHeight", "fontWeight", "opacity", "zIndex"]);

/** Apply React-style CSS to a raw element (React adds "px" to numbers; the DOM doesn't). */
function applyStyle(el: HTMLElement, style: React.CSSProperties) {
  for (const [k, v] of Object.entries(style)) {
    (el.style as unknown as Record<string, string>)[k] = typeof v === "number" && !UNITLESS.has(k) ? `${v}px` : String(v);
  }
}

function makeMeasurer(style: React.CSSProperties): HTMLDivElement {
  const el = document.createElement("div");
  applyStyle(el, { ...style, position: "absolute", left: "-100000px", top: 0, visibility: "hidden", margin: 0 });
  document.body.appendChild(el);
  return el;
}

/** Re-runs whenever text/fonts change and again once web fonts finish loading. */
export function usePagination(body: string, title: string, titleFont: string, bodyFont: string): string[] {
  const [pages, setPages] = useState<string[]>([body]);
  const [fontsTick, setFontsTick] = useState(0);

  useLayoutEffect(() => {
    const bump = () => setFontsTick((t) => t + 1);
    document.fonts?.addEventListener?.("loadingdone", bump);
    document.fonts?.ready.then(bump);
    return () => document.fonts?.removeEventListener?.("loadingdone", bump);
  }, []);

  useLayoutEffect(() => {
    const titleEl = makeMeasurer(titleStyle(titleFont));
    const bodyEl = makeMeasurer(bodyTextStyle(bodyFont));
    try {
      titleEl.textContent = title;
      const titleHeight = titleEl.offsetHeight + TITLE_MARGIN_Y;
      const measure = (t: string) => {
        bodyEl.textContent = t;
        return bodyEl.offsetHeight;
      };
      setPages(paginate(body, measure, CONTENT_HEIGHT - titleHeight, CONTENT_HEIGHT));
    } finally {
      titleEl.remove();
      bodyEl.remove();
    }
  }, [body, title, titleFont, bodyFont, fontsTick]);

  return pages;
}
