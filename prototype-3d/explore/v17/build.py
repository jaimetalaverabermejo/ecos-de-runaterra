"""Pack the regional source modules, preserving the V16 assets, UI and combat."""
import json,sys
from pathlib import Path
here=Path(__file__).parent
html=Path(sys.argv[1]).read_text()
a=html.index('const bundled = ')+16
b=html.index(';\nconst scenes=',a)
bundle=json.loads(html[a:b])
def source(name):
    return (here/(name+'.mjs')).read_text()
for name in ['ionia-daylight','ionia-landscape']:
    bundle['vendor'][name]=source(name)
for key in ['main','forest','outer']:
    modules=bundle['scenes'][key]['modules']
    if key=='main':
        for name in ['rice-view','rice-detail-v6','rice-textures','island-garden']:
            del modules[name]
    original=modules[key+'-game']
    combat=original[original.index('const battleClips='):original.index('const fieldCombat=createFieldCombat')]
    modules[key+'-game']=source(key+'-game').replace('/* COMBAT_V16 */',combat)
    modules[key+'-visual']=source(key+'-visual')
prefix=html[:a].replace('V16 · Habilidades y efectos de combate','V17 · Jonia')
payload=json.dumps(bundle,separators=(',',':'),ensure_ascii=False).replace('</script','<\\/script')
Path(sys.argv[2]).write_text(prefix+payload+html[b:])
