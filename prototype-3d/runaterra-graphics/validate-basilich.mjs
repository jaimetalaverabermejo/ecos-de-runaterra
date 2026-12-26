import fs from 'node:fs';
import vm from 'node:vm';
import assert from 'node:assert/strict';
const current=process.argv[2]??new URL('../basilich.mjs',import.meta.url);
function nav(path){
 const src=fs.readFileSync(path,'utf8');
 const start=src.indexOf('const DATA='),end=src.indexOf('const colors='),jump=src.slice(src.indexOf('export function jumpSurface')).replace('export ','');
 return vm.runInNewContext(src.slice(start,end)+jump+'\n({free,valid,top,jumpSurface,W,H})');
}
const a=nav(current),b=process.argv[3]?nav(process.argv[3]):a;
let hash=2166136261,walkable=0,blocked=0,links=0;
for(let z=.125;z<a.H;z+=.25)for(let x=.125;x<a.W;x+=.25){
 const row=[Number(a.free(x,z)),Number(a.valid(x,z)),a.top(x,z),a.jumpSurface(x,z)];
 assert.deepEqual(row,[Number(b.free(x,z)),Number(b.valid(x,z)),b.top(x,z),b.jumpSurface(x,z)]);
 hash=row.reduce((h,v)=>Math.imul(h^(Number.isFinite(v)?Math.round(v*10000):2147483647),16777619),hash);
 if(a.valid(x,z))walkable++;else blocked++;
}
for(let z=.5;z<a.H;z++)for(let x=.5;x<a.W;x++)if(a.valid(x,z))for(const [dx,dz] of [[1,0],[0,1]])if(a.valid(x+dx,z+dz)&&a.valid(x+dx*.5,z+dz*.5))links++;
console.log({hash,walkable,blocked,links,samples:walkable+blocked});
