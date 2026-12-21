import { twemojiCode } from "./DiscordPreview";

describe("twemojiCode", () => {
  it("drops the variation selector from single emoji", () => {
    expect(twemojiCode("⚔️")).toBe("2694");
    expect(twemojiCode("🫖")).toBe("1fad6");
  });
  it("keeps it in ZWJ sequences", () => {
    expect(twemojiCode("🏴‍☠️")).toBe("1f3f4-200d-2620-fe0f");
  });
});
