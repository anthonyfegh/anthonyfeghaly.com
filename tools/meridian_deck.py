#!/usr/bin/env python3
"""Make a self-contained collector's copy using the same renderer and match as the site."""
import argparse
import json
from pathlib import Path
import re
import subprocess

from showroom import ROOT, data_url, inline_css


def with_panoramas(js):
    # Only the town and table are bitmaps. All the 85 two-hour illustrations
    # are already in the module. Leave the old miniature studies out of previews.
    js, refs = re.subn(r'`/assets/palace/meridian/art/\$\{([\w$]+)\}\.webp`', r'offlineArt[\1]', js)
    if refs != 1:
        raise ValueError(f'Expected one lookup for the Meridian panoramas, got {refs}')
    art = ROOT / 'assets/palace/meridian/art'
    names = [f'{scene}-{time}' for scene in ['title', 'tall', 'strip', 'slate', 'stone']
             for time in ['day', 'night']]
    urls = {name: data_url(art / f'{name}.webp') for name in names}
    js = "const offlineArt = JSON.parse(document.querySelector('#offline-art').textContent);\n" + js
    return js, '<script type="application/json" id="offline-art">' + json.dumps(urls) + '</script>'


def export(output, esbuild):
    source = ROOT / 'tools/meridian-deck'
    js = subprocess.check_output(
        [esbuild, str(source / 'viewer.js'), '--bundle', '--minify', '--format=iife', '--log-level=error'],
        text=True)
    script, images = with_panoramas(js)
    html = (source / 'viewer.html').read_text()
    html = html.replace('<link rel="stylesheet" href="viewer.css">',
                        '<style>' + inline_css(source / 'viewer.css') + '</style>')
    html = html.replace('<script type="module" src="viewer.js"></script>',
                        images + '<script>' + script + '</script>')
    output.write_text(html)
    print(output)


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('output', nargs='?', type=Path,
                        default=Path.home() / 'Downloads/Meridian - The Illustrated Deck.html')
    parser.add_argument('--esbuild', default='esbuild')
    args = parser.parse_args()
    export(args.output, args.esbuild)
