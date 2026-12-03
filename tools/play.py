#!/usr/bin/env python3
"""Writes one page per project, /play/<id>/, so each one can be shared on its own.

Each page is index.html with that project's name, sentence and picture in the <head> (WhatsApp, iMessage and the
rest read those without running any JavaScript). home.js sees the address and opens the project.

    python3 tools/play.py          after any change to index.html
    python3 tools/play.py --check  says which pages are out of date, writes nothing
"""
import html, pathlib, re, shutil, sys

ROOT, SITE, check = pathlib.Path(__file__).resolve().parent.parent, 'https://anthonyfeghaly.com', '--check' in sys.argv
src = (ROOT / 'index.html').read_text('utf8'); play = ROOT / 'play'; stale = []
HEAD = re.compile(r'<title>.*?(?=<link rel="icon")', re.S); assert HEAD.search(src)
found = re.findall(r'<article class="[^"]*" id="([\w-]+)" data-name="([^"]*)">.*?<p class="lead">(.*?)</p>', src, re.S)
assert len(found) == src.count('<article '), 'an article has no id, name or sentence'
attr = lambda s: html.escape(html.unescape(re.sub(r'<[^>]+>', '', s)).strip(), quote=True).replace('&#x27;', "'")

for id, name, lead in found:
    n, d, url, pic = attr(name), attr(lead), f'{SITE}/play/{id}/', play / id / 'card.jpg'
    img = f'{SITE}/play/{id}/card.jpg' if pic.exists() else f'{SITE}/assets/img/og.jpg'
    if not pic.exists(): print('no picture yet:', id, '(node tools/cards.mjs', id + ')')
    head = f'''<title>{n} | Anthony Feghaly</title>
<meta name="description" content="{d}">
<link rel="canonical" href="{url}">
<meta property="og:type" content="website">
<meta property="og:site_name" content="Anthony Feghaly">
<meta property="og:url" content="{url}">
<meta property="og:title" content="{n}">
<meta property="og:description" content="{d}">
<meta property="og:image" content="{img}">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta property="og:image:alt" content="{n}">
<meta name="twitter:card" content="summary_large_image">
'''
    page = HEAD.sub(lambda _: head, src, 1).replace('<html lang="en">', '<html lang="en" class="direct">', 1)
    page = page.replace('<head>', '<head>\n<!-- written by tools/play.py from index.html: edit that, not this -->', 1); out = play / id / 'index.html'
    if not out.exists() or out.read_text('utf8') != page:
        stale.append(id)
        if not check: out.parent.mkdir(parents=True, exist_ok=True); out.write_text(page, 'utf8')

gone = [p for p in play.iterdir() if p.is_dir() and p.name not in {f[0] for f in found}] if play.exists() else []
for p in gone:
    stale.append(p.name + ' (no longer on the wall)')
    if not check: shutil.rmtree(p)
print(f'{len(found)} projects,', f"{len(stale)} {'out of date' if check else 'written'}:" if stale else 'all up to date', ' '.join(stale))
sys.exit(check and bool(stale))
