import { useEffect, useState } from "react";

/** Minimal hash router: "#/awards" → "awards". Hash routes work on GitHub Pages without 404 tricks. */
export function useHashRoute<T extends string>(routes: readonly T[], fallback: T): [T, (r: T) => void] {
  const read = () => {
    const r = window.location.hash.replace(/^#\/?/, "") as T;
    return routes.includes(r) ? r : fallback;
  };
  const [route, setRoute] = useState<T>(read);
  useEffect(() => {
    const onChange = () => setRoute(read());
    window.addEventListener("hashchange", onChange);
    return () => window.removeEventListener("hashchange", onChange);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  return [route, (r) => { window.location.hash = `/${r}`; }];
}
