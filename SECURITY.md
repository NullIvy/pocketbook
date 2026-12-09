# Security

Pocketbook handles personal money data, so this page explains plainly where that data goes and who can see it.

## Where your data lives

- **Google Sheets mode.** Entries are stored in a Google Sheet in **your** Google account. The app talks to it through an Apps Script web app that you deploy yourself. No other server is involved.
- **This device mode.** Entries are stored in your browser's local storage on that one device. Clearing site data deletes them, so download a backup from Settings.
- **Sample data mode.** The live demo uses generated example data only.

The app has no analytics, no tracking and no account system of its own.

## What the app connects to

| Connection | Why | When |
|---|---|---|
| Your Apps Script URL | Read and save your entries | Only in Google Sheets mode |
| `api.frankfurter.app` / `api.frankfurter.dev` | Exchange rates (ECB) | Only when you press *Update from the internet* |
| `cdnjs.cloudflare.com` | SheetJS and jsPDF for tax export | Only when you press *Export PDF* or *Export Excel* |
| Google Fonts | The Sora typeface | On page load |

## The API key

The Apps Script checks an `API_KEY` on every request. It is a light lock, not a password manager:

- Anyone who has **both** your web app URL and your key can read and change your sheet.
- Use a long random key (for example `openssl rand -hex 16`) and never post it in an issue, a screenshot or a public `config.js`.
- In production, paste the URL and key into **Settings → Connection** instead of `config.js`. They are then kept only in that browser.
- If a key leaks, change `API_KEY` in Apps Script and create a **new deployment**. The old URL stops working.

## Supported versions

Only the latest release receives fixes. Update by pulling the latest `main` or downloading the newest release.

## Reporting a vulnerability

Please **do not** open a public issue. Message the maintainer privately on [LinkedIn](https://www.linkedin.com/in/mrizqifirmansyah/) or through GitHub [@NullIvy](https://github.com/NullIvy) with the steps to reproduce. You will get a reply within 3 working days, and credit in the changelog once it is fixed, if you want it.
