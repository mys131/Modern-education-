# Progress

Order: grades 1 → 10. Grade 9 is done.

| Grade | Status |
|---|---|
| g1 | done: all 8 subjects rewritten |
| g2 | done |
| g3 | done; 176 missing lesson pages added |
| g4 | done |
| g5 | done |
| g6 | done; 99 missing lesson pages added |
| g7 | done |
| g8 | done; 69 missing lesson pages added |
| g9 | done |
| g10 | in progress: lifeskills and english done (2026-12-13); arabic done (term 1 and term 2); math done (46 lessons); physics, chemistry, biology, islamic (23), social, ict still template |

## Grade 2 subjects
- math: done (48 lessons)
- arabic: done (48 lessons)
- english: done (64 lessons)
- islamic: done (48 lessons)
- science: done (36 lessons)
- ict: done (16 lessons)
- social: done (16 lessons)
- lifeskills: done (8 lessons)
Grade 2 complete: 284 lessons, check.js clean (SUSPECT_TOKEN hits are "nan" inside English words like banana).

## Grade 3 subjects
- math, arabic, english: done
- islamic: done (48 lessons, 48 pages added)
- science: done (36 lessons)
- ict: done (16 lessons, 16 pages added)
- social: done (16 lessons)
- lifeskills: done (8 lessons)
Pages added for g3: arabic 48, english 64, islamic 48, ict 16.

## Grade 4 subjects
- math, arabic, islamic, english, ict, lifeskills: rewritten
- science, social: already good quality, kept as is
- no missing lesson pages

## Grade 5 subjects
- math, arabic: fixed earlier
- islamic: done (54 lessons)
- social: done (18 lessons)
- lifeskills: done (8 lessons)
- ict: done (25 lessons)
- science: done (46 lessons)
- english: done (64 lessons)
- no missing lesson pages

## Grade 6 subjects
- all 8 subjects rewritten: science, arabic, english, lifeskills, social, ict, islamic (54), math (62)
- 99 missing lesson pages generated (45 islamic, 54 math)
- check.js: only SUSPECT_TOKEN false positives remain ("nan" in banana etc.)

## Grade 7 subjects
- all 8 subjects rewritten (404 lessons): arabic 75, english 60, ict 25, islamic 53, lifeskills 10, math 83, science 89, social 18
- every source file passes lenbias with no flagged lines (correct option longest: M under 35%, T under 45%)
- check.js: only SUSPECT_TOKEN/UNKNOWN_TYPE false positives remain

## Grade 8 subjects
- all 8 subjects rewritten (377 lessons): arabic 57, english 66, ict 22, islamic 55, lifeskills 11, math 67, science 79, social 20
- 69 missing lesson pages added (math 67, islamic 2)
- every source file passes lenbias with no flagged lines (correct option longest: M under 35%, T under 45%)
- check.js: only DUP_TITLE remains (g8-arabic-2-u12-5 and g8-arabic-1-u5-5 are both "عرض شفوي", as in the book)

## Grade 10 subjects
- lifeskills: done (16 lessons, 24 items incl. unit tests); lenbias M ≤22%, T ≤33% per file
- english: done (80 lessons, 88 items incl. unit tests); lenbias per file M ≤30%, T ≤40%


## Old template lesson pages
Many lesson pages still use the old generic scenes («المفهوم / الضابط / التطبيق», «نقطة أساسية ١»).
After rewriting a subject, rebuild its pages from the new content:
`python3 -I tools/content-rewrite/mkpage.py data-<subject>.js <grade> --template --only=<id prefix>`
