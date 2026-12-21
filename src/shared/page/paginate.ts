/**
 * Split text into pages by real measurement.
 * `measure(text)` returns the rendered height of `text` in the page body box.
 * Binary-searches the cut point per page (O(pages · log words) measurements),
 * and preserves all original whitespace including single line breaks.
 */
export function paginate(
  text: string,
  measure: (text: string) => number,
  firstPageMax: number,
  otherPageMax: number,
): string[] {
  const normalized = text.replace(/\r\n/g, "\n").trim();
  if (!normalized) return [""];

  // Word boundaries: end index of each word in the string.
  const ends: number[] = [];
  const re = /\S+/g;
  let m: RegExpExecArray | null;
  while ((m = re.exec(normalized))) ends.push(m.index + m[0].length);

  const pages: string[] = [];
  let start = 0;
  let wordIdx = 0;
  while (wordIdx < ends.length) {
    const max = pages.length === 0 ? firstPageMax : otherPageMax;
    // Largest k (words from wordIdx) that fits; at least 1 so we always progress.
    let lo = 1;
    let hi = ends.length - wordIdx;
    if (measure(normalized.slice(start, ends[wordIdx + hi - 1])) <= max) lo = hi;
    else {
      while (lo < hi) {
        const mid = Math.ceil((lo + hi) / 2);
        if (measure(normalized.slice(start, ends[wordIdx + mid - 1])) <= max) lo = mid;
        else hi = mid - 1;
      }
    }
    const end = ends[wordIdx + lo - 1]!;
    pages.push(normalized.slice(start, end).trim());
    wordIdx += lo;
    start = end;
  }
  return pages;
}
