import assert from 'node:assert/strict';
import * as actual from '../rice-detail.mjs';
const {m,inside,free,valid,top,jumpSurface,canopy}=actual;
assert.equal(m.beds.length,7);assert.equal(m.bridges.length,5);
let walkable=0,blocked=0;
for(let z=0.25;z<m.h;z+=.5)for(let x=.25;x<m.w;x+=.5){
 assert(inside(x,z));assert(Number.isFinite(top(x,z)));
 if(free(x,z)){walkable++;assert.equal(jumpSurface(x,z),top(x,z))}else blocked++;
 if(valid(x,z))assert(free(x,z));
}
assert(walkable>0&&blocked>0);assert(!free(-1,0));assert.equal(jumpSurface(-1,0),Infinity);
if(process.argv[2]){
 const baseline=await import(new URL(process.argv[2],`file://${process.cwd()}/`));
 for(let z=-.25;z<m.h+.3;z+=.5)for(let x=-.25;x<m.w+.3;x+=.5){
  for(const name of ['inside','free','valid','top','jumpSurface','canopy'])assert.equal(actual[name](x,z),baseline[name](x,z),`${name} ${x},${z}`)
 }
 assert.deepEqual(m,baseline.m);assert.deepEqual(actual.stairs,baseline.stairs);assert.deepEqual(actual.willow,baseline.willow);
}
console.log(`JO04: ${walkable} muestras libres, ${blocked} bloqueadas; máscara, alturas y salto verificados.`);
