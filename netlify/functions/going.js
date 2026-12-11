// Serves "I'm going" counts per event ID to /events as JSON.
// Reads the "Going" tab through the same Apps Script web app as EVENT_UPDATES_WEBHOOK_URL
// (GET ?action=going). Only counts of 3 or more are returned, never names or emails.
// Netlify's CDN caches the answer for 10 minutes.

const HEADERS = {
  'Content-Type': 'application/json; charset=utf-8',
  'Cache-Control': 'public, max-age=60',
  'Netlify-CDN-Cache-Control': 'public, s-maxage=600, stale-while-revalidate=3600',
};

export const handler = async () => {
  const base = process.env.EVENT_UPDATES_WEBHOOK_URL;
  if (!base) return { statusCode: 503, headers: HEADERS, body: JSON.stringify({ ok: false }) };
  try {
    const url = new URL(base);
    url.searchParams.set('action', 'going');
    const data = await (await fetch(url, { redirect: 'follow' })).json();
    if (!data.ok || typeof data.counts !== 'object') throw new Error('bad response');
    return { statusCode: 200, headers: HEADERS, body: JSON.stringify({ ok: true, counts: data.counts }) };
  } catch (err) {
    console.error('going counts failed', err);
    return { statusCode: 502, headers: { ...HEADERS, 'Netlify-CDN-Cache-Control': 'no-store' }, body: JSON.stringify({ ok: false }) };
  }
};
