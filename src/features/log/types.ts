import type { Faction } from "../../config/roles";

export type LogMode = "patrol" | "skirmish";

export interface CrewMember {
  id: string;
  /** Roster sailor this row came from, if any */
  sailorId?: string;
  rank: string;
  name: string;
  discordId: string;
  role: string;
  isRep: boolean;
  isGrenadier?: boolean;
  /** Surgeons only sail on skirmishes; ignored on patrol logs */
  isSurgeon?: boolean;
  /** Emoji shown before this sailor in Discord (defaults to the ship emoji) */
  emoji?: string;
}

export interface LogEvent {
  id: string;
  count: number;
  text: string;
  /** Emojis appended to the event line in Discord */
  icons?: string;
}

export interface Dive {
  id: string;
  ourTeam: Faction;
  enemyTeam: Faction;
  outcome: "win" | "loss";
  notes: string;
}

export interface LogData {
  mode: LogMode;
  shipId: string;
  voyageNumber: string;
  crew: CrewMember[];
  /** id of the crew member who hosted/signs the log */
  hostId: string;
  body: string;
  tagline: string;
  // Patrol
  events: LogEvent[];
  startGold: string;
  endGold: string;
  /** Manual override for gold earned; null = auto (end − start) */
  goldEarnedOverride: string | null;
  doubloons: string;
  ancientCoins: string;
  fish: string;
  /** Optional: tea crates handed in / sunk */
  teaSaved: string;
  teaDumped: string;
  // Skirmish
  ourTeam: Faction;
  dives: Dive[];
}
