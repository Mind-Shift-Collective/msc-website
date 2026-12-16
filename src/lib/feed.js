// Shared pieces for the shareable calendar: the JSON data feed, the calendar
// subscribe feeds (.ics) and the embed widget all describe events the same way.
import { audiencesFor } from './audiences.js';

export const SITE = 'https://www.mindshiftcollective.net';

// Event types as the sheet stores them, with the names shown on the site and a short
// value for URLs (?type=psychedelic) and feed file names.
export const TYPES = [
  { value: 'Psychedelic', label: 'Psychedelic', slug: 'psychedelic' },
  { value: 'Psychedelic + mental health', label: 'Psychedelic & Mental Health', slug: 'psychedelic-mental-health' },
  { value: 'Mental & behavioral health', label: 'Mental & Behavioral Health', slug: 'mental-health' },
];
export const typeBySlug = (slug) => TYPES.find((t) => t.slug === slug);
export const typeLabel = (value) => TYPES.find((t) => t.value === value)?.label || value;
export const typeSlug = (value) => TYPES.find((t) => t.value === value)?.slug || '';

export const REGION_ORDER = ['United States', 'Canada', 'Europe', 'Israel', 'Latin America', 'Asia-Pacific', 'Africa', 'Online'];
// Regions offered in the filters even when no event is listed there yet.
export const ALWAYS_REGIONS = ['Israel'];
export const regionsFor = (events) => REGION_ORDER.filter((r) => ALWAYS_REGIONS.includes(r) || events.some((e) => e.region === r));
export const FORMATS = ['In person', 'Online', 'Hybrid'];

export const eventUrl = (e) => `${SITE}/events/${e.id}/`;

// Dated events first, by start date; then events with dates to be announced.
export const byDate = (a, b) => {
  if (!a.start || !b.start) return a.start ? -1 : b.start ? 1 : a.name.localeCompare(b.name);
  return a.start.localeCompare(b.start) || (a.end || a.start).localeCompare(b.end || b.start) || a.name.localeCompare(b.name);
};

// One event as the public feeds share it. Only fields that are already on the public
// event pages; nothing from "I'm going" sign-ups.
export const publicEvent = (e) => ({
  id: e.id,
  name: e.name,
  url: eventUrl(e),
  website: e.affiliate || e.website || null,
  start: e.start || null,
  end: e.end || e.start || null,
  dateNote: e.dateNote || null,
  city: e.city || null,
  venue: e.venue || null,
  region: e.region || null,
  format: e.format || null,
  type: typeLabel(e.category),
  topics: e.topic || null,
  organizer: e.org || null,
  audiences: audiencesFor(e),
  summary: e.focus || null,
  about: e.about || null,
  price: e.price || null,
  free: Boolean(e.free),
  confirmedByOrganizer: e.verified || null,
});
