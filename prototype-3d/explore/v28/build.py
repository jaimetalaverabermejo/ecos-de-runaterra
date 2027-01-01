"""Reproduce the approved Sett locomotion using the V27 game and the comparison viewer."""
import json,re
from pathlib import Path
src=Path('Ecos_de_Runaterra_V27.html').read_text()
candidate=Path(__file__).with_name('sett.inc').read_text()
def clips(module):
    return json.loads(re.search('const clips=(.+)',module)[1])
i=src.index('const bundled = ')+len('const bundled = ')
pack,size=json.JSONDecoder().raw_decode(src[i:])
old=pack['scenes']['main']['modules']['main-hero-motion']
selected=[clips(old)[0],*clips(candidate)[1:]]
assert [x['name'] for x in selected]==['Idle1','Run_Slow','Run_Base']
assert all(len(x['frames'])==48 for x in selected)
new=re.sub('const clips=.+','const clips='+json.dumps(selected,separators=(',',':')),candidate)
# Retain the V27 neutral stance offsets for the V27 idle cycle.
for a,b in [('idle(0)+.14','idle(0)-.19'),('(idle(3)+.16)*.52','idle(3)*.52'),('idle(2)+.18','idle(2)+.12'),("Carry Shen's asymmetrical guard through the shoulders and wrists.","Transfer Sett's shoulder and wrist directions.")]:
    assert a in new
    new=new.replace(a,b)
assert clips(new)==selected
for name,scene in pack['scenes'].items():
    key,=[k for k in scene['modules'] if k.endswith('-hero-motion')]
    assert scene['modules'][key]==old
    scene['modules'][key]=new
    print(name,key)
out=src[:i]+json.dumps(pack,separators=(',',':'),ensure_ascii=False).replace('</','<\\/')+src[i+size:]
for a,b in [('V25 · La galería de la Rosa','V28 · El viajero'),('Notas_Runaterra_V25.json','Notas_Runaterra_V28.json'),('V27_con_notas','V28_con_notas'),('version:27,notes','version:28,notes')]:
    out=out.replace(a,b)
Path('Ecos_de_Runaterra_V28.html').write_text(out)
