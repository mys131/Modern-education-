# Content rewrite tools

Helper scripts for rewriting the template-generated lesson questions in the `data-*.js` files.
Run every command from the repository root. `W` is a scratch folder (default `/tmp/cr`).
`G` is a grade id (`g1` … `g10`).

## Workflow per subject
1. `W=/tmp/cr G=g2 node tools/content-rewrite/load.js` loads the grade into `$W/g2.json`.
2. `W=/tmp/cr G=g2 node tools/content-rewrite/tmpl.js` lists filler options and stems that many lessons share, which marks template content.
3. Write `$W/g2/<subject>/uN.txt` in the format below: one file per unit, every lesson of the unit, 21 questions each.
4. Check and convert:
   - `python3 -I tools/content-rewrite/pat.py $W/g2/<subject>/uN.txt`
   - `python3 -I tools/content-rewrite/dsl.py $W/g2/<subject>/uN.txt $W/g2/<subject>j`
5. `python3 -I tools/content-rewrite/merge2.py data-<subject>.js $W/g2/<subject>j` updates the lessons and rebuilds the unit quizzes and tests.
6. `W=/tmp/cr G=g2 node tools/content-rewrite/check.js` runs the structural checks. "banana" SUSPECT_TOKEN hits are false positives.
7. `node tools/content-rewrite/spot.js /lesson/<id> /test/<unitId>` opens the pages in Chromium and prints any page errors.

## Question file format
```
@lesson-id
S summary
N note            (one line per note)
X exercise        (one line per exercise)
M question || correct | wrong | wrong | wrong >> why
T+ true statement >> correct reason | wrong reason | wrong reason
T- false statement >> correct reason | wrong reason | wrong reason
W writing question >> model answer
```

Write the questions in this order:
- easy: `M M M M`
- medium: `M T W T M W T`
- hard: `M W T M W T M W T W`

An `M` line must not contain `>>` before `||`.

## Missing lesson pages
`python3 -I tools/content-rewrite/mkpage.py data-<subject>.js <grade>` writes every missing lesson page of that grade.
It uses `lesson-absolute-object.html` as the player and builds the scenes from the lesson's summary, notes and exercises, plus four quiz scenes from its easy questions.
Rewrite the lesson content first, because the page is built from it. `--all` rebuilds pages this script made before.

## Quality checks
- `python3 -I tools/content-rewrite/templated.py g7` counts template lessons per subject (run `load.js` first is not needed; it reads `data-*.js`).
- `python3 -I tools/content-rewrite/dupopt.py FILE.txt` lists M lines with repeated options or not exactly 4 options.
- `python3 -I tools/content-rewrite/lenbias.py FILE.txt` flags questions whose correct option is clearly the longest, and prints the share per file (keep M under 35%, T under 45%). `--data g6 --list` measures merged data.
- Math sources: write Western digits, then `python3 -I tools/content-rewrite/mconv.py aN.txt uN.txt` converts to Arabic digits and checks simple equations; `python3 -I tools/content-rewrite/mdupval.py aN.txt` lists options with equal values.

## Lesson page tags and sitemap
`python3 -I tools/content-rewrite/addmeta.py` adds a description and link-preview tags to lesson pages that lack them and rebuilds `sitemap.xml`. Run it after `mkpage.py`.

The full lesson-writing guide for Claude is the project skill `.claude/skills/modern-education-lessons/SKILL.md`.

## Publishing data changes
The site loads `d/<subject>.js` and, on demand, `d/q-<grade>-<subject>.js`, not `data-*.js`.
After any change to `data-*.js`, run `python3 -I tools/build-data.py` and commit `d/` and `index.html`.
`python3 -I tools/build-data.py --check` exits 1 when `d/` is out of date.
