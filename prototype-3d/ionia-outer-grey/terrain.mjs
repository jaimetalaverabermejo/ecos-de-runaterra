import data from './data.mjs';

export const TILE=Object.freeze({rock:1,water:2,path:4,grass:8,fence:16,down:32,left:64,right:128});
export const zones=data.map(d=>({...d,x0:d.position[0]-d.width/2,z0:-d.position[1]-d.height/2}));
export const byKey=new Map(zones.map(z=>[z.key,z]));
export const mapBounds={x0:-12,x1:591,z0:-23,z1:328};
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
  const side=zone.id===18?1:edge.indexOf(Math.min(...edge));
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
  const reachA=a.zone.id===18?Math.max(reach,a.zone.x0+a.zone.width-a.x+3):reach;
  const p1=[a.x+ax*reachA,a.z+az*reachA],p2=[b.x+bx*reach,b.z+bz*reach];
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
    const [hx,hz]=s.hi,[lx,lz]=s.lo;
    const vx=lx-hx,vz=lz-hz,l=hypot(vx,vz);
    const along=l?((localX-hx-.5)*vx+(localZ-hz-.5)*vz)/l:0;
    const progress=clamp((along+.75)/(l+1.5),0,1);
    const high=level(q,hx,hz)*levelStep,low=level(q,lx,lz)*levelStep;
    const blend=(1-ramp(lateral?dx:dz,2.4,3.8))*(1-ramp(lateral?dz:dx,.15,1.55));
    const shortStep=high===low?.52:0;
    y=lerp(y,lerp(high+shortStep,low,progress),blend);
  }
  // The crossing in the Barranco spans guide-free water tiles.
  if(q.id===18&&localX>=26&&localX<=39&&localZ>=33.85&&localZ<=36.15){
    const deck=2*levelStep*(1-ramp(localX,26.5,38.5));
    y=lerp(y,deck,ramp(localZ,33.85,34.2)*(1-ramp(localZ,35.8,36.15)));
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
function authoredApproach(q,x,z,near) {
  if(!near)return false;
  const {s,d,t}=near;
  const m=s.a.zone===q?s.a:s.b.zone===q?s.b:null;
  if(!m)return false;
  const along=(x-m.x)*m.direction[0]+(z-m.z)*m.direction[1];
  // Cover the last few tiles up to the boundary, starting at the Tiled mouth.
  return along>-.45&&d<2.1&&(m===s.a?t<.8:t>.2);
}
// A low tidal shelf in front of the Orders landing, tapering into the village.
function ordersBeach(x,z) {
  const edge=5.1+.095*(z-53.5)**2;
  const inland=ramp(x,edge+4.6,edge+15);
  const end=ramp(Math.abs(z-53.5),4.3,6.6);
  return {edge,blend:Math.max(inland,end)};
}
export function heightAt(x,z) {
  const q=zoneAt(x,z),near=seamAt(x,z);
  if(q) {
    let y=zoneHeight(q,x,z);
    if(q.id===16){
      const u=x-q.x0,v=z-q.z0,{edge,blend}=ordersBeach(u,v);
      y=lerp(seaLevel+.035+Math.max(0,u-edge)*.073,y,blend);
    }
    if(authoredApproach(q,x,z,near))return seamHeight(near.s,x,z);
    for(const s of seams){
      const m=s.a.zone===q?s.a:s.b.zone===q?s.b:null;
      if(!m)continue;
      const d=hypot(x-m.x,z-m.z);
      if(d<5)return lerp(y,seamHeight(s,x,z),1-smooth(d/5));
    }
    return y;
  }
  if(near&&near.d<16) {
    const deck=seamHeight(near.s,x,z);
    return lerp(deck,plain(x,z)+3.6,smooth((near.d-5)/10));
  }
  return plain(x,z)+3.6;
}
const insideRect=(x,z,[a,b,w,d])=>x>a&&x<a+w&&z>b&&z<b+d;
function coastalShape(x,z,seam) {
  // Keep the sea beyond the authored limits. Only joins between paired
  // mouths receive extra ground, with wooded shoulders around the trail.
  if(!seam)return -1;
  return 7.4-seam.d+1.4*Math.sin(x*.29+z*.37);
}
export function classify(x,z) {
  const q=zoneAt(x,z);
  if(q) {
    const f=bitAt(q,x,z),i=Math.floor(z-q.z0)*q.width+Math.floor(x-q.x0);
    const path=!!(f&TILE.path),wet=!!(f&TILE.water),mouth=authoredApproach(q,x,z,seamAt(x,z));
    const ax=x-q.x0,az=z-q.z0;
    if(q.id===16&&Math.abs(az-53.5)<6.6){
      const {edge,blend}=ordersBeach(ax,az);
      if(ax<edge)return {kind:'water',walk:false};
      if(blend<.76&&!q.structures.some(o=>o.kind==='building'&&insideRect(ax,az,o.rect))
         &&!q.collisions.some(o=>insideRect(ax,az,o.rect)))return {kind:'coast',walk:true};
    }
    if(q.id===18&&ax>=39&&ax<43&&az>=39&&az<42&&Math.abs(ax-az)<1.9)
      return {kind:'meadow',walk:true};
    if(mouth)return {kind:'path',walk:true};
    if(q.id===18&&ax>=28&&ax<37&&az>=34&&az<36)return {kind:'bridge',walk:true};
    if(wet&&!path){
      const inland=q.id===15||q.id===17||q.id===19||q.id===20||q.id===21&&ax>=15&&ax<21&&az>=30&&az<33;
      return {kind:inland&&!(q.id===15&&q.elevations.some(([a,b,w,h,l])=>l===3&&insideRect(ax+.00001,az+.00001,[a,b,w,h])))?'inlandWater':'water',walk:false};
    }
    if(q.structures.some(o=>o.kind==='building'&&insideRect(ax,az,o.rect)))return {kind:'house',walk:false};
    const v=q.collisions.find(o=>insideRect(ax,az,o.rect));
    if(v&&!mouth)return {kind:v.buildingId?'house':'rock',walk:false};
    if(q.rails.some(r=>insideRect(ax,az,r))&&!mouth||f&TILE.fence)return {kind:'rail',walk:false};
    const ledge=!!(f&(TILE.down|TILE.left|TILE.right));
    if((f&TILE.rock)&&!path&&!mouth&&!ledge){
      return {kind:q.kinds[i]===1?'cliff':q.kinds[i]===3?'house':q.kinds[i]===2?'trees':'rock',walk:false};
    }
    return {kind:wet?'bridge':path?'path':f&TILE.grass?'grass':ledge?'ledge':'land',walk:true};
  }
  const seam=seamAt(x,z);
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
  if(!q||classify(x,z).kind==='water')return seaLevel;
  return Math.max(.85,zoneHeight(q,x,z)-.48);
}
export function canCross(x,z,nx,nz) {
  const from=zoneAt(x,z),to=zoneAt(nx,nz);
  if(from===to)return true;
  const q=from??to,u=from?x:nx,v=from?z:nz;
  return authoredApproach(q,u,v,seamAt(u,v));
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
export const harbors=zones.filter(q=>q.ferry).map(zone=>{
  const {x,y}=zone.ferry.arrival;
  const p=nearestFloor(...worldPoint(zone,x/32,y/32),9,(a,b)=>zoneAt(a,b)===zone);
  if(!p)throw new Error('Unreachable harbor '+zone.key);
  return {zone,p};
});
export const spawn=harbors[0].p;
