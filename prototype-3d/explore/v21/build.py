from pathlib import Path as P
import json,sys
home=P(__file__).resolve().parent
a,raw=P(sys.argv[1]).read_text().split('const bundled = ',1)
raw,c=raw.split(';\nconst scenes=',1);b=json.loads(raw)
a=a.replace('V20 · Bandle','V21 · Islas de Jonia')
c=c.replace("travel('b:plaza',false);","travel('jo:15',false);")
def cut(s,l,r,v):
 i=s.index(l);return s[:i]+v+s[s.index(r,i):]
v=b['vendor']
s=next(path.read_text() for base in (home.parent.parent,home.parent/'prototype-3d') if (path:=base/'runaterra-graphics/architecture.mjs').exists())
s=s.replace('upper=false','upper=false,tone=0x326366,offset=0').replace('jade=0x23515a','jade=tone').replace('const color=[0x347372,0x296367,0x437e78,0x2d6d70,0x325f69]', 'const color=new TH.Color(tone).multiplyScalar([1.13,.91,1.31,1.05,.87]').replace('i*j)%5];','i*j)%5]);')
s=s.replace('tmp.position.fromArray(p);','tmp.position.fromArray(p);if(door)tmp.position.x+=offset;').replace('function put(g','let door=false;function put(g').replace('  // Paired','  door=true;\n  // Paired').replace('  // Tile','  door=false;\n  // Tile')
s=cut(s,'   const light=new TH.PointLight','   for(let j=0;j<2;j++)','')
s=s.replace('[-1.89,0,1.89]', 'D<2.61?[-D*.48,D*.48]:[-1.79,0,1.79]').replace('[-W,-1.23,1.23,W]','[-W,-1.23+(s>0?offset:0),1.23+(s>0?offset:0),W]')
s=s.replace('const a=s*1.35','const a=offset+s*1.35').replace('const px=s*(2.44+j*.63)','const px=s*(W-.83+j*.56)').replace('const a=side*2.35','const a=side*(W-1.10)').replace('const a=side*(W-1.10),e=s*(D+.13);','const a=side*(W-1.10),e=s*(D+.13);if(s>0&&Math.abs(a-offset)<1.99)continue;')
v['ionia-architecture']=s
v['island-craft']=(home/'islands.mjs').read_text()
s=v['ionia-landscape'].replace('world,{heightAt,zoneAt,classify,waterAt,seaLevel,mapBounds,layout}){','world,api,craft){\n const {heightAt,zoneAt,classify,waterAt,seaLevel,mapBounds,layout}=api;')
s=s.replace('biome.needsUpdate=true;return {',"""const islands=craft?.(T,world,api,{add,beam2,contact,lamp2,lanterns,rockMat,plankMat,matte,emissive,moss,ferN:fern,lace,HSH,wood2,color,timber,rock2,geo});
biome.needsUpdate=true;return {islands,timber,rock2,""")
s=s.replace('if(kind==="bridge")bridge(x,z,y,id);',"""if(islands){
  islands.verge(x,z,y,id,kind);
  if(kind==='bridge')islands.deck(x,z,id);
  if(kind==='boulder')return;
 }else if(kind==="bridge")bridge(x,z,y,id);""")
s=s.replace('const size=(.64+a*.51)', 'if(islands?.approach(x,z))return;\n   const size=(.64+a*.51)').replace('id>=14?.16:.29','islands&&[17,20,21].includes(id)?.57:id>=14?.16:.29')
s=s.replace("const r=HSH(x,z),id=zoneAt(x,z)?.id;", "islands?.shore(x,z,high,low,dx,dz);\n const r=HSH(x,z),id=zoneAt(x,z)?.id;")
s=s.replace('const chunks=[];',"""const chunks=[];
 const simplified={};
 if(islands){
   for(const k of ['bole','limb','root','crown']){
    const g=new T.CylinderGeometry(.69,1,1,6);g.setAttribute('color',new T.Float32BufferAttribute(new Float32Array(g.attributes.position.count*3).fill(1),3));simplified[k]=g;
   }
   const fine=geo.stalks.clone();fine.setDrawRange(0,27);simplified.stalks=fine;
   const stone=new T.IcosahedronGeometry(1,0);stone.setAttribute('color',new T.Float32BufferAttribute(new Float32Array(stone.attributes.position.count*3).fill(.84),3));
   for(const k of ['pebble','ledge','bluff','crag','turf'])simplified[k]=stone;
 }""")
s=s.replace('chunks.push([mesh,','mesh.userData.part=k;chunks.push([mesh,').replace('const t=clock.value+=dt;', 'const t=clock.value+=dt;islands?.update(x,z,y);').replace('mesh.visible=Math.hypot(center.x-x,center.z-z)<far+radius;',"""const d=Math.hypot(center.x-x,center.z-z);
   mesh.visible=d<far+radius;
   if(islands&&mesh.visible){
     const k=mesh.userData.part;
     if(simplified[k])mesh.geometry=d>(k==='stalks'?16:k==='limb'?23:30)?simplified[k]:geo[k];
     if(k==='root'||k==='frond'||k==='petal')mesh.visible=d<32;
     if(k==='limb'||k==='spray'||k==='bole')mesh.castShadow=d<32;
   }""")
s=s.replace('if(wet){uv.push(.36,id===4?1:0);continue}',"""if(wet){uv.push(islands&&[[.55,0],[-.55,0],[0,.55],[0,-.55]].some(([u,v])=>classify(x+u,z+v).walk)?.92:.36,id===4?1:0);continue}""")
s=s.replace(' const hue=deck?',""" const hue=islands&&kind.startsWith('stair')?(kind==='stairLight'?0xdbc499:0xb8a887):deck?""")
s=s.replace('vec3 shade=pow(max(earth',"""${craft?`earth=mix(earth,earth*vec3(.69,1.03,1.14),.29*(1.-track)+.26*zoneData.b);
 earth*=.96+.12*texture2D(map,p*.061).r+.045*sin(p.x*.44-p.y*.3);`:''}
  vec3 shade=pow(max(earth""".replace('\\$','$'))
v['ionia-landscape']=s
v['ionia-interiors']=v['ionia-interiors'].replace('  const tone=(x,z)=>', '''  const islands=/^jo(09|1[0-9]|2[01])_/.test(p.id);
  const tone=(x,z)=>''').replace("    if(kind==='W'){",'''    if(islands&&kind==='W'&&z===0&&end-x>2){
      const size=end-x;
      for(const h of [.16,2.32])block(x,z+.69,size,.15,h,.14,0x78746b);
      for(let j=0;j<size;j+=3)block(x+j,z+.69,.15,.15,1.24,2.46,0x78746b);
      for(let j=1.5;j<size-.45;j+=3){
        block(x+j-.56,z+.75,1.12,.08,1.57,1.13,0x78746b);
        block(x+j-.48,z+.8,.96,.08,1.57,.96,0xffcf84);
        for(let l=-1;l<=1;l++)block(x+j+l*.22-.021,z+.87,.042,.05,1.57,.97,0x797367);
        block(x+j-.5,z+.868,1,.05,1.57,.042,0x797367);
      }
    }
    if(kind==='W'){''').replace("else if(kind==='.')block(x,z,end-x,1,y-.075,.15,color);",'''else if(kind==='.'){
      if(!islands)block(x,z,end-x,1,y-.075,.15,color);
      else {
        for(let i=x;i<end;){
          const n=Math.min(end-i,i===x&&z%2?2:4);
          block(i,z,n-.005,.996,y-.075,.15,color===0xaaa18b?color:(z+i)%3?color:0xb98455);
          i+=n;
        }
      }
    }''')

for k in ['forest','outer']:
 m=b['scenes'][k]['modules']
 s="import {islandCraft} from 'island-craft';\n"+m[k+'-visual'].replace('landscape(T,world,terrainAPI);','landscape(T,world,terrainAPI,islandCraft);const craft=flora.islands;')
 s=cut(s,'  const geoBox','  function cornerHeight','')
 s=cut(s,'  function tree(', '  const terrain=new Map();',"""  for(const {zone} of harbors) {
    const {x,y}=zone.ferry.boat;
    craft.boat(...worldPoint(zone,x/32,y/32),zone.id===21);
  }
""" if k=='outer' else '')
 s=s.replace("if(kind==='water'||kind==='dock')continue;", "if(kind==='dock'){craft.deck(x+.5,z+.5,9,true);continue}\n    if(kind==='water')continue;")
 s=s.replace('tile(tread,px,pz,corners);',"""if(stair&&kind!=='bridge')craft.steps(px,pz,stair.rect[2]===1);
    else if(kind!=='bridge')tile(tread,px,pz,corners);
    if(kind==='bridge'){flora.detail(px,pz,h,q?.id||0,kind);continue}""")
 s=s.replace('if(!layout.at(px,pz,.94))','if(!stair&&!layout.at(px,pz,.94))')
 s=s.replace("kind==='boulder'?'rock':kind","kind").replace("    if(kind==='boulder')instance(geoTree,0x888876,px,h+.14,pz,.76,.62,.64);",'')
 s=s.replace('flora.lodge(q.id,name,x,y,z,width,depth);','craft.lodge(q.id,name,x,y,z,width,depth);').replace('flora.lodge(q.id,q.key,x,base,z,w,d);','craft.lodge(q.id,q.key,x,base,z,w,d,q.x0+doorX);')
 s=s.replace('flora.tree2(x,z,size,id===10);','if(id===10)flora.willow(x,z);else flora.tree2(x,z,size,false);')
 if k=='outer':s=cut(s,"      if(kind==='bench')","  for(const {geometry,color,items}", """      if(kind==='bench')craft.bench(x,z,w,d);
      if(kind==='arch')craft.arch(x,z,w,d,q.id);
    }
  }
""")
 s=cut(s,'  for(const {geometry,color,items}','  flora.finish();','')
 s=s.replace('new T.MeshStandardMaterial({color,roughness:.94})',"""new T.MeshStandardMaterial({color,roughness:.91,...([0x827b6e,0x78746b,0x797367,0x7d786e,0x837067,0x857a6c,0x777066,0x918371].includes(color)?{...flora.timber,color:0x9e5938}:[0xa7a49a,0x9b8270,0xaaa18b,0xb98455].includes(color)?{...flora.timber,color:color===0xaaa18b?0xbf9c60:color===0xb98455?0xa87647:0xb78350}:color===0x777d78?{...flora.rock2,color:0xe9cc99}:{})})""")
 s=s.replace('flora.detail(px,pz,h,q?.id||0,kind);continue','flora.detail(px+(q?.id===15?.5:0),pz,h,q?.id||0,kind);continue').replace('craft.deck(x+.5,z+.5,9,true)','craft.deck(x+.5,z+.5,9,true)')
 s=s.replace("if(kind==='bridge'){flora.detail", "if(kind==='bridge'){if(q?.id===15){const low=waterAt(px,pz)-.48;for(const i of [0,1,2,0,2,3]) inland.push(corners[i][0],low,corners[i][1]);}flora.detail")
 s=s.replace("flora.lodge","craft.lodge")
 m[k+'-visual']=s
if P('test21').exists():
 for n in ['ionia-architecture','ionia-landscape','island-craft','ionia-interiors']:P('test21/'+n+'.js').write_text(v[n])
 for k in ['forest','outer']:P('test21/'+k+'-visual.js').write_text(b['scenes'][k]['modules'][k+'-visual'])
P(sys.argv[2]).write_text(a+'const bundled = '+json.dumps(b,separators=(',',':'),ensure_ascii=False).replace('</script','<\\/script')+';\nconst scenes='+c)
