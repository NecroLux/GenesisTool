import { describe, expect, it } from "vitest";
import { ordinal } from "../../lib/format";
import { formatDiscordMessage } from "./discord";
import { goldEarned, logTitle, lootLines, sortedCrew } from "./logic";
import { sampleLog } from "./sampleData";
import { defaultLog, sanitize } from "./store";

describe("ordinal", () => {
  it.each([[1, "1st"], [2, "2nd"], [3, "3rd"], [4, "4th"], [11, "11th"], [12, "12th"], [13, "13th"], [21, "21st"], [112, "112th"]])(
    "%s → %s",
    (n, s) => expect(ordinal(n)).toBe(s),
  );
  it("blank is empty", () => expect(ordinal("")).toBe(""));
});

describe("gold earned", () => {
  it("auto-calculates end − start, tolerating separators", () => {
    expect(goldEarned({ ...defaultLog(), startGold: "1,000", endGold: "6,250" })).toBe("5250");
  });
  it("manual override wins", () => {
    expect(goldEarned({ ...defaultLog(), startGold: "1", endGold: "9", goldEarnedOverride: "42" })).toBe("42");
  });
  it("blank when no inputs", () => expect(goldEarned(defaultLog())).toBe(""));
});

describe("loot", () => {
  it("shows tea only when entered", () => {
    expect(lootLines({ ...defaultLog(), tea: "3" }).map((l) => l.key)).toContain("tea");
  });
  it("hides zero ancient coins / fish", () => {
    const keys = lootLines({ ...defaultLog(), ancientCoins: "0" }).map((l) => l.key);
    expect(keys).toEqual(["gold", "doubloons"]);
  });
});

describe("crew sorting", () => {
  it("most senior first, gendered variants equal, unnamed dropped", () => {
    const crew = [
      { id: "a", name: "A", rank: "Seaman", discordId: "", role: "", isRep: false },
      { id: "b", name: "B", rank: "Admiral", discordId: "", role: "", isRep: false },
      { id: "c", name: "", rank: "Captain", discordId: "", role: "", isRep: false },
      { id: "d", name: "D", rank: "Seawoman", discordId: "", role: "", isRep: false },
    ];
    expect(sortedCrew(crew).map((c) => c.id)).toEqual(["b", "a", "d"]);
  });
});

describe("title", () => {
  it("first voyage is the Maiden voyage", () => {
    expect(logTitle({ ...defaultLog(), voyageNumber: "1" })).toBe("Maiden Voyage Log of the USS Genesis");
  });
});

describe("discord message", () => {
  it("patrol", () => {
    const msg = formatDiscordMessage(sampleLog("patrol"));
    expect(msg).toContain("<@123456789>'s log of the 5th voyage (Patrol) aboard the USS Genesis.");
    expect(msg).toContain(":Gold: Gold: 5,250");
    expect(msg).toContain("3x Merchant Vessel Encountered");
    expect(msg).toContain(":tea: Tea Saved/Dumped: 4");
    expect(msg).toContain("<@234567890> - Gunner :Cannon:"); // Gunner emoji was missing in the old tool
    expect(msg).toContain("<@567890123> - Helm :Wheel: [REP]");
    expect(msg).toMatch(/<:Genesis:\d+> Fortune favours the bold <:Genesis:\d+>$/);
  });
  it("skirmish", () => {
    const msg = formatDiscordMessage(sampleLog("skirmish"));
    expect(msg).toContain("(Skirmish)");
    expect(msg).toContain("**Team:** Athena");
    expect(msg).toContain("2. Athena vs Reaper (loss) - Caught off guard by their anchor strategy");
  });
});

describe("saved-state sanitising", () => {
  it("drops wrong-typed and unknown keys", () => {
    expect(sanitize({ body: "hi", crew: "not-an-array", bogus: 1, goldEarnedOverride: null })).toEqual({ body: "hi", goldEarnedOverride: null });
  });
  it("handles garbage", () => {
    expect(sanitize(null)).toEqual({});
    expect(sanitize("x")).toEqual({});
  });
});
