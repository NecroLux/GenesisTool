/**
 * Genesis hosts, added to every roster once (see HOSTS_VERSION). Edit here to change who is offered as a host
 * on new devices; bump HOSTS_VERSION so existing rosters pick up newly added hosts.
 */
export interface DefaultHost {
  /** Billet, for reference */
  post: string;
  rank: string;
  name: string;
  discordId: string;
}

export const HOSTS_VERSION = 1;

export const DEFAULT_HOSTS: DefaultHost[] = [
  { post: "Commanding Officer", rank: "Lieutenant Colonel", name: "Squid", discordId: "775164920139874385" },
  { post: "First Officer", rank: "Midshipman", name: "Spice", discordId: "506086639077031949" },
  { post: "Chief of Ship", rank: "Senior Chief Petty Officer", name: "Aldamire", discordId: "399098882463629323" },
  { post: "Squad Leader", rank: "Petty Officer", name: "Ghastly", discordId: "341742869541027842" },
];

/** A built-in host's post (e.g. "First Officer"), used to pre-fill the award signer's title. */
export function hostPost(discordId: string): string {
  return DEFAULT_HOSTS.find((h) => h.discordId === discordId.replace(/\D/g, ""))?.post ?? "";
}
