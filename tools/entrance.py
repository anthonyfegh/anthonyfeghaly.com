#!/usr/bin/env python3
"""Bundle the palace, catalog, skills poster and project wall into one offline preview."""
import argparse
import base64
import html
import json
from pathlib import Path
import re
import subprocess

from showroom import ROOT, data_url, inline_css


def bundle(path, esbuild):
    def script(match):
        source = ROOT / match[1].lstrip("/")
        extra = ''
        if source.name == "entrance.js":
            js = subprocess.check_output([esbuild, str(source), "--bundle", "--minify",
                                          "--inject:" + str(ROOT / "tools/preview-location.js"), "--loader:.css=text",
                                          "--format=iife", "--log-level=error"], text=True)
            atlas = "assets/palace/project-prints.webp"
            js = js.replace("/" + atlas, data_url(ROOT / atlas))
            # The game's posters come along, and its links lead to the real site.
            shipped = re.findall(r"project: '(\w+)'", (ROOT / "assets/palace/dawn/projects.js").read_text())
            assert len(set(shipped)) == 42, shipped
            cards = {id: data_url(ROOT / "play" / id / "card.jpg") for id in shipped}
            js, posters = re.subn(r'`/play/\$\{([\w$]+)\}/card\.jpg`', r'offlineCards[\1]', js)
            js, links = re.subn(r'`/play/\$\{([\w$]+)\}/`', r'`https://anthonyfeghaly.com/play/${\1}/`', js)
            assert posters and links
            js = "const offlineCards = " + json.dumps(cards) + ";\n" + js
            # So do the pictures for the card game, next to the script and not in it.
            js, pictures = re.subn(r'`/assets/palace/meridian/art/\$\{([\w$]+)\}\.webp`', r'offlineArt[\1]', js)
            assert pictures == 1, pictures
            art = {p.stem: data_url(p) for p in sorted((ROOT / "assets/palace/meridian/art").glob("*.webp"))}
            extra = '<script type="application/json" id="offline-art">' + json.dumps(art) + '</script>'
            js = "const offlineArt = JSON.parse(document.querySelector('#offline-art').textContent);\n" + js
        else:
            js = source.read_text()
        js = js.replace("fetch('/assets/dots.json')", "fetch('" + data_url(ROOT / "assets/dots.json") + "')")
        if source.name == "stories.js":
            shots = {p.stem: data_url(p) for p in (ROOT / "assets/shots").glob("*.jpg")}
            js = 'const offlineShots = ' + json.dumps(shots) + ';\n' + js.replace('/assets/shots/${n}.jpg', '${offlineShots[n]}')
        if source.name == "skills.js":
            cards = {p.parent.name: data_url(p) for p in (ROOT / "play").glob("*/card.jpg")}
            js = 'const offlineCards = ' + json.dumps(cards) + ';\n' + js.replace('`/play/${o.p}/card.jpg`', 'offlineCards[o.p]')
        code = base64.b64encode(js.encode()).decode()
        defer = ' defer' if source.name != 'catalog-entry.js' else ''
        return f'{extra}<script{defer} src="data:text/javascript;base64,{code}"></script>'

    # The fonts are already in the embedded CSS. A crossorigin preload from a
    # local catalog frame asks WebKit to fetch the same font across file origins.
    page = re.sub(r'<link rel="preload"[^>]+as="font"[^>]*>', '', path.read_text())
    # The file keeps the location picker. Build it from source, never from
    # the network-optimized, split modules served by Pages.
    page = re.sub(r'<!-- palace:assets -->.*?<!-- /palace:assets -->',
                  '<script type="module" src="/assets/palace/entrance.js"></script>', page, flags=re.S)
    page = re.sub(r'(src|href)="(/assets/[^"?]+)\?v=[a-f0-9]+"', r'\1="\2"', page)
    page = re.sub(r'<link rel="stylesheet" href="([^"]+)">',
                  lambda m: '<style>' + inline_css(ROOT / m[1].lstrip('/')) + '</style>', page)
    page = re.sub(r'<script (?:type="module" )?src="([^"]+)"(?: defer)?></script>', script, page)
    page = re.sub(r'((?:src|href)=")(/assets/[^"]+)"',
                  lambda m: m[1] + data_url(ROOT / m[2].lstrip('/')) + '"', page)
    return page.replace('href="/workbooks/"', 'href="https://anthonyfeghaly.com/workbooks/"')


def export(output, esbuild):
    page = bundle(ROOT / "index.html", esbuild)
    templates = []
    for key, path in [('patio', 'catalog/index.html'), ('contents', 'catalog/contents/index.html'), ('skills', 'catalog/skills/index.html')]:
        markup = html.escape(bundle(ROOT / path, esbuild), quote=False)
        templates.append(f'<template id="offline-{key}">{markup}</template>')
    notices = '\n\n'.join(p.read_text() for p in sorted((ROOT / "assets/palace/vendor").glob("*LICENSE.txt")))
    page = page.replace('</body>', '\n'.join(templates) + '\n</body>')
    output.write_text(page.replace('</html>', f'<!-- Third-party notices\n{notices}\n-->\n</html>'))
    print(output)


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('output', nargs='?', type=Path, default=Path.home() / "Downloads/mental-palace-entrance.html")
    parser.add_argument('--esbuild', default='esbuild')
    args = parser.parse_args()
    export(args.output, args.esbuild)
