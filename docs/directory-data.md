# Member directory data

The "Members of Mind Shift" directory starts from one form, `/directory/submit/`
(Netlify form `directory-listing`, page `src/pages/directory/submit.astro`).
Submissions land in Netlify Forms and the hello@ notification, with the subject
"[MSC Directory] New listing submission" or "[MSC Directory] Listing update".
Nothing is published until MSC reviews a submission and adds the card to
`src/data/members.json`.

The field keys below are stable. A later member portal, a sheet import or a
matching tool can read submissions by these keys. If a field changes meaning,
raise `schema_version`.

## Submission fields (schema_version 1)

Visibility: **private** means MSC only, never shown on the site.

| Key | Type | Required | Values | Visibility |
| --- | --- | --- | --- | --- |
| schema_version | string | yes (hidden) | "1" | private |
| request_type | enum | yes | new, update | private |
| first_name, last_name | string (60) | yes | | public |
| credentials | string (60) | no | e.g. PharmD, LCSW | public |
| email | email | yes | | **private, never shown** |
| city | string (60) | yes | | public |
| region | string (60) | yes | state, province or country | public |
| region_group | enum | yes | US and Canada, Latin America, UK and Ireland, Europe, Africa, Middle East, Asia, Australia and New Zealand | public |
| work_mode | enum | no | local, remote, both | public |
| headshot | image file (5 MB) | no | JPG, PNG, WebP | public |
| title | string (80) | yes | | public |
| organization | string (80) | yes | or "Independent" | public |
| organization_description | string (160) | no | | public |
| company_website | url | no | | public if in show_links |
| company_logo | image file (5 MB) | no | JPG, PNG, WebP, SVG | public |
| other_affiliations | string (200) | no | | private until reviewed |
| roles[] | enum list, 1 to 3 | yes | Founder, Builder, Clinician, Therapist, Researcher, Funder, Consultant, Educator, Operator, Policy & legal, Pharma & drug development, Media, Other | public |
| role_other | string (40) | if Other | | public |
| modalities[] | enum list | no | Ketamine, Esketamine (Spravato), Psilocybin, MDMA, Ibogaine, 5-MeO-DMT, LSD, Non-drug and breathwork, Not modality specific | public |
| expertise[] | enum list, 1 to 5 | yes | Clinical care, Integration, Research, Clinical trials, Drug development, Clinic operations, Payers, Compounding, Regulatory, Policy, Training, Tech & AI, Investing, Fundraising, Marketing & growth, Veterans, Harm reduction, Indigenous & traditional practice | public |
| expertise_other | string (60) | no | candidate for the fixed list | private until reviewed |
| headline | string (140) | yes | | public |
| bio | string (700) | yes | | public |
| looking_for_tags[] | enum list | no | Co-founder, Clinical partner, Research partner, Funding, Advisors, Pilot sites or customers, Hiring, A new role, Referral partners, Mentorship, Speaking, Policy allies | public |
| can_help_with | string (300) | yes | "What I offer" | public |
| looking_for | string (300) | no | | public |
| open_to[] | enum list | no | Advising, Collaborating, Speaking, Mentoring, Research partnerships, Investing, Hiring, Being hired, Press and media | public |
| highlight_N_title, highlight_N_type, highlight_N_url, highlight_N_note (N = 1 to 3) | string, enum, url, string | no (title and url together) | type: Company or product, Publication or study, Talk or podcast, Program or clinic, Article or writing, Other | public |
| linkedin_url | url | yes | linkedin.com | public if in show_links |
| personal_website | url | no | | public if in show_links |
| other_profile_url | url | no | Substack, Bluesky, X, YouTube, Scholar | public if in show_links |
| show_links[] | enum list | no | LinkedIn, Personal website, Company website, Other profile | private |
| slack_ok | "yes" or empty | no | members may DM in Slack | private |
| visibility | enum | yes | internal (MSC members only), external (public website) | private |
| match_opt_in | enum | yes | anyone, members, none | private |
| member_status | enum | yes | member, requested, not_yet | private |
| referred_by | string (80) | no | | private |
| member_since | year | no | | public |
| note_to_reviewers | string (500) | no | | private |
| consent_listing, consent_accurate, consent_lawful, consent_terms_privacy | "I consent" / "yes" / "I agree" | yes | Netlify stores the submission time | private |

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
  "modalities": ["Ketamine"],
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
  "slackOk": false,
  "visibility": "external",
  "matchOptIn": "anyone",
  "memberSince": "2025"
}
```

- `focus` is what the directory filters on: expertise plus modalities (leave out "Not modality specific").
- Leave a link out of the card when the member did not tick it in show_links.
- Email never goes in members.json. Keep it with the submission (Netlify Forms or the sheet).
- `visibility: "internal"` keeps a member off `/directory`, off their public profile page and out of the sample feed. The site has no members-only view yet, so internal listings are stored but not shown anywhere until member sign-in exists.
- Uploaded headshots and logos are in the Netlify submission. Save the approved image under `public/members/photos/` or `public/members/logos/`.

## Ready for matching later

Matching (for members, or an outsider describing what they need) can compare:
- what someone needs (`looking_for_tags`, `looking_for`) against what others offer (`expertise`, `modalities`, `roles`, `open_to`, `can_help_with`);
- `region_group` and `work_mode` for location fit;
- only people whose `match_opt_in` allows it (`anyone` for outsiders, `anyone` or `members` for members).

The tag fields come from fixed lists, so they compare cleanly. The free-text
fields give a matcher the nuance. MSC still makes each introduction by email.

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
