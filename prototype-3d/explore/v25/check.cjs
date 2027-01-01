const fs=require('fs'),vm=require('vm'),assert=require('assert');
const pack=JSON.parse(fs.readFileSync(process.argv[2],'utf8').split('<script id="engine22">')[1].split('const bundled = ')[1].split(';\nconst scenes=')[0]);
const mods={...pack.vendor,...pack.scenes.noxus.modules},cache={};
function get(k){return cache[k]??=new vm.SourceTextModule(mods[k],{identifier:k})}
(async()=>{
 for(const id of ['noxus-bastion-interior','noxus-terrain','three']){
  const m=get(id);if(m.status==='unlinked')await m.link(get);await m.evaluate()
 }
 const api=get('noxus-bastion-interior').namespace,land=get('noxus-terrain').namespace;
 const bad=[];
 function check(p,floor,ends,step=.115){
  const n=Math.ceil(p.width*p.scale/step),m=Math.ceil(p.height*p.scale/step);
  const x=i=>(i%n-n/2)*step+(p.x||0),z=i=>(Math.floor(i/n)-m/2)*step+(p.z||0);
  const walk=new Set(),y=new Float32Array(n*m);
  for(let i=0;i<n*m;i++)if(Number.isFinite(y[i]=floor(x(i),z(i))))walk.add(i);
  const dist=(i,[u,v])=>Math.hypot(u-x(i),v-z(i));
  for(const a of ends)assert(a&&Number.isFinite(floor(...a)),p.id+JSON.stringify(a));
  const start=[...walk].find(i=>dist(i,ends[0])<step*1.5);
  assert(start!==undefined,p.id);
  const queue=[start];walk.delete(start);
  for(const i of queue)for(const j of [i-1,i+1,i-n,i+n])if(walk.has(j)&&Math.abs(y[i]-y[j])<.85&&(!p.x||land.canCross(x(i),z(i),x(j),z(j)))){walk.delete(j);queue.push(j)}
  for(const a of ends)if(!queue.some(i=>dist(i,a)<.35))bad.push([p.id,a]);
  console.log(p.id,ends.length,'targets',queue.length,'samples')
 }
 for(const p of Object.values(api.bastionPlans)){
  for(const open of p.id==='S1'?[false,true]:[true]){
   const at=a=>api.approachBastion(p,a,open);
   const coords=[...Object.values(p.spawns),...p.links.filter(l=>!l.hidden||open).map(l=>l.point)];
   if(p.id==='S1')coords.push([36.5,6.5],[53,10.5]);
   if(p.id==='V1')coords.push([19.8,4.65]);
   check({...p,scale:.67},(x,z)=>api.bastionFloor(p,x,z,open),coords.map(at))
  }
 }
 check({x:56,z:50,scale:1,width:112,height:100,id:'Capital'},land.stand,[[56,65],[77.5,54.45],[56,57.5]],.25)
 console.log('unreachable',bad);assert(!bad.length)
})().catch(err=>{console.error(err);process.exit(1)});
