import assert from 'node:assert/strict';
import {surface,spawn,buildings,city,forest,hangar,summit,connections,exitPoint,canCross} from './map.mjs';
import content from './data.mjs';
import {caveDoor} from './gnar.mjs';

function traverse(start,has) {
  const scale=3, q=[start.map(v=>Math.round(v*scale))],seen=new Set([q[0].join()]);
  const footprint=[[0,0],[.26,0],[-.26,0],[0,.26],[0,-.26]];
  for(const [x,z] of q) for(const [dx,dz] of [[1,0],[-1,0],[0,1],[0,-1]]) {
    const next=[x+dx,z+dz],key=next.join(),[a,b]=next.map(v=>v/scale);
    if(seen.has(key)||!canCross(x/scale,z/scale,a,b)) continue;
    if(!footprint.every(([ox,oz])=>Number.isFinite(surface(a+ox,b+oz,has)))) continue;
    if(Math.abs(surface(a,b,has)-surface(x/scale,z/scale,has))>.52) continue;
    seen.add(key);q.push(next);
  }
  return (a,b,r=1.1)=>q.some(([x,z])=>Math.hypot(x/scale-a,z/scale-b)<=r);
}
const open=traverse(spawn,()=>true), shut=traverse(spawn,()=>false);
function check(label,point,r,should=true,test=open) {
  assert.equal(test(...point,r),should,label+' '+point.join());
}
for(const {name,x,z} of buildings) check(name,[x,z],2.65);
for(const [zone,id] of [[city,'teemo-bandle-ready'],[city,'bandle-rumble-return-messenger-upper'],[forest,'otter-merchant-lost'],[summit,'kennen-portal-guardian']]) {
  const actor=content.actors[id];check(id,zone.point(actor.x/32,actor.y/32),2.65);
}
for(const c of connections) check(c.name,c.a.map((v,i)=>(v+c.b[i])/2),.9);
check('cave',caveDoor,1.3);
check('portal',exitPoint,1.3);
check('Lulu en partida nueva',buildings.filter(b=>b.id==='bandle_house_04').map(({x,z})=>[x,z])[0],2.65,true,shut);
check('Portal cerrado',exitPoint,1.3,false,shut);
check('Cueva cerrada',caveDoor,1.3,false,shut);
assert.equal(city.width,80);assert.equal(forest.height,60);assert.equal(hangar.width,40);assert.equal(summit.height,80);
console.log('Bandle: entradas de edificios, conexiones, progresión y portal comprobados.');
