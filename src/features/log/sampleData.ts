import { DEFAULT_SHIP_ID } from "../../config/ships";
import { defaultLog } from "./store";
import type { LogData, LogMode } from "./types";

const crew = [
  { id: "s1", name: "John Blackhook", discordId: "123456789", rank: "Admiral", role: "Helm", isRep: false },
  { id: "s2", name: "Rupert Ironside", discordId: "234567890", rank: "Captain", role: "Cannons", isRep: false },
  { id: "s3", name: "Dirk Wavecrest", discordId: "345678901", rank: "Lieutenant", role: "Carpenter", isRep: false },
  { id: "s4", name: "Jorg Stormbreaker", discordId: "456789012", rank: "Seaman", role: "Flex", isRep: false },
  { id: "s5", name: "Erik Saltbeard", discordId: "567890123", rank: "Marine", role: "Helm", isRep: true },
];

export function sampleLog(mode: LogMode): LogData {
  const base: LogData = { ...defaultLog(), mode, shipId: DEFAULT_SHIP_ID, crew, hostId: "s1", tagline: "Fortune favours the bold" };
  if (mode === "patrol") {
    return {
      ...base,
      voyageNumber: "5",
      body: "Set sail at dawn under favourable winds. Encountered three merchant vessels and one skeleton galleon. All encounters resolved favourably.\n\nCrew performed excellently throughout the expedition. Returned to port with full holds and morale high.",
      events: [
        { id: "e1", count: 3, text: "Merchant Vessel Encountered", icons: "🚢" },
        { id: "e2", count: 1, text: "Skeleton Galleon Vanquished" },
        { id: "e3", count: 1, text: "Legendary Treasure Map Found" },
      ],
      startGold: "1,000",
      endGold: "6,250",
      doubloons: "180",
      ancientCoins: "25",
      fish: "12",
      teaSaved: "4",
      teaDumped: "1",
    };
  }
  return {
    ...base,
    voyageNumber: "3",
    body: "Competed in intense skirmish battles against rival crews. Team displayed exceptional coordination and tactical prowess.",
    ourTeam: "Athena",
    dives: [
      { id: "d1", ourTeam: "Athena", enemyTeam: "Reaper", outcome: "win", notes: "Superior cannon work and smart positioning" },
      { id: "d2", ourTeam: "Athena", enemyTeam: "Reaper", outcome: "loss", notes: "Caught off guard by their anchor strategy" },
      { id: "d3", ourTeam: "Athena", enemyTeam: "Reaper", outcome: "win", notes: "Excellent teamwork, clean victory" },
    ],
  };
}
