import { SHIPS } from "../../../config/ships";
import { EmojiTextArea } from "../../../shared/EmojiTextArea";
import { Field, Panel, Section, Select, TextInput } from "../../../shared/ui";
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
    <div className="space-y-4">
      <Panel className="space-y-6">
        <Section title="Voyage">
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-[1fr_7rem_10rem]">
            <Field label="Ship" className="col-span-2 sm:col-span-1">
              <Select value={log.shipId} onChange={(e) => set("shipId", e.target.value)}>
                {SHIPS.map((s) => <option key={s.id} value={s.id}>{s.prefix} {s.name}</option>)}
              </Select>
            </Field>
            <Field label="Voyage no.">
              <TextInput type="number" min={1} placeholder="#" value={log.voyageNumber} onChange={(e) => set("voyageNumber", e.target.value)} />
            </Field>
            <Field label="Orders">
              <div className="flex h-10 rounded-md border border-rigging bg-deck p-0.5">
                {(["patrol", "skirmish"] as LogMode[]).map((m) => (
                  <button
                    key={m}
                    type="button"
                    onClick={() => set("mode", m)}
                    className={`flex-1 rounded text-sm capitalize transition-colors ${log.mode === m ? "bg-ember text-[#1b1207] font-semibold" : "text-mist hover:text-foam"}`}
                  >
                    {m}
                  </button>
                ))}
              </div>
            </Field>
          </div>
        </Section>

        <CrewEditor />
      </Panel>

      <Panel className="space-y-6">{log.mode === "patrol" ? <PatrolFields /> : <SkirmishFields />}</Panel>

      <Panel className="space-y-6">
        <Section title="Log Entry">
          <EmojiTextArea rows={9} placeholder="Set down the account of this voyage…" value={log.body} onChange={(v) => set("body", v)} />
          <p className="text-xs text-haze">Discord emojis appear in the Discord message only; the printed log keeps standard emoji.</p>
        </Section>
        <Section title="Sign-off">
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
              <TextInput placeholder="Defaults to the ship's motto" value={log.tagline} onChange={(e) => set("tagline", e.target.value)} />
            </Field>
          </div>
        </Section>
      </Panel>

      <ExportBar />
    </div>
  );
}
