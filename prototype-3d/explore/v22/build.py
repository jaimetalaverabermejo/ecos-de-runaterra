from pathlib import Path as P
import re,sys,json
base=P(__file__).parent
def read(n):return (base/n).read_text()
a,raw=P(sys.argv[1]).read_text().split('const bundled = ',1)
raw,c=raw.split(';\nconst scenes=',1);b=json.loads(raw);v=b['vendor']
assert 'V21 · Islas de Jonia' in a
a=a.replace('V21 · Islas de Jonia','V22 · Templos y notas de campo')
v['ionia-halls']=read('halls.mjs')
v['field-pick']=read('pick.mjs')
s="import {hall} from 'ionia-halls';\n"+v['ionia-interiors']
s=s.replace("const cells=open?", "const nave=sacred.has(id)&&!id.endsWith('pagoda_upper');\n  const cells=(open||nave)?")
s=s.replace("  if(sacred.has(id)){","""  if(nave){
    const altar=fixtures.find(f=>f.type==='altar');
    altar.rect=[p.width/2-1.6,3,3.2,1.1];
    if(p.width>=20)for(const x of [3.5,p.width-3.5])for(const z of [6.8,p.height-5.3]){
      if(!fixtures.some(f=>{const [a,b,w,d]=f.rect;return x>a-.65&&x<a+w+.65&&z>b-.65&&z<b+d+.65}))
        fixtures.push({type:'column',rect:[x-.4,z-.4,.8,.8]});
    }
  }
  if(sacred.has(id)){""")
s=s[:s.index('// The dimensions passed')]+"""export function renderRoom(p,group,T){
  hall(T,group,p,{cell,world,height,stairwell,sacred})
}
"""+s[s.index('export function interiorAccess'):]
s=s.replace('renderRoom(p,group,box);','renderRoom(p,group,T);').replace('    sync(id){','    cut(id,pos){built.get(id)?.userData.cutaway?.(pos)},\n    sync(id){')
v['ionia-interiors']=s
s=v['ionia-daylight'].replace(' let zoom=',""" const exteriorSky=scene.background,night=new T.Color(0x101d29);
 const glow=new T.PointLight(0xffb368,0,9,1.75);scene.add(glow);
 let zoom=""")
s=s.replace('sun.castShadow=!room;',"""scene.background=room?night:exteriorSky;
   scene.fog.density=room?.009:.030;
   glow.intensity=room?9:0;glow.position.set(x-1.6,y+3.45,z+.3);
   sun.intensity=room?2.36:3.46;
   sun.castShadow=true;""")
v['ionia-daylight']=s.replace('if(room)return;', 'if(room){sun.position.set(x-4,y+22,z+6);return;}')
s=v['island-craft'].replace('   row(0,1,0);',"""   row(0,1,0);
   // Lower eaves, mortised brackets, brass bosses and a lit entrance.
   const face=z+d/2,beamY=base+3.14*sy;
   for(const side of [-1,1]){
     const X=x+side*(w*.5-.24);
     for(const height of [.41,2.88])box(brass,X,base+height*sy,face+.19,.205,.065,.113,matte);
     bar(ink,[X,beamY-.49,face+.09],[X,beamY,face+.49],.102);
     box(oak,X,beamY,face+.33,.224,.119,.69);
     box(brass,X,beamY,face+.687,.134,.074,.026,matte);
     for(let j=0;j<3;j++)box(j===1?brass:ink,door+side*sx*(1.13+j*.056),base+sy*1.52,face+.41*sz,.044,sy*2.88,.059,matte);
     for(let j=0;j<Math.ceil(d);j++){
       const v=z-d/2+(j+.5)*d/Math.ceil(d),u=x+side*w*.5;
       const depth=Math.max(.31,base-top(u,v)+.4);
       box(j%2?0x917c6b:0x7d7169,u,base+.14-depth/2,v,.24,depth,d/Math.ceil(d)-.009,rockMat);
     }
   }""")
v['island-craft']=s
s=v['ionia-landscape'].replace(' let base=y;\n for(let level=0;level<tiers;level++){',""" let base=y;
 const wallH=Math.max(2.5,Math.min(w*.68,3.55)),face=z+d/2;
 const frame=Math.min(1.7,w*.32);
 for(const side of [-1,1]){
   const u=x+side*(frame*.5+.065);
   add('box',plankMat,0x522927,u,y+wallH*.43,face+.139,.112,wallH*.86,.128);
   for(const h of [.19,.61,.8])add('box',matte,gold,u,y+h*wallH,face+.211,.123,.048,.045);
   add('orb',matte,gold,x+side*.089,y+1.09,face+.14,.04,.055,.04);
   const v=x+side*w*.334;
   for(const h of [.37,.44,.67,.74])add('box',plankMat,0x63302d,v,y+h*wallH,face+.111,w*.26,.045,.066);
   for(const h of [.19,.87])add('box',plankMat,0x542729,v,y+h*wallH,face+.14,w*.28,.099,.176);
   contact(v,face,.98,.46);
 }
 add('box',plankMat,0x592c25,x,y+wallH*.855,face+.146,frame+.5,.14,.286);
 add('box',matte,gold,x,y+wallH*.893,face+.296,frame+.52,.036,.046);
 for(let level=0;level<tiers;level++){""")
assert 'const wallH=' in s
v['ionia-landscape']=s
for k,g in b['scenes'].items():
 m=g['modules'];n=g['entry']
 s="import {survey} from 'field-pick';\n"+m[n]
 s+="\nsurvey({T,scene,renderer,camera,hero,state,zoneAt,key:'"+k+"'});\n"
 if k in ['main','forest','outer']:
  s=s.replace('renderer.render(scene,camera);','if(room)roomAccess.cut(room,camera.position);renderer.render(scene,camera);',1)
 if k=='outer':
  s+="""
if(expedition?.arrival==='review-temple'){
 const id='jo20_trial_shrine_interior_01',out=npcDoors.get(id);
 if(out)roomAccess.enter(id,'from_outside',out,undefined,'Santuario del Espíritu');
}
"""
 m[n]=s
c=c.replace("const destinations={","const destinations={'review-temple':'outer',").replace("travel('jo:15',false);","travel('review-temple',false);")
c=c.replace('function onKey(e){','function onKey(e){if(document.getElementById("notebook")?.open)return;')
c=c[:c.rindex('</body>')]+read('notes.html')+c[c.rindex('</body>'):]
assert '@@FIELD@@' in c
def safe(x):return json.dumps(x,separators=(',',':'),ensure_ascii=False).replace('</script','<\\/script')
html=a+'const bundled = '+safe(b)+';\nconst scenes='+c
parts={}
def capture(m):
 name='engine' if m[1].lstrip().startswith('const bundled') else 'models'
 parts[name.upper()]=m[1]
 return '<script id="'+name+'22">@@'+name.upper()+'@@</script>'
shell=re.sub(r'<script>(\s*(?:const bundled = |window.runaterraEchoHeight=).*?)</script>',capture,html,flags=re.S)
assert len(shell)<300000 and len(parts)==2
parts['FIELD']='{"id":"local","notes":[]}'
parts['EDITION']=safe(shell).replace('<','\\u003c')
html=re.sub('@@(FIELD|ENGINE|MODELS|EDITION)@@',lambda m:parts[m[1]],shell)
P(sys.argv[2]).write_text(html)
if P('test22').exists():
 for n,code in v.items():P('test22/'+n+'.js').write_text(code)
 for g in b['scenes'].values():
  for n,code in g['modules'].items():P('test22/'+n+'.js').write_text(code)
