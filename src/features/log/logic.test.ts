import { describe, expect, it } from "vitest";
import { ordinal } from "../../lib/format";
import { formatDiscordMessage } from "./discord";
import { crewTags, goldEarned, logTitle, lootLines, sortedCrew } from "./logic";
import { sampleLog } from "./sampleData";
import { defaultLog, sanitize } from "./store";
import { DEFAULT_EMOJI_SETTINGS, type EmojiSettings } from "../../config/emojis";
import type { LogData } from "./types";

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
    expect(lootLines(defaultLog()).map((l) => l.key)).not.toContain("teaSaved");
    expect(lootLines({ ...defaultLog(), teaSaved: "3", teaDumped: "2" }).map((l) => l.key)).toEqual(expect.arrayContaining(["teaSaved", "teaDumped"]));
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
  const G = "<:Genesis:1487992816368877618>";
  const emojis: EmojiSettings = {
    ...DEFAULT_EMOJI_SETTINGS,
    loot: { gold: "<:Gold:1>", doubloons: "<:Doubloon:2>", ancientCoins: "<:AC:3>", fish: "🐟", tea: "🫖" },
    roles: { Helm: "<:Wheel:4>", Cannons: "<:Cannon:5>", Carpenter: "<:Planks:6>", Flex: "<:Sword:7>" },
    ranks: { ...DEFAULT_EMOJI_SETTINGS.ranks, Midshipman: "<:MID:8>", "Junior Petty Officer": "<:JPO:9>", Able: "<:AB:10>" },
  };

  it("reproduces the Genesis patrol log post", () => {
    const log: LogData = {
      ...defaultLog(),
      voyageNumber: "42",
      body: "At first light we awoke at Dagger Tooth Outpost.\n\nWith our coffers suitably filled, we dismissed the crew.",
      startGold: "",
      endGold: "",
      goldEarnedOverride: "548198",
      doubloons: "0",
      ancientCoins: "0",
      teaSaved: "3",
      events: [
        { id: "1", count: 1, text: "Gilded voyage for Athenas Fortune", icons: "<:Flag:11> <:Map:12>" },
        { id: "2", count: 1, text: "Skeleton Fleet", icons: "<:SkS:13><:SkS:13><:SkS:13>" },
      ],
      crew: [
        { id: "a", name: "Allspice", rank: "Midshipman", discordId: "100000000000000001", role: "Carpenter", isRep: false },
        { id: "b", name: "Necringle", rank: "Able", discordId: "100000000000000003", role: "Cannons", isRep: false },
        { id: "c", name: "Jelly", rank: "Junior Petty Officer", discordId: "100000000000000002", role: "Helm", isRep: false },
        { id: "d", name: "Rov", rank: "Able", discordId: "100000000000000004", role: "Flex", isRep: false, emoji: "<:Crown:14>" },
      ],
      hostId: "a",
    };
    expect(formatDiscordMessage(log, emojis)).toBe(`**<@100000000000000001>'s Official Log (Patrol) for the 42nd Voyage of the USS Genesis.**

At first light we awoke at Dagger Tooth Outpost.

With our coffers suitably filled, we dismissed the crew.

**Requisition:**
<:Gold:1> : 548,198
<:Doubloon:2> : 0
<:AC:3> : 0
Tea Crates Saved: 3 🫖

**Events:**
Gilded voyage for Athenas Fortune x1 <:Flag:11> <:Map:12>
Skeleton Fleet x1 <:SkS:13><:SkS:13><:SkS:13>

**Crew:**
${G}<:MID:8><@100000000000000001> - Carpenter <:Planks:6>
${G}<:JPO:9><@100000000000000002> - Helm <:Wheel:4>
${G}<:AB:10><@100000000000000003> - Cannons <:Cannon:5>
<:Crown:14><:AB:10><@100000000000000004> - Flex <:Sword:7>


${G} ***Ex Nihilo Creatus, Semper Invictus*** ${G}`);
  });

  it("falls back to labels when no loot emoji is set, and uses the tagline", () => {
    const msg = formatDiscordMessage(sampleLog("patrol"), { ...emojis, loot: { gold: "", doubloons: "", ancientCoins: "", fish: "", tea: "" } });
    expect(msg).toContain("Gold : 5,250\nDoubloons : 180\nAncient Coins : 25\nFish : 12\nTea Crates Saved: 4\nTea Crates Dumped: 1\n");
    expect(msg).toContain("Merchant Vessel Encountered x3 🚢");
    expect(msg).toMatch(/\*\*\*Fortune favours the bold\*\*\* <:Genesis:\d+>$/);
  });

  it("skirmish", () => {
    const msg = formatDiscordMessage(sampleLog("skirmish"));
    expect(msg).toContain("Official Log (Skirmish) for the 3rd Voyage");
    expect(msg).toContain("**Team:** Athena");
    expect(msg).toContain("2. Athena vs Reaper (loss) - Caught off guard by their anchor strategy");
  });

  it("renames legacy Gunner role on load", () => {
    const out = sanitize({ crew: [{ id: "x", name: "A", rank: "", discordId: "", role: "Gunner", isRep: false }] });
    expect(out.crew?.[0]?.role).toBe("Cannons");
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

describe("crew tags", () => {
  const c = { id: "x", name: "Necro", rank: "Able", discordId: "1", role: "Helm", isRep: true, isGrenadier: true, isSurgeon: true };
  it("shows Surgeon only on skirmishes", () => {
    expect(crewTags(c, "skirmish")).toEqual(["REP", "Grenadier", "Surgeon"]);
    expect(crewTags(c, "patrol")).toEqual(["REP", "Grenadier"]);
    expect(crewTags({ ...c, isRep: false, isGrenadier: undefined, isSurgeon: false }, "skirmish")).toEqual([]);
  });
  it("adds the tags to the Discord crew line", () => {
    const log = { ...defaultLog(), mode: "skirmish" as const, crew: [c] };
    expect(formatDiscordMessage(log)).toContain("<@1> - Helm :Wheel: [REP] [Grenadier] [Surgeon]");
  });
});
