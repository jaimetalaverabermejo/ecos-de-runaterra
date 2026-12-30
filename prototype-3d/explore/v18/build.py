import json,sys
from pathlib import Path
here=Path(__file__).parent
html=Path(sys.argv[1]).read_text()
a=html.index('const bundled = ')+16
b=html.index(';\nconst scenes=',a)
bundle=json.loads(html[a:b])
for name in ['ionia-daylight','ionia-landscape']:
    bundle['vendor'][name]=(here/(name+'.mjs')).read_text()
bundle['scenes']['main']['modules']['main-visual']=(here/'main-visual.mjs').read_text()
prefix=html[:a].replace('V17 · Jonia','V18 · Jonia')
payload=json.dumps(bundle,separators=(',',':'),ensure_ascii=False).replace('</script','<\\/script')
Path(sys.argv[2]).write_text(prefix+payload+html[b:])
