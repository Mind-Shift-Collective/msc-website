// sitemap.xml, built at deploy time so every event page is listed without hand edits.
// Only pages that are public on the real domain during the soft launch belong here.
import events from '../data/events.json';
import builder from '../data/builder-series.json';

const SITE = 'https://www.mindshiftcollective.net';
const today = new Date().toISOString().slice(0, 10);
const builderLastmod = builder.map((b) => b.date).sort().pop() || today;

export function GET() {
  const pages = [
    { loc: '/', lastmod: '2026-11-23' },
    { loc: '/privacy', lastmod: '2026-11-23' },
    { loc: '/about/', lastmod: '2026-12-16' },
    { loc: '/events/', lastmod: today },
    { loc: '/events/webinars/', lastmod: today },
    { loc: '/events/badge/', lastmod: '2026-12-14' },
    { loc: '/events/share/', lastmod: '2026-12-14' },
    { loc: '/events/partner/', lastmod: '2026-12-16' },
    { loc: '/five-minute-shifts/share/', lastmod: '2026-12-18' },
    { loc: '/events/psychedelic-science-2027/', lastmod: today },
    { loc: '/directory/submit/', lastmod: '2026-12-14' },
    { loc: '/builder-series/', lastmod: builderLastmod },
    // Upcoming and undated events only. Past event pages stay up but are marked noindex.
    ...events
      .filter((e) => !e.start || (e.end || e.start) >= today)
      .map((e) => ({ loc: `/events/${e.id}/`, lastmod: e.verified || today })),
  ];
  const body = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${pages.map((p) => `  <url><loc>${SITE}${p.loc}</loc><lastmod>${p.lastmod}</lastmod></url>`).join('\n')}
</urlset>
`;
  return new Response(body, { headers: { 'Content-Type': 'application/xml' } });
}
