// Run with node --experimental-vm-modules routes.cjs V23.html
const fs=require('fs'),vm=require('vm'),assert=require('assert');
const pack=JSON.parse(fs.readFileSync(process.argv[2],'utf8').split('<script id="engine22">')[1].split('const bundled = ')[1].split(';\nconst scenes=')[0]);
const mods={...pack.vendor,...pack.scenes.noxus.modules},cache={};
function get(k){return cache[k]??=new vm.SourceTextModule(mods[k],{identifier:k})}
(async()=>{
 for(const id of ['noxus-terrain','nox-rooms','three','nox-forge']){
  const m=get(id);if(m.status==='unlinked')await m.link(get);await m.evaluate()
 }
 const api=get('noxus-terrain').namespace,T=get('three').namespace;
 const {plan,furnish,roomFloor}=get('nox-rooms').namespace;
 let n=0;
 for(const q of api.zones){
  const pt=q.id===1?api.spawn:api.nearestFloor(...api.worldPoint(q,...Object.values(q.spawns)[0]),10,(x,z)=>api.zoneAt(x,z)===q);
  assert(pt);
  const W=q.width*2,H=q.height*2,seen=new Set(),queue=[];
  const X=j=>q.x0+(j%W)*.5+.25,Z=j=>q.z0+Math.floor(j/W)*.5+.25;
  const seed=Math.floor((pt[1]-q.z0)*2)*W+Math.floor((pt[0]-q.x0)*2);
  queue.push(seed);seen.add(seed);
  const h=new Float32Array(W*H);
  for(let i=0;i<h.length;i++)h[i]=api.stand(X(i),Z(i));
  for(const j of queue){
   for(const i of [j+1,j-1,j-W,j+W]){
    if(seen.has(i)||!Number.isFinite(h[i])||Math.abs(X(i)-X(j))>.51||Math.abs(h[i]-h[j])>=.85||!api.canCross(X(j),Z(j),X(i),Z(i)))continue;
    queue.push(i);seen.add(i)
   }
  }
  console.log(q.title,pt,queue.length);
  for(const [i,item] of q.structures.entries()){
   const [a,b,w,d]=item.rect,front=api.worldPoint(q,a+w/2,b+d+.54);
   const out=api.nearestFloor(...front,4,(x,z)=>api.zoneAt(x,z)===q&&z>=q.z0+b+d);
   assert(out);
   if(!queue.some(j=>Math.hypot(X(j)-out[0],Z(j)-out[1])<1.6))console.log('unreached',item.name,out);
   if(Math.hypot(front[0]-out[0],front[1]-out[1])>.8)console.log('offset',item.name,front,out);
   const p=plan(q,item,i),g=new T.Group();
   furnish(T,g,p);
   for(let z=-2;z<=p.exit;z+=.1)assert.equal(roomFloor(p,0,z),0,p.id);
   g.traverse(o=>{if(o.isInstancedMesh)assert(o.instanceMatrix.array.every(Number.isFinite))});
   n++;
  }
 }
 assert.equal(n,38);console.log(n,'rooms');
})().catch(err=>{console.error(err);process.exit(1)});
