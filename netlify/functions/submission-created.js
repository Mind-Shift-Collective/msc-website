// Runs automatically on every verified Netlify Forms submission.
// Forwards two forms to Google Apps Script web apps:
// - join-request: the script that writes the "MSC Member Applications" sheet.
//   Replaces the outgoing webhook, which Netlify disabled because Apps Script
//   answers with a redirect (counted as a failure).
// - event-update: the script bound to the "MSC Event Organizer Updates" sheet,
//   which adds a row and saves any uploaded files to Google Drive.
// - event-suggestion: the "drop a link" form on /events; same script and sheet.
// - event-going: "I'm going" on /events; same script, Going tab.
// - directory-listing, company-listing, intro-request: the script bound to the
//   "MSC Directory Submissions" sheet, which keeps a backup row of each one
//   (docs/apps-script/directory-submissions.gs). Netlify's Forms page and the
//   hello@ email stay the working copy; the sheet is the backup.
//
// Environment variables in Netlify (kept out of this public repo):
//   SHEET_WEBHOOK_URL          = join-request script URL, including ?token=...
//   EVENT_UPDATES_WEBHOOK_URL  = event-update script URL, including ?token=...
//   DIRECTORY_WEBHOOK_URL      = directory backup script URL, including ?token=...

const TARGETS = {
  'join-request': 'SHEET_WEBHOOK_URL',
  'event-update': 'EVENT_UPDATES_WEBHOOK_URL',
  'event-suggestion': 'EVENT_UPDATES_WEBHOOK_URL',
  'event-going': 'EVENT_UPDATES_WEBHOOK_URL',
  'directory-listing': 'DIRECTORY_WEBHOOK_URL',
  'company-listing': 'DIRECTORY_WEBHOOK_URL',
  'intro-request': 'DIRECTORY_WEBHOOK_URL',
};

export const handler = async (event) => {
  let payload;
  try {
    payload = JSON.parse(event.body || '{}').payload || {};
  } catch (err) {
    console.error('Could not parse submission body', err);
    return { statusCode: 200, body: 'skipped: bad body' };
  }

  const envName = TARGETS[payload.form_name];
  if (!envName) return { statusCode: 200, body: 'skipped: ' + payload.form_name };

  const url = process.env[envName];
  if (!url) {
    console.error(`${envName} is not set; ${payload.form_name} submission not sent to its sheet.`);
    return { statusCode: 200, body: 'skipped: no ' + envName };
  }

  try {
    const res = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      // The directory script uses these two for member intros: a deploy preview never emails real
      // people, and the Yes and No links point back at the site the request came from.
      body: JSON.stringify(envName === 'DIRECTORY_WEBHOOK_URL'
        ? { ...payload, msc_context: process.env.CONTEXT || '', msc_base_url: (process.env.CONTEXT === 'production' ? process.env.URL : process.env.DEPLOY_PRIME_URL) || '' }
        : payload),
      redirect: 'follow',
    });
    const text = await res.text();
    console.log('Sheet response', payload.form_name, res.status, text.slice(0, 200));
  } catch (err) {
    console.error('Sheet request failed', payload.form_name, err);
  }

  // Always 200 so Netlify never retries (the scripts de-duplicate anyway).
  return { statusCode: 200, body: 'ok' };
};
