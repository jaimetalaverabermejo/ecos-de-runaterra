import assert from 'node:assert/strict';
import * as valley from './gnar.mjs';
import {surface,spawn} from './map.mjs';

function distance(from,to,{valleyOnly=false,blockEast=false}={}) {
  const quantize=point=>point.map(value=>Math.round(value*2));
  const queue=[[...quantize(from),0]],end=quantize(to).join();
  const seen=new Set([quantize(from).join()]);
  for(const [x,z,n] of queue) {
    if([x,z].join()===end) return n/2;
    for(const [dx,dz] of [[1,0],[-1,0],[0,1],[0,-1]]) {
      const px=(x+dx)/2,pz=(z+dz)/2,key=[x+dx,z+dz].join();
      if(seen.has(key)||(valleyOnly&&px<valley.x0)||(blockEast&&px>valley.toWorld(20,0)[0])) continue;
      const footprint=[[0,0],[.26,0],[-.26,0],[0,.26],[0,-.26]];
      if(Math.abs(surface(px,pz,()=>true)-surface(x/2,z/2,()=>true))>.52) continue;
      if(!footprint.every(([ox,oz])=>Number.isFinite(surface(px+ox,pz+oz,()=>true)))) continue;
      seen.add(key);
      queue.push([x+dx,z+dz,n+1]);
    }
  }
  return Infinity;
}
const north=[valley.x0+.5,valley.entrances[0]], south=[valley.x0+.5,valley.entrances[1]];
const routed=distance(north,valley.caveDoor,{valleyOnly:true});
assert(Number.isFinite(distance(spawn,valley.caveDoor)));
assert(routed<Infinity && routed>Math.hypot(north[0]-valley.caveDoor[0],north[1]-valley.caveDoor[1])*1.65);
assert.equal(distance(north,valley.caveDoor,{valleyOnly:true,blockEast:true}),Infinity);
assert.equal(distance(south,valley.caveDoor,{valleyOnly:true}),Infinity);
assert(Number.isFinite(distance(south,north)));
for(const tile of [[3.45,28.5],[5.55,20.5],[7.5,35.65],[24.25,44.45],[15.5,41.8]]) {
  assert(Number.isFinite(distance(north,valley.toWorld(...tile),{valleyOnly:true})),tile.join());
}
assert(Number.isFinite(distance(south,valley.lookoutReward,{valleyOnly:true})));
console.log('Valle de Gnar: acceso norte, desvío oriental obligatorio y acceso sur conservado.');
