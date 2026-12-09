# Contributing

Pocketbook is a demo and portfolio project, and the code is **not open source** (see [LICENSE](LICENSE)). Bug reports and ideas are very welcome as issues. Pull requests are accepted by invitation only, so open an issue first and wait for a reply before writing code. By sending a pull request you agree that your change can be used in Pocketbook under its license.

## Project layout

| Path | What it is |
|---|---|
| `index.html` | The whole app: markup, styles and script in one file |
| `config.js` | Settings a deployer edits (API URL, owner name, currency, setup wizard) |
| `apps-script/Code.gs` | The Google Sheets backend (Apps Script web app) |
| `sw.js`, `manifest.webmanifest`, `icons/` | Offline cache and install-to-home-screen |
| `screenshots/`, `docs/` | Images used by the README |

## Run it locally

```bash
git clone https://github.com/NullIvy/pocketbook.git
cd pocketbook
python3 -m http.server 8080
```

Open http://localhost:8080. With `API_URL` empty in `config.js`, the app runs on sample data stored in your browser.

## If you were invited to send a pull request

1. **Branch from the latest `main`**, and rebase again if `main` moves.
2. **Keep it one file.** Styles and script stay inside `index.html`. No frameworks, no build tools, no new runtime dependencies.
3. **Check every screen** you touched on a laptop width (1440 px) and an iPhone width (393 px), in light and dark mode, with amounts hidden and shown.
4. **Bump the cache** in `sw.js` (`pocketbook-vN`) when `index.html` changes, or returning users keep the old version.
5. **Add a line to `CHANGELOG.md`** under a new version heading if your change ships to users.
6. **Never commit real data.** Use the sample data for screenshots. No real names, balances, account numbers, API keys or Sheet URLs.

## Style

- UI text is short, plain English. Indonesian terms stay where people expect them (PTKP, SPT, kurang bayar).
- Icons are inline SVG line icons from the `EI` set in `index.html`. Do not add emoji to the interface.
- Colours come from the CSS variables in `:root`, so light and dark mode both keep working.
- Money is always stored in the base currency, with the original amount kept alongside for foreign accounts.

## Reporting a bug

Open an issue with your device and browser, what you did, what you expected and what happened. A screenshot helps, but hide your amounts first (eye button or the **H** key).

## Code of conduct

Everyone taking part is covered by [CODE_OF_CONDUCT.md](CODE_OF_CONDUCT.md).
