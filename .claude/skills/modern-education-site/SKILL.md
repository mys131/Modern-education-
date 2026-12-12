---
name: modern-education-site
description: How the المنصة الحديثة website is built and how to change it safely — index.html routes and views, data loading (d/ and build-data.py), the service worker, CSP, Firebase analytics/admin (tracker.js, admin.html), Supabase school accounts and the school bus (sb.js, bus-ui.js), notices, settings and lesson pages. Use before adding a feature, fixing a bug or changing anything in the site's code (not lesson text; that is modern-education-lessons).
---

# The المنصة الحديثة site

A free static site for the Omani curriculum (grades 1–10), served by GitHub Pages from the
repository root at https://mys131.github.io/Modern-education-/ . No build server: what is in
`main` is what students get, about two minutes after a merge. Users are mostly children on
phones, in Arabic (RTL). The owner works from a phone, so explain results in plain Arabic.

## Files
| File | What it is |
|---|---|
| `index.html` | The whole app: one page, hash routes (`#/lesson/<id>`), all views and CSS inline |
| `lessons.js` | Site texts and lists: `SITE`, `GRADES`, `SUBJECTS`, `LEVELS`, `FAQ` |
| `data-<subject>.js` | Lesson source: one JSON lesson per line (`LESSONS.push`/`UNITS.push`). **Not loaded by the site** |
| `d/<subject>.js`, `d/q-<grade>-<subject>.js` | What the site loads, built by `python3 -I tools/build-data.py` |
| `lesson-*.html` | Stand-alone animated lesson pages (player + scenes inline); linked from a lesson's `page` field |
| `tracker.js` | Anonymous analytics to Firebase **only after consent**, ban check, maintenance mode, consent banner |
| `firebase-config.js` | Public Firebase web config (not a secret) |
| `admin.html` | Owner/editor panel on Firebase: stats, students, bans, announcements, notices, schools |
| `sb.js` | Small Supabase client for school accounts (publishable key only; never a service_role key) |
| `bus-ui.js`, `bus.html` | School bus tracking UI (bus.html is old and unused) |
| `notices.js` | Notices shown at `#/notices` |
| `sw.js` | Service worker: network-first, same-origin only, never caches requests with Authorization |
| `manifest.webmanifest`, `icon-*.png` | Installable app |
| `404.html`, `sitemap.xml` | Arabic not-found page; sitemap built by `tools/content-rewrite/addmeta.py` |

Not in the repository on purpose: Supabase SQL files and Edge Functions (manage-user,
delete-user). Changes there are pasted into the Supabase dashboard by the owner.

## index.html map
- Globals: `LESSONS`, `UNITS`/`UN`, `QV` (question-file versions), `PG` (progress in localStorage),
  `PREF` (name, grade, sound, vibration), `SETTINGS` (from Firebase `settings/site`).
- `route()` reads `location.hash` and calls a view: `home`, `grades`, `grade`, `list`, `lesson`,
  `picker` (activity levels), `runLevel`, `runTest`, `printView` (worksheets with QR), `reviewView`,
  `meView`, `notesView`, `settingsView`, `noticesView`, `schoolView`, `busView`, `faq`, `privacy`.
- `runSession(cfg)` runs every quiz (levels, unit tests, review). Question types: `mcq`
  (`options`, `answer`), `tfr` (true/false with `reasons`, `reason`), `essay`.
- Lessons in memory carry counts only (`lv`, `tn`). Before using `levels` or `test`, a view calls
  `if (needQ(t, () => sameView(args))) return;` which loads `d/q-<grade>-<subject>.js` and redraws.
  Use `hasLv(x)`, `lvCount(x, id)` and `tCount(u)`; never read `x.levels` without `needQ`.
- Helpers: `$`, `$$`, `esc` (always escape user or data text in HTML), `ar(n)` Arabic digits,
  `toast(msg)`, `barHtml(title)`, `sv(icon)` with icons in `IC`, `track(type, data)`.

## Rules when changing the site
- **CSP** is a `<meta>` in index.html: scripts only from self, gstatic, cdnjs, tawk.to, jsdelivr.
  A new external script, font, frame or API host must be added there, and only if really needed.
- **Privacy:** children use the site. Do not send anything to a server before consent
  (`mpConsentState() === "yes"`); no names, phones, photos or precise location of students;
  update the privacy section in `privacy()` whenever data use changes.
- **Secrets:** only public client keys belong in the repo (Firebase web config, Supabase
  publishable key). Never commit a service_role key, a database password or admin credentials.
- **Server rules decide security,** not the page: Firestore rules and Supabase RLS are what stop
  abuse. Points, badges and progress live in localStorage and can be faked — never base prizes or
  money on them without a server-side check.
- After editing `data-*.js`: run `python3 -I tools/build-data.py` and commit `d/` + `index.html`.
- Keep `index.html` inline scripts parsing: 
  `node -e "const s=require('fs').readFileSync('index.html','utf8');for(const m of s.matchAll(/<script(?![^>]*src)[^>]*>([\s\S]*?)<\/script>/g))new Function(m[1]);console.log('ok')"`
- Write Arabic UI text in clear Modern Standard Arabic, short, with Arabic digits via `ar()`.

## Test before committing
- `timeout 150 node tools/content-rewrite/spot.js / /lesson/<id> /diff/lesson/<id> /run/lesson/<id>/easy /test/<unitId> /print/<id>/all`
  must end with `errors []` (a blocked tawk.to or gstatic request in the sandbox is harmless).
- For a visual check, a small Playwright script on `file://…/index.html#/route` with
  `addInitScript(() => localStorage.setItem('mp_consent','no'))` hides the consent banner;
  take the screenshot at a phone size (400×850) and look at it.
- Lesson pages: `node tools/content-rewrite/pgshot.js lesson-x.html /tmp/shot`.

Then publish with the modern-education-publish skill.
