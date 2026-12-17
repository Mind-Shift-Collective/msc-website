// Yes or No to a member introduction, from /directory/intro/.
// The member's email has links to that page; the page asks them to confirm, then POSTs here,
// so an email scanner that opens links can never answer for them. This function only passes
// the answer to the "MSC Directory Submissions" Apps Script (docs/apps-script/directory-submissions.gs),
// which checks the intro's secret key, updates its row on the Intros tab and sends the emails.
//
// Environment variable in Netlify (kept out of this public repo):
//   DIRECTORY_WEBHOOK_URL = directory backup script URL, including ?token=...

const ok = (body, status = 200) => ({ statusCode: status, headers: { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' }, body: JSON.stringify(body) });

export const handler = async (event) => {
  if (event.httpMethod !== 'POST') return ok({ ok: false, error: 'method' }, 405);
  let b;
  try { b = JSON.parse(event.body || '{}'); } catch { return ok({ ok: false, error: 'bad body' }, 400); }
  const id = String(b.id || '');
  const key = String(b.key || '');
  const answer = String(b.answer || '').toLowerCase();
  if (!/^I\d{6}-[0-9a-f]{6}$/i.test(id) || !/^[0-9a-f]{32}$/i.test(key) || !['yes', 'no'].includes(answer)) {
    return ok({ ok: false, error: 'not found' }, 400);
  }
  const url = process.env.DIRECTORY_WEBHOOK_URL;
  if (!url) {
    console.error('DIRECTORY_WEBHOOK_URL is not set; intro answer not recorded.');
    return ok({ ok: false, error: 'not set up' }, 503);
  }
  try {
    const res = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action: 'intro-respond', id, key, answer }),
      redirect: 'follow',
    });
    const data = JSON.parse(await res.text());
    return ok({ ok: !!data.ok, status: data.status || '', already: !!data.already, requester: data.requester || '', error: data.error || '' });
  } catch (err) {
    console.error('Intro answer failed', err);
    return ok({ ok: false, error: 'failed' }, 502);
  }
};
