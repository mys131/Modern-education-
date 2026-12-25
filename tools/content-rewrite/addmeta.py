#!/usr/bin/env python3
"""Add a description and link-preview (Open Graph) tags to lesson pages, and
rebuild sitemap.xml.

Usage (from the repository root):
  python3 -I tools/content-rewrite/addmeta.py

Safe to run again: pages that already have og:title are left alone. It also
runs fixhead.py (moves the tags into <head>) and lessonindex.py (rebuilds
lessons.html). Run it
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
    extra = ['lessons.html'] if glob.glob('lessons.html') else []
    pages += sorted(glob.glob('summary-g*.html'))  # summary videos
    urls = [SITE] + [SITE + p for p in extra + pages]
    body = ''.join(f'  <url><loc>{html.escape(u)}</loc></url>\n' for u in urls)
    open('sitemap.xml', 'w', encoding='utf-8').write(
        '<?xml version="1.0" encoding="UTF-8"?>\n'
        '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' + body + '</urlset>\n')
    print(f'sitemap.xml: {len(urls)} urls')


def run_tool(name):
    # Run a sibling script; python -I leaves this folder off sys.path.
    import importlib.util, os
    path = os.path.join(os.path.dirname(os.path.abspath(__file__)), name + '.py')
    spec = importlib.util.spec_from_file_location(name, path)
    mod = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(mod)
    return mod


if __name__ == '__main__':
    add_tags()
    run_tool('fixhead').main()       # keep <title>/<meta> inside <head>
    run_tool('seohead').main()       # title, description and address of each page from the data files
    run_tool('lessonindex').build()  # plain links to every lesson
    sitemap()
