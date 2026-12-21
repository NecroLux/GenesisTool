import { BookmarkCheck, BookmarkPlus } from "lucide-react";
import { RANKS } from "../../../config/ranks";
import { ROLES } from "../../../config/roles";
import { isSynced } from "../../roster/roster";
import { SailorPicker } from "../../roster/SailorPicker";
import { useRoster } from "../../roster/store";
import { Button, IconButton, RemoveButton, Section, Select, TextInput } from "../../../shared/ui";
import { useLogStore } from "../store";
import type { CrewMember } from "../types";

export function CrewEditor() {
  const crew = useLogStore((s) => s.crew);
  const mode = useLogStore((s) => s.mode);
  // Surgeon is a skirmish-only post
  const tags: { key: "isRep" | "isGrenadier" | "isSurgeon"; label: string; title: string }[] = [
    { key: "isRep", label: "REP", title: "Representative" },
    { key: "isGrenadier", label: "GREN", title: "Grenadier" },
  ];
  if (mode === "skirmish") tags.push({ key: "isSurgeon", label: "SURG", title: "Surgeon" });
  const { addCrew, addCrewFromSailor, updateCrew, removeCrew } = useLogStore.getState();
  const roster = useRoster((s) => s.sailors);
  const saveSailor = useRoster((s) => s.save);

  const saveToRoster = (c: CrewMember) => {
    const sailor = saveSailor({ sailorId: c.sailorId, name: c.name, rank: c.rank, discordId: c.discordId });
    updateCrew(c.id, { sailorId: sailor.id });
  };
  const unsaved = crew.filter((c) => c.name.trim() && !isSynced(roster, { ...c }));
  const pickedIds = crew.map((c) => c.sailorId).filter((x): x is string => !!x);

  return (
    <Section
      title="Crew & Roles"
      action={
        <div className="flex gap-2">
          {unsaved.length > 0 && (
            <Button variant="add" onClick={() => unsaved.forEach(saveToRoster)} title="Save new or changed crew to the roster">
              <BookmarkPlus size={14} /> Save {unsaved.length} to roster
            </Button>
          )}
          <Button variant="add" onClick={addCrew}>+ Blank row</Button>
        </div>
      }
    >
      <SailorPicker onPick={addCrewFromSailor} excludeIds={pickedIds} placeholder="Add crew from roster…" />
      <div className="space-y-2">
        {crew.map((c, i) => {
          const synced = c.name.trim() !== "" && isSynced(roster, { ...c });
          return (
            <div
              key={c.id}
              className="grid grid-cols-2 gap-2 rounded-md border border-rigging/60 bg-deck/30 p-2 md:grid-cols-[9.5rem_1fr_1fr_6.5rem_auto_auto_auto] md:items-center md:border-0 md:bg-transparent md:p-0"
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
                {ROLES.map((r) => <option key={r.name} value={r.name}>{r.short}</option>)}
              </Select>
              <div className="flex items-center gap-3">
                {tags.map(({ key, label, title }) => (
                  <label key={key} className="flex items-center gap-1.5 text-xs whitespace-nowrap text-mist" title={title}>
                    <input type="checkbox" className="h-4 w-4 accent-[var(--color-ember)]" checked={!!c[key]} onChange={(e) => updateCrew(c.id, { [key]: e.target.checked })} />
                    {label}
                  </label>
                ))}
              </div>
              <div className="flex justify-end md:contents">
                {c.name.trim() ? (
                  synced ? (
                    <span className="p-1.5 text-dusk" title="On the roster"><BookmarkCheck size={17} /></span>
                  ) : (
                    <IconButton label={c.sailorId ? "Update roster entry" : "Save to roster"} tone="ember" onClick={() => saveToRoster(c)}>
                      <BookmarkPlus size={17} />
                    </IconButton>
                  )
                ) : (
                  <span className="hidden w-[29px] md:block" />
                )}
                <RemoveButton label={`Remove crew member ${i + 1}`} onClick={() => removeCrew(c.id)} />
              </div>
            </div>
          );
        })}
      </div>
    </Section>
  );
}
