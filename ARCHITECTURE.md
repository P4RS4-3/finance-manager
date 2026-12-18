**English** · [فارسی](ARCHITECTURE.fa.md)

# Architecture

Plain JavaScript with ES modules; no framework. **esbuild** is used only to bundle at build time. Current version: see `version.json`.

## Layers (`src/js`)

```
core/    pure logic, no DOM (unit-testable in Node): ledger, stats, review, insights, forecast, suggest,
         loans, backup, sanitize (input cleaning), html (esc, cssColor, safeId), pin, prefs, months, jalali,
         words, calc, sms, exporters, zip, fonts, format, reminders, logbuf (ring log), logstore (persistent log), changelog
data/    store.js (state, IndexedDB, migrations, auto-backups, daily restore point, live-test helpers), db, defaults, demo
ui/
  system/      infrastructure: effects, perfwatch, viewport, backnav, lazy (dynamic import), lockstate (inert lock)
  components/  shared pieces: modal, fields, forms, charts, icons, digits, shell, skeleton, txlist, ctxmenu
  screens/     home, history, buckets, review, search, help, lock, onboarding, settings/{index, common, sections/*}
  features/    deposit, manage, reminders, loans, sharecard, exports, undo, nudge, install, updater, smsimport,
               scrolltest, diagnostics (+ -deep, -logic, -live, -security)
main.js  bootstrap, tab routing, shortcuts
```

**Dependency rule:** `core` depends on nothing; `data` only on `core`; `ui/components` and `ui/system` on `core`/`data`; `screens` and `features` on everything below. Rarely used screens (review, help, full check, share card, loans, SMS import, scroll test) load through `ui/system/lazy.js` with `import()` and are not part of the initial bundle.

Settings (`screens/settings/`): `index.js` handles navigation and reset; each section is one file in `sections/` exporting `view()` and `bind()`.

## What changed in 1.1.12

- **History** (`screens/history.js`): a `.hist-wrap` grid with a view switch, a sticky filter column (desktop) and the results. The list is rendered by `txDayGroups()` in `components/txlist.js`: one `.day-grp` per day with a sticky header (weekday, relative label, daily income/expense) and a light `.day-card` — deliberately **not** `.glass`, because `.glass` has `overflow:hidden` and a blur that break `position:sticky`. On desktop, `.tx` rows become a grid (icon · title · bucket and tags · amount) by flattening `.tx-main` with `display:contents`.
- **Calendar view** lives in the same file (`drawCal`): month grid with weekly totals, stats, a legend and a day panel; arrow-key navigation.
- **Share card** (`features/sharecard.js`): `drawCard(canvas, options)` draws four kinds (`month`, `buckets`, `spend`, `year`) with 12 templates on a Canvas. Blocks are laid out top-down and skipped when they do not fit.
- **Scroll test** (`features/scrolltest.js`): auto-scrolls every main screen and the long settings sections (`scroll-screens.js` lists them) for 6 s each at three speeds and reports frame times per screen, with no sheet open (so blur does not distort the result).
- **Deep check** yields to the event loop between heavy stress measurements, so the progress bar and Cancel keep responding.

## CSS (`src/css`)

`order.json` defines the cascade order: tokens → base → glass → layout → `components/01…14`. The `components/` files are consecutive slices; **do not reorder**, or rule precedence changes. Each release's fixes go in that release's `NN-patch-…` file. `node scripts/anim-audit.mjs` lists expensive animations (anything besides transform/opacity).

## Build & release

- `scripts/build-site.mjs` → `docs/`: bundles with code splitting (`assets/app.[hash].js`, `chunk.[hash].js`, `app.[hash].css`), generates `sw.js` with an atomic precache (`fm-<version>.<hash>`) and a `version.json` with a file manifest (size + SHA-256) that the deep check uses to detect partial uploads. It also injects the CSP.
- `scripts/build-preview.mjs` → `dist/preview.html`: a single file for browser tests (`window.__fm` exposes `getState, goto, tab, store, sec, pin, lock`).
- Version source of truth is `version.json`; `scripts/version.mjs` syncs `changelog.js`, `backup.js`, `package.json` and regenerates `CHANGELOG.md`.

## Security rules for new code

- Every user-derived value placed into HTML (names, titles, notes, hashtags, colors, ids, SMS or shared text) must go through `esc()`, `cssColor()` or `safeId()` from `core/html.js` — in attributes too. The deep check's security group fails otherwise.
- Every external input (backup, settings, URL, shared text) must pass `sanitize.js` or an allow-list; URL parameters never go straight into the page.
- The CSP forbids inline scripts/handlers, `eval` and external origins. No `onclick=` in templates; use `addEventListener`.
- Behind the PIN lock use `lockState`: sheets, shortcuts and the context menu must check `lockState.on`.
- Logs and reports must not contain amounts or titles.

## Full self-check

*Quick* (~10 s): environment/PWA, data, logic, performance, appearance audit. *Deep* (up to 10 min): lightweight deep tests → **live test** (full snapshot of data and settings, automatic backup, tests, byte-exact restore; an interrupted run is restored on next launch) → heavy 20,000-transaction tests (always last, skipped if time runs out). Add a test as a `[name, fn]` pair returning `{s:'pass'|'warn'|'fail', d, m?}` in `diagnostics-deep/logic/live/security.js`. Pitfalls: in tests only close sheets down to the initial `sheetDepth()`; do not call `console.error` on purpose.

## Decisions backed by measurements

- Saving 5,000 transactions to IndexedDB takes ~18 ms, so chunked/incremental saving is unnecessary until the deep check reports >150 ms.
- Home aggregation with 5,000 transactions takes ~30 ms; a Web Worker would cost more in data transfer than it saves.
- History renders 60 rows at a time with continuous loading, keeping the DOM bounded.
