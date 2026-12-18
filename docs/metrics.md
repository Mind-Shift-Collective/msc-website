# Site metrics (Umami)

The site counts visits and clicks with Umami Cloud (the MSC account). It is cookieless and only counts on the real domain, so deploy previews never show up.

- Page views and where visits came from: Umami, Websites, mindshiftcollective.net.
- Clicks and sends: the Events tab. Each event below has properties you can break it down by (for example `member` or `asset`).
- Campaign tags: the UTM report. Links we hand out carry `utm_source`, `utm_medium` and `utm_campaign`, so a visit shows where it came from even without a click event.

## Events by arm of the site

### Members and the directory
| Event | Properties | Where |
|---|---|---|
| Directory member open | member | A card on /directory |
| Directory add listing | kind (person, company, update) | Buttons on /directory |
| Directory form step | step (Start, You, Organization, Your listing, Work and links, Video intro, Membership, Review and send), n, of | Each move between stages of /directory/submit/ (Next, Back, Edit). Shows where people stop |
| Directory form shared | via (gmail, email-app) | "Email with Gmail" and "Other email app" in the Share this form box on /directory/submit/ |
| Member link | member, link (linkedin, website, company, highlight, other) | A member page |
| Member intro request | member, from (directory or profile) | "Request an introduction" opened on a directory card or member page |
| Member intro sent | member, from | The introduction request form was sent (goes to hello@ as "[MSC Directory] Introduction request") |
| Member save contact | member | "Save contact" on a member page |
| Member share | member, network (linkedin, x, facebook, copy-link, phone), from (profile, kit) | Share buttons on a member page or kit |
| Member kit open | member | "Get your member kit" link on a member page |
| Kit download | member, asset (linkedin-banner-light/dark, video-background-light/dark, qr-card, qr-code, social-card, social-card-baseball/backstage/whimsy/rx, social-card-wide) | Download buttons on /members/&lt;slug&gt;/kit/ |
| Kit card style | member, style (fieldguide, baseball, backstage, whimsy, rx) | Card style buttons on the kit's social card |
| Kit signature copied | member | "Copy signature" on the kit |
| Kit video add | member | "Add a video intro" on the kit, when the member has no video yet |
| Kit video link copied | member | "Copy video link" on the kit |
| Kit video open | member | "Watch on YouTube" on the kit |
| Kit badge open | member | "Member badge" link on the kit |
| Badge code copied | member, style | /directory/badge/ |
| Badge link copied | member | /directory/badge/ |
| Kit printed cards | member | "Tell us if you would" link under the QR card on the kit, to /cards/ |
| Cards teaser jump | | "I'd want these" button at the top of /cards/ |
| Cards interest sent | option (My own cards, The collective deck, Both), quantity, nfc (yes, no) | The "Would you want them?" form on /cards/ (Netlify form card-interest; also counted as Thank you page, from: cards) |

### Site-wide links (every page)
One listener in src/layouts/Base.astro. Every event carries `page` (the path), `where` (header, footer, page) and `label` (the link text).

| Event | Extra properties | Where |
|---|---|---|
| Outbound link | site (host, no www), url (host and path) | Any click to another website. Counts every one, also clicks a more specific event already counts (for example Conference website), so it is the total of people leaving for another site |
| Email link | | Any mailto link, such as hello@ in the footer |
| Join link | | Any link to /join, including the logo in the header |

Mark a link with `data-no-track` on it or a parent to leave it out.

### Builder Series
| Event | Properties | Where |
|---|---|---|
| Builder Series session | session (slug), link (poster, view), post (yes when the session has its own LinkedIn post, no when the poster goes to the company page) | Poster or "View on LinkedIn" on a session card |
| Builder Series follow | | "Follow on LinkedIn" above the sessions |
| Builder Series archive | | "See the full MSC Live Events Archive" |

### Join
| Event | Properties | Where |
|---|---|---|
| Join form started | field (the first field touched) | First typing or tick in the /join form, once per visit. Read with page views of /join and Thank you page (from: join) to see how many start and how many send |

### Forms and contributions
| Event | Properties | Where |
|---|---|---|
| Thank you page | from (join, newsletter, cards, directory, directory-company, directory-remove, pitch, brief, consent, reminder, going, suggest, organizer, nomination, contribution) | /thank-you, which every form and the Stripe contribution link return to |
| Contribute click | from (footer, presenter-series, presenter-why) | Contribute buttons |

### Events calendar
Every conference event carries the same three properties, so any of them can be read per conference:
`conference` (its name), `id` (its page slug) and `from` (calendar, event page, similar events, ps27 week, embed).

| Event | Extra properties | Where |
|---|---|---|
| Conference page | site (embed only) | Conference name or Details link on /events, a similar event on an event page, the PS27 week, a partner site's embed |
| Conference website | affiliate (yes, no) | "Event website" on /events, an event page or the PS27 week, and the official PS27 links |
| Conference add to calendar | calendar (Google Calendar, Outlook, Apple or other) | "Add to calendar" menu on /events and event pages |
| Conference I'm going | | "I'm going" button (not counted again for people already going) |
| Conference going signup | | The "I'm going" email form was sent |
| Conference details | | "Details" opened on a card on /events (closing isn't counted) |
| Conference listing update | | "Check or update this listing" on an event page |
| Conference badge open | | "Get a badge" on an event page |
| Conference PS27 week | | "Plan the whole week" link on PS27 event pages |
| Event badge copied | conference, id, what (code, link, image), style | /events/badge/ (conference is "whole calendar" when no event is picked) |
| Organizer form sent | mode (update, new, webinar), conference and id (updates), site (link sent for a new event or webinar), listing (correct or needs changes) | /events/organizers/ |
| Event add listing | kind (conference, webinar, ps27 side event) | "Add your conference/webinar" and "Add your side event" links |
| Event suggestion open | kind | "Drop us the link" opened on /events, /events/webinars or the PS27 week |
| Event suggestion sent | kind, site (the suggested link's website) | That form was sent |
| Calendar filter | filter (region, format, audience, type, free only, show past, month, clear), value, results | Filters and month tiles on /events |
| Calendar search | query (lower case, first 60 characters), results | Search box on /events, counted once the visitor stops typing |
| Calendar footer link | link (embed, subscribe, feed) | "Share it" line at the bottom of /events |
| Webinar register | webinar, host | "Register" on /events/webinars |
| Webinar add to calendar | webinar, host, calendar | "Add to calendar" on /events/webinars |
| Webinar recording | webinar, host | "Watch recording" on /events/webinars |

Sharing and embedding the calendar: Calendar subscribe (calendar, feed), Calendar builder start (hero button), Calendar builder step (step, from the Next links or the phone bar: from=mobile-bar), Calendar builder preview (phone bar Preview button, from=mobile-bar), Calendar builder preview close, Calendar embed code copied, Calendar embed link (link, site), Calendar embed view (site, filters, events) on /events/share/ and the embed; Partner kit download (asset: partner-badge-light, partner-badge-dark, logo, logo-white, mark, mark-white), Partner kit copied (field: name, link, short, long) and Partner badge copied (what: code, link) on /events/partner/.

Click tracking for conference cards lives in src/components/ClickTracker.astro: wrap a conference in an element with `data-event-id`, `data-event-name` and `data-event-from`, and mark each link with `data-click` (page, website, going, calendar, details, update, badge, week).

Not countable in Umami: people who subscribe to the .ics feeds keep fetching them from their calendar app, and those fetches don't run our page, so only the subscribe click is counted.

### Reading results per conference
- Which conferences get attention: Events, then the Properties tab. Pick an event (for example "Conference website" or "Conference add to calendar") and the property `conference`. The table counts each conference.
- Everything about one conference: on the website's main view or the Events page, add a filter on the event property `conference` (or `id`) equal to that conference. Page views of its page are under Pages, path /events/&lt;id&gt;/.
- Where visits came from: the UTM report and Referrers. Embeds show utm_medium=embed with the partner's site as utm_source; badges show utm_source=badge with the conference id as utm_campaign.
- What people look for: Properties for "Calendar search" (query) and "Calendar filter" (filter, value). A search with results 0 is a conference we may be missing.
- What people add: Properties for "Event suggestion sent" (site) and "Organizer form sent" (mode, conference).
- Saved views: a filter can be saved as a segment and reused, and a board (Umami's dashboards) can hold several of these tables on one page.

### Five-Minute Shifts (was Presenter Series; event names still start with "Presenter")
Presenter talk play, Presenter talk share, Presenter intro request, Presenter intro sent, Presenter welcome view, Presenter welcome click, Presenter embed code copied, Presenter embed link, Presenter embed view.

## Campaign tags (UTM)
| Link | utm_source | utm_medium | utm_campaign |
|---|---|---|---|
| Member QR code (kit card and plain code) | qr | print | member-kit |
| "Member profile" link in the email signature | email_signature | email | member-kit |
| Member page in a saved contact (.vcf) | vcard | contact | member-kit |
| Share buttons for a member page | linkedin, x, facebook, copy_link | social | member-share |
| Member badge | badge | referral | member-&lt;slug&gt; |
| Event badge | badge | referral | &lt;event id&gt; |
| Community partner badge (/events/partner/) | partner-badge | referral | partner's name as a slug, or community-partner |
| Links MSC posts on LinkedIn (add to the link in the post) | linkedin | social | a short name for the post, for example 2026-year-review |
| Conference links in the calendar embed on partner sites | the partner's site (host name) | embed | events-calendar |

LinkedIn's phone app often sends no referrer, so those visits show as direct unless the link carries UTM tags. Example: `https://www.mindshiftcollective.net/builder-series/?utm_source=linkedin&utm_medium=social&utm_campaign=2026-year-review`.

The member's page path already names the member, so member-kit and member-share links don't repeat it.

## Adding tracking
- For a click, add `data-umami-event="Name"` and `data-umami-event-<property>="value"` to the link or button.
- In a script, call `window.umami?.track('Name', { property: 'value' })` inside try/catch.
- Use plain names an outsider can read, and add the event to this file.
