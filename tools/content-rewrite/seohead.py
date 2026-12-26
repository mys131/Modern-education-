#!/usr/bin/env python3
"""Give every lesson page its own search title, description, address and link preview,
taken from the data-*.js files, and put a canonical address on the summary pages.

Usage (from the repository root):
  python3 -I tools/content-rewrite/seohead.py
Only tags inside <head> change. Safe to run again (addmeta.py runs it too).
The page without narration.js (an old hand-made page) is left as it is.
"""
import collections, glob, html, json, os, re

SITE = 'https://mys131.github.io/Modern-education-/'
SUFFIX = ' | المنصة الحديثة'
GRADE = dict(zip(['g%d' % i for i in range(1, 13)], 'الأول الثاني الثالث الرابع الخامس السادس السابع الثامن التاسع العاشر الحادي_عشر الثاني_عشر'.replace('_', '\u00a0').split(' ')))
SUBJ = {'math': 'الرياضيات', 'mathadv': 'الرياضيات المتقدمة', 'mathbasic': 'الرياضيات الأساسية', 'arabic': 'اللغة العربية', 'english': 'اللغة الإنجليزية', 'islamic': 'التربية الإسلامية',
        'science': 'العلوم', 'ict': 'تقنية المعلومات', 'social': 'الدراسات الاجتماعية', 'englishskills': 'مهارات اللغة الإنجليزية', 'geoecon': 'الجغرافيا الاقتصادية', 'hadara': 'الحضارة الإسلامية', 'sport': 'الرياضة المدرسية', 'art': 'الفنون التشكيلية', 'career': 'مسارك المهني', 'geotech': 'الجغرافيا والتقنيات الحديثة', 'envsci': 'العلوم البيئية', 'history': 'العالم من حولي', 'lifeskills': 'المهارات الحياتية',
        'physics': 'الفيزياء', 'chemistry': 'الكيمياء', 'biology': 'الأحياء'}
TERM = {'1': 'الفصل الأول', '2': 'الفصل الثاني'}


def esc(s):
    return html.escape(s, quote=True)


def clean(s):
    s = re.sub(r'<[^>]+>', ' ', html.unescape(str(s or '')))
    return re.sub(r'\s+', ' ', re.sub('[\u200e\u200f\u202a-\u202e\u2066-\u2069]', '', s)).strip()


def cut(s, n):
    return s if len(s) <= n else s[:n].rsplit(' ', 1)[0].rstrip(' ،,.:;(') + '…'


def put(head, pat, tag):
    """Replace the tag in the head, or add it after the title."""
    if re.search(pat, head):
        return re.sub(pat, lambda m: tag, head, count=1)
    return re.sub(r'</title>\n?', lambda m: '</title>\n' + tag + '\n', head, count=1)


def meta(head, attr, name, value):
    return put(head, r'<meta %s="%s" content="[^"]*">' % (attr, re.escape(name)), f'<meta {attr}="{name}" content="{esc(value)}">')


def write(page, title=None, desc=None, name=None):
    s = open(page, encoding='utf-8').read()
    i = s.find('</head>')
    if i < 0 or '<title>' not in s[:i]:
        print('no head/title:', page)
        return 0
    h = s[:i]
    h = put(h, r'<link rel="canonical"[^>]*>', f'<link rel="canonical" href="{SITE}{page}">')
    if title:
        h = re.sub(r'<title>[^<]*</title>', lambda m: f'<title>{html.escape(title + SUFFIX)}</title>', h, count=1)
        h = meta(h, 'name', 'description', desc)
        h = meta(h, 'property', 'og:title', name)
        h = meta(h, 'property', 'og:description', desc)
        h = meta(h, 'property', 'og:url', SITE + page)
    if h == s[:i]:
        return 0
    open(page, 'w', encoding='utf-8').write(h + s[i:])
    return 1


def main():
    rows = []
    for f in sorted(glob.glob('data-*.js')):
        for line in open(f, encoding='utf-8'):
            line = line.strip().rstrip(',')
            if line.startswith('{"id"'):
                o = json.loads(line)
                p = o.get('page') or ''
                if p.startswith('lesson-') and os.path.exists(p) and o.get('grade') in GRADE:
                    rows.append(o)
    name = lambda o: f"{clean(o['title'])} — {SUBJ[o['subject']]}، الصف {GRADE[o['grade']]}"
    unit = lambda o: name(o) + f"، {TERM.get(str(o.get('term')), '')}، الوحدة {o.get('unit')}"
    n1, n2 = collections.Counter(map(name, rows)), collections.Counter(map(unit, rows))
    done = 0
    for o in rows:
        if 'narration.js' not in open(o['page'], encoding='utf-8').read():
            continue
        t = name(o) if n1[name(o)] == 1 else unit(o) if n2[unit(o)] == 1 else unit(o) + f"، الدرس {o.get('no')}"
        lead = f"شرح درس «{clean(o['title'])}» بالفيديو والأسئلة، {SUBJ[o['subject']]} الصف {GRADE[o['grade']]}، المنهج العماني، مجانًا."
        done += write(o['page'], t, cut(lead + ' ' + clean(o.get('summary')), 230), t)
    summ = sum(write(p) for p in sorted(glob.glob('summary-g*.html')))
    print(f'search tags: {done} lesson pages and {summ} summary pages changed')


if __name__ == '__main__':
    main()
