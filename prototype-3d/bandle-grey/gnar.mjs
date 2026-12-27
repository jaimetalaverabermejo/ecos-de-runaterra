import tiles from './gnar-data.mjs';

export const step=2.1, x0=79, z0=-54, x1=x0+tiles.width*step, z1=z0+tiles.height*step;
export const toWorld=(x,z)=>[x0+x*step,z0+z*step];
export const portal=Object.fromEntries(Object.entries(tiles.portals).map(([id,tile])=>[id,toWorld(...tile)]));
export const caveDoor=portal.to_gnar_cave;
export const entrances=[portal.to_bandle_village_right_up,portal.to_bandle_village_right_down].map(([,z])=>z);
const ramp=(t,a,b,from,to)=>from+(to-from)*Math.max(0,Math.min(1,(t-a)/(b-a)));
export const lookout=(x,z)=>x<x0+step*9&&z>=z0+step*41;
export const lookoutReward=toWorld(7.5,42.85);
export function elevation(x,z) {
  const col=(x-x0)/step,row=(z-z0)/step;
  if(lookout(x,z)) return 8;
  if(row<=13) return ramp(row,12,13,6,4);
  if(col<7 && row<30 && ((row<19) || col<3 || row>=25)) return ramp(row,16,25,4,0);
  if(row<=15) return 4;
  if(col>=24&&row<39) return ramp(row,18,34,4,-7);
  if(row>=34&&row<=38&&col>=20) return ramp(col,20,24,-10,-7);
  if(row>=29) return ramp(row,30,31,-8,-10);
  return ramp(row,23,24,-6,-8);
}
const isDeck=(col,row)=>
  (col>=6&&col<23&&row>=13&&row<15)||
  (col>=1&&col<3&&row>=16&&row<25)||
  (col>=26&&col<28&&row>=18&&row<34);
export function cell(x,z) {
  const col=Math.floor((x-x0)/step), row=Math.floor((z-z0)/step);
  if(col<0||row<0||col>=tiles.width||row>=tiles.height) return -1;
  return row*tiles.width+col;
}
export function tileAt(i) {
  return {path:!!tiles.Paths[i], solid:!!tiles.Obstacles[i]&&!tiles.Paths[i], grass:!!tiles.TallGrass[i]};
}
export function valleySurface(x,z) {
  const i=cell(x,z);
  return i<0||tileAt(i).solid?Infinity:elevation(x,z);
}
export function drawValley(T,world,material,box) {
  const positions={path:[],floor:[],grass:[],deck:[]};
  for(let i=0;i<tiles.width*tiles.height;i++) {
    const {path,solid,grass}=tileAt(i);
    const col=i%tiles.width,row=Math.floor(i/tiles.width);
    const [x,z]=toWorld(col,row);
    if(solid) {
      const neighbors=[];
      for(let dz=-2;dz<=2;dz++) for(let dx=-2;dx<=2;dx++) {
        const px=x+(dx+.5)*step,pz=z+(dz+.5)*step,index=cell(px,pz);
        if(index!==-1&&!tileAt(index).solid) neighbors.push(elevation(px,pz));
      }
      const top=(neighbors.length ? Math.max(...neighbors) : elevation(x+step/2,z+step/2))+.85;
      box(world,x+step/2,(top-13)/2,z+step/2,step,top+13,step,0x77716b);
      continue;
    }
    const deck=path&&isDeck(col,row);
    const corners=[[x,z],[x,z+step],[x+step,z+step],[x+step,z]];
    for(const j of [0,1,2,0,2,3]) {
      const [px,pz]=corners[j];
      positions[deck?'deck':grass?'grass':path?'path':'floor'].push(px,elevation(px,pz),pz);
    }
    if(deck) {
      const railY=elevation(x+step/2,z+step/2)+.32;
      const isHorizontal=row===13||row===14;
      if(isHorizontal) {
        const edge=row===13?z+.08:z+step-.08;
        box(world,x+step/2,railY,edge,step,.35,.085,0x5b4b3b);
      } else {
        const edge=col===1||col===26?x+.08:x+step-.08;
        box(world,edge,railY,z+step/2,.085,.35,step,0x5b4b3b);
      }
    }
  }
  for(const [name,position] of Object.entries(positions)) {
    const geometry=new T.BufferGeometry();
    geometry.setAttribute('position',new T.Float32BufferAttribute(position,3));
    geometry.computeVertexNormals();
    world.add(new T.Mesh(geometry,material(name==='deck'?0x987959:name==='grass'?0x6a8c68:name==='path'?0xb8aa98:0x898580)));
  }
}
