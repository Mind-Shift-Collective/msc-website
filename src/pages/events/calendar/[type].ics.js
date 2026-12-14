// One subscribe feed per event type: /events/calendar/psychedelic.ics and so on.
import events from '../../../data/events.json';
import { TYPES, byDate } from '../../../lib/feed.js';
import { buildIcs, icsResponse } from '../../../lib/ics.js';

export function getStaticPaths() {
  return TYPES.map((t) => ({ params: { type: t.slug }, props: { t } }));
}

export function GET({ props }) {
  const { t } = props;
  const list = events.filter((e) => e.category === t.value).sort(byDate);
  return icsResponse(buildIcs(list, `MSC events: ${t.label}`));
}
