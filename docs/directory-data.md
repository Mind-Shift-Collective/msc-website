# Member directory data

The "Members of Mind Shift" directory starts from one form, `/directory/submit/`
(Netlify form `directory-listing`, page `src/pages/directory/submit.astro`).
One form covers four paths:

- a person, full form (`listing_type=person`, `submission_mode=full`);
- a person, quick link or CV (`submission_mode=quick`);
- a person's company: "List your organization too?" "Yes, list it next" (`list_company=yes`) no longer adds
  company fields here. After the personal listing is sent, the thank-you page (`?f=directory&next=company`)
  offers "List my company", which opens the short company form below, filled in with the organization name,
  their name, title and email (kept in the tab's sessionStorage as `msc-company-next`, never in the address).
  So a company gets its own About, links and Looking for, and a personal bio can't end up in a company's About;
- a company only: new company listings now use the short company form below. `/directory/submit/?type=company`
  and picking "A company only" on a new listing both go there. Updating or removing a company stays on this form;
- a removal (`request_type=remove`, link `/directory/submit/?request=remove`).

Submissions land in Netlify Forms and the hello@ notification. The subject says
which path it is, for example "[MSC Directory] New: Listing + company to follow",
"[MSC Directory] New: Company listing", "[MSC Directory] New: Quick company listing (link or deck)", "[MSC Directory] Update: Listing" or
"[MSC Directory] Removal request". Nothing is published until MSC reviews a
submission and adds the card to `src/data/members.json` (people) or
`src/data/companies.json` (organizations).

Backup: every `directory-listing`, `company-listing` and `intro-request` submission is also
sent by `netlify/functions/submission-created.js` (env var `DIRECTORY_WEBHOOK_URL`) to the
Apps Script in `docs/apps-script/directory-submissions.gs`, which adds a row, newest on top,
to the "MSC Directory Submissions" Google Sheet (one tab per form) and saves uploads to Drive.
Netlify Forms and hello@ stay the working copy; the sheet is the backup.

Shareable links (clean, no tracking): `/directory/submit/`,
`/directory/submit/company/`, `/directory/submit/?mode=quick`,
`/directory/submit/?request=update`. The form page has one row of share icons
(Copy link, Share, Text, Gmail, LinkedIn), plus the company form link and
"Other email app" underneath. Each sends the Umami event "Directory form shared" with `via`.

## Company form (`/directory/submit/company/`)

Netlify form `company-listing`, page `src/pages/directory/submit/company.astro`, thank-you `?f=directory-company`.
One page. The organization ticks Include for each item; unticked items send nothing.
Subject: "[MSC Directory] Company listing: <name>". Add an email notification for this
form in Netlify (Forms, company-listing, notifications) so it reaches hello@.

- Always: `organization`, `name`, `title`, `email` (private), `consent_company_represent`,
  `company_visibility` (external or internal), `company_terms_version`, `company_signed_date`,
  `consent_company_authorized`, `company_signature`.
- `include[]`: the items ticked: Website, Description, For-profit or nonprofit, Type and location,
  Logo, Video, Pitch deck, Looking for, Members who work there, Introduction requests.
- Per item: `company_website`; `company_about`, `company_offers`; `company_structure`
  (For-profit or Nonprofit) and `company_stage` (for-profits: Pre-seed, Seed, Series A, Series B,
  Series C or later, Bootstrapped or revenue funded, Public company); `company_type`,
  `company_location`; `company_logo` (file); `company_video` (YouTube or Vimeo link, may be empty);
  `company_deck` (PDF) or `company_deck_link`; `company_looking_for[]`; `company_members`.

To publish, add the organization to `src/data/companies.json` with `consentDate`, and only the
items it ticked: `slug`, `name`, `type`, `structure`, `stage`, `city`, `founded`, `about`, `offers`,
`expertise[]`, `lookingFor[]`, `url`, `logo`, `video`, `deck` (put the PDF in
`public/directory/companies/<slug>/`), `intro` (false turns the introduction button off),
`visibility`. Choices live in `src/lib/companies.js`; `src/data/sample-companies.json` can hold a sample company (empty now).

Each listed company gets `/directory/companies/<slug>/` (profile: website, video, deck download,
introduction request) and `/directory/companies/<slug>/badge/` (copy-paste badge linked to the profile).
Introduction requests post to the `intro-request` form with `member=company:<slug>`.

The field keys below are stable. A later member portal, a sheet import or a
matching tool can read submissions by these keys. If a field changes meaning,
raise `schema_version`.

## Submission fields (schema_version 2)

The form shows one stage at a time (Start, You, Organization, Your listing, Work and links,
Video intro, Membership, Review and send). Stages with nothing to fill for the chosen path are
skipped. Every field is still part of the one Netlify form, so the stages change nothing about
what is sent. Without JavaScript the form shows as one page.

Only the fields for the chosen path are sent. Hidden parts are switched off.

Visibility: **private** means MSC only, never shown on the site.

| Key | Type | Required | Values | Visibility |
| --- | --- | --- | --- | --- |
| schema_version | string | yes (hidden) | "2" | private |
| request_type | enum | yes | new, update, remove | private |
| listing_type | enum | yes (not on remove) | person, company | private |
| submission_mode | enum | person only | full, quick | private |
| first_name, last_name | string (60) | yes | | public |
| credentials | string (60) | no | e.g. PharmD, LCSW | public |
| email | email | yes | | **private, never shown** |
| city | string (80) | yes | "Based in": city and state or country, e.g. Denver, CO | public |
| region_group | enum | yes | US and Canada, Latin America, UK and Ireland, Europe, Africa, Middle East, Asia, Australia and New Zealand | public |
| work_mode | enum | no | local, remote, both | public |
| headshot | image file (5 MB) | no | JPG, PNG, WebP | public only with consent_photo |
| quick_link, cv_file, quick_note | url, PDF or Word (5 MB), string (500) | quick path: link, CV or video link | | **private** (CV never published) |
| video_intro_url | url (300) | no | Full path: the "Video intro" step. Quick path: in "Your link or CV". A shareable link (Drive, Dropbox, Loom, YouTube). MSC downloads it and Nick uploads it to the MSC YouTube channel as unlisted | public once posted, as `videoIntro` |
| consent_video | "I consent" or empty | yes if a video link is given | MSC may post the video, unlisted, on its YouTube channel and show it on the member page and kit | private |
| remove_what | enum | remove path | profile, company, both, photo | private |
| remove_company_name, remove_note, remove_confirm | string, string, "yes" | confirm required | | private |
| list_company | enum | person paths | yes, no, already | private |
| title | string (80) | full or company | | public |
| organization | string (80) | same | or "Independent" | public |
| organization_description | string (160) | company only (update path) | | public |
| company_website | url | yes if a company is listed | | public if in show_links / company_show |
| company_logo | image file (5 MB) | no | JPG, PNG, WebP, SVG | public only if company_show has Logo |
| roles[] | enum list, 1 to 3 | yes | Founder, Builder, Clinician, Therapist, Researcher, Funder, Consultant, Educator, Operator, Policy & legal, Pharma & drug development, Media, Other | public |
| role_other | string (40) | if Other | free text; never shown on the card. Reviewed to decide which roles to add to the list | private |
| expertise[] | enum list, 1 to 5 | yes | Clinical care, Integration, Research, Clinical trials, Drug development, Clinic operations, Payers, Compounding, Regulatory, Policy, Training, Tech & AI, Investing, Fundraising, Marketing & growth, Veterans, Harm reduction, Indigenous & traditional practice | public |
| headline | string (120) | yes | | public |
| bio | string (450) | yes | | public |
| looking_for_tags[] | enum list | no | People: Co-founder, Hiring, A new role, Advisors, Mentorship. Partners and customers: Clinical partner, Research partner, Referral partners, Customers or pilot sites, Policy allies. Funding: Grants, Investors (VC or angel). Learning: Peer learning, Training and education, Regulatory guidance | public |
| can_help_with | string (200) | yes | "I can help with" | public |
| looking_for | string (200) | no | | public |
| open_to[] | enum list | no | Advising, Collaborating, Speaking, Mentoring, Peer learning, Teaching or training, Piloting new products, Investing, Grant making, Press and media, Other | public |
| open_to_other | string (20) | if Other is ticked | one word, shown on the card in place of "Other" | public |
| highlight_N_title, highlight_N_type, highlight_N_url (N = 1 to 3) | string, enum, url | no (title and url together) | type: Company or product, Publication or study, Talk or podcast, Program or clinic, Article or writing, Other | public |
| linkedin_url | url | yes | linkedin.com | public if in show_links |
| personal_website | url | no | | public if in show_links |
| other_profile_url | url | no | Substack, Bluesky, X, YouTube, Scholar | public if in show_links |
| show_links[] | enum list | no | LinkedIn, Personal website, Company website, Other profile | private |
| slack_ok | "yes" or empty | no | members may DM in Slack | private |
| visibility | enum | person paths | internal (MSC members only), external (public website) | private |
| consent_matching | "I consent" or empty | no | unticked by default | private |
| match_opt_in | enum | always sent on person paths | members, anyone (only when consent_matching is ticked), none | private |
| member_status | enum | yes | member, requested, not_yet | private |
| referred_by | string (80) | no | asked only when member_status is requested or not_yet | private |
| note_to_reviewers | string (500) | no | | private |
| consent_profile | "I consent" or empty | no | "Show my profile in the public directory" (optional). Stays in step with visibility: ticked means external, unticked means internal (members only) | private |
| consent_photo | "I consent" or empty | if a headshot was uploaded | "Show this photo on my card", beside the headshot upload | private |
| consent_terms_privacy | "I agree" | yes (not on remove) | one box: accurate, mine to share, legal work only, agrees to Terms, Privacy Policy and community guidelines. Netlify stores the submission time | private |

Every consent box starts unticked. The form shows a plain "How we use your
information" panel right above them.

### Company listing fields on this form (sent only for listing_type=company, the update path)

| Key | Type | Required | Values | Visibility |
| --- | --- | --- | --- | --- |
| company_type | enum | yes | Clinic or practice, Startup or company, Pharma or biotech, Research group or university, Funder or investor, Nonprofit or advocacy, Training or education, Services or consulting, Media, Other | public |
| company_location | string (80) | yes | city and region, or Remote | public |
| company_region_group | enum | no | the region list plus Global | public |
| company_areas[] | enum list, up to 5 (labeled Expertise on the form) | no | same list as expertise | public |
| company_about | string (400) | no | | public if company_show has Description |
| company_offers | string (300) | no | | public if company_show has Description |
| company_looking_for[] | enum list | no | Customers or pilot sites, Clinical partners, Research partners, Referral partners, Distribution partners, Grants, Investors (VC or angel), Hiring, Advisors, Peer learning, Training and education, Regulatory guidance, Policy allies | public |
| company_members | string (200) | no | names to confirm | private until confirmed |
| company_visibility | enum | yes | internal, external | private |
| company_show[] | enum list | no, all unticked by default | Logo, Website, Description and what it offers, Links to the members who work there | private |
| consent_company_listing | "I consent" (hidden) | yes | sent with the authority box below, which now covers listing the name and ticked items | private |
| consent_company_represent | "yes" | yes | "Yes, I'm able to represent this organization" and share these details for its listing | private |
| consent_company_authorized | "yes" | yes | wants the organization listed with the items ticked and agrees to the Company Listing Consent terms (which include authority) | private |
| company_quick_file, company_quick_note | PDF, Word or PowerPoint (5 MB), string (500) | company quick path: website or file | sent only when "A company only" plus "Just send your website or deck" | **private** (file never published) |
| company_signature | string (120) | yes | typed full name | private |
| company_signed_date, company_terms_version | date, "2026-11-15" | hidden | | private |
| consent_company_matching | "I consent" or empty | no | suggest the organization to people looking for a partner | private |

The company terms on the form are the same as `/companies/consent`. Change both together.

The form asks for nothing about health, treatment history, legal or immigration
status, government IDs or money.

## From submission to card (src/data/members.json)

```json
{
  "slug": "first-last",
  "name": "First Last",
  "credentials": "PharmD",
  "initials": "FL",
  "photo": "/members/photos/first-last.jpg",
  "city": "Denver, CO",
  "regionGroup": "US and Canada",
  "headline": "...",
  "roles": ["Founder"],
  "otherRole": "",
  "focus": ["Payers", "Policy"],
  "bio": "...",
  "helpWith": "...",
  "lookingFor": "...",
  "lookingForTags": ["Research partner"],
  "openTo": ["Advising"],
  "highlights": [{ "title": "...", "type": "Publication or study", "link": "https://...", "note": "Lead author" }],
  "website": "https://personal-site",
  "linkedin": "https://www.linkedin.com/in/...",
  "otherProfile": "",
  "companies": [{ "name": "...", "line": "...", "website": "https://...", "logo": "/members/logos/org.png" }],
  "videoIntro": "https://www.youtube.com/watch?v=...",
  "slackOk": false,
  "visibility": "external",
  "matchOptIn": "anyone",
  "memberSince": "2025"
}
```

- `regionGroup` comes from the form's `region_group` (people) or `company_region_group` (companies). The directory's Region filter uses it.
- The directory filters on `roles`, `focus`, `openTo`, `regionGroup` and `lookingForTags` (people) and `lookingFor`, `type`, `regionGroup` and `stage` (companies). Selected filters show in the page address, so a filtered view can be shared, for example `/directory/?expertise=Payers&open=Advising`.
- `matchOptIn` comes from `match_opt_in` (`members`, `anyone`, or `none` when the box is unticked). Matching and the monthly match email are in docs/matching.md.
- `focus` is the member's expertise, from the list in src/lib/directory-options.js, which the form uses too.
- No substance or modality preference is asked or stored anywhere (Nick, Dec 17). Older submissions may hold a `modalities[]` or `company_modalities[]` answer: leave it out of members.json and companies.json.
- Leave a link out of the card when the member did not tick it in show_links.
- Email never goes in members.json. Keep it with the submission (Netlify Forms or the sheet).
- `memberSince` is not asked on the form. At review, match the submitter's email to the "Accepted" tab of the "MSC Member Applications" sheet and use the year in its "Submitted" column. Members who joined before that sheet (the March 2026 Slack export has no join dates) have no year there: leave it empty or ask Nick.
- `visibility: "internal"` keeps a member off `/directory`, off their public profile page and out of the sample feed. The site has no members-only view yet, so internal listings are stored but not shown anywhere until member sign-in exists.
- Uploaded headshots and logos are in the Netlify submission. Save the approved image under `public/members/photos/` or `public/members/logos/`.

## From submission to company (src/data/companies.json)

```json
{
  "slug": "org-name",
  "name": "Org Name",
  "url": "https://org.com",
  "logo": "/members/logos/org-name.png",
  "type": "Clinic or practice",
  "location": "Austin, TX",
  "regionGroup": "US and Canada",
  "areas": ["Clinical care"],
  "about": "...",
  "offers": "...",
  "lookingFor": ["Research partners"],
  "members": [{ "slug": "first-last", "name": "First Last" }],
  "visibility": "external",
  "show": ["Logo", "Website"],
  "matchOptIn": true,
  "consentDate": "2026-12-14",
  "termsVersion": "2026-11-15"
}
```

- `/companies` lists an organization only when `consentDate` is set and `visibility` is not `internal`.
- Leave out `logo`, `url`, `about`/`offers` or `members` when they are not in `show`.
- The signer's name and email stay with the submission, never in companies.json.

## Removals

A removal request (`request_type=remove`) names what to take down. Confirm by
email from the address on file, remove the entry from members.json or
companies.json (and any saved image), and publish within 10 business days.
Then delete the old submissions in Netlify Forms, as the Privacy Policy says.

## Ready for matching later

Matching (for members, or an outsider describing what they need) can compare:
- what someone needs (`looking_for_tags`, `looking_for`) against what others offer (`expertise`, `roles`, `open_to`, `can_help_with`);
- `region_group` and `work_mode` for location fit;
- only people whose `match_opt_in` allows it (`anyone` for outsiders, `anyone` or `members` for members);
- organizations by `company_type`, `company_areas`, `company_offers` and `company_looking_for`, only when `consent_company_matching` is ticked.

The tag fields come from fixed lists, so they compare cleanly. The free-text
fields give a matcher the nuance. Introductions are double opt in: see docs/matching.md.

## Member badge

`/directory/badge/` gives members a "Member of Mind Shift Collective" badge
(images in `public/brand/badge/msc-member-badge-light.png` and `-dark.png`) that
links to their profile with `utm_source=badge&utm_medium=referral&utm_campaign=member-<slug>`.
Only external listings are offered. Each public profile links to its own badge page.
For the approval email, link straight to the member's badge:
https://www.mindshiftcollective.net/directory/badge/?member=<slug>

Member profiles (`/members/<slug>/`) and `/directory` are still preview-only during
the soft launch, so a badge link lands on the join page on the real domain until
full launch opens those pages.


Retired on Dec 15, 2026 (older submissions may still have them): region, other_affiliations, expertise_other, highlight_N_note, company_size, consent_accurate, consent_lawful.
