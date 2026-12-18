<div align="center">

**English** · [فارسی](README.fa.md)

<img src="screenshots/hero.webp" alt="Finance Manager on desktop and phone" width="880">

# Finance Manager (مدیریت مالی)

**Split every income across your goals by percentage. Offline, private, installable.**

[**Open the app →**](https://p4rs4-3.github.io/finance-manager/) &nbsp;·&nbsp; [Report an issue](https://github.com/P4RS4-3/finance-manager/issues) &nbsp;·&nbsp; [Architecture](ARCHITECTURE.md) &nbsp;·&nbsp; [Changelog](CHANGELOG.md)

![version](https://img.shields.io/badge/version-1.1.13-6c8cff) ![PWA](https://img.shields.io/badge/PWA-offline-35d49a) ![dependencies](https://img.shields.io/badge/runtime%20dependencies-0-9a6cff) ![language](https://img.shields.io/badge/UI-Persian%20(RTL)-ffd166)

</div>

---

## What it is

Finance Manager is a personal money-allocation app. Every time money arrives you enter the amount, and the app splits it between your **buckets** (essentials, fun, learning, savings, and a locked long-term fund) using the **percentages you chose**. You then record spending against those buckets and always see what is left and where.

It is a **Progressive Web App**: installable on Android, iOS and Windows, works fully **offline**, and keeps all data **on your own device**. There is no server, no account and no tracking.

> The interface is in **Persian (right-to-left)** with Jalali dates by default (Gregorian and Persian/English digits are options). This README documents the project in English; the app itself is Persian.

## Screenshots

| Home | Deposit & split | History |
|:--:|:--:|:--:|
| <img src="screenshots/m-home.webp" width="230" alt="Home"> | <img src="screenshots/m-deposit.webp" width="230" alt="New deposit with live split preview"> | <img src="screenshots/m-history.webp" width="230" alt="History grouped by day"> |
| Totals, buckets, charts, tips | Live preview of how the money is split | Day groups, daily totals, summary |

| Spending calendar | Share card | Buckets |
|:--:|:--:|:--:|
| <img src="screenshots/m-calendar.webp" width="230" alt="Spending calendar"> | <img src="screenshots/m-share.webp" width="230" alt="Share card"> | <img src="screenshots/m-buckets.webp" width="230" alt="Buckets"> |
| Heat-colored days, week totals | 4 card types, 12 templates | Progress, goals, forecast |

### Desktop

<img src="screenshots/d-home.webp" alt="Desktop home" width="880">

<img src="screenshots/d-history.webp" alt="Desktop history: table-like rows with a filter column" width="880">

<img src="screenshots/d-calendar.webp" alt="Desktop spending calendar with day panel" width="880">

<details>
<summary><b>More screenshots</b> (month review, themes, settings)</summary>

<img src="screenshots/d-review.webp" alt="Month review" width="880">

<img src="screenshots/d-share.webp" alt="Share card editor" width="880">

<img src="screenshots/d-look.webp" alt="Appearance settings with 24 themes" width="880">

<img src="screenshots/m-home-light.webp" alt="Light theme" width="230"> <img src="screenshots/m-review.webp" alt="Month review on phone" width="230"> <img src="screenshots/m-look.webp" alt="Themes on phone" width="230">

</details>

## Features

**Money**
- Percentage split of every deposit; the percentages are **snapshotted per deposit**, so changing a model never rewrites history
- Ready "Balanced" model plus your own models (with a live preview of the effect)
- Spending per bucket with warnings and a two-step confirmation when you overspend; unspent essentials/fun money carries over to next month
- Transfers between buckets; a **locked long-term bucket** that can only be tapped through a deliberately slow **loan** (interest, 24 h wait, installments, late fees, early payoff)
- Integer money math and the largest-remainder method, so splits always add up to the exact amount
- Toman or Rial, Jalali or Gregorian calendar, Persian or English digits

**Insight**
- Month and year review, spending heat-map, comparison with the previous month, end-of-month forecast, automatic tips
- **History** grouped by day with daily totals, a result summary, saved filters, multi-select, swipe actions, and a table-like desktop layout
- **Spending calendar** with heat-colored days, weekly totals, month stats and a day panel
- Hashtag analytics (sum, count, average, share)

**Sharing & data**
- **Share card**: month summary, buckets, month spending (with a colored calendar) and year review as an image — story / post / square, 12 templates, custom title, amounts hidden by default
- Export to CSV, Excel, Word, PDF/print and an installments calendar (ICS)
- Backup and restore with validation, automatic backups, a daily restore point, a 30-day trash and a 5-second undo
- Bank-SMS import (paste, review, confirm), voice entry, calculator inside amount fields

**Look & feel**
- Frosted-glass design, **24 themes** (dark, light, time-based), per-bucket colors and icons, several Persian fonts
- Performance modes (auto / full / balanced / light), skeleton loading, iOS-style motion

**Safety**
- Optional 4-digit PIN lock with growing delay after wrong attempts
- Strict Content-Security-Policy, escaped output everywhere, sanitized imports (details below)
- A built-in **full self-check** (quick and deep) with penetration-style security tests, plus a **scroll test** that scrolls every main screen and reports frame times per screen

## Install

1. Open **https://p4rs4-3.github.io/finance-manager/**
2. **Android / Windows (Chrome, Edge):** use the install icon in the address bar, or the menu → *Install app*.
3. **iPhone / iPad (Safari):** Share → *Add to Home Screen*.

After the first load the app works offline. Updates arrive as an in-app banner ("new version") and install in one tap.

## Privacy & security

- **Everything stays on your device** (IndexedDB). Nothing is sent anywhere; the app has no analytics.
- Backups are plain files that *you* store. Back up regularly (a weekly reminder is built in).
- Security work in 1.1.11: stored-XSS fixed, imports sanitized and size-limited, CSP without inline scripts, inert app behind the PIN screen, and a browser penetration test (`scripts/security-test.mjs`).
- Honest limits: the 4-digit PIN is a screen lock, **not encryption**; a determined attacker with the device can guess it offline. Do not treat this app as a bank-grade vault. Connecting it to a bank would need a server-side design and an independent security review.

## Tech stack

Plain **JavaScript (ES modules)**, no framework. **esbuild** is used only to bundle. HTML/CSS/JS are served as a static site from GitHub Pages; a service worker precaches the app atomically. Charts and the share card are drawn with SVG/Canvas, fonts are bundled (Vazirmatn). There are **zero runtime dependencies**.

## Repository layout

| Path | What it is |
|---|---|
| `src/` | The source (edit only here): `index.html`, `js/`, `css/`, `fonts/`, `icons/` … |
| `docs/` | **Built output** served by GitHub Pages — generated, do not edit |
| `scripts/` | Build, version sync, browser tests, audits and visual-diff tools |
| `tests/` | Unit tests (`*.test.mjs`) for the pure logic in `src/js/core` |
| `version.json` | Single source of truth for the version and release notes |
| `screenshots/` | Images used by this README (`node scripts/readme-shots.mjs`) |
| `ARCHITECTURE.md` | Code map and technical decisions |

## Develop

```bash
npm install                 # esbuild only
npm run check               # version sync + animation audit + unit tests
npm run build               # build docs/ (CSP, hashed assets, service worker)
npm run preview             # single-file dist/preview.html for browser tests
node scripts/version.mjs    # sync the version after editing version.json
node scripts/test-all.mjs   # everything: unit, browser flows, a11y, security, regressions
```

Browser tests use Playwright (`npm i playwright`). Visual regressions: `scripts/visual-shots.mjs` + `scripts/visual-diff.py` compare before/after screenshots pixel by pixel.

## Releasing

1. Edit `version.json` (version, date, short banner notes, user-facing changelog) → `node scripts/version.mjs`
2. `npm run build` and run the tests
3. In the GitHub repo, replace the `docs/` folder with the new one and commit (Pages: branch `main`, folder `/docs`)
4. Wait 1–3 minutes; the app shows the *new version* banner

An optional GitHub Action (`.github/workflows/build.yml`) can build automatically; it has not yet been exercised on GitHub, so the manual route above is the supported one.

## Roadmap

- **1.2.0** monthly budgets per bucket, dated savings goals, recurring transactions with a *confirmation card* (never silent), low-balance alerts
- **Later** one-hand mode, fingerprint unlock (WebAuthn), QR transfer between devices, English UI, TWA/APK, yearly review, font compression
- Stronger lock (6-digit PIN or password) and optional backup encryption

## Known limitations

- Tested on Android (Chrome) and Windows (Chrome/Edge); iOS is supported by design but not tested on a device.
- Scrolling very long histories on low-end phones can drop frames in "full" effects mode — use *Balanced* or *Light*, and run the built-in scroll test.
- No sync between devices: move data by backup file.

## Credits

Built by **P4RS4**. Font: [Vazirmatn](https://github.com/rastikerdar/vazirmatn) (SIL OFL). This is a personal project; no license file is included — the source is published for transparency and reference.

<div align="center"><sub>Not financial advice. The app is a tool for recording and splitting income; decisions remain yours.</sub></div>
