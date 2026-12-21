import { describe, expect, it } from "vitest";
import { parseCustomEmoji, stripDiscordEmoji } from "../config/emojis";
import { insertAtCaret } from "./EmojiTextArea";

describe("insertAtCaret", () => {
  it("inserts at the caret with sensible spacing", () => {
    expect(insertAtCaret("Hello world", 5, 5, "⚓")).toEqual({ value: "Hello ⚓ world", caret: 8 });
    expect(insertAtCaret("", 0, 0, "⚓")).toEqual({ value: "⚓ ", caret: 2 });
    expect(insertAtCaret("End ", 4, 4, "⚓").value).toBe("End ⚓ ");
  });
  it("replaces a selection", () => {
    expect(insertAtCaret("a XYZ b", 2, 5, "⭐").value).toBe("a ⭐ b");
  });
});

describe("parseCustomEmoji", () => {
  it("parses static and animated, rejects unicode/junk", () => {
    expect(parseCustomEmoji("<:spice:1470481987356594288>")).toEqual({ animated: false, name: "spice", id: "1470481987356594288" });
    expect(parseCustomEmoji("<a:wave:123456789>")?.animated).toBe(true);
    expect(parseCustomEmoji("⚓")).toBeNull();
    expect(parseCustomEmoji(":spice:")).toBeNull();
  });
});

describe("stripDiscordEmoji", () => {
  it("removes custom codes and shortcodes but keeps unicode and times", () => {
    expect(stripDiscordEmoji("Sank it <:Ship:123456> :Skull: ⚓ at 10:30")).toBe("Sank it ⚓ at 10:30");
  });
});
