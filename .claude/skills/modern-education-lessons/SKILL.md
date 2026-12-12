---
name: modern-education-lessons
description: Write, rewrite, fix or check lesson content (summaries, notes, activities, questions) and lesson pages for المنصة الحديثة, the free Omani-curriculum learning site in this repository. Use for any work on data-*.js lesson content, template ("templated") lessons, missing lesson pages, wrong or weak questions, the "longest answer is correct" problem, or a grade/subject rewrite (g1–g10).
---

# Writing lessons for المنصة الحديثة

The site teaches the Omani curriculum, grades 1–10, in Arabic (English lessons in English).
Each subject lives in `data-<subject>.js`, one JSON lesson per line. Students are children:
content must be correct, clear, age-appropriate and match the Omani textbook lesson by title.

Tools are in `tools/content-rewrite/`; `README.md` there is the reference for each script.
Progress per grade is in `tools/content-rewrite/PROGRESS.md`; update it when a grade is done.

## 1. Find the work
- `W=/tmp/cr G=g7 node tools/content-rewrite/load.js` then `python3 -I tools/content-rewrite/templated.py g7`
  counts template lessons per subject. Template lessons share filler options such as
  «عكس القاعدة» or «لا علاقة له بالدرس»; they must be rewritten.
- `W=/tmp/cr G=g7 node tools/content-rewrite/check.js` lists structural problems (MISSING_PAGE, DUP_Q_IN_LEVEL …).
  SUSPECT_TOKEN hits on "nan" inside English words (banana) are false positives.

## 2. Write one source file per unit
File `$W/<grade>/<subject>/uN.txt`, every lesson of the unit:

```
@g7-arabic-1-u1-1
S summary: 2–4 sentences that teach the lesson, not describe it
N note            ← exactly 4 N lines
X activity        ← exactly 2 X lines
<21 questions>
```

Question lines:
```
M question || correct | wrong | wrong | wrong >> why
T+ true statement >> correct reason | wrong reason | wrong reason
T- false statement >> correct reason | wrong reason | wrong reason
W writing question >> model answer
```

The 21 questions, in this exact order (pat.py checks the order; count the N and X lines yourself):
`M M M M M T+ W T- M W T+ M W T- M W T+ M W T- W`
(the loader splits them into easy 4, medium 7, hard 10; T+ and T- may swap as the content needs).

Format hazards that break the converter:
- no `|` inside a question or statement (write tally marks in words);
- no `| >>` (empty option) and only one `>>` per line;
- an M line has exactly 4 options, all different, and no `>>` before `||`;
- no two M questions in the same level with the same stem.

## 3. Balanced options — the most important quality rule
Students noticed that the longest option is usually correct. Every wrong option must be
**as long, as specific and as plausible** as the correct one.

Bad (correct reason obviously longest):
`T+ الخفاش ثديي. >> صحيح، لأنه يلد صغاره ويرضعها مع أنه يطير. | لأنه يطير. | لأنه طائر.`

Good (same length, each wrong reason is a real misconception):
`T+ الخفاش ثديي. >> صحيح، لأنه يلد صغاره ويرضعها حليبًا. | خطأ، لأنه يطير بجناحين مثل الطيور. | خطأ، لأنه يضع بيضًا في كهوف مظلمة.`

- Write wrong options as common student mistakes, never as filler («لأنه مستحيل»).
- Vary which option is longest; sometimes the correct one is the shortest.
- Keep the "why"/explanation detail in the `>> why` part of M lines, not in the correct option.
- In math, distractors must not equal the correct value in another form (5/10 vs 1/2) unless
  the question is about simplest form.

Check every file: `python3 -I tools/content-rewrite/lenbias.py FILE.txt` must report no flagged
lines and stay under 35% (M) and 45% (T). For merged data:
`python3 -I tools/content-rewrite/lenbias.py --data g6 --list`.

## 4. Content rules
- Follow the lesson title from the data file; do not invent textbook passages. For a reading text
  you do not have, write questions on its topic, vocabulary, main idea and values.
- Islamic education: avoid contested fiqh details (exact rawatib counts, position of sujud al-sahw,
  prayer during the khutba). Quote Quran text exactly or not at all.
- Oman facts: Muscat is one hour ahead of Riyadh (UTC+4). Prefer Omani names, places and contexts.
- Math: write sources with Western digits, `,` for thousands and `.` for decimals, then convert:
  `python3 -I tools/content-rewrite/mconv.py aN.txt uN.txt` (prints `EQ?` for equations that do
  not add up; remainders, mixed numbers and deliberate "صحح الخطأ" errors are false alarms), and
  `python3 -I tools/content-rewrite/mdupval.py aN.txt` for options with equal values.

## 5. Check, merge, publish
For each source file:
```
python3 -I tools/content-rewrite/pat.py F
grep -nE '\| *>>|>>.*>>' F            # must print nothing
python3 -I tools/content-rewrite/dupopt.py F
python3 -I tools/content-rewrite/lenbias.py F
```
Then merge all units of the subject:
```
cat u*.txt > t.all && python3 -I tools/content-rewrite/dsl.py t.all <subj>j
python3 -I tools/content-rewrite/merge2.py data-<subject>.js <subj>j
W=/tmp/cr G=g7 node tools/content-rewrite/load.js >/dev/null && W=/tmp/cr G=g7 node tools/content-rewrite/check.js
python3 -I tools/content-rewrite/mkpage.py data-<subject>.js g7     # missing lesson pages only
python3 -I tools/content-rewrite/addmeta.py                          # preview tags + sitemap.xml
python3 -I tools/build-data.py                                       # REQUIRED: rebuild d/ (what the site loads)
rm -rf tools/content-rewrite/__pycache__
timeout 150 node tools/content-rewrite/spot.js /lesson/<id> /test/<unitId>   # expect: errors []
```
The site does not load data-*.js directly: it loads `d/<subject>.js` (lessons without questions)
and `d/q-<grade>-<subject>.js` on demand. Always run `tools/build-data.py` after changing
data-*.js and commit `d/` and `index.html` with it; `python3 -I tools/build-data.py --check` must pass.

Commit one subject (or term) per commit, push the working branch, and record the subject in
PROGRESS.md. Never merge to main unless the user asks.
