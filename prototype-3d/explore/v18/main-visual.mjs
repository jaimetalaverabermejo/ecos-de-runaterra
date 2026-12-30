import * as terrainAPI from 'main-terrain';
import {landscape} from 'ionia-landscape';

import rice from 'main-rice-profile';
import {classify,heightAt,mapBounds,zoneAt,zones,worldPoint,waterAt,waterfallAt,arena,seaLevel} from 'main-terrain';

export const colors={
  water:0x557c8a,inlandWater:0x6f959b,ridge:0x888d84,coast:0xc9bd9e,land:0x80a56b,path:0xf3cb89,meadow:0xb0b3a5,
  trees:0x376557,rock:0x697871,grass:0x8e9d83,rail:0xa7a098,ledge:0xb3a99b,
  cliff:0xb8b4a5,house:0xaa6143,bridge:0xb09e85
};
const variant=(x,z)=>Math.sin(x*12.9898+z*78.233)*43758.5453%1;
export function buildIsland(T,world) {
  const garden=landscape(T,world,terrainAPI);const materials=new Map();
  function material(color) {
    if(!materials.has(color)) materials.set(color,new T.MeshStandardMaterial({color,roughness:.94}));
    return materials.get(color);
  }
  const geoBox=new T.BoxGeometry(),geoTree=new T.IcosahedronGeometry(1,0),geoTrunk=new T.CylinderGeometry(.7,1,1,5);
  const props=new Map();
  function instance(geometry,color,x,y,z,w,h,d) {
    const key=geometry.uuid+color;
    if(!props.has(key))props.set(key,{geometry,color,items:[]});
    props.get(key).items.push([x,y,z,w,h,d]);
  }
  function block(x,y,z,w,h,d,color) {instance(geoBox,color,x,y,z,w,h,d);}
  const terrain=new Map();
  const faces=[];
  function tile(kind,x,z,corners) {
    if(!terrain.has(kind)) terrain.set(kind,[]);
    const verts=terrain.get(kind);
    for(const i of [0,1,2,0,2,3]) {
      const [a,b]=corners[i];verts.push(a,heightAt(a+(x-a)*.004,b+(z-b)*.004),b);
    }
  }
  const {x0,x1,z0,z1}=mapBounds;
  const ocean=new T.Mesh(new T.PlaneGeometry(1900,1900),garden.oceanMat);
  ocean.rotation.x=-Math.PI/2;ocean.position.y=seaLevel;world.add(ocean);
  // Faces between the shoreline and the water plane make the sea visible
  // from below cliffs as well as from the hills above the coast.
  const shores=[],inland=[];
  const directed=[[-1,0,[[0,0],[0,1]]],[1,0,[[1,1],[1,0]]],[0,-1,[[1,0],[0,0]]],[0,1,[[0,1],[1,1]]]];
  const wetHeight=(x,z)=>heightAt(x,z)-.29;
  const mask=new Map();
  const cell=(x,z)=>{
    const key=(z-z0+2)*(x1-x0+5)+(x-x0+2);
    if(!mask.has(key)) mask.set(key,classify(x+.5,z+.5));
    return mask.get(key);
  };
  for(let z=z0;z<z1;z++)for(let x=x0;x<x1;x++) {
    const {kind}=cell(x,z);
    if(kind==='water')continue;
    if(kind==='inlandWater'){
      const y=waterAt(x+.5,z+.5);
      const pool=zoneAt(x+.5,z+.5);
      if(pool?.id===4){
        const bed=rice.beds[(z-pool.z0)*pool.width+x-pool.x0];
        const corners=[[x,z],[x,z+1],[x+1,z+1],[x+1,z]];
        const pts=corners.map(([u,v])=>[u,wetHeight(u,v),v]);
        for(const i of [0,1,2,0,2,3])inland.push(...pts[i]);
        garden.pools(x+.5,z+.5,(pts[0][1]+pts[2][1])/2,pool,bed);
        continue;
      }
      garden.pools(x+.5,z+.5,y,pool,false);
      const quad=[[x,z],[x,z+1],[x+1,z+1],[x+1,z]];
      for(const i of [0,1,2,0,2,3]) inland.push(quad[i][0],y,quad[i][1]);
      // Exposed edges of raised pools are static water faces in this greybox.
      for(const [dx,dz,edge] of directed) {
        const neighbor=cell(x+dx,z+dz).kind;
        if(neighbor!=='water'&&neighbor!=='inlandWater') continue;
        const below=neighbor==='water'?seaLevel:waterAt(x+dx+.5,z+dz+.5);
        if(y-below<.12)continue;
        const [[u,v],[p,q]]=edge.map(([a,b])=>[a+x,b+z]);
        const highPool=waterfallAt(x+.5,z+.5);
        // Keep the marine plane flat. Only the exposed southern lip of the
        // small upper basin carries a vertical fall; its other edges are rock.
        const face=highPool&&dz!==1?shores:inland;
        face.push(u,y,v,u,below,v,p,y,q,p,y,q,u,below,v,p,below,q);
      }
      continue;
    }
    const px=x+.5,pz=z+.5,h=heightAt(px,pz);
    const corners=[[x,z],[x,z+1],[x+1,z+1],[x+1,z]];
    const q=zoneAt(px,pz);
    const inArena=q?.id===arena.zone&&Math.hypot(px-q.x0-arena.x,pz-q.z0-arena.z)<arena.radius;
    tile(inArena?'ring':kind,px,pz,corners);
    for(const [dx,dz,edge] of directed) {
      const [[a,b],[c,d]]=edge.map(([a,b])=>[a+x,b+z]);
      const yy=(x,z,sign)=>heightAt(x+dx*.004*sign,z+dz*.004*sign);
      const u=[a,yy(a,b,-1),b],v=[c,yy(c,d,-1),d];
      const other=cell(x+dx,z+dz).kind;const under=heightAt(px+dx,pz+dz);if(other!=='water'&&other!=='inlandWater'&&h-under>.62)garden.bank(px,pz,h,under,dx,dz);
      if(q?.id===5&&kind==='bridge'&&pz>=-243&&pz<-241)continue;
      if(other==='water'||other==='inlandWater'){
        if(q?.id===4&&other==='inlandWater'){
          const lo=[a,wetHeight(a,b)-.04,b],hi=[c,wetHeight(c,d)-.04,d];
          shores.push(...u,...lo,...v,...v,...lo,...hi);
          if(kind!=='bridge')garden.bank(px,pz,(u[1]+v[1])/2,(lo[1]+hi[1])/2,dx,dz);
          continue;
        }
        const rim=other==='water'?seaLevel-.06:waterAt(x+dx+.5,z+dz+.5)-.08;
        const s=[a,rim,b],t=[c,rim,d];
        garden.bank(px,pz,h,rim,dx,dz);shores.push(...u,...s,...v,...v,...s,...t);
      }else{
        const s=[a,yy(a,b,1),b],t=[c,yy(c,d,1),d];
        if((u[1]+v[1])-(s[1]+t[1])>.075)
          faces.push(...u,...s,...v,...v,...s,...t);
      }
    }
    const salt=variant(px,pz);
    if(q?.id===5&&pz>=-243&&pz<-242&&px>=43&&px<49)continue;
    garden.detail(px,pz,h,q?.id||0,kind);
  }
  function surfaceMesh(vertices,color,kind) {
    if(!vertices.length)return;
    const geometry=new T.BufferGeometry();
    geometry.setAttribute('position',new T.Float32BufferAttribute(vertices,3));
    geometry.computeVertexNormals();
    const mesh=new T.Mesh(geometry,kind?garden.surface(geometry,kind):material(color));
    mesh.receiveShadow=true;world.add(mesh);
  }
  for(const [kind,vertices] of terrain)surfaceMesh(vertices,null,kind);
  surfaceMesh(shores,null,'wall');
  surfaceMesh(inland,null,'inlandWater');
  surfaceMesh(faces,null,'wall');
  // JO05 local coordinates. Sweep tapered profiles into one batch per finish.
  const cream=0xf0dfbb,bronze=0xd9a455,jade=0x70e2cc,ink=0x243450,slate=0x435979;
  const batches=new Map(),pi=Math.PI;
  function ribbon(c,a,b,d,e){
    if(!batches.has(c))batches.set(c,[]);
    const v=batches.get(c);
    for(const [x,y,z] of [a,b,d,a,d,e])v.push(21+x,y,z-268);
  }
  function line(c,path,r=.055,n=20){
    let prev;
    for(let i=0;i<=n;i++){
      const t=i/n,p=new T.Vector3(...path(t));
      const dir=new T.Vector3(...path(Math.min(1,t+.001))).sub(new T.Vector3(...path(Math.max(0,t-.001)))).normalize();
      const u=dir.clone().cross(Math.abs(dir.z)<.95?new T.Vector3(0,0,1):new T.Vector3(0,1,0)).normalize(),v=dir.clone().cross(u);
      const size=typeof r==='function'?r(t):r;
      const ring=Array.from({length:8},(_,j)=>p.clone().addScaledVector(u,size*Math.sin(pi*j/4)).addScaledVector(v,size*Math.cos(pi*j/4)).toArray());
      if(prev)ring.forEach((a,j)=>ribbon(c,a,ring[(j+1)%8],prev[(j+1)%8],prev[j]));
      prev=ring;
    }
  }
  const ground=(x,z)=>heightAt(x+21,z-268);
  const gem=new T.OctahedronGeometry(),disc=new T.CylinderGeometry(1,1,1,24);
  const place=(g,c,x,y,z,w,h,d)=>instance(g,c,x+21,y,z-268,w,h,d);
  // Twin flared wings. Low carved roots and interlaced tracery leave the stair open.
  for(const s of [-1,1]){
    function wing(t,f,side=1){
      const k=Math.pow(1-t,1.8);
      return [65+s*(1.12+.32*(1-t)+f*(.08+5.9*k)),21.7+t*16.8+1.6*f*k,16.3+side*(.04+2.4*(1-t)*Math.sin(pi*(.08+.84*f)))];
    }
    // Taper the courses to the crest. Raised seams, overlapping lips and turned eaves.
    const blues=[0x243b59,0x345477,0x2a4666,0x385979,0x2f4d70];
    for(const side of [-1,1]){
      const tile=(t,f,lip=0)=>{
        const p=wing(t,f,side);
        p[2]+=side*lip*(1-t);
        return p;
      };
      for(let j=0;j<22;j++){
        const f=j/22,g=(j+1)/22;
        for(let i=0;i<42;i++){
          const a=i/42,b=(i+1)/42;
          const A=tile(a,f,.082),B=tile(a,g,.082);
          ribbon(blues[(i*17+j*31+i*j)%5],A,tile(b,f),tile(b,g),B);
          ribbon(ink,A,B,tile(a,g),tile(a,f));
        }
        if(j%2===0)line(0x507495,t=>tile(t,f,.074),t=>.045*(1-t)+.008,42);
      }
      for(const f of [0,1])line(bronze,t=>tile(t,f,.11),t=>.115-.092*t,42);
      for(const h of [0,-.17])line(h?ink:bronze,f=>{
        const p=tile(0,f,.1);p[1]+=h;return p;
      },.11,36);
    }
    for(const f of [0,1])for(let i=0;i<42;i++){
      const a=i/42,b=(i+1)/42;
      ribbon(slate,wing(a,f,-1),wing(a,f),wing(b,f),wing(b,f,-1));
    }
    const ivory=0xfff4db;
    for(let j=0;j<11;j++){
      const f=j/10;
      line(ivory,t=>[65+s*(1.46+2.7*f+3.18*f*t**3),18.25+3.46*t+1.6*f*t,16.3+2*Math.sin(f*pi)],t=>.39-.075*t);
    }
    for(const f of [0,.5,1])line(bronze,t=>[65+s*(1.46+2.7*f+3.18*f*t**3),18.4+3.35*t+1.6*f*t,16.68+2*Math.sin(f*pi)],.072);
    for(const [dy,c] of [[0,ivory],[.31,bronze],[.46,ivory]])
      place(geoBox,c,65+s*3.51,18.64+dy,16.5,4.57,dy===.31?.12:.29,4.42);
    line(bronze,t=>[65+s*1.14*Math.cos(pi*t),30+8.5*t,16.35],.063);
    line(cream,t=>[65+s*(1.28+4*t),28.3-5*t,16.5+1.96*Math.sin(t*pi)],.088);
    line(bronze,t=>[65+s*(1.24+2.4*Math.sin(pi*t)),38.5-16.6*t,16.3],.057);
  }
  place(gem,jade,65,34.2,16.35,.49,1.2,.49);
  // Procession of tall paired arches off the eastern precipice.
  for(let i=0;i<10;i++){
    const x=65,z=6-i*5.8,h=32-i*.48;
    for(const s of [-1,1]){
      line(cream,t=>[x+s*(2.15-1.42*t**12),.1+t*h,z],t=>.135+.37*t**10);
      line(bronze,t=>[x+s*(2.35-1.6*t**9),h-7+t*7,z+.14],.067);
      for(let j=0;j<3;j++)line(cream,t=>[x+s*t*(2.65-.56*j),h-.6+.39*j+.44*t*t,z],t=>.32-.22*t);
    }
    place(gem,bronze,x,h+.52,z,.58,.74,.58);
    for(let j=0;j<14;j++){
      const flag=(t,k)=>[x-.31+k+t*t*1.8,h-1-6*t,z+.3*Math.sin(t*7+i)];
      ribbon(slate,flag(j/14,0),flag(j/14,.62),flag((j+1)/14,.62),flag((j+1)/14,0));
    }
  }
  // Arched stone span. The deck follows the same height function as movement.
  const deck=x=>ground(x,26);
  for(const s of [-1,1]){
    const z=26+s*.99;
    for(const h of [-.42,.39,.85])line(h===.85?bronze:cream,t=>[29+14*t,deck(29+14*t)+h,z],h<0?.19:.058,56);
    for(let i=0;i<=14;i++){
      const x=29+i,y=deck(x);
      line(ink,t=>[x,y-.45+1.47*t,z],.085,1);
      if(i%7===0){
        place(gem,jade,x,y+1.39,z,.21,.46,.21);
        place(disc,bronze,x,y+1,z,.21,.12,.21);
      }
    }
    for(let j=0;j<3;j++){
      const x=29+j*14/3;
      line(cream,t=>[x+14*t/3,deck(x+14*t/3)-.64-3.4*(2*t-1)**4,z],t=>.22+.24*(2*t-1)**4);
    }
    for(let i=0;i<56;i++){
      const a=29+i/4,b=a+.25;
      ribbon(slate,[a,deck(a),z],[b,deck(b),z],[b,deck(b)-.5,z],[a,deck(a)-.5,z]);
    }
  }
  for(let i=0;i<=3;i++){
    const x=29+i*14/3;
    line(cream,t=>[x,t*(deck(x)-.3),26],t=>.35+.48*t**6);
  }
  // Single marble stele with a recessed dedication and chamfered shoulders.
  const base=ground(25,25),marble=0xeeeae3;
  const slab=(c,x,y,z,w,h,d)=>place(geoBox,c,25+x,base+y,24.93+z,w,h,d);
  slab(0x77777d,0,.1,0,3.8,.26,1.35);
  slab(marble,0,.34,0,3.45,.24,1.14);
  slab(0xb5b3ad,0,.51,0,3.05,.1,.95);
  const profile=[[-1.31,.55],[1.31,.55],[1.31,3.62],[1.07,3.98],[.48,4.23],[0,4.31],[-.48,4.23],[-1.07,3.98],[-1.31,3.62]];
  const pt=([x,y],d)=>[25+x,base+y,24.93+d];
  profile.forEach((p,i)=>{
    const q=profile[(i+1)%profile.length];
    ribbon(0xc9c6c3,pt(p,-.4),pt(p,.4),pt(q,.4),pt(q,-.4));
    for(const d of [-.4,.4])ribbon(marble,pt(p,d),pt(q,d),pt([0,2],d),pt([0,2],d));
  });
  slab(0xb9b6b0,0,2.12,.406,1.98,2.67,.022);
  slab(0xdedbd4,0,2.12,.42,1.87,2.56,.014);
  for(let i=-3;i<=3;i++)for(let j=0;j<7-Math.abs(i);j++)
    slab(0x77736c,i*.205,2.47-j*.18,.434,.071+(j*3+i+4)%3*.021,.052,.018);
  for(const s of [-1,1])line(0x9b8053,t=>[25+s*.23*Math.sin(pi*t),base+2.69+.51*t,25.39],.027);
  slab(marble,0,.69,.34,2.83,.21,.46);
  // Wind-shaped trees and faceted outcrops at the two landings.
  for(const [x,z,r] of [[22.5,24.5,.58],[27.5,27.5,.43],[58.5,19,1],[72.5,16.5,1.2],[69,22,.75],[44.5,24.5,.85],[49.5,28.5,.9]]){
    garden.tree2(x+21,z-268,r,true);
  }
  for(let i=0;i<24;i++){
    const x=64+8.2*Math.cos(i*pi/12),z=16+6.6*Math.sin(i*pi/12);
    if(z>19&&x<69)continue;
    const h=14+3*Math.sin(13*i);
    place(geoTree,i%2?0x827d80:0x69697a,x,h*.45,z,2.38,h*.61,2.2);
  }
  for(let i=0;i<17;i++){
    const x=43.7+i*1.35,z=31.1+.68*Math.sin(i*3),h=ground(x,27.5);
    place(geoTree,i%2?0x797781:0x918989,x,h*.42,z,1.65,h*.57,1.68);
    place(geoTree,0x748771,x,h*.77,z+.4,1.19,.66,1.18);
  }
  for(let i=0;i<16;i++){
    const x=21+i*.48,h=9+1.6*Math.sin(i*1.6);
    place(geoTree,i%2?0x827d80:0x69697a,x,h*.43,30.9,.95,h*.65,1.9);
  }
  for(const [c,vertices] of batches){material(c).side=T.DoubleSide;surfaceMesh(vertices,c)}
  for(const q of zones) {
    const groups=new Map();
    for(const o of q.collisions) {
      if(!o.buildingId) continue;
      if(!groups.has(o.buildingId))groups.set(o.buildingId,[]);
      groups.get(o.buildingId).push(o.rect);
    }
    for(const [name,rects] of groups) {
      if(name==='jo05_placidium_house_09')continue;
      const [x0,z0]=[Math.min(...rects.map(r=>r[0])),Math.min(...rects.map(r=>r[1]))];
      const width=Math.max(...rects.map(r=>r[0]+r[2]))-x0,depth=Math.max(...rects.map(r=>r[1]+r[3]))-z0;
      const [x,z]=worldPoint(q,x0+width/2,z0+depth/2),y=heightAt(x,z);
      garden.lodge(q.id,name,x,y,z,width,depth);
      const entry=q.portals.find(p=>p.targetMap===name);
      if(entry){
        const [u,v,w,d]=entry.rect;
        for(const side of [-1,1])garden.lamp2(...worldPoint(q,u+w/2+side*(w/2+.63),v+d/2),1.08);
      }
    }
  }
  const terraces=zones.find(q=>q.id===4);garden.willow(...worldPoint(terraces,57,58));
  const spans=[[35, 12, 2, 3, false], [52, 20, 3, 2, true], [24, 33, 2, 3, false], [52, 40, 3, 2, true], [48, 58, 3, 2, true]];
  garden.timberDecks(spans.map(([u,v,w,d,east])=>[...worldPoint(terraces,u,v),w,d,east]));
  garden.finish();
  for(const {geometry,color,items} of props.values()) {
    const mesh=new T.InstancedMesh(geometry,material(color),items.length);
    const matrix=new T.Matrix4();
    for(const [i,[x,y,z,w,h,d]] of items.entries())mesh.setMatrixAt(i,matrix.makeScale(w,h,d).setPosition(x,y,z));
    world.add(mesh);
  }
  return material;
}
