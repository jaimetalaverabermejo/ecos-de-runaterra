import * as valley from './gnar.mjs';
import authored from './region-data.mjs';

const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const ramp=(t,a,b,from,to)=>from+(to-from)*clamp((t-a)/(b-a),0,1);
function cityHeight(x,z) {
  // The authored path climbs to the treehouse across rows 19–21.
  if(x>=31&&x<=46&&z>=9&&z<=22) return ramp(z,19,22,4.4,0);
  return 0;
}
function forestHeight(x,z) {
  return ramp(z,29,32,5,3.8)+ramp(z,37,40,0,-1.7)+ramp(z,51,54,0,-1.4)
    + (z>=22&&z<=30?ramp(x,18,24,1.3,0)*Math.min(1,z-22,30-z):0);
}
const summitHeight=(_,z)=>ramp(z,10,79,31,2);
function makeZone(key,name,x,z,step,height=()=>0) {
  const d=authored[key];
  const zone={...d,key,name,x,z,step};
  for(const k of ['Obstacles','Paths','TallGrass','Ledges_down','Ledges_left','Ledges_right']) zone[k]=new Set(d[k]);
  zone.point=(u,v)=>[x+u*step,z+v*step];
  zone.tile=(px,pz)=>[(px-x)/step,(pz-z)/step];
  zone.bound=[name,x,x+d.width*step,z,z+d.height*step,(px,pz)=>height(...zone.tile(px,pz))];
  return zone;
}
export const city=makeZone('bandle_village','Ciudad de Bandle',-60,-39,1.5,cityHeight);
export const clearing=makeZone('clearing','Claro del Portal',-36.9,82,1.8);
export const forest=makeZone('Dark_forest','Bosque Oscuro',-136,-58.5,2.25,forestHeight);
export const hangar=makeZone('angar_corki','Aeródromo de Corki',-107,-143,1.8);
export const summit=makeZone('portal_mountains','Montañas de los Portales',-24.25,-218,1.9,summitHeight);
export const zones=[clearing,city,forest,hangar,summit];
export const portalOf=(zone,id)=>zone.point(...zone.portals[id]);
export const spawn=clearing.point(19.8,15.2);
export const exitPoint=summit.point(21,11.55);
export const landing=[30,-241];

function gatePoint(zone,id,edge) {
  const p=portalOf(zone,id);
  const a=zone.bound;
  if(edge==='N') p[1]=a[3];
  if(edge==='S') p[1]=a[4];
  if(edge==='W') p[0]=a[1];
  if(edge==='E') p[0]=a[2];
  return p;
}
function connection(name,a,b,width,y0,y1,flag) {
  const horizontal=Math.abs(b[0]-a[0])>Math.abs(b[1]-a[1])*0.7 && (a[0]===60||a[0]===-60);
  const d=horizontal?0:1, side=1-d;
  const t=(x,z)=>(([x,z][d]-a[d])/(b[d]-a[d]));
  const valid=(x,z)=>{
    const u=t(x,z);
    return u>=-1e-8&&u<=1+1e-8&&Math.abs([x,z][side]-(a[side]+u*(b[side]-a[side])))<=width;
  };
  const top=(x,z)=>ramp(t(x,z),0,1,y0,y1);
  const corner=(p,s)=>p.map((v,i)=>v+(i===side?s*width:0));
  return {name,a,b,width,side,valid,top,flag,corners:[corner(a,-1),corner(a,1),corner(b,1),corner(b,-1)]};
}
export const connections=[
  connection('Senda del claro',gatePoint(city,'to_clearing','S'),gatePoint(clearing,'to_bandle_village_down','N'),.87,0,0),
  connection('Sendero alto del bosque',gatePoint(city,'to_dark_forest_up','W'),gatePoint(forest,'to_bandle_village_left_up','E'),1.4,0,forestHeight(30,26),'story:teemo-route-briefing'),
  connection('Sendero bajo del bosque',gatePoint(city,'to_dark_forest_down','W'),gatePoint(forest,'to_bandle_village_left_down','E'),1.4,0,forestHeight(30,44),'story:teemo-route-briefing'),
  connection('Paso del aeródromo',gatePoint(forest,'to_angar_corki_left','N'),gatePoint(hangar,'to_dark_forest_up','S'),.94,5,0),
  connection('Atajo de Corki',gatePoint(city,'to_angar_corki_right','N'),gatePoint(hangar,'to_bandle_village_up_left','S'),.85,0,0,'story:corki-east-passage-open'),
  ...['up','down'].map((side,i)=>connection(i?'Mirador de Gnar':'Sendero de Gnar',gatePoint(city,'to_gnar_valley_'+side,'E'),[valley.x0,valley.entrances[i]],1.37,0,valley.elevation(valley.x0,valley.entrances[i]),'story:teemo-route-briefing')),
  connection('Subida a las montañas',gatePoint(city,'to_portal_mountains','N'),gatePoint(summit,'to_bandle_village_up','S'),.95,0,2,'story:kennen-window-open')
];
export const gnarArea=['Valle de Gnar',valley.x0,valley.x1,valley.z0,valley.z1,valley.elevation];
const koeshin=['Koeshin',16,44,-254,-230,29];
export const areas=[...zones.map(z=>z.bound),gnarArea,koeshin];
export const contains=([,x0,x1,z0,z1],x,z)=>x>=x0&&x<=x1&&z>=z0&&z<=z1;
export const areaAt=(x,z)=>areas.find(a=>contains(a,x,z));
export const ground=(area,x,z)=>typeof area[5]==='function'?area[5](x,z):area[5];
export const zoneAt=(x,z)=>zones.find(zone=>contains(zone.bound,x,z));
export const routeAt=(x,z)=>connections.find(c=>c.valid(x,z));
const houseInfo={
  '02':'Casa del barrio norte','03':'Casa de Poppy','04':'Casa de Lulu',
  '05':'Casa del barrio este','06':'Casa del barrio oeste','07':'Casa de Tristana','08':'Casa del barrio este'
};
export const buildings=Object.entries(houseInfo).map(([id,name])=>{
  const [x,z]=portalOf(city,'to_bandle_house_'+id);
  return {name,id:'bandle_house_'+id,x,z,w:4,d:3.3,h:3.3};
});
buildings.push({name:'Casa del árbol',id:'three-house',x:city.point(40.5,15.9)[0],z:city.point(40.5,15.9)[1],w:8.4,d:5.7,h:6.4,gate:'story:treehouse-open'});
const [hx,hz]=hangar.point(25.1,14.45);
buildings.push({name:'Hangar de Corki',id:'corki-room',x:hx,z:hz,w:6.9,d:5.4,h:4.7,orientation:-1});
const [vx,vz]=forest.point(22.9,16.3);
buildings.push({name:'Casa de Veigar',id:'veigar-room',x:vx,z:vz,w:9.2,d:4.3,h:4.6,gate:'secret:veigar-door-open'});
export const buildingCenter=b=>[b.x,b.z-(b.orientation??1)*(b.d/2+.24)];
const entrance=gatePoint(city,'to_clearing','S');
export const fences=[[-45,49,26,.38],[-18,49,22,.38],[17,49,21,.38],[44,49,25,.38]];
export const arch=[entrance[0],49];
export function tileAt(zone,x,z) {
  const [u,v]=zone.tile(x,z);
  if(u<0||v<0||u>=zone.width||v>=zone.height) return {solid:true};
  const i=Math.floor(v)*zone.width+Math.floor(u);
  return {
    path:zone.Paths.has(i),solid:zone.Obstacles.has(i)&&!zone.Paths.has(i)&&!zone.Ledges_down.has(i)&&!zone.Ledges_right.has(i)&&!zone.Ledges_left.has(i),
    grass:zone.TallGrass.has(i),ledge:zone.Ledges_down.has(i)?'down':zone.Ledges_right.has(i)?'right':zone.Ledges_left.has(i)?'left':null
  };
}
export function canCross(x,z,nx,nz) {
  const zone=zoneAt(nx,nz);
  if(!zone||zone!==zoneAt(x,z)) return true;
  const from=tileAt(zone,x,z).ledge,to=tileAt(zone,nx,nz).ledge;
  if(from===to) return true;
  const dir=to||from;
  if(!dir) return true;
  return dir==='down'?nz>z:dir==='right'?nx>x:nx<x;
}
export function surface(x,z,has) {
  const area=areaAt(x,z);
  const route=routeAt(x,z);
  if(!area) return route&&(!route.flag||has(route.flag))?route.top(x,z):Infinity;
  if(area===gnarArea) return valley.valleySurface(x,z);
  if(area===koeshin) return has('bandle3d:complete')?29:Infinity;
  const zone=zoneAt(x,z);
  if(buildings.some(b=>{
    const [bx,bz]=buildingCenter(b);
    return Math.abs(x-bx)<b.w/2&&Math.abs(z-bz)<b.d/2;
  })) return Infinity;
  if(zone===city&&fences.some(([bx,bz,w,d])=>Math.abs(x-bx)<w/2&&Math.abs(z-bz)<d/2)) return Infinity;
  // Tiled portals can be partly on blocked edge cells. Only their mouths override that border.
  const mouth=connections.some(c=>[c.a,c.b].some(p=>Math.max(Math.abs(x-p[0]),Math.abs(z-p[1]))<c.width+.22));
  if(tileAt(zone,x,z).solid&&!mouth) return Infinity;
  return ground(area,x,z);
}
