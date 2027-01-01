from pathlib import Path
import json,re,sys,base64
here=Path(__file__).parent
def read(n):return (here/n).read_text()
s=Path('Ecos_de_Runaterra_V25.html').read_text()
i=s.index('const bundled = ')+len('const bundled = ')
b,n=json.JSONDecoder().raw_decode(s[i:])
v=b['vendor']
m=b['scenes']['main']['modules']['main-hero-motion']
m=m[:m.index(' // Periodic')]+read('hero.inc').replace('GAIT',read('gait.json'))+m[m.index(' let phase='):]
m=m.replace('6.6+r*(3.25+1.95*min(1,speed/9.6))','8.15+r*3.35').replace('theta=phase-1.08','theta=phase').replace('.055+.19*r','.052+.16*r').replace('trunk.rotation.y+=blend','trunk.rotation.x-=stride*channel(phase/(2*Math.PI),3,r)*.64\n trunk.rotation.y+=blend')
m=m[:m.index(' if(blend>0)')]+'''
 if(stride>.001){
  const u=phase/(2*Math.PI)+(side<0?.5:0),q=k=>channel(u,k,r)
  hip.rotation.x+=stride*(q(0)+w*(.41+.34*r))+bend*.48
  knee.rotation.x+=stride*clamp(q(1)*.92+.08*climb,.055,1.92)-bend
  foot.rotation.x=-.83*(hip.rotation.x+knee.rotation.x)+stride*(.12+.40*r)*max(0,sin(u*2*Math.PI))+.25*arc
  // Use the opposite leg to drive free hands instead of the sword grip.
  arm.rotation.x+=stride*(-.69*q(0)+.38*q(2)-w*(.36+.38*r)-.38*r)
  elbow.rotation.x-=stride*(.08+.18*r)*cos(u*2*Math.PI)
 }
 '''+m[m.index(' const drive='):]
m=m.replace('.14+.15*stride','.048+.052*stride').replace('3.85)/2.15','0.4)/2.8')
for key,scene in b['scenes'].items():
 for a in scene['modules']:
  if a.endswith('hero-motion'):scene['modules'][a]=m
def studio():
 parts={k:v[k] for k in ['three','threecore','geometryutils','skeletonutils','gltfloader']}
 parts['motion']=m
 return read('studio.html').replace('MODULES26',json.dumps(parts).replace('</','<\\/')).replace('MODEL26',b['hero'])
Path('Viajero_V26.html').write_text(studio())
if 'solo' in sys.argv:quit()
v['traveller-lens']=read('lens.js')
def wrap(t,*names):
 for name in names:
  old='function '+name+'('
  assert t.count(old)==1,name
  t=t.replace(old,'''function '''+name+'''(...args){const prev=globalThis.owner26;globalThis.owner26={};try{return '''+name+'''26(...args)}finally{globalThis.owner26=prev}}
 function '''+name+'26(')
 return t
def batch(t,lst,expr,owner='globalThis.owner26',solid=False):
 assert expr in t,expr
 t=t.replace(expr,expr[:-2]+','+owner+'])')
 pat=lst+r'\.forEach\(\(\[([a-zA-Z]+,[a-zA-Z]+)\],i\)=>\{mesh.setMatrixAt'
 t,c=re.subn(pat,lst+r'.forEach(([\1,who],i)=>{if(who)(mesh.__owners??=[])[i]=who;'+('mesh.__solid=true;' if solid else '')+'mesh.setMatrixAt',t)
 assert c==1
 return t
def patch(k,t):
 if k=='ionia-daylight':t=re.sub(r" canvas.addEventListener\('(?:wheel|pointermove)'.*","",t)
 if k.endswith('-game'):
  t="import {lens} from 'traveller-lens';\n"+t.replace('function frame(now)',"const orbit26=lens(T,renderer.domElement,scene,hero);\nfunction frame(now)",1)
  t=t.replace('yaw-=e.movementX*.006;', 'yaw-=e.movementX*.006;orbit26.drag(e.movementY);')
  t=t.replace("camera.position.copy(point).add(offset)","orbit26.adjust(offset,dt);camera.position.copy(point).add(offset)",1)
  t=t.replace('renderer.render(scene,camera);','orbit26.check(camera,state.room);renderer.render(scene,camera);',1)
  t=re.sub('const cover=kind===.house.*?kind===.cliff','const cover=kind===\'cliff',t)
  t=t.replace("const top=trees?(q===forest?5.4:4.1):1;","const top=1;")
  if k=='bandle-game':
   t=t.replace('mesh.position.set(x,y,z);mesh.scale.set(w,h,d);group.add(mesh)','mesh.__solid=true;mesh.position.set(x,y,z);mesh.scale.set(w,h,d);group.add(mesh)')
   t=t.replace('if(bandleCut>.5 && f<.946 && length(ray-bandleFocus*f)<radius) discard;','')
  assert t.count('orbit26.')==3,k
  leave={'bandle-game':'photo=-1;overlookTime=0','main-game':'if(vista>=0)cambiarVista(-1);overview=0','noxus-game':'if(view>=0)selectView(-1)'}.get(k)
  if leave:t=t.replace('const orbit26=',"for(const e of ['wheel','pointerdown'])renderer.domElement.addEventListener(e,()=>{"+leave+"});\nconst orbit26=")
  if k=='noxus-game':t=t.replace('mesh.position.set(x,y,z);mesh.scale.set(w,h,d);','mesh.__solid=true;mesh.position.set(x,y,z);mesh.scale.set(w,h,d);')
 if k=='ionia-landscape':
  t=batch(wrap(t,'lodge','tree2','willow'),'rows','[temp.matrix.clone(), new T2.Color(c2)])')
  t=t.replace("mesh.userData.part=k;","mesh.__solid=['crag','bluff','ledge','box','slab'].includes(k);mesh.userData.part=k;")
 if k=='service-sites':t=t.replace('node.position.set(p.x','node.__owner={};node.position.set(p.x')
 if k=='island-craft':
  t=wrap(t,'lodge').replace('house.name=name','house.__owner=globalThis.owner26;house.name=name')
  t=t[:t.index(' function sightline')]+t[t.index(' for(const q of zones)'):];t=t.replace('house.traverse(o=>{if(o.isMesh)sightline(o.material)});','')
 if k=='nox-forge':
  t=batch(wrap(t,'tree','house'),'list','[temp.matrix.clone(),new T.Color(c)])')
  t=t.replace('mesh.receiveShadow=true;mesh.castShadow=m!==light','mesh.__solid=g===shapes.crag||g===shapes.ledge||g===cube;mesh.receiveShadow=true;mesh.castShadow=m!==light')
  t=t.replace('world.add(mesh);g.computeBoundingSphere()', 'mesh.__owner=globalThis.owner26;world.add(mesh);g.computeBoundingSphere()')
  t=t[:t.index(' for(const m of [wood,iron,stone,basalt')]+t[t.index(' const paint=new Map()'):]
 if k=='noxus-visual':
  t=t.replace('for(const i of cells){','for(const i of cells){globalThis.owner26={};').replace('for(const {x,z,dx,dz,length} of stairs){','globalThis.owner26=null;for(const {x,z,dx,dz,length} of stairs){')
  t=t.replace('const basalt=0x323340','globalThis.owner26={};const basalt=0x323340').replace('if(q.id===2)for(const [u,v] of caravans)','globalThis.owner26=null;if(q.id===2)for(const [u,v] of caravans)')
 if k=='bandle-scenery':t=batch(wrap(t,'tree','cottage','rock'),'items','[dummy.matrix.clone(),c])')
 if k=='band-style':t=batch(t,'branches','[tmp.matrix.clone(),new T.Color(c)])')
 if k=='bandle-region-visual':t=wrap(t,'landmark').replace('mesh.position.set(b.x,y,b.z-.24)','mesh.__owner=globalThis.owner26;mesh.position.set(b.x,y,b.z-.24)')
 if k.endswith('-halls'):
  t=t.replace('function part(k,m,c,','const panels26={west:{},east:{},north:{}};function part(k,m,c,')
  t=batch(wrap(t,'post'),'rows','[mx,new T.Color(c)])','panels26[layer]||globalThis.owner26',True)
  t=re.sub(r'group.userData.cutaway=camera=>\{.*?\};','group.userData.cutaway=()=>{};',t,flags=re.S)
 if k=='noxus-bastion-interior':
  t=t[:t.index(' for(const m of Object.values(k))')]+t[t.index(' k.focus=focus'):]
  t=t.replace("let layer='fixed'","let activeWall26;const panels26=new Map();let layer='fixed'")
  t=t.replace("B(stone,u,h/2,t,1,h,1);",'''const horizontal=north||south,axis=horizontal?x:z;
   const before=horizontal?p.cells[z]?.[x-1]:p.cells[z-1]?.[x];
   const key=(horizontal?'h'+z:'v'+x)+':'+h;
   if(before!=='W'||!panels26.has(key))panels26.set(key,{});
   activeWall26=panels26.get(key);
   B(stone,u,h/2,t,1,h,1);''').replace("continue\n  }\n  if(kind!=='.')","activeWall26=null;continue\n  }\n  if(kind!=='.')")
  t=t.replace('const h=w>d?1.14','activeWall26={};const h=w>d?1.14').replace('trim(x+w/2,h-.15,z+d/2,w+.05,.045,d+.05)','trim(x+w/2,h-.15,z+d/2,w+.05,.045,d+.05);activeWall26=null')
  t=batch(wrap(t,'column','shelf','flag','panel','portal'),'list','[mx,new T.Color(c)])','activeWall26||globalThis.owner26',True)
 if k=='demacia-visual':
  t=wrap(t,'district','tower').replace('items.push([x,y,z,w,h,d])','items.push([x,y,z,w,h,d,globalThis.owner26])')
  t=t.replace('items.forEach(([x,y,z,w,h,d],i)=>mesh.setMatrixAt(i,matrix.makeScale(w,h,d).setPosition(x,y,z)));','items.forEach(([x,y,z,w,h,d,who],i)=>{if(who)(mesh.__owners??=[])[i]=who;mesh.setMatrixAt(i,matrix.makeScale(w,h,d).setPosition(x,y,z))});')
  t=t.replace('const h=1.5+variant','globalThis.owner26={};const h=1.5+variant').replace("if(kind==='wall'){","globalThis.owner26=null;if(kind==='wall'){globalThis.owner26={};").replace("if(kind==='bridge'&&","globalThis.owner26=null;if(kind==='bridge'&&")
 return t
for lib in [v,*[sc['modules'] for sc in b['scenes'].values()]]:
 for k,t in lib.items():lib[k]=patch(k,t)
for sc in b['scenes'].values():
 sc['html']=sc['html'].replace('Arrastrar · Girar cámara','Arrastrar · Girar/inclinar · Rueda · Zoom · 0 · Reiniciar cámara')
out=s[:i]+json.dumps(b,separators=(',',':'),ensure_ascii=False).replace('</','<\\/')+s[i+n:]
out=out.replace("travel('noxus-review',false);","travel('jo:4',false);").replace('V25_con_notas','V26_con_notas').replace('version:25,notes','version:26,notes').replace('Notas_V25','Notas_V26')
Path('Ecos_de_Runaterra_V26.html').write_text(out)
