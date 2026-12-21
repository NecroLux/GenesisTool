/** 1 → "1st", 2 → "2nd", 11 → "11th". Returns "" for blank/invalid input. */
export function ordinal(value: string | number): string {
  const n = typeof value === "number" ? value : Number(String(value).trim());
  if (String(value).trim() === "" || !Number.isFinite(n)) return "";
  const rem100 = n % 100;
  if (rem100 >= 11 && rem100 <= 13) return `${n}th`;
  switch (n % 10) {
    case 1: return `${n}st`;
    case 2: return `${n}nd`;
    case 3: return `${n}rd`;
    default: return `${n}th`;
  }
}

/** Parse loosely-typed amounts like "5,250" or "1 000". Returns 0 for junk. */
export function parseAmount(value: string): number {
  const n = parseFloat(String(value).replace(/[^0-9.-]/g, ""));
  return Number.isFinite(n) ? n : 0;
}

/** Thousands-separated display; blank → "0". */
export function formatAmount(value: string): string {
  if (!value || !value.trim()) return "0";
  return parseAmount(value).toLocaleString("en-US");
}

export function uid(): string {
  return typeof crypto !== "undefined" && "randomUUID" in crypto
    ? crypto.randomUUID()
    : `${Date.now().toString(36)}-${Math.random().toString(36).slice(2)}`;
}
