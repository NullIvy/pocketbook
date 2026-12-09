/**
 * Pocketbook · Google Sheets backend (Apps Script)
 *
 * 1. Create a Google Sheet, open Extensions → Apps Script, replace Code.gs with this file.
 * 2. Change API_KEY below to a long random string. Set EMAIL_REMINDERS if you want a morning email.
 * 3. Run `setup` once (Run ▶) and allow access. It creates the tabs, headers and the daily email trigger.
 * 4. Deploy → New deployment → Web app · Execute as: Me · Who has access: Anyone.
 * 5. Copy the /exec URL into config.js (API_URL) with the same API_KEY.
 */

const CONFIG = {
  API_KEY: 'change-me-to-a-long-random-string',
  SPREADSHEET_ID: '',            // empty = the sheet this script is attached to
  TIMEZONE: 'Asia/Jakarta',
  EMAIL_REMINDERS: true,         // send a morning digest of what is due
  EMAIL_TO: '',                  // empty = your own Google account
  EMAIL_HOUR: 7,                 // 0–23, in TIMEZONE
  REMIND_DAYS_AHEAD: 3           // include items due within this many days
};

const SHEETS = {
  Transactions: ['id', 'date', 'type', 'category', 'description', 'account', 'amount', 'status', 'note', 'updated'],
  Categories:   ['id', 'name', 'type', 'group', 'color', 'budget', 'note', 'order', 'updated'],
  Accounts:     ['name'],
  Items:        ['id', 'kind', 'name', 'provider', 'category', 'policy_type', 'direction', 'asset_type', 'liquidity',
                 'amount', 'total', 'paid', 'cycle', 'next_due', 'account', 'status', 'note', 'updated'],
  Reminders:    ['id', 'title', 'date', 'repeat', 'status', 'note', 'updated'],
  Notes:        ['id', 'title', 'body', 'tag', 'pinned', 'date', 'updated']
};
const TEXT_COLS = ['id', 'date', 'next_due', 'color'];          // kept as plain text so dates never shift
const NUM_COLS = ['amount', 'budget', 'total', 'paid', 'order'];
const BOOL_COLS = ['pinned'];

function book_() {
  return CONFIG.SPREADSHEET_ID ? SpreadsheetApp.openById(CONFIG.SPREADSHEET_ID) : SpreadsheetApp.getActiveSpreadsheet();
}

/** Run once from the editor. Safe to run again. */
function setup() {
  const ss = book_();
  Object.keys(SHEETS).forEach(function (name) {
    const sh = ss.getSheetByName(name) || ss.insertSheet(name);
    const head = SHEETS[name];
    sh.getRange(1, 1, 1, head.length).setValues([head]).setFontWeight('bold').setBackground('#f3efe4');
    sh.setFrozenRows(1);
    head.forEach(function (h, i) {
      if (TEXT_COLS.indexOf(h) >= 0) sh.getRange(2, i + 1, sh.getMaxRows() - 1, 1).setNumberFormat('@');
    });
  });
  const def = ss.getSheetByName('Sheet1');
  if (def && ss.getSheets().length > 1 && def.getLastRow() === 0) ss.deleteSheet(def);

  ScriptApp.getProjectTriggers().forEach(function (t) {
    if (t.getHandlerFunction() === 'sendDailyDigest') ScriptApp.deleteTrigger(t);
  });
  if (CONFIG.EMAIL_REMINDERS) {
    ScriptApp.newTrigger('sendDailyDigest').timeBased().everyDays(1).atHour(CONFIG.EMAIL_HOUR).inTimezone(CONFIG.TIMEZONE).create();
  }
  return 'Pocketbook is ready';
}

function doGet() {
  return json_({ ok: true, app: 'Pocketbook', message: 'API is running. The app talks to it with POST.' });
}

function doPost(e) {
  try {
    const body = JSON.parse((e && e.postData && e.postData.contents) || '{}');
    if (!CONFIG.API_KEY || body.key !== CONFIG.API_KEY) return json_({ ok: false, error: 'Wrong or missing API key' });
    const lock = LockService.getScriptLock();
    lock.waitLock(10000);
    try {
      switch (body.action) {
        case 'list':           return json_(Object.assign({ ok: true }, listAll_()));
        case 'upsert':         upsert_(body.sheet, body.record); return json_({ ok: true });
        case 'delete':         remove_(body.sheet, body.id); return json_({ ok: true });
        case 'accounts':       saveAccounts_(body.accounts || []); return json_({ ok: true });
        case 'renameCategory': return json_({ ok: true, updated: renameCategory_(body.from, body.to) });
        default:               return json_({ ok: false, error: 'Unknown action' });
      }
    } finally { lock.releaseLock(); }
  } catch (err) {
    return json_({ ok: false, error: String((err && err.message) || err) });
  }
}

function listAll_() {
  return {
    transactions: rows_('Transactions'),
    categories: rows_('Categories'),
    accounts: rows_('Accounts').map(function (r) { return r.name; }).filter(String),
    items: rows_('Items'),
    reminders: rows_('Reminders'),
    notes: rows_('Notes')
  };
}

function sheet_(name) {
  if (!SHEETS[name]) throw new Error('Unknown sheet ' + name);
  const sh = book_().getSheetByName(name);
  if (!sh) throw new Error('Tab "' + name + '" is missing. Run setup first.');
  return sh;
}

function rows_(name) {
  const sh = sheet_(name), head = SHEETS[name], n = sh.getLastRow() - 1;
  if (n < 1) return [];
  return sh.getRange(2, 1, n, head.length).getValues()
    .filter(function (r) { return r[0] !== ''; })
    .map(function (r) {
      const o = {};
      head.forEach(function (h, i) {
        let v = r[i];
        if (v instanceof Date) v = Utilities.formatDate(v, CONFIG.TIMEZONE, 'yyyy-MM-dd');
        if (NUM_COLS.indexOf(h) >= 0) o[h] = Number(v) || 0;
        else if (BOOL_COLS.indexOf(h) >= 0) o[h] = v === true || v === 'TRUE' || v === 'true';
        else o[h] = String(v);
      });
      return o;
    });
}

function upsert_(name, rec) {
  if (!rec || !rec.id) throw new Error('Record needs an id');
  const sh = sheet_(name), head = SHEETS[name];
  rec.updated = Utilities.formatDate(new Date(), CONFIG.TIMEZONE, 'yyyy-MM-dd HH:mm');
  const row = head.map(function (h) { return rec[h] === undefined || rec[h] === null ? '' : rec[h]; });
  const at = findRow_(sh, rec.id);
  if (at) sh.getRange(at, 1, 1, head.length).setValues([row]);
  else sh.appendRow(row);
}

function remove_(name, id) {
  const sh = sheet_(name), at = findRow_(sh, id);
  if (at) sh.deleteRow(at);
}

function findRow_(sh, id) {
  const n = sh.getLastRow() - 1;
  if (n < 1) return 0;
  const ids = sh.getRange(2, 1, n, 1).getValues();
  for (let i = 0; i < ids.length; i++) if (String(ids[i][0]) === String(id)) return i + 2;
  return 0;
}

function saveAccounts_(list) {
  const sh = sheet_('Accounts');
  if (sh.getLastRow() > 1) sh.getRange(2, 1, sh.getLastRow() - 1, 1).clearContent();
  if (list.length) sh.getRange(2, 1, list.length, 1).setValues(list.map(function (a) { return [a]; }));
}

/** Renaming a category also renames it on every past transaction and item. */
function renameCategory_(from, to) {
  if (!from || !to) throw new Error('Need both names');
  let count = 0;
  ['Transactions', 'Items'].forEach(function (name) {
    const sh = sheet_(name), col = SHEETS[name].indexOf('category') + 1, n = sh.getLastRow() - 1;
    if (n < 1) return;
    const rg = sh.getRange(2, col, n, 1), v = rg.getValues();
    v.forEach(function (r) { if (r[0] === from) { r[0] = to; count++; } });
    rg.setValues(v);
  });
  return count;
}

/** Morning email: reminders and commitments due within REMIND_DAYS_AHEAD days, plus anything overdue. */
function sendDailyDigest() {
  const tz = CONFIG.TIMEZONE, today = Utilities.formatDate(new Date(), tz, 'yyyy-MM-dd');
  const limit = Utilities.formatDate(new Date(Date.now() + CONFIG.REMIND_DAYS_AHEAD * 864e5), tz, 'yyyy-MM-dd');
  const closed = ['Done', 'Settled', 'Cancelled', 'Stopped', 'Sold', 'Lapsed'];
  const due = [];
  rows_('Reminders').forEach(function (r) {
    if (r.status !== 'Done' && r.date && r.date <= limit) due.push([r.date, r.title, r.note]);
  });
  rows_('Items').forEach(function (i) {
    if (i.kind !== 'asset' && closed.indexOf(i.status) < 0 && i.next_due && i.next_due <= limit) {
      due.push([i.next_due, i.name + ' (' + i.kind + ')', Number(i.amount) ? 'Amount ' + Number(i.amount).toLocaleString('en-US') : '']);
    }
  });
  if (!due.length) return;
  due.sort(function (a, b) { return a[0] < b[0] ? -1 : 1; });
  const lines = due.map(function (d) { return (d[0] < today ? 'OVERDUE ' : d[0] === today ? 'TODAY   ' : d[0] + ' ') + '· ' + d[1] + (d[2] ? ' — ' + d[2] : ''); });
  const to = CONFIG.EMAIL_TO || Session.getEffectiveUser().getEmail();
  MailApp.sendEmail(to, 'Pocketbook: ' + due.length + ' thing' + (due.length > 1 ? 's' : '') + ' due soon', lines.join('\n') + '\n\nOpen your Pocketbook to mark them paid.');
}

function json_(o) {
  return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON);
}
