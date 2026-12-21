import { describe, expect, it } from "vitest";
import { findSailor, isSynced, parseRosterFile, searchRoster, upsertSailor, type Sailor } from "./roster";

const base: Sailor[] = [
  { id: "a", name: "John Blackhook", rank: "Admiral", discordId: "123456789012345678", role: "Helm", notes: "", emoji: "" },
  { id: "b", name: "Erik Saltbeard", rank: "Seaman", discordId: "", role: "", notes: "", emoji: "" },
];

describe("roster", () => {
  it("finds by id, then discord id, then name (case-insensitive)", () => {
    expect(findSailor(base, { sailorId: "b" })?.id).toBe("b");
    expect(findSailor(base, { discordId: "<@123456789012345678>" })?.id).toBe("a");
    expect(findSailor(base, { name: "  erik saltbeard " })?.id).toBe("b");
    expect(findSailor(base, { name: "Nobody" })).toBeUndefined();
  });

  it("updates an existing sailor without blanking saved fields", () => {
    const { roster, sailor } = upsertSailor(base, { name: "Erik Saltbeard", rank: "Able Seaman", discordId: "" });
    expect(roster).toHaveLength(2);
    expect(sailor).toMatchObject({ id: "b", rank: "Able Seaman" });
    const again = upsertSailor(base, { name: "John Blackhook", rank: "", discordId: "" }).sailor;
    expect(again.rank).toBe("Admiral");
    expect(again.discordId).toBe("123456789012345678");
  });

  it("adds new sailors", () => {
    const { roster, sailor } = upsertSailor(base, { name: "New Hand", rank: "Recruit", discordId: "<@999999999999999999>" });
    expect(roster).toHaveLength(3);
    expect(sailor.discordId).toBe("999999999999999999");
  });

  it("detects whether crew data matches the roster", () => {
    expect(isSynced(base, { name: "John Blackhook", rank: "Admiral", discordId: "123456789012345678" })).toBe(true);
    expect(isSynced(base, { name: "John Blackhook", rank: "Captain", discordId: "" })).toBe(false); // promoted
    expect(isSynced(base, { name: "Stranger" })).toBe(false);
  });

  it("searches, most senior first, excluding already-picked", () => {
    expect(searchRoster(base, "").map((s) => s.id)).toEqual(["a", "b"]);
    expect(searchRoster(base, "salt").map((s) => s.id)).toEqual(["b"]);
    expect(searchRoster(base, "", ["a"]).map((s) => s.id)).toEqual(["b"]);
  });

  it("parses exported files and rejects junk", () => {
    expect(parseRosterFile(JSON.stringify({ sailors: [{ name: "A", rank: "Recruit" }, { rank: "no name" }] }))).toHaveLength(1);
    expect(() => parseRosterFile("{}")).toThrow();
  });
});
