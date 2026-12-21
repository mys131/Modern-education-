#!/usr/bin/env python3
"""Move each lesson page's <title> and <meta> tags into <head>, and mark the
page as Arabic.

Many lesson pages start with a short <head> that closes right away, so the
<title>, description and link-preview tags that follow end up inside <body>,
where search engines may ignore them. This moves the run of <title>/<meta>
lines that comes straight after "</head><body>" to just before "</head>",
and marks <html> as Arabic, right to left (lang="ar" dir="rtl") when it has
no lang or no dir. Nothing visible changes.

Usage (from the repository root):
  python3 -I tools/content-rewrite/fixhead.py

Safe to run again: pages already fixed are left alone.
"""
import glob, re

MARK = '</head><body>\n'
HEADLINE = re.compile(r'(<title>[^\n]*</title>|<meta [^\n]*>)\n')


def fix(s):
    i = s.find(MARK)
    if i < 0:
        return s
    j = k = i + len(MARK)
    while True:
        m = HEADLINE.match(s, k)
        if not m:
            break
        k = m.end()
    moved = s[j:k]
    if moved:
        sep = '' if s[i - 1:i] == '\n' else '\n'
        s = s[:i] + sep + moved + s[i:j] + s[k:]
    if s.lower().startswith('<!doctype html><html>'):
        s = s[:15] + '<html lang="ar" dir="rtl">' + s[21:]
    elif s.startswith('<!doctype html><html lang="ar">'):
        s = s[:15] + '<html lang="ar" dir="rtl">' + s[31:]
    return s


def main():
    changed = 0
    for page in sorted(glob.glob('lesson-*.html')):
        s = open(page, encoding='utf-8').read()
        t = fix(s)
        if t != s:
            open(page, 'w', encoding='utf-8').write(t)
            changed += 1
    print(f'pages fixed: {changed}')


if __name__ == '__main__':
    main()
