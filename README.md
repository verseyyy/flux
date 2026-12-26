# Flux

A personal finance app for the phone: accounts, expenses, budget, stocks, crypto and a monthly snapshot of net worth.
Live at https://verseyyy.github.io/flux/

This repository is public. It holds only the app. Personal data stays on the device and in a private Google Sheet, so never add real data, the sheet link or the secret here.

## What is where

| Place | What it holds |
| --- | --- |
| `index.html` | The page itself, only the frame |
| `css/flux.css` | Colors, spacing, animations |
| `js/core.js` | Version, saved data, and the calculations |
| `js/logos.js` | Brand logos for shops, subscriptions and stocks |
| `js/orbi.js` | Orbi: the drawing, his moods, what he says and the questions he answers |
| `js/ui.js` | Icons, category colors, charts and small building blocks |
| `js/pages.js` | Every page: Home, Budget, Bills, Accounts, Activity, Investments, Trends, Wishlist, Snapshot, Settings |
| `js/app.js` | Moving between pages and what each button does |
| `js/popups.js` | Orbi's messages, backup and restore |
| `js/sync.js` | Google Sheet connection, automatic updates and prices |
| `js/import.js` | Reading CSV and Excel files |
| `js/forms.js` | The add and edit popups |
| `js/start.js` | What runs when the app opens |
| `sw.js`, `manifest.webmanifest`, `icon-*.png` | Home-screen app and offline use |
| `tests/` | Automatic checks with made-up data, and the script that draws the icons |

GitHub Pages serves the top level of `main`, so `index.html`, `sw.js`, the manifest and the icons must stay there.

## Making a new version

1. Work on a branch, not on `main`. Whatever is on `main` is live.
2. Raise the version in `js/core.js`, `sw.js` and the `?v=` links in `index.html`, and add a line to `CHANGELOG.md`.
3. Run `npm i --no-save playwright && node tests/check.mjs`. Add a folder name at the end to also get screenshots.
4. Merge to `main`. The site updates in a minute or two.
