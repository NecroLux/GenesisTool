import { Button, Field, RemoveButton, Section, TextInput } from "../../../shared/ui";
import { goldEarned } from "../logic";
import { useLogStore } from "../store";

export function PatrolFields() {
  const log = useLogStore();
  const { set, addEvent, updateEvent, removeEvent } = log;
  const auto = log.goldEarnedOverride === null;

  return (
    <>
      <Section title="Events" action={<Button variant="add" onClick={addEvent}>+ Add event</Button>}>
        {log.events.length === 0 && <p className="text-sm text-gray-500">No events yet.</p>}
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
              <span className="text-gray-400">×</span>
              <TextInput aria-label="Event" placeholder="Event…" value={ev.text} onChange={(e) => updateEvent(ev.id, { text: e.target.value })} />
              <RemoveButton label={`Remove event ${i + 1}`} onClick={() => removeEvent(ev.id)} />
            </div>
          ))}
        </div>
      </Section>

      <Section title="Loot">
        <div className="grid grid-cols-3 items-end gap-3">
          <Field label="Start Gold">
            <TextInput inputMode="numeric" placeholder="0" value={log.startGold} onChange={(e) => set("startGold", e.target.value)} />
          </Field>
          <Field label="End Gold">
            <TextInput inputMode="numeric" placeholder="0" value={log.endGold} onChange={(e) => set("endGold", e.target.value)} />
          </Field>
          <Field label="Gold Earned">
            <div className="flex gap-1">
              <TextInput
                inputMode="numeric"
                placeholder="0"
                value={goldEarned(log)}
                onChange={(e) => set("goldEarnedOverride", e.target.value)}
              />
              {!auto && (
                <button type="button" className="text-xs text-amber-400 hover:underline" title="Recalculate from start/end" onClick={() => set("goldEarnedOverride", null)}>
                  auto
                </button>
              )}
            </div>
          </Field>
          <Field label="Doubloons">
            <TextInput inputMode="numeric" placeholder="0" value={log.doubloons} onChange={(e) => set("doubloons", e.target.value)} />
          </Field>
          <Field label="Ancient Coins">
            <TextInput inputMode="numeric" placeholder="0" value={log.ancientCoins} onChange={(e) => set("ancientCoins", e.target.value)} />
          </Field>
          <Field label="Fish Caught">
            <TextInput inputMode="numeric" placeholder="0" value={log.fish} onChange={(e) => set("fish", e.target.value)} />
          </Field>
        </div>
      </Section>
    </>
  );
}
