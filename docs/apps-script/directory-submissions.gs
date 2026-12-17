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
 *
 * Member introductions (double opt in). Each intro-request also gets one row on the "Intros"
 * tab, which tracks it from Requested to Accepted, Declined or No reply. For a directory
 * member or company, the script then:
 *   1. emails the member (hello@ copied) with the requester's name and note and two links,
 *      Yes and No. The links open /directory/intro/ on the site, which asks the member to
 *      confirm, so an email scanner opening the link can't answer for them;
 *   2. on Yes, emails the requester and the member together (hello@ copied), with the note;
 *   3. on No, sends the requester a short, kind note with no reason given;
 *   4. sends the member one reminder after 5 days, and closes the intro as No reply after 14,
 *      with the same kind note to the requester (closeStaleIntros, run daily by a trigger).
 * Member emails live only on the "Member contacts" tab (Key, Name, Email, Intros). Key is the
 * member's slug (nick-nowak) or company:<slug>. They never go on the website or in the repo.
 * Presenter Series intros are logged and left to hello@, as before.
 *
 * Listing confirmations. Each directory-listing and company-listing submission also gets a short
 * email to the person who sent it: we got it, what happens next, and that they can reply to that
 * email with any change (replies go to hello@). Off until LISTING_EMAILS says otherwise, with the
 * same off, test and live values as INTRO_EMAILS below. previewListingEmails() sends samples to
 * TEST_EMAIL.
 *
 * Emails are OFF until INTRO_EMAILS says otherwise:
 *   off   log rows only, send nothing (the default)
 *   test  send every email to TEST_EMAIL only, never to a member or requester
 *   live  send to the real people. Anything from a Netlify deploy preview still runs as test.
 *
 * Script properties (Project Settings > Script properties). Keep these out of the repo:
 *   TOKEN             a long random string; the same value goes in the Netlify URL as ?token=
 *   UPLOADS_FOLDER_ID the ID of the "Directory uploads" folder
 *   INTRO_EMAILS      off, test or live (see above). Missing means off.
 *   LISTING_EMAILS    off, test or live, for listing confirmations. Missing means off.
 *   TEST_EMAIL        where test-mode emails go
 * Run setup() once from the editor: it creates TOKEN, the tabs (including Intros and
 * Member contacts), the uploads folder (next to this sheet) and the daily trigger for
 * closeStaleIntros, so no one has to type any of them by hand. After pasting a new version
 * of this file, run setup() again (it keeps what's there) and approve the email permission.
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
  introTabs_(ss);
  if (!props.getProperty('INTRO_EMAILS')) props.setProperty('INTRO_EMAILS', 'off');
  if (!props.getProperty('LISTING_EMAILS')) props.setProperty('LISTING_EMAILS', 'off');
  var hasTrigger = ScriptApp.getProjectTriggers().some(function (t) { return t.getHandlerFunction() === 'closeStaleIntros'; });
  if (!hasTrigger) ScriptApp.newTrigger('closeStaleIntros').timeBased().everyDays(1).atHour(9).create();
  Logger.log('Setup done. Tabs ready, uploads folder set, daily intro check on. Intro emails: ' + props.getProperty('INTRO_EMAILS') + '. Token is in Project Settings > Script properties.');
}

function doPost(e) {
  var props = PropertiesService.getScriptProperties();
  if (!e || !e.parameter || e.parameter.token !== props.getProperty('TOKEN')) {
    return out_({ ok: false, error: 'unauthorized' });
  }
  var sub;
  try { sub = JSON.parse(e.postData.contents); } catch (err) { return out_({ ok: false, error: 'bad json' }); }
  if (sub.action === 'intro-respond') return out_(introRespond_(sub));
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
    if (sub.form_name === 'intro-request' && !clean_(d['ir_website'])) introStart_(sub);
    if (sub.form_name !== 'intro-request' && !clean_(d['fax_number'])) confirmListing_(sub);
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

// ---------------------------------------------------------------------------
// Member introductions
// ---------------------------------------------------------------------------

var INTROS_TAB = 'Intros';
var CONTACTS_TAB = 'Member contacts';
var INTRO_COLS = ['Intro ID', 'Requested', 'Status', 'Answered', 'Requester', 'Requester email', 'Receiver', 'Receiver key', 'Receiver email', 'Note', 'Page', 'Emails', 'Reminded', 'Netlify ID', 'Key', 'Site'];
var CONTACT_COLS = ['Key', 'Name', 'Email', 'Intros', 'Notes'];
var HELLO = 'hello@mindshiftcollective.net';
var SITE = 'https://www.mindshiftcollective.net';
// Only these hosts may appear in Yes and No links (the live site and its Netlify previews).
var SITE_OK = /^https:\/\/((www\.)?mindshiftcollective\.net|([a-z0-9-]+--)?mind-shift-collective\.netlify\.app)$/;
var REMIND_DAYS = 5;
var CLOSE_DAYS = 14;

function introTabs_(ss) {
  var t = ss.getSheetByName(INTROS_TAB) || ss.insertSheet(INTROS_TAB);
  if (t.getLastRow() === 0) {
    t.getRange(1, 1, 1, INTRO_COLS.length).setValues([INTRO_COLS]).setFontWeight('bold');
    t.setFrozenRows(1);
    t.hideColumns(INTRO_COLS.indexOf('Key') + 1);
  }
  var c = ss.getSheetByName(CONTACTS_TAB) || ss.insertSheet(CONTACTS_TAB);
  if (c.getLastRow() === 0) {
    c.getRange(1, 1, 1, CONTACT_COLS.length).setValues([CONTACT_COLS]).setFontWeight('bold');
    c.setFrozenRows(1);
    c.getRange(2, 1, 1, CONTACT_COLS.length).setValues([['nick-nowak', 'Example: replace with real rows', '', 'Yes', 'Key is the slug in the member page address, or company:<slug>. Intros: Yes or No.']]);
  }
  return { intros: t, contacts: c };
}

// off, test or live. A deploy preview never sends to real people.
function introMode_(context, prop) {
  var props = PropertiesService.getScriptProperties();
  var m = String(props.getProperty(prop || 'INTRO_EMAILS') || 'off').toLowerCase();
  if (m !== 'test' && m !== 'live') return 'off';
  if (m === 'live' && context && context !== 'production') m = 'test';
  if (m === 'test' && !props.getProperty('TEST_EMAIL')) return 'off';
  return m;
}

// The stricter of the intro's own mode and today's setting, so turning emails down always wins.
function modeFor_(rowMode) {
  var cur = introMode_(), m = String(rowMode || 'off');
  if (cur === 'off' || m === 'off') return 'off';
  return cur === 'test' || m === 'test' ? 'test' : 'live';
}

function contactFor_(key) {
  if (!key) return null;
  var c = introTabs_(SpreadsheetApp.getActive()).contacts;
  if (c.getLastRow() < 2) return null;
  var rows = c.getRange(2, 1, c.getLastRow() - 1, CONTACT_COLS.length).getValues();
  for (var i = 0; i < rows.length; i++) {
    if (String(rows[i][0]).trim().toLowerCase() === String(key).trim().toLowerCase()) {
      return { name: String(rows[i][1]).trim(), email: String(rows[i][2]).trim(), on: String(rows[i][3]).trim().toLowerCase() !== 'no' };
    }
  }
  return null;
}

function first_(name) { return String(name || '').trim().split(/\s+/)[0] || 'there'; }

// Every intro email goes from this account, as "Mind Shift Collective", with hello@ copied and as reply-to.
// In test mode everything goes to TEST_EMAIL instead, with a line saying who it was meant for.
// body is plain text, or a message from msg_() (plain text plus an HTML version with buttons).
function send_(mode, to, subject, body) {
  if (mode === 'off') return false;
  var m = typeof body === 'string' ? { text: body, html: '' } : body;
  var opts = { name: 'Mind Shift Collective', replyTo: HELLO };
  if (mode === 'test') {
    var test = PropertiesService.getScriptProperties().getProperty('TEST_EMAIL');
    var meant = '(Test mode. Meant for: ' + to.join(', ') + ', copy to ' + HELLO + '.)';
    if (m.html) opts.htmlBody = m.html.replace('<!--foot-->', '<p style="margin:16px 0 0;color:#6b6b6b;font-size:13px;">' + esc_(meant) + '</p>');
    MailApp.sendEmail(test, '[TEST] ' + subject, m.text + '\n\n' + meant, opts);
    return true;
  }
  opts.cc = HELLO;
  if (m.html) opts.htmlBody = m.html.replace('<!--foot-->', '');
  MailApp.sendEmail(to.join(','), subject, m.text, opts);
  return true;
}

// Email layout. Parts are plain strings (paragraphs), { quote: text } or { buttons: [{ label, url, plain }] }.
// Builds the plain text (kept for email apps that show no formatting) and a simple HTML version
// where every link is a button and the long address stays hidden.
var MAROON = '#752A32', INK = '#231F20';

function esc_(t) {
  return String(t == null ? '' : t).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}

function button_(b, i) {
  var solid = i === 0;
  return '<a href="' + esc_(b.url) + '" style="display:inline-block;margin:0 8px 8px 0;padding:12px 22px;border-radius:999px;' +
    'font-family:Helvetica,Arial,sans-serif;font-size:15px;font-weight:600;text-decoration:none;' +
    (solid ? 'background:' + MAROON + ';color:#ffffff;border:2px solid ' + MAROON + ';' : 'background:#ffffff;color:' + MAROON + ';border:2px solid ' + MAROON + ';') +
    '">' + esc_(b.label) + '</a>';
}

function msg_(parts) {
  var text = [], html = [];
  parts.forEach(function (p) {
    if (typeof p === 'string') {
      text.push(p);
      html.push('<p style="margin:0 0 16px;">' + esc_(p).replace(/\n/g, '<br>') + '</p>');
    } else if (p.quote != null) {
      text.push('"' + p.quote + '"');
      html.push('<p style="margin:0 0 16px;padding:12px 16px;border-left:3px solid ' + MAROON + ';background:#f4f4ef;">' + esc_(p.quote).replace(/\n/g, '<br>') + '</p>');
    } else if (p.buttons) {
      text.push(p.buttons.map(function (b) { return (b.plain || b.label) + ': ' + b.url; }).join('\n'));
      html.push('<p style="margin:8px 0 16px;">' + p.buttons.map(button_).join('') + '</p>');
    }
  });
  var htmlBody = '<div style="max-width:560px;font-family:Helvetica,Arial,sans-serif;font-size:15px;line-height:1.5;color:' + INK + ';">' +
    html.join('') + '<!--foot--></div>';
  return { text: text.join('\n\n'), html: htmlBody };
}

function introRow_(id) {
  var t = introTabs_(SpreadsheetApp.getActive()).intros;
  if (t.getLastRow() < 2) return null;
  var ids = t.getRange(2, 1, t.getLastRow() - 1, 1).getValues();
  for (var i = 0; i < ids.length; i++) {
    if (String(ids[i][0]) === id) {
      var r = i + 2;
      var v = t.getRange(r, 1, 1, INTRO_COLS.length).getValues()[0];
      var o = {};
      INTRO_COLS.forEach(function (k, j) { o[k] = v[j]; });
      return { sheet: t, row: r, v: o };
    }
  }
  return null;
}

function setCells_(x, obj) {
  Object.keys(obj).forEach(function (k) { x.sheet.getRange(x.row, INTRO_COLS.indexOf(k) + 1).setValue(obj[k]); });
}

// Called from doPost for each new intro-request (inside the script lock).
function introStart_(sub) {
  var d = sub.data || {};
  var t = introTabs_(SpreadsheetApp.getActive()).intros;
  var nid = String(sub.id || '');
  if (nid && t.getLastRow() > 1) {
    var seen = t.getRange(2, INTRO_COLS.indexOf('Netlify ID') + 1, t.getLastRow() - 1, 1).getValues();
    for (var i = 0; i < seen.length; i++) if (String(seen[i][0]) === nid) return;
  }
  var memberKey = clean_(d['member']);
  var receiver = clean_(d['presenter']) || memberKey;
  var mode = introMode_(sub.msc_context);
  var site = SITE_OK.test(String(sub.msc_base_url || '')) ? String(sub.msc_base_url) : SITE;
  var id = 'I' + Utilities.formatDate(new Date(), 'America/New_York', 'yyMMdd') + '-' + Utilities.getUuid().slice(0, 6);
  var key = Utilities.getUuid().replace(/-/g, '');
  var c = memberKey ? contactFor_(memberKey) : null;
  var status;
  if (!memberKey) status = 'Presenter Series (hello@ handles)';
  else if (!c || !c.email) status = 'No email on file';
  else if (!c.on) status = 'Member has intros off';
  else status = mode === 'off' ? 'Logged (emails off)' : 'Requested';

  var row = INTRO_COLS.map(function () { return ''; });
  var put = function (k, v) { row[INTRO_COLS.indexOf(k)] = v; };
  put('Intro ID', id); put('Requested', new Date(sub.created_at || Date.now())); put('Status', status);
  put('Requester', clean_(d['name'])); put('Requester email', clean_(d['email']));
  put('Receiver', (c && c.name) || receiver); put('Receiver key', memberKey); put('Receiver email', c ? c.email : '');
  put('Note', clean_(d['note'])); put('Page', clean_(d['page'])); put('Emails', mode); put('Netlify ID', nid); put('Key', key); put('Site', site);
  t.insertRowBefore(2);
  t.getRange(2, 1, 1, row.length).setValues([row]);

  if (status === 'Requested') askReceiver_(introRow_(id), false);
  else if (memberKey && mode !== 'off' && status !== 'Logged (emails off)') {
    send_(mode, [HELLO], 'Intro request needs you: ' + clean_(d['name']) + ' to ' + receiver,
      'An introduction request came in for ' + receiver + ', but it could not go out automatically (' + status.toLowerCase() + ').\n\n' +
      'Add or fix their row on the Member contacts tab, then run askAgain with the intro ID ' + id + ', or reply by hand.');
  }
}

function askReceiver_(x, reminder) {
  var v = x.v;
  var subject = (reminder ? 'Reminder: ' : '') + v['Requester'] + ' would like an introduction';
  send_(modeFor_(v['Emails']), [v['Receiver email']], subject, askNote_(v));
}

function askNote_(v) {
  var link = function (a) { return v['Site'] + '/directory/intro/?id=' + encodeURIComponent(v['Intro ID']) + '&k=' + v['Key'] + '&a=' + a; };
  return msg_([
    'Hi ' + first_(v['Receiver']) + ',',
    v['Requester'] + ' found you in the Mind Shift Collective directory and asked for an introduction. Here is their note:',
    { quote: v['Note'] },
    'Would you like us to introduce you?',
    { buttons: [{ label: 'Yes, introduce us', url: link('yes') }, { label: 'No, thanks', url: link('no') }] },
    'If you say yes, we will send one email to you both. Your email address stays private until then. ' +
      'If you say no, we will let ' + first_(v['Requester']) + ' know kindly, without giving a reason.',
    'Mind Shift Collective'
  ]);
}

// Yes or No from /directory/intro/ (through the intro-respond Netlify function).
function introRespond_(sub) {
  var answer = String(sub.answer || '').toLowerCase();
  if (answer !== 'yes' && answer !== 'no') return { ok: false, error: 'bad answer' };
  var lock = LockService.getScriptLock();
  lock.waitLock(20000);
  try {
    var x = introRow_(String(sub.id || ''));
    if (!x || !sub.key || String(x.v['Key']) !== String(sub.key)) return { ok: false, error: 'not found' };
    var v = x.v;
    if (v['Status'] !== 'Requested') return { ok: true, status: String(v['Status']).toLowerCase(), already: true, requester: first_(v['Requester']) };
    var mode = modeFor_(v['Emails']);
    if (answer === 'yes') {
      setCells_(x, { 'Status': 'Accepted', 'Answered': new Date() });
      send_(mode, [v['Requester email'], v['Receiver email']], 'Introduction: ' + v['Requester'] + ' and ' + v['Receiver'], introNote_(v));
    } else {
      setCells_(x, { 'Status': 'Declined', 'Answered': new Date() });
      send_(mode, [v['Requester email']], 'About your introduction request', declineNote_(v));
    }
    return { ok: true, status: answer === 'yes' ? 'accepted' : 'declined', requester: first_(v['Requester']) };
  } finally {
    lock.releaseLock();
  }
}

function introNote_(v) {
  var person = v['Receiver key'] && String(v['Receiver key']).indexOf('company:') !== 0;
  var parts = [
    'Hi ' + first_(v['Requester']) + ' and ' + first_(v['Receiver']) + ',',
    first_(v['Receiver']) + ' said yes, so here is the introduction.',
    first_(v['Requester']) + ', you wrote:',
    { quote: v['Note'] }
  ];
  if (person) parts.push({ buttons: [{ label: 'See ' + first_(v['Receiver']) + "'s profile", plain: first_(v['Receiver']) + "'s directory profile", url: v['Site'] + '/members/' + v['Receiver key'] + '/' }] });
  parts.push('We will leave it to you two from here. A short reply within a day or two keeps things moving. Reply all if you would like us in the loop.');
  parts.push('Mind Shift Collective');
  return msg_(parts);
}

function declineNote_(v) {
  return msg_([
    'Hi ' + first_(v['Requester']) + ',',
    'Thank you for asking for an introduction to ' + v['Receiver'] + '. It will not go ahead this time. ' +
      'That is usually about timing, and it is not a judgment of your request.',
    'You are welcome to look through the directory for other members.',
    { buttons: [{ label: 'Browse the directory', plain: 'The directory', url: v['Site'] + '/directory/' }] },
    'Mind Shift Collective'
  ]);
}

// Daily: one reminder after REMIND_DAYS, then No reply after CLOSE_DAYS.
function closeStaleIntros() {
  if (introMode_() === 'off') return;
  var t = introTabs_(SpreadsheetApp.getActive()).intros;
  if (t.getLastRow() < 2) return;
  var vals = t.getRange(2, 1, t.getLastRow() - 1, INTRO_COLS.length).getValues();
  var now = Date.now(), day = 86400000;
  vals.forEach(function (r, i) {
    if (r[INTRO_COLS.indexOf('Status')] !== 'Requested') return;
    var x = introRow_(String(r[0]));
    var age = (now - new Date(x.v['Requested']).getTime()) / day;
    if (age >= CLOSE_DAYS) {
      setCells_(x, { 'Status': 'No reply', 'Answered': new Date() });
      send_(modeFor_(x.v['Emails']), [x.v['Requester email']], 'About your introduction request', declineNote_(x.v));
    } else if (age >= REMIND_DAYS && !x.v['Reminded']) {
      setCells_(x, { 'Reminded': new Date() });
      askReceiver_(x, true);
    }
  });
}

// From the editor, after fixing a Member contacts row: askAgain('I261217-ab12cd').
function askAgain(id) {
  var x = introRow_(id);
  if (!x) throw new Error('No intro with ID ' + id);
  var c = contactFor_(x.v['Receiver key']);
  if (!c || !c.email || !c.on) throw new Error('Member contacts has no usable row for ' + x.v['Receiver key']);
  var mode = introMode_();
  setCells_(x, { 'Status': mode === 'off' ? 'Logged (emails off)' : 'Requested', 'Receiver': c.name || x.v['Receiver'], 'Receiver email': c.email, 'Emails': mode, 'Requested': new Date() });
  if (mode !== 'off') askReceiver_(introRow_(id), false);
}

// From the editor: sends one sample of each intro email to TEST_EMAIL only, whatever INTRO_EMAILS says.
// The sample buttons point to an intro that does not exist, so pressing them changes nothing.
function previewIntroEmails() {
  var v = {
    'Intro ID': 'PREVIEW', 'Key': 'preview', 'Site': SITE, 'Emails': 'test',
    'Requester': 'Sample Requester', 'Requester email': 'requester@example.com',
    'Receiver': 'Nick Nowak', 'Receiver key': 'nick-nowak', 'Receiver email': 'member@example.com',
    'Note': 'Sample note: I run a clinic in Denver and would love to compare notes on payer contracts.'
  };
  send_('test', [v['Receiver email']], 'Preview 1 of 3: ' + v['Requester'] + ' would like an introduction', askNote_(v));
  send_('test', [v['Requester email'], v['Receiver email']], 'Preview 2 of 3: Introduction: ' + v['Requester'] + ' and ' + v['Receiver'], introNote_(v));
  send_('test', [v['Requester email']], 'Preview 3 of 3: About your introduction request', declineNote_(v));
}

// Listing confirmation: one short email to the person who sent a directory or company listing.
// It goes from this account as "Mind Shift Collective", with hello@ as reply-to and no copy
// (hello@ already gets Netlify's notice of the submission). A failure here never stops the backup row.
function confirmListing_(sub) {
  try {
    var mode = introMode_(sub.msc_context, 'LISTING_EMAILS');
    if (mode === 'off') return;
    var d = sub.data || {};
    var to = clean_(d['email']).toLowerCase();
    if (!/^[^\s@,;]+@[^\s@,;]+\.[a-z]{2,}$/.test(to)) return;
    var site = SITE_OK.test(String(sub.msc_base_url || '')) ? String(sub.msc_base_url) : SITE;
    var c = listingNote_(sub.form_name, d, site);
    sendConfirm_(mode, to, c.subject, c.body);
  } catch (err) {
    Logger.log('Listing confirmation not sent: ' + err);
  }
}

function listingNote_(form, d, site) {
  var name = form === 'company-listing' ? clean_(d['name']) : clean_(d['first_name']);
  var org = clean_(d['organization']) || clean_(d['remove_company_name']);
  var type = clean_(d['request_type']) || 'new';
  var hi = 'Hi ' + first_(name) + ',';
  var reply = 'Need to change something? Just reply to this email with the update. Replies come straight to us at ' + HELLO + '.';
  var sign = 'Mind Shift Collective';
  if (form === 'company-listing') {
    return { subject: 'We got your listing for ' + (org || 'your organization'), body: msg_([hi,
      'Thank you for listing ' + (org || 'your organization') + ' in the Mind Shift Collective directory. We got it.',
      'What happens next: we review every listing by hand, usually within a week, and we will email you when it goes live.',
      reply, sign]) };
  }
  if (type === 'remove') {
    return { subject: 'We got your request to remove a listing', body: msg_([hi,
      'We got your request. We will take it down within 10 business days and email you when it is done.',
      'If you change your mind, or meant something else, just reply to this email.', sign]) };
  }
  if (type === 'update') {
    return { subject: 'We got your directory update', body: msg_([hi,
      'Thank you. We got your update and will make the change by hand, usually within a week. We will email you once it is live.',
      'Anything else to change? Just reply to this email. Replies come straight to us at ' + HELLO + '.', sign]) };
  }
  var parts = [hi, 'Thank you for sending your listing to the Mind Shift Collective directory. We got it.',
    'What happens next: we review every listing by hand, usually within a week, and we will email you when it goes live.'];
  if (clean_(d['list_company']) === 'yes') {
    parts.push('Your organization gets its own page from a short second form. If you have not sent it yet, it takes about two minutes.');
    parts.push({ buttons: [{ label: 'List ' + (org || 'my organization'), plain: 'Company form', url: site + '/directory/submit/company/' }] });
  }
  parts.push(reply, sign);
  return { subject: 'We got your directory listing', body: msg_(parts) };
}

function sendConfirm_(mode, to, subject, m) {
  var opts = { name: 'Mind Shift Collective', replyTo: HELLO };
  if (mode === 'test') {
    var test = PropertiesService.getScriptProperties().getProperty('TEST_EMAIL');
    var meant = '(Test mode. Meant for: ' + to + '.)';
    opts.htmlBody = m.html.replace('<!--foot-->', '<p style="margin:16px 0 0;color:#6b6b6b;font-size:13px;">' + esc_(meant) + '</p>');
    MailApp.sendEmail(test, '[TEST] ' + subject, m.text + '\n\n' + meant, opts);
    return;
  }
  opts.htmlBody = m.html.replace('<!--foot-->', '');
  MailApp.sendEmail(to, subject, m.text, opts);
}

// Run from the editor to see every listing confirmation in the TEST_EMAIL inbox.
function previewListingEmails() {
  var person = { email: 'member@example.com', first_name: 'Sam', organization: 'Sample Clinic', request_type: 'new', list_company: 'yes' };
  var co = { email: 'member@example.com', name: 'Sam Sample', organization: 'Sample Clinic' };
  var n = [listingNote_('directory-listing', person, SITE), listingNote_('company-listing', co, SITE),
    listingNote_('directory-listing', { email: 'member@example.com', first_name: 'Sam', request_type: 'update' }, SITE),
    listingNote_('directory-listing', { email: 'member@example.com', first_name: 'Sam', request_type: 'remove' }, SITE)];
  n.forEach(function (c, i) { sendConfirm_('test', 'member@example.com', 'Preview ' + (i + 1) + ' of ' + n.length + ': ' + c.subject, c.body); });
}
