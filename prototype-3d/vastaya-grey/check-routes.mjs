import assert from 'node:assert/strict';
import {classify,zones,spawn,stand,zoneAt,seams,canCross,mapBounds,waterAt,heightAt} from './terrain.mjs';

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
  const sizes=new Uint32Array(14);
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
assert.equal(seams.length,5);


assert.equal(zones.reduce((n,q)=>n+q.stairs.length,0),18);
const point=(q,x,z)=>[q.x0+x,q.z0+z];
for(const q of zones)for(const stair of q.stairs) {
  const [x,z,w,d]=stair.rect;
  const samples=[[x+w/2,z+d/2],stair.hi,stair.lo];
  assert(samples.some(p=>best.has(index(...point(q,...p)))),
    'authored stair reachable '+q.id+' '+[x,z]);
}
const oma=zones.find(q=>q.id===11);
for(const [a,b] of [[[36.5,45.5],[36.5,46.5]],[[4.5,6.5],[5.5,6.5]],[[4.5,15.5],[5.5,15.5]]]){
  const from=point(oma,...a),to=point(oma,...b);
  assert(canCross(...from,...to));
  assert(!canCross(...to,...from));
}
assert.deepEqual([...new Set(zones.flatMap(q=>q.levels))].sort(),[0,1,2,3]);
console.log('18 escaleras accesibles y tres saltos de bajada comprobados.');
for(let x=x0;x<=x1;x+=3) {
  assert.equal(classify(x,z0).kind,'water');
  assert.equal(classify(x,z1).kind,'water');
}
for(let z=z0;z<=z1;z+=3) {
  assert.equal(classify(x0,z).kind,'water');
  assert.equal(classify(x1,z).kind,'water');
}
console.log('Mar en todo el perímetro comprobado.');

const palace=zones.find(q=>q.id===12);
assert.equal(classify(...point(palace,45,30)).kind,'house');
assert(best.has(index(...point(palace,45,37.5))),'temple approach');
const refuge=zones.find(q=>q.id===13);
for(const actor of refuge.actors) {
  assert(best.has(index(...point(refuge,actor.x,actor.z))),actor.name+' reachable');
}
assert.equal(classify(...point(refuge,11.5,46)).kind,'inlandWater');
assert.equal(classify(...point(refuge,11.5,60)).kind,'inlandWater');
assert.equal(classify(...point(refuge,17,53)).kind,'bridge');
const lake=waterAt(...point(oma,38,38)),bank=heightAt(...point(oma,38,33));
assert(lake<=bank&&bank-lake<.3,'lake sits just below the main bank');
assert.equal(waterAt(...point(oma,42,42)),lake);
console.log('Acceso al templo y a Xayah y Rakan, puente del refugio y cota del lago comprobados.');

const landing=zones[0];
const dockPoint=point(landing,11.5,56);
assert.equal(classify(...dockPoint).kind,'dock');
assert.equal(heightAt(...dockPoint),heightAt(...point(landing,6,56)));
assert(best.has(index(...point(landing,17,56))),'dock connected to shore');
assert.equal(classify(...point(landing,3.5,56)).kind,'water');
const landingLake=point(landing,58.5,53.5);
const landingBank=heightAt(...point(landing,58.5,55.5));
assert.equal(classify(...landingLake).kind,'inlandWater');
assert(waterAt(...landingLake)<landingBank&&landingBank-waterAt(...landingLake)<.3);
console.log('Muelle plano conectado a tierra y lago del Desembarco a cota de orilla.');
