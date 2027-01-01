import {heightAt,classify,seaLevel} from 'noxus-terrain';
export function forge(T,world,ground){
 const clock={value:0};
 // RESOURCE
 const std=(t,options={})=>new T.MeshStandardMaterial({...t,roughness:.89,...options});
 const stone=std(rock2),iron=std(rock2,{metalness:.37,roughness:.58}),wood=std(timber),
 basalt=std(rock2,{vertexColors:true}),bark=std(timber,{vertexColors:true}),
 light=std(null,{emissive:0xff8129,emissiveIntensity:1.75}),cloth=std(soil2);
 const colors=new Map(),bins=new Map(),chunks=[],plumes=[];
 const material=c=>{if(!colors.has(c))colors.set(c,std(rock2,{color:c}));return colors.get(c)};
 const palette={land:0x95836b,grass:0x958056,meadow:0x98805b,wilderness:0x706448,path:0xb09876,road:0x898181,house:0x746862,wall:0x625d60,rail:0x776a58,cliff:0x756961,ridge:0x534d51,rock:0x786e64,trees:0x645638,face:0x685e59,bridge:0x514037,stairLight:0x9e9186,stairDark:0x82786e};
 const water=std(rock2,{color:0x55666a,roughness:.41,metalness:.22,emissive:0x131e22,side:T.DoubleSide});
 water.onBeforeCompile=s=>{
   s.uniforms.tide=clock;
   s.fragmentShader='uniform float tide;\n'+s.fragmentShader.replace('#include <opaque_fragment>',`
    float ripple=texture2D(map,vMapUv*vec2(.9,3.8)+vec2(.022,.044)*tide).r;
    float wave=texture2D(map,vMapUv*vec2(1.7,7.)-vec2(.038,.056)*tide).r;
    outgoingLight+=vec3(.46,.51,.51)*smoothstep(1.56,1.84,wave+ripple);
    #include <opaque_fragment>`);
 };
 const cube=new T.BoxGeometry(),peg=new T.CylinderGeometry(.8,1,1,7);
 const up=new T.Vector3(0,1,0),temp=new T.Object3D();
 function put(g,m,c,x,y,z,w,h,d,yaw=0,roll=0,pitch=0){
  const reach=g===stalks?21:g===shapes.pebble?32:g===peg?42:g===shapes.crag||g===shapes.ledge?72:95;
  const span=reach<40?12:24;
  const key=[Math.floor(x/span),Math.floor(z/span),g.id,m.id].join('/');
  if(!bins.has(key))bins.set(key,{g,m,reach,list:[]});
  temp.position.set(x,y,z);temp.scale.set(w,h,d);
  if(typeof yaw==='number')temp.rotation.set(pitch,yaw,roll,'YXZ');else temp.quaternion.copy(yaw);
  temp.updateMatrix();bins.get(key).list.push([temp.matrix.clone(),new T.Color(c)]);
 }
 const block=(x,y,z,w,h,d,c,...r)=>put(cube,stone,c,x,y,z,w,h,d,...r);
 function beam(g,m,c,x,y,z,u,v,t,r){
  const dir=new T.Vector3(u-x,v-y,t-z),l=dir.length();
  put(g,m,c,(x+u)/2,(y+v)/2,(z+t)/2,r,l,r,new T.Quaternion().setFromUnitVectors(up,dir.normalize()));
 }
 const sight={value:new T.Vector3()};
 for(const m of [wood,iron,stone,basalt,bark,cloth,light]){
  m.onBeforeCompile=s=>{
   s.uniforms.traveller=sight;
   s.vertexShader='varying vec3 worldN;\n'+s.vertexShader.replace('#include <project_vertex>','#include <project_vertex>\nworldN=(modelMatrix*instanceMatrix*vec4(transformed,1.)).xyz;');
   s.fragmentShader='varying vec3 worldN;uniform vec3 traveller;\n'+s.fragmentShader.replace('#include <clipping_planes_fragment>',`
   #include <clipping_planes_fragment>
   vec3 axis=traveller-cameraPosition;
   float t=dot(worldN-cameraPosition,axis)/max(.001,dot(axis,axis));
   if(t>0. && t<.974 && distance(worldN,cameraPosition+t*axis)<1.02+(.98-t)*.58 && worldN.y>traveller.y-.82)discard;`);
  };
 }
 const paint=new Map(),swatches=new Map(Object.entries(palette).map(([k,c])=>[k,new T.Color(c)]));
 function pigment(x,z){
  const key=x*4096+z;
  if(paint.has(key))return paint.get(key);
  const c=new T.Color(0);
  for(const a of [-.5,.5])for(const b of [-.5,.5]){
   const k=classify(x+a,z+b).kind;
   c.add(swatches.get(k)??swatches.get('rock'))
  }
  c.multiplyScalar(.25);paint.set(key,c);return c
 }
 function surface(vertices,k){
  if(!vertices.length)return;
  const isSea=k==='water',isWall=typeof k==='number'||k==='face';
  const mix=['land','grass','meadow','wilderness','path','trees','rock','cliff','ridge','house','rail'].includes(k);
  const mat=isSea?water:std(['land','grass','meadow','wilderness','path','trees'].includes(k)?soil2:rock2,{color:mix?0xffffff:palette[k]??k,side:T.DoubleSide,vertexColors:true});
  // Spatial batches allow the shadow and colour passes to reject distant ground.
  const chunksByKey=new Map();
  for(let i=0;i<vertices.length;i+=9){
   const key=Math.floor(vertices[i]/36)*512+Math.floor(vertices[i+2]/36);
   if(!chunksByKey.has(key))chunksByKey.set(key,[]);
   const dest=chunksByKey.get(key);for(let j=i;j<i+9;j++)dest.push(vertices[j]);
  }
  for(const a of chunksByKey.values()){
   const g=new T.BufferGeometry(),uv=[],rgb=[];
   for(let i=0;i<a.length;i+=3){
    const x=a[i],y=a[i+1],z=a[i+2];
    const value=.86+.115*Math.sin(x*.71+z*.44)+.11*Math.sin(x*.22-z*.42)+.12*HSH(x,z);
    if(mix){
     const shade=pigment(x,z);
     rgb.push(value*shade.r,value*shade.g,value*shade.b)
    }else rgb.push(value,value,value);
    if(isWall)uv.push((x+z*.86)*.51,y*.51+.21*z);
    else uv.push(x*.33+z*.09,z*.33-x*.09);
   }
   for(const [name,arr,size] of [['position',a,3],['uv',uv,2],['color',rgb,3]])g.setAttribute(name,new T.Float32BufferAttribute(arr,size));
   g.computeVertexNormals();
   const mesh=new T.Mesh(g,mat);mesh.name='Noxus / '+k;mesh.receiveShadow=true;mesh.castShadow=isWall;
   world.add(mesh);g.computeBoundingSphere();chunks.push([mesh,g.boundingSphere,115]);
  }
 }
 function tree(x,y,z,r){
  const a=6.28*r,S=1.8+r*2.35,u=x+.29*Math.sin(a),v=z+.28*Math.cos(a);
  beam(shapes.bole,bark,0x645044,x,y-.22,z,u,y+S*.67,v,.19+r*.12);
  for(let j=0;j<5;j++){
   const t=a+j*2.4,dx=Math.sin(t),dz=Math.cos(t),h=y+S*(.31+j*.07);
   const p=u+dx*S*.24,q=v+dz*S*.24;
   beam(shapes.limb,bark,0x544238,u-(u-x)*(.51-j*.11),h,v-(v-z)*(.51-j*.11),p,h+S*.18,q,.104);
   beam(peg,wood,0x4d3e35,p,h+S*.18,q,p+dz*.23+dx*.17,h+S*.38,q-dx*.29,.046);
   beam(peg,wood,0x4d3e35,p,h+S*.18,q,p+dx*.43,h+S*.28,q+dz*.43,.031);
   if(j%2===0)beam(peg,wood,0x554539,x,y+.55,z,x+.52*dx,y-.09,z+.52*dz,.14);
  }
 }
 function detail(x,z,y,q,k,stair){
  const r=HSH(x,z),a=HSH(z,x),city=q?.id===5||q?.id===3;
  if(stair||k==='house'||k==='wall')return;
  if(q?.structures.some(({rect:[u,v,w,d]})=>Math.abs(x-q.x0-u-w/2)<w/2+.24&&Math.abs(z-q.z0-v-d/2)<d/2+.35))return;
  if(k==='bridge'){
   for(let j=-1;j<=1;j++)put(cube,wood,j?0x805a44:0x926e50,x,y-.043,z+j/3,.99,.1,.32);
   for(const sign of [-1,1])if(/water/i.test(classify(x+sign,z).kind)){
    block(x+.42*sign,y+.29,z,.12,.87,.13,0x423738);
    block(x+.42*sign,y+.57,z,.1,.09,1,0x604337)
   }
  }else if(k==='rail'){
   const turn=classify(x,z+1).kind==='rail'||classify(x,z-1).kind==='rail';
   block(x,y+.38,z,.14,.88,.14,0x443739);
   for(const h of [.31,.68])put(cube,wood,0x74533d,x,y+h,z,1.02,.105,.1,turn?1.57:0)
  }else if(k==='trees'&&r>.79||k==='wilderness'&&a>.993)tree(x,y,z,a);
  else if(['rock','boulder','cliff','ridge','trees'].includes(k)||k==='wilderness'&&r>.966){
   if(!q&&r<.65||k==='ridge'&&a<.65)return;
   const f=k==='ridge'||k==='wilderness'?1.9:k==='trees'?.43:.79,h=f*(.48+r*.77);
   put(r>.54?shapes.crag:shapes.ledge,basalt,[0x796961,0x685e58,0x837872,0x59545a][Math.floor(a*4)],x,y+h*.24,z,f,h,f*.84,a*6,.23-r*.4);
   if(a>.47)put(shapes.pebble,basalt,0x756962,x+.39,y+.09,z-.27,.36,.25,.27,r*5)
  }else if(k==='path'&&city){
   for(let j=0;j<3;j++)for(let i=0;i<2;i++){
    const u=x-.25+i*.5+((Math.floor(z)+j)%2===0?.12:-.12),v=z+(j-1)/3;
    const c=HSH(u,v);
    if(c<.034)continue;
    put(cube,stone,[0x817772,0x807772,0x8c8278,0x786f6a][Math.floor(c*4)],u,ground(u,v)-.032,v,.48,.083+.012*c,.319,0.036*(c-.5))
   }
  }else if(k==='path'||k==='land'||k==='grass'||k==='meadow'){
   const n=k==='path'?0:k==='land'?(city?r>.88:r>.36?2:0):3;
   for(let j=0;j<n;j++){
    const u=x+HSH(x+j,z+4)-.5,v=z+HSH(z-j,x+6)-.5;
    put(stalks,herb,[0xd3a05f,0xb68956,0xc0a270,0xb9985b][Math.floor(a*4)],u,ground(u,v)-.013,v,.55+r*.33,.16+.34*a,.71,j*2.4+r)
   }
   if(a>.61){
    const f=.07+r*(k==='path'?.23:.14);
    put(shapes.pebble,basalt,r>.5?0x8b7b69:0x65594e,x,y+.006,z,f,.028+a*.017,f*.68,a*6)
   }
  }
 }
 function boat(x,z){
  const y=seaLevel;
  for(let i=0;i<5;i++)put(cube,wood,0x684433,x,y+.095*i,z,1.05+i*.13,.11,3.55+i*.21);
  for(const s of [-1,1]){
   block(x+s*.77,y+.535,z,.1,.24,4.27,0x423431);
   for(let j=-2;j<=2;j++)block(x+s*.8,y+.41,z+j*.85,.087,.55,.09,0x322c2e);
  }
  block(x,y+1.79,z,.13,3.58,.13,0x473128);
  block(x,y+3.1,z,.1,.11,2.4,0x43332a);
  for(let j=0;j<10;j++)put(cube,cloth,0x802534,x+.3*Math.sin(j*.35),y+3-j*.17,z,.07,.19,2.22)
 }
 function house(q,item){
  const [a,b,w,d]=item.rect,x=q.x0+a+w/2,z=q.z0+b+d/2,F=d/2;
  const y=heightAt(x,z+F+.15),pal=item.kind==='palace',factory=/Forja|Almacén|Taller/.test(item.name);
  const city=q.id===5||q.id===9,H=pal?6.75:(w>5||factory?3.92:2.83)+(city?.6:0);
  const dark=0x323039,bronze=0xb88b57,red=0x972237;
  const P=(m,c,u,h,v,l,t,f,...rot)=>put(cube,m,c,x+u,y+h,z+v,l,t,f,...rot);
  P(stone,city?0x635d5c:0x897562,0,(H-.59)/2,0,w,H+.59,d);
  for(const h of [.19,.61,H-.19,H+.04])P(h===.61?iron:stone,dark,0,h,0,w+.12,h===.19?.48:.14,d+.12);
  for(const s of [-1,1]){
   const u=s*(w/2-.14);
   for(const v of [-1,1]){
    P(iron,0x423e43,u,H*.5,v*(F-.09),.31,H,.31);
    for(const h of [.39,H-.35])P(stone,0x575159,u,h,v*(F-.09),.43,.68,.43);
    P(iron,bronze,u,.77,v*(F-.09),.45,.07,.45)
   }
   for(let j=1;j<=Math.floor(d/1.5);j++){
    const v=j*d/(1+Math.floor(d/1.5))-F;
    P(iron,dark,s*w/2,1.58,v,.08,1.41,.63);
    for(const i of [-1,1])P(light,bronze,s*(w/2+.057),1.58,v+i*.124,.047,1.14,.156)
   }
  }
  // Slate courses climb to a continuous ridge, with riveted verge straps.
  const slope=factory?.26:.48;
  for(const s of [-1,1]){
   const n=Math.ceil((F+.19)/.28),step=(F+.19)/n;
   for(let j=0;j<n;j++){
    const h=(j+.5)*step*slope;
    P(stone,0x49444a,0,H+h,0,w,.29,2*(F+.19-j*step));
    P(iron,j%2?0x413e48:0x514b54,0,H+h+.18,s*(F+.19-(j+.5)*step),w+.39,.091,step*1.25,0,0,s*Math.atan(slope))
   }
   for(let i=0;i<=Math.ceil(w/2);i++)
    P(iron,dark,(w+.23)*(i/Math.ceil(w/2)-.5),H+.25+(F+.19)*slope/2,s*(F+.19)/2,.082,.106,(F+.19)*Math.hypot(1,slope),0,0,s*Math.atan(slope));
  }
  P(iron,dark,0,H+.26+(F+.19)*slope,0,w+.47,.22,.21);
  const door=Math.min(w*.38,pal?2.85:factory?2:1.28),dh=pal?3.6:2.01;
  P(iron,dark,0,dh/2,F+.062,door+.24,dh+.26,.16);
  for(let i=0;i<8;i++)P(wood,i%2?0x653f2d:0x714734,(i-3.5)*door/8,dh/2,F+.166,door*.12,dh,.08);
  for(const h of [.15,dh*.68,dh-.15])P(iron,dark,0,h,F+.224,door,.093,.052);
  P(iron,bronze,0,dh+.16,F+.122,door+.36,.073,.19);
  for(const s of [-1,1]){
   P(iron,bronze,s*.118,1,F+.252,.055,.23,.062);
   const tx=s*(door/2+.21);
   P(iron,dark,tx,1.66,F+.19,.21,.53,.26);
   P(light,0xffba57,tx,1.66,F+.236,.166,.35,.226);
   const count=Math.floor((w/2-door/2-.47)/1.13);
   for(let i=0;i<count;i++){
    const u=s*(door/2+.48+(i+.5)*(w/2-door/2-.67)/count);
    for(let h=1.48;h<H-.33;h+=1.67){
     P(iron,dark,u,h,F+.037,.78,1.23,.15);
     for(const j of [-1,0,1])P(light,0xed9b49,u+.19*j,h,F+.13,.118,.91,.047);
     P(iron,dark,u,h+.12,F+.18,.67,.075,.061);
     P(stone,0x544d4e,u,h-.61,F+.12,.93,.12,.32)
    }
   }
   if(w>4){
    const u=s*(w/2-.35);
    P(cloth,red,u,H-1.11,F+.181,.61,1.85,.052);
    P(iron,bronze,u,H-1,F+.218,.066,1.17,.03);
    for(const t of [-1,1])P(iron,bronze,u+t*.112,H-1.19,F+.221,.053,.51,.04,0,-t*.54)
   }
   if(pal){
    const u=s*w*.387;
    P(stone,0x4c4851,u,4,F-.82,3.5,8,2);
    for(const h of [.57,6.45,7.88])P(iron,dark,u,h,F-.82,3.88,.41,2.37);
    for(let i=-2;i<=2;i++){
     P(iron,dark,u+i*.76,8.35,F-.82,.43,.69,2);
     P(light,bronze,u+i*.52,5.25,F+.21,.13,1.68,.04)
    }
    P(cloth,red,u,2.61,F+.22,1.24,3.6,.04);
    P(iron,bronze,u,2.66,F+.26,.16,2.4,.04);
   }
  }
  for(const s of factory?[-1,1]:[1]){
   const u=w*.29*s,h=H+F*slope+(factory?2.51:1.09);
   P(stone,0x574644,u,(h+H)/2,-d*.24,.53,h-H,.57);
   for(const r of [.06,.26,.88])P(iron,dark,u,h-r,-d*.24,.64,.115,.68);
   plumes.push([x+u,y+h,z-d*.24,factory])
  }
 }
 function finish(){
  for(const {g,m,reach,list} of bins.values()){
   const mesh=new T.InstancedMesh(g,m,list.length);
   list.forEach(([mx,c],i)=>{mesh.setMatrixAt(i,mx);mesh.setColorAt(i,c)});
   mesh.receiveShadow=true;mesh.castShadow=m!==light&&g!==stalks&&g!==shapes.pebble;
   mesh.name='Noxus / '+(g===stalks?'esparto':m===basalt?'roca':m===bark?'tronco':m===wood?'madera':'estructura');
   mesh.computeBoundingSphere();world.add(mesh);chunks.push([mesh,mesh.boundingSphere,reach])
  }
  bins.clear();paint.clear();
  const data=new Uint8Array(64*64*4);
  for(let j=0;j<64;j++)for(let i=0;i<64;i++){
   const r=Math.hypot(i-32,j-32)/31;
   data.set([255,255,255,Math.round(244*Math.pow(Math.max(0,1-r*r),2)*(.72+.13*Math.sin(.53*i+.18*j)+.12*Math.cos(.32*j-.21*i)))],4*(64*j+i));
  }
  const map=new T.DataTexture(data,64,64);map.magFilter=map.minFilter=T.LinearFilter;map.needsUpdate=true;
  const smoke=plumes.map(([x,y,z,hot])=>{
   const cloud=new T.Group();cloud.position.set(x,y,z);world.add(cloud);
   for(let i=0;i<10;i++){
    const sp=new T.Sprite(new T.SpriteMaterial({map,color:hot?0x332f2e:0x635d59,transparent:true,depthWrite:false}));
    sp.raycast=()=>{};cloud.add(sp)
   }
   return {cloud,hot}
  });
  world.userData.weather=(dt,state,camera,pan)=>{
   clock.value+=dt;
   sight.value.set(state.x,state.y??heightAt(state.x,state.z)+.9,state.z);
   if(pan)sight.value.set(0,500,0);
   for(const [mesh,s,r] of chunks){
    const d=Math.hypot(s.center.x-camera.position.x,s.center.z-camera.position.z)-s.radius;
    mesh.visible=d<r*(pan&&r>80?2:1)
   }
   for(const {cloud,hot} of smoke){
    cloud.visible=cloud.position.distanceTo(camera.position)<72;
    if(!cloud.visible)continue;
    cloud.children.forEach((sp,i)=>{
     const p=(clock.value*.14+i*.1+HSH(cloud.position.x,cloud.position.z))%1;
     const w=.63+p*(hot?4.7:3.1);
     sp.position.set(p*p*4+.19*Math.sin(10*p),p*(hot?6:4),p*.52);
     sp.material.opacity=(hot?.43:.25)*(1-p)*Math.min(1,p*16);sp.scale.setScalar(w)
    })
   }
  }
 }
 return {material,block,detail,house,finish,surface,water,boat};
}
