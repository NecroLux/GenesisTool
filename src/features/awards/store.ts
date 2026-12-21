import { create } from "zustand";
import { persist } from "zustand/middleware";
import { uid } from "../../lib/format";

export interface Recipient { id: string; name: string; discordId: string }
export interface SelectedAward { id: string; awardId: string; citation: string }

/** Signer details are remembered between awards; the draft (recipients/awards) is per post. */
export interface Signer {
  heading: string;
  /** Signer's personal emoji, full <:name:id> form or a unicode emoji; optional */
  emoji: string;
  /** Signer name as written under "Signed," */
  name: string;
  title: string;
}

export interface AwardDraft {
  signer: Signer;
  recipients: Recipient[];
  awards: SelectedAward[];
  /** Optional personal message from the awarding officer, after the citations */
  note: string;
}

const defaultSigner = (): Signer => ({ heading: "Genesis Commendations", emoji: "", name: "", title: "" });
const emptyRecipient = (): Recipient => ({ id: uid(), name: "", discordId: "" });

interface Actions {
  setSigner: (patch: Partial<Signer>) => void;
  addRecipient: () => void;
  updateRecipient: (id: string, patch: Partial<Recipient>) => void;
  removeRecipient: (id: string) => void;
  addAward: (awardId: string, citation: string) => void;
  updateAward: (id: string, patch: Partial<SelectedAward>) => void;
  removeAward: (id: string) => void;
  clearDraft: () => void;
  setNote: (note: string) => void;
}

export const useAwardStore = create<AwardDraft & Actions>()(
  persist(
    (set) => ({
      signer: defaultSigner(),
      recipients: [emptyRecipient()],
      awards: [],
      note: "",
      setNote: (note) => set({ note }),
      setSigner: (patch) => set((s) => ({ signer: { ...s.signer, ...patch } })),
      addRecipient: () => set((s) => ({ recipients: [...s.recipients, emptyRecipient()] })),
      updateRecipient: (id, patch) => set((s) => ({ recipients: s.recipients.map((r) => (r.id === id ? { ...r, ...patch } : r)) })),
      removeRecipient: (id) => set((s) => ({ recipients: s.recipients.filter((r) => r.id !== id) })),
      addAward: (awardId, citation) => set((s) => ({ awards: [...s.awards, { id: uid(), awardId, citation }] })),
      updateAward: (id, patch) => set((s) => ({ awards: s.awards.map((a) => (a.id === id ? { ...a, ...patch } : a)) })),
      removeAward: (id) => set((s) => ({ awards: s.awards.filter((a) => a.id !== id) })),
      clearDraft: () => set({ recipients: [emptyRecipient()], awards: [], note: "" }),
    }),
    {
      name: "genesis-tool:awards",
      version: 1,
      partialize: ({ signer, recipients, awards, note }) => ({ signer, recipients, awards, note }),
      merge: (persisted, current) => {
        const p = (persisted ?? {}) as Partial<AwardDraft>;
        return {
          ...current,
          // Keep only current signer fields (older saves also had discordId/roleId)
          signer: Object.fromEntries(
            Object.entries(current.signer).map(([k, d]) => {
              const v = (p.signer as Record<string, unknown> | undefined)?.[k];
              return [k, typeof v === "string" ? v : d];
            }),
          ) as unknown as Signer,
          recipients: Array.isArray(p.recipients) && p.recipients.length ? p.recipients : current.recipients,
          awards: Array.isArray(p.awards) ? p.awards : current.awards,
          note: typeof p.note === "string" ? p.note : "",
        };
      },
    },
  ),
);
