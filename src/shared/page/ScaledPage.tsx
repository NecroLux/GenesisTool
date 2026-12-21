import { useLayoutEffect, useRef, useState, type ReactNode } from "react";
import { PAGE } from "../../config/appearance";

/**
 * Shrinks a full-size page to fit its container width (never enlarges).
 * The page itself stays at native size, so exports capture it un-scaled.
 */
export function ScaledPage({ children }: { children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  const [scale, setScale] = useState(1);

  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    const update = () => setScale(Math.min(1, el.clientWidth / PAGE.width) || 1);
    update();
    const ro = new ResizeObserver(update);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  return (
    <div ref={ref} className="w-full" style={{ maxWidth: PAGE.width }}>
      <div className="overflow-hidden rounded-sm shadow-[0_10px_40px_rgba(0,0,0,0.55),0_0_0_1px_rgba(122,102,171,0.25)]" style={{ width: PAGE.width * scale, height: PAGE.height * scale }}>
        <div style={{ transform: `scale(${scale})`, transformOrigin: "top left", width: PAGE.width, height: PAGE.height }}>{children}</div>
      </div>
    </div>
  );
}
