import { useMemo, useState } from "react";
import { AWARD_GROUPS, AWARDS, getAward } from "../../config/awards";
import { DiscordPreview } from "../../shared/DiscordPreview";
import { copyText } from "../../shared/export";
import { Button, Field, Modal, RemoveButton, Section, Select, TextArea, TextInput } from "../../shared/ui";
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
      className={bad ? "!border-red-500" : ""}
      title={bad ? "Discord IDs are 17–20 digits (right-click a user → Copy User ID)" : undefined}
    />
  );
};

function AwardPicker() {
  const addAward = useAwardStore((s) => s.addAward);
  const [pick, setPick] = useState("");
  const def = getAward(pick);
  return (
    <div className="space-y-2">
      <div className="flex gap-2">
        <Select aria-label="Choose award" value={pick} onChange={(e) => setPick(e.target.value)}>
          <option value="" disabled>Choose an award…</option>
          {AWARD_GROUPS.map((g) => (
            <optgroup key={g} label={g}>
              {AWARDS.filter((a) => a.group === g).map((a) => <option key={a.id} value={a.id}>{a.name}</option>)}
            </optgroup>
          ))}
        </Select>
        <Button variant="add" className="!h-10 shrink-0" disabled={!def} onClick={() => { if (def) { addAward(def.id, def.citation); setPick(""); } }}>
          + Add
        </Button>
      </div>
      {def && <AwardInfo id={def.id} />}
    </div>
  );
}

function AwardInfo({ id }: { id: string }) {
  const def = getAward(id)!;
  const pre = def.prerequisite ? getAward(def.prerequisite) : undefined;
  return (
    <div className="rounded border border-gray-700 bg-[#232323] p-3 text-sm text-gray-300">
      <ul className="list-disc pl-5">
        {def.requirements.map((r) => <li key={r}>{r}</li>)}
        {pre && <li>Must already hold the <span className="text-amber-400">{pre.name}</span></li>}
      </ul>
      <p className="mt-1.5 text-gray-400">Awarded by: <span className="text-gray-200">{def.responsible}</span></p>
    </div>
  );
}

export function AwardsPage() {
  const draft = useAwardStore();
  const { signer, setSigner, recipients, addRecipient, updateRecipient, removeRecipient, awards, updateAward, removeAward, clearDraft } = draft;
  const message = useMemo(() => formatAwardMessage(draft), [draft]);
  const names = useMemo(
    () => Object.fromEntries(recipients.filter((r) => r.name.trim()).map((r) => [cleanId(r.discordId), r.name.trim()])),
    [recipients],
  );
  const [copied, setCopied] = useState(false);
  const [confirmClear, setConfirmClear] = useState(false);

  return (
    <div className="mx-auto grid max-w-[1800px] grid-cols-[minmax(0,1fr)] gap-4 p-3 sm:p-4 md:grid-cols-2">
      <div className="space-y-6 rounded-lg bg-[#2a2a2a] p-4 sm:p-6">
        <Section title="Recipients" action={<Button variant="add" onClick={addRecipient}>+ Add recipient</Button>}>
          <div className="space-y-2">
            {recipients.map((r, i) => (
              <div key={r.id} className="flex items-center gap-2">
                <TextInput placeholder="Name (for your reference)" value={r.name} onChange={(e) => updateRecipient(r.id, { name: e.target.value })} />
                <IdInput placeholder="Discord ID" value={r.discordId} onChange={(v) => updateRecipient(r.id, { discordId: v })} />
                <RemoveButton label={`Remove recipient ${i + 1}`} onClick={() => removeRecipient(r.id)} />
              </div>
            ))}
          </div>
        </Section>

        <Section title="Awards">
          <AwardPicker />
          <div className="space-y-3">
            {awards.map((a) => {
              const def = getAward(a.awardId);
              if (!def) return null;
              return (
                <div key={a.id} className="space-y-2 rounded border border-gray-700 p-3">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-semibold text-amber-400">{def.name}</span>
                    <div className="flex items-center">
                      {a.citation !== def.citation && (
                        <button type="button" className="px-2 text-xs text-gray-400 hover:text-white" onClick={() => updateAward(a.id, { citation: def.citation })}>
                          Reset text
                        </button>
                      )}
                      <RemoveButton label={`Remove ${def.name}`} onClick={() => removeAward(a.id)} />
                    </div>
                  </div>
                  <TextArea rows={3} aria-label={`${def.name} citation`} value={a.citation} onChange={(e) => updateAward(a.id, { citation: e.target.value })} />
                  <details className="text-sm text-gray-400">
                    <summary className="cursor-pointer select-none">Requirements</summary>
                    <div className="mt-2"><AwardInfo id={def.id} /></div>
                  </details>
                </div>
              );
            })}
          </div>
        </Section>

        <Section title="Signed by (remembered)">
          <div className="grid gap-3 sm:grid-cols-2">
            <Field label="Heading">
              <TextInput value={signer.heading} onChange={(e) => setSigner({ heading: e.target.value })} />
            </Field>
            <Field label="Personal emoji (optional)">
              <TextInput placeholder="<:name:123…> or 🌶️" value={signer.emoji} onChange={(e) => setSigner({ emoji: e.target.value })} />
            </Field>
            <Field label="Your Discord ID">
              <IdInput placeholder="Discord ID" value={signer.discordId} onChange={(v) => setSigner({ discordId: v })} />
            </Field>
            <Field label="Title">
              <TextInput placeholder="e.g. First Officer" value={signer.title} onChange={(e) => setSigner({ title: e.target.value })} />
            </Field>
            <Field label="Role ID (optional)" className="sm:col-span-2">
              <IdInput placeholder="Discord role ID, shown as @role after your title" value={signer.roleId} onChange={(v) => setSigner({ roleId: v })} />
            </Field>
          </div>
          <p className="text-xs text-gray-500">
            Tip: to get a custom emoji code, type <code>\:emoji:</code> in Discord and send it; it shows as <code>&lt;:name:id&gt;</code>.
          </p>
        </Section>

        <div className="grid grid-cols-2 gap-2">
          <Button variant="danger" onClick={() => setConfirmClear(true)}>Clear award</Button>
          <Button variant="discord" onClick={async () => { setCopied(await copyText(message)); setTimeout(() => setCopied(false), 2000); }}>
            {copied ? "Copied ✓" : "Copy for Discord"}
          </Button>
        </div>
      </div>

      <div className="space-y-3">
        <DiscordPreview text={message} names={names} />
        <details className="rounded-lg bg-[#2a2a2a] p-3 text-sm">
          <summary className="cursor-pointer select-none text-gray-300">Raw message</summary>
          <TextArea readOnly rows={14} value={message} className="mt-2 font-mono text-xs" />
        </details>
      </div>

      <Modal title="Clear award?" open={confirmClear} onClose={() => setConfirmClear(false)}>
        <p className="text-gray-300">This clears the recipients and awards. Your signature details are kept.</p>
        <div className="mt-4 flex justify-end gap-2">
          <Button onClick={() => setConfirmClear(false)}>Cancel</Button>
          <Button variant="danger" onClick={() => { clearDraft(); setConfirmClear(false); }}>Clear</Button>
        </div>
      </Modal>
    </div>
  );
}
