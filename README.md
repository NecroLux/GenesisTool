# Genesis Tool

Voyage log generator (and, soon, award generator) for the USS Genesis.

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
    awards/          Award generator (placeholder)
public/
  img/             Parchments, frames, loot and faction icons, USN logo
  ships/           Ship crests
```

### Common changes

- **Genesis crest:** replace `public/ships/genesis.png` (currently a placeholder copy of the Gullinbursti crest).
- **Motto / Discord emoji / auxiliary ship:** edit `src/config/ships.ts`.
- **Add a rank or role:** `src/config/ranks.ts` / `src/config/roles.ts`.

### Stability notes

- All log data lives in one typed store (`features/log/store.ts`) saved under a single versioned
  localStorage key. Saved data is sanitised on load, so stale or corrupt saves can't crash the app.
- Pagination measures text with the exact same styles the page uses (`shared/page/usePagination.ts`)
  and re-measures once web fonts finish loading.
- Fonts are self-hosted via `@fontsource`, so exports don't depend on Google Fonts.
