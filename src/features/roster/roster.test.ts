import { describe, expect, it } from "vitest";
import { findSailor, isSynced, parseRosterFile, searchRoster, seedHosts, upsertSailor, type Sailor } from "./roster";

const base: Sailor[] = [
  { id: "a", name: "John Blackhook", rank: "Admiral", discordId: "123456789012345678", host: true },
  { id: "b", name: "Erik Saltbeard", rank: "Seaman", discordId: "", host: false },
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
    expect(sailor).toMatchObject({ id: "b", rank: "Able", host: false });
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

  it("keeps the host flag unless it is changed", () => {
    expect(upsertSailor(base, { name: "John Blackhook" }).sailor.host).toBe(true);
    expect(upsertSailor(base, { name: "Erik Saltbeard", host: true }).sailor.host).toBe(true);
  });

  it("parses exported files, merging old Able ranks and ignoring retired fields", () => {
    const [s] = parseRosterFile(JSON.stringify([{ name: "Necro", rank: "Able Seawoman", role: "Helm", notes: "x", host: true }]));
    expect(s).toEqual({ name: "Necro", rank: "Able", discordId: "", host: true });
  });

  it("adds built-in hosts once, marking existing sailors instead of duplicating them", () => {
    const hosts = [
      { rank: "Petty Officer", name: "Ghastly", discordId: "341742869541027842" },
      { rank: "Rear Admiral", name: "Someone Else", discordId: "123456789012345678" },
    ];
    const roster = seedHosts([{ ...base[0]!, host: false }, base[1]!], hosts);
    expect(roster).toHaveLength(3);
    expect(roster.find((s) => s.id === "a")).toMatchObject({ name: "John Blackhook", rank: "Admiral", host: true });
    expect(roster.find((s) => s.name === "Ghastly")).toMatchObject({ rank: "Petty Officer", host: true });
  });

  it("parses exported files and rejects junk", () => {
    expect(parseRosterFile(JSON.stringify({ sailors: [{ name: "A", rank: "Recruit" }, { rank: "no name" }] }))).toHaveLength(1);
    expect(() => parseRosterFile("{}")).toThrow();
  });
});
