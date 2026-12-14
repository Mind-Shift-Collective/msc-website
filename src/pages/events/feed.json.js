// Open data feed of the events calendar: /events/feed.json
// Other sites, newsletters and tools can read it. Each event links back to its MSC page.
// CORS is opened for this path in netlify.toml so browsers on other sites can fetch it.
import events from '../../data/events.json';
import { SITE, byDate, publicEvent } from '../../lib/feed.js';

export function GET() {
  const body = {
    title: 'Mind Shift Collective events calendar',
    description: 'Psychedelic and mental health conferences and gatherings, curated by Mind Shift Collective.',
    home: `${SITE}/events/`,
    feed: `${SITE}/events/feed.json`,
    calendar: `${SITE}/events/calendar.ics`,
    embed: `${SITE}/events/share/`,
    submit: `${SITE}/events/organizers/?type=new`,
    attribution: 'Free to use. Please credit "Mind Shift Collective" and link each event to its url.',
    updated: new Date().toISOString(),
    count: events.length,
    events: [...events].sort(byDate).map(publicEvent),
  };
  return new Response(JSON.stringify(body, null, 2), {
    headers: { 'Content-Type': 'application/json; charset=utf-8' },
  });
}
