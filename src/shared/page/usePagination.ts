import { useLayoutEffect, useState, type CSSProperties } from "react";
import { bodyTextStyle, CONTENT_HEIGHT, HEADER_FIXED_HEIGHT, titleTextStyle } from "./layout";
import { paginate } from "./paginate";

const UNITLESS = new Set(["lineHeight", "fontWeight", "opacity", "zIndex"]);

/** Apply React-style CSS to a raw element (React adds "px" to numbers; the DOM doesn't). */
function applyStyle(el: HTMLElement, style: CSSProperties) {
  for (const [k, v] of Object.entries(style)) {
    (el.style as unknown as Record<string, string>)[k] = typeof v === "number" && !UNITLESS.has(k) ? `${v}px` : String(v);
  }
}

function makeMeasurer(style: CSSProperties): HTMLDivElement {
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
    const titleEl = makeMeasurer(titleTextStyle(titleFont));
    const bodyEl = makeMeasurer(bodyTextStyle(bodyFont));
    try {
      titleEl.textContent = title;
      const headerHeight = HEADER_FIXED_HEIGHT + titleEl.offsetHeight;
      const measure = (t: string) => {
        bodyEl.textContent = t;
        return bodyEl.offsetHeight;
      };
      setPages(paginate(body, measure, CONTENT_HEIGHT - headerHeight, CONTENT_HEIGHT));
    } finally {
      titleEl.remove();
      bodyEl.remove();
    }
  }, [body, title, titleFont, bodyFont, fontsTick]);

  return pages;
}
