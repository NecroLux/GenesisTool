import { useState } from "react";
import { ArrowRight, ChevronRight } from "lucide-react";
import { EmojiBar, EmojiGlyph } from "../../../shared/EmojiTextArea";
import { ALL_EVENTS, EVENT_GROUPS } from "../../../config/events";
import { Button, Field, RemoveButton, Section, Select, TextInput } from "../../../shared/ui";
import { formatAmount, parseAmount } from "../../../lib/format";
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
  const extrasFilled = (["ancientCoins", "fish", "teaSaved", "teaDumped"] as const).filter((k) => log[k].trim()).length;
  // Hidden by default, but open if any optional loot is already filled in so nothing is missed
  const [moreOpen, setMoreOpen] = useState(extrasFilled > 0);
  const earned = parseAmount(goldEarned(log));
  const target = log.events.find((e) => e.id === activeEvent) ?? log.events.at(-1);

  const num = (key: "startGold" | "endGold" | "doubloons" | "ancientCoins" | "fish" | "teaSaved" | "teaDumped", label: string, hint?: string) => (
    <Field label={label}>
      <TextInput inputMode="numeric" placeholder={hint ?? "0"} value={log[key]} onChange={(e) => set(key, e.target.value)} />
    </Field>
  );

  return (
    <>
      <Section title="Notable Events" action={<Button variant="add" onClick={() => addEvent()}>+ Event</Button>}>
        <Select
          aria-label="Add a notable event"
          value=""
          onChange={(e) => {
            if (e.target.value) addEvent(e.target.value);
          }}
        >
          <option value="">Add an event…</option>
          {EVENT_GROUPS.map((g) => (
            <optgroup key={g.group} label={g.group}>
              {g.events.map((name) => <option key={name} value={name}>{name}</option>)}
            </optgroup>
          ))}
        </Select>
        <datalist id="event-suggestions">
          {ALL_EVENTS.map((name) => <option key={name} value={name} />)}
        </datalist>
        {log.events.length === 0 && <p className="text-sm text-haze">Nothing logged yet. Pick an event above, or use + Event for your own.</p>}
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
                <TextInput aria-label="Event" list="event-suggestions" placeholder="e.g. Skeleton Fleet" value={ev.text} onChange={(e) => updateEvent(ev.id, { text: e.target.value })} />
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
        <div>
          <div className="mb-1.5 flex items-center justify-between gap-3">
            <span className="text-xs font-medium tracking-wide text-mist">Gold earned</span>
            <div className="flex rounded-md border border-rigging bg-deck p-0.5 text-xs" role="radiogroup" aria-label="How to enter gold">
              {([["calc", "Start → End"], ["total", "Total"]] as const).map(([m, label]) => (
                <button
                  key={m}
                  type="button"
                  role="radio"
                  aria-checked={(m === "calc") === auto}
                  onClick={() => set("goldEarnedOverride", m === "calc" ? null : goldEarned(log) && formatAmount(goldEarned(log)))}
                  className={`rounded px-2.5 py-1 transition-colors ${(m === "calc") === auto ? "bg-dusk-deep font-semibold text-foam" : "text-mist hover:text-foam"}`}
                >
                  {label}
                </button>
              ))}
            </div>
          </div>
          {auto ? (
            <div className="flex items-center gap-2">
              <TextInput aria-label="Start gold" inputMode="numeric" placeholder="Start" value={log.startGold} onChange={(e) => set("startGold", e.target.value)} />
              <ArrowRight size={16} className="shrink-0 text-haze" aria-hidden="true" />
              <TextInput aria-label="End gold" inputMode="numeric" placeholder="End" value={log.endGold} onChange={(e) => set("endGold", e.target.value)} />
              <output
                aria-label="Gold earned"
                className={`w-28 shrink-0 text-right font-display text-lg font-bold tabular-nums ${earned < 0 ? "text-coral" : earned > 0 ? "text-ember" : "text-haze"}`}
                title={earned < 0 ? "End gold is lower than start gold" : undefined}
              >
                {earned > 0 ? "+" : ""}{earned.toLocaleString("en-US")}
              </output>
            </div>
          ) : (
            <TextInput aria-label="Gold earned" inputMode="numeric" placeholder="Total gold earned this voyage" value={log.goldEarnedOverride ?? ""} onChange={(e) => set("goldEarnedOverride", e.target.value)} />
          )}
        </div>

        <div className="grid grid-cols-2 gap-3">{num("doubloons", "Doubloons")}</div>

        <details open={moreOpen} onToggle={(e) => setMoreOpen(e.currentTarget.open)} className="group rounded-md border border-rigging/70 bg-abyss/30">
          <summary className="flex cursor-pointer list-none items-center gap-2 px-3 py-2.5 text-sm text-mist select-none hover:text-foam [&::-webkit-details-marker]:hidden">
            <ChevronRight size={16} className="text-ember transition-transform group-open:rotate-90" />
            More loot
            <span className="text-xs text-haze">· ancient coins, fish, tea</span>
            {extrasFilled > 0 && <span className="ml-auto rounded-full bg-dusk-deep px-2 py-0.5 text-xs text-foam">{extrasFilled} filled</span>}
          </summary>
          <div className="grid grid-cols-2 gap-3 px-3 pt-1 pb-3">
            {num("ancientCoins", "Ancient coins", "Optional")}
            {num("fish", "Fish caught", "Optional")}
            {num("teaSaved", "Tea crates saved", "Optional")}
            {num("teaDumped", "Tea crates dumped", "Optional")}
          </div>
        </details>
      </Section>
    </>
  );
}
