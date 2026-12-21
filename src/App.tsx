import { useState } from "react";
import { Settings } from "lucide-react";
import { AwardsPage } from "./features/awards/AwardsPage";
import { LogPage } from "./features/log/LogPage";
import { asset } from "./lib/asset";
import { SettingsModal } from "./shared/SettingsModal";
import { useHashRoute } from "./shared/useHashRoute";

const ROUTES = ["log", "awards"] as const;
const LABELS: Record<(typeof ROUTES)[number], string> = { log: "Voyage Log", awards: "Awards" };

export default function App() {
  const [route, go] = useHashRoute(ROUTES, "log");
  const [settingsOpen, setSettingsOpen] = useState(false);

  return (
    <div className="min-h-screen bg-[#1a1a1a] text-white">
      <header className="flex items-center justify-between gap-3 bg-[#2a2a2a] px-3 py-1 sm:px-6">
        <div className="flex items-center gap-2">
          <img className="h-14 w-14 sm:h-16 sm:w-16" src={asset("img/USN_Logo.png")} alt="USN" />
          <h1 className="text-xl font-bold text-amber-500 sm:text-3xl">Genesis Tool</h1>
        </div>
        <nav className="flex gap-1">
          {ROUTES.map((r) => (
            <button
              key={r}
              type="button"
              onClick={() => go(r)}
              className={`rounded px-3 py-2 text-sm font-medium sm:text-base ${route === r ? "bg-amber-600 text-white" : "text-gray-300 hover:bg-gray-700"}`}
            >
              {LABELS[r]}
            </button>
          ))}
        </nav>
        <div className="flex flex-col items-end">
          <button type="button" onClick={() => setSettingsOpen(true)} className="rounded bg-gray-700 p-2 hover:bg-gray-600" aria-label="Settings">
            <Settings size={20} />
          </button>
          <span className="text-xs text-gray-500">v{__APP_VERSION__}</span>
        </div>
      </header>

      <main>{route === "log" ? <LogPage /> : <AwardsPage />}</main>
      <SettingsModal open={settingsOpen} onClose={() => setSettingsOpen(false)} />
    </div>
  );
}
