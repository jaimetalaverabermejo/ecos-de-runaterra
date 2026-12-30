import fs from 'node:fs';import vm from 'node:vm';import assert from 'node:assert/strict';
const h=fs.readFileSync(process.argv[2],'utf8'),bundle=JSON.parse(h.slice(h.indexOf('const bundled = ')+16,h.indexOf(';\nconst scenes=')));
globalThis.matchMedia=()=>({matches:false});globalThis.document={createElement:()=>({getContext:()=>new Proxy({},{get:(o,k)=>o[k]||(()=>{})})})};
for(const key of ['main','forest','outer']){
 const scene=bundle.scenes[key],modules={...bundle.vendor,...scene.modules},cache=new Map();
 function get(k){if(!cache.has(k)){assert(modules[k],k);cache.set(k,new vm.SourceTextModule(modules[k],{identifier:k}))}return cache.get(k)}
 async function load(k){const m=get(k);if(m.status==='unlinked')await m.link(get);if(m.status==='linked')await m.evaluate();return m.namespace}
 await get(scene.entry).link(get);
 const T=await load('three'),terrain=await load(key+'-terrain'),visual=await load(key+'-visual'),day=await load('ionia-daylight');
 const world=new T.Group(),s=new T.Scene();s.add(world);
 visual.buildIsland(T,world);
 const daylight=day.makeDaylight(T,s,world,{shadowMap:{},domElement:{addEventListener(){}}},terrain);
 let count=0;world.traverse(o=>{if(o.isInstancedMesh){assert(o.instanceMatrix.array.every(Number.isFinite));count+=o.count}if(o.geometry)assert(o.geometry.attributes.position.array.every(Number.isFinite));});
 for(const q of terrain.zones){daylight.step(.016,q.x0,terrain.heightAt(q.x0,q.z0),q.z0,null);}
 console.log(key,terrain.zones.map(q=>q.id),count,world.children.length);
 if(key==='main'){
 assert(!/rice-view|terraceFloor|crossesEdge|view\.scene/.test(modules[scene.entry]));
 for(const seam of terrain.seams.filter(s=>[s.a.zone.id,s.b.zone.id].includes(4))){
  let max=0,blocked=0,prev;
  for(const [x,z] of seam.centerline){let y=terrain.stand(x,z);if(!Number.isFinite(y))blocked++;if(prev)max=Math.max(max,Math.abs(y-prev));prev=y;}
  assert.equal(blocked,0);assert(max<.2);console.log('JO04 crossing',seam.a.zone.id,seam.b.zone.id,max,blocked);
 }
 const q=terrain.zones.find(q=>q.id===4);
 for(const [x,z,w,d,east] of [[35,12,2,3,false],[52,20,3,2,true],[24,33,2,3,false],[52,40,3,2,true],[48,58,3,2,true]]){
   let prev;
   for(let j=-4;j<=34;j++){
    const u=q.x0+x+(east?j/10:w/2),v=q.z0+z+(east?d/2:j/10),y=terrain.stand(u,v);
    assert(Number.isFinite(y));if(prev){assert(terrain.canCross(prev.u,prev.v,u,v));assert(terrain.canCross(u,v,prev.u,prev.v));assert(Math.abs(prev.y-y)<.85)}prev={u,v,y};
   }
 }
 assert.equal(new Set((await load('main-rice-profile')).default.beds).size,8);
 console.log('willow',terrain.classify(q.x0+57,q.z0+58),'beds',new Set((await load('main-rice-profile')).default.beds));
 }
}
