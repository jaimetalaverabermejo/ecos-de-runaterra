import assert from 'node:assert/strict';
import {estuaryLevelAt} from './estuary-levels.mjs';
import {nearestFloor,heightAt,zones,spawn,stand,zoneAt,seams,canCross,mapBounds,worldPoint,classify,surface,waterAt,arena,seaLevel} from './terrain.mjs';

const step=.5;
const {x0,x1,z0,z1}=mapBounds,w=(x1-x0)/step+1,h=(z1-z0)/step+1;
const index=(x,z)=>Math.round((z-z0)/step)*w+Math.round((x-x0)/step);
const coords=i=>[x0+i%w*step,z0+Math.floor(i/w)*step];
const heights=new Float32Array(w*h);
const zoneIds=new Uint8Array(heights.length);
for(let i=0;i<heights.length;i++){
  const p=coords(i);
  heights[i]=stand(...p);
  zoneIds[i]=zoneAt(...p)?.id??0;
}
function explore(start,allowed=()=>true) {
  const best=new Set([start]),queue=[start];
  const sizes=new Uint32Array(9);
  for(const i of queue) {
    sizes[zoneIds[i]]++;
    const [x,z]=coords(i);
    for(const id of [i-1,i+1,i-w,i+w]) {
      if(best.has(id)||!Number.isFinite(heights[id])||Math.abs(heights[i]-heights[id])>.90||!allowed(zoneIds[id]))continue;
      const [a,b]=coords(id);
      if(Math.abs(x-a)+Math.abs(z-b)>.51||!canCross(x,z,a,b))continue;
      best.add(id);queue.push(id);
    }
  }
  return {best,sizes};
}
const {best,sizes}=explore(index(...spawn));
console.log('Casillas alcanzables por zona',Array.from(sizes));
for(const q of zones) assert(sizes[q.id]>60,q.title);
for(const s of seams) {
  for(const [a,b] of [[s.a,s.b],[s.b,s.a]]) {
    let candidate=-1,dist=Infinity;
    for(const i of best) {
      if(zoneIds[i]!==a.zone.id)continue;
      const [x,z]=coords(i),d=Math.hypot(x-a.x,z-a.z);
      if(d<dist){dist=d;candidate=i;}
    }
    assert(candidate>=0&&dist<4,'mouth '+a.zone.id+'→'+b.zone.id);
    // Keep only the two maps being connected and their shared outdoor apron.
    const attempt=explore(candidate,id=>id===0||id===a.zone.id||id===b.zone.id);
    assert(attempt.sizes[b.zone.id]>0,'crossing '+a.zone.id+'→'+b.zone.id);
  }
  console.log('Paso de ida y vuelta:',s.a.zone.id,s.b.zone.id);
}
assert.equal(seams.length,8);

for(const id of [1,2,7]){
  const q=zones.find(z=>z.id===id);
  let ocean=0,cliffs=0;
  let min=Infinity,max=-Infinity;
  for(let z=0;z<q.height;z++)for(let x=0;x<q.width;x++){
    const p=worldPoint(q,x+.5,z+.5),c=classify(...p),y=surface(...p);
    if(c.kind==='water')ocean++;
    if(c.kind==='cliff')cliffs++;
    if(Number.isFinite(y)){min=Math.min(min,y);max=Math.max(max,y);}
  }
  assert(ocean>400,q.title+' coastal water');
  assert(cliffs>80,q.title+' typed rock faces');
  assert(max-min>(id===2?9:2.5),q.title+' terrace height');
}
console.log('Agua de costa, clasificación de acantilado y desniveles verificados.');

const ridge=[13,-91];
assert.equal(classify(...ridge).kind,'ridge');
assert.equal(stand(...ridge),Infinity);
const lhradi=zones.find(q=>q.id===arena.zone);
const pit=worldPoint(lhradi,arena.x,arena.z);
const rim=worldPoint(lhradi,arena.x,arena.z-6);
assert(best.has(index(...pit)),'arena access');
assert(surface(...rim)-surface(...pit)>2.25,'arena depression');

const rice=zones.find(q=>q.id===4);
for(const [x,z] of [[35.5,36],[29.5,48],[31.5,54]]) {
  const a=worldPoint(rice,x,z-.5),b=worldPoint(rice,x,z+.5);
  assert(canCross(...a,...b),'downward ledge');
  assert(!canCross(...b,...a),'reverse ledge blocked');
  assert(surface(...a)>surface(...b),'lower terrace');
}
for(const id of [4,5]) {
  const q=zones.find(z=>z.id===id);
  let inland=0,sea=0;
  for(let z=0;z<q.height;z++)for(let x=0;x<q.width;x++){
    const p=worldPoint(q,x+.5,z+.5),c=classify(...p);
    if(c.kind==='inlandWater'&&waterAt(...p)>seaLevel+2)inland++;
    if(c.kind==='water'&&waterAt(...p)===seaLevel)sea++;
  }
  assert(inland>30,q.title+' elevated pools');
  if(id===5)assert(sea>1000,'Navori open sea');
}
console.log('Cordillera, foso, bordes de bajada y agua elevada verificados.');

const sample=(id,x,z)=>worldPoint(zones[id-1],x,z);
function elevationBetween(id,high,low,minimum) {
  assert(heightAt(...sample(id,...high))-heightAt(...sample(id,...low))>minimum,
    'terrain step JO'+id+' '+high+' → '+low);
}
elevationBetween(1,[30,11],[30,7],1);
elevationBetween(2,[48,49],[53,54],2);
assert(best.has(index(...sample(2,53,54))),'walkable southeast beach');
elevationBetween(3,[18.5,17],[18.5,22.5],2.2);
elevationBetween(5,[8,78],[8,75],2);
elevationBetween(5,[13,65],[13,72],2);
elevationBetween(5,[64.5,81],[62,81],1.6);
for(const [a,b] of [[[20,18],[20,26]],[[13,44],[13,39]],[[54,27],[44,27]]])elevationBetween(6,a,b,1.5);
for(const p of [[36,23.5],[41,42.5]]){
 const q=sample(6,...p);
 assert.equal(classify(...q).kind,'bridge');
 assert(best.has(index(...q)),'estuary bridge access');
}
assert.equal(classify(...sample(6,37,32)).kind,'inlandWater');
elevationBetween(7,[59,10],[59,16],1.5);
elevationBetween(7,[55,23],[55,29],2);
elevationBetween(8,[18,70],[18,77],2.6);
assert(waterAt(...sample(5,63.5,26.5))>seaLevel+10,'upper basin');
assert.equal(waterAt(...sample(5,63.5,27.5)),seaLevel,'flat sea directly below waterfall');
console.log('Escaleras y pasos laterales, playa, dos puentes del estuario y salto de agua comprobados.');

// Explicit pairs capture terrain direction, not just the presence of a collider.
elevationBetween(3,[66,34],[53,35],1.6);
elevationBetween(5,[5.2,77.5],[5.2,72.5],1.9);
elevationBetween(6,[18,48],[18,37],2.35);
elevationBetween(8,[18,69],[29,69],2.3);
for(const [id,x,z] of [[3,56.2,34.4],[5,9.1,73],[6,49.3,25.6],[6,22.3,34.7],[6,11.8,37.1],[8,48.5,75.5]]){
 const q=zones[id-1];
 const point=nearestFloor(...worldPoint(q,x,z),4,(a,b)=>zoneAt(a,b)===q);
 assert(point,'review checkpoint '+id);
 assert(best.has(index(...point))||[[-.5,0],[.5,0],[0,-.5],[0,.5]].some(([dx,dz])=>best.has(index(point[0]+dx,point[1]+dz))), 'reachable review checkpoint '+id);
}
console.log('Casos de las capturas: orientación de niveles y puntos de prueba verificados.');

const estuary=zones[5];
const startEast=sample(6,73.5,24.5);
const onlyEstuary=explore(index(...startEast),id=>id===6);
for(const [x,z,level] of [[73.5,24.5,2],[67,10,3],[36.5,23.5,1],[41.5,42.5,1],[20.5,15,2],[11.5,50,2]]){
  assert.equal(estuaryLevelAt(x,z),level);
  assert(onlyEstuary.best.has(index(...worldPoint(estuary,x,z))), 'connected estuary level '+level+' at '+x+','+z);
}
elevationBetween(6,[67,10],[73.5,24.5],2.7);
elevationBetween(6,[73.5,24.5],[36.5,23.5],1.7);
elevationBetween(7,[67.5,29.8],[69,36],2.25);
assert(Math.abs(heightAt(...sample(7,69,28.5))-heightAt(...sample(7,67.5,29.8)))<.2,'house and doorstep share the raised shelf');
console.log('Tres niveles del Estuario y base de la casa de Weh’le verificados.');
