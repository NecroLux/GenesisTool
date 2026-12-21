import { useEffect, useRef, useState } from "react";
import { Anchor, UserPlus } from "lucide-react";
import { searchRoster, type Sailor } from "./roster";
import { useRoster } from "./store";

/**
 * Type-ahead search over the saved roster. Picking a sailor calls onPick; already-added sailors are hidden.
 */
export function SailorPicker({ onPick, excludeIds = [], placeholder = "Add from roster…" }: { onPick: (s: Sailor) => void; excludeIds?: string[]; placeholder?: string }) {
  const sailors = useRoster((s) => s.sailors);
  const [query, setQuery] = useState("");
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(0);
  const wrap = useRef<HTMLDivElement>(null);
  const results = searchRoster(sailors, query, excludeIds).slice(0, 8);

  useEffect(() => {
    const close = (e: MouseEvent) => { if (!wrap.current?.contains(e.target as Node)) setOpen(false); };
    document.addEventListener("mousedown", close);
    return () => document.removeEventListener("mousedown", close);
  }, []);

  const pick = (s: Sailor) => { onPick(s); setQuery(""); setActive(0); };

  if (sailors.length === 0)
    return (
      <p className="flex items-center gap-2 text-xs text-haze">
        <Anchor size={14} /> Sailors you save to the roster can be added here in one click.
      </p>
    );

  return (
    <div ref={wrap} className="relative">
      <div className="flex h-10 items-center gap-2 rounded-md border border-dashed border-rigging-hi bg-deck/60 px-3 focus-within:border-ember">
        <UserPlus size={16} className="shrink-0 text-ember" />
        <input
          className="w-full bg-transparent text-foam placeholder-haze outline-none"
          placeholder={placeholder}
          value={query}
          onFocus={() => setOpen(true)}
          onChange={(e) => { setQuery(e.target.value); setOpen(true); setActive(0); }}
          onKeyDown={(e) => {
            if (e.key === "ArrowDown") { e.preventDefault(); setActive((a) => Math.min(a + 1, results.length - 1)); }
            else if (e.key === "ArrowUp") { e.preventDefault(); setActive((a) => Math.max(a - 1, 0)); }
            else if (e.key === "Enter" && results[active]) { e.preventDefault(); pick(results[active]!); }
            else if (e.key === "Escape") setOpen(false);
          }}
          aria-label={placeholder}
          role="combobox"
          aria-expanded={open}
        />
      </div>
      {open && (
        <ul className="absolute z-30 mt-1 max-h-72 w-full overflow-y-auto rounded-md border border-rigging bg-hull py-1 shadow-xl shadow-black/50" role="listbox">
          {results.length === 0 && <li className="px-3 py-2 text-sm text-haze">{query ? "No matching sailors" : "Everyone on the roster is already added"}</li>}
          {results.map((s, i) => (
            <li
              key={s.id}
              role="option"
              aria-selected={i === active}
              onMouseDown={(e) => { e.preventDefault(); pick(s); }}
              onMouseEnter={() => setActive(i)}
              className={`flex cursor-pointer items-baseline justify-between gap-3 px-3 py-1.5 ${i === active ? "bg-dusk-deep/40" : ""}`}
            >
              <span>
                {s.rank && <span className="label-caps mr-1.5 text-[10px] text-ember">{s.rank}</span>}
                <span className="text-foam">{s.name}</span>
              </span>
              {s.role && <span className="text-xs text-mist">{s.role}</span>}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
