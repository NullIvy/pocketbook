# Pocketbook

A bright, simple **personal finance app** for **MacBook or laptop, iPhone and iPad**, with your data in **your own Google Sheet**.

Track spending and income from every bank, debit card, credit card, e-wallet and paylater you actually use, shape your own categories and budgets, keep every bill, insurance premium, instalment, subscription and debt in one place, see your net worth, and get reminded before things are due.

**Live demo (sample data):** https://nullivy.github.io/pocketbook/

![Dashboard](screenshots/01-dashboard.png)

> The demo holds sample data for **January 2024 to December 2025** (including USD freelance income and a Singapore trip in SGD), viewed as of 28 Dec 2025. **2026 is left empty** so you can try adding your own entries. Nothing in the demo is real.

---

## Features

| Area | What it does |
|---|---|
| **Dashboard** | A rotating tip with emoji that sums up your month (saved more, spent less, went minus, goals hit, bills due), a **versus last month** (or last year) table with a verdict, **savings goals** this period against the one before, then left over, income, spending and saved, each with a monthly trend. Cashflow chart, spending by category, needs / wants / savings split, upcoming reminders, net worth, budgets to watch, plain-language insights, recent activity |
| **Hide amounts** | Tap the eye button (or press **H** on a keyboard) to mask every amount as •••, handy in public or when sharing your screen. Charts, percentages and statuses stay visible. The choice is remembered on that device |
| **Full year or one month** | Every screen follows the period picker: *Full year 2025*, *Mar 2024*, and so on |
| **Wallet** | Your real accounts and cards, added and edited in the app: **debit / bank, savings, credit card, e-wallet, cash, paylater**, with bank, network (Visa, Mastercard, JCB, GPN…), last 4 digits, colour and note. Live balance per account. Credit cards and paylater add **limit, used, available, statement day and due day**, the amount to pay this cycle and a **Pay bill** button |
| **Transfers** | Move money between accounts: top up an e-wallet, pay a card bill from your debit account. Transfers never count as income or spending |
| **Multi-currency** | Any account can hold its own currency (USD, SGD, EUR, JPY, MYR, AUD, GBP, SAR, KRW, THB, CNY, HKD). Foreign entries keep the original amount and the rate used, and reports convert to your base currency. A **money changer** transfer sends one currency and receives another, showing the effective rate. Rates live in Settings: type them in, or update them from the internet (ECB rates via Frankfurter) |
| **Tax summary** | Annual income tax estimate for an individual: pick the tax year, PTKP status and which income counts, enter PPh 21 already cut by your employer, pension/JHT and zakat. Shows net income, PKP, tax per Article 17 bracket and whether you likely **pay more or overpaid**, plus your assets and debts ready for the SPT |
| **Activity** | Every entry with date, category, account, **status** (Cleared, Pending, Planned) and **note**. Search and filter by type, status, category and account |
| **Pop-up input** | One tap on **+** for money in or out. Every list item opens in the same kind of pop-up to edit or delete, with undo |
| **Plan: your categories** | Add, rename, recolour, regroup (Needs, Wants, Savings, Income), reorder and delete categories. Each has a **monthly budget** and a **note**. Renaming updates every past entry. Accounts (banks, e-wallets, cash, paylater) are edited here too |
| **Commitments** | Five tabs with their own fields and statuses: **Bills**, **Insurance** (insurer, type, coverage, premium), **Instalments** (lender, tenor, months paid, amount left), **Subscriptions** (Active, Paused, Cancelled), **Debts** (I owe, Owed to me, paid back so far). *Mark paid* logs the payment and moves the next due date |
| **Net worth** | Assets by type and liquidity (cash, emergency fund, gold, funds, stocks, property, vehicles, gadgets), minus open instalments and debts |
| **Reminders** | Your own reminders (once, weekly, monthly, yearly) plus everything above that has a due date, grouped into Overdue, This week, Later. Mark paid or done, open in **Google Calendar**, banner and badge in the app, browser notifications, and an optional **morning email** from Google Sheets |
| **Notes** | Pinned and tagged notes, plus a card that gathers all your category notes |

| | |
|---|---|
| ![Activity](screenshots/02-activity.png) | ![Plan](screenshots/03-plan-categories.png) |
| ![Commitments](screenshots/04-commitments.png) | ![Net worth](screenshots/05-net-worth.png) |
| ![Reminders](screenshots/06-reminders.png) | ![Notes](screenshots/07-notes.png) |
| ![Add entry](screenshots/08-add-entry.png) | ![Commitment detail](screenshots/09-commitment-detail.png) |
| ![Versus last month and goals](screenshots/15-compare-and-goals.png) | ![Wallet](screenshots/16-wallet.png) |
| ![Pay a card bill](screenshots/17-pay-card-bill.png) | ![Tax summary](screenshots/18-tax-summary.png) |
| ![Money changer](screenshots/20-money-changer.png) | ![Exchange rates](screenshots/21-exchange-rates.png) |
| ![Amounts hidden](screenshots/22-hide-amounts.png) | |

### iPhone and iPad

An icon rail on laptop and iPad. On iPhone: a bottom tab bar with a big **+**, a **More** menu for the other sections, and pop-ups that slide up from the bottom. Add it to your home screen and it opens full screen like an app.

| Dashboard | Wallet | Reminders | New entry | More | iPad |
|---|---|---|---|---|---|
| ![iPhone](screenshots/10-iphone-dashboard.png) | ![iPhone wallet](screenshots/19-iphone-wallet.png) | ![iPhone reminders](screenshots/11-iphone-reminders.png) | ![iPhone add](screenshots/12-iphone-add-entry.png) | ![iPhone more](screenshots/13-iphone-more.png) | ![iPad](screenshots/14-ipad-dashboard.png) |

---

## How it works

```
iPhone · iPad · laptop  ──►  GitHub Pages  (index.html + config.js)
                                   │  POST with your API key
                                   ▼
                     Google Apps Script web app  (apps-script/Code.gs)
                                   │                      └─► daily reminder email (optional)
                                   ▼
   Google Sheet tabs: Transactions · Categories · Accounts · Items · Reminders · Notes · Settings
```

With `API_URL` empty, the app runs on sample data saved in the visitor's browser. That is what the live demo does.

---

## Deploy your own (about 10 minutes)

### 1. Google Sheet and Apps Script

1. Create a new Google Sheet.
2. **Extensions → Apps Script**. Replace `Code.gs` with [`apps-script/Code.gs`](apps-script/Code.gs).
3. At the top, set **`API_KEY`** to a long random string. Keep `EMAIL_REMINDERS: true` for a morning email, or set it to `false`.
4. Choose **setup** and press **Run**. Allow access. Seven tabs appear with headers, and the daily email trigger is created.
5. **Deploy → New deployment → Web app**. Execute as **Me**, who has access **Anyone**. Copy the URL ending in `/exec`.

The first time the app connects to an empty sheet, it fills in the starter categories and accounts for you.

### 2. Website

Edit [`config.js`](config.js):

```js
window.APP_CONFIG = {
  API_URL: 'https://script.google.com/macros/s/XXXX/exec', // step 5
  API_KEY: 'the-same-long-random-string',                  // step 3
  OWNER_NAME: 'Your name',
  CURRENCY: 'IDR',
  LOCALE: 'en-US'          // or 'id-ID' for 1.250.000
};
```

Push to GitHub and turn on **Settings → Pages** (branch **main**, folder **/ (root)**).

### 3. iPhone or iPad

Open your Pages link in **Safari → Share → Add to Home Screen**.

### Parameters

| File | Setting | What it does |
|---|---|---|
| `apps-script/Code.gs` | `API_KEY` | Secret the app must send. Required |
| | `SPREADSHEET_ID` | Leave empty when the script lives inside the sheet |
| | `TIMEZONE` | For dates and the email time. Default `Asia/Jakarta` |
| | `EMAIL_REMINDERS`, `EMAIL_TO`, `EMAIL_HOUR`, `REMIND_DAYS_AHEAD` | Morning email on or off, recipient, hour, and how far ahead to look |
| `config.js` | `API_URL`, `API_KEY` | Connect the website to your sheet. Empty URL = demo mode |
| | `OWNER_NAME`, `CURRENCY`, `LOCALE` | Greeting, **base currency** and number format |
| | `CATEGORIES`, `ACCOUNTS` | Optional starter lists for a brand-new sheet. Accounts can include type, bank, network, limit and billing days |

### Customising categories

Most people never touch code for this: open **Plan** in the app and add, rename, recolour, regroup, reorder or delete categories, and write a note for each. In Google Sheets mode the changes are saved to the **Categories** tab, which you can also edit directly in the sheet.

---

### Customising accounts and cards

Open **Wallet → Add account or card**. Pick the type, then fill in what applies: bank, network, last 4 digits, colour, starting balance, and for credit cards and paylater the limit, statement day and due day. Renaming an account updates every past entry. Accounts with history can be hidden instead of deleted.

### Foreign currency, honestly

Each entry stores the rate you used, so past totals never move when rates change. Balances held in another currency are shown at today's rate in totals and net worth. Online rates come from the European Central Bank through Frankfurter and do not cover every currency (SAR, for example), so keep those up to date by hand. Type foreign amounts with a dot for decimals, like `12.99`.

## Tax summary, honestly

The estimate uses PTKP (PMK 101/2016) and the Article 17 rates from UU HPP (5%, 15%, 25%, 30%, 35%), both unchanged for 2026, with a 5% job-cost deduction capped at 6M a year. It treats every income you tick like employment income. Freelance income, final-tax income, joint filing for married couples and mid-year job changes need different handling, so use it to prepare, then confirm with DJP tools or a tax consultant.

## Reminders, honestly

| Channel | When it reaches you |
|---|---|
| Banner and badge | Whenever the app is open |
| Browser notification | When you open the app. On iPhone and iPad the app must be added to the home screen first |
| Morning email | Every day at `EMAIL_HOUR`, from your own Gmail, even when the app is closed (Google Sheets mode). Includes card due dates |
| Google Calendar | Use the *Calendar* button on any reminder to add it to your calendar, which then alerts you as usual |

The app does not run a push server, so it cannot wake your phone by itself. Email and Calendar cover that.

## Privacy and security

- Your data lives only in your Google Sheet. The website stores nothing on a server.
- `config.js` is public on GitHub Pages, so the API key is a light lock, not a password. Anyone who reads it could write to your sheet. For real money data, keep your own copy in a **private** repo, or open the app straight from the Apps Script URL. Use a long random key and change it if it leaks.

## Tech

Plain HTML, CSS and JavaScript in one `index.html`, no build step. Charts are inline SVG. A small service worker keeps the app shell available offline. The backend is one Apps Script file using `SpreadsheetApp`, `LockService` (two devices can save at the same time), `MailApp` and a time trigger.

## Run locally

```bash
git clone https://github.com/NullIvy/pocketbook.git
cd pocketbook
python3 -m http.server 8080   # then open http://localhost:8080
```

## Credits

Layout ideas inspired by CRM and analytics concepts shared on Behance, structure ideas from common budgeting spreadsheets (needs, wants, savings), and a colour palette inspired by bright poster illustration. Brand, copy, data and code are original to this project. Typeface: [Sora](https://fonts.google.com/specimen/Sora).
