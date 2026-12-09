# Deploy your own Pocketbook

> **Note:** this guide documents how Pocketbook is deployed. The code is all rights reserved (see [LICENSE](LICENSE)). To get your own copy set up, [message the author](https://www.linkedin.com/in/mrizqifirmansyah/).

About ten minutes, no build step. Rather have it done for you? [Message me on LinkedIn](https://www.linkedin.com/in/mrizqifirmansyah/).

## 1. Google Sheet and Apps Script

1. Create a Google Sheet, open **Extensions → Apps Script**, replace `Code.gs` with [`apps-script/Code.gs`](apps-script/Code.gs).
2. Set **`API_KEY`** to a long random string. Keep `EMAIL_REMINDERS: true` for a morning email.
3. Run **setup** once and allow access. Seven tabs and a daily trigger are created.
4. **Deploy → New deployment → Web app**, execute as **Me**, access **Anyone**. Copy the `/exec` URL.

## 2. Website

```js
// config.js
window.APP_CONFIG = {
  API_URL: 'https://script.google.com/macros/s/XXXX/exec',
  API_KEY: 'the-same-long-random-string',
  OWNER_NAME: 'Your name',
  CURRENCY: 'IDR',
  LOCALE: 'en-US'
};
```

Push to GitHub and turn on **Settings → Pages** (branch `main`, folder `/`). On an empty sheet the app adds starter categories and accounts on first load. Categories, accounts, cards, budgets and exchange rates are all edited inside the app.

## 3. iPhone or iPad

Open your Pages link in **Safari → Share → Add to Home Screen**.

## Configuration

| File | Setting | Purpose |
|---|---|---|
| `apps-script/Code.gs` | `API_KEY` | Secret the app must send |
| | `SPREADSHEET_ID` | Empty when the script lives inside the sheet |
| | `TIMEZONE` | Dates and email time, default `Asia/Jakarta` |
| | `EMAIL_REMINDERS`, `EMAIL_TO`, `EMAIL_HOUR`, `REMIND_DAYS_AHEAD` | Morning digest |
| `config.js` | `API_URL`, `API_KEY` | Connect to your sheet. Empty URL = demo mode |
| | `OWNER_NAME`, `CURRENCY`, `LOCALE` | Greeting, base currency, number format |
| | `CATEGORIES`, `ACCOUNTS` | Optional starter lists for a new sheet |

## How it works

```
iPhone · iPad · laptop ──► GitHub Pages (index.html + config.js)
                                │  POST + API key
                                ▼
                  Google Apps Script web app (Code.gs) ──► morning email
                                │
                                ▼
 Google Sheet: Transactions · Categories · Accounts · Items · Reminders · Notes · Settings
```

## Good to know

- **Privacy.** Data lives only in your Google Sheet. `config.js` is public on GitHub Pages, so the key is a light lock. For real money, keep your copy in a private repo or open the app from the Apps Script URL.
- **Hide amounts** is a visual privacy screen, not a lock.
- **Reminders** cannot wake a phone on their own. Use the morning email or the Calendar button.
- **Currencies.** Each entry keeps the rate it was recorded with. Online rates come from the ECB via Frankfurter and miss some currencies such as SAR. Use a dot for decimals (`12.99`).
- **Tax summary** treats ticked income like employment income with the 5% job-cost deduction. Freelance, final-tax income and joint filing need different handling. Confirm with DJP tools or a tax consultant before filing.

## Run locally

```bash
git clone https://github.com/NullIvy/pocketbook.git && cd pocketbook
python3 -m http.server 8080   # open http://localhost:8080
```
