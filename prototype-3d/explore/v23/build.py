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
def splice(s,start,end,insert):return s[:s.index(start)]+insert+s[s.index(end,s.index(start)):]
s=v['ionia-landscape']
def part(start,end):return s[s.index(start):s.index(end,s.index(start))]
m['nox-forge']=read('forge.mjs').replace('// RESOURCE',part(' const T2=T','    const dirt =')+part('    function carve(type','    const underGrowthMix')+part('    const stalks =','    const tufts ='))
s=m['noxus-terrain'].replace('  q.structures=houseFootprints(q);',"""  q.structures=houseFootprints(q);
  const added={2:['Alojamiento de conductores',58,20,5,2],4:['Granja de suministros',5,51,2,2],7:['Granja litoral',7,59,2,2]}[q.id];
  if(added)q.structures.push({kind:'building',name:added[0],rect:added.slice(1)});
  const names={1:['Aduana del puerto','Almacén del puerto','Taller de ribera','Posada del puerto'],3:['Casa I','Casa II','Casa III','Casa alta I','Casa alta II','Casa doble I','Casa doble II','Casa doble III','Tienda de Basilich','Taberna de Basilich']};
  q.structures.forEach((s,i)=>s.name=names[q.id]?.[i]??s.name);""")
m['noxus-terrain']=s
s="import {forge} from 'nox-forge';\n"+m['noxus-visual']
s=splice(s,'  const materials=', '  function cornerHeight','  const art=forge(T,world,renderedGround),{material,block}=art;\n')
s=splice(s,'  function tree(', '  for(const {zone,p}', '')
s=splice(s,'    block(u,seaLevel+', '  const [gateX','    art.boat(u,v);\n  }\n')
s=splice(s,'new T.MeshStandardMaterial({color:colors.water','  ocean.rotation','art.water);\n  ocean.geometry.attributes.uv.array.forEach((v,i,a)=>a[i]=v*530);\n')
s=s.replace('tile(tread,','tile(tread==="path"&&[3,5].includes(q?.id)?"road":tread,')
s=splice(s,'    const salt=variant','  for(const q of zones){',"""    art.detail(px,pz,h,q,kind,stair);
  }
  const surfaceMesh=art.surface;
  for(const [kind,vertices] of terrain)surfaceMesh(vertices,kind);
  surfaceMesh(shores,'face');surfaceMesh(inland,'water');surfaceMesh(faces,'face');
""")
s=s.replace('block(x,y+3.68,z,.62,.56,.58,0x89847a);',"""block(x,y+3.68,z,.62,.56,.58,0x89847a);
      for(const sign of [-1,1]){
        block(x+sign*.99,y+2.53,z,.28,2.96,.6,0x403943,0,-sign*.29);
        block(x+sign*.28,y+2.08,z+.39,.125,1.35,.067,0xbd8e57,0,-sign*.48);
        block(x+sign*1.41,y+.79,z,.48,.42,.49,0x4d4647);
      }
      block(x,y+2.55,z+.36,.18,2.1,.07,0x952237);""")
m['noxus-visual']=s[:s.index('    for(const {kind,rect:')]+"""    for(const item of q.structures)art.house(q,item);
  }
  art.finish();return material;
}
"""
s=v['ionia-halls']
s=splice(s,' const dark=',' const H=',""" const dark=0x30292c,red=0x673c32,gold=0xc69655,ivory=0xffdaa4,ink=0x24232a,cloth=0x892038;
""")
s=splice(s,' function seal',' function post',""" function seal(x,y,z,r){
   for(const a of [-1,1]){
    trim(x+a*r*.41,y,z,r*.15,r*1.68,.07,-a*.52);
    trim(x+a*r*.23,y+r*.35,z+.02,r*.094,r*.98,.08,-a*.59)
   }
   trim(x,y,z+.04,r*.14,2*r,.07)
 }
""")
s=s.replace("   if(type==='column'){",read('fixtures.inc')).replace('0xe8c99e','0x786960').replace('plain(0xe4bf8e,',"part('cube','stone',0x766a66,").replace('0xb47c50,0x995c3d,0xaf724d,0xbd8755,0xa96c47','0x825c48,0x714b3c,0x886354,0x735242,0x755543')
m['nox-halls']=s
s=v['ionia-interiors']
m['nox-rooms']=read('rooms.mjs').replace('// GEOMETRY',part('const local=(p,','const stairwell=')+part('export function roomFloor','export function approach').replace('stairwell(p,u,v)||','').replace('return height(p,...local(p,x,z));','return 0;'))
s="import {roomFloor,plan,furnish} from 'nox-rooms';\n"+m['noxus-game']
s=splice(s,"  if(state.room?.id==='NO03",'  return state.room?',"""  if(rooms.has(state.room?.id))return roomFloor(rooms.get(state.room.id),x,z);
""")
s=splice(s,' const door=q.portals.find','const capital=',read('access.inc'))
s=s.replace('x:56,z:78','x:56,z:65').replace('0xa8b5b8','0x999796').replace('antialias:false','antialias:true').replace('renderer.setPixelRatio(1);','renderer.setPixelRatio(Math.min(1.45,window.devicePixelRatio||1));')
s=splice(s,'scene.add(new T.HemisphereLight','const world=new',"""const sky=new T.HemisphereLight(0xdce1ee,0x73605a,1.76);
const sun=new T.DirectionalLight(0xffdfbc,1.98);
scene.add(sky,sun,sun.target);
renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFShadowMap;
renderer.toneMapping=T.ACESFilmicToneMapping;renderer.toneMappingExposure=1.14;
sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);
Object.assign(sun.shadow.camera,{left:-22,right:22,top:22,bottom:-22,near:.5,far:115});
sun.shadow.camera.updateProjectionMatrix();sun.shadow.normalBias=.033;sun.shadow.bias=-.00022;
""")
s=s.replace('  if(now-lastRender>=31)',"""  if(room)builtFloors.get(room)?.userData.cutaway?.(camera.position);
  else world.userData.weather(dt,{x:state.x,y:height+.93,z:state.z},camera,view>=0);
  sky.intensity=room?2.45:1.75;
  scene.background.setHex(room?0x231e21:0x999796);
  scene.fog.density=room?.001:view>=0?.012:zone?.id===5?.026:.029;
  sun.target.position.copy(point);
  sun.position.set(point.x-26,point.y+42,point.z+23);
  if(now-lastRender>=14)""")
s=s.replace('mount.add(raw);','mount.add(raw);raw.traverse(o=>{if(o.isMesh){o.castShadow=o.receiveShadow=true}});')
s=s.replace("if(!o.isMesh)return;\n  if((key===","if(!o.isMesh)return; o.castShadow=true;\n  if((key===")
s=s.replace('room?5.5:5.25','room?5.9:4.55').replace('height+.94','height+1.09')

m['noxus-game']=s
c=c.replace("travel('review-temple',false);","travel('noxus-review',false);").replace("const destinations={","const destinations={'noxus-review':'noxus',")
shell=shell.replace('V22 · Templos y notas de campo','V23 · Noxus').replace('version:22','version:23').replace('V22','V23').replace('ecos-v22-field','ecos-v23-field')
v['field-pick']=v['field-pick'].replace('version:22','version:23')
def safe(x):return json.dumps(x,separators=(',',':'),ensure_ascii=False).replace('</script','<\\/script')
parts={'ENGINE':a+'const bundled = '+safe(b)+';\nconst scenes='+c,'MODELS':script('models22'),'FIELD':'{"id":"local","notes":[]}', 'EDITION':safe(shell).replace('<','\\u003c')}
out=re.sub('@@(FIELD|ENGINE|MODELS|EDITION)@@',lambda m:parts[m[1]],shell)
P(sys.argv[2]).write_text(out)
if P('test23').exists():
 for n,code in m.items():P('test23/'+n+'.js').write_text(code)
