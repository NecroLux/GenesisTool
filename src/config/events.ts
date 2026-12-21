/**
 * Notable events offered in the log's event dropdown (from the USN Tool list, plus Gilded Voyages).
 * Edit freely: the text is only a starting point and stays editable on each event.
 */
export const EVENT_GROUPS: { group: string; events: string[] }[] = [
  {
    group: "Voyages",
    events: [
      "Gilded Voyage",
      "Treasure Map",
      "Merchant Cargo Run",
      "Lost Shipment",
      "Smuggler Run",
      "Fishing Map",
      "Fishing Voyage",
      "Voyage of Luck",
      "Legend of the Veil",
    ],
  },
  {
    group: "World Events",
    events: [
      "Fort of the Damned",
      "Fort of Fortune",
      "Skeleton Fort",
      "Reaper Fort",
      "Sea Fort",
      "Skeleton Camp",
      "Treasure Vault",
      "Shipwreck",
      "Skeleton Fleet",
      "Ghost Fleet",
      "Phantom Fleet",
      "Ashen Winds",
      "Skull of Siren Song",
      "Followers of the Flame",
      "Burning Blade (Manned)",
      "Burning Blade (Unmanned)",
    ],
  },
  {
    group: "Creatures",
    events: ["Kraken Slain", "Megalodon Slain", "Ancient Barnacled Dread", "Ancient Red Maw"],
  },
  {
    group: "Ships",
    events: [
      "Skeleton Sloop",
      "Skeleton Brigantine",
      "Skeleton Galleon",
      "Player Sloop Sunk",
      "Player Brig Sunk",
      "Player Galleon Sunk",
      "Allied Sloop",
      "Allied Brigantine",
      "Allied Galleon",
    ],
  },
];

export const ALL_EVENTS = EVENT_GROUPS.flatMap((g) => g.events);
