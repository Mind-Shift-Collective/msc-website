// Open data feed of the Presenter Series: /presenter-series/feed.json
// Partners, newsletters and tools can read it. Each talk links back to the series page.
// CORS is opened for this path in netlify.toml so browsers on other sites can fetch it.
// While no talks are published, "talks" is empty (the series page's examples are not included).
import { SITE, SERIES_URL, ORG_TYPES, talks, collections, topicsFrom, publicTalk } from '../../lib/presenters.js';

export function GET() {
  const body = {
    title: 'Mind Shift Collective Presenter Series',
    description: 'Five-minute talks from the people and organizations building the future of mental health and psychedelic medicine. One idea, ten slides, five minutes.',
    home: SERIES_URL,
    feed: `${SITE}/presenter-series/feed.json`,
    embed: `${SITE}/presenter-series/share/`,
    attribution: 'Free to use. Please credit "Mind Shift Collective Presenter Series" and link each talk to its url.',
    updated: new Date().toISOString(),
    status: talks.length ? 'live' : 'first talks in production',
    filters: {
      organizationTypes: ORG_TYPES.map(({ slug, label }) => ({ slug, label })),
      topics: topicsFrom(talks),
      collections: collections.filter((c) => !c.example && c.listed).map(({ slug, name }) => ({ slug, name })),
    },
    count: talks.length,
    talks: talks.map(publicTalk),
  };
  return new Response(JSON.stringify(body, null, 2), {
    headers: { 'Content-Type': 'application/json; charset=utf-8' },
  });
}
