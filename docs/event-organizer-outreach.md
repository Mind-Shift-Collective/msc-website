# Event organizer outreach (draft for Nick's review)

Status: DRAFT. Nothing is sent without Nick's yes for each email.

How it works:
1. Find the organizer contact on the event's own website (events or partnerships email, not personal addresses where avoidable).
2. Draft one email per event from the template below, filled in from src/data/events.json.
3. Nick reviews and sends from MSC mail (hello@mindshiftcollective.net).
4. Track each one in a private tracker (Google Sheet in the MSC shared drive, never in this public repo): event, contact, sent date, reply, affiliate link, discount, next step.
5. Replies come by email or through the form at /events/organizers. When an organizer confirms, set `verified` (YYYY-MM-DD) on the event. If they share an affiliate link or member discount, set `affiliate` (URL) and `discount` (text). Ship these in the next batch push.

Where submissions go:
- The /events/organizers form (Netlify form `event-update`) takes text answers plus two optional uploads (brochure and image, 8 MB total).
- netlify/functions/submission-created.js forwards each one to an Apps Script web app (code: docs/apps-script/event-organizer-updates.gs).
- The script adds a row to the top of the "Submissions" tab of the "MSC Event Organizer Updates" sheet and saves files to a dated subfolder of "Organizer uploads". Both are in the MSC shared drive under 2. GTM/Marketing > Events Calendar.
- The same sheet has an "Outreach tracker" tab for the emails.
- Submissions also stay in Netlify > Forms as a backup.

One-time setup (Nick, in the MSC Google account):
1. Open the sheet, Extensions > Apps Script, paste the script, save.
2. Project Settings > Script properties: TOKEN (a long random string) and UPLOADS_FOLDER_ID (the "Organizer uploads" folder ID).
3. Deploy > New deployment > Web app, Execute as Me, Who has access Anyone. Approve the Drive, Sheets and external request permissions.
4. Netlify > Site configuration > Environment variables: add EVENT_UPDATES_WEBHOOK_URL = web app URL + ?token=TOKEN.

Rules:
- Never import organizer contacts into Kit. Organizers who tick "Organizer updates" on the form can be added later with their own tag, once Nick approves.
- Don't nitpick small details. Ask about what a member would act on: dates, city, format, price, registration link.
- Affiliate links are always labeled on the site and never change which events are listed or their order.
- No em-dashes.

## Template

Subject: Quick check on your [EVENT SHORT NAME] listing

Hi [FIRST NAME or "there"],

I'm Nick, co-founder of Mind Shift Collective, a community of founders, clinicians, researchers and funders working in psychedelic medicine and mental health. We keep a free events calendar so our members can plan their year, and [EVENT NAME] is on it:

https://www.mindshiftcollective.net/events/

Here's what we show:
- Dates: [DATES]
- Where: [CITY], [VENUE]
- Format: [FORMAT]
- Price: [PRICE]
- Link: [WEBSITE]

Does that look right? A quick reply is perfect, or you can confirm or correct it here:
https://www.mindshiftcollective.net/events/organizers?event=[EVENT ID]

One more question: do you have an affiliate or referral program, or a discount you could offer our members? We'd be glad to share it with our community and in our newsletter. Any affiliate link is clearly labeled.

If you'd like to show the listing on your own site, there's a free badge that links straight to your event's page. It's one line of code:
https://www.mindshiftcollective.net/events/badge/?event=[EVENT ID]

Thanks, and good luck with the event.

Nick
Mind Shift Collective

## Example (Psych Congress Psychedelics Summit)

Subject: Quick check on your Psychedelics Summit listing

Hi there,

I'm Nick, co-founder of Mind Shift Collective, a community of founders, clinicians, researchers and funders working in psychedelic medicine and mental health. We keep a free events calendar so our members can plan their year, and the Psych Congress Psychedelics Summit is on it:

https://www.mindshiftcollective.net/events/

Here's what we show:
- Dates: July 29 to August 1, 2027
- Where: Nashville, TN, venue to be announced (location subject to confirmation)
- Format: In person
- Price: See event site
- Link: the Psych Congress events page on HMP Global, since psychedelics.psychcongress.com isn't live yet

Does that look right? A quick reply is perfect, or you can confirm or correct it here:
https://www.mindshiftcollective.net/events/organizers?event=psych-congress-psychedelics-summit-2027

One more question: do you have an affiliate or referral program, or a discount you could offer our members? We'd be glad to share it with our community and in our newsletter. Any affiliate link is clearly labeled.

If you'd like to show the listing on your own site, there's a free badge that links straight to your event's page. It's one line of code:
https://www.mindshiftcollective.net/events/badge/?event=psych-congress-psychedelics-summit-2027

Thanks, and good luck with the event.

Nick
Mind Shift Collective

## Webinars (added 2026-12-10)

- Page: /events/webinars. Listings load in the browser from the `webinars` Netlify function, which reads the **Webinars** tab of the "MSC Event Organizer Updates" sheet through the same Apps Script web app (GET `?action=webinars`). No rebuild is needed to add one.
- To publish: fill a row in the Webinars tab (date as YYYY-MM-DD, start time as 24h HH:MM, time zone from the dropdown) and set Status to **Published**. It shows within about 10 minutes (script cache 5 min, Netlify CDN cache 10 min).
- Hosts can submit through the organizer form ("Add a webinar or online talk", or link to /events/organizers?type=webinar). Each one lands as a **Draft** row in the Webinars tab plus a row in Submissions. Review, then set it to Published.
- Past webinars drop off unless they have a recording link; those show under "Recordings" for a year.
- "MSC talk" = Yes marks MSC's own sessions (for example the Presenter Series).
- Notes and Source columns are private and never sent to the site.

## Link drop (added 2026-12-10)

The bottom of /events has a small "drop the link" form (`event-suggestion`). Suggestions land in the Submissions tab with Event = "Suggested link". Nothing goes to Kit.

## I'm going (added 2026-12-10)

- Each event's details have an **I'm going** button. Tapping it opens a short form (email, name, organization and role, optional "email me this event's deadlines"). It submits without leaving the page (`event-going` form).
- Sign-ups land in the **Going** tab of the organizer sheet. Duplicates (same email and event) are skipped.
- Cards show "N going" once 3 or more have signed up (counts only, served by the `going` Netlify function, cached 10 minutes).
- About two weeks before each event, draft one intro email from hello@ to everyone in the Going tab for that event (name, organization and role, email), for Nick to review and send. Then set their Status to **Introduced**. Set Status to **Removed** if someone asks to be taken off.
- Only people who tick the deadlines box go to Kit (Status: Follower, Source: Event going, Interest: Event deadlines, Event: name).

## Badge (added 2026-12-14)

- Page: /events/badge. Organizers pick their event and a light or dark style, then copy one line of code (a plain image and link, no script). Images live in public/brand/badge/.
- The badge links to the event's own page with `utm_source=badge&utm_medium=referral&utm_campaign=<event id>`, so visits from badges show up by event in Umami.
- `?event=<id>` preselects the event. Every event page links to it from the "Run this event?" box, and the outreach template above offers it.
- Member badges wait until directory listings are live (members only show there if they opt in).
