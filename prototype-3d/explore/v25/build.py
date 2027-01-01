from pathlib import Path as P
import re,sys,json
base=P(__file__).parent
def read(n):return (base/n).read_text()
html=P(sys.argv[1]).read_text()
def script(id):return html.split('<script id="'+id+'"',1)[1].split('>',1)[1].split('</script>',1)[0]
shell=json.loads(script('edition'))
a,raw=script('engine22').split('const bundled = ',1)
raw,c=raw.split(';\nconst scenes=',1)
b=json.loads(raw);v=b['vendor'];m=b['scenes']['noxus']['modules']
assert 'V24 · Interiores' in shell
def splice(s,x,y,t):return s[:s.index(x)]+t+s[s.index(y,s.index(x)):]
s=m['noxus-bastion-interior']
source=v['ionia-halls'];kit=source[source.index('const kits='):source.index('export function hall')].replace('function kit(','function palaceKit(').replace(' kits.set(T,k)',read('kit.inc')+' kits.set(T,k)');s=kit+s
s=s[:s.index('export function buildBastionFloor')]+read('plans.inc')+read('render.inc')
m['noxus-bastion-interior']=s
m['noxus-terrain']="import {estate} from 'noxus-bastion-interior';\n"+m['noxus-terrain'].replace('  q.solid=new','  if(q.id===5)q.structures.push({kind:"estate",name:"Mansión de Vladimir",rect:estate});\n  q.solid=new')
m['nox-forge']=m['nox-forge'].replace(' function house(q,item){',' function house(q,item){\n'+read('front.inc'))
s=m['noxus-game'].replace("['Vladimir',5,70.5,27.5],",'').replace(' const p=plan(q,item,i)',' if(item.kind==="estate")continue;\n const p=plan(q,item,i)')
s=s.replace('let readRosette=false,secretOpen=false;',"""const locks={hatch:false,rose:false,service:false,read:false,...saved?.locks};
let readRosette=locks.read,secretOpen=locks.service;""").replace('visited:state.visited','visited:state.visited,locks')
s=s.replace('buildBastionFloor(plan,group,box,secretOpen);','buildBastionFloor(plan,group,T,secretOpen,locks);').replace("name:'Bastión Inmortal · '+plan.name","name:(id[0]==='V'?'Mansión de Vladimir · ':id==='R'?'':'Bastión Inmortal · ')+plan.name")
s=splice(s,'for(const plan of Object.values(bastionPlans))','const courtPoint=',read('logic.inc'))
s=splice(s,'  secretOpen=true;',"  dialogue('La piedra de la rosa'",'  openService();\n').replace('  readRosette=true;', '  readRosette=true;unlock("read");')
s=s.replace("function drawMini(ctx){","function drawMini(ctx){if(ctx===minimap&&bastionPlans[state.room?.id])return mapFloor(ctx,bastionPlans[state.room.id]);")
s=s.replace("room?'Explora el interior.'","room?(clues[room]||'Explora el interior.')")
s=s.replace("['Cerrar',dismiss],...(expedition?.atlas?", """['Cerrar',dismiss],['Bastión Inmortal',()=>teleport(...courtDoor)],['Mansión de Vladimir',()=>teleport(...palaceDoor)],...(expedition?.atlas?""")
s=s.replace('let yaw=0,moveYaw=0,wasMoving=false,manual=0,free=false;',"""let yaw=0,moveYaw=0,wasMoving=false,manual=0,free=false;
if(expedition?.arrival==='noxus-review')visitBastion('P0','from_capital',courtDoor);""")
s=s.replace('state.room=room;','state.room=room;yaw=0;moveYaw=0;manual=1.5;wasMoving=false;')
s=s.replace('?.(camera.position);','?.(camera.position,point);')
m['noxus-game']=s
c=c.replace("travel('review-temple',false);","travel('noxus-review',false);")
shell=shell.replace('V24 · Interiores','V25 · La galería de la Rosa').replace('version:24','version:25').replace('V24','V25').replace('ecos-v24-field','ecos-v25-field')
v['field-pick']=v['field-pick'].replace('version:24','version:25')
def safe(x):return json.dumps(x,separators=(',',':'),ensure_ascii=False).replace('</script','<\\/script')
parts={'ENGINE':a+'const bundled = '+safe(b)+';\nconst scenes='+c,'MODELS':script('models22'),'FIELD':'{"id":"local","notes":[]}', 'EDITION':safe(shell).replace('<','\\u003c')}
out=re.sub('@@(FIELD|ENGINE|MODELS|EDITION)@@',lambda m:parts[m[1]],shell)
P(sys.argv[2]).write_text(out)
