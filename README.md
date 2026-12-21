# Genesis Tool

Voyage logs, commendations and a crew roster for the USS Genesis.

Live site: https://necrolux.github.io/GenesisTool/ (after the first deploy)

## Develop

```bash
npm install
npm run dev        # local dev server
npm test           # unit tests (Vitest)
npm run build      # type-check + production build into dist/
npm run lint
```

## Deploy

Pushing to `main` runs `.github/workflows/deploy.yml`: install → test → build → publish to GitHub Pages.
One-time setup: in the GitHub repo, **Settings → Pages → Source: GitHub Actions**.

The build uses a relative base path and hash routing (`#/log`, `#/awards`), so it works under any repo name.

## Where things live

```
src/
  config/          Data, not code: ships, ranks, roles/factions, fonts/parchments/frames, page geometry
  lib/             Small pure helpers (ordinals, number formatting, asset paths)
  shared/          Reused across features
    appearance.ts    Font/parchment/frame settings (persisted separately from log data)
    export.ts        PNG/ZIP/PDF export (waits for fonts + images before capturing)
    page/            PageShell (parchment, frame, watermark), ScaledPage, measured pagination
    ui/              Inputs, buttons, modal
  features/
    log/             Voyage log: types, store, pure logic, Discord formatter, editor/, preview/
    awards/          Commendation (award post) builder
    roster/          Saved sailors, reused across logs and commendations; import/export as JSON
  shared/art/      Inline SVG artwork: chart paper, compass border, ornaments, tea icon
public/
  img/             Header emblem, legacy parchments/frames, loot and faction icons
  ships/           Ship crests (page watermark)
art-source/        Full-size original artwork (not served)
```

### Common changes

- **Genesis crest:** generated from `art-source/genesis-logo-original.webp` into `public/ships/genesis.webp`, `public/img/genesis-emblem.webp` and the favicons.
- **Theme colours:** the `@theme` block in `src/index.css`.
- **Motto / Discord emoji / auxiliary ship:** edit `src/config/ships.ts`.
- **Add a rank or role:** `src/config/ranks.ts` / `src/config/roles.ts`.

### Stability notes

- All log data lives in one typed store (`features/log/store.ts`) saved under a single versioned
  localStorage key. Saved data is sanitised on load, so stale or corrupt saves can't crash the app.
- Pagination measures text with the exact same styles the page uses (`shared/page/usePagination.ts`)
  and re-measures once web fonts finish loading.
- Fonts are self-hosted via `@fontsource`, so exports don't depend on Google Fonts.
