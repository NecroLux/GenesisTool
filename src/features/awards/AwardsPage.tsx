import { useMemo, useState } from "react";
import { BookmarkCheck, BookmarkPlus, Copy } from "lucide-react";
import { AWARD_GROUPS, AWARDS, getAward } from "../../config/awards";
import { DiscordPreview } from "../../shared/DiscordPreview";
import { EmojiGlyph, EmojiTextArea } from "../../shared/EmojiTextArea";
import { copyText } from "../../shared/export";
import { Button, Field, IconButton, Modal, Panel, RemoveButton, Section, Select, TextArea, TextInput } from "../../shared/ui";
import { hostPost } from "../../config/crew";
import { isSynced, sortRoster } from "../roster/roster";
import { SailorPicker } from "../roster/SailorPicker";
import { useRoster } from "../roster/store";
import { cleanId, formatAwardMessage, isValidDiscordId } from "./message";
import { useAwardStore } from "./store";

const IdInput = ({ value, onChange, placeholder }: { value: string; onChange: (v: string) => void; placeholder: string }) => {
  const bad = value.trim() !== "" && !isValidDiscordId(value);
  return (
    <TextInput
      inputMode="numeric"
      placeholder={placeholder}
      value={value}
      onChange={(e) => onChange(e.target.value)}
      className={bad ? "!border-coral" : ""}
      title={bad ? "Discord IDs are 17–20 digits (right-click a user → Copy User ID)" : undefined}
    />
  );
};

function AwardInfo({ id }: { id: string }) {
  const def = getAward(id)!;
  const pre = def.prerequisite ? getAward(def.prerequisite) : undefined;
  return (
    <div className="rounded-md border border-rigging/70 bg-abyss/50 p-3 text-sm text-mist">
      <ul className="list-disc space-y-0.5 pl-5 marker:text-ember">
        {def.requirements.map((r) => <li key={r}>{r}</li>)}
        {pre && <li>Must already hold the <span className="text-[#f0b483]">{pre.name}</span></li>}
      </ul>
      <p className="mt-2 text-xs"><span className="label-caps text-haze">Awarded by</span> <span className="text-foam">{def.responsible}</span></p>
    </div>
  );
}

function AwardPicker() {
  const addAward = useAwardStore((s) => s.addAward);
  const [pick, setPick] = useState("");
  const def = getAward(pick);
  return (
    <div className="space-y-2">
      <div className="flex gap-2">
        <Select aria-label="Choose award" value={pick} onChange={(e) => setPick(e.target.value)}>
          <option value="" disabled>Choose a decoration…</option>
          {AWARD_GROUPS.map((g) => (
            <optgroup key={g} label={g}>
              {AWARDS.filter((a) => a.group === g).map((a) => <option key={a.id} value={a.id}>{a.name}</option>)}
            </optgroup>
          ))}
        </Select>
        <Button variant="primary" className="shrink-0" disabled={!def} onClick={() => { if (def) { addAward(def.id, def.citation); setPick(""); } }}>
          Add
        </Button>
      </div>
      {def && <AwardInfo id={def.id} />}
    </div>
  );
}

export function AwardsPage() {
  const draft = useAwardStore();
  const { signer, setSigner, recipients, addRecipient, updateRecipient, removeRecipient, awards, updateAward, removeAward, clearDraft, note, setNote } = draft;
  const roster = useRoster((s) => s.sailors);
  const hosts = sortRoster(roster.filter((s) => s.host)).map((s) => ({ ...s, label: [s.rank, s.name].filter(Boolean).join(" ") }));
  const saveSailor = useRoster((s) => s.save);
  const message = useMemo(() => formatAwardMessage(draft), [draft]);
  const names = useMemo(
    () => ({
      ...Object.fromEntries(recipients.filter((r) => r.name.trim()).map((r) => [cleanId(r.discordId), r.name.trim()])),
    }),
    [recipients],
  );
  const [copied, setCopied] = useState(false);
  const [confirmClear, setConfirmClear] = useState(false);

  const addFromRoster = (s: { name: string; discordId: string }) => {
    const blank = recipients.find((r) => !r.name.trim() && !r.discordId.trim());
    if (blank) updateRecipient(blank.id, { name: s.name, discordId: s.discordId });
    else {
      addRecipient();
      const last = useAwardStore.getState().recipients.at(-1)!;
      updateRecipient(last.id, { name: s.name, discordId: s.discordId });
    }
  };
  const onRosterIds = roster.filter((s) => recipients.some((r) => r.discordId && cleanId(r.discordId) === s.discordId)).map((s) => s.id);

  return (
    <div className="mx-auto grid max-w-[1800px] grid-cols-[minmax(0,1fr)] gap-5 p-3 sm:p-5 md:grid-cols-2">
      <div className="space-y-4">
        <Panel className="space-y-6">
          <Section title="Recipients" action={<Button variant="add" onClick={addRecipient}>+ Blank row</Button>}>
            <SailorPicker onPick={addFromRoster} excludeIds={onRosterIds} placeholder="Add recipient from roster…" />
            <div className="space-y-2">
              {recipients.map((r, i) => {
                const synced = r.name.trim() !== "" && isSynced(roster, { name: r.name, discordId: r.discordId });
                return (
                  <div key={r.id} className="flex items-center gap-2">
                    <TextInput placeholder="Name" value={r.name} onChange={(e) => updateRecipient(r.id, { name: e.target.value })} />
                    <IdInput placeholder="Discord ID" value={r.discordId} onChange={(v) => updateRecipient(r.id, { discordId: v })} />
                    {r.name.trim() &&
                      (synced ? (
                        <span className="p-1.5 text-dusk" title="On the roster"><BookmarkCheck size={17} /></span>
                      ) : (
                        <IconButton label="Save to roster" tone="ember" onClick={() => saveSailor({ name: r.name, discordId: r.discordId })}>
                          <BookmarkPlus size={17} />
                        </IconButton>
                      ))}
                    <RemoveButton label={`Remove recipient ${i + 1}`} onClick={() => removeRecipient(r.id)} />
                  </div>
                );
              })}
            </div>
          </Section>

          <Section title="Decorations">
            <AwardPicker />
            <div className="space-y-3">
              {awards.map((a) => {
                const def = getAward(a.awardId);
                if (!def) return null;
                return (
                  <div key={a.id} className="space-y-2 rounded-md border border-rigging/70 border-l-2 border-l-ember bg-deck/40 p-3">
                    <div className="flex items-center justify-between gap-2">
                      <div>
                        <div className="font-display text-[15px] font-semibold tracking-wide text-[#f0b483]">{def.name}</div>
                        <div className="text-xs text-haze">{def.group} · {def.kind}</div>
                      </div>
                      <div className="flex items-center">
                        {a.citation !== def.citation && (
                          <Button variant="ghost" className="!h-7 !px-2 text-xs" onClick={() => updateAward(a.id, { citation: def.citation })}>Reset wording</Button>
                        )}
                        <RemoveButton label={`Remove ${def.name}`} onClick={() => removeAward(a.id)} />
                      </div>
                    </div>
                    <EmojiTextArea
                      rows={3}
                      aria-label={`${def.name} citation`}
                      value={a.citation}
                      onChange={(v) => updateAward(a.id, { citation: v })}
                      extra={[signer.emoji.trim()]}
                    />
                    <details className="text-sm text-mist">
                      <summary className="cursor-pointer select-none text-xs hover:text-foam">Requirements</summary>
                      <div className="mt-2"><AwardInfo id={def.id} /></div>
                    </details>
                  </div>
                );
              })}
            </div>
          </Section>
          <Section title="Personal message · optional">
            <EmojiTextArea
              rows={3}
              aria-label="Personal message"
              placeholder="Add a few words of your own. They appear after the citation, above your signature."
              value={note}
              onChange={setNote}
              extra={[signer.emoji.trim()]}
            />
          </Section>
        </Panel>

        <Panel>
          <Section title="Signed by · remembered">
            <div className="grid gap-3 sm:grid-cols-[1fr_1fr_10rem]">
              <Field label="Signed by">
                <Select
                  value={signer.name}
                  onChange={(e) => {
                    const host = hosts.find((h) => h.label === e.target.value);
                    // Pre-fill the title from the host's post; still editable afterwards
                    setSigner({ name: e.target.value, title: host ? hostPost(host.discordId) : signer.title });
                  }}
                >
                  <option value="" disabled>Choose a host</option>
                  {hosts.map((h) => <option key={h.id} value={h.label}>{h.label}</option>)}
                  {signer.name && !hosts.some((h) => h.label === signer.name) && <option value={signer.name}>{signer.name}</option>}
                </Select>
              </Field>
              <Field label="Title">
                <TextInput placeholder="e.g. First Officer" value={signer.title} onChange={(e) => setSigner({ title: e.target.value })} />
              </Field>
              <Field label="Icon (optional)">
                <div className="relative">
                  <TextInput className="pr-10 font-mono text-xs" placeholder="<:name:id> or 🌶️" value={signer.emoji} onChange={(e) => setSigner({ emoji: e.target.value })} />
                  {signer.emoji.trim() && (
                    <span className="pointer-events-none absolute top-1/2 right-2.5 -translate-y-1/2"><EmojiGlyph code={signer.emoji.trim()} size={20} /></span>
                  )}
                </div>
              </Field>
              <Field label="Heading" className="sm:col-span-3">
                <TextInput value={signer.heading} onChange={(e) => setSigner({ heading: e.target.value })} />
              </Field>
            </div>
            <p className="text-xs text-haze">
              Tip: to get a custom emoji's code, send <code className="text-mist">\:emoji:</code> in Discord and it shows as <code className="text-mist">&lt;:name:id&gt;</code>.
            </p>
          </Section>
        </Panel>

        <div className="sticky bottom-3 z-20 flex items-center gap-2 rounded-lg border border-rigging bg-hull/95 p-2.5 shadow-xl shadow-black/40 backdrop-blur">
          <Button variant="ghost" onClick={() => setConfirmClear(true)}>Clear</Button>
          <Button variant="discord" className="ml-auto flex-1 sm:flex-none" onClick={async () => { setCopied(await copyText(message)); setTimeout(() => setCopied(false), 2000); }}>
            <Copy size={16} /> {copied ? "Copied ✓" : "Copy for Discord"}
          </Button>
        </div>
      </div>

      <div className="space-y-3">
        <div className="label-caps px-1 text-[13px] text-mist">Preview</div>
        <DiscordPreview text={message} names={names} author={{ name: signer.name.trim() }} />
        <details className="rounded-lg border border-rigging/70 bg-hull/80 p-3 text-sm">
          <summary className="cursor-pointer select-none text-mist hover:text-foam">Raw message</summary>
          <TextArea readOnly rows={14} value={message} className="mt-2 font-mono text-xs" />
        </details>
      </div>

      <Modal title="Clear this commendation?" open={confirmClear} onClose={() => setConfirmClear(false)}>
        <p className="text-mist">This clears the recipients, decorations and personal message. Your signature details are kept.</p>
        <div className="mt-5 flex justify-end gap-2">
          <Button variant="secondary" onClick={() => setConfirmClear(false)}>Cancel</Button>
          <Button variant="danger" onClick={() => { clearDraft(); setConfirmClear(false); }}>Clear</Button>
        </div>
      </Modal>
    </div>
  );
}
