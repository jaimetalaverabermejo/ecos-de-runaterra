const fs=require('fs'),vm=require('vm'),assert=require('assert');
const pack=JSON.parse(fs.readFileSync(process.argv[2],'utf8').split('<script id="engine22">')[1].split('const bundled = ')[1].split(';\nconst scenes=')[0]);
const mods={...pack.vendor,...pack.scenes.noxus.modules},cache={};
function get(k){return cache[k]??=new vm.SourceTextModule(mods[k],{identifier:k})}
(async()=>{
 for(const id of ['ionia-interiors','noxus-terrain','nox-rooms']){
  const m=get(id);if(m.status==='unlinked')await m.link(get);await m.evaluate()
 }
 const api=get('ionia-interiors').namespace,nox=get('nox-rooms').namespace;
 const pts=[],bad=[];
 function check(p,floor,ends){
  const step=.12,n=Math.ceil(p.width*p.scale/step),m=Math.ceil(p.height*p.scale/step);
  const x=i=>(i%n-n/2)*step,z=i=>(Math.floor(i/n)-m/2)*step;
  const walk=new Set();
  for(let i=0;i<n*m;i++)if(Number.isFinite(floor(p,x(i),z(i))))walk.add(i);
  const dist=(i,[u,v])=>Math.hypot(u-x(i),v-z(i));
  for(const a of ends)assert(a&&Number.isFinite(floor(p,...a)),p.id);
  const start=[...walk].find(i=>dist(i,ends[0])<.15);
  assert(start!==undefined,p.id);
  const queue=[start];walk.delete(start);
  for(const i of queue)for(const j of [i-1,i+1,i-n,i+n])if(walk.delete(j))queue.push(j);
  for(const a of ends)if(!queue.some(i=>dist(i,a)<.35))bad.push([p.id,a]);
  for(const f of p.fixtures.filter(f=>f.type==='altar')){
   const [u,v,w,d]=f.rect;
   if(!queue.some(i=>dist(i,[(u+w/2-p.width/2)*p.scale,(v+d-p.height/2)*p.scale])<1))bad.push([p.id,'altar'])
  }
  pts.push(p.id)
 }
 for(const p of Object.values(api.rooms)){
  check(p,api.roomFloor,[...p.links.map(l=>api.linkPoint(p,l)),...Object.keys(p.spawns).map(n=>api.arrival(p,n))]);
 }
 for(const q of get('noxus-terrain').namespace.zones)q.structures.forEach((s,i)=>{
  const p=nox.plan(q,s,i);check(p,nox.roomFloor,[[0,p.exit],[0,p.exit-1.5],[0,-2]])
 });
 console.log(pts.length,bad);assert(!bad.length)
})().catch(err=>{console.error(err);process.exit(1)});
