"""Rebuild the V9 standalone game from the published V8 snapshot and JO04 modules."""
import json
import subprocess
from pathlib import Path

here = Path(__file__).resolve().parent
revision = '91dceb331e143c9e6444f605337bbba4d63fbbe1'
html = subprocess.check_output(
    ['git', 'show', revision + ':public/bandle-v8/index.html'], cwd=here
).decode()
marker = 'const bundled = '
start = html.index(marker) + len(marker)
bundle, length = json.JSONDecoder().raw_decode(html[start:])
modules = bundle['scenes']['main']['modules']
for name in ['main-game', 'rice-detail-v6', 'rice-textures', 'rice-view']:
    modules[name] = (here / (name + '.mjs')).read_text(encoding='utf-8')
payload = json.dumps(bundle, ensure_ascii=False, separators=(',', ':'))
html = html[:start] + payload.replace('</script', '<\\/script') + html[start+length:]
html = html.replace("travel('b:city',false);", "travel('jo:4',false);")
html = html.replace('<title>Ecos de Runaterra · Bandle y Jonia', '<title>Ecos de Runaterra · V9')
models = 'https://jaimetalaverabermejo.github.io/ecos-de-runaterra/bandle-v8/modelos/'
html = html.replace("tag.src='./modelos/", "tag.src='" + models)
Path('Ecos_de_Runaterra_V9.html').write_text(html, encoding='utf-8')
