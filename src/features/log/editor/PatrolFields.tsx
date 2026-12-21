import { RotateCcw } from "lucide-react";
import { Button, Field, IconButton, RemoveButton, Section, TextInput } from "../../../shared/ui";
import { goldEarned } from "../logic";
import { useLogStore } from "../store";

export function PatrolFields() {
  const log = useLogStore();
  const { set, addEvent, updateEvent, removeEvent } = log;
  const auto = log.goldEarnedOverride === null;
  const num = (key: "startGold" | "endGold" | "doubloons" | "ancientCoins" | "fish" | "tea", label: string, hint?: string) => (
    <Field label={label}>
      <TextInput inputMode="numeric" placeholder={hint ?? "0"} value={log[key]} onChange={(e) => set(key, e.target.value)} />
    </Field>
  );

  return (
    <>
      <Section title="Notable Events" action={<Button variant="add" onClick={addEvent}>+ Event</Button>}>
        {log.events.length === 0 && <p className="text-sm text-haze">Nothing logged yet — add sightings, battles and finds.</p>}
        <div className="space-y-2">
          {log.events.map((ev, i) => (
            <div key={ev.id} className="flex items-center gap-2">
              <TextInput
                aria-label="Count"
                type="number"
                min={1}
                className="!w-16 text-center"
                value={ev.count}
                onChange={(e) => updateEvent(ev.id, { count: Math.max(1, parseInt(e.target.value) || 1) })}
              />
              <span className="text-haze">×</span>
              <TextInput aria-label="Event" placeholder="e.g. Skeleton Galleon sunk" value={ev.text} onChange={(e) => updateEvent(ev.id, { text: e.target.value })} />
              <RemoveButton label={`Remove event ${i + 1}`} onClick={() => removeEvent(ev.id)} />
            </div>
          ))}
        </div>
      </Section>

      <Section title="Spoils & Cargo">
        <div className="grid grid-cols-3 items-end gap-3">
          {num("startGold", "Start gold")}
          {num("endGold", "End gold")}
          <Field label={auto ? "Gold earned · auto" : "Gold earned"}>
            <div className="flex items-center gap-1">
              <TextInput inputMode="numeric" placeholder="0" value={goldEarned(log)} onChange={(e) => set("goldEarnedOverride", e.target.value)} />
              {!auto && (
                <IconButton label="Recalculate from start/end gold" tone="ember" onClick={() => set("goldEarnedOverride", null)}>
                  <RotateCcw size={15} />
                </IconButton>
              )}
            </div>
          </Field>
          {num("doubloons", "Doubloons")}
          {num("ancientCoins", "Ancient coins", "Optional")}
          {num("fish", "Fish caught", "Optional")}
          {num("tea", "Tea saved/dumped", "Optional")}
        </div>
      </Section>
    </>
  );
}
