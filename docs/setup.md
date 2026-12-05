# MSC website setup map

A plain map of where the Mind Shift Collective website and its records live. Read CLAUDE.md first; it holds the rules.

This repo is public. This file holds no passwords, keys, tokens, environment variable values, subscriber data, form submissions, sheet IDs or script IDs, and none should ever be added. Private details stay in the MSC accounts themselves.

## Repo and branches
- GitHub repo: `Mind-Shift-Collective/msc-website` (public).
- `main` is the production branch. Nothing is committed straight to it.
- Work happens on task branches (for example `web/presenter-series-copy` or `docs/setup-map`). Nick approves every merge and push.

## Netlify
- Project: `mind-shift-collective`, owned by the MSC Netlify team.
- Deploys from the GitHub repo above, built with Astro, production branch `main`.
- Builds run automatically: a production build on every push or merge to `main`, and a deploy preview on every pull request. Each build can use credits.
- Auto publishing is locked, so production builds do not go live until Nick publishes them.
- Last published production deploy: `main@7716a38`, Nov 25.
- Deploy steps (from CLAUDE.md): in the Netlify project, go to Deploys, Trigger deploy, Deploy project. When the build finishes, Nick clicks Publish deploy himself. Batch approved changes into one deploy, since each production deploy costs credits.
- Environment variables are set in Netlify only. Their names are listed in CLAUDE.md; their values never go in the repo.

## Google Sheets
- Spreadsheet: "MSC Member Applications", in the MSC Google account. Its ID is kept out of this public file.
- Tabs: `Applications` and `Denied access`. Which tab receives new applications: to be confirmed by Nick (most likely `Applications`).
- This is the primary record. Newest rows go at the top. Rows are never deleted.

## Apps Script
- Project ID: to be confirmed by Nick, and kept out of this public file once known.
- What it does (to be confirmed by Nick against the script): receives join-request submissions from the website (through the Netlify functions) and writes them to the applications sheet, removing duplicates. It also sends notices about new applications. The first part comes from comments in the Netlify functions; the script's own code is not in this repo.
- Notification settings, by role:
  - `NOTIFY_TO`: who receives new-application notices (role to be confirmed by Nick).
  - `NOTIFY_CC`: who is copied on those notices (role to be confirmed by Nick). Per CLAUDE.md, automated new-invite notices should also copy the applicant's referrer once that is set up.
- The web app address the website calls is stored only in Netlify. Do not change the script without Nick.

## Kit
- Account: the MSC Kit account.
- Newsletter sync: the `sheet-relay` Netlify function adds or updates people in Kit when they opt in (newsletter, event reminders, or the join form's "email updates" box) and tags them. The tag structure is in docs/kit-structure.md.

## Forms
The six Netlify forms:
- `join-request`
- `newsletter`
- `deadline-reminder`
- `presenter-pitch`
- `company-consent`
- `advisory-brief`

## Accounts
Which accounts belong to MSC is listed once, in the MSC accounts list under Standing constraints in CLAUDE.md. Use that list; it is not repeated here.
