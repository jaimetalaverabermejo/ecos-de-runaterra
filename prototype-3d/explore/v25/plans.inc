function manor(id){
 const up=id==='V1',width=34,height=24;
 const cells=Array.from({length:height},(_,z)=>Array.from({length:width},(_,x)=>{
  if(!x||!z||x===width-1||z===height-1)return 'W';
  if((x===10||x===23)&&(z<9||z>12&&z<17||z>19))return 'W';
  if(z===14&&(x<4||x>=7&&x<=9||x>23&&x<=26||x>=30))return 'W';
  return '.'
 }).join(''));
 const entries=up?[
  ['dosel',5.5,4.2,5,5],['tocador',2.45,9,1.3,4],['armario',7.9,12.4,2.4,1],
  ['bañera',5.5,18.3,5,2.6],['biombo',2.6,20.8,2.4,.55],
  ['escritorio',17,6.6,6,2.2],['butaca',17,4.5,1.5,1.4],['retrato',17,1.6,5,1],
  ['estantería',28.5,1.75,8,1.35],['retorta',28.5,7,5.6,2.1],['estantería',32,9,1,7],
  ['retorta',28.5,18.9,4,2],['butaca',26,21,1.5,1.4],
  ['diván',15,20,5,1.6],['mesa',15,17.8,3,1.4]
 ]:[
  ['librería móvil',5.5,1.76,3,1.45],['estantería',2.55,1.76,2.7,1.45],['estantería',8.4,1.76,2.8,1.45],
  ['estantería',1.72,7.1,1.3,8.5],['mesa',5.7,8.8,3.8,1.6],['butaca',5.7,10.7,1.5,1.4],
  ['piano',4.4,18,4,2.8],['banco',4.4,20.2,2,1],
  ['chimenea',17,1.9,5,1.7],['diván',13.5,6.2,1.55,4.6],['diván',20.5,6.2,1.55,4.6],
  ['mesa',17,6,2.8,1.5],['banquete',28.5,7.35,3.2,8.4],['aparador',28.5,1.76,7,1.2],
  ['fuente',28.5,18.9,3.5,3.5]
 ];
 if(!up)for(const x of [25.55,31.45])for(const z of [4.6,7.4,10.2])entries.push(['butaca',x,z,1.25,1.35]);
 for(const x of [12.4,21.6])for(const z of [2.4,13.4,21.4])entries.push(['columna',x,z,1,1]);
 return {id,width,height,name:up?'Aposentos y gabinete':'Salón de recepción',cells,walls:[],fixtures:entries.map(([type,...a])=>({type,rect:centered(...a)})),
  spawns:{entry:[17,20.8],landing:[17,14],shelf:[5.5,4.5]},
  links:[{point:[17,10.6],stair:up?-1:1,go:up?'V0':'V1',spawn:'landing',label:up?'Bajar al salón':'Subir a los aposentos'},
  ...(up?[]:[{label:'Salir a la capital',point:[17,22]}])]}
}
const tunnel={id:'R',name:'Galería de la Rosa',width:13,height:36,walls:[],fixtures:[],
 cells:Array.from({length:36},(_,z)=>z===0||z===35?'  WWWWWWWWW  ':z>13&&z<22?' W.........W ':'  W.......W  '),
 spawns:{crypt:[6.5,31.5],shelf:[6.5,4.5]},
 links:[{label:'Cruzar a las criptas',go:'S2',spawn:'gate',point:[6.5,33.6]},{label:'Abrir la biblioteca',go:'V0',spawn:'shelf',point:[6.5,2.4]}]};
for(const x of [3.6,9.4])for(const z of [5,11,17,23,29])tunnel.fixtures.push({type:'columna',rect:centered(x,z,1,1)});
Object.assign(bastionPlans,{V0:manor('V0'),V1:manor('V1'),R:tunnel});
const {P0,P1,S2}=bastionPlans;
P0.spawns.hatch=[35,27.3];
S2.spawns.hatch=[16,62.5];S2.spawns.gate=[106,42.4];
P0.links.push({point:[35,24],go:'S2',spawn:'hatch',label:'Bajar por la trampilla',unlock:'hatch'});
S2.links.push({point:[14,62.5],go:'P0',spawn:'hatch',label:'Subir por la trampilla',unlock:'hatch'},
 {point:[106,40.86],go:'R',spawn:'crypt',label:'Entrar en la galería',unlock:'rose'});
bastionPlans.V0.links.push({point:[5.5,3.32],go:'R',spawn:'shelf',label:'Entrar en la galería',unlock:'rose'});
for(const p of [P0,P1]){
 for(const x of [30.5,39.5])for(const z of [8.6,12.4])p.fixtures.push({type:'columna',rect:centered(x,z,.95,.95)});
 if(p===P1)p.fixtures.push({type:'mesa de estrategia',rect:centered(35,24,5.2,2.8)});
}
for(const x of [99,104,110,115])for(const z of [13,18,23])S2.fixtures.push({type:'sarcófago',rect:centered(x,z,2.1,3.6)});
for(const x of [24,29,34])S2.fixtures.push({type:'sarcófago',rect:centered(x,25.8,2,2.8)});
for(const [x,z] of [[74,9],[84,14],[87,9]])S2.fixtures.push({type:'retorta',rect:centered(x,z,3.4,1.6)});
export const estate=[73,49,9,4.7];
delete P1.spawns.from_capital;delete P1.spawns.west;
