import data from './data.mjs';
import rice from './rice-profile.mjs';
import {estuaryHeightAt} from './estuary-levels.mjs';

export const TILE=Object.freeze({rock:1,water:2,path:4,grass:8,fence:16,down:32,left:64,right:128});
export const zones=data.map(d=>({...d,x0:d.position[0]-d.width/2,z0:-d.position[1]-d.height/2}));
export const byKey=new Map(zones.map(z=>[z.key,z]));
export const mapBounds={x0:-106,x1:124,z0:-285,z1:115};
export const worldPoint=(zone,x,z)=>[x+zone.x0,z+zone.z0];
export const zoneAt=(x,z)=>zones.find(a=>x>=a.x0&&x<a.x0+a.width&&z>=a.z0&&z<a.z0+a.height);
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const lerp=(a,b,t)=>a+(b-a)*t;
const center=([x,z,w,d])=>[x+w/2,z+d/2];
export const bitAt=(zone,x,z)=>zone?.cells[Math.floor(z-zone.z0)*zone.width+Math.floor(x-zone.x0)]??0;
const hypot=Math.hypot;

function mouth(zone,portal) {
  const local=center(portal.rect);
  const [x,z]=worldPoint(zone,...local);
  const [u,v]=local;
  const edge=[u,zone.width-u,v,zone.height-v].map(Math.abs);
  const side=edge.indexOf(Math.min(...edge));
  const direction=[[-1,0],[1,0],[0,-1],[0,1]][side];
  const width=direction[0]?portal.rect[3]:portal.rect[2];
  return {zone,x,z,direction,width,spawn:portal.targetSpawn,portal};
}
const mouths=zones.flatMap(zone=>zone.portals.filter(p=>byKey.has(p.targetMap)).map(p=>mouth(zone,p)));
export const seams=mouths.filter(m=>m.zone.id<byKey.get(m.portal.targetMap).id).map(a=>{
  const b=mouths.find(m=>m.zone.key===a.portal.targetMap&&m.portal.targetMap===a.zone.key);
  if(!b) throw new Error('Unpaired Tiled crossing '+a.zone.key);
  const reach=clamp(hypot(a.x-b.x,a.z-b.z)*.35,4,13);
  // Both ends leave the original tile in its authored direction.
  const [ax,az]=a.direction,[bx,bz]=b.direction;
  const p1=[a.x+ax*reach,a.z+az*reach],p2=[b.x+bx*reach,b.z+bz*reach];
  const centerline=Array.from({length:65},(_,i)=>{
    const t=i/64,u=1-t;
    return [
      u*u*u*a.x+3*u*u*t*p1[0]+3*u*t*t*p2[0]+t*t*t*b.x,
      u*u*u*a.z+3*u*u*t*p1[1]+3*u*t*t*p2[1]+t*t*t*b.z,t
    ];
  });
  const minX=Math.min(...centerline.map(p=>p[0]))-21,maxX=Math.max(...centerline.map(p=>p[0]))+21;
  const minZ=Math.min(...centerline.map(p=>p[1]))-21,maxZ=Math.max(...centerline.map(p=>p[1]))+21;
  return {a,b,centerline,minX,maxX,minZ,maxZ};
});
function seamAt(x,z) {
  let nearest=null,best=21*21;
  for(const s of seams) {
    if(x<s.minX||x>s.maxX||z<s.minZ||z>s.maxZ) continue;
    for(const [a,b,t] of s.centerline) {
      const d=(x-a)**2+(z-b)**2;
      if(d<best) {best=d;nearest={s,t,d:Math.sqrt(d)};}
    }
  }
  return nearest;
}

const levelStep={2:2.65,3:3.7,5:3.45,7:3.15,8:4.25};
const smooth=t=>{t=clamp(t,0,1);return t*t*(3-2*t);};
const riceDrops=[[36.5,33,50],[48.5,23,42],[54.5,28,42]];
export const arena={zone:3,x:18.5,z:22.5,radius:5.5,depth:2.8};
export const seaLevel=.6;
function massif(x,z) {
  const center=13+3.8*Math.sin(z*.041)+1.4*Math.cos(z*.105);
  const end=smooth((z+199)/23)*smooth((-20-z)/23);
  return end*Math.max(0,1-Math.abs(x-center)/14)**1.11;
}
function riceHeight(x,z) {
  const u=clamp(x/rice.step,0,rice.w-1),v=clamp(z/rice.step,0,rice.h-1);
  const i=Math.floor(u),j=Math.floor(v),a=Math.min(i+1,rice.w-1),b=Math.min(j+1,rice.h-1);
  const first=lerp(rice.floors[j*rice.w+i],rice.floors[j*rice.w+a],u-i);
  const last=lerp(rice.floors[b*rice.w+i],rice.floors[b*rice.w+a],u-i);
  let y=lerp(first,last,v-j)*1.15;
  for(const [at,min,max] of riceDrops) {
    const narrow=smooth((x-min)/.85)*smooth((max-x)/.85);
    const spread=lerp(3.1,.24,narrow);
    y+=1.02*(1-smooth((z-at+spread)/(2*spread)));
  }
  return y;
}
const ramp=(x,a,b)=>smooth((x-a)/(b-a));
const band=(x,a,b,c,d)=>ramp(x,a,b)*(1-ramp(x,c,d));
function localRelief(id,x,z) {
  switch(id) {
    // The short northern stair leads down into the grass.
    case 1:return -1.6*band(x,24,27,34,37)*band(z,0,3,7.7,10.6);
    // Keep the rock shelf over the small southeastern beach.
    case 2:return 2.45*band(x,35,41,57,62)*band(z,38,44,49.5,53.35);
    // The southeastern diagonal cliff separates the east houses from the lower market.
    case 3:{
      const boundary=48.2+1.39*(z-28);
      const eastQuarter=2.65*ramp(x-boundary,-1.7,1.35)*band(z,24,28,38,42.5);
      return 2.65*band(x,7,11,26,34)*band(z,7,11,26.8,31.7)
        +2.6*band(x,44.5,49,65,70)*band(z,8.5,11,21,26)+eastQuarter;
    }
    // JO05 house 02 belongs entirely to the west platform, including its doorstep.
    case 5:return 2.45*band(x,5,9,16.5,23)*band(z,54,60,67,71.25)
      +2.65*band(x,-1,1.55,11.3,15.2)*ramp(z,74.9,77)
      +2.75*ramp(x,61,65.6)*band(z,70.3,74,87.6,90);
    case 7:return 2.8*band(x,28,33,65,74)*band(z,12,16,24,29.3)
      +2.6*band(x,51,55,72,78)*(1-ramp(z,11,16));
    // The eastern hollow is below the lower mountain trail. Its western
    // approach and the stairs to the port retain the upper shelf.
    case 8:return 3.25*band(x,8,12,23,29)*band(z,59,64,72.4,77.3)
      -2.05*band(x,20.5,24,31.8,36.5)*band(z,63,66.5,71,74.4)
      -2.35*ramp(x,30,39)*ramp(z,74.2-(x-34)*.17,77.3-(x-34)*.17);
    default:return 0;
  }
}
function estuaryChannel(x,z) {
  const ticks=[[0,37],[16,34],[28,37],[39,40],[49,47],[60,47]];
  const i=ticks.findIndex(([,center],i)=>i<ticks.length-1&&z<ticks[i+1][0]);
  const j=Math.max(0,i===-1?ticks.length-2:i), [[za,a],[zb,b]]=ticks.slice(j,j+2);
  return Math.abs(x-lerp(a,b,clamp((z-za)/(zb-za),0,1)))<3.3+Math.sin(z*.094)*.85;
}
export function waterfallAt(x,z) {
  const q=zoneAt(x,z);
  if(q?.id!==5)return false;
  const u=Math.floor(x-q.x0),v=Math.floor(z-q.z0);
  return u>=63&&u<=66&&v>=24&&v<=26;
}
function arenaFloor(x,z) {
  // Two ramps meet the rim on the north and south. The sides stay cut into the plaza.
  const d=hypot(x-arena.x,z-arena.z);
  const ramp=Math.abs(x-arena.x)<1.9;
  return arena.depth*(1-smooth((d-(ramp?2.45:arena.radius-.46))/(ramp?3.5:.52)));
}
const plain=(x,z)=>1.15+.16*Math.sin(x*.117+z*.035)+.12*Math.cos(z*.106);

function koeshinHeight(x,z) {
  // The original has no ElevationGuide. Trace the coast and the two
  // escarpments visible in Bloque Marfil, leaving the western inlet low.
  const westInlet=clamp((x-17)/8,0,1);
  const escarpment=22+2*Math.sin((x-24)*.16);
  const mid=clamp((32-z)/7,0,1);
  const upper=clamp((escarpment-z)/4,0,1);
  return westInlet*(mid*2.7+upper*3.1)+clamp((10-z)/8,0,1)*.65;
}
const heightMasks=new Map();
for(const q of zones) {
  const size=q.width*q.height,levels=new Float32Array(size).fill(-1);
  for(const [x,z,w,d,level] of q.elevations) {
    for(let j=Math.max(0,Math.floor(z));j<Math.min(q.height,Math.ceil(z+d));j++)
      for(let i=Math.max(0,Math.floor(x));i<Math.min(q.width,Math.ceil(x+w));i++) levels[j*q.width+i]=level;
  }
  const anchors=[];
  for(let i=0;i<size;i++) if(levels[i]>=0) anchors.push([i%q.width,Math.floor(i/q.width),levels[i]]);
  const heights=new Float32Array(size);
  const ground=i=>{
    const f=q.cells[i];
    return !!(f&TILE.path)||!(f&(TILE.water|TILE.rock|TILE.fence));
  };
  for(let z=0;z<q.height;z++)for(let x=0;x<q.width;x++) {
    const i=z*q.width+x;
    if(q.id===1){heights[i]=koeshinHeight(x+.5,z+.5);continue;}
    if(levels[i]>=0){heights[i]=levels[i]*(levelStep[q.id]??2.65);continue;}
    let best=Infinity,level=0;
    for(const [a,b,h] of anchors){
      const d=(a-x)**2+(b-z)**2;
      if(d<best){best=d;level=h;}
    }
    heights[i]=level*(levelStep[q.id]??2.65);
  }
  // Grade only walkable connections. Cliff cells do not propagate a slope
  // across a rock face, so the adjoining plateaus keep their elevation.
  for(let pass=0;pass<15;pass++) {
    for(let j=0;j<size;j++) {
      const i=pass%2?size-1-j:j;
      if(!ground(i))continue;
      for(const k of [i%q.width?i-1:-1,i%q.width<q.width-1?i+1:-1,i-q.width,i+q.width]){
        if(k<0||k>=size||!ground(k))continue;
        if(heights[i]>heights[k]+(q.id===2?.72:1.04))heights[i]=heights[k]+(q.id===2?.72:1.04);
      }
    }
  }
  // Seat every rock-face cell under the upper neighbouring ground.
  for(let i=0;i<size;i++) {
    if(q.kinds[i]!==1||ground(i))continue;
    const x=i%q.width,z=Math.floor(i/q.width);
    for(let a=-2;a<=2;a++)for(let b=-2;b<=2;b++){
      if(x+a<0||x+a>=q.width||z+b<0||z+b>=q.height)continue;
      const k=(z+b)*q.width+x+a;
      if(ground(k)&&!(q.cells[k]&TILE.water))
        heights[i]=Math.max(heights[i],heights[k]-.45*Math.abs(a+b));
    }
  }
  heightMasks.set(q,heights);
}
function zoneHeight(q,x,z) {
  if(q.id===6) {
    const u=clamp(x-q.x0,.001,q.width-.001),v=clamp(z-q.z0,.001,q.height-.001);
    const i=Math.floor(v)*q.width+Math.floor(u),f=q.cells[i];
    return estuaryHeightAt(u,v,!!(f&TILE.path)||!(f&TILE.rock));
  }
  const h=heightMasks.get(q),u=clamp(x-q.x0-.5,0,q.width-1),v=clamp(z-q.z0-.5,0,q.height-1);
  const i=Math.floor(u),j=Math.floor(v),i1=Math.min(i+1,q.width-1),j1=Math.min(j+1,q.height-1);
  const own=Math.floor(v+.5)*q.width+Math.floor(u+.5);
  // A walkway beside a cliff uses its own floor when its neighbour is solid.
  const safe=k=>((q.cells[own]&TILE.path)||!(q.cells[own]&TILE.rock))&&
    (q.cells[k]&(TILE.rock|TILE.water))&&!(q.cells[k]&TILE.path)?h[own]:h[k];
  const a=lerp(safe(j*q.width+i),safe(j*q.width+i1),u-i);
  const b=lerp(safe(j1*q.width+i),safe(j1*q.width+i1),u-i);
  const physical=plain(x,z)+lerp(a,b,v-j)+localRelief(q.id,x-q.x0,z-q.z0);
  if(q.id===4)return plain(x,z)+riceHeight(x-q.x0,z-q.z0);
  if(q.id===3)return physical-arenaFloor(x-q.x0,z-q.z0);
  if(q.id===7) {
    // House 03 and its front landing belong to the port's second shelf.
    const u=x-q.x0,v=z-q.z0;
    const platform=band(u,62.2,66.1,71.9,75.2)*band(v,23.5,26.8,30.5,35);
    return lerp(physical,7.05,platform);
  }
  if(q.id===5) {
    const u=x-q.x0,v=z-q.z0;
    const pad=band(u,1.9,3.35,7.15,8.35)*band(v,74.9,75.88,79.8,81.7);
    return lerp(physical,1.15+levelStep[5]+2.9,pad);
  }
  return physical;
}
const seamProfiles=seams.map(s=>{
  const {a,b}=s,x=b.x-a.x,z=b.z-a.z,d=hypot(x,z);
  const ha=zoneHeight(a.zone,a.x,a.z),hb=zoneHeight(b.zone,b.x,b.z);
  const grade=clamp((hb-ha)/d,-.48,.48);
  return {...s, a,b,x:x/d,z:z/d,d,mid:(ha+hb)/2,grade};
});
function seamHeight(s,x,z) {
  const profile=seamProfiles[seams.indexOf(s)];
  const p=(x-profile.a.x)*profile.x+(z-profile.a.z)*profile.z;
  return profile.mid+(clamp(p,0,profile.d)-profile.d/2)*profile.grade;
}
export function heightAt(x,z) {
  const q=zoneAt(x,z);
  if(q) {
    const y=zoneHeight(q,x,z);
    for(const s of seams){
      const m=s.a.zone===q?s.a:s.b.zone===q?s.b:null;
      if(!m)continue;
      const d=hypot(x-m.x,z-m.z);
      if(d<9) {
        const influence=1-smooth((d-2)/7);
        // Keep the harbour approach low without letting it pull the house pad down.
        const lateral=q.id===5&&m.direction[0]<0?1-ramp(Math.abs(z-m.z),1.6,3.2):1;
        return lerp(y,seamHeight(s,x,z),influence*lateral);
      }
    }
    return y;
  }
  const near=seamAt(x,z);
  if(near&&near.d<16) {
    const deck=seamHeight(near.s,x,z);
    return lerp(deck,plain(x,z)+massif(x,z)*24,clamp((near.d-8)/8,0,1));
  }
  return plain(x,z)+massif(x,z)*24;
}
const insideRect=(x,z,[a,b,w,d])=>x>a&&x<a+w&&z>b&&z<b+d;
function nearMouth(q,x,z) {
  return mouths.some(p=>p.zone===q && Math.abs(x-p.x)<Math.max(1.05,p.portal.rect[2]/2+.62)
                    &&Math.abs(z-p.z)<Math.max(1.05,p.portal.rect[3]/2+.62));
}
function coastalShape(x,z,seam) {
  let shape=-1000;
  for(const q of zones) {
    const dx=Math.abs(x-q.position[0])-(q.width/2-8),dz=Math.abs(z+q.position[1])-(q.height/2-8);
    shape=Math.max(shape,17-hypot(Math.max(0,dx),Math.max(0,dz))-Math.min(0,Math.max(dx,dz)));
  }
  if(seam) shape=Math.max(shape,17-seam.d);
  shape+=2.4*Math.sin(x*.077+z*.038)+1.4*Math.cos(z*.117-x*.047);
  // Open the existing Navori water to the north sea and carry the south shore across JO01–JO02.
  if(!zoneAt(x,z)&&z<-211+4*Math.sin(x*.05)) shape=Math.min(shape,z+211-4*Math.sin(x*.05));
  const southernShore=x<62?98-((x-47)/42)**2*4:98-(x-62)*.93;
  if(!zoneAt(x,z)) shape=Math.min(shape,southernShore-z);
  return shape;
}
export function classify(x,z) {
  const q=zoneAt(x,z);
  if(q) {
    const f=bitAt(q,x,z),i=Math.floor(z-q.z0)*q.width+Math.floor(x-q.x0), path=!!(f&TILE.path), water=!!(f&TILE.water), mouth=nearMouth(q,x,z);
    const ax=x-q.x0,az=z-q.z0;
    if(q.id===6&&estuaryChannel(ax,az)) {
      if(path&&((az>=22&&az<25.5)||(az>=41&&az<44.2)))return {kind:'bridge',walk:true};
      return {kind:'inlandWater',walk:false};
    }
    if(q.id===4&&rice.beds[i]&&!path&&!mouth) return {kind:'inlandWater',walk:false};
    if(water&&!path&&!mouth) return {kind:waterAt(x,z)>seaLevel+.2?'inlandWater':'water',walk:false};
    const volume=q.collisions.find(o=>insideRect(ax,az,o.rect));
    if(volume&&!mouth) return {kind:volume.buildingId?'house':'rock',walk:false};
    if(q.rails.some(r=>insideRect(ax,az,r))&&!mouth) return {kind:'rail',walk:false};
    const ledge=!!(f&(TILE.down|TILE.left|TILE.right));
    if((f&TILE.fence)&&!mouth) return {kind:'rail',walk:false};
    if((f&TILE.rock)&&!path&&!mouth&&!ledge) {
      return {kind:q.kinds[i]===1?'cliff':q.kinds[i]===2?'trees':q.kinds[i]===3?'house':'rock',walk:false};
    }
    const beach=q.id===2&&ax>=49&&ax<58.5&&az>=52.1&&az<56.2;
    return {kind:water?'bridge':beach?'coast':path?'path':f&TILE.grass?'grass':ledge?'ledge':'land',walk:true};
  }
  const seam=seamAt(x,z);
  const shore=zones.filter(q=>[1,2,5,7].includes(q.id)).some(q=>{
    const u=clamp(x,q.x0+.5,q.x0+q.width-.5),v=clamp(z,q.z0+.5,q.z0+q.height-.5);
    return hypot(u-x,v-z)<18 && (bitAt(q,u,v)&TILE.water);
  });
  const shape=massif(x,z)>.06?3:shore&&(!seam||seam.d>6)?-1:coastalShape(x,z,seam);
  if(shape<0) return {kind:'water',walk:false};
  if(seam) {
    const opening=Math.sin(Math.PI*seam.t)**.7;
    // Broad playable clearings separate the two trail mouths. Coast vegetation
    // and banks keep the adjoining slopes legible without fencing a corridor.
    const apron=1.7+opening*(seam.s.a.zone.id===5||seam.s.b.zone.id===5?9:10);
    if(seam.d<apron) return {kind:seam.d<1.38?'path':opening>.34?'meadow':'land',walk:true};
  }
  if(massif(x,z)>.06)return {kind:'ridge',walk:false};
  return {kind:shape<3.6?'coast':(z>33||x>93?'trees':'rock'),walk:false};
}
export function waterAt(x,z) {
  const q=zoneAt(x,z);
  if(!q)return seaLevel;
  const u=Math.floor(x-q.x0),v=Math.floor(z-q.z0),i=v*q.width+u;
  if(q.id===4) {
    const bed=rice.beds[i];
    if(bed) {
      // Each paddy holds a level sheet at the height of its own bank.
      const level=rice.beds.findIndex(n=>n===bed);
      return zoneHeight(q,q.x0+level%q.width+.5,q.z0+Math.floor(level/q.width)+.5)-.24;
    }
    return zoneHeight(q,x,z)-.55;
  }
  if(q.id===6)return seaLevel+.28;
  if(q.id===5) {
    if(waterfallAt(x,z))return 1+5*levelStep[5]-.22;
    if(v>=68&&u>=39&&u<=58)return 1+levelStep[5]-.23;
  }
  return seaLevel;
}
export function downhillLedge(x,z,nx,nz) {
  const q=zoneAt(x,z);
  if(q?.id!==4||zoneAt(nx,nz)!==q||nz<=z)return false;
  return !!((bitAt(q,x,z)|bitAt(q,nx,nz))&TILE.down);
}
export function surface(x,z) {
  return classify(x,z).walk?heightAt(x,z):Infinity;
}
export function canCross(x,z,nx,nz) {
  const from=zoneAt(x,z),to=zoneAt(nx,nz);
  if(from!==to) {
    const side=from??to;
    return !!side && mouths.some(p=>p.zone===side &&
      Math.hypot((from?x:nx)-p.x,(from?z:nz)-p.z)<Math.max(2.2,p.width*.58+1.25));
  }
  if(!to) return true;
  const ledges=TILE.down|TILE.left|TILE.right;
  const prev=bitAt(to,x,z)&ledges,next=bitAt(to,nx,nz)&ledges;
  if(prev===next) return true;
  const dir=prev||next;
  return dir&TILE.down?nz>z:dir&TILE.right?nx>x:nx<x;
}
export function stand(x,z) {
  for(const [dx,dz] of [[0,0],[.19,0],[-.19,0],[0,.19],[0,-.19]]) if(!classify(x+dx,z+dz).walk) return Infinity;
  return heightAt(x,z);
}
export function nearestFloor(x,z,radius=5,filter=()=>true) {
  if(filter(x,z)&&Number.isFinite(stand(x,z))) return [x,z];
  for(let r=.25;r<=radius;r+=.25)for(let k=0;k<32;k++){
    const a=k*Math.PI/16,u=x+r*Math.cos(a),v=z+r*Math.sin(a);
    if(filter(u,v)&&Number.isFinite(stand(u,v))) return [u,v];
  }
  return null;
}
export const spawn=nearestFloor(...worldPoint(zones[0],...zones[0].spawns.from_bandle_portal));
