/**
 * USN awards: requirements and who may award them (from the Secretary of the Navy's listings),
 * plus a default citation in the voice used for Genesis award posts. Citations are editable in the UI.
 */
export type AwardKind =
  | "Medal" | "Ribbon" | "Citation" | "Challenge Coin" | "Badge" | "Service Stripes" | "Cross" | "Accolade";

export interface AwardDef {
  id: string;
  name: string;
  group: string;
  kind: AwardKind;
  requirements: string[];
  responsible: string;
  /** id of the award that must already be held */
  prerequisite?: string;
  citation: string;
}

export const KIND_PLURAL: Record<AwardKind, string> = {
  Medal: "Medals", Ribbon: "Ribbons", Citation: "Citations", "Challenge Coin": "Challenge Coins",
  Badge: "Badges", "Service Stripes": "Service Stripes", Cross: "Crosses", Accolade: "Accolades",
};

const NO_INFRACTION = "conducting themselves with no record of infraction nor abandonment of duty";

const attend = (id: string, name: string, kind: AwardKind, n: number, responsible: string, prerequisite?: string, extra?: string): AwardDef => ({
  id, name, kind, group: "Voyages — Attending", responsible, prerequisite,
  requirements: [`Attend ${n} voyages${n <= 25 ? " with no disciplinary issues" : ""}`, ...(extra ? [extra] : [])],
  citation: `Awarded for having dutifully attended ${n} official voyages under this Commission, ${NO_INFRACTION}${extra ? ", whilst keeping high activity within their squad's chats" : ""}.`,
});

const host = (id: string, name: string, kind: AwardKind, n: number, responsible: string, prerequisite?: string, extra?: string): AwardDef => ({
  id, name, kind, group: "Voyages — Hosting", responsible, prerequisite,
  requirements: [`${n} hosted voyages`, ...(extra ? [extra] : [])],
  citation: `Awarded for having hosted ${n} official voyages under this Commission, leading their crews with a steady hand and sound judgement${extra ? ", whilst keeping high activity within their squad's chats" : ""}.`,
});

const publicHost = (id: string, name: string, kind: AwardKind, n: number, responsible: string, prerequisite?: string): AwardDef => ({
  id, name, kind, group: "Voyages — Public Hosting", responsible, prerequisite,
  requirements: [`${n} voyages hosted through Voyage Planning`],
  citation: `Awarded for having hosted ${n} voyages through Voyage Planning, opening our decks to sailors from across the Navy.`,
});

const combat = (id: string, name: string, feat: string, responsible: string, proof = false): AwardDef => ({
  id, name, kind: id === "citation-of-combat" ? "Citation" : "Medal", group: "Combat", responsible,
  requirements: [`${feat} on an official Skirmish`, ...(proof ? ["Proof required (captain's logbook or in-game streak); member present for all wins"] : [])],
  citation: `Awarded for ${feat === "2 sinks" ? "securing 2 sinks" : `achieving a ${feat}`} during an official Skirmish, meeting the enemy with cannon and cutlass and giving no quarter.`,
});

const training = (id: string, name: string, n: number): AwardDef => ({
  id, name, kind: "Ribbon", group: "Training & Recruitment",
  responsible: "CO/XO of the Navy Recruiting Command, CO/XO of the NETC Department",
  requirements: [`Trained ${n} Recruits and/or instructed ${n} leaders`],
  citation: `Awarded for having trained ${n} Recruits and/or instructed ${n} leaders, shaping the next generation of this Navy.`,
});

const REP_RESPONSIBLE = "Scheduling or Media Department Command (Director, Head and XO agreement)";
const rep = (id: string, name: string, req: string, citation: string): AwardDef => ({
  id, name, kind: "Badge", group: "Representation", responsible: REP_RESPONSIBLE, requirements: [req], citation,
});

const stripe = (months: number): AwardDef => ({
  id: `service-stripes-${months}`, name: `${months} Months Service Stripes`, kind: "Service Stripes", group: "Service Stripes",
  responsible: "Squad Leader / Chief of Ship",
  requirements: [`Serve ${months} months in the Navy`],
  citation: `Awarded in recognition of ${months} months of loyal and faithful service in the Navy.`,
});

export const AWARDS: AwardDef[] = [
  // Voyages — attending
  attend("citation-of-voyages", "Citation of Voyages", "Citation", 5, "E-6 and above"),
  attend("legion-of-voyages", "Legion of Voyages", "Medal", 25, "E-7 and above", "citation-of-voyages", "High activity in squad chats"),
  attend("honorable-voyager", "Honorable Voyager Medal", "Medal", 50, "O-1 and above", "legion-of-voyages"),
  attend("meritorious-voyager", "Meritorious Voyager Medal", "Medal", 100, "O-4 and above", "honorable-voyager"),
  attend("admirable-voyager", "Admirable Voyager Medal", "Medal", 200, "O-7 and above", "meritorious-voyager"),

  // Voyages — hosting
  host("sea-service-ribbon", "Sea Service Ribbon", "Ribbon", 25, "E-7 and above", undefined, "High activity in squad chats"),
  host("maritime-service", "Maritime Service Medal", "Medal", 50, "O-1 and above", "sea-service-ribbon"),
  host("legendary-service", "Legendary Service Medal", "Medal", 100, "O-4 and above", "maritime-service"),
  host("admirable-service", "Admirable Service Medal", "Medal", 200, "O-7 and above", "legendary-service"),
  publicHost("public-service-ribbon", "Public Service Ribbon", "Ribbon", 10, "E-7 and above"),
  publicHost("maritime-public-service", "Maritime Public Service Medal", "Medal", 25, "O-1 and above", "public-service-ribbon"),
  publicHost("legendary-public-service", "Legendary Public Service Medal", "Medal", 50, "O-4 and above", "maritime-public-service"),
  publicHost("admirable-public-service", "Admirable Public Service Medal", "Medal", 100, "O-7 and above", "legendary-public-service"),

  // Conduct
  {
    id: "citation-of-conduct", name: "Citation of Conduct", kind: "Citation", group: "Conduct", responsible: "E-6 and above",
    requirements: ["Fair activity in ship chats"],
    citation: "Awarded for fair and steady activity within the ship's chats, keeping good company among their fellow sailors.",
  },
  {
    id: "legion-of-conduct", name: "Legion of Conduct", kind: "Medal", group: "Conduct", responsible: "E-7 and above", prerequisite: "citation-of-conduct",
    requirements: ["Moderate activity in ship chats"],
    citation: "Awarded for moderate and dependable activity within the ship's chats, a familiar and welcome voice aboard.",
  },
  {
    id: "honorable-conduct", name: "Honorable Conduct Medal", kind: "Medal", group: "Conduct", responsible: "O-1 and above", prerequisite: "legion-of-conduct",
    requirements: ["Moderate activity in ship chats", "Hosts more than one voyage per two weeks on average", "Moderate activity in an NETC/SPD server"],
    citation: "Awarded for moderate activity within the ship's chats and the NETC/SPD, and for hosting voyages beyond the minimum asked of them.",
  },
  {
    id: "meritorious-conduct", name: "Meritorious Conduct Medal", kind: "Medal", group: "Conduct", responsible: "O-4 and above", prerequisite: "honorable-conduct",
    requirements: ["High activity in ship chats", "High activity in NETC/SPD", "Letter of Recommendation from NETC/SPD Head"],
    citation: "Awarded for high activity within the ship's chats and the NETC/SPD, bearing the recommendation of NETC/SPD command.",
  },
  {
    id: "admirable-conduct", name: "Admirable Conduct Medal", kind: "Medal", group: "Conduct", responsible: "O-7 and above", prerequisite: "meritorious-conduct",
    requirements: ["Incredible activity in ship chats", "Incredible activity in NETC/SPD"],
    citation: "Awarded for incredible activity within the ship's chats and the NETC/SPD, an example to all who sail beside them.",
  },

  // Combat
  combat("citation-of-combat", "Citation of Combat", "2 sinks", "E-6 and above"),
  combat("legion-of-combat", "Legion of Combat", "3 win streak", "E-7 and above"),
  combat("honorable-combat-action", "Honorable Combat Action", "5 win streak", "O-1 and above"),
  combat("meritorious-combat-action", "Meritorious Combat Action", "7 win streak", "O-4 and above", true),
  combat("admirable-combat-action", "Admirable Combat Action", "10 win streak", "O-7 and above", true),

  // Challenge coins
  {
    id: "challenge-coin", name: "Challenge Coin", kind: "Challenge Coin", group: "Challenge Coins", responsible: "Junior Officer",
    requirements: ["Complete a challenge set by a Junior Officer, or impress a Junior Officer"],
    citation: "Awarded for rising to the challenge set before them and leaving a lasting impression upon their officers.",
  },
  {
    id: "commanders-challenge-coin", name: "Commanders Challenge Coin", kind: "Challenge Coin", group: "Challenge Coins", responsible: "Senior Officer",
    requirements: ["Complete a challenge set by a Senior Officer, or impress a Senior Officer"],
    citation: "Awarded for rising to a challenge set by a Senior Officer and leaving a lasting impression upon the command.",
  },

  // Training & recruitment
  training("honorable-training", "Honorable Training Ribbon", 25),
  training("meritorious-training", "Meritorious Training Ribbon", 50),
  training("admirable-training", "Admirable Training Ribbon", 100),
  {
    id: "recruitment-ribbon", name: "Recruitment Ribbon", kind: "Ribbon", group: "Training & Recruitment",
    responsible: "Head or XO of the Navy Recruiting Command",
    requirements: ["Recruited 15 people who applied and completed training"],
    citation: "Awarded for having brought 15 new sailors into the Navy, each seen through application and training.",
  },

  // Representation
  rep("third-class-representation", "Third Class Representation Badge",
    "Won or significantly contributed to a qualifying server event, or made a notable impact on official USN media",
    "Awarded for winning or significantly contributing to a qualifying server event, carrying the Navy's colours with pride."),
  rep("second-class-representation", "Second Class Representation Badge",
    "Two qualifying events and/or media projects",
    "Awarded for winning or significantly contributing to two qualifying server events or media projects, representing the Navy time and again."),
  rep("first-class-representation", "First Class Representation Badge",
    "Four qualifying events and/or media projects",
    "Awarded for winning or significantly contributing to four qualifying server events or media projects, a proven standard-bearer of this Navy."),
  rep("distinguished-representation", "Distinguished Representation Badge",
    "Six qualifying events, or exceptional long-term impact in the Media Department",
    "Awarded for winning or significantly contributing to six qualifying server events or high-impact media projects, leaving an exceptional and lasting mark upon the Navy."),

  // Career
  {
    id: "officer-improvement", name: "Officer Improvement Ribbon", kind: "Ribbon", group: "Career", responsible: "The Junior Officer's Commanding Officer",
    requirements: ["Junior Officer demonstrates what it means to be an Officer", "Required for promotion past O-3"],
    citation: "Awarded for demonstrating a true understanding of what it means to be an Officer, and of all that is expected of one.",
  },
  {
    id: "nco-improvement", name: "NCO Improvement Ribbon", kind: "Ribbon", group: "Career", responsible: "O-1 and above",
    requirements: ["NCO demonstrates knowledge of leadership, the role and its expectations", "Required for promotion past E-4"],
    citation: "Awarded for demonstrating sound knowledge of leadership, of their role, and of the expectations placed upon a Non-Commissioned Officer.",
  },
  {
    id: "career-intelligence", name: "Career Intelligence Medal", kind: "Medal", group: "Career",
    responsible: "Logistics or NSC Command (Director, Head and XO agreement)",
    requirements: ["Cumulative record of exceptional service within Logistics and/or Navy Systems Command"],
    citation: "Awarded for a cumulative record of exceptional service within the Logistics Department and Navy Systems Command, substantially contributing to the mission of the USN as a whole.",
  },
  {
    id: "unit-commendation", name: "Unit Commendation Medal", kind: "Medal", group: "Career", responsible: "Board of Admiralty",
    requirements: ["Recognition of a unit for strong and lasting contributions"],
    citation: "Awarded in recognition of the strong and lasting contributions made by their unit.",
  },

  // Service stripes
  ...[4, 6, 8, 12, 18, 24, 30, 36].map(stripe),

  // Other
  {
    id: "medal-of-honor", name: "Medal of Honor", kind: "Medal", group: "Other", responsible: "Admiral of the Navy",
    requirements: ["An act of service to the USN beyond the expectations of the average member"],
    citation: "Awarded for an act of service to the USN that goes far beyond anything that could be asked of a sailor.",
  },
  {
    id: "admiralty-medal", name: "Admiralty Medal", kind: "Medal", group: "Other", responsible: "Admiralty",
    requirements: ["Performed at the level expected of an Admiral, or added to the Admiralty"],
    citation: "Awarded for performing at the level expected of an Admiral of this Navy.",
  },
  {
    id: "valor-and-courage", name: "Valor and Courage", kind: "Medal", group: "Other",
    responsible: "O-1 and above with direct permission from the Vice Admiral of the Navy",
    requirements: ["Bravery in the face of an overwhelming force", "Vice Admiral's permission required"],
    citation: "Awarded for standing firm and showing great bravery in the face of an overwhelming force.",
  },
  {
    id: "distinguished-service-cross", name: "Distinguished Service Cross", kind: "Cross", group: "Other", responsible: "Board of Admiralty",
    requirements: ["Provided a service, event or idea that left a lasting impact on the server"],
    citation: "Awarded for service and dedication above the call of duty, providing the USN with a contribution that has left a lasting impact upon it.",
  },
  {
    id: "marine-exceptional-service", name: "Marine Exceptional Service Medal", kind: "Medal", group: "Other", responsible: "Commandant of the Marines",
    requirements: ["Exceptional service within the USMC Committee"],
    citation: "Awarded for exceptional service within the USMC Committee, carrying forward the proud legacy of the Marines.",
  },
  {
    id: "medal-of-exceptional-service", name: "Medal of Exceptional Service", kind: "Medal", group: "Other", responsible: "O-1 and above",
    requirements: ["Many months of service in the USN"],
    citation: "Awarded in recognition of many months of loyal service and contribution to the USN.",
  },
  {
    id: "leadership-accolade", name: "Leadership Accolade", kind: "Accolade", group: "Other", responsible: "O-1 and above",
    requirements: ["E-4+ who has proven strong leadership and growth"],
    citation: "Awarded for proving strong leadership and continued growth, guiding those who serve alongside them.",
  },
  {
    id: "legion-of-merit", name: "Legion of Merit", kind: "Medal", group: "Other", responsible: "E-7 and above",
    requirements: ["Proven dedication to the welfare and happiness of fellow members"],
    citation: "Awarded for proven dedication to the welfare and happiness of their fellow sailors.",
  },
  {
    id: "unit-distinction", name: "Unit Distinction Medal", kind: "Medal", group: "Other", responsible: "O-7 and above",
    requirements: ["Awarded to all current sailors when the ship's guild reaches Distinction 10"],
    citation: "Awarded to all sailors serving aboard upon the ship's guild reaching Distinction 10.",
  },
  {
    id: "service-on-the-line", name: "Service On the Line", kind: "Medal", group: "Other", responsible: "BOA vote",
    requirements: ["Exceptional service during a BOA-led, server-wide event"],
    citation: "Awarded for exceptional service during a Board of Admiralty led, server-wide event.",
  },
];

export const AWARD_GROUPS = [...new Set(AWARDS.map((a) => a.group))];

const byId = new Map(AWARDS.map((a) => [a.id, a]));
export function getAward(id: string): AwardDef | undefined {
  return byId.get(id);
}
