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
assert 'V23 · Noxus' in shell
v['room-art']=read('rooms.mjs')
for mods,key in [(v,'ionia-halls'),(m,'nox-halls')]:
 s=mods[key]
 if mods is v:
  s=s.replace('if(grand||dojo||stage)','if(dojo||stage)').replace('0xe4bf8e','p.theme==="eclipse"?0x413449:p.theme==="grove"?0x598055:0xe4bf8e')
  s=s.replace('box([0xb47c50','box((p.theme==="eclipse"?[0x332640,0x44334b,0x312438,0x453850,0x453849]:p.theme==="grove"?[0x6f5030,0x655130,0x69402c,0x765030,0x694a32]:[0xb47c50').replace('0xa96c47][','0xa96c47])[')
  s=s.replace("pane('paper',ivory","pane(p.theme==='eclipse'?'silk':'paper',p.theme==='eclipse'?0x733e59:ivory")
 s=s.replace(' for(const {rect:[a,b,c,e],type} of p.fixtures){',""" const detail=dress(T,group,p,{part,box,plain,trim,lamp,grand,back,H,W,D,s,dark,red,gold,ink,ivory,cloth,wall:on=>wallArt=on});
 for(const {rect:[a,b,c,e],type} of p.fixtures){""").replace("   if(type!=='prayer-mat')","   if(detail(type,x,z,w,d))continue;\n   if(type!=='prayer-mat')")
 assert 'const detail=dress' in s and 'if(detail(' in s
 mods[key]="import {dress} from 'room-art';\n"+s
v['ionia-interiors']="import {layout as compose} from 'room-art';\n"+v['ionia-interiors'].replace('return [id,{...p,id,cells','return [id,compose({...p,id,cells').replace('?.76:.67)}];','?.76:.67)},sacred.has(id))];')
m['nox-rooms']="import {layout as compose} from 'room-art';\n"+m['nox-rooms'].replace('return {id,name,width','return compose({id,name,width').replace('1.42)*scale}','1.42)*scale},false,true)')
c=c.replace("travel('noxus-review',false);","travel('review-temple',false);")
s=b['scenes']['outer']['modules']['outer-game']
b['scenes']['outer']['modules']['outer-game']=s.replace("const id='jo20_trial_shrine_interior_01',out=npcDoors.get(id);","const id='jo17_kinkou_interior_01',out=npcDoors.get(id);").replace("out,undefined,'Santuario del Espíritu'","out,undefined,'Templo Kinkou'")
shell=shell.replace('V23 · Noxus','V24 · Interiores').replace('version:23','version:24').replace('V23','V24').replace('ecos-v23-field','ecos-v24-field')
v['field-pick']=v['field-pick'].replace('version:23','version:24')
def safe(x):return json.dumps(x,separators=(',',':'),ensure_ascii=False).replace('</script','<\\/script')
parts={'ENGINE':a+'const bundled = '+safe(b)+';\nconst scenes='+c,'MODELS':script('models22'),'FIELD':'{"id":"local","notes":[]}', 'EDITION':safe(shell).replace('<','\\u003c')}
out=re.sub('@@(FIELD|ENGINE|MODELS|EDITION)@@',lambda m:parts[m[1]],shell)
P(sys.argv[2]).write_text(out)
