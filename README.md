<div align="center">

# Pocketbook

**A bright personal finance app for laptop, iPhone and iPad. Your data stays in your own Google Sheet.**

[![Live demo](https://img.shields.io/badge/Live_demo-open-3e6fe6?style=for-the-badge)](https://nullivy.github.io/pocketbook/)
[![Release](https://img.shields.io/github/v/release/NullIvy/pocketbook?style=for-the-badge&color=3da66a)](https://github.com/NullIvy/pocketbook/releases)
![Backend](https://img.shields.io/badge/Backend-Google_Sheets-eb6e37?style=for-the-badge)
![PWA](https://img.shields.io/badge/PWA-iPhone_·_iPad-cf8bd8?style=for-the-badge)

![Pocketbook on a laptop and an iPhone](docs/hero.png)

[Features](#features) · [Screens](#screens) · [Deploy your own](#deploy-your-own) · [Configuration](#configuration) · [How it works](#how-it-works) · [Changelog](CHANGELOG.md)

</div>

> The live demo runs on sample data for **Jan 2024 to Dec 2025** and leaves **2026 empty** so you can add your own entries. Nothing in it is real.

---

## Features

| | |
|---|---|
| 📊 **Dashboard** | Left over, income, spending and saved with 12-month trends, a month-over-month (or year-over-year) comparison, savings goals, cashflow chart, spending by category, rotating tips with emoji |
| 💳 **Wallet** | Your real banks, debit and credit cards, e-wallets, cash and paylater. Live balances, credit limit, used and available, statement and due dates, **Pay bill** |
| 🌏 **Multi-currency** | Accounts in USD, SGD, EUR, JPY and more. A **money changer** transfer shows the effective rate. Reports convert to your base currency |
| 🧾 **Activity** | Every entry with category, account, status (Cleared, Pending, Planned) and a note. Search and filters, pop-up input, edit and undo |
| 🗂️ **Plan** | Your own categories: rename, recolour, group as needs, wants or savings, monthly budget and a note for each |
| 📅 **Commitments** | Bills, insurance, instalments, subscriptions and debts, each with its own fields and statuses. *Mark paid* logs it and moves the due date |
| 🏦 **Net worth** | Assets by type and liquidity, minus card balances, instalments and debts |
| 🔔 **Reminders** | Your reminders plus everything with a due date. In-app banner, browser notification, Google Calendar link, optional morning email |
| 🧮 **Tax summary** | Annual PPh estimate (PTKP, Article 17 brackets), kurang or lebih bayar, plus assets and debts for the SPT |
| 🙈 **Hide amounts** | One tap (or **H**) masks every number when you are in public or sharing your screen |
| 📱 **Works everywhere** | Icon rail on laptop and iPad, tab bar with a big **+** on iPhone, installable from Safari |

## Screens

<table>
<tr>
<td width="50%"><img src="screenshots/dashboard.png" alt="Dashboard"><br><sub><b>Dashboard</b> · comparison, goals, tips</sub></td>
<td width="50%"><img src="screenshots/wallet.png" alt="Wallet"><br><sub><b>Wallet</b> · cards, limits, billing dates</sub></td>
</tr>
<tr>
<td><img src="screenshots/money-changer.png" alt="Money changer"><br><sub><b>Money changer</b> · IDR to SGD with the effective rate</sub></td>
<td><img src="screenshots/tax.png" alt="Tax summary"><br><sub><b>Tax summary</b> · PPh estimate and SPT list</sub></td>
</tr>
</table>

<table>
<tr>
<td><img src="screenshots/iphone-dashboard.png" alt="iPhone dashboard"></td>
<td><img src="screenshots/iphone-wallet.png" alt="iPhone wallet"></td>
<td><img src="screenshots/iphone-add.png" alt="iPhone new entry"></td>
<td><img src="screenshots/iphone-more.png" alt="iPhone menu"></td>
</tr>
<tr><td align="center"><sub>Dashboard</sub></td><td align="center"><sub>Wallet</sub></td><td align="center"><sub>New entry</sub></td><td align="center"><sub>More</sub></td></tr>
</table>

<details>
<summary><b>More screens</b> (activity, plan, commitments, net worth, reminders, notes, rates, hidden amounts, iPad)</summary>
<br>

| | |
|---|---|
| ![Activity](screenshots/activity.png) | ![Plan](screenshots/plan.png) |
| ![Commitments](screenshots/commitments.png) | ![Net worth](screenshots/net-worth.png) |
| ![Reminders](screenshots/reminders.png) | ![Notes](screenshots/notes.png) |
| ![Pay a card bill](screenshots/pay-card-bill.png) | ![Add entry](screenshots/add-entry.png) |
| ![Exchange rates](screenshots/exchange-rates.png) | ![Amounts hidden](screenshots/hide-amounts.png) |

<img src="screenshots/ipad-dashboard.png" alt="iPad" width="420">

</details>

---

## Deploy your own

About ten minutes, no build step.

**1. Google Sheet and Apps Script**

1. Create a Google Sheet, open **Extensions → Apps Script**, replace `Code.gs` with [`apps-script/Code.gs`](apps-script/Code.gs).
2. Set **`API_KEY`** to a long random string. Keep `EMAIL_REMINDERS: true` for a morning email.
3. Run **setup** once and allow access. Seven tabs and a daily trigger are created.
4. **Deploy → New deployment → Web app**, execute as **Me**, access **Anyone**. Copy the `/exec` URL.

**2. Website**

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

Push to GitHub and turn on **Settings → Pages** (branch `main`, folder `/`). On an empty sheet the app adds starter categories and accounts on first load.

**3. iPhone or iPad:** open the Pages link in **Safari → Share → Add to Home Screen**.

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

Categories, accounts, cards, budgets and exchange rates are all edited **inside the app**.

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

Plain HTML, CSS and JavaScript in one file, inline SVG charts, a small service worker for offline use, and one Apps Script file using `SpreadsheetApp`, `LockService` and `MailApp`.

<details>
<summary><b>Good to know</b></summary>
<br>

- **Privacy.** Data lives only in your Google Sheet. `config.js` is public on GitHub Pages, so the key is a light lock. For real money, keep your copy in a private repo or open the app from the Apps Script URL.
- **Hide amounts** is a visual privacy screen, not a lock.
- **Reminders** cannot wake a phone on their own. Use the morning email or the Calendar button for that.
- **Currencies.** Each entry keeps the rate it was recorded with. Online rates come from the ECB via Frankfurter and miss some currencies such as SAR, so set those by hand. Use a dot for decimals (`12.99`).
- **Tax summary** treats ticked income like employment income with the 5% job-cost deduction. Freelance, final-tax income and joint filing need different handling. Confirm with DJP tools or a tax consultant before filing.

</details>

## Run locally

```bash
git clone https://github.com/NullIvy/pocketbook.git && cd pocketbook
python3 -m http.server 8080   # open http://localhost:8080
```

## Credits

Layout ideas from CRM and analytics concepts on Behance, structure ideas from common budgeting spreadsheets, colours inspired by bright poster illustration. Brand, copy, data and code are original. Typeface: [Sora](https://fonts.google.com/specimen/Sora).

© 2026 NullIvy. Personal and portfolio project. Please ask before using it commercially.
