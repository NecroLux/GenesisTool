import { useState } from "react";
import { LogEditor } from "./editor/LogEditor";
import { LogPreview } from "./preview/LogPreview";

/** Side-by-side on desktop; Editor/Preview toggle on small screens (CSS breakpoints, no user-agent sniffing). */
export function LogPage() {
  const [tab, setTab] = useState<"editor" | "preview">("editor");
  const tabBtn = (id: typeof tab, label: string) => (
    <button
      type="button"
      onClick={() => setTab(id)}
      className={`label-caps flex-1 rounded-md py-2 text-[13px] transition-colors ${tab === id ? "bg-dusk-deep/60 text-foam shadow-inner" : "text-mist"}`}
    >
      {label}
    </button>
  );

  return (
    <div className="mx-auto max-w-[1800px] p-3 sm:p-5">
      <div className="mb-3 flex gap-1 rounded-lg border border-rigging bg-hull/80 p-1 md:hidden">
        {tabBtn("editor", "Write")}
        {tabBtn("preview", "Preview")}
      </div>
      <div className="grid grid-cols-[minmax(0,1fr)] gap-5 md:grid-cols-2">
        <div className={tab === "editor" ? "" : "hidden md:block"}>
          <LogEditor />
        </div>
        <div className={tab === "preview" ? "" : "hidden md:block"}>
          <LogPreview />
        </div>
      </div>
    </div>
  );
}
