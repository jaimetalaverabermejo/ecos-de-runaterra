import assert from 'node:assert/strict';
import {classify,zones,harbors,stand,zoneAt,seams,canCross,mapBounds,waterAt,heightAt} from './terrain.mjs';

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
  const sizes=new Uint32Array(22);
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
const best=new Set();
for(const {zone,p} of harbors) {
  const {best:land,sizes}=explore(index(...p));
  const expected=zone.id===14?[14,15]:zone.id===16?[16,17,18,19,20]:[21];
  for(const q of zones)assert(expected.includes(q.id)?sizes[q.id]>60:!sizes[q.id], 'island '+zone.id+' zone '+q.id+' reachable cells '+sizes[q.id]);
  for(const i of land)best.add(i);
}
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


assert.equal(zones.reduce((n,q)=>n+q.stairs.length,0),27);
for(const q of zones)for(const stair of q.stairs) {
  const [x,z,w,d]=stair.rect;
  const samples=[[x+w/2,z+d/2],stair.hi,stair.lo];
  assert(samples.some(([a,b])=>best.has(index(q.x0+a,q.z0+b))),
    'Acceso a escalera '+q.id+' '+stair.rect);
}
for(let x=x0;x<=x1;x+=3) {
  assert.equal(classify(x,z0).kind,'water');
  assert.equal(classify(x,z1).kind,'water');
}
for(let z=z0;z<=z1;z+=3) {
  assert.equal(classify(x0,z).kind,'water');
  assert.equal(classify(x1,z).kind,'water');
}
console.log('Mar en todo el perímetro comprobado.');
