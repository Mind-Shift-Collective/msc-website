// Builds an iCalendar (.ics) subscribe feed from events. All-day events, end date exclusive.
import { SITE, eventUrl, typeLabel } from './feed.js';

const esc = (s) => String(s).replace(/\\/g, '\\\\').replace(/;/g, '\;').replace(/,/g, '\\,').replace(/\r?\n/g, '\\n');
const day = (iso) => iso.replaceAll('-', '');
const dayAfter = (iso) => { const d = new Date(iso + 'T00:00:00Z'); d.setUTCDate(d.getUTCDate() + 1); return d.toISOString().slice(0, 10); };

// Lines longer than 75 bytes are folded, as the format requires.
const fold = (line) => {
  const bytes = new TextEncoder().encode(line);
  if (bytes.length <= 75) return line;
  const out = [];
  let cur = '';
  let len = 0;
  for (const ch of line) {
    const n = new TextEncoder().encode(ch).length;
    if (len + n > (out.length ? 74 : 75)) { out.push(cur); cur = ''; len = 0; }
    cur += ch; len += n;
  }
  out.push(cur);
  return out.join('\r\n ');
};

export function buildIcs(list, name) {
  const stamp = new Date().toISOString().replace(/[-:]/g, '').slice(0, 15) + 'Z';
  const lines = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//Mind Shift Collective//Events calendar//EN',
    'CALSCALE:GREGORIAN',
    'METHOD:PUBLISH',
    `X-WR-CALNAME:${esc(name)}`,
    `X-WR-CALDESC:${esc(`Psychedelic and mental health events, curated by Mind Shift Collective. ${SITE}/events/`)}`,
    'REFRESH-INTERVAL;VALUE=DURATION:PT12H',
    'X-PUBLISHED-TTL:PT12H',
  ];
  for (const e of list.filter((x) => x.start)) {
    const url = eventUrl(e);
    const where = [e.venue, e.city].filter(Boolean).join(', ');
    const desc = [e.focus, e.dateNote, `${typeLabel(e.category)} · ${e.format}`, `Details: ${url}`, 'Listed by Mind Shift Collective'].filter(Boolean).join('\n\n');
    lines.push(
      'BEGIN:VEVENT',
      `UID:${e.id}@mindshiftcollective.net`,
      `DTSTAMP:${stamp}`,
      `DTSTART;VALUE=DATE:${day(e.start)}`,
      `DTEND;VALUE=DATE:${day(dayAfter(e.end || e.start))}`,
      `SUMMARY:${esc(e.name)}`,
      where ? `LOCATION:${esc(where)}` : '',
      `DESCRIPTION:${esc(desc)}`,
      `URL:${url}`,
      `CATEGORIES:${esc(typeLabel(e.category))}`,
      'TRANSP:TRANSPARENT',
      'END:VEVENT',
    );
  }
  lines.push('END:VCALENDAR');
  return lines.filter(Boolean).map(fold).join('\r\n') + '\r\n';
}

export const icsResponse = (body) => new Response(body, { headers: { 'Content-Type': 'text/calendar; charset=utf-8' } });
