"""Build this site's private publication from a trusted native engine package.

Run npm run build:publication -- /new/output/directory.
This repository's publication.local directory contains its private native records and block renderer.
"""
import argparse
import html
import json
import os
from pathlib import Path
import re
import shutil
import subprocess
import sys
import tempfile

SITE = 'events'
ROOT = Path(__file__).resolve().parents[1]
parser = argparse.ArgumentParser(description=__doc__)
parser.add_argument('output', type=Path)
args = parser.parse_args()
engine = ROOT / 'publication.local'
if not (engine / 'resolved-preview.json').is_file():
    parser.error('Install the site-specific publication.local source pack in this checkout.')
output = args.output.resolve()
if output.exists():
    parser.error('Choose a fresh output directory.')
sys.path.insert(0, str(engine))
import render

from bulk_hook import apply_bulk

pages = render.M['pages']
external = json.loads((engine / 'link-targets.json').read_text())
route_index = {route: {'title': title, 'related': []} for route, title in external.items()}
route_index.update(render.pages)
apply_bulk(engine, pages, route_index, render.A, render.SRC)
if not pages or any(page['surface'] != SITE for page in pages):
    parser.error(f'The source pack must contain only {SITE} pages.')
render.pages.update(route_index)
render.titles.update({page['title']: route for route, page in route_index.items()})

def article_link(match):
    surface, slug = match.groups()
    if surface == SITE:
        href = '/generated/' + slug if slug else '/'
    else:
        origin = os.environ.get('PUBLICATION_' + surface.upper() + '_ORIGIN')
        if not origin:
            return 'data-unavailable-route="' + surface + '/' + slug + '"'
        href = html.escape(origin.rstrip('/'), quote=True) + '/generated/' + slug
    return f'target="_top" href="{href}"'

output.parent.mkdir(parents=True, exist_ok=True)
with tempfile.TemporaryDirectory(dir=output.parent) as temp:
    stage = Path(temp) / 'site'
    subprocess.run(['npm', 'run', 'build', '--', '--outDir', str(stage)],
                   env={**os.environ, 'VITE_PUBLICATION': '1'}, cwd=ROOT, check=True)
    shell = (stage / 'index.html').read_text()
    assets = stage / '_publication'
    assets.mkdir()
    for filename in ['style.css', 'interactions.js']:
        shutil.copyfile(engine / 'preview' / filename, assets / filename)
    for page in pages:
        prefix = '/' + SITE + '/'
        route = page['route']
        if not route.startswith(prefix) or not re.fullmatch(r'(?:[a-z0-9-]+/)+', route[len(prefix):]):
            raise ValueError(f'Invalid {SITE} route: {route}')
        slug = route[len(prefix):]
        body = ''.join(render.render_block(block, page) for block in page['blocks'])
        body = re.sub(r'href="/(dignitas|studio|events)/([^"]*)"', article_link, body)
        for filename in set(re.findall(r'/assets/([A-Za-z0-9_.-]+)', body)):
            shutil.copyfile(engine / 'preview/assets' / filename, assets / filename)
        body = body.replace('/assets/', '/_publication/')
        title = html.escape(page['title'], quote=True)
        family = html.escape(page['family'], quote=True)
        article = (f'<!doctype html><html lang="en"><head><title>{title}</title>'
                   '<meta name="viewport" content="width=device-width,initial-scale=1">'
                   '<link rel="stylesheet" href="/_publication/style.css">'
                   '<script defer src="/_publication/interactions.js"></script></head>'
                   f'<body class="{SITE} {family}"><main id="main">{body}</main></body></html>')
        destination = stage / 'generated' / slug
        destination.mkdir(parents=True, exist_ok=True)
        payload = '<template id="publication-document">' + html.escape(article) + '</template>'
        document = re.sub(r'<title>.*?</title>', lambda _: f'<title>{title}</title>', shell,
                          count=1, flags=re.DOTALL)
        document = document.replace('</head>', '<meta name="robots" content="noindex,nofollow"></head>')
        (destination / 'index.html').write_text(document.replace('</body>', payload + '</body>'))
    stage.rename(output)
print(f'Built {len(pages)} {SITE} routes at {output}')
