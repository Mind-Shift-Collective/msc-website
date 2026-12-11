/**
 * MSC Event Organizer Updates: Apps Script web app.
 *
 * Bound to the Google Sheet "MSC Event Organizer Updates" (MSC shared drive,
 * 2. GTM/Marketing > Events Calendar). Netlify's submission-created function
 * POSTs each "event-update" form submission here. The script:
 *   1. checks the shared token,
 *   2. skips duplicates (same Netlify ID),
 *   3. saves uploaded files to a dated subfolder of "Organizer uploads",
 *   4. inserts a row at the top of the Submissions tab (newest first).
 *
 * Script properties (Project Settings > Script properties). Keep these out of the repo:
 *   TOKEN             a long random string; the same value goes in the Netlify URL as ?token=
 *   UPLOADS_FOLDER_ID the ID of the "Organizer uploads" folder
 * Run setup() once from the editor: it creates TOKEN (if missing) and finds the
 * uploads folder next to this sheet, so no one has to type either by hand.
 *
 * Deploy: Deploy > New deployment > Web app, Execute as: Me (the MSC account),
 * Who has access: Anyone. Set Netlify env var EVENT_UPDATES_WEBHOOK_URL to
 * <web app URL>?token=<TOKEN>.
 */

var SHEET_NAME = 'Submissions';
var UPLOADS_FOLDER_NAME = 'Organizer uploads';

function setup() {
  var props = PropertiesService.getScriptProperties();
  if (!props.getProperty('TOKEN')) props.setProperty('TOKEN', Utilities.getUuid().replace(/-/g, '') + Utilities.getUuid().replace(/-/g, ''));
  var parents = DriveApp.getFileById(SpreadsheetApp.getActive().getId()).getParents();
  if (parents.hasNext()) {
    var it = parents.next().getFoldersByName(UPLOADS_FOLDER_NAME);
    if (it.hasNext()) props.setProperty('UPLOADS_FOLDER_ID', it.next().getId());
  }
  Logger.log('Setup done. Uploads folder set: ' + !!props.getProperty('UPLOADS_FOLDER_ID') + '. Token is in Project Settings > Script properties.');
}
// Form field names, in the same order as the sheet columns after Received and Status.
var FIELDS = [
  'Event', 'Listing correct', 'New event name', 'New event website', 'Dates', 'City and venue',
  'Format', 'Price', 'Registration link', 'CME or CE credit', 'Deadlines', 'About', 'Other',
  'Affiliate program', 'Affiliate link', 'Member discount', 'Newsletter feature interest',
  'Name', 'Role', 'Email', 'Works for event', 'Lawful event', 'Organizer updates'
];
var FILE_FIELDS = ['Brochure', 'Image'];
var MAX_BYTES = 10 * 1024 * 1024;
var ALLOWED_TYPES = /^(application\/pdf|image\/(png|jpeg|webp|svg\+xml))$/;
var ALLOWED_EXT = /\.(pdf|png|jpe?g|webp|svg)$/i;

function doPost(e) {
  var props = PropertiesService.getScriptProperties();
  if (!e || !e.parameter || e.parameter.token !== props.getProperty('TOKEN')) {
    return out_({ ok: false, error: 'unauthorized' });
  }
  var sub;
  try { sub = JSON.parse(e.postData.contents); } catch (err) { return out_({ ok: false, error: 'bad json' }); }
  if (sub.form_name !== 'event-update' || !sub.data) return out_({ ok: false, error: 'wrong form' });

  var lock = LockService.getScriptLock();
  lock.waitLock(20000);
  try {
    var sheet = SpreadsheetApp.getActive().getSheetByName(SHEET_NAME);
    var id = String(sub.id || '');
    if (id && sheet.getLastRow() > 1) {
      var ids = sheet.getRange(2, FIELDS.length + 4, sheet.getLastRow() - 1, 1).getValues();
      for (var i = 0; i < ids.length; i++) if (String(ids[i][0]) === id) return out_({ ok: true, duplicate: true });
    }

    var d = sub.data;
    var links = saveFiles_(d, props.getProperty('UPLOADS_FOLDER_ID'));
    var row = [new Date(sub.created_at || Date.now()), 'New'];
    FIELDS.forEach(function (f) { row.push(clean_(d[f])); });
    row.push(links.join('\n'));
    row.push(id);

    sheet.insertRowBefore(2);
    sheet.getRange(2, 1, 1, row.length).setValues([row]);
    return out_({ ok: true });
  } finally {
    lock.releaseLock();
  }
}

// Netlify sends each file field as { url, filename, type, size } (or a bare URL).
function saveFiles_(d, folderId) {
  var links = [];
  var files = FILE_FIELDS.map(function (f) { return d[f]; }).filter(function (v) { return v; });
  if (!files.length || !folderId) return links;

  var event = clean_(d['Event'] === '__new' ? d['New event name'] : d['Event']) || 'Event';
  var day = Utilities.formatDate(new Date(), 'America/New_York', 'yyyy-MM-dd');
  var name = (day + ' ' + event + ' (' + clean_(d['Name']) + ')').slice(0, 120);
  var folder = DriveApp.getFolderById(folderId).createFolder(name);

  files.forEach(function (f) {
    var url = typeof f === 'string' ? f : f.url;
    if (!url || !/^https:\/\//.test(url)) return;
    try {
      var res = UrlFetchApp.fetch(url, { muteHttpExceptions: true, followRedirects: true });
      if (res.getResponseCode() !== 200) { links.push('Could not fetch ' + (f.filename || 'file')); return; }
      var blob = res.getBlob();
      // Netlify's type and the download's type vary, so accept a match on either or on the file extension.
      var fname = String(f.filename || blob.getName() || '');
      var typeOk = ALLOWED_TYPES.test(String(f.type || '').toLowerCase()) ||
        ALLOWED_TYPES.test(String(blob.getContentType() || '').toLowerCase()) ||
        ALLOWED_EXT.test(fname);
      if (!typeOk || blob.getBytes().length > MAX_BYTES) {
        links.push('Skipped ' + (f.filename || 'file') + ' (type or size)');
        return;
      }
      blob.setName(f.filename || blob.getName() || 'upload');
      links.push(folder.createFile(blob).getUrl());
    } catch (err) {
      links.push('Error saving ' + (f.filename || 'file') + ': ' + err.message);
    }
  });
  return links;
}

// Plain text only; stop a leading = + - @ from being read as a formula.
function clean_(v) {
  if (v === undefined || v === null) return '';
  if (Array.isArray(v)) v = v.join(', ');
  v = String(v).trim();
  return /^[=+\-@]/.test(v) ? "'" + v : v;
}

function out_(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON);
}
