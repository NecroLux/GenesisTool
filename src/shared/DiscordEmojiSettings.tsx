import { RANKS } from "../config/ranks";
import { ROLES } from "../config/roles";
import { useEmojis } from "./emojiStore";
import { EmojiField } from "./EmojiTextArea";
import { Button, Field, Section } from "./ui";

const LOOT = [
  ["gold", "Gold"],
  ["doubloons", "Doubloons"],
  ["ancientCoins", "Ancient coins"],
  ["fish", "Fish"],
  ["tea", "Tea crates"],
] as const;

/** Server emoji mapping used by the Discord log and commendation posts. */
export function DiscordEmojiSettings() {
  const e = useEmojis();
  const ranksSet = RANKS.filter((r) => e.ranks[r.name]?.trim()).length;
  return (
    <Section title="Discord emojis">
      <p className="text-xs leading-relaxed text-haze">
        Use <code className="text-mist">:name:</code> for server emojis (Discord converts them when you post), or the full{" "}
        <code className="text-mist">&lt;:name:id&gt;</code> — get it by sending <code className="text-mist">\:name:</code> in Discord.
      </p>
      <div className="grid grid-cols-2 gap-x-3 gap-y-2">
        <Field label="Ship (crew line prefix, footer)" className="col-span-2">
          <EmojiField label="Ship emoji" value={e.ship} onChange={e.setShip} />
        </Field>
        {LOOT.map(([k, label]) => (
          <Field key={k} label={label}><EmojiField label={label} value={e.loot[k]} onChange={(v) => e.setLoot(k, v)} /></Field>
        ))}
        {ROLES.map((r) => (
          <Field key={r.name} label={`Role · ${r.name}`}><EmojiField label={r.name} value={e.roles[r.name] ?? ""} onChange={(v) => e.setRole(r.name, v)} /></Field>
        ))}
      </div>
      <details className="rounded-md border border-rigging/70 p-2">
        <summary className="cursor-pointer select-none text-sm text-mist hover:text-foam">Rank insignia · {ranksSet}/{RANKS.length} set</summary>
        <div className="mt-2 grid grid-cols-2 gap-x-3 gap-y-2">
          {RANKS.map((r) => (
            <Field key={r.name} label={r.name}><EmojiField label={r.name} placeholder=":insignia:" value={e.ranks[r.name] ?? ""} onChange={(v) => e.setRank(r.name, v)} /></Field>
          ))}
        </div>
      </details>
      <Button variant="ghost" className="!h-8 !px-2 text-xs" onClick={e.resetDefaults}>Reset emojis to defaults</Button>
    </Section>
  );
}
