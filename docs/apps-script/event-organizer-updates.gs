/**
 * MSC Event Organizer Updates: Apps Script web app.
 *
 * Bound to the Google Sheet "MSC Event Organizer Updates" (MSC shared drive,
 * 2. GTM/Marketing > Events Calendar). Netlify's submission-created function
 * POSTs each "event-update" form submission here. The script:
 *   1. checks the shared token,
 *   2. skips duplicates (same Netlify ID),
 *   3. saves uploaded files to a dated subfolder of "Organizer uploads",
 *   4. inserts a row at the top of the Submissions tab (newest first),
 *   5. for a new webinar, also adds a Draft row to the Webinars tab.
 *
 * "event-going" ("I'm going" on /events) adds a row to the Going tab instead.
 * GET ?action=going returns sign-up counts per event ID (only counts of 3 or more).
 * GET ?action=webinars returns the Published rows of the Webinars tab as JSON
 * (public fields only). Netlify's "webinars" function serves this to the
 * Webinars page, so publishing a webinar needs no site rebuild.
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
var WEBINARS_SHEET = 'Webinars';
var GOING_SHEET = 'Going';
var GOING_MIN = 3; // counts below this stay hidden on the site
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
  if (sub.form_name === 'event-going' && sub.data) return addGoing_(sub);
  if ((sub.form_name !== 'event-update' && sub.form_name !== 'event-suggestion') || !sub.data) return out_({ ok: false, error: 'wrong form' });
  // A "drop a link" suggestion from /events fills the same columns as an organizer update.
  if (sub.form_name === 'event-suggestion') {
    sub.data = { 'Event': 'Suggested link', 'New event website': sub.data['Link'], 'Other': sub.data['Note'] };
  }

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
    var isWebinar = d['Event'] === '__webinar';
    var links = saveFiles_(d, props.getProperty('UPLOADS_FOLDER_ID'));
    var row = [new Date(sub.created_at || Date.now()), 'New'];
    FIELDS.forEach(function (f) {
      var v = d[f];
      if (isWebinar && f === 'Event') v = 'New webinar: ' + (d['Webinar title'] || '');
      if (f === 'Event' && v === '__new') v = 'New event';
      if (isWebinar && f === 'Other') v = [webinarSummary_(d), d['Other']].filter(String).join('\n');
      row.push(clean_(v));
    });
    row.push(links.join('\n'));
    row.push(id);

    sheet.insertRowBefore(2);
    sheet.getRange(2, 1, 1, row.length).setValues([row]);
    if (isWebinar) addWebinarDraft_(d);
  } finally {
    lock.releaseLock();
  }
  // Emails go out after the row is safe; a mail problem never loses a submission.
  try { notifyTeam_(sub.form_name, d, links); } catch (err) { Logger.log('Team alert failed: ' + err.message); }
  if (sub.form_name === 'event-update') {
    try { confirmOrganizer_(d); } catch (err) { Logger.log('Confirmation failed: ' + err.message); }
  }
  return out_({ ok: true });
}

// ---------- Emails ----------
// Sent from hello@ when the script's account can send as it; otherwise from the script's account
// with hello@ as the reply-to. TEAM_EMAIL (script property) overrides where team alerts go.
var HELLO = 'hello@mindshiftcollective.net';
var ORGANIZER_PAGE = 'https://www.mindshiftcollective.net/events/organizers/';

function sendOpts_(extra) {
  var opts = { name: 'Mind Shift Collective', replyTo: HELLO };
  var me = String(Session.getEffectiveUser().getEmail() || '').toLowerCase();
  if (me !== HELLO && GmailApp.getAliases().map(function (a) { return a.toLowerCase(); }).indexOf(HELLO) >= 0) opts.from = HELLO;
  for (var k in extra) opts[k] = extra[k];
  return opts;
}

function eventLabel_(d) {
  if (d['Event'] === '__webinar') return clean_(d['Webinar title']) || 'your webinar';
  if (d['Event'] === '__new') return clean_(d['New event name']) || 'your event';
  return clean_(d['Event']) || 'your event';
}

function confirmOrganizer_(d) {
  var to = clean_(d['Email']);
  if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(to) || /@example\.(com|org|net)$/i.test(to)) return;
  var first = clean_(d['Name']).split(' ')[0] || 'there';
  var what = eventLabel_(d);
  var isUpdate = d['Event'] !== '__new' && d['Event'] !== '__webinar';
  var body = [
    'Hi ' + first + ',',
    '',
    isUpdate
      ? 'Thanks for checking the listing for ' + what + ' on the Mind Shift Collective events calendar.'
      : 'Thanks for sending ' + what + ' to the Mind Shift Collective events calendar.',
    '',
    isUpdate
      ? "We'll update the listing and mark it as confirmed. If we have a question, we'll reply here."
      : "We'll review it and draft the listing, then check the details with you before it goes live.",
    'Listings are free, and nothing paid changes the order.',
    '',
    'If anything changes, reply to this email or send an update any time:',
    ORGANIZER_PAGE,
    '',
    'Mind Shift Collective',
    HELLO
  ].join('\n');
  GmailApp.sendEmail(to, 'We got your ' + (d['Event'] === '__webinar' ? 'webinar' : 'event') + ': ' + what, body, sendOpts_({}));
}

function notifyTeam_(form, d, links) {
  var to = PropertiesService.getScriptProperties().getProperty('TEAM_EMAIL') || HELLO;
  var isSuggestion = form === 'event-suggestion';
  var what = isSuggestion ? 'Suggested link' : (d['Event'] === '__webinar' ? 'New webinar' : d['Event'] === '__new' ? 'New event' : 'Listing update') + ': ' + eventLabel_(d);
  var lines = isSuggestion
    ? ['Link: ' + clean_(d['New event website']), 'Note: ' + clean_(d['Other'])]
    : [
        'From: ' + clean_(d['Name']) + (d['Role'] ? ', ' + clean_(d['Role']) : '') + ' <' + clean_(d['Email']) + '>',
        'Link: ' + clean_(d['New event website'] || d['Webinar link'] || d['Registration link']),
        'Listing correct: ' + clean_(d['Listing correct']),
        'Note: ' + clean_(d['Other']),
        'Organizer notes opt-in: ' + (d['Organizer updates'] ? 'yes' : 'no'),
        'Files: ' + (links.length ? links.join(' ') : 'none')
      ];
  var body = lines.filter(function (l) { return !/: $/.test(l); }).join('\n') +
    '\n\nReview it in the Submissions tab:\n' + SpreadsheetApp.getActive().getUrl();
  GmailApp.sendEmail(to, '[MSC Events] ' + what, body, sendOpts_(isSuggestion ? {} : { replyTo: clean_(d['Email']) || HELLO }));
}

// Netlify sends each file field as { url, filename, type, size } (or a bare URL).
function saveFiles_(d, folderId) {
  var links = [];
  var files = FILE_FIELDS.map(function (f) { return d[f]; }).filter(function (v) { return v; });
  if (!files.length || !folderId) return links;

  var event = clean_(d['Event'] === '__new' ? d['New event name'] : d['Event'] === '__webinar' ? d['Webinar title'] : d['Event']) || 'Event';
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

// ---------- Webinars ----------
// Webinars tab columns, in order. "(private)" columns never leave the sheet.
var W_COLS = ['Status', 'Title', 'Host', 'Speakers', 'Date', 'Time', 'TZ', 'Minutes', 'Topic', 'About',
  'Price', 'Register', 'Recording', 'MSC', 'Notes', 'Source'];

function webinarSummary_(d) {
  return 'Webinar: ' + [d['Webinar date'], d['Webinar time'], d['Time zone'], (d['Length (minutes)'] || '') + ' min',
    d['Webinar host'], d['Speakers'], d['Webinar price'], d['Webinar link'], d['Recording link']].filter(String).join(' | ');
}

// A form submission becomes a Draft row; set Status to Published to show it on the site.
function addWebinarDraft_(d) {
  var sh = SpreadsheetApp.getActive().getSheetByName(WEBINARS_SHEET);
  if (!sh) return;
  var row = ['Draft', d['Webinar title'], d['Webinar host'], d['Speakers'], d['Webinar date'], d['Webinar time'],
    d['Time zone'], d['Length (minutes)'], '', d['About'], d['Webinar price'], d['Webinar link'], d['Recording link'],
    'No', '', 'Organizer form: ' + clean_(d['Name']) + ' <' + clean_(d['Email']) + '>'].map(clean_);
  sh.insertRowBefore(2);
  sh.getRange(2, 1, 1, row.length).setNumberFormat('@').setValues([row]);
}

function doGet(e) {
  var action = e && e.parameter && e.parameter.action;
  if (action === 'going') return goingCounts_();
  if (action !== 'webinars') return out_({ ok: false, error: 'unknown action' });
  var cache = CacheService.getScriptCache();
  var hit = cache.get('webinars');
  if (hit) return ContentService.createTextOutput(hit).setMimeType(ContentService.MimeType.JSON);
  var json = JSON.stringify({ ok: true, updated: new Date().toISOString(), webinars: listWebinars_() });
  cache.put('webinars', json, 300);
  return ContentService.createTextOutput(json).setMimeType(ContentService.MimeType.JSON);
}

function listWebinars_() {
  var sh = SpreadsheetApp.getActive().getSheetByName(WEBINARS_SHEET);
  if (!sh || sh.getLastRow() < 2) return [];
  var rows = sh.getRange(2, 1, sh.getLastRow() - 1, W_COLS.length).getDisplayValues();
  var now = Date.now(), yearAgo = now - 365 * 864e5, out = [];
  var https = function (u) { u = String(u || '').trim(); return /^https:\/\/\S+$/.test(u) ? u : ''; };
  rows.forEach(function (r) {
    var w = {};
    W_COLS.forEach(function (c, i) { w[c] = String(r[i] || '').trim(); });
    if (w.Status !== 'Published' || !w.Title) return;
    if (!/^\d{4}-\d{2}-\d{2}$/.test(w.Date) || !/^\d{1,2}:\d{2}$/.test(w.Time)) return;
    var tz = w.TZ || 'America/New_York';
    var start;
    try { start = Utilities.parseDate(w.Date + ' ' + w.Time, tz, 'yyyy-MM-dd HH:mm'); } catch (err) { return; }
    var minutes = parseInt(w.Minutes, 10) || 60;
    var end = start.getTime() + minutes * 6e4;
    var recording = https(w.Recording);
    if (end < now && !(recording && end > yearAgo)) return;
    out.push({
      title: w.Title, host: w.Host, speakers: w.Speakers, start: start.toISOString(), minutes: minutes, tz: tz,
      topic: w.Topic, about: w.About, price: w.Price, register: https(w.Register), recording: recording, msc: w.MSC === 'Yes'
    });
  });
  out.sort(function (a, b) { return a.start < b.start ? -1 : 1; });
  return out;
}

// ---------- I'm going ----------
// Going columns: Received, Status, Event, Event ID, Name, Email, Organization and role, Deadline emails, Notes, Netlify ID
function addGoing_(sub) {
  var d = sub.data, id = String(sub.id || '');
  var email = clean_(d['email']).toLowerCase(), eventId = clean_(d['event_id']);
  if (!email || !eventId) return out_({ ok: false, error: 'missing email or event' });
  var lock = LockService.getScriptLock();
  lock.waitLock(20000);
  try {
    var sh = SpreadsheetApp.getActive().getSheetByName(GOING_SHEET);
    if (sh.getLastRow() > 1) {
      var rows = sh.getRange(2, 1, sh.getLastRow() - 1, 10).getValues();
      for (var i = 0; i < rows.length; i++) {
        if ((id && String(rows[i][9]) === id) || (String(rows[i][3]) === eventId && String(rows[i][5]).toLowerCase() === email)) {
          return out_({ ok: true, duplicate: true });
        }
      }
    }
    var row = [new Date(sub.created_at || Date.now()), 'New', clean_(d['event_name']), eventId, clean_(d['name']), email,
      clean_(d['org']), d['reminders'] ? 'Yes' : '', '', id];
    sh.insertRowBefore(2);
    sh.getRange(2, 1, 1, row.length).setValues([row]);
    CacheService.getScriptCache().remove('going');
    return out_({ ok: true });
  } finally {
    lock.releaseLock();
  }
}

function goingCounts_() {
  var cache = CacheService.getScriptCache();
  var hit = cache.get('going');
  if (hit) return ContentService.createTextOutput(hit).setMimeType(ContentService.MimeType.JSON);
  var counts = {};
  var sh = SpreadsheetApp.getActive().getSheetByName(GOING_SHEET);
  if (sh && sh.getLastRow() > 1) {
    sh.getRange(2, 1, sh.getLastRow() - 1, 4).getValues().forEach(function (r) {
      if (String(r[1]) === 'Removed' || !r[3]) return;
      counts[r[3]] = (counts[r[3]] || 0) + 1;
    });
  }
  var shown = {};
  Object.keys(counts).forEach(function (k) { if (counts[k] >= GOING_MIN) shown[k] = counts[k]; });
  var json = JSON.stringify({ ok: true, counts: shown });
  cache.put('going', json, 300);
  return ContentService.createTextOutput(json).setMimeType(ContentService.MimeType.JSON);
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
