#!/usr/bin/env python3
"""Build lessons.html: one plain page that links to every lesson, grouped by
grade and subject.

The home page opens lessons through script (#/ links), which search engines
follow poorly. This page gives them ordinary links to every lesson listed in
the data-*.js files, and gives visitors a quick list too.

Usage (from the repository root):
  python3 -I tools/content-rewrite/lessonindex.py
Run it again whenever lessons are added or renamed.
"""
import glob, html, json, os, re

SITE = 'https://mys131.github.io/Modern-education-/'
GRADES = ['g1', 'g2', 'g3', 'g4', 'g5', 'g6', 'g7', 'g8', 'g9', 'g10', 'g11', 'g12']
GRADE_NAME = {'g1': 'الصف الأول', 'g2': 'الصف الثاني', 'g3': 'الصف الثالث', 'g4': 'الصف الرابع',
              'g5': 'الصف الخامس', 'g6': 'الصف السادس', 'g7': 'الصف السابع', 'g8': 'الصف الثامن',
              'g9': 'الصف التاسع', 'g10': 'الصف العاشر',
              'g11': 'الصف الحادي عشر', 'g12': 'الصف الثاني عشر'}
SUBJ = ['arabic', 'islamic', 'math', 'mathadv', 'mathbasic', 'science', 'english', 'social', 'history', 'ict', 'lifeskills',
        'physics', 'chemistry', 'biology']
SUBJ_NAME = {'math': 'الرياضيات', 'mathadv': 'الرياضيات المتقدمة', 'mathbasic': 'الرياضيات الأساسية', 'arabic': 'اللغة العربية', 'english': 'اللغة الإنجليزية',
             'islamic': 'التربية الإسلامية', 'science': 'العلوم', 'ict': 'تقنية المعلومات',
             'social': 'الدراسات الاجتماعية', 'englishskills': 'مهارات اللغة الإنجليزية', 'geoecon': 'الجغرافيا الاقتصادية', 'hadara': 'الحضارة الإسلامية', 'sport': 'الرياضة المدرسية', 'art': 'الفنون التشكيلية', 'career': 'مسارك المهني', 'geotech': 'الجغرافيا والتقنيات الحديثة', 'envsci': 'العلوم البيئية', 'history': 'العالم من حولي', 'lifeskills': 'المهارات الحياتية',
             'physics': 'الفيزياء', 'chemistry': 'الكيمياء', 'biology': 'الأحياء'}


def lessons():
    rows = []
    for f in sorted(glob.glob('data-*.js')):
        for line in open(f, encoding='utf-8'):
            line = line.strip().rstrip(',')
            if not line.startswith('{"id"'):
                continue
            o = json.loads(line)
            page = o.get('page') or ''
            if page.startswith('lesson-') and os.path.exists(page):
                rows.append(o)
    return rows


def summaries(g):
    """Summary video pages of a grade: (page, title)."""
    res = []
    for p in sorted(glob.glob(f'summary-{g}-*.html')):
        t = re.search(r'<title>([^<]*)</title>', open(p, encoding='utf-8').read(20000))
        if t:
            subj = SUBJ_NAME.get(p.split('-')[2], '')
            res.append((p, html.unescape(t[1]).split(' | ')[0].split(' — ')[0].strip() + (f' ({subj})' if subj and subj not in t[1] else '')))
    return res


def num(v):
    try:
        return int(v)
    except (TypeError, ValueError):
        return 0


def build():
    rows = lessons()
    by = {}
    for o in rows:
        by.setdefault(o.get('grade'), {}).setdefault(o.get('subject'), []).append(o)
    e = html.escape
    out, total = [], 0
    for g in GRADES:
        subjects = by.get(g)
        if not subjects:
            continue
        out.append(f'<section><h2 id="{g}">{e(GRADE_NAME[g])}</h2>')
        for s in sorted(subjects, key=lambda s: SUBJ.index(s) if s in SUBJ else 99):
            seen, items = set(), []
            for o in sorted(subjects[s], key=lambda o: (num(o.get('term')), num(o.get('unit')), num(o.get('no')))):
                if o['page'] in seen:
                    continue
                seen.add(o['page'])
                items.append(f'<li><a href="{e(o["page"])}">{e(o.get("title", "").strip())}</a></li>')
            total += len(items)
            out.append(f'<h3>{e(SUBJ_NAME.get(s, s))}</h3><ul>' + ''.join(items) + '</ul>')
        sums = summaries(g)
        if sums:
            out.append('<h3>فيديوهات الملخصات</h3><ul>' + ''.join(f'<li><a href="{e(p)}">{e(t)}</a></li>' for p, t in sums) + '</ul>')
        out.append('</section>')
    nav = ' · '.join(f'<a href="#{g}">{e(GRADE_NAME[g])}</a>' for g in GRADES if g in by)
    desc = 'قائمة بكل الدروس التفاعلية المجانية في المنصة الحديثة للمنهج العماني، مرتبة حسب الصف والمادة.'
    page = f'''<!doctype html>
<html lang="ar" dir="rtl">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>كل الدروس | المنصة الحديثة</title>
<meta name="description" content="{e(desc)}">
<link rel="canonical" href="{SITE}lessons.html">
<style>
body{{margin:0;font:16px/1.7 Tahoma,Arial,sans-serif;background:#f4f7ff;color:#14213d}}
main{{max-width:900px;margin:0 auto;padding:16px}}
h1{{font-size:24px}} h2{{margin-top:32px;border-bottom:2px solid #2457d6;padding-bottom:4px}} h3{{font-size:17px;margin:18px 0 6px}}
ul{{margin:0;padding-inline-start:22px}} a{{color:#2457d6}} nav{{line-height:2}}
</style>
</head>
<body>
<main>
<p><a href="./">الصفحة الرئيسية</a></p>
<h1>كل الدروس</h1>
<p>{e(desc)}</p>
<nav>{nav}</nav>
{''.join(out)}
</main>
</body>
</html>
'''
    open('lessons.html', 'w', encoding='utf-8').write(page)
    print(f'lessons.html: {total} links')


if __name__ == '__main__':
    build()
