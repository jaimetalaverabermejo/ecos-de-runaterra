import {classify,heightAt,mapBounds,zoneAt,zones,worldPoint,waterAt,seaLevel,landingDock} from './terrain.mjs';

export const colors={
  water:0x557c8a,inlandWater:0x6f959b,ridge:0x888d84,stairLight:0xc8bcab,stairDark:0xb1a48f,coast:0xc9bd9e,land:0xa2a39b,path:0xd0c3aa,meadow:0xb0b3a5,
  trees:0x838981,rock:0x9a9b94,grass:0x8e9d83,rail:0xa7a098,ledge:0xb3a99b,
  cliff:0xb8b4a5,house:0xa8a297,bridge:0xb09e85,boulder:0x9ca194,dock:0x856042
};
const variant=(x,z)=>Math.sin(x*12.9898+z*78.233)*43758.5453%1;
export function buildIsland(T,world) {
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
  const [dockX,dockZ,dockWidth,dockDepth]=landingDock.rect;
  const [dockCenterX,dockCenterZ]=worldPoint(zones[0],dockX+dockWidth/2,dockZ+dockDepth/2);
  const dockThickness=.24;
  block(dockCenterX,landingDock.height-dockThickness/2,dockCenterZ,dockWidth,dockThickness,dockDepth,colors.dock);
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
  const ocean=new T.Mesh(new T.PlaneGeometry(1900,1900),new T.MeshStandardMaterial({color:colors.water,roughness:.72,metalness:.08}));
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
      const y=waterAt(x+.5,z+.5);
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
        shores.push(...u,...s,...v,...v,...s,...t);
      }else{
        const s=[a,yy(a,b,1),b],t=[c,yy(c,d,1),d];
        if((u[1]+v[1])-(s[1]+t[1])>.075)
          faces.push(...u,...s,...v,...v,...s,...t);
      }
    }
    const salt=variant(px,pz);
    if(kind==='rock'&&salt>.05) {
      const amount=.41+Math.abs(salt)*.49;
      const weight=.43+Math.abs(salt)*.49;
      block(px,h+amount/2,pz,.97,amount,1,0x93938a);
      if(weight>.75)block(px,h+amount+.23,pz,.85,.5,.86,0xa4a69a);
    }
    if(kind==='trees'&&salt>-.12){
      const offset=zoneAt(px,pz)?0:.27;
      tree(px+offset*Math.sin(x*1.3+z),pz+offset*Math.cos(x+z*.8),.7+Math.abs(salt)*.55);
    }
    if(kind==='boulder')
      instance(geoTree,0x91968a,px,renderedGround(px,pz)+.14,pz,.76,.58+Math.abs(salt)*.37,.64);
    if(kind==='rail')block(px,h+.39,pz,.88,.78,.28,0x77746b);
    if(kind==='grass'&&salt>.40)block(px,h+.09,pz,.15,.18,.18,0x858d7b);
  }
  function surfaceMesh(vertices,color) {
    const geometry=new T.BufferGeometry();
    geometry.setAttribute('position',new T.Float32BufferAttribute(vertices,3));
    geometry.computeVertexNormals();
    world.add(new T.Mesh(geometry,material(color)));
  }
  for(const [kind,vertices] of terrain) surfaceMesh(vertices,colors[kind]);
  surfaceMesh(shores,0xb0a99a);
  if(inland.length)surfaceMesh(inland,colors.inlandWater);
  surfaceMesh(faces,0xbdb9aa);
  for(const q of zones) {
    const groups=new Map();
    for(const o of q.collisions) {
      if(!o.buildingId) continue;
      if(!groups.has(o.buildingId))groups.set(o.buildingId,[]);
      groups.get(o.buildingId).push(o.rect);
    }
    for(const [name,rects] of groups) {
      const [x0,z0]=[Math.min(...rects.map(r=>r[0])),Math.min(...rects.map(r=>r[1]))];
      const width=Math.max(...rects.map(r=>r[0]+r[2]))-x0,depth=Math.max(...rects.map(r=>r[1]+r[3]))-z0;
      const [x,z]=worldPoint(q,x0+width/2,z0+depth/2),y=heightAt(x,z);
      const tall=name.includes('pagoda')||name.includes('theatre')||name.includes('templo')||name.includes('temple');
      const h=tall?4.7:Math.max(1.7,Math.min(3.2,width*.64));
      for(const [a,b,w,d] of rects) {
        const [u,v]=worldPoint(q,a+w/2,b+d/2);
        block(u,heightAt(u,v)+h/2,v,w,h,d,0xb5afa3);
      }
      block(x,y+h+.13,z,width+.44,.32,depth+.44,0x75796f);
      if(tall)block(x,y+h+.68,z,width*.72,.85,depth*.76,0x89887a);
    }
  }
  for(const [id,a,b,size] of [[10,10,9,2.1],[11,37,32,1.9]]) {
    const q=zones.find(z=>z.id===id),[x,z]=worldPoint(q,a,b),y=renderedGround(x,z);
    instance(geoTrunk,0x6d6959,x,renderedGround(x,z)+1.6*size-.2,z,.53*size,3.2*size+.4,.52*size);
    instance(geoTree,id===10?0x879a91:0x7d8b78,x,y+3.45*size,z,2.0*size,1.8*size,1.8*size);
  }
  const garden=zones.find(q=>q.id===10);
  const [groveX,groveZ]=worldPoint(garden,10,9);
  const haze=new T.ShaderMaterial({
    transparent:true,depthWrite:false,side:T.DoubleSide,
    vertexShader:`
      varying vec2 patch;
      void main(){
        patch=uv*2.0-1.0;
        gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0);
      }`,
    fragmentShader:`
      varying vec2 patch;
      void main(){
        float fade=1.0-smoothstep(0.08,1.0,length(patch));
        float strands=0.76+0.24*sin(patch.x*7.0+sin(patch.y*4.0));
        gl_FragColor=vec4(0.66,0.77,0.78,fade*strands*0.19);
      }`
  });
  const mistGeometry=new T.PlaneGeometry(22,18);
  for(const [dx,dz,dy,angle] of [[0,0,.32,0],[1,1,.76,1],[-1,0,1.18,2],[0,2,1.7,3]]) {
    const mist=new T.Mesh(mistGeometry,haze);
    mist.rotation.set(-Math.PI/2,0,angle);
    mist.position.set(groveX+dx,heightAt(groveX,groveZ)+dy,groveZ+dz);
    world.add(mist);
  }

  for(const {geometry,color,items} of props.values()) {
    const mesh=new T.InstancedMesh(geometry,material(color),items.length);
    const matrix=new T.Matrix4();
    for(const [i,[x,y,z,w,h,d]] of items.entries())mesh.setMatrixAt(i,matrix.makeScale(w,h,d).setPosition(x,y,z));
    world.add(mesh);
  }
  return material;
}
