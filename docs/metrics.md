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
| Kit badge open | member | "Member badge" link on the kit |
| Badge code copied | member, style | /directory/badge/ |
| Badge link copied | member | /directory/badge/ |

### Forms and contributions
| Event | Properties | Where |
|---|---|---|
| Thank you page | from (join, newsletter, directory, directory-company, directory-remove, pitch, brief, consent, reminder, going, suggest, organizer, nomination, contribution) | /thank-you, which every form and the Stripe contribution link return to |
| Contribute click | from (footer, presenter-series, presenter-why) | Contribute buttons |

### Events calendar
Conference page, Conference website, Conference I'm going, Conference add to calendar, Conference details (src/components/EventActions.astro); Calendar subscribe, Calendar builder start (hero button), Calendar builder step (step, from the Next links or the phone bar: from=mobile-bar), Calendar builder preview (phone bar Preview button, from=mobile-bar), Calendar builder preview close, Calendar embed code copied, Calendar embed link, Calendar embed view (/events/share/ and the embed); Partner kit download (asset: partner-badge-light, partner-badge-dark, logo, logo-white, mark, mark-white), Partner kit copied (field: name, link, short, long) and Partner badge copied (what: code, link) on /events/partner/.

### Presenter Series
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

The member's page path already names the member, so member-kit and member-share links don't repeat it.

## Adding tracking
- For a click, add `data-umami-event="Name"` and `data-umami-event-<property>="value"` to the link or button.
- In a script, call `window.umami?.track('Name', { property: 'value' })` inside try/catch.
- Use plain names an outsider can read, and add the event to this file.
