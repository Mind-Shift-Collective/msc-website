// Hearts on Five-Minute Shifts talks (the series page and the embeddable widget).
//   GET  /.netlify/functions/talk-hearts            -> { ok, counts: { talkId: n } }
//   POST /.netlify/functions/talk-hearts {id, on}   -> { ok, id, count, on }
//
// Stored in Netlify Blobs (built into Netlify, nothing to set up). Each heart is one small
// entry, v/<talk id>/<visitor code>, so a count is the number of entries for that talk.
// The visitor code is a one-way hash of the visitor's IP address and browser, mixed with a
// random secret kept in the store, so the same visitor counts once per talk and no IP
// address is ever stored. Deploy previews use their own store, so tests never touch
// the real counts.
//
// Spam limits: only ids of talks on the site are accepted, posts must come from an MSC
// page (the series page or the widget, which runs on MSC's own domain inside the iframe),
// and one visitor can change at most 30 hearts an hour. Netlify's CDN caches the counts
// for a minute, so page views barely run the function.
import { getStore } from '@netlify/blobs';
import { createHash, randomBytes } from 'node:crypto';
import data from '../../src/data/presenter-talks.json';

const slugify = (s = '') => String(s).toLowerCase().replace(/&/g, ' and ').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
const IDS = new Set([...(data.talks || []), ...(data.examples || [])].map((t) => t.slug || slugify(t.title)).filter(Boolean));
const HOSTS = new Set(['www.mindshiftcollective.net', 'mindshiftcollective.net', 'mind-shift-collective.netlify.app']);
const PER_HOUR = 30;

const json = (body, status = 200, headers = {}) =>
  new Response(JSON.stringify(body), { status, headers: { 'Content-Type': 'application/json; charset=utf-8', ...headers } });
const sha = (s) => createHash('sha256').update(s).digest('hex').slice(0, 32);

// Same site only: the real domain, the Netlify domain and its deploy previews.
const fromMsc = (req) => {
  const origin = req.headers.get('origin') || req.headers.get('referer') || '';
  try {
    const host = new URL(origin).host;
    return HOSTS.has(host) || /--mind-shift-collective\.netlify\.app$/.test(host);
  } catch {
    return false;
  }
};

const countFor = async (store, id) => (await store.list({ prefix: `v/${id}/` })).blobs.length;

export default async (req, context) => {
  const production = context?.deploy?.context === 'production';
  const store = getStore({ name: production ? 'talk-hearts' : 'talk-hearts-preview', consistency: 'strong' });

  if (req.method === 'GET') {
    try {
      const { blobs } = await store.list({ prefix: 'v/' });
      const counts = {};
      for (const b of blobs) {
        const id = b.key.split('/')[1];
        if (IDS.has(id)) counts[id] = (counts[id] || 0) + 1;
      }
      return json({ ok: true, counts }, 200, {
        'Cache-Control': 'public, max-age=30',
        'Netlify-CDN-Cache-Control': 'public, s-maxage=60, stale-while-revalidate=300',
      });
    } catch (err) {
      console.error('talk hearts read failed', err);
      return json({ ok: false }, 502, { 'Cache-Control': 'no-store' });
    }
  }

  if (req.method !== 'POST') return json({ ok: false }, 405, { Allow: 'GET, POST' });
  if (!fromMsc(req)) return json({ ok: false, error: 'origin' }, 403);

  let body;
  try {
    body = await req.json();
  } catch {
    return json({ ok: false, error: 'body' }, 400);
  }
  const id = String(body?.id || '');
  const on = body?.on !== false;
  if (!IDS.has(id)) return json({ ok: false, error: 'talk' }, 400);

  try {
    // A random secret, made once per store, so the visitor codes can't be worked back to an IP address.
    let salt = await store.get('meta/salt');
    if (!salt) {
      salt = randomBytes(24).toString('hex');
      await store.set('meta/salt', salt, { onlyIfNew: true }).catch(() => {});
      salt = (await store.get('meta/salt')) || salt;
    }
    const ip = context?.ip || req.headers.get('x-nf-client-connection-ip') || 'unknown';
    const who = sha(`${salt}|${ip}|${req.headers.get('user-agent') || ''}`);

    // Rate limit: changes per visitor per hour.
    const hour = new Date().toISOString().slice(0, 13).replace(/\D/g, '');
    const rateKey = `r/${hour}/${who}`;
    const used = Number((await store.get(rateKey)) || 0);
    if (used >= PER_HOUR) return json({ ok: false, error: 'slow down', count: await countFor(store, id) }, 429);
    await store.set(rateKey, String(used + 1));

    const key = `v/${id}/${who}`;
    if (on) await store.set(key, '1');
    else await store.delete(key);
    return json({ ok: true, id, on, count: await countFor(store, id) }, 200, { 'Cache-Control': 'no-store' });
  } catch (err) {
    console.error('talk hearts write failed', err);
    return json({ ok: false }, 502, { 'Cache-Control': 'no-store' });
  }
};
