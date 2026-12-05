#!/usr/bin/env python3
"""Export the item showroom, including its models and saved views, as one offline HTML file."""
import argparse
import base64
import html as markup
import mimetypes
from pathlib import Path
import re
import subprocess

ROOT = Path(__file__).resolve().parents[1]
SHOWROOM = ROOT / "showroom"


def data_url(path):
    mime = mimetypes.guess_type(path)[0] or "application/octet-stream"
    return f"data:{mime};base64," + base64.b64encode(path.read_bytes()).decode()


def export(output, esbuild, item=None):
    html = (SHOWROOM / "index.html").read_text()
    if item:
        html = html.replace("<body>", f'<body data-start-item="{markup.escape(item, quote=True)}">', 1)
    css = (SHOWROOM / "showroom.css").read_text()
    css = re.sub(r"url\('([^']+)'\)", lambda match: f"url('{data_url(SHOWROOM / match[1])}')", css)
    js = subprocess.check_output([
        esbuild, str(SHOWROOM / "showroom.js"), "--bundle", "--minify", "--format=iife", "--log-level=error",
    ], text=True)
    js = re.sub(r'''(["'])(\./previews/[^"']+)\1''', lambda match: f'"{data_url(SHOWROOM / match[2])}"', js)
    code = base64.b64encode(js.encode()).decode()
    html = html.replace('<link rel="stylesheet" href="showroom.css">', f"<style>{css}</style>")
    html = html.replace('<script type="module" src="showroom.js"></script>',
                        f'<script defer src="data:text/javascript;base64,{code}"></script>')
    license_text = (ROOT / "assets/palace/vendor/THREE-LICENSE.txt").read_text()
    html = html.replace("</html>", f"<!-- Three.js license\n{license_text}\n-->\n</html>")
    output.write_text(html, encoding="utf-8")
    print(output)


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("output", nargs="?", type=Path,
                        default=Path.home() / "Downloads" / "mental-palace-item-showroom.html")
    parser.add_argument("--esbuild", default="esbuild", help="Path to the esbuild executable")
    parser.add_argument("--item", help="Item to show when the file opens without a hash")
    args = parser.parse_args()
    export(args.output, args.esbuild, args.item)
