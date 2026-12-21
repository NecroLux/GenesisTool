import { describe, expect, it } from "vitest";
import { paginate } from "./paginate";

// Fake measurer: every 10 characters = 1 line of height 10.
const measure = (t: string) => Math.ceil(t.length / 10) * 10;

describe("paginate", () => {
  it("empty text → one empty page", () => expect(paginate("  ", measure, 100, 100)).toEqual([""]));

  it("fits on one page", () => expect(paginate("hello world", measure, 100, 100)).toEqual(["hello world"]));

  it("splits on word boundaries and loses no words", () => {
    const words = Array.from({ length: 60 }, (_, i) => `w${i}`);
    const text = words.join(" ");
    const pages = paginate(text, measure, 50, 80);
    expect(pages.length).toBeGreaterThan(1);
    pages.forEach((p, i) => expect(measure(p)).toBeLessThanOrEqual(i === 0 ? 50 : 80));
    expect(pages.join(" ").split(/\s+/)).toEqual(words);
  });

  it("keeps single line breaks", () => {
    expect(paginate("line one\nline two", measure, 1000, 1000)).toEqual(["line one\nline two"]);
  });

  it("always progresses even if one word is too tall", () => {
    expect(paginate("supercalifragilistic x", measure, 10, 10)).toEqual(["supercalifragilistic", "x"]);
  });
});
