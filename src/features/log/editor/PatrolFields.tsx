import { useState } from "react";
import { RotateCcw } from "lucide-react";
import { EmojiBar, EmojiGlyph } from "../../../shared/EmojiTextArea";
import { Button, Field, IconButton, RemoveButton, Section, TextInput } from "../../../shared/ui";
import { goldEarned } from "../logic";
import { useLogStore } from "../store";

/** Preview of an event's icon codes as rendered emojis. */
function IconPreview({ icons }: { icons: string }) {
  const parts = icons.match(/<a?:\w+:\d+>|:[A-Za-z][\w~]*:|\S+/g) ?? [];
  return <span className="flex items-center gap-0.5">{parts.map((p, i) => <EmojiGlyph key={i} code={p} size={18} />)}</span>;
}

export function PatrolFields() {
  const log = useLogStore();
  const { set, addEvent, updateEvent, removeEvent } = log;
  const auto = log.goldEarnedOverride === null;
  const [activeEvent, setActiveEvent] = useState<string | null>(null);
  const target = log.events.find((e) => e.id === activeEvent) ?? log.events.at(-1);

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
            <div key={ev.id} className={`rounded-md p-1 transition-colors ${target?.id === ev.id && log.events.length > 1 ? "bg-dusk-deep/20" : ""}`} onFocusCapture={() => setActiveEvent(ev.id)}>
              <div className="flex items-center gap-2">
                <TextInput
                  aria-label="Count"
                  type="number"
                  min={1}
                  className="!w-16 text-center"
                  value={ev.count}
                  onChange={(e) => updateEvent(ev.id, { count: Math.max(1, parseInt(e.target.value) || 1) })}
                />
                <span className="text-haze">×</span>
                <TextInput aria-label="Event" placeholder="e.g. Skeleton Fleet" value={ev.text} onChange={(e) => updateEvent(ev.id, { text: e.target.value })} />
                <RemoveButton label={`Remove event ${i + 1}`} onClick={() => removeEvent(ev.id)} />
              </div>
              <div className="mt-1 flex items-center gap-2 pl-[5.25rem] pr-9">
                <TextInput
                  aria-label="Event icons"
                  className="!h-8 font-mono text-xs"
                  placeholder="Icons (use the buttons below)"
                  value={ev.icons ?? ""}
                  onChange={(e) => updateEvent(ev.id, { icons: e.target.value })}
                />
                {ev.icons?.trim() && <IconPreview icons={ev.icons} />}
              </div>
            </div>
          ))}
        </div>
        {target && (
          <div>
            <p className="text-xs text-haze">Add icons to <span className="text-mist">{target.text.trim() || `event ${log.events.indexOf(target) + 1}`}</span>:</p>
            <EmojiBar onInsert={(code) => updateEvent(target.id, { icons: `${(target.icons ?? "").trimEnd()}${code}` })} />
          </div>
        )}
      </Section>

      <Section title="Requisition">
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
          {num("ancientCoins", "Ancient coins")}
          {num("fish", "Fish caught", "Optional")}
          {num("tea", "Tea crates saved/dumped", "Optional")}
        </div>
      </Section>
    </>
  );
}
