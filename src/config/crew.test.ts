import { hostPost } from "./crew";

describe("hostPost", () => {
  it("finds a built-in host's post by Discord ID", () => {
    expect(hostPost("506086639077031949")).toBe("First Officer");
    expect(hostPost("<@775164920139874385>")).toBe("Commanding Officer");
    expect(hostPost("123")).toBe("");
  });
});
