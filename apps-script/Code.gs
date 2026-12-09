/**
 * Pocketbook · Google Sheets backend (Apps Script)
 *
 * No editing needed:
 * 1. In your Google Sheet open Extensions → Apps Script, paste this file, press Save.
 * 2. Back in the Sheet, reload the page. Use the new menu: Pocketbook → Set up.
 *    It creates the tabs, the morning email and a random API key, then shows the key.
 * 3. In Apps Script: Deploy → New deployment → Web app · Execute as: Me · Who has access: Anyone.
 * 4. Open the Pocketbook app, paste the /exec URL and the key in the setup screen
 *    (or Settings → Connection). Done.
 */

const CONFIG = {
  API_KEY: '',                   // leave empty: Pocketbook → Set up makes a random one for you
  SPREADSHEET_ID: '',            // empty = the sheet this script is attached to
  TIMEZONE: 'Asia/Jakarta',
  EMAIL_REMINDERS: true,         // send a morning digest of what is due
  EMAIL_TO: '',                  // empty = your own Google account
  EMAIL_HOUR: 7,                 // 0–23, in TIMEZONE
  REMIND_DAYS_AHEAD: 3           // include items due within this many days
};

const SHEETS = {
  Transactions: ['id', 'date', 'type', 'category', 'description', 'account', 'to_account', 'amount', 'currency', 'orig_amount', 'to_orig_amount', 'rate', 'status', 'note', 'updated'],
  Categories:   ['id', 'name', 'type', 'group', 'color', 'budget', 'note', 'order', 'updated'],
  Accounts:     ['id', 'name', 'type', 'issuer', 'network', 'last4', 'color', 'currency', 'opening', 'limit', 'statement_day', 'due_day', 'active', 'note', 'order', 'updated'],
  Items:        ['id', 'kind', 'name', 'provider', 'category', 'policy_type', 'direction', 'asset_type', 'liquidity',
                 'amount', 'total', 'paid', 'cycle', 'next_due', 'account', 'status', 'note', 'updated'],
  Reminders:    ['id', 'title', 'date', 'repeat', 'status', 'note', 'updated'],
  Notes:        ['id', 'title', 'body', 'tag', 'pinned', 'date', 'updated'],
  Settings:     ['key', 'value']
};
const TEXT_COLS = ['id', 'date', 'next_due', 'color', 'last4'];          // kept as plain text so dates never shift
// amount is always in your base currency; orig_amount, to_orig_amount and rate stay blank for base-currency entries
const NUM_COLS = ['amount', 'budget', 'total', 'paid', 'order', 'opening', 'limit', 'statement_day', 'due_day'];
const BOOL_COLS = ['pinned'];

function book_() {
  return CONFIG.SPREADSHEET_ID ? SpreadsheetApp.openById(CONFIG.SPREADSHEET_ID) : SpreadsheetApp.getActiveSpreadsheet();
}

/** The API key: CONFIG.API_KEY if set, otherwise the one Set up stored for you. */
function key_() {
  return CONFIG.API_KEY || PropertiesService.getScriptProperties().getProperty('API_KEY') || '';
}
function ensureKey_() {
  const p = PropertiesService.getScriptProperties();
  if (!CONFIG.API_KEY && !p.getProperty('API_KEY')) p.setProperty('API_KEY', Utilities.getUuid().replace(/-/g, '') + Utilities.getUuid().replace(/-/g, '').slice(0, 8));
  return key_();
}

/** Adds the Pocketbook menu to the Sheet. */
function onOpen() {
  SpreadsheetApp.getUi().createMenu('Pocketbook')
    .addItem('Set up (run once)', 'setupFromMenu')
    .addItem('Show my API key', 'showKey')
    .addSeparator()
    .addItem('Make a new API key', 'newKey')
    .addToUi();
}
function setupFromMenu() {
  setup();
  showKey('Pocketbook is set up', true);
}
function newKey() {
  const ui = SpreadsheetApp.getUi();
  if (ui.alert('Make a new API key?', 'Every device connected with the old key will need the new one.', ui.ButtonSet.OK_CANCEL) !== ui.Button.OK) return;
  PropertiesService.getScriptProperties().deleteProperty('API_KEY');
  ensureKey_();
  showKey('New API key made');
}
function showKey(title, withSteps) {
  const key = ensureKey_();
  const steps = withSteps === true ? '<ol style="padding-left:18px;line-height:1.6"><li>Open <b>Extensions → Apps Script</b>.</li><li><b>Deploy → New deployment</b>, type <b>Web app</b>.</li><li>Execute as <b>Me</b>, who has access <b>Anyone</b>, then <b>Deploy</b> and allow access.</li><li>Copy the <b>Web app URL</b> (ends with /exec).</li><li>Open Pocketbook and paste the URL and this key.</li></ol>' : '';
  const html = HtmlService.createHtmlOutput(
    '<div style="font-family:Arial,sans-serif;font-size:14px;color:#141414">' +
    '<p style="margin:0 0 8px">Your API key:</p>' +
    '<input id="k" value="' + key + '" readonly style="width:100%;padding:10px;font:14px monospace;border:1px solid #ccc;border-radius:8px" onclick="this.select()">' +
    '<button onclick="var k=document.getElementById(\'k\');k.select();document.execCommand(\'copy\');this.textContent=\'Copied\'" style="margin-top:10px;padding:8px 16px;border:0;border-radius:999px;background:#141414;color:#fff;cursor:pointer">Copy key</button>' +
    steps + '<p style="color:#6b6862;font-size:12px">Keep this key private. Anyone with the web app URL and this key can read and change this sheet.</p></div>'
  ).setWidth(460).setHeight(withSteps === true ? 400 : 230);
  SpreadsheetApp.getUi().showModalDialog(html, typeof title === 'string' ? title : 'Your Pocketbook API key');
}

/** Run once from the editor. Safe to run again. */
function setup() {
  ensureKey_();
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
    const k = key_(); if (!k || body.key !== k) return json_({ ok: false, error: 'Wrong or missing API key' });
    const lock = LockService.getScriptLock();
    lock.waitLock(10000);
    try {
      switch (body.action) {
        case 'list':           return json_(Object.assign({ ok: true }, listAll_()));
        case 'upsert':         upsert_(body.sheet, body.record); return json_({ ok: true });
        case 'delete':         remove_(body.sheet, body.id); return json_({ ok: true });
        case 'settings':       saveSettings_(body.settings || {}); return json_({ ok: true });
        case 'renameAccount':  return json_({ ok: true, updated: renameAccount_(body.from, body.to) });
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
    accounts: rows_('Accounts'),
    settings: readSettings_(),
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

function readSettings_() {
  const sh = sheet_('Settings'), n = sh.getLastRow() - 1, out = {};
  if (n < 1) return out;
  sh.getRange(2, 1, n, 2).getValues().forEach(function (r) {
    if (!r[0]) return;
    try { out[r[0]] = JSON.parse(r[1]); } catch (e) { out[r[0]] = r[1]; }
  });
  return out;
}

function saveSettings_(obj) {
  const sh = sheet_('Settings');
  if (sh.getLastRow() > 1) sh.getRange(2, 1, sh.getLastRow() - 1, 2).clearContent();
  const rows = Object.keys(obj).map(function (k) { return [k, JSON.stringify(obj[k])]; });
  if (rows.length) sh.getRange(2, 1, rows.length, 2).setValues(rows);
}

/** Renaming an account also renames it on every transaction (from and to) and item. */
function renameAccount_(from, to) {
  if (!from || !to) throw new Error('Need both names');
  let count = 0;
  [['Transactions', 'account'], ['Transactions', 'to_account'], ['Items', 'account']].forEach(function (p) {
    const sh = sheet_(p[0]), col = SHEETS[p[0]].indexOf(p[1]) + 1, n = sh.getLastRow() - 1;
    if (n < 1) return;
    const rg = sh.getRange(2, col, n, 1), v = rg.getValues();
    v.forEach(function (r) { if (r[0] === from) { r[0] = to; count++; } });
    rg.setValues(v);
  });
  return count;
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
  rows_('Accounts').forEach(function (a) {
    if ((a.type === 'Credit card' || a.type === 'Paylater') && a.active !== 'No' && a.due_day) {
      const d = new Date(), next = new Date(d.getFullYear(), d.getMonth() + (d.getDate() > a.due_day ? 1 : 0), a.due_day);
      const dueDate = Utilities.formatDate(next, tz, 'yyyy-MM-dd');
      if (dueDate <= limit) due.push([dueDate, a.name + ' card bill', 'Check the app for the statement amount']);
    }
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
