/**
 * MSC Directory Submissions: Apps Script web app (backup copy of directory forms).
 *
 * Bound to the Google Sheet "MSC Directory Submissions" (MSC Google account).
 * Netlify's submission-created function POSTs each submission of these forms here:
 *   directory-listing  -> tab "Directory listings"
 *   company-listing    -> tab "Company listings"
 *   intro-request      -> tab "Intro requests"
 * The script:
 *   1. checks the shared token,
 *   2. skips duplicates (same Netlify ID),
 *   3. saves uploaded files (headshot, CV, logo, deck) to a dated subfolder of "Directory uploads",
 *   4. inserts a row at the top of the form's tab (newest first).
 * Columns are Received, Status, Netlify ID, Files, then one column per form field.
 * A field the sheet has not seen before gets a new column at the end, so changing a
 * form never breaks the backup. Rows are never deleted by the script.
 *
 * Netlify's Forms page and the hello@ email stay the working copy; this sheet is the backup.
 * It sends no email.
 *
 * Script properties (Project Settings > Script properties). Keep these out of the repo:
 *   TOKEN             a long random string; the same value goes in the Netlify URL as ?token=
 *   UPLOADS_FOLDER_ID the ID of the "Directory uploads" folder
 * Run setup() once from the editor: it creates TOKEN, the three tabs and the uploads
 * folder (next to this sheet), so no one has to type any of them by hand.
 *
 * Deploy: Deploy > New deployment > Web app, Execute as: Me (the MSC account),
 * Who has access: Anyone. Set Netlify env var DIRECTORY_WEBHOOK_URL to
 * <web app URL>?token=<TOKEN>.
 */

var TABS = {
  'directory-listing': 'Directory listings',
  'company-listing': 'Company listings',
  'intro-request': 'Intro requests'
};
var FIXED = ['Received', 'Status', 'Netlify ID', 'Files'];
// Not worth keeping: the spam trap, Netlify's own bookkeeping and the sender's IP and browser.
var SKIP = ['form-name', 'fax_number', 'ir_website', 'ip', 'user_agent'];
var UPLOADS_FOLDER_NAME = 'Directory uploads';
var MAX_BYTES = 10 * 1024 * 1024;
var ALLOWED_EXT = /\.(pdf|png|jpe?g|webp|svg|docx?|pptx?)$/i;

function setup() {
  var props = PropertiesService.getScriptProperties();
  if (!props.getProperty('TOKEN')) props.setProperty('TOKEN', Utilities.getUuid().replace(/-/g, '') + Utilities.getUuid().replace(/-/g, ''));
  var ss = SpreadsheetApp.getActive();
  Object.keys(TABS).forEach(function (form) { tab_(ss, TABS[form]); });
  if (!props.getProperty('UPLOADS_FOLDER_ID')) {
    var parents = DriveApp.getFileById(ss.getId()).getParents();
    var parent = parents.hasNext() ? parents.next() : DriveApp.getRootFolder();
    var it = parent.getFoldersByName(UPLOADS_FOLDER_NAME);
    var folder = it.hasNext() ? it.next() : parent.createFolder(UPLOADS_FOLDER_NAME);
    props.setProperty('UPLOADS_FOLDER_ID', folder.getId());
  }
  Logger.log('Setup done. Tabs ready, uploads folder set. Token is in Project Settings > Script properties.');
}

function doPost(e) {
  var props = PropertiesService.getScriptProperties();
  if (!e || !e.parameter || e.parameter.token !== props.getProperty('TOKEN')) {
    return out_({ ok: false, error: 'unauthorized' });
  }
  var sub;
  try { sub = JSON.parse(e.postData.contents); } catch (err) { return out_({ ok: false, error: 'bad json' }); }
  var tabName = TABS[sub.form_name];
  if (!tabName || !sub.data) return out_({ ok: false, error: 'wrong form' });

  var lock = LockService.getScriptLock();
  lock.waitLock(20000);
  try {
    var sheet = tab_(SpreadsheetApp.getActive(), tabName);
    var id = String(sub.id || '');
    if (id && sheet.getLastRow() > 1) {
      var ids = sheet.getRange(2, 3, sheet.getLastRow() - 1, 1).getValues();
      for (var i = 0; i < ids.length; i++) if (String(ids[i][0]) === id) return out_({ ok: true, duplicate: true });
    }

    var d = sub.data;
    var keys = Object.keys(d).filter(function (k) { return SKIP.indexOf(k) < 0 && !isFile_(d[k]); });
    var headers = headers_(sheet, keys);
    var links = saveFiles_(sub, props.getProperty('UPLOADS_FOLDER_ID'));

    var row = headers.map(function () { return ''; });
    row[0] = new Date(sub.created_at || Date.now());
    row[1] = 'New';
    row[2] = id;
    row[3] = links.join('\n');
    keys.forEach(function (k) { row[headers.indexOf(k)] = clean_(d[k]); });

    sheet.insertRowBefore(2);
    sheet.getRange(2, 1, 1, row.length).setValues([row]);
  } finally {
    lock.releaseLock();
  }
  return out_({ ok: true });
}

// The tab for a form, made with its fixed columns if it is missing.
function tab_(ss, name) {
  var sh = ss.getSheetByName(name);
  if (!sh) sh = ss.insertSheet(name);
  if (sh.getLastRow() === 0) {
    sh.getRange(1, 1, 1, FIXED.length).setValues([FIXED]).setFontWeight('bold');
    sh.setFrozenRows(1);
  }
  return sh;
}

// The header row, with a new column added at the end for any field not seen before.
function headers_(sheet, keys) {
  var width = Math.max(sheet.getLastColumn(), FIXED.length);
  var headers = sheet.getRange(1, 1, 1, width).getValues()[0].map(String);
  var added = keys.filter(function (k) { return headers.indexOf(k) < 0; });
  if (added.length) {
    sheet.getRange(1, headers.length + 1, 1, added.length).setValues([added]).setFontWeight('bold');
    headers = headers.concat(added);
  }
  return headers;
}

// Netlify sends each file field as { url, filename, type, size } (or a bare URL).
function isFile_(v) {
  return v && typeof v === 'object' && !Array.isArray(v) && typeof v.url === 'string';
}

function saveFiles_(sub, folderId) {
  var d = sub.data, links = [];
  var files = Object.keys(d).filter(function (k) { return isFile_(d[k]); }).map(function (k) { return { field: k, f: d[k] }; });
  if (!files.length || !folderId) return links;

  var who = clean_(d['organization'] || d['name'] || [d['first_name'], d['last_name']].filter(String).join(' ')) || 'Submission';
  var day = Utilities.formatDate(new Date(), 'America/New_York', 'yyyy-MM-dd');
  var folder = DriveApp.getFolderById(folderId).createFolder((day + ' ' + TABS[sub.form_name] + ' (' + who + ')').slice(0, 120));

  files.forEach(function (x) {
    var f = x.f, label = x.field + ': ' + (f.filename || 'file');
    if (!/^https:\/\//.test(f.url)) return;
    try {
      var res = UrlFetchApp.fetch(f.url, { muteHttpExceptions: true, followRedirects: true });
      if (res.getResponseCode() !== 200) { links.push('Could not fetch ' + label); return; }
      var blob = res.getBlob();
      var fname = String(f.filename || blob.getName() || '');
      if (!ALLOWED_EXT.test(fname) || blob.getBytes().length > MAX_BYTES) { links.push('Skipped ' + label + ' (type or size)'); return; }
      blob.setName(fname);
      links.push(x.field + ': ' + folder.createFile(blob).getUrl());
    } catch (err) {
      links.push('Error saving ' + label + ': ' + err.message);
    }
  });
  return links;
}

// Plain text only; stop a leading = + - @ from being read as a formula.
function clean_(v) {
  if (v === undefined || v === null) return '';
  if (Array.isArray(v)) v = v.join(', ');
  if (typeof v === 'object') v = JSON.stringify(v);
  v = String(v).trim();
  return /^[=+\-@]/.test(v) ? "'" + v : v;
}

function out_(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON);
}
