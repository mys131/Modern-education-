---
name: modern-education-review
description: Review المنصة الحديثة for security, children's privacy and content quality — before publishing a feature, after a big change, or when the user asks "فيه عيوب؟", "راجع المنصة", "is it safe?". Covers secrets, CSP, consent, Firebase rules and Supabase RLS assumptions, school bus location data, and lesson quality (template lessons, answer-length bias, duplicates).
---

# Reviewing المنصة الحديثة

Most users are children in Oman. Oman's Personal Data Protection Law (Royal Decree 6/2022)
requires a guardian's consent for children's data. Report findings in plain Arabic, most
serious first, each with: what is wrong, why it matters, how to fix, and effort. Say what you
could not check (live Firebase rules, Supabase policies and Edge Functions are not in the repo).

## 1. Security
- **Secrets:** `git grep -nE "service_role|sb_secret_|-----BEGIN|password\"?\s*[:=]\s*[\"'][^\"']{6,}" -- ':!data-*' ':!d/*' ':!lesson-*'`.
  Only the Firebase web config and the Supabase publishable key may be in the repo.
- **CSP** meta in index.html: no new wildcard hosts; `object-src 'none'` stays.
- **HTML injection:** any data, user input or server text placed in `innerHTML` must go through
  `esc()` (index.html, admin.html) or `textContent`.
- **Trust boundary:** anything decided in the browser (points, badges, quiz scores, bans by
  browser id, school roles shown in the UI) can be faked. Real protection must be in Firestore
  rules / Supabase RLS / Edge Functions. Flag any feature (prizes, wallet, competitions,
  homework grades) that trusts the browser.
- **admin.html:** every write needs a role check on the server side (Firestore rules), not only a
  disabled button.
- **Service worker:** must not cache cross-origin or authenticated responses.

## 2. Privacy
- Nothing is sent to Firebase before consent (`tracker.js` `start()` runs only after «أوافق»).
- No names, phone numbers, photos or precise location of students are collected.
- The privacy page (`privacy()` in index.html) matches what the code actually does.
- School bus: only the latest position per active trip, deleted when the trip ends; visible only
  to the same school. Remind the owner about written consent from the school and driver.

## 3. Content quality
```
python3 -I tools/content-rewrite/templated.py g7            # template lessons left per subject
W=/tmp/cr G=g7 node tools/content-rewrite/load.js >/dev/null && W=/tmp/cr G=g7 node tools/content-rewrite/check.js
python3 -I tools/content-rewrite/lenbias.py --data g7 --list   # correct answer = longest option?
```
Targets: templated 0; no DUP_Q_IN_LEVEL or MISSING_PAGE; correct option longest in at most ~35%
of mcq and ~45% of tfr. Spot-read a few lessons per subject for wrong facts, Islamic content that
takes sides on contested fiqh, and questions that do not match the lesson title.

## 4. Speed and reliability
- First load: `d/<subject>.js` only; `index.html` must not load `data-*.js`.
- `python3 -I tools/build-data.py --check` passes.
- `spot.js` on home, a lesson, a level, a unit test and a worksheet → `errors []`.
