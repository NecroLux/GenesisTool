import { FACTIONS, factionIcon, type Faction } from "../../../config/roles";
import { asset } from "../../../lib/asset";
import { Button, Field, RemoveButton, Section, Select, TextInput } from "../../../shared/ui";
import { useLogStore } from "../store";

const FactionSelect = ({ value, onChange, label }: { value: Faction; onChange: (f: Faction) => void; label: string }) => (
  <div className="flex min-w-[8rem] flex-1 items-center gap-2">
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
  const wins = dives.filter((d) => d.outcome === "win").length;

  return (
    <>
      <Field label="Sailing under">
        <Select value={ourTeam} onChange={(e) => setOurTeam(e.target.value as Faction)}>
          {FACTIONS.map((f) => <option key={f.name}>{f.name}</option>)}
        </Select>
      </Field>

      <Section
        title={dives.length ? `Dives · ${wins}W ${dives.length - wins}L` : "Dives"}
        action={<Button variant="add" onClick={addDive}>+ Dive</Button>}
      >
        {dives.length === 0 && <p className="text-sm text-haze">No dives yet.</p>}
        <div className="space-y-2.5">
          {dives.map((d, i) => (
            <div key={d.id} className={`space-y-2 rounded-md border-l-2 bg-deck/40 p-2.5 ${d.outcome === "win" ? "border-ember" : "border-coral/70"}`}>
              <div className="flex flex-wrap items-center gap-2">
                <span className="label-caps w-6 text-right text-[13px] text-ember">{i + 1}</span>
                <FactionSelect label="Our team" value={d.ourTeam} onChange={(f) => updateDive(d.id, { ourTeam: f })} />
                <span className="text-sm italic text-haze">vs</span>
                <FactionSelect label="Enemy team" value={d.enemyTeam} onChange={(f) => updateDive(d.id, { enemyTeam: f })} />
                <Select aria-label="Outcome" className="!w-28" value={d.outcome} onChange={(e) => updateDive(d.id, { outcome: e.target.value as "win" | "loss" })}>
                  <option value="win">Victory</option>
                  <option value="loss">Defeat</option>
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
