import { useRef, useState, type ComponentProps } from "react";
import { Plus, X } from "lucide-react";
import { customEmojiUrl, DEFAULT_QUICK, isShortcode, parseCustomEmoji } from "../config/emojis";
import { useEmojis } from "./emojiStore";
import { TextArea, TextInput } from "./ui";

/** Renders an emoji code: custom → Discord image, :shortcode: → small chip, unicode → text. */
export function EmojiGlyph({ code, size = 20 }: { code: string; size?: number }) {
  const custom = parseCustomEmoji(code);
  if (custom) return <img src={customEmojiUrl(custom)} alt={`:${custom.name}:`} width={size} height={size} className="object-contain" crossOrigin="anonymous" />;
  if (isShortcode(code))
    return <span className="rounded bg-dusk-deep/50 px-1 font-mono text-[10px] leading-4 text-mist" title={`${code}: converted by Discord when posted`}>{code}</span>;
  return <span style={{ fontSize: size * 0.9, lineHeight: 1 }}>{code}</span>;
}

/** Insert `text` at a caret/selection, padding with spaces. Returns new value and caret. */
export function insertAtCaret(value: string, start: number, end: number, text: string) {
  const before = value.slice(0, start);
  const after = value.slice(end);
  const pad = before && !/\s$/.test(before) ? " " : "";
  const insert = `${pad}${text} `;
  return { value: before + insert + after.replace(/^ /, ""), caret: (before + insert).length };
}

const labelFor = (code: string) => DEFAULT_QUICK.find((e) => e.code === code)?.label ?? parseCustomEmoji(code)?.name ?? code;

/** Row of one-click emoji buttons, plus "+" to save a custom Discord emoji for next time. */
export function EmojiBar({ onInsert, extra = [] }: { onInsert: (code: string) => void; extra?: string[] }) {
  const { quick, saveQuick, removeQuick } = useEmojis();
  const [adding, setAdding] = useState(false);
  const [draft, setDraft] = useState("");
  const codes = [...new Set([...extra.filter(Boolean), ...DEFAULT_QUICK.map((e) => e.code), ...quick])];
  const valid = parseCustomEmoji(draft) !== null || isShortcode(draft);

  return (
    <div className="mt-1.5 flex flex-wrap items-center gap-0.5">
      {codes.map((code) => (
        <span key={code} className="group relative">
          <button
            type="button"
            onMouseDown={(e) => e.preventDefault()}
            onClick={() => onInsert(code)}
            title={`Insert ${labelFor(code)}`}
            aria-label={`Insert ${labelFor(code)}`}
            className="flex h-8 min-w-8 items-center justify-center rounded-md px-1 transition hover:bg-deck hover:ring-1 hover:ring-rigging-hi"
          >
            <EmojiGlyph code={code} />
          </button>
          {quick.includes(code) && (
            <button
              type="button"
              onClick={() => removeQuick(code)}
              aria-label={`Remove ${labelFor(code)} from quick emojis`}
              className="absolute -top-1 -right-1 hidden h-4 w-4 items-center justify-center rounded-full bg-coral text-white group-hover:flex"
            >
              <X size={10} />
            </button>
          )}
        </span>
      ))}
      {adding ? (
        <form className="ml-1 flex items-center gap-1.5" onSubmit={(e) => { e.preventDefault(); if (valid) { saveQuick(draft.trim()); setDraft(""); setAdding(false); } }}>
          <input
            autoFocus
            className={`h-8 w-56 rounded-md border bg-deck px-2 text-xs text-foam outline-none placeholder-haze ${draft && !valid ? "border-coral" : "border-rigging focus:border-ember"}`}
            placeholder="<:name:123…> or :name:, then Enter"
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            onBlur={() => !draft && setAdding(false)}
            onKeyDown={(e) => e.key === "Escape" && setAdding(false)}
          />
          {valid && <EmojiGlyph code={draft.trim()} />}
        </form>
      ) : (
        <button
          type="button"
          onClick={() => setAdding(true)}
          title="Save a custom Discord emoji"
          aria-label="Save a custom Discord emoji"
          className="flex h-8 w-8 items-center justify-center rounded-md border border-dashed border-rigging-hi text-mist hover:border-ember hover:text-ember"
        >
          <Plus size={14} />
        </button>
      )}
    </div>
  );
}

type TAProps = Omit<ComponentProps<"textarea">, "value" | "onChange"> & { value: string; onChange: (v: string) => void; extra?: string[] };

/** Textarea with an emoji bar beneath; inserts at the caret. */
export function EmojiTextArea({ value, onChange, extra, ...rest }: TAProps) {
  const ref = useRef<HTMLTextAreaElement>(null);
  const insert = (code: string) => {
    const el = ref.current;
    const next = insertAtCaret(value, el?.selectionStart ?? value.length, el?.selectionEnd ?? value.length, code);
    onChange(next.value);
    requestAnimationFrame(() => { el?.focus(); el?.setSelectionRange(next.caret, next.caret); });
  };
  return (
    <div>
      <TextArea ref={ref} value={value} onChange={(e) => onChange(e.target.value)} {...rest} />
      <EmojiBar onInsert={insert} extra={extra} />
    </div>
  );
}

/** Small text input for a single emoji code, with live preview. */
export function EmojiField({ value, onChange, placeholder = "e.g. :Gold:", label }: { value: string; onChange: (v: string) => void; placeholder?: string; label: string }) {
  return (
    <div className="flex items-center gap-2">
      <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded border border-rigging bg-abyss/60">{value.trim() && <EmojiGlyph code={value.trim()} size={18} />}</span>
      <TextInput aria-label={label} className="!h-8 font-mono text-xs" placeholder={placeholder} value={value} onChange={(e) => onChange(e.target.value)} />
    </div>
  );
}
