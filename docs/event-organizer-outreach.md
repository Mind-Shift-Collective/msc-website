# Event organizer outreach (draft for Nick's review)

Status: DRAFT. Nothing is sent without Nick's yes for each email.

How it works:
1. Find the organizer contact on the event's own website (events or partnerships email, not personal addresses where avoidable).
2. Draft one email per event from the template below, filled in from src/data/events.json.
3. Nick reviews and sends from MSC mail (hello@mindshiftcollective.net).
4. Track each one in a private tracker (Google Sheet in the MSC shared drive, never in this public repo): event, contact, sent date, reply, affiliate link, discount, next step.
5. Replies come by email or through the form at /events/organizers. When an organizer confirms, set `verified` (YYYY-MM-DD) on the event. If they share an affiliate link or member discount, set `affiliate` (URL) and `discount` (text). Ship these in the next batch push.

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

Thanks, and good luck with the event.

Nick
Mind Shift Collective
