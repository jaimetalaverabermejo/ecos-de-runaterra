"""Bundle the four exploration scenes into one HTML with shared engine and hero."""
import base64
import json
from pathlib import Path
import re
import sys

folder = Path(__file__).resolve().parent
root = folder.parent
html = (folder / 'index.html').read_text()
vendor = {p.stem: p.read_text() for p in (root / 'vendor').glob('*.mjs')}
scenes = {}
for key, directory, hero_global in (
    ('bandle', 'bandle-grey', 'bandleHeroBytes'),
    ('main', 'ionia-grey', 'ioniaHeroBytes'),
    ('forest', 'vastaya-grey', 'vastayaHeroBytes'),
    ('outer', 'ionia-outer-grey', 'vastayaHeroBytes'),
):
    source_dir = root / directory
    modules = {}
    for path in source_dir.glob('*.mjs'):
        if path.name.startswith(('check-', 'build-')):
            continue
        modules[f'{key}-{path.stem}'] = re.sub(
            r"""(['"])\./([\w-]+)\.mjs\1""",
            lambda m: repr(f'{key}-{m[2]}'), path.read_text())
    scenes[key] = dict(html=(source_dir / 'index.html').read_text(), modules=modules,
                       heroGlobal=hero_global, entry=f'{key}-game')
hero = base64.b64encode((root / 'assets/characters/protagonista.glb').read_bytes()).decode()
payload = json.dumps(dict(hero=hero, vendor=vendor, scenes=scenes), ensure_ascii=False).replace('<', '\\u003c')
Path(sys.argv[1]).write_text(html.replace('const bundled = null; // Bundle payload', f'const bundled = {payload};'))
