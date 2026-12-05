# Mind Shift Collective website: working brief

Read this before any change. It is the standing brief for every session and agent.

## Project
- Astro static site, deployed on Netlify (site: mind-shift-collective). Live domain: www.mindshiftcollective.net. Preview: mind-shift-collective.netlify.app.
- Repo: Mind-Shift-Collective/msc-website (GitHub). Main branch is `main`.
- Commands: `npm install`, `npm run dev` (local preview), `npm run build` (must pass before any push).
- Netlify forms: join-request, newsletter, deadline-reminder, presenter-pitch, company-consent, advisory-brief. Join-request goes through the `sheet-relay` function to the Applications sheet. Newsletter syncs to MSC Kit.
- JOIN_ONLY in src/layouts/Base.astro hides the site menu and links outside /join. Full launch means setting it to false, removing the soft-launch redirects in netlify.toml, and setting PUBLIC_SITE_LIVE.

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
- Builds on Netlify are stopped and auto publishing is locked. Nothing deploys on push.
- Batch approved changes into one push and one deploy. Netlify charges credits per production deploy.
- Deploy: Netlify project, Deploys, Trigger deploy, Deploy project. When the build finishes, Publish deploy (locked mode). Nick clicks Publish himself.
- Never change Netlify settings, DNS or MX records (leave MX alone) without Nick.

## Standing constraints
- Mind Shift Collective is a separate organization from Good Health Co. Never mix their data, accounts, branding, contacts or connectors. Do not use Good Health Co tools or records (banking, accounting, CRM, store, email lists) for MSC work. If it is unclear which org an account or file belongs to, ask Nick.
- MSC accounts (use only these for MSC work):
  - Email: the MSC Gmail account signed in on this Mac mini.
  - Applications sheet: ID 1FZP1bhanFs2Oa1NoOiU_fw5tMHx8BtvO_6oA7klJnWQ.
  - Newsletter: the MSC Kit account.
  - Hosting: the Netlify project mind-shift-collective.
  - Code: the GitHub repo Mind-Shift-Collective/msc-website.
  Any other connected account (banking, accounting, CRM, store) is not MSC's unless Nick says so.
- Do not email anyone, and do not send messages on Nick's behalf, without his explicit go-ahead for that specific message.
- Never enter passwords, tokens or payment details anywhere. Nick does Stripe steps himself.
- No paid ads or boosts.
- The Applications sheet (ID 1FZP1bhanFs2Oa1NoOiU_fw5tMHx8BtvO_6oA7klJnWQ) is the primary record. Newest rows go at the top. Never delete rows.
- Automated new-invite notices should CC renee@mindshiftcollective.net and the applicant's referrer, once that is configured.

## Branches and agents
- Work on a branch named for the task (for example `web/presenter-series-copy`). Never commit straight to main.
- Agents draft and propose. Only Nick approves merges, pushes and deploys.
- Deny rules in .claude/settings.json now block push (`git push`), merge (`gh pr merge`) and deploy (Netlify CLI) from Claude Code on this Mac. The brief still applies to everything else.
- Agent roles are in .claude/agents/: chief-of-staff, web-developer, marketing, operations, reviewer.
