# Mind Shift Collective website: working brief

Read this before any change. It is the standing brief for every session and agent.

## Project
- Astro static site, deployed on Netlify (site: mind-shift-collective). Live domain: www.mindshiftcollective.net. Preview: mind-shift-collective.netlify.app.
- Repo: Mind-Shift-Collective/msc-website (GitHub). Main branch is `main`.
- Commands: `npm install`, `npm run dev` (local preview), `npm run build` (must pass before any push).
- Netlify forms: join-request, newsletter, deadline-reminder, presenter-pitch, company-consent, advisory-brief, directory-listing (member directory submissions; fields in docs/directory-data.md), card-interest (printed cards teaser on /cards/), pin-interest (magnetic pin survey on /pins/; options and future buy link in src/data/pins.json). Join-request goes through the `sheet-relay` function to the Applications sheet. Newsletter syncs to MSC Kit.
- JOIN_ONLY in src/layouts/Base.astro hides the site menu and links outside /join. Full launch means setting it to false, removing the soft-launch redirects in netlify.toml, and setting PUBLIC_SITE_LIVE.

## Platforms
- Netlify: project mind-shift-collective. Hosting, forms and functions. Secrets live only in Netlify environment variables, never in this repo:
  - `SHEET_WEBHOOK_URL`: the Google Apps Script web app URL (with its token) that writes the Applications sheet.
  - `KIT_API_KEY`: the MSC Kit v4 API key.
  - `PUBLIC_SITE_LIVE`: set at full launch.
- Netlify functions: `sheet-relay` (target of the forms webhook; sends join-request to the sheet and opt-ins to Kit) and `submission-created` (runs on every verified submission; also sends join-request to the sheet). Both can forward the same join request; the Apps Script de-duplicates. Confirm with Nick which should stay active before changing either.
- Google Apps Script: sits between the join form and the Applications sheet. Do not change it without Nick.
- Kit: the MSC Kit account. Tags are grouped as Status, Persona, Audience, Interest, Source and Event. Structure is in docs/kit-structure.md and netlify/lib/kit.js.
- Stripe: one payment link (buy.stripe.com) for contributions, used in src/layouts/Base.astro and both Presenter Series pages. Leave it as is unless Nick gives a new link. Nick does all Stripe account steps.
- Notion: the join form mirrors the original MSC Notion intake form. Use only the MSC Notion workspace; ask Nick which one if unsure.
- GitHub: Mind-Shift-Collective/msc-website.
- Google Fonts: loads Fira Sans and DM Sans.

## Brand
- Palette (set in src/styles/global.css :root and in the Presenter Series pages): ground #E0E2D8, tint #EAEBE4, ink #231F20, ink-2 #4A4546, muted #6B6767, orange #FF4930, red #D74339, maroon #752A32, blue #62A1F8.
- Type: Fira Sans (display) and DM Sans (text). Loaded in src/layouts/Base.astro and in the Presenter Series pages.
- Logo and mark: public/brand/msc-logo.png and public/brand/msc-mark.png. Use these, not redrawn versions.
- The Presenter Series pages (src/pages/presenter-series.astro, src/pages/presenter-series/why.astro) are standalone and carry their own header and footer. Match the design, not the site chrome.

## Writing rules
- No em-dashes in any writing.
- Contributions are not tax-deductible. Call them "contributions". The site does not state tax status.
- Plain, warm tone. No hype.

## Deploy rules
- Netlify builds automatically: every push or merge to `main` starts a production build, and every pull request gets a deploy preview build. Each build can use credits.
- Auto publishing is locked, so a production build does not go live until Nick clicks Publish deploy.
- Batch approved changes into one push to `main` and one pull request, to keep builds to a minimum.
- Deploy: Netlify project, Deploys, Trigger deploy, Deploy project. When the build finishes, Publish deploy (locked mode). Nick clicks Publish himself.
- Never change Netlify settings, DNS or MX records (leave MX alone) without Nick.

## Standing constraints
- Mind Shift Collective is a separate organization from Good Health Co. Never mix their data, accounts, branding, contacts or connectors. Do not use Good Health Co tools or records (banking, accounting, CRM, store, email lists) for MSC work. If it is unclear which org an account or file belongs to, ask Nick.
- MSC accounts (use only these for MSC work):
  - Email: the MSC Gmail account signed in on this Mac mini. Only review emails from or to addresses ending in @mindshiftcollective.net or @mindshifthealth.net. Skip every other domain, including other organizations' mail that lands in the same inbox.
  - Applications sheet: the Google Sheet "MSC Member Applications", owned by the MSC Google account. Its ID stays out of this public repo.
  - Newsletter: the MSC Kit account.
  - Hosting: the Netlify project mind-shift-collective.
  - Code: the GitHub repo Mind-Shift-Collective/msc-website.
  Any other connected account (banking, accounting, CRM, store) is not MSC's unless Nick says so.
- Do not email anyone, and do not send messages on Nick's behalf, without his explicit go-ahead for that specific message.
- Never enter passwords, tokens or payment details anywhere. Nick does Stripe steps himself.
- No paid ads or boosts.
- The Applications sheet ("MSC Member Applications") is the primary record. Newest rows go at the top. Never delete rows.
- Automated new-invite notices should CC the co-founder who receives new-invite notices and the applicant's referrer, once that is configured.
- This repo is public. Keep sheet IDs, script IDs, personal email addresses and other private details out of it.

## Branches and agents
- Work on a branch named for the task (for example `web/presenter-series-copy`). Never commit straight to main.
- Agents draft and propose. Only Nick approves merges, pushes and deploys.
- In .claude/settings.json, push (`git push`) asks Nick for approval each time, and deny rules block merge (`gh pr merge`) and deploy (Netlify CLI) from Claude Code on this Mac. The brief still applies to everything else.
- Agent roles are in .claude/agents/: chief-of-staff, web-developer, marketing, operations, reviewer.
