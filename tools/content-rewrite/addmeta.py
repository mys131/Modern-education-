#!/usr/bin/env python3
"""Add a description and link-preview (Open Graph) tags to lesson pages, and
rebuild sitemap.xml.

Usage (from the repository root):
  python3 -I tools/content-rewrite/addmeta.py

Safe to run again: pages that already have og:title are left alone. Run it
after mkpage.py so new lesson pages get the tags too. The sitemap lists the
home page and every lesson page that a data-*.js file links to.
"""
import glob, html, json, re

SITE = 'https://mys131.github.io/Modern-education-/'
SUFFIX = ' | المنصة الحديثة'


def tags(page, title):
    t = html.escape(title, quote=True)
    desc = html.escape(f'درس تفاعلي: {title}. شرح بالمشاهد والصوت وأسئلة وأنشطة واختبار، مجانًا على المنصة الحديثة للمنهج العماني.', quote=True)
    return (f'<meta name="description" content="{desc}">\n'
            f'<meta property="og:type" content="article">\n'
            f'<meta property="og:site_name" content="المنصة الحديثة">\n'
            f'<meta property="og:title" content="{t}">\n'
            f'<meta property="og:description" content="{desc}">\n'
            f'<meta property="og:url" content="{SITE}{page}">\n'
            f'<meta property="og:image" content="{SITE}og-image.png">'
            f'<meta property="og:image:secure_url" content="{SITE}og-image.png">'
            '<meta property="og:image:type" content="image/png">'
            '<meta property="og:image:width" content="1200">'
            '<meta property="og:image:height" content="630">'
            '<meta property="og:image:alt" content="المنصة الحديثة: دروس المنهج العماني مجانًا">\n'
            f'<meta property="og:locale" content="ar_AR">\n'
            f'<meta name="twitter:card" content="summary_large_image">\n')


def add_tags():
    done = skipped = 0
    for page in sorted(glob.glob('lesson-*.html')):
        s = open(page, encoding='utf-8').read()
        if 'og:title' in s:
            skipped += 1
            continue
        m = re.search(r'<title>([^<]*)</title>\n?', s)
        if not m:
            print('no <title>:', page)
            continue
        title = html.unescape(m.group(1))
        if title.endswith(SUFFIX):
            title = title[:-len(SUFFIX)]
        s = s[:m.end()] + ('' if m.group(0).endswith('\n') else '\n') + tags(page, title.strip()) + s[m.end():]
        open(page, 'w', encoding='utf-8').write(s)
        done += 1
    print(f'tags added {done}, already had them {skipped}')


def sitemap():
    pages = set()
    for f in glob.glob('data-*.js'):
        for line in open(f, encoding='utf-8'):
            for p in re.findall(r'"page"\s*:\s*"(lesson-[^"]+\.html)"', line):
                pages.add(p)
    pages = sorted(p for p in pages if glob.glob(p))
    urls = [SITE] + [SITE + p for p in pages]
    body = ''.join(f'  <url><loc>{html.escape(u)}</loc></url>\n' for u in urls)
    open('sitemap.xml', 'w', encoding='utf-8').write(
        '<?xml version="1.0" encoding="UTF-8"?>\n'
        '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' + body + '</urlset>\n')
    print(f'sitemap.xml: {len(urls)} urls')


if __name__ == '__main__':
    add_tags()
    sitemap()
