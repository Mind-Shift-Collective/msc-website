// Serves the published webinars to /events/webinars as JSON.
// Reads the "Webinars" tab of the "MSC Event Organizer Updates" sheet through
// the same Apps Script web app as EVENT_UPDATES_WEBHOOK_URL (GET ?action=webinars).
// Netlify's CDN caches the answer for 10 minutes, so most page views never call
// the script. Publishing a webinar in the sheet needs no site rebuild.

const HEADERS = {
  'Content-Type': 'application/json; charset=utf-8',
  'Cache-Control': 'public, max-age=60',
  'Netlify-CDN-Cache-Control': 'public, s-maxage=600, stale-while-revalidate=3600',
};

export const handler = async () => {
  const base = process.env.EVENT_UPDATES_WEBHOOK_URL;
  if (!base) return { statusCode: 503, headers: HEADERS, body: JSON.stringify({ ok: false, error: 'not configured' }) };
  try {
    const url = new URL(base);
    url.searchParams.set('action', 'webinars');
    const res = await fetch(url, { redirect: 'follow' });
    const data = await res.json();
    if (!data.ok || !Array.isArray(data.webinars)) throw new Error('bad response');
    return { statusCode: 200, headers: HEADERS, body: JSON.stringify({ ok: true, webinars: data.webinars }) };
  } catch (err) {
    console.error('webinars feed failed', err);
    return { statusCode: 502, headers: { ...HEADERS, 'Netlify-CDN-Cache-Control': 'no-store' }, body: JSON.stringify({ ok: false, error: 'unavailable' }) };
  }
};
