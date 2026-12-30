import * as terrainAPI from 'outer-terrain';
import {landscape} from 'ionia-landscape';
import {classify,heightAt,mapBounds,zoneAt,zones,worldPoint,waterAt,seaLevel,harbors} from 'outer-terrain';

export const colors={
  water:0x557c8a,inlandWater:0x6f959b,ridge:0x888d84,stairLight:0xc8bcab,stairDark:0xb1a48f,coast:0xc9bd9e,land:0xa2a39b,path:0xd0c3aa,meadow:0xb0b3a5,
  trees:0x838981,rock:0x9a9b94,grass:0x8e9d83,rail:0xa7a098,ledge:0xb3a99b,
  cliff:0xb8b4a5,house:0xa8a297,bridge:0xb09e85,boulder:0x9ca194,dock:0x856042
};
const variant=(x,z)=>Math.sin(x*12.9898+z*78.233)*43758.5453%1;
export function buildIsland(T,world) {
  const flora=landscape(T,world,terrainAPI);
  const materials=new Map();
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
  function cornerHeight(x,z,cx,cz){
    return heightAt(cx+(x-cx)*.004,cz+(z-cz)*.004);
  }
  function renderedGround(x,z) {
    const a=Math.floor(x),b=Math.floor(z),u=x-a,v=z-b,cx=a+.5,cz=b+.5;
    const start=cornerHeight(cx,cz,a,b),end=cornerHeight(cx,cz,a+1,b+1);
    const middle=u<v?cornerHeight(cx,cz,a,b+1):cornerHeight(cx,cz,a+1,b);
    return start*(1-Math.max(u,v))+end*Math.min(u,v)+middle*Math.abs(u-v);
  }
  function tree(x,z,size,trunk=0x77766b,crown=0x858c80) {
    const h=renderedGround(x,z);
    instance(geoTrunk,trunk,x,h+.65*size-.19,z,.15*size,1.3*size+.38,.15*size);
    instance(geoTree,crown,x,h+1.55*size,z,.74*size,.95*size,.71*size);
  }
  for(const {zone} of harbors) {
    const {x,y}=zone.ferry.boat;
    const [u,v]=worldPoint(zone,x/32,y/32);
    const turn=zone.id===21;
    block(u,seaLevel+.19,v,turn?1.35:3.3,.49,turn?3.3:1.35,0x76513a);
    block(u,seaLevel+.48,v,turn?1.04:2.55,.14,turn?2.55:1.04,0xb08a60);
  }
  const terrain=new Map();
  const faces=[];
  function tile(kind,x,z,corners) {
    if(!terrain.has(kind)) terrain.set(kind,[]);
    const verts=terrain.get(kind);
    for(const i of [0,1,2,0,2,3]) {
      const [a,b]=corners[i];verts.push(a,cornerHeight(x,z,a,b),b);
    }
  }
  const {x0,x1,z0,z1}=mapBounds;
  const ocean=new T.Mesh(new T.PlaneGeometry(1900,1900),flora.oceanMat);
  ocean.rotation.x=-Math.PI/2;ocean.position.y=seaLevel;world.add(ocean);
  // Faces between the shoreline and the water plane make the sea visible
  // from below cliffs as well as from the hills above the coast.
  const shores=[],inland=[];
  const directed=[[-1,0,[[0,0],[0,1]]],[1,0,[[1,1],[1,0]]],[0,-1,[[1,0],[0,0]]],[0,1,[[0,1],[1,1]]]];
  const mask=new Map();
  const cell=(x,z)=>{
    const key=(z-z0+2)*(x1-x0+5)+(x-x0+2);
    if(!mask.has(key)) mask.set(key,classify(x+.5,z+.5));
    return mask.get(key);
  };
  for(let z=z0;z<z1;z++)for(let x=x0;x<x1;x++) {
    const {kind}=cell(x,z);
    if(kind==='water'||kind==='dock')continue;
    if(kind==='inlandWater'){
      const y=waterAt(x+.5,z+.5);flora.pools(x+.5,z+.5,y,zoneAt(x+.5,z+.5));
      const quad=[[x,z],[x,z+1],[x+1,z+1],[x+1,z]];
      for(const i of [0,1,2,0,2,3]) inland.push(quad[i][0],y,quad[i][1]);
      // Exposed edges of raised pools are static water faces in this greybox.
      for(const [dx,dz,edge] of directed) {
        const neighbor=cell(x+dx,z+dz).kind;
        if(neighbor!=='water'&&neighbor!=='inlandWater') continue;
        const below=neighbor==='water'?seaLevel:waterAt(x+dx+.5,z+dz+.5);
        if(y-below<.12)continue;
        const [[u,v],[p,q]]=edge.map(([a,b])=>[a+x,b+z]);
        const face=shores;
        face.push(u,y,v,u,below,v,p,y,q,p,y,q,u,below,v,p,below,q);
      }
      continue;
    }
    const px=x+.5,pz=z+.5,h=heightAt(px,pz);
    const corners=[[x,z],[x,z+1],[x+1,z+1],[x+1,z]];
    const q=zoneAt(px,pz);
    const stair=q?.stairs.find(({rect:[a,b,w,h]})=>px-q.x0>=a&&pz-q.z0>=b&&px-q.x0<a+w&&pz-q.z0<b+h);
    const tread=stair?((x+z)%2===0?'stairLight':'stairDark'):kind;
    tile(tread,px,pz,corners);
    for(const [dx,dz,edge] of directed) {
      const [[a,b],[c,d]]=edge.map(([a,b])=>[a+x,b+z]);
      const yy=(x,z,sign)=>heightAt(x+dx*.004*sign,z+dz*.004*sign);
      const u=[a,yy(a,b,-1),b],v=[c,yy(c,d,-1),d];
      const other=cell(x+dx,z+dz).kind;
      if(other==='water'||other==='inlandWater'){
        const rim=other==='water'?seaLevel-.06:waterAt(x+dx+.5,z+dz+.5)-.08;
        const s=[a,rim,b],t=[c,rim,d];
        flora.bank(px,pz,h,rim,dx,dz);shores.push(...u,...s,...v,...v,...s,...t);
      }else{
        const s=[a,yy(a,b,1),b],t=[c,yy(c,d,1),d];
        if(h-heightAt(px+dx,pz+dz)>.62)flora.bank(px,pz,h,heightAt(px+dx,pz+dz),dx,dz);
        if((u[1]+v[1])-(s[1]+t[1])>.075)
          faces.push(...u,...s,...v,...v,...s,...t);
      }
    }
    flora.detail(px,pz,h,q?.id||0,kind==='boulder'?'rock':kind);
    if(kind==='boulder')instance(geoTree,0x888876,px,h+.14,pz,.76,.62,.64);
  }
  function surfaceMesh(vertices,kind){
    if(!vertices.length)return;
    const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(vertices,3));g.computeVertexNormals();
    const mesh=new T.Mesh(g,flora.surface(g,kind));mesh.receiveShadow=true;world.add(mesh);
  }
  for(const [kind,vertices] of terrain)surfaceMesh(vertices,kind);
  surfaceMesh(shores,'wall');surfaceMesh(inland,'inlandWater');surfaceMesh(faces,'wall');
  for(const q of zones) {
    for(const {kind,rect:[a,b,w,d],doorX} of q.structures) {
      const [x,z]=worldPoint(q,a+w/2,b+d/2);
      if(kind==='building') {
        const [frontX,frontZ]=worldPoint(q,a+w/2,b+d);
        const base=heightAt(frontX,frontZ);
        flora.lodge(q.id,q.key,x,base,z,w,d);
      }
      if(kind==='bench') {
        const y=renderedGround(x,z);
        block(x,y+.43,z,w,.16,d,0xad9d87);
        for(const sign of [-1,1]){
          const u=x+sign*w*.35,h=renderedGround(u,z);
          block(u,(h+y+.37)/2,z,.24,Math.max(.15,y+.37-h),d*.76,0x8c8275);
        }
      }
      if(kind==='arch') {
        const posts=[x-w/2+.24,x+w/2-.24];
        const top=Math.max(...posts.map(u=>renderedGround(u,z)),renderedGround(x,z))+2.95;
        for(const u of posts) {
          const y=renderedGround(u,z);
          block(u,(y+top)/2,z,.38,top-y,d,0x8d7465);
          block(u,y+.19,z,.66,.42,d+.17,0xa49b8b);
        }
        block(x,top,z,w+.32,.37,d+.22,0x7d685a);
        block(x,top+.31,z,w+.66,.25,d+.45,0x737b72);
      }
    }
  }
  for(const {geometry,color,items} of props.values()) {
    const mesh=new T.InstancedMesh(geometry,material(color),items.length);
    const matrix=new T.Matrix4();
    for(const [i,[x,y,z,w,h,d]] of items.entries())mesh.setMatrixAt(i,matrix.makeScale(w,h,d).setPosition(x,y,z));
    world.add(mesh);
  }
  flora.finish();return material;
}
