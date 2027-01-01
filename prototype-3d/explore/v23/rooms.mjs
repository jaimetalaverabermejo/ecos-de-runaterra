import {hall} from 'nox-halls';
const cell=(p,x,z)=>x<0||x>=p.width||z<0||z>=p.height?' ':p.cells[z*p.width+x];
const world=(p,x,z)=>[(x-p.width/2)*p.scale,(z-p.height/2)*p.scale];
// GEOMETRY
export function plan(q,item,i){
 const name=item.name,id=item.kind==='palace'?'NO03_Mansion_Basilich':q.id===4&&!i?'NO04_Casa_02':'nox-'+q.id+'-'+i;
 const grand=/Palacio|Comandancia|gremio|oficiales/.test(name);
 const forge=/Forja|Taller/.test(name),store=/Almacén|intendencia|Intendencia|Lonja|Tienda|Aduana/.test(name);
 const inn=/Posada|Taberna/.test(name),army=/Barrac/.test(name);
 const width=item.kind==='palace'?24:grand||inn||store||army?18:forge?16:14,height=item.kind==='palace'?19:width>=18?15:12;
 const w=width,h=height,scale=.73,fixtures=[],add=(type,...rect)=>fixtures.push({type,rect});
 const cells=Array.from({length:w*h},(_,i)=>i<w||i>=w*(h-1)||i%w===0||i%w===w-1?'W':'.').join('');
 const links=[{rect:[w/2-1,h-1,2,1],label:'Salir'}];
 if(forge){
  add('oven',2,1,4,3);add('arms',w-6,1,4,1);add('anvil',4,6,2,2);
  add('mesa',w-6,5,4,2);add('crate',w-4,8,2,2);
 }else if(grand){
  for(const a of [2,w-6]){
   add('arms',a,1,4,1);add('libreria',a,4,4,1);add('mesa',a,h-6,4,2);add('silla',a+1,h-4,1,1);
   for(const z of [6,h-3])add('column',a+2,z,1,1);
  }
  add('escritorio',w/2-2,2,4,2);
 }else if(inn){
  add('oven',2,1,3,2);add('vajillero',w-7,1,5,1);add('mesa',w-8,4,6,1);
  for(const [x,z] of [[3,6],[w-6,9]]){
   add('mesa',x,z,3,2);for(const d of [-1,2])add('banco',x,z+d,3,1)
  }
  for(const z of [10,11,12])add('cask',2,z,1,1);
 }else if(army){
  for(const x of [2,w-6]){
   add('arms',x,1,4,1);for(const z of [4,7,10])add('cama',x,z,4,2)
  }
 }else if(store){
  add('estante',2,1,5,1);add('arms',w-7,1,5,1);
  add('mesa',w-8,5,6,2);
  for(const [x,z] of [[2,4],[4,4],[2,8],[w-4,9]])add('crate',x,z,2,2);
  for(const x of [2,3,4,5])add('cask',x,h-3,1,1)
 }else{
  const side=i%2?2:w-6;
  add('cama',side,2,4,2);add('armario-cerrado',side,6,3,1);
  add('oven',w-side-3,1,3,2);add('mesa',w-side-4,5,3,2);add('banco',w-side-4,7,3,1);
  add('cask',side,9,1,1)
 }
 return {id,name,width,height,scale,cells,fixtures,links,grand,forge,exit:(h/2-1.42)*scale}
}
export function furnish(T,group,p){
 hall(T,group,p,{cell,world,height:()=>0,stairwell:()=>false,sacred:new Set(p.grand?[p.id]:[])});
 const oven=p.fixtures.find(f=>f.type==='oven');
 if(oven){
  const [a,b,c,d]=oven.rect,[x,z]=world(p,a+c/2,b+d);
  const lamp=new T.PointLight(0xff7629,p.forge?8:4,5);
  lamp.position.set(x,1,z+.35);group.add(lamp)
 }
}
