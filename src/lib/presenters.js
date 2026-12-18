// Shared pieces for the shareable Five-Minute Shifts: the JSON feed, the embed widget and
// its builder all describe talks the same way. Talks live in src/data/presenter-talks.json.
import data from '../data/presenter-talks.json';
import { SITE } from './feed.js';

export { SITE };
export const SERIES_URL = `${SITE}/five-minute-shifts/`;

// Kinds of organization a viewer can filter by. A talk can be more than one
// (a nonprofit doing policy work is both). Set them with "orgTypes" in the data.
export const ORG_TYPES = [
  { slug: 'nonprofit', label: 'Nonprofits', one: 'Nonprofit' },
  { slug: 'company', label: 'Companies', one: 'Company' },
  { slug: 'clinic', label: 'Clinics & practices', one: 'Clinic' },
  { slug: 'research', label: 'Research', one: 'Research' },
  { slug: 'policy', label: 'Advocacy & policy', one: 'Advocacy & policy' },
  { slug: 'education', label: 'Education & training', one: 'Education' },
  { slug: 'funder', label: 'Funders', one: 'Funder' },
];
export const orgTypeOne = (slug) => ORG_TYPES.find((t) => t.slug === slug)?.one || slug;
export const orgTypeLabel = (slug) => ORG_TYPES.find((t) => t.slug === slug)?.label || slug;

export const slugify = (s = '') => String(s).toLowerCase().replace(/&/g, ' and ').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
const initialsOf = (name = '') => name.replace(/,.*$/, '').replace(/^(Dr|Mr|Ms|Mrs)\.?\s+/i, '').split(/\s+/).filter(Boolean).slice(0, 2).map((w) => w[0]).join('').toUpperCase();
const list = (v) => (Array.isArray(v) ? v : v ? [v] : []);
export const videoIdOf = (url = '') => {
  const m = String(url).match(/(?:v=|youtu\.be\/|shorts\/|embed\/|live\/)([\w-]{11})/) || String(url).match(/^([\w-]{11})$/);
  return m ? m[1] : '';
};

// Organization types: what the data says, or a fair guess from "stage" when it says nothing.
const typesOf = (t) => {
  const set = list(t.orgTypes || t.orgType).map(slugify).filter((s) => ORG_TYPES.some((o) => o.slug === s));
  if (set.length) return set;
  const stage = String(t.stage || '').toLowerCase();
  if (stage.includes('nonprofit') || stage.includes('non-profit')) return ['nonprofit'];
  if (stage.includes('clinic') || stage.includes('practice')) return ['clinic'];
  if (/seed|series|growth|bootstrapped|revenue|company/.test(stage)) return ['company'];
  return [];
};

// Topics: the talk's lens plus any "topics" it lists.
const topicsOf = (t) => [...new Set([...list(t.lens), ...list(t.topics)].map((x) => String(x).trim()).filter(Boolean))];

// One talk as the widget and the feed use it. Only fields already shown on the series page.
export function normalize(t, { example = false } = {}) {
  const id = t.slug || slugify(t.title);
  const videoId = videoIdOf(t.youtube);
  return {
    id,
    example,
    title: t.title || '',
    person: t.person || '',
    role: t.role || '',
    org: t.org || '',
    location: t.location || '',
    month: t.month || '',
    season: t.season || 'S01',
    tagline: t.tagline || '',
    offer: t.offer || '',
    offers: list(t.offers),
    orgTypes: typesOf(t),
    topics: topicsOf(t),
    collections: list(t.collections).map(slugify),
    featured: Boolean(t.featured),
    videoId,
    youtube: videoId ? `https://www.youtube.com/watch?v=${videoId}` : '',
    thumbnail: videoId ? `https://i.ytimg.com/vi/${videoId}/hqdefault.jpg` : '',
    hero: t.hero || (t.org || '').split(/\s+/)[0],
    initials: t.initials || initialsOf(t.person || t.org),
    color: t.bg || '',
    image: t.image || '',
    website: t.website || '',
    linkedin: t.linkedin || '',
    member: t.member || '',
    url: `${SERIES_URL}#${id}`,
  };
}

export const talks = (data.talks || []).map((t) => normalize(t));
export const examples = (data.examples || []).map((t) => normalize(t, { example: true }));
export const hasTalks = talks.length > 0;

// Named groups, for example a fund's portfolio, so a partner can show only its own organizations.
// Defined in "collections" in the data; a talk joins one by listing its slug in its own "collections".
const registry = data.collections || {};
export const collections = Object.entries(registry)
  .filter(([k]) => !k.startsWith('_'))
  .map(([slug, c]) => ({ slug: slugify(slug), name: c.name || slug, example: Boolean(c.example), listed: c.listed !== false, url: c.url || '' }));
export const collectionName = (slug) => collections.find((c) => c.slug === slug)?.name || slug;

// Topics actually used, most used first, for the builder's filter list.
export const topicsFrom = (items) => {
  const n = new Map();
  for (const t of items) for (const x of t.topics) n.set(x, (n.get(x) || 0) + 1);
  return [...n.entries()].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0])).map(([x]) => x);
};

// Who a card names when no speaker is confirmed yet.
export const TBA = 'Speaker to be announced';
export const speakerOf = (t) => t.person || TBA;

// "Request an introduction": the same email to MSC as on member profiles. MSC makes the
// introduction, so presenters' own addresses stay private. extra adds a line, such as where it was found.
export function introMail(t, extra = '') {
  const who = t.person ? `${t.person}${t.org ? ` (${t.org})` : ''}` : t.org;
  const subject = `Introduction request: ${who}`;
  const body = `Hi MSC,\n\nI'd like an introduction to ${who}, about the Five-Minute Shift "${t.title}".\n\nWho I am:\n\nWhat I'd like to talk about:\n${extra ? `\n${extra}\n` : ''}`;
  return `mailto:hello@mindshiftcollective.net?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
}

// Public feed shape (no colors or layout hints).
export const publicTalk = (t) => ({
  id: t.id,
  title: t.title,
  presenter: t.person,
  role: t.role || null,
  organization: t.org,
  organizationTypes: t.orgTypes.map((s) => ({ slug: s, label: orgTypeLabel(s) })),
  topics: t.topics,
  collections: t.collections,
  location: t.location || null,
  month: t.month || null,
  season: t.season,
  tagline: t.tagline || null,
  offer: t.offer || null,
  offers: t.offers,
  website: t.website || null,
  video: t.youtube || null,
  thumbnail: t.thumbnail || null,
  url: t.url,
});
