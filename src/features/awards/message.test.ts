import { describe, expect, it } from "vitest";
import { getAward } from "../../config/awards";
import { awardNoun, cleanId, formatAwardMessage, isValidDiscordId } from "./message";
import type { AwardDraft } from "./store";

const spice = "<:spice:1470481987356594288>";

const example: Omit<AwardDraft, "note"> = {
  signer: { heading: "Scoville Citationssss!", emoji: spice, discordId: "506086639077031949", title: "First Officer", roleId: "977935623774162954" },
  recipients: [{ id: "r", name: "", discordId: "<@1275270213058822205>" }],
  awards: [{ id: "a", awardId: "honorable-voyager", citation: getAward("honorable-voyager")!.citation }],
};

describe("award message", () => {
  it("reproduces the reference award post exactly", () => {
    expect(formatAwardMessage(example)).toBe(
      `## ${spice} **Scoville Citationssss!** ${spice} 

In recognition of honourable duty and exemplary conduct, it is my distinct honour to deliver the following Medal to <@1275270213058822205>, a sailor of hearty spirit & valour:

**Honorable Voyager Medal**: Awarded for having dutifully attended 50 official voyages under this Commission, conducting themselves with no record of infraction nor abandonment of duty.

Signed, 
<@506086639077031949> ${spice} 
*First Officer* | <@&977935623774162954>

<:Genesis:1487992816368877618> ***Ex Nihilo Creatus, Semper Invictus*** <:Genesis:1487992816368877618>`,
    );
  });

  it("handles several recipients and awards", () => {
    const msg = formatAwardMessage({
      ...example,
      recipients: [{ id: "1", name: "", discordId: "111" }, { id: "2", name: "", discordId: "222" }, { id: "3", name: "", discordId: "333" }],
      awards: [
        { id: "a", awardId: "citation-of-voyages", citation: "x" },
        { id: "b", awardId: "sea-service-ribbon", citation: "y" },
      ],
    });
    expect(msg).toContain("the following Awards to <@111>, <@222> and <@333>, sailors of hearty spirit");
    expect(msg).toContain("**Citation of Voyages**: x\n\n**Sea Service Ribbon**: y");
  });

  it("works without the optional emoji/title/role", () => {
    const msg = formatAwardMessage({ ...example, signer: { heading: "Hi", emoji: "", discordId: "506086639077031949", title: "", roleId: "" } });
    expect(msg.startsWith("## **Hi** \n")).toBe(true);
    expect(msg).toContain("Signed, \n<@506086639077031949> \n\n<:Genesis:");
  });
});

describe("personal message", () => {
  it("goes between the citations and the signature, keeping the default citation", () => {
    const msg = formatAwardMessage({ ...example, note: "Proud to have you aboard, sailor. <:spice:1470481987356594288>" });
    expect(msg).toContain("abandonment of duty.\n\nProud to have you aboard, sailor. <:spice:1470481987356594288>\n\nSigned, ");
  });
  it("is omitted when blank", () => {
    expect(formatAwardMessage({ ...example, note: "   " })).toBe(formatAwardMessage(example));
  });
});

describe("helpers", () => {
  it("noun", () => {
    expect(awardNoun(["sea-service-ribbon"])).toBe("Ribbon");
    expect(awardNoun(["service-stripes-4"])).toBe("Service Stripes");
    expect(awardNoun(["honorable-voyager", "meritorious-voyager"])).toBe("Medals");
  });
  it("ids", () => {
    expect(cleanId("<@!1275270213058822205>")).toBe("1275270213058822205");
    expect(isValidDiscordId("1275270213058822205")).toBe(true);
    expect(isValidDiscordId("12345")).toBe(false);
  });
});
