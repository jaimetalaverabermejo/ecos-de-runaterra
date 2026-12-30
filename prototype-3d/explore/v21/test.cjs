const vm=require('node:vm'),fs=require('node:fs'),assert=require('node:assert/strict');
const html=fs.readFileSync(process.argv[2],'utf8'),bundle=JSON.parse(html.split('const bundled = ')[1].split(';\nconst scenes=')[0]);
async function check(k){
 const cache={},modules={...bundle.vendor,...bundle.scenes[k].modules};
 function get(name){
   assert(modules[name],name);
   return cache[name]??=new vm.SourceTextModule(modules[name],{identifier:name});
 }
 const game=get(k+'-game');await game.link(get);
 const terrain=get(k+'-terrain');await terrain.evaluate();
 const t=terrain.namespace;let bridge=0,stairs=0;
 for(const q of t.zones){
   const spawn=Object.values(q.spawns).some(p=>t.nearestFloor(...t.worldPoint(q,...p),15,(x,z)=>t.zoneAt(x,z)===q));assert(spawn,q.key);
   for(const stair of q.stairs) {
     const [a,b,w,d]=stair.rect;
     for(let i=0;i<32;i++)assert(Number.isFinite(t.heightAt(...t.worldPoint(q,a+w*i/32,b+d*i/32))));
     stairs++;
   }
   for(let j=0;j<q.height;j++)for(let i=0;i<q.width;i++){
     const x=q.x0+i+.5,z=q.z0+j+.5;
     if(t.classify(x,z).kind==='bridge'){assert(Number.isFinite(t.stand(x,z)),q.key);bridge++}
   }
 }
 for(const p of t.layout.sites)for(let z=p.start;z>p.front-.1;z-=.05)assert(Number.isFinite(t.stand(p.x,z)),p.key);
 const interiors=get('ionia-interiors');await interiors.evaluate();
 let rooms=0;
 for(const p of Object.values(interiors.namespace.rooms))if(t.zones.some(q=>p.id.startsWith(q.key.slice(0,5)))){
    interiors.namespace.renderRoom(p,{},(_,x,y,z,w,h,d)=>{assert([x,y,z,w,h,d].every(Number.isFinite));assert(w>0&&h>0&&d>0)});
    rooms++;
 }
 console.log(k,{zones:t.zones.length,stairs,bridge,rooms,services:t.layout.sites.length});
}
(async()=>{for(const k of ['forest','outer'])await check(k)})()
