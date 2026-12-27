import data from './data.mjs';

export const TILE=Object.freeze({rock:1,water:2,path:4,grass:8,fence:16,down:32,left:64,right:128});
export const zones=data.map(d=>({...d,x0:d.position[0]-d.width/2,z0:-d.position[1]-d.height/2}));
// The Tiled solid base is only the façade. Extend the 3D footprint
// away from the door and keep it on the existing temple terrace.
const temple=zones.find(q=>q.id===12).collisions.find(o=>o.buildingId==='jo12_roots_temple');
const [templeX,templeZ,templeWidth,templeDepth]=temple.rect;
temple.rect=[templeX,templeZ-4.25,templeWidth,templeDepth+4.25];

const landing=zones[0];
export const landingDock={rect:[4,55,12,2],height:1.17};
const landingPondLevel=1.03;
for(let z=51;z<=55;z++)for(let x=55;x<=62;x++){
  landing.levels[z*landing.width+x]=0;
}
function isLandingPond(q,x,z) {
  return q===landing&&x>=55&&x<63&&z>=52&&z<55;
}

const omikayalan=zones.find(q=>q.id===11);
for(let z=33;z<=44;z++)for(let x=21;x<=46;x++){
  const i=z*omikayalan.width+x;
  if(omikayalan.cells[i]&TILE.water)omikayalan.levels[i]=0;
}

const refuge=zones.find(q=>q.id===13);
for(let z=44;z<=61;z++)for(let x=1;x<=20;x++){
  const i=z*refuge.width+x;
  const u=x+.5,v=z+.5;
  const island=((u-11.7)/4.3)**2+((v-52.7)/3.2)**2<1;
  const bridge=x>=14&&x<=20&&(z===52||z===53);
  const lake=((u-11)/9.6)**2+((v-53)/8.7)**2<1;
  if(island||bridge||lake||refuge.cells[i]&TILE.water){
    refuge.cells[i]=bridge?TILE.water|TILE.path:island?TILE.grass:lake?TILE.water:0;
    refuge.levels[i]=1;
  }
}
export const byKey=new Map(zones.map(z=>[z.key,z]));
export const mapBounds={x0:-107,x1:128,z0:-296,z1:54};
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

const levelStep=2.8;
export const seaLevel=.6;
const smooth=t=>{t=clamp(t,0,1);return t*t*(3-2*t);};
const ramp=(x,a,b)=>smooth((x-a)/(b-a));
const plain=(x,z)=>1.2+.11*Math.sin(x*.09+z*.04);
const level=(q,x,z)=>q.levels[clamp(z,0,q.height-1)*q.width+clamp(x,0,q.width-1)];
function zoneHeight(q,x,z) {
  const localX=x-q.x0,localZ=z-q.z0;
  const u=clamp(localX-.5,0,q.width-1),v=clamp(localZ-.5,0,q.height-1);
  const a=Math.floor(u),b=Math.floor(v),t=u-a,k=v-b;
  let y=lerp(lerp(level(q,a,b),level(q,a+1,b),t),lerp(level(q,a,b+1),level(q,a+1,b+1),t),k)*levelStep;
  for(const s of q.stairs) {
    const [sx,sz,w,d]=s.rect;
    const dx=Math.abs(localX-sx-w/2)-w/2,dz=Math.abs(localZ-sz-d/2)-d/2;
    const lateral=w===1;
    if((lateral?dx:dz)>3.8||(lateral?dz:dx)>1.55)continue;
    let [hx,hz]=s.hi,[lx,lz]=s.lo;
    const initialHigh=level(q,hx,hz),initialLow=level(q,lx,lz);
    // Where a microscopic guide lip is labelled like the upper shelf, look
    // through the landing to the floor the stair actually connects to.
    if(initialHigh===initialLow) {
      const fx=Math.sign(lx-hx),fz=Math.sign(lz-hz);
      const ox=clamp(lx+fx*2,0,q.width-1),oz=clamp(lz+fz*2,0,q.height-1);
      if(level(q,ox,oz)<initialLow){lx=ox;lz=oz;}
    }
    const vx=lx-hx,vz=lz-hz,l=vx*vx+vz*vz;
    const progress=l?clamp(((localX-hx-.5)*vx+(localZ-hz-.5)*vz)/l,0,1):0;
    const high=level(q,hx,hz)*levelStep,low=level(q,lx,lz)*levelStep;
    const blend=(1-ramp(lateral?dx:dz,2.4,3.8))*(1-ramp(lateral?dz:dx,.15,1.55));
    const shortStep=high===low?.52:0;
    y=lerp(y,lerp(high+shortStep,low,progress),blend);
  }
  // The authored one-way cuts in Omikayalan have a short physical step even
  // where the guide labels both banks with the same integer.
  if(q.id===11) {
    const west=(1-ramp(localX,5.25,5.74))*ramp(localX,.15,1.8);
    y+=west*ramp(localZ,0,1)*(1-ramp(localZ,18,22))*.82;
    const center=ramp(localX,28.5,30.5)*(1-ramp(localX,48,50.4));
    y+=center*ramp(localZ,39,43)*(1-ramp(localZ,46.25,46.80))*.83;
  }
  return plain(x,z)+y;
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
    if(q===landing&&onDock(x-q.x0,z-q.z0))return landingDock.height;
    const y=zoneHeight(q,x,z);
    for(const s of seams){
      const m=s.a.zone===q?s.a:s.b.zone===q?s.b:null;
      if(!m)continue;
      const d=hypot(x-m.x,z-m.z);
      if(d<9) {
        const influence=1-smooth((d-2)/7);
        // Keep the harbour approach low without letting it pull the house pad down.
        return lerp(y,seamHeight(s,x,z),influence);
      }
    }
    return y;
  }
  const near=seamAt(x,z);
  if(near&&near.d<16) {
    const deck=seamHeight(near.s,x,z);
    return lerp(deck,plain(x,z)+3.6,clamp((near.d-8)/8,0,1));
  }
  return plain(x,z)+3.6;
}
function onDock(x,z) {
  const [a,b,w,d]=landingDock.rect;
  return x>=a&&x<a+w&&z>=b&&z<b+d;
}
const insideRect=(x,z,[a,b,w,d])=>x>a&&x<a+w&&z>b&&z<b+d;
function nearMouth(q,x,z) {
  return mouths.some(p=>p.zone===q && Math.abs(x-p.x)<Math.max(1.05,p.portal.rect[2]/2+.62)
                    &&Math.abs(z-p.z)<Math.max(1.05,p.portal.rect[3]/2+.62));
}
function coastalShape(x,z,seam) {
  let shape=-1000;
  for(const q of zones) {
    const dx=Math.abs(x-q.position[0])-(q.width/2-9),dz=Math.abs(z+q.position[1])-(q.height/2-9);
    shape=Math.max(shape,19-hypot(Math.max(0,dx),Math.max(0,dz))-Math.min(0,Math.max(dx,dz)));
  }
  if(seam)shape=Math.max(shape,22-seam.d);
  // Fill the headland inside the Omikayalan–Raíces–Refugio loop.
  shape=Math.max(shape,24-hypot((x-5)*.8,(z+211)*.69));
  return shape+2.6*Math.sin(x*.066+z*.048)+1.2*Math.cos(z*.123-x*.036);
}
export function classify(x,z) {
  const q=zoneAt(x,z);
  if(q) {
    const f=bitAt(q,x,z),i=Math.floor(z-q.z0)*q.width+Math.floor(x-q.x0);
    const path=!!(f&TILE.path),wet=!!(f&TILE.water),mouth=nearMouth(q,x,z);
    const ax=x-q.x0,az=z-q.z0;
    if(q===landing&&onDock(ax,az))return {kind:'dock',walk:true};
    if(wet&&!path&&!mouth)return {kind:q===landing&&!isLandingPond(q,ax,az)?'water':'inlandWater',walk:false};
    const v=q.collisions.find(o=>insideRect(ax,az,o.rect));
    if(v&&!mouth)return {kind:v.buildingId?'house':'rock',walk:false};
    if(q.rails.some(r=>insideRect(ax,az,r))&&!mouth||f&TILE.fence)return {kind:'rail',walk:false};
    const ledge=!!(f&(TILE.down|TILE.left|TILE.right));
    if((f&TILE.rock)&&!path&&!mouth&&!ledge){
      // Low boulders expose the limit at the east arrival from the Roots.
      if(q.id===13&&ax>60&&az<13)return {kind:'boulder',walk:false};
      return {kind:q.kinds[i]===1?'cliff':q.kinds[i]===3?'house':'trees',walk:false};
    }
    return {kind:wet?'bridge':path?'path':f&TILE.grass?'grass':ledge?'ledge':'land',walk:true};
  }
  const seam=seamAt(x,z);
  const dock=zones[0],u=clamp(x,dock.x0+.5,dock.x0+dock.width-.5),v=clamp(z,dock.z0+.5,dock.z0+dock.height-.5);
  if(!seam&&hypot(x-u,z-v)<17&&(bitAt(dock,u,v)&TILE.water))return {kind:'water',walk:false};
  const shape=coastalShape(x,z,seam);
  if(shape<0)return {kind:'water',walk:false};
  if(seam) {
    const {d,t}=seam;
    const spread=2.25+Math.sin(Math.PI*t)*(.95+.62*Math.sin(19*t+x*.3));
    if(d<spread)return {kind:d<1.3?'path':'meadow',walk:true};
    if(d<spread+4.2&&t>.09&&t<.91&&Math.sin(x*1.6+z*.91)>.72)
      return {kind:'boulder',walk:false};
  }
  return {kind:shape<3.6?'coast':'trees',walk:false};
}
export function waterAt(x,z) {
  const q=zoneAt(x,z);
  if(!q||!(bitAt(q,x,z)&TILE.water))return seaLevel;
  if(q===landing)return isLandingPond(q,x-q.x0,z-q.z0)?landingPondLevel:seaLevel;
  const ax=x-q.x0,az=z-q.z0;
  if(q.id===11&&ax>=21&&ax<47&&az>=33&&az<45)return 1.02;
  if(q.id===13&&ax<=21&&az>=44&&az<62)return 3.64;
  return Math.max(.85,zoneHeight(q,x,z)-.48);
}
export function downhillLedge(x,z,nx,nz) {
  const q=zoneAt(x,z);
  if(q?.id!==11||zoneAt(nx,nz)!==q)return false;
  const flags=bitAt(q,x,z)|bitAt(q,nx,nz);
  return !!((flags&TILE.down)&&nz>z||(flags&TILE.right)&&nx>x);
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
export const spawn=nearestFloor(...worldPoint(zones[0],...zones[0].spawns.from_harbor));
