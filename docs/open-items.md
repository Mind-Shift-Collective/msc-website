# MSC open items

Work that is waiting on a decision or a session. This repo is public: no names, applicant, sponsor or referrer details, subscriber data, Stripe or Kit details, IDs or personal addresses go here. People and applications live in the Applications sheet.

Remove an item in the same change that finishes it.

## Website
- Search Console reports "Not found (404)" pages on mindshiftcollective.net. Parked for a Saturday session.
- Full launch, when Nick decides:
  - Set `JOIN_ONLY` to false in src/layouts/Base.astro.
  - Remove the soft-launch redirects in netlify.toml.
  - Set `PUBLIC_SITE_LIVE` in Netlify.
- Builder Series flyers still to add: Jan, Feb, Mar and Jul.
- More Stripe contribution links, once Nick creates them.
- Analytics: choose whether and what to add.

## Apps Script and the Applications sheet
- Confirm the Apps Script project ID (keep it out of this repo).
- Confirm which sheet tab receives new applications.
- Confirm the roles behind `NOTIFY_TO` and `NOTIFY_CC`.
- Decide whether the applicant's referrer should get the new-invite CC automatically.
- Confirm which Netlify function should stay active for join requests: `sheet-relay`, `submission-created`, or both.

## Kit
- Add the mailing address Kit requires.
- Set up segments.
- Write the welcome emails.

## Netlify
- Builds run on every push to `main` and every pull request, and each can use credits. Decide whether to keep deploy previews on.

## Claude Code setup
- Operations agent: add read access to Sheets, Kit and Notion so it can check the real records. It currently reads local files only.
- Chief-of-staff agent: decide whether it gets the Bash tool. An edit was started but not saved.
- Delete the old `claude-code-setup` and `docs/setup-map` branches on GitHub.
