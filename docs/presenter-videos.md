# Adding a Five-Minute Shifts video

Each founder's talk goes on YouTube, then onto the Five-Minute Shifts page (was the Presenter Series) with one small edit. The video plays right on the page.

## 0. How talks come in
- Presenters submit through the "Presenter Series: talk submissions" Google Form, owned by the MSC Google account. They sign in to Google to upload and get a copy of their answers by email.
- The team folder is in the Mind Shift Collective shared drive: 3. Members/Community, then Presenter Series. It holds the "Presenter Series talks" sheet, a "Final videos" folder, and shortcuts to the form and the uploads.
- The form itself and its uploads folder stay in the owner's My Drive, in "Presenter Series form and uploads (keep in My Drive)". Google Forms turns off file uploads for forms in a shared drive, so do not move them.
- MSC gets an email for every new submission.
- Each submission is a row in the sheet. Track it in the Status column: New, In review, Approved, Live or Declined. Paste the YouTube link and the publish date once it is up. Tick Featured for the talk to show large.
- Video files can be up to 10 GB each. Uploads count against the MSC Google storage, so delete a video from Drive once it is on YouTube.
- The form and sheet links stay in the MSC account, not in this public repo.

## 1. Upload to YouTube
- Upload to the MSC YouTube channel.
- Set visibility to **Public** or **Unlisted**. Private videos will not play on the site.
- Leave **Allow embedding** on (it is on by default, under the video's advanced settings).
- Copy the video's link, for example `https://www.youtube.com/watch?v=abc123XYZ_0` or `https://youtu.be/abc123XYZ_0`. Either form works, and so do Shorts links.

## 2. Add it to the page
All talks live in one file: `src/data/presenter-talks.json`.

1. Copy the `template` block in that file.
2. Paste it at the top of the `talks` list (newest first).
3. Fill it in. Only four fields are needed:
   - `youtube`: the link you copied.
   - `title`: the talk title.
   - `person`: the presenter's name.
   - `org`: their company or organization.
4. The rest (`role`, `month`, `season`, `tagline`, `ask`, `asks`, `lens`, `stage`, `location`) is optional. Delete any line you don't have.

Example with only the required fields:

```json
"talks": [
  {
    "youtube": "https://youtu.be/abc123XYZ_0",
    "title": "Coverage before approval",
    "person": "Presenter Name",
    "org": "Company Name"
  }
]
```

Separate talks with a comma: `{ ... }, { ... }`.

## How the page uses it
- The newest talk is shown large at the top. To feature a different one, add `"featured": true` to it.
- Every other talk gets a card with its video.
- When the first real talk is added, the example talks disappear on their own.
- The video only loads from YouTube when someone presses play, using YouTube's privacy-enhanced player.

## 3. Publish
- Make the edit on a branch, open a pull request, and merge it (or ask Claude Code to prepare it).
- Merging starts a Netlify build, which uses credits. Add several talks in one pull request when you can.
- In Netlify, Nick clicks **Publish deploy** for the change to go live.
