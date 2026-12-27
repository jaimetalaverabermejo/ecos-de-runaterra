"""Pack the playable preview into a single offline HTML file."""
from pathlib import Path
import base64
import json
import re
import sys

folder = Path(__file__).resolve().parent
def encoded(data):
    return base64.b64encode(data).decode('ascii')

html = (folder / 'index.html').read_text()
imports = {}
for path in (folder.parent / 'vendor').glob('*.mjs'):
    imports[path.stem] = 'data:text/javascript;base64,' + encoded(path.read_bytes())
for path in folder.glob('*.mjs'):
    if path.name.startswith(('check-', 'build-')):
        continue
    source = re.sub(r"""(['"])\./([\w-]+)\.mjs\1""", lambda m: repr('vastaya-' + m[2]), path.read_text())
    imports['vastaya-' + path.stem] = 'data:text/javascript;base64,' + encoded(source.encode())
hero = encoded((folder.parent / 'assets/characters/protagonista.glb').read_bytes())
html = re.sub(r'<script type="importmap">.*?</script>', lambda _: '<script type="importmap">' + json.dumps({'imports': imports}) + '</script>', html)
html = html.replace('<script type="module" src="./game.mjs"></script>',
                    "<script>globalThis.vastayaHeroBytes=Uint8Array.from(atob('" + hero + "'),c=>c.charCodeAt(0)).buffer;</script>"
                    '<script type="module">import "vastaya-game";</script>')
Path(sys.argv[1]).write_text(html)
