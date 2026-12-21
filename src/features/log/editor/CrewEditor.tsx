import { RANKS } from "../../../config/ranks";
import { ROLES } from "../../../config/roles";
import { Button, RemoveButton, Section, Select, TextInput } from "../../../shared/ui";
import { useLogStore } from "../store";

export function CrewEditor() {
  const crew = useLogStore((s) => s.crew);
  const { addCrew, updateCrew, removeCrew } = useLogStore.getState();

  return (
    <Section title="Crew & Roles" action={<Button variant="add" onClick={addCrew}>+ Add crew</Button>}>
      <div className="space-y-2">
        {crew.map((c, i) => (
          <div
            key={c.id}
            className="grid grid-cols-2 gap-2 rounded border border-gray-700 p-2 md:grid-cols-[9rem_1fr_1fr_6.5rem_auto_auto] md:items-center md:border-0 md:p-0"
          >
            <Select aria-label="Rank" value={c.rank} onChange={(e) => updateCrew(c.id, { rank: e.target.value })}>
              <option value="" disabled>Rank</option>
              {RANKS.map((r) => <option key={r.name} value={r.name}>{r.name}</option>)}
            </Select>
            <TextInput aria-label="Name" placeholder="Name" value={c.name} onChange={(e) => updateCrew(c.id, { name: e.target.value })} />
            <TextInput
              aria-label="Discord ID"
              placeholder="Discord ID"
              inputMode="numeric"
              value={c.discordId}
              onChange={(e) => updateCrew(c.id, { discordId: e.target.value.trim() })}
            />
            <Select aria-label="Role" value={c.role} onChange={(e) => updateCrew(c.id, { role: e.target.value })}>
              <option value="" disabled>Role</option>
              {ROLES.map((r) => <option key={r.name} value={r.name}>{r.name}</option>)}
            </Select>
            <label className="flex items-center gap-1.5 text-xs whitespace-nowrap">
              <input type="checkbox" className="h-4 w-4" checked={c.isRep} onChange={(e) => updateCrew(c.id, { isRep: e.target.checked })} />
              REP
            </label>
            <div className="justify-self-end">
              <RemoveButton label={`Remove crew member ${i + 1}`} onClick={() => removeCrew(c.id)} />
            </div>
          </div>
        ))}
      </div>
    </Section>
  );
}
