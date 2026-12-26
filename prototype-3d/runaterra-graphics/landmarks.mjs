import {textures} from './materials.mjs';
import {ioniaRockProfiles} from './relief.mjs';

// Original JO05 landmark art. All positions are in existing world units;
// a caller owns footprints, terrain, navigation and actor interactions.
export function createIoniaLandmarks(T){
 const stoneTex=textures(T,2),woodTex=textures(T,1),rocks=ioniaRockProfiles(T);
 const marble=new T.MeshStandardMaterial({...stoneTex,roughness:.72,normalScale:new T.Vector2(.27,.27)});
 const mineral=new T.MeshStandardMaterial({...stoneTex,roughness:.94,normalScale:new T.Vector2(.60,.60)});
 const bronze=new T.MeshStandardMaterial({roughness:.38,metalness:.55});
 const tile=new T.MeshStandardMaterial({roughness:.65,side:T.DoubleSide});
 const cloth=new T.MeshStandardMaterial({roughness:.89,side:T.DoubleSide});
 const emissive=new T.MeshStandardMaterial({color:0xffffff,emissive:0x45ccec,emissiveIntensity:1.55,roughness:.26});
 const water=new T.MeshStandardMaterial({color:0x2abbd8,emissive:0x076583,emissiveIntensity:.42,roughness:.17,metalness:.24});
 const green=new T.MeshStandardMaterial({roughness:.95,vertexColors:true});
 const white=0xe6dcc8,ivory=0xc6c7bd,blue=0x284e65,cyan=0x5ba5b6,gold=0xd6ac60,dark=0x344855,purple=0x62538a;
 const cube=new T.BoxGeometry(),cyl=new T.CylinderGeometry(1,1,1,16),oct=new T.CylinderGeometry(1,1,1,8),orb=new T.SphereGeometry(1,14,10),gem=new T.OctahedronGeometry(1);
 const tmp=new T.Object3D(),Y=new T.Vector3(0,1,0),V=(a)=>new T.Vector3(...a);
 function kit(root){
  const map=new Map();
  function put(g,m,c,p,s,q){
   const key=g.id+'/'+m.id;if(!map.has(key))map.set(key,{g,m,rows:[]});
   tmp.position.fromArray(p);tmp.scale.fromArray(s);tmp.quaternion.copy(q||new T.Quaternion());tmp.updateMatrix();
   map.get(key).rows.push([tmp.matrix.clone(),new T.Color(c)]);
  }
  const box=(c,p,s,m=marble,q)=>put(cube,m,c,p,s,q);
  const disk=(c,p,r,h,m=marble,g=oct)=>put(g,m,c,p,[r,h,r]);
  function line(a,b,r,c,m=bronze,geo=cyl){
   const x=V(a),d=V(b).sub(x);put(geo,m,c,x.addScaledVector(d,.5).toArray(),[r,d.length()+.008,r],new T.Quaternion().setFromUnitVectors(Y,d.normalize()));
  }
  function path(points,r,c,m=bronze){for(let i=1;i<points.length;i++)line(points[i-1],points[i],r,c,m);}
  function ring(c,x,y,z,r,th=.032,m=bronze){const g=new T.TorusGeometry(r,th,6,56),o=new T.Mesh(g,m.clone());o.material.color.set(c);o.rotation.x=-Math.PI/2;o.position.set(x,y,z);o.castShadow=o.receiveShadow=true;root.add(o);}
  function end(){for(const {g,m,rows} of map.values()){const mesh=new T.InstancedMesh(g,m,rows.length);rows.forEach(([mx,c],i)=>{mesh.setMatrixAt(i,mx);mesh.setColorAt(i,c)});mesh.castShadow=m!==emissive&&m!==water;mesh.receiveShadow=true;mesh.computeBoundingSphere();root.add(mesh)}}
  return {put,box,disk,line,path,ring,end};
 }
 // Smooth woven ceramic petal surfaces with a true thickness and tile seams.
 function petal(root,K,turn,height,phase){
  const n=28,across=12,verts=[],colors=[],idx=[],uv=[];
  const point=(t,u,back=0)=>{
   const a=turn+.84*t+phase*.22*Math.sin(Math.PI*t),rad=.45+2.35*Math.sin(Math.PI*t)**.86*(1-.28*t)*(.90+.10*phase);
   const span=(.38+2.05*Math.sin(Math.PI*t)**.78)*(1-.74*t);
   const side=u*span,depth=.18*Math.sin(Math.PI*t)*(1-u*u)+back;
   return [Math.cos(a)*(rad+depth)-Math.sin(a)*side,1.35+height*t+.22*(1-u*u)*Math.sin(Math.PI*t),Math.sin(a)*(rad+depth)+Math.cos(a)*side];
  };
  for(let f=0;f<=1;f++)for(let j=0;j<=n;j++)for(let i=0;i<=across;i++){
   let t=j/n,u=i/across*2-1;
   verts.push(...point(t,u,f?-.055:.055));uv.push(i/across,t);
   const c=new T.Color(blue).lerp(new T.Color(cyan),.12+.24*(1-Math.abs(u))+.10*Math.sin(t*7+phase));c.multiplyScalar(.94+.05*((j+i)%3));colors.push(c.r,c.g,c.b);
   if(i<across&&j<n){let a=f*(n+1)*(across+1)+j*(across+1)+i,b=a+1,d=a+across+1,e=d+1;idx.push(...(f?[a,b,d,b,e,d]:[a,d,b,b,d,e]))}
  }
  const size=(n+1)*(across+1);
  for(let j=0;j<n;j++)for(const i of [0,across]){let a=j*(across+1)+i,b=a+across+1;idx.push(a,b,a+size,b,b+size,a+size)}
  const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(verts,3));geo.setAttribute('color',new T.Float32BufferAttribute(colors,3));geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));geo.setIndex(idx);geo.computeVertexNormals();
  const mat=tile.clone();mat.vertexColors=true;const m=new T.Mesh(geo,mat);m.castShadow=m.receiveShadow=true;root.add(m);
  for(const u of [-1,0,1])K.path(Array.from({length:29},(_,j)=>point(j/n,u,.083)),u===0?.025:.051,u===0?0x86b9c3:gold,u===0?tile:bronze);
  for(let j=2;j<n-1;j+=2)K.path(Array.from({length:9},(_,i)=>point(j/n,i/4-1,.073)),.018,0x35657a,tile);
 }
 function tower(root,mirror=1){
  const K=kit(root);for(const [r,h,y,c] of [[1.94,.26,.13,ivory],[1.81,.20,.36,gold],[1.68,.46,.67,white],[1.49,.18,.99,dark],[1.35,.20,1.16,gold]])K.disk(c,[0,y,0],r,h,c===gold?bronze:marble);
  for(let i=0;i<8;i++){const a=i*Math.PI/4,x=Math.cos(a)*1.48,z=Math.sin(a)*1.48;K.put(gem,bronze,gold,[x,.73,z],[.16,.27,.15]);}
  const spindle=new T.LatheGeometry([new T.Vector2(1.05,1.2),new T.Vector2(.84,1.8),new T.Vector2(.46,4),new T.Vector2(.30,8),new T.Vector2(.17,13),new T.Vector2(.09,15.7),new T.Vector2(0,16.3)],32);
  const core=new T.Mesh(spindle,marble);core.castShadow=core.receiveShadow=true;root.add(core);
  for(let i=0;i<3;i++){let a=mirror*(i*2*Math.PI/3)+.35;petal(root,K,a,15.7+i*.72,i-1);
   const pts=Array.from({length:25},(_,j)=>{const t=j/24,r=.87+1.55*Math.sin(Math.PI*t)*(.8+.1*i),angle=a+.62*t;return [Math.cos(angle)*r,1.25+17.1*t,Math.sin(angle)*r]});
   K.path(pts,.083,white,marble);K.path(pts.map(([x,y,z])=>[x*1.04,y,z*1.04]),.035,gold);
  }
  for(const y of [2.4,4.7,8.2]){K.disk(dark,[0,y,0],.78-y*.043,.115,tile);K.disk(gold,[0,y+.085,0],.74-y*.043,.065,bronze)}
  K.put(gem,emissive,0xc0f4e9,[0,18.5,0],[.16,.68,.16]);
  K.end();
 }
 function crown(root){
  const K=kit(root);
  // A suspended open filigree vault; no pillar or collision on the central approach.
  for(const sign of [-1,1]){
   const pts=Array.from({length:33},(_,j)=>{const t=j/32;return [sign*(6.85*(1-t)),10.5+3.35*Math.sin(t*Math.PI/2),3.75*(1-t)+.32*Math.sin(Math.PI*t)]});
   K.path(pts,.115,ivory,marble);K.path(pts.map(([x,y,z])=>[x,y+.16,z]),.052,gold);K.path(pts.map(([x,y,z])=>[x,y-.52,z]),.042,gold);
   for(let j=0;j<7;j++){const v=pts[j*4],w=pts[Math.min(32,j*4+4)];K.line([v[0],v[1]-.52,v[2]],w,.035,gold);K.line(v,[w[0],w[1]-.52,w[2]],.035,gold)}
  }
  // Faceted suspended lantern with independent concentric bands.
  for(let j=0;j<3;j++){const rr=1.30-j*.27,ring=new T.TorusGeometry(rr,.045,7,48),o=new T.Mesh(ring,bronze.clone());o.material.color.set(gold);o.rotation.set(.18*j,j*.95,.35);o.position.y=10.4;root.add(o)}
  K.put(gem,emissive,0xb9ffff,[0,10.4,0],[.45,1.04,.45]);K.line([0,13.85,0],[0,11.55,0],.026,gold);K.end();
 }
 function shrine(root){
  const K=kit(root),R=3.9;
  for(const [r,h,y,c] of [[R,.18,.10,ivory],[3.72,.16,.27,white],[3.55,.085,.38,gold],[3.47,.10,.46,white]])K.disk(c,[0,y,0],r,h,c===gold?bronze:marble);
  K.ring(gold,0,.53,0,2.50,.027);K.ring(gold,0,.535,0,1.93,.028);
  // Octagonal mosaic around the fountain, inset linear marble joints.
  for(let i=0;i<8;i++){let a=(i+.5)*Math.PI/4,x=Math.sin(a),z=Math.cos(a);K.line([x*1.7,.537,z*1.7],[x*3.12,.537,z*3.12],.028,0xa39ca3,mineral);
   K.put(gem,bronze,gold,[x*2.7,.54,z*2.7],[.13,.018,.13]);}
  // Only solid geometry within the existing 9x9 world-unit blocked footprint.
  for(let i=0;i<8;i++){
   if(i===0)continue;const a=i*Math.PI/4,x=3.07*Math.sin(a),z=3.07*Math.cos(a);
   K.disk(ivory,[x,.64,z],.41,.32);K.disk(gold,[x,.84,z],.37,.095,bronze);K.disk(white,[x,1.49,z],.26,1.24,marble,cyl);K.disk(gold,[x,2.15,z],.35,.17,bronze);K.disk(white,[x,2.28,z],.30,.12);K.disk(gold,[x,2.35,z],.24,.065,bronze);for(let j=0;j<4;j++){let t=a+j*Math.PI/2;K.line([x+.255*Math.cos(t),.95,z+.255*Math.sin(t)],[x+.255*Math.cos(t),1.98,z+.255*Math.sin(t)],.026,0xc9bd9e,marble);}
   K.put(gem,emissive,0xc2f7ff,[x,2.47,z],[.19,.28,.19]);K.disk(gold,[x,2.78,z],.21,.11,bronze);
   if(i!==1&&i!==7){const b=(i+1)*Math.PI/4,nx=3.07*Math.sin(b),nz=3.07*Math.cos(b);
    if(i!==7){K.line([x,.88,z],[nx,.88,nz],.34,white,marble,cube);K.line([x,1.19,z],[nx,1.19,nz],.09,gold,bronze,cube);}
   }
  }
  // Violet pennants on entrance and outer posts, gold hem and moon ornament.
  for(const a of [-Math.PI/4,Math.PI/4,-Math.PI/2,Math.PI/2]){
   const x=3.08*Math.sin(a),z=3.08*Math.cos(a),q=new T.Quaternion().setFromAxisAngle(Y,a);
   const shape=new T.Shape();shape.moveTo(-.31,.0);shape.lineTo(.31,0);shape.lineTo(.31,-1.23);shape.lineTo(0,-1.48);shape.lineTo(-.31,-1.23);shape.closePath();
   const banner=new T.Mesh(new T.ShapeGeometry(shape),cloth.clone());banner.material.color.set(purple);banner.position.set(x+Math.sin(a)*.33,2.12,z+Math.cos(a)*.33);banner.quaternion.copy(q);root.add(banner);
   const at=(u,v)=>[banner.position.x+Math.cos(a)*u,banner.position.y+v,banner.position.z-Math.sin(a)*u+.006];
   K.path([at(-.285,-.03),at(-.285,-1.20),at(0,-1.44),at(.285,-1.20),at(.285,-.03)],.022,gold);
   K.path([at(0,-.32),at(.11,-.54),at(0,-.76),at(-.11,-.54),at(0,-.32)],.024,gold);
  }
  // Three concentric levels of the central fountain, faceted luminous water.
  K.disk(white,[0,.64,0],1.53,.28);K.disk(gold,[0,.84,0],1.40,.13,bronze);K.disk(white,[0,1.05,0],1.33,.32);K.disk(0x9bfaff,[0,1.24,0],1.15,.04,water,cyl);K.ring(gold,0,1.28,0,1.23,.055);
  K.disk(white,[0,1.53,0],.37,.57);K.disk(gold,[0,1.85,0],.56,.12,bronze);K.disk(0x9eeaff,[0,1.94,0],.49,.07,water,cyl);
  for(let i=0;i<4;i++){const a=i*Math.PI/2;let pts=Array.from({length:15},(_,j)=>{let t=j/14;return [Math.sin(a)*(.22+.80*t),1.96+.83*Math.sin(Math.PI*t)-.56*t,Math.cos(a)*(.22+.80*t)]});K.path(pts,.029,0xd3ffff,emissive)}
  K.put(gem,emissive,0xe5ffff,[0,2.32,0],[.14,.42,.14]);
  for(const s of [-1,1])for(let i=0;i<2;i++){let x=s*(1.9+i*.34),z=.65+i*.73;K.disk(gold,[x,.76,z],.32,.25,bronze);K.disk(white,[x,1.02,z],.29,.29);K.put(gem,emissive,0x8cefff,[x,1.38,z],[.18,.27,.18])}
  // Rear crescent sculpture: the user's original sanctuary motif.
  const sh=new T.Shape(),outer=1.14,inner=.83;
  for(let i=0;i<=40;i++){const a=(.30+i/40*1.70)*Math.PI;const x=outer*Math.cos(a),y=outer*Math.sin(a);i?sh.lineTo(x,y):sh.moveTo(x,y)}
  for(let i=40;i>=0;i--){const a=(.30+i/40*1.70)*Math.PI;sh.lineTo(.31+inner*Math.cos(a),.18+inner*Math.sin(a))}sh.closePath();
  const moon=new T.Mesh(new T.ExtrudeGeometry(sh,{depth:.20,bevelEnabled:true,bevelSegments:2,steps:1,bevelSize:.045,bevelThickness:.045}),bronze.clone());moon.material.color.set(gold);moon.position.set(0,4.14,-2.62);moon.rotation.set(0,.52,-.49,'YXZ');moon.castShadow=true;root.add(moon);
  K.box(white,[0,2.22,-2.72],[.64,3.55,.56]);K.box(gold,[0,3.25,-2.41],[.38,.67,.085],bronze);K.put(gem,emissive,0xcaffff,[.33,4.50,-2.32],[.12,.34,.11]);K.put(gem,emissive,0xcaffff,[.33,4.50,-2.32],[.28,.085,.075]);
  // Accessible-looking shallow entry, remains inside established blocked footprint.
  for(let i=0;i<3;i++)K.box(white,[0,.105+i*.095,3.63-i*.22],[1.65,.21+i*.16,.28]);
  for(const s of [-1,1])for(let i=0;i<4;i++){let x=s*(2.45+i*.12),z=2.15-i*.23;K.put(rocks.turf,green,0x789354,[x,.57,z],[.37,.24,.31]);K.put(orb,cloth,i%2?0xa998ed:0xf9ccd3,[x,.82,z],[.11,.1,.11]);}
  K.end();
 }
 function memorial(root){
  const K=kit(root),rockMat=mineral;
  // Irregular bevelled stone monolith, front plane for carved inscription,
  // not a rectangular plaque standing on rocks.
  const outline=[[-2.15,.24],[-2.55,1.02],[-2.27,2.4],[-1.40,3.51],[-.65,4.10],[.49,3.86],[1.42,3.95],[2.25,2.85],[2.48,1.30],[2.09,.22]];
  const sh=new T.Shape();outline.forEach(([x,y],i)=>i?sh.lineTo(x,y):sh.moveTo(x,y));sh.closePath();
  const g=new T.ExtrudeGeometry(sh,{depth:1.10,bevelEnabled:true,bevelSegments:3,bevelSize:.16,bevelThickness:.16,steps:1});
  const m=new T.Mesh(g,rockMat.clone());m.material.color.set(0x778783);m.position.z=-.79;m.castShadow=m.receiveShadow=true;root.add(m);
  for(let i=0;i<7;i++){const x=-2.77+i*.92;K.put(rocks.pebble,mineral,i%2?0x87908a:0x717e72,[x,.24,0],[.64,.40,.65]);if(i%2===0)K.put(rocks.turf,green,0x72954f,[x,.63,-.18],[.50,.16,.42]);}
  // Layered fractures along both sides interrupt the planar engraved face.
  for(const [x,y,w,h] of [[-2.10,1.10,.59,1.06],[-1.88,2.25,.36,.78],[2.10,1.25,.52,1.12],[1.84,2.66,.35,.72]]){
   K.put(rocks.crag,mineral,0x75837b,[x,y,-.09],[w,h,.43]);K.put(rocks.turf,green,0x819d53,[x,y+h*.68,.03],[w*.84,.12,.34]);
  }
  K.path([[-1.98,2.20,.50],[-1.65,2.37,.50],[-1.56,2.72,.50],[-1.05,3.07,.50]],.021,0x4b5750,mineral);
  K.path([[1.89,2.79,.50],[1.55,2.54,.50],[1.62,2.22,.50]],.019,0x4b5750,mineral);
  const z=.51;
  // Original etched abstract floral knot and narrow bands, inset on the stone face.
  const pts=Array.from({length:41},(_,i)=>{let a=i/40*Math.PI*2,r=.54*(.82+.18*Math.cos(4*a));return [r*Math.cos(a),2.95+r*Math.sin(a),z]});K.path(pts,.038,0x3f4540,mineral);K.path(pts.map(([x,y,z])=>[x,y,z+.031]),.013,gold);
  for(let j=0;j<3;j++)for(let i=0;i<8-j;i++){
   const x=-1.38+i*.36+j*.09,y=2.10-j*.36;K.path([[x,y+.10,z],[x+.09,y,z],[x+.02,y-.10,z]],.023,0x424945,mineral);
   if(i%3!==1)K.line([x+.12,y-.04,z],[x+.23,y+.04,z],.018,0xb9ad80,bronze);
  }
  for(let i=0;i<6;i++){let x=-1.9+i*.76,y=.12+.08*i;K.put(rocks.turf,green,0x829e58,[x,y,.61],[.47,.14,.29]);}
  for(const x of [-3.6,3.6]){K.disk(ivory,[x,.16,-.1],.38,.31);K.disk(dark,[x,.39,-.1],.29,.16);K.put(orb,emissive,0xffdb94,[x,.56,-.1],[.16,.20,.16]);}
  K.end();
 }
 return {tower,crown,shrine,memorial};
}
