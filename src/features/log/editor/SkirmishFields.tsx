import { FACTIONS, factionIcon, type Faction } from "../../../config/roles";
import { asset } from "../../../lib/asset";
import { Button, Field, RemoveButton, Section, Select, TextInput } from "../../../shared/ui";
import { useLogStore } from "../store";

const FactionSelect = ({ value, onChange, label }: { value: Faction; onChange: (f: Faction) => void; label: string }) => (
  <div className="flex flex-1 items-center gap-2">
    <img src={asset(factionIcon(value))} alt="" className="h-6 w-6" />
    <Select aria-label={label} value={value} onChange={(e) => onChange(e.target.value as Faction)}>
      {FACTIONS.map((f) => <option key={f.name}>{f.name}</option>)}
    </Select>
  </div>
);

export function SkirmishFields() {
  const ourTeam = useLogStore((s) => s.ourTeam);
  const dives = useLogStore((s) => s.dives);
  const { setOurTeam, addDive, updateDive, removeDive } = useLogStore.getState();

  return (
    <>
      <Field label="Your Team">
        <Select value={ourTeam} onChange={(e) => setOurTeam(e.target.value as Faction)}>
          {FACTIONS.map((f) => <option key={f.name}>{f.name}</option>)}
        </Select>
      </Field>

      <Section title="Skirmish Dives" action={<Button variant="add" onClick={addDive}>+ Add dive</Button>}>
        {dives.length === 0 && <p className="text-sm text-gray-500">No dives yet.</p>}
        <div className="space-y-3">
          {dives.map((d, i) => (
            <div key={d.id} className="space-y-2 rounded border border-gray-700 p-2">
              <div className="flex flex-wrap items-center gap-2">
                <span className="w-6 text-right text-gray-400">{i + 1}.</span>
                <FactionSelect label="Our team" value={d.ourTeam} onChange={(f) => updateDive(d.id, { ourTeam: f })} />
                <span className="text-gray-400">vs</span>
                <FactionSelect label="Enemy team" value={d.enemyTeam} onChange={(f) => updateDive(d.id, { enemyTeam: f })} />
                <Select aria-label="Outcome" className="!w-24" value={d.outcome} onChange={(e) => updateDive(d.id, { outcome: e.target.value as "win" | "loss" })}>
                  <option value="win">Win</option>
                  <option value="loss">Loss</option>
                </Select>
                <RemoveButton label={`Remove dive ${i + 1}`} onClick={() => removeDive(d.id)} />
              </div>
              <TextInput placeholder="Notes (optional)" value={d.notes} onChange={(e) => updateDive(d.id, { notes: e.target.value })} />
            </div>
          ))}
        </div>
      </Section>
    </>
  );
}
