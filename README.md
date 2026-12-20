# Yenoh Pages

Website samples for clients, published at **pages.yenoh.in**. Each folder in `public/sites/` is one sample:

```
public/sites/brampton-immigration/   ->  pages.yenoh.in/brampton-immigration
```

Who can open a sample (on/off, PIN, last day), plus visits, feedback and approvals, is managed in **Yenoh Desk → Samples** (desk.yenoh.in). This site only shows the samples.

## Add a new sample

1. Make a folder in `public/sites/` with a short name: small letters, numbers and dashes, like `sharma-dental`.
2. Put the website in it. It must have an `index.html`.
   - **Plain HTML sites:** copy the files in as they are.
   - **React, Vite, Astro and similar:** run their build and copy the **built** folder (`dist` or `out`), not the source code.
   - **Sites that need a server** (WordPress, PHP, a backend): they cannot go here. Host them elsewhere.
3. Optional: add `sample.json` with a nicer name: `{ "title": "Sharma Dental" }`. Otherwise the page's `<title>` is used.
4. Commit it on a new branch and open a pull request. **The owner clicks Merge on GitHub.** Vercel publishes it in about a minute, and Desk adds it to the Samples page by itself.

> Why a pull request: Vercel only deploys changes from people on the Yenoh Vercel team. A merge done on GitHub by the owner counts as theirs, so it always deploys. Pushing straight to `main` from another account is blocked.

Keep each file under 50 MB (GitHub refuses files over 100 MB). Compress photos (WebP), and put videos on YouTube or Vimeo.

## Preview on your computer

```
npm run dev
```

Then open http://localhost:4300/brampton-immigration. It asks a Desk running on your computer (port 3100) whether the link may open. Add `?deskport=3101` to use a Desk on another port.

## Put it online (one time)

1. Push this folder to a new GitHub repo named **yenoh-pages** (private, so client designs stay hidden).
2. In Vercel: **Add New → Project**, then import `yenoh-pages`. Leave **Framework Preset** as **Other**. The build settings come from `vercel.json`.
3. In the project's **Settings → Environment Variables**, add `PAGES_SECRET`. Use the same long random text as `PAGES_SECRET` in the Desk project, then redeploy both projects.
4. In **Settings → Domains**, add `pages.yenoh.in`. Vercel shows a DNS record (a CNAME for `pages`). Add it in Hostinger's DNS for yenoh.in.
5. In the Desk project, add `PAGES_URL=https://pages.yenoh.in` and redeploy.

## How it works

- `public/viewer.html` + `viewer.js` show every sample with the Yenoh bar. They ask Desk (`desk.yenoh.in/api/pages/...`) whether this link may open.
- When Desk says yes, it gives the browser a pass that lasts 2 hours, signed with `PAGES_SECRET`.
- `middleware.js` runs in front of `/sites/...` and only sends a sample's files to a browser with a valid pass. A paused, expired or PIN-locked sample cannot be opened by typing its file address.
- `scripts/build.js` checks each sample folder on every deploy and writes `samples.json`. Desk reads that list, using the secret.
- Everything is marked `noindex`, and `robots.txt` blocks search engines.
