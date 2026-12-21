import { useState } from "react";
import { Award, BookOpen, Settings, Users } from "lucide-react";
import { getShip, DEFAULT_SHIP_ID } from "./config/ships";
import { AwardsPage } from "./features/awards/AwardsPage";
import { LogPage } from "./features/log/LogPage";
import { RosterPage } from "./features/roster/RosterPage";
import { asset } from "./lib/asset";
import { SettingsModal } from "./shared/SettingsModal";
import { useHashRoute } from "./shared/useHashRoute";

const ROUTES = ["log", "awards", "roster"] as const;
const NAV = {
  log: { label: "Ship's Log", icon: BookOpen },
  awards: { label: "Commendations", icon: Award },
  roster: { label: "Roster", icon: Users },
} as const;

export default function App() {
  const [route, go] = useHashRoute(ROUTES, "log");
  const [settingsOpen, setSettingsOpen] = useState(false);
  const motto = getShip(DEFAULT_SHIP_ID).motto;

  return (
    <div className="min-h-screen text-foam">
      <header className="sticky top-0 z-40 border-b border-rigging/70 bg-abyss/85 backdrop-blur-md">
        {/* dawn line along the horizon */}
        <div className="h-[2px] bg-gradient-to-r from-transparent via-ember/80 to-transparent" />
        <div className="mx-auto flex max-w-[1800px] items-center gap-3 px-3 py-2 sm:gap-6 sm:px-6">
          <a href="#/log" className="flex shrink-0 items-center gap-3" aria-label="Genesis home">
            <img src={asset("img/genesis-emblem.webp")} alt="" width={48} height={48} className="h-12 w-12 drop-shadow-[0_0_10px_rgba(224,132,58,0.35)]" />
            <div className="leading-tight">
              <div className="font-display text-xl font-bold tracking-[0.28em] text-foam sm:text-2xl">GENESIS</div>
              <div className="label-caps hidden text-[12px] text-ember/90 sm:block">{motto}</div>
            </div>
          </a>

          <nav className="ml-auto flex gap-1 sm:ml-6">
            {ROUTES.map((r) => {
              const { label, icon: Icon } = NAV[r];
              const on = route === r;
              return (
                <button
                  key={r}
                  type="button"
                  onClick={() => go(r)}
                  aria-current={on ? "page" : undefined}
                  className={`relative flex items-center gap-2 rounded-md px-2.5 py-2 text-sm transition-colors sm:px-3.5 ${on ? "text-foam" : "text-mist hover:bg-deck hover:text-foam"}`}
                >
                  <Icon size={17} className={on ? "text-ember" : ""} />
                  <span className="hidden md:inline">{label}</span>
                  {on && <span className="absolute inset-x-2 -bottom-[9px] h-[2px] rounded-full bg-ember" />}
                </button>
              );
            })}
          </nav>

          <div className="flex items-center gap-2 sm:ml-auto">
            <span className="hidden text-xs text-haze lg:inline">v{__APP_VERSION__}</span>
            <button type="button" onClick={() => setSettingsOpen(true)} className="rounded-md p-2 text-mist hover:bg-deck hover:text-foam" aria-label="Settings">
              <Settings size={19} />
            </button>
          </div>
        </div>
      </header>

      <main>{route === "log" ? <LogPage /> : route === "awards" ? <AwardsPage /> : <RosterPage />}</main>
      <SettingsModal open={settingsOpen} onClose={() => setSettingsOpen(false)} />
    </div>
  );
}
