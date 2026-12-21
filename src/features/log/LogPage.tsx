import { useState } from "react";
import { LogEditor } from "./editor/LogEditor";
import { LogPreview } from "./preview/LogPreview";

/** Side-by-side on desktop; Editor/Preview tabs on small screens (CSS breakpoints, no user-agent sniffing). */
export function LogPage() {
  const [tab, setTab] = useState<"editor" | "preview">("editor");
  const tabBtn = (id: typeof tab, label: string) => (
    <button
      type="button"
      onClick={() => setTab(id)}
      className={`flex-1 py-2.5 font-medium ${tab === id ? "bg-amber-600 text-white" : "bg-gray-800 text-gray-400"}`}
    >
      {label}
    </button>
  );

  return (
    <>
      <div className="sticky top-0 z-20 flex border-b border-gray-700 md:hidden">
        {tabBtn("editor", "Editor")}
        {tabBtn("preview", "Preview")}
      </div>
      <div className="mx-auto grid max-w-[1800px] grid-cols-[minmax(0,1fr)] gap-4 p-3 sm:p-4 md:grid-cols-2">
        <div className={tab === "editor" ? "" : "hidden md:block"}>
          <LogEditor />
        </div>
        <div className={tab === "preview" ? "" : "hidden md:block"}>
          <LogPreview />
        </div>
      </div>
    </>
  );
}
