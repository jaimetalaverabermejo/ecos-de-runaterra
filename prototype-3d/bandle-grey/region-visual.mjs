import {zones,city,forest,clearing,summit,connections,buildings,buildingCenter,ground,surface,tileAt,arch,fences,exitPoint} from './map.mjs';

export function drawRegion(T,world,material,box) {
  const blockSets=new Map();
  function terrainBlock(color,x,y,z,w,h,d) {
    if(!blockSets.has(color)) blockSets.set(color,[]);
    blockSets.get(color).push([x,y,z,w,h,d]);
  }
  function mesh(vertices,color) {
    const g=new T.BufferGeometry();
    g.setAttribute('position',new T.Float32BufferAttribute(vertices,3));
    g.computeVertexNormals();
    const m=material(color);m.side=T.DoubleSide;
    world.add(new T.Mesh(g,m));
  }
  for(const zone of zones) {
    const quads={floor:[],path:[],grass:[]};
    const trunks=[];
    for(let row=0;row<zone.height;row++) for(let col=0;col<zone.width;col++) {
      const corners=[[col,row],[col,row+1],[col+1,row+1],[col+1,row]];
      const [x,z]=zone.point(col+.5,row+.5);
      const tile=tileAt(zone,x,z);
      const blocked=tile.solid&&!Number.isFinite(surface(x,z,()=>true));
      const y=ground(zone.bound,x,z);
      const [u,v]=zone.tile(x,z);
      const underHouse=buildings.some(b=>{
        const [bx,bz]=buildingCenter(b);
        return Math.abs(x-bx)<b.w/2+.2&&Math.abs(z-bz)<b.d/2+.2;
      });
      const plaza=zone===city&&u>=31&&u<=46&&v>=9&&v<=22;

      if(blocked&&!underHouse) {
        if(zone===forest||zone===clearing) {
          trunks.push([x,y,z]);
        } else {
          const h=plaza?Math.max(.7,4.4-y):zone===summit?2.45:1.55;
          terrainBlock(zone===summit?0x777d84:0x85817c,x,y+h/2-.05,z,zone.step,h+.1,zone.step);
        }
      }
      const top=quads[tile.grass&&!blocked?'grass':tile.path?'path':'floor'];
      for(const i of [0,1,2,0,2,3]) {
        const [a,b]=zone.point(...corners[i]);
        top.push(a,ground(zone.bound,a,b),b);
      }
    }
    for(const [k,v] of Object.entries(quads)) if(v.length) mesh(v,k==='grass'?0x66886a:k==='path'?0xb4a995:zone===summit?0xa9aeb1:0x92958f);
    if(trunks.length) {
      const trunk=new T.InstancedMesh(new T.CylinderGeometry(.24,.34,2.4,6),material(0x656157),trunks.length);
      const crown=new T.InstancedMesh(new T.IcosahedronGeometry(1.48,0),material(0x747c70),trunks.length);
      const matrix=new T.Matrix4();
      for(const [i,[x,y,z]] of trunks.entries()) {
        trunk.setMatrixAt(i,matrix.makeTranslation(x,y+1.18,z));
        crown.setMatrixAt(i,matrix.makeTranslation(x,y+2.55,z));
      }
      world.add(trunk,crown);
    }
  }
  for(const [color,blocks] of blockSets) {
    const mesh=new T.InstancedMesh(new T.BoxGeometry(),material(color),blocks.length);
    const m=new T.Matrix4();
    for(const [i,[x,y,z,w,h,d]] of blocks.entries()) mesh.setMatrixAt(i,m.makeScale(w,h,d).setPosition(x,y,z));
    world.add(mesh);
  }
  for(const c of connections) {
    const verts=[];
    for(const i of [0,1,2,0,2,3]) {
      const [x,z]=c.corners[i];
      verts.push(x,c.top(x,z),z);
    }
    mesh(verts,0xa69b87);
    for(let i=1;i<10;i++) for(const sign of [-1,1]) {
      const u=i/10,p=c.a.map((v,k)=>v+(c.b[k]-v)*u+(k===c.side?sign*(c.width+1.35):0));
      const y=c.top(...p);
      box(world,p[0],y+1,p[1],.4,2,.4,0x6d695f);
      box(world,p[0],y+2.45,p[1],1.7,1.35,1.7,0x777e70);
    }
  }
  for(const b of buildings) {
    const [x,z]=buildingCenter(b);
    const y=ground(zones.find(a=>a.bound[1]<=x&&x<=a.bound[2]&&a.bound[3]<=z&&z<=a.bound[4]).bound,x,z);
    box(world,x,y+b.h/2,z,b.w,b.h,b.d,0xa7a29a);
    box(world,x,y+b.h+.25,z,b.w+.3,.5,b.d+.3,0x67696b);
    box(world,b.x,y+1.07,b.z-(b.orientation??1)*.25,b.id==='corki-room'?2.9:1.35,2.14,.085,0x484c4e);
    if(b.id==='three-house') {
      box(world,x,y+b.h+1.25,z,b.w*.7,1.6,b.d*.75,0x848682);
      for(const s of [-1,1]) box(world,x+s*2.7,y+2.4,z+b.d/2+.21,.35,4.8,.35,0x666059);
    }
  }
  for(const [x,z,w,d] of fences) {
    for(const y of [.54,1.04]) box(world,x,y,z,w,.16,d,0x787167);
    for(let offset=-w/2;offset<=w/2;offset+=2.8) box(world,x+offset,.63,z,.14,1.28,.25,0x625e58);
  }
  for(const sign of [-1,1]) box(world,arch[0]+sign*2.35,1.75,arch[1],.55,3.5,.65,0x7d7770);
  box(world,arch[0],3.42,arch[1],5.1,.48,.65,0x79736e);

  const [px,pz]=clearing.point(19.8,12.6);
  const gate=new T.Mesh(new T.TorusGeometry(2.55,.29,9,36,Math.PI*2),material(0x848d95));
  gate.position.set(px,2.5,pz);
  world.add(gate);
  box(world,px,.08,pz,6.1,.16,2.2,0x7e8183);

  const [sx,sz]=exitPoint;
  const portal=new T.Mesh(new T.TorusGeometry(2.18,.24,10,26),new T.MeshStandardMaterial({color:0xb6b8bf,emissive:0x7d8ed0,emissiveIntensity:0}));
  portal.position.set(sx,ground(summit.bound,sx,sz)+2.25,sz-.65);
  world.add(portal);
  return portal;
}
