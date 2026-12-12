---
name: modern-education-publish
description: Publish changes to المنصة الحديثة — final checks, commit, push, pull request, merge to main and confirm the GitHub Pages deploy finished. Use when the user asks to publish, upload, merge, "ارفع", "انشر", "ادمج", or asks whether a change is live on the platform.
---

# Publishing المنصة الحديثة

The site is GitHub Pages from `main` of `mys131/Modern-education-`. A change is live only after
it is merged to `main` and the Pages deploy for that merge commit succeeds (about 1–3 minutes).
Work happens on a branch; the user decides when to publish.

## 1. Before committing
Run what applies to the change:
```
python3 -I tools/build-data.py --check        # data-*.js changed → must say "up to date"
python3 -I tools/content-rewrite/addmeta.py   # new lesson pages → tags + sitemap
rm -rf tools/content-rewrite/__pycache__
timeout 150 node tools/content-rewrite/spot.js / /lesson/<id> /diff/lesson/<id> /test/<unitId>   # errors []
git status --short                            # nothing unexpected (no secrets, no scratch files)
```

## 2. Commit and push
- Small focused commits; message says what changed for students or the admin, in English.
- Push the working branch: `git -c push.negotiate=true push -q origin <branch>`.
- Never force-push and never rewrite `main`.

## 3. Pull request and merge — only when the user asks
- Asking "is it live?" is not permission to merge. Ask: open a PR and merge?
- Check it merges cleanly: `git fetch -q origin main && git merge-tree --write-tree origin/main HEAD`.
- Create the PR with `gh api repos/mys131/modern-education-/pulls -f title=… -f head=<branch> -f base=main -F body=@file`
  (body: summary of changes, how it was tested, anything not tested).
- Merge only after the user said so in this conversation:
  `gh api -X PUT repos/mys131/modern-education-/pulls/<n>/merge -f merge_method=merge -f sha=<head sha>`.

## 4. Confirm the deploy
```
gh api "repos/mys131/modern-education-/deployments?per_page=1" --jq '.[0]|"\(.sha) \(.id)"'
gh api repos/mys131/modern-education-/deployments/<id>/statuses --jq '.[0].state'
```
Wait until the newest deployment's sha is the merge commit and its state is `success`.
Then bring the branch up to date: `git fetch -q origin main && git merge -q --ff-only origin/main` and push.

## 5. Tell the user (in Arabic, short)
- the PR link and that it is merged;
- that the deploy succeeded and the site link;
- what they should try themselves (especially anything touching Firebase rules, Supabase or
  admin.html, which cannot be tested from here);
- if pages look old: refresh, or wait a minute.
