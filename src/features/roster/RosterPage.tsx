import { useRef, useState } from "react";
import { Download, Search, Upload, Users } from "lucide-react";
import { RANKS } from "../../config/ranks";
import { ROLES } from "../../config/roles";
import { EmojiField } from "../../shared/EmojiTextArea";
import { Button, Modal, Panel, RemoveButton, Section, Select, TextInput } from "../../shared/ui";
import { parseRosterFile, searchRoster, type Sailor } from "./roster";
import { useRoster } from "./store";

function download(text: string, name: string) {
  const url = URL.createObjectURL(new Blob([text], { type: "application/json" }));
  const a = Object.assign(document.createElement("a"), { href: url, download: name });
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 60_000);
}

export function RosterPage() {
  const { sailors, save, update, remove, importMany } = useRoster();
  const [query, setQuery] = useState("");
  const [draft, setDraft] = useState({ rank: "", name: "", discordId: "", role: "" });
  const [toRemove, setToRemove] = useState<Sailor | null>(null);
  const [notice, setNotice] = useState("");
  const file = useRef<HTMLInputElement>(null);
  const list = searchRoster(sailors, query);

  const add = () => {
    if (!draft.name.trim()) return;
    save(draft);
    setDraft({ rank: "", name: "", discordId: "", role: "" });
  };

  return (
    <div className="mx-auto max-w-6xl space-y-4 p-3 sm:p-6">
      <Panel>
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <h2 className="font-display text-2xl tracking-wide text-foam">Crew Roster</h2>
            <p className="mt-1 text-sm text-mist">
              Everyone who sails with the Genesis. Saved on this device and offered when building logs and commendations.
            </p>
          </div>
          <div className="flex gap-2">
            <input
              ref={file}
              type="file"
              accept="application/json,.json"
              className="hidden"
              onChange={async (e) => {
                const f = e.target.files?.[0];
                e.target.value = "";
                if (!f) return;
                try {
                  const n = importMany(parseRosterFile(await f.text()));
                  setNotice(`Imported ${n} sailor${n === 1 ? "" : "s"}. Existing sailors were updated, not duplicated.`);
                } catch {
                  setNotice("That file isn't a Genesis roster export.");
                }
              }}
            />
            <Button variant="secondary" onClick={() => file.current?.click()}><Upload size={16} /> Import</Button>
            <Button
              variant="secondary"
              disabled={!sailors.length}
              onClick={() => download(JSON.stringify({ app: "genesis-tool", version: 1, sailors }, null, 2), `Genesis Roster ${new Date().toISOString().slice(0, 10)}.json`)}
            >
              <Download size={16} /> Export
            </Button>
          </div>
        </div>
        {notice && <p className="mt-3 rounded border border-dusk/40 bg-dusk-deep/20 px-3 py-2 text-sm text-mist">{notice}</p>}
      </Panel>

      <Panel>
        <Section title="Enlist a sailor">
          <div className="grid grid-cols-2 gap-2 md:grid-cols-[11rem_1fr_1fr_8rem_auto]">
            <Select aria-label="Rank" value={draft.rank} onChange={(e) => setDraft({ ...draft, rank: e.target.value })}>
              <option value="">Rank</option>
              {RANKS.map((r) => <option key={r.name} value={r.name}>{r.name}</option>)}
            </Select>
            <TextInput aria-label="Name" placeholder="Name" value={draft.name} onChange={(e) => setDraft({ ...draft, name: e.target.value })} onKeyDown={(e) => e.key === "Enter" && add()} />
            <TextInput aria-label="Discord ID" placeholder="Discord ID" inputMode="numeric" value={draft.discordId} onChange={(e) => setDraft({ ...draft, discordId: e.target.value })} onKeyDown={(e) => e.key === "Enter" && add()} />
            <Select aria-label="Preferred role" value={draft.role} onChange={(e) => setDraft({ ...draft, role: e.target.value })}>
              <option value="">Role</option>
              {ROLES.map((r) => <option key={r.name} value={r.name}>{r.short}</option>)}
            </Select>
            <Button variant="primary" className="col-span-2 md:col-span-1" disabled={!draft.name.trim()} onClick={add}>Enlist</Button>
          </div>
        </Section>
      </Panel>

      <Panel>
        <Section
          title={`On the books · ${sailors.length}`}
          action={
            sailors.length > 0 && (
              <div className="flex h-9 items-center gap-2 rounded-md border border-rigging bg-deck px-2.5">
                <Search size={14} className="text-haze" />
                <input className="w-40 bg-transparent text-sm outline-none placeholder-haze" placeholder="Search…" value={query} onChange={(e) => setQuery(e.target.value)} />
              </div>
            )
          }
        >
          {sailors.length === 0 ? (
            <div className="flex flex-col items-center gap-2 py-10 text-center text-mist">
              <Users size={32} className="text-dusk" />
              <p>No sailors yet. Enlist them above, or save crew straight from a voyage log.</p>
            </div>
          ) : (
            <div className="space-y-1.5">
              {list.map((s) => (
                <div key={s.id} className="grid grid-cols-2 items-center gap-2 rounded-md border border-rigging/60 bg-deck/40 p-2 md:grid-cols-[10rem_1fr_1fr_7.5rem_9rem_1fr_auto] md:border-0 md:bg-transparent md:p-0">
                  <Select aria-label="Rank" value={s.rank} onChange={(e) => update(s.id, { rank: e.target.value })}>
                    <option value="">Rank</option>
                    {RANKS.map((r) => <option key={r.name} value={r.name}>{r.name}</option>)}
                  </Select>
                  <TextInput aria-label="Name" value={s.name} onChange={(e) => update(s.id, { name: e.target.value })} />
                  <TextInput aria-label="Discord ID" placeholder="Discord ID" inputMode="numeric" value={s.discordId} onChange={(e) => update(s.id, { discordId: e.target.value.replace(/\D/g, "") })} />
                  <Select aria-label="Preferred role" value={s.role} onChange={(e) => update(s.id, { role: e.target.value })}>
                    <option value="">Role</option>
                    {ROLES.map((r) => <option key={r.name} value={r.name}>{r.short}</option>)}
                  </Select>
                  <div title="Emoji before this sailor in Discord logs (blank = Genesis)">
                    <EmojiField label="Discord emoji" placeholder="Ship emoji" value={s.emoji} onChange={(v) => update(s.id, { emoji: v.trim() })} />
                  </div>
                  <TextInput aria-label="Notes" placeholder="Notes" value={s.notes} onChange={(e) => update(s.id, { notes: e.target.value })} />
                  <div className="justify-self-end"><RemoveButton label={`Remove ${s.name}`} onClick={() => setToRemove(s)} /></div>
                </div>
              ))}
              {list.length === 0 && <p className="py-4 text-center text-sm text-haze">No sailors match "{query}".</p>}
            </div>
          )}
        </Section>
      </Panel>

      <Modal title="Strike from the roster?" open={!!toRemove} onClose={() => setToRemove(null)}>
        <p className="text-mist">Remove <span className="text-foam">{toRemove?.name}</span> from the roster? Logs you've already written aren't affected.</p>
        <div className="mt-5 flex justify-end gap-2">
          <Button variant="secondary" onClick={() => setToRemove(null)}>Cancel</Button>
          <Button variant="danger" onClick={() => { if (toRemove) remove(toRemove.id); setToRemove(null); }}>Remove</Button>
        </div>
      </Modal>
    </div>
  );
}
