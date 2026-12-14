// Calendar subscribe feed with every event: /events/calendar.ics
// People add it once in Google, Apple or Outlook calendar and new events appear on their own.
import events from '../../data/events.json';
import { byDate } from '../../lib/feed.js';
import { buildIcs, icsResponse } from '../../lib/ics.js';

export function GET() {
  return icsResponse(buildIcs([...events].sort(byDate), 'Mind Shift Collective events'));
}
