# Member introductions and matching

Two parts. Introductions are built and switched off until Nick turns them on.
The monthly match email is groundwork only: it suggests, it sends nothing.

## Introductions (double opt in)

What happens when someone presses "Request an introduction" on a member's card or page:

1. **Request.** The intro-request form goes to Netlify (hello@ gets its usual notice) and to the
   "MSC Directory Submissions" Apps Script (docs/apps-script/directory-submissions.gs). The note,
   "who you are and what you'd like to talk about", is required.
2. **Ask the member.** The script adds a row to the sheet's **Intros** tab (status Requested) and emails
   the member, with hello@ copied: who asked, their note, and two links, Yes and No.
3. **Member answers.** The link opens /directory/intro/, which asks the member to confirm. Nothing is
   recorded until they press the button, so an email scanner opening the link can't answer for them.
4. **Yes:** one email to both people, hello@ copied, with the requester's note and the member's
   profile link. The row becomes Accepted with the date.
   **No:** the requester gets a short, kind note with no reason. The row becomes Declined.
5. **No answer:** one reminder to the member after 5 days. After 14 days the row becomes No reply and
   the requester gets the same kind note.

Member emails are never on the site or in this repo. They live only on the sheet's
**Member contacts** tab: Key (the slug in the member's page address, such as `nick-nowak`, or
`company:<slug>` for a company), Name, Email, Intros (Yes or No).

Five-Minute Shifts (was Presenter Series) intros are logged on the Intros tab and left to hello@, as before.

### Borrowed from Boardy

Boardy (an AI that makes introductions) describes a double opt-in: the other person agrees before
anyone's details are shared, and the introduction email says why the two should talk. We borrowed:

- the receiver says yes before their email address reaches the requester;
- the introduction email carries the requester's own note, so both know why they're meeting;
- one gentle follow-up (our reminder after 5 days), then MSC steps back.

Not borrowed: Boardy's phone calls, AI matching on calls, and calendar booking.

### Switching it on (Nick)

1. Open the "MSC Directory Submissions" sheet, then Extensions, Apps Script. Paste the whole of
   docs/apps-script/directory-submissions.gs over the old code and save.
2. Run `setup()` once and approve the permissions (it now asks to send email as the MSC account and
   to run a daily check). It adds the **Intros** and **Member contacts** tabs and the daily trigger.
3. Deploy, Manage deployments, edit the web app, Version: New version, Deploy. The URL stays the same.
   (First time only: Deploy, New deployment, Web app, Execute as Me, Who has access Anyone, then set
   the Netlify env var `DIRECTORY_WEBHOOK_URL` to the web app URL plus `?token=` and the TOKEN value.)
4. In Project Settings, Script properties, add `TEST_EMAIL` (your own test address) and set
   `INTRO_EMAILS` to `test`. Every intro email now goes only to TEST_EMAIL, marked [TEST].
5. Fill the Member contacts tab, one row per member or company.
6. Request an intro on the site and walk through Yes and No. When it looks right, set `INTRO_EMAILS`
   to `live`. Set it to `off` any time to stop all intro emails; rows are still logged.

Emails go from the Google account that owns the script, as "Mind Shift Collective", with replies
to hello@. A Gmail account can send about 100 a day, Google Workspace about 1,500.
A submission from a Netlify deploy preview never emails real people, even in live mode.

## Monthly match email (groundwork, sends nothing)

The data is shaped so one member's needs can be matched against another's offers:

- needs: `lookingForTags` (the form's "Looking for" ticks);
- offers: `openTo`, `roles` and `focus` (expertise);
- nice to have: same `regionGroup`.

src/lib/matching.js holds the rules: which offers answer which need (for example "Grants" is
answered by "Open to: Grant making" or the Funder role), and who may be matched. Matching is
opt in: only members who ticked "Suggest matches for me" (`matchOptIn` of `members` or `anyone`)
get suggestions or are suggested. Listings from before that box have no answer yet, so ask them.

Try it, sending nothing:

```
node scripts/match-run.mjs          # opted-in members only
node scripts/match-run.mjs --all    # a dry look at everyone
```

### How a monthly run would work

1. On the first Monday of the month, run the matcher (a scheduled Netlify function or the Apps Script,
   reading the published /directory-sample.json or members.json).
2. For each opted-in member with a "Looking for" answer: up to 3 suggestions, each with one line on
   why (for example "open to advising"). Skip pairs suggested in the last 6 months.
3. Write the run to a **Matches** tab on the same sheet (month, member, suggestions, reasons), so
   Nick can review or strike rows before anything goes out.
4. After review, send each member one email listing their suggestions, each with a "Request an
   introduction" link. That link starts the same double opt-in flow above, so no one's email is
   shared without a yes.
5. Log what was sent and which suggestions turned into intros, to see whether matches are useful.

Steps 1 to 5 are not built yet. The free-text fields (`lookingFor`, `helpWith`) can sharpen
suggestions later.
