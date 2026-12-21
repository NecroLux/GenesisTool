import { SHIPS } from "../../../config/ships";
import { Field, Section, Select, TextArea, TextInput } from "../../../shared/ui";
import { sortedCrew } from "../logic";
import { useLogStore } from "../store";
import type { LogMode } from "../types";
import { CrewEditor } from "./CrewEditor";
import { ExportBar } from "./ExportBar";
import { PatrolFields } from "./PatrolFields";
import { SkirmishFields } from "./SkirmishFields";

export function LogEditor() {
  const log = useLogStore();
  const { set } = log;

  return (
    <div className="space-y-6 rounded-lg bg-[#2a2a2a] p-4 sm:p-6">
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-[1fr_7rem_8rem]">
        <Field label="Ship" className="col-span-2 sm:col-span-1">
          <Select value={log.shipId} onChange={(e) => set("shipId", e.target.value)}>
            {SHIPS.map((s) => <option key={s.id} value={s.id}>{s.prefix} {s.name}</option>)}
          </Select>
        </Field>
        <Field label="Voyage #">
          <TextInput type="number" min={1} placeholder="#" value={log.voyageNumber} onChange={(e) => set("voyageNumber", e.target.value)} />
        </Field>
        <Field label="Mode">
          <Select value={log.mode} onChange={(e) => set("mode", e.target.value as LogMode)}>
            <option value="patrol">Patrol</option>
            <option value="skirmish">Skirmish</option>
          </Select>
        </Field>
      </div>

      <CrewEditor />

      {log.mode === "patrol" ? <PatrolFields /> : <SkirmishFields />}

      <Section title="Log Entry">
        <TextArea rows={8} placeholder="Write your log entry…" value={log.body} onChange={(e) => set("body", e.target.value)} />
      </Section>

      <div className="grid gap-3 sm:grid-cols-2">
        <Field label="Host (signs the log)">
          <Select value={log.hostId} onChange={(e) => set("hostId", e.target.value)}>
            <option value="" disabled>Select host</option>
            {sortedCrew(log.crew).map((c) => (
              <option key={c.id} value={c.id}>{c.rank ? `${c.rank} ` : ""}{c.name}</option>
            ))}
          </Select>
        </Field>
        <Field label="Tagline">
          <TextInput placeholder="Defaults to the ship motto" value={log.tagline} onChange={(e) => set("tagline", e.target.value)} />
        </Field>
      </div>

      <ExportBar />
    </div>
  );
}
