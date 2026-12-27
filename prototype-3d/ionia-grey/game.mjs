import * as T from 'three';
import {GLTFLoader} from 'gltfloader';
import {viajeroMarcha} from './hero-motion.mjs';
import {zones,zoneAt,byKey,mapBounds,worldPoint,seams,spawn,stand,canCross,heightAt,classify,nearestFloor,arena,downhillLedge} from './terrain.mjs';
import {buildIsland,colors} from './visual.mjs';
import {estuaryLevelAt} from './estuary-levels.mjs';

const $=id=>document.getElementById(id);
window.addEventListener('error',()=>{
  $('error').hidden=false;
  $('error').textContent='La vista 3D se ha detenido. Abre el archivo en un navegador con WebGL 2.';
});
const expedition=window.parent!==window?window.parent.runaterraExploration:null;
const storageKey=expedition?'ecos-explore-main':'ecos-ionia-grey-island-v6';
let saved;
try {saved=JSON.parse(localStorage.getItem(storageKey));} catch {}
const state={x:spawn[0],z:spawn[1],room:null,visited:[1],navoriSeen:false,...saved};
if(!Number.isFinite(stand(state.x,state.z))){[state.x,state.z]=spawn;state.room=null;}
const validOutside=()=>state.room===null?[state.x,state.z]:state.room.out;
function save(){
  const [x,z]=validOutside();
  try{localStorage.setItem(storageKey,JSON.stringify({x,z,visited:state.visited,navoriSeen:state.navoriSeen}));}catch{}
}

const scene=new T.Scene(),camera=new T.PerspectiveCamera(54,innerWidth/innerHeight,.08,660);
scene.background=new T.Color(0xa8b5b8);
scene.fog=new T.FogExp2(0xa8b5b8,.0048);
const renderer=new T.WebGLRenderer({antialias:true});
renderer.setPixelRatio(Math.min(devicePixelRatio,1.5));
renderer.setSize(innerWidth,innerHeight);
document.body.prepend(renderer.domElement);
scene.add(new T.HemisphereLight(0xe4edf4,0x535960,2.1));
const sun=new T.DirectionalLight(0xffefd7,2.15);
sun.position.set(-20,48,30);scene.add(sun);
const world=new T.Group(),interior=new T.Group(),hero=new T.Group();
scene.add(world,interior,hero);
const material=buildIsland(T,world);

const cube=new T.BoxGeometry();
function box(group,x,y,z,w,h,d,color){
  const mesh=new T.Mesh(cube,material(color));
  mesh.position.set(x,y,z);mesh.scale.set(w,h,d);group.add(mesh);return mesh;
}
box(interior,0,-.18,0,10,.36,9,0xa9a59a);
box(interior,0,1.4,-4.5,10,2.8,.35,0x878a80);
for(const s of [-1,1]) box(interior,s*5,1.4,0,.35,2.8,9,0x8e9086);
box(interior,3,.44,-2,2.3,.88,1.4,0x838071);
function floor(x,z) {
  if(!state.room)return stand(x,z);
  if(Math.abs(x)>4.65||Math.abs(z)>4.1||(x>1.65&&x<4.4&&z>-2.9&&z<-1.1)) return Infinity;
  return 0;
}

const keys=new Set();
function panel(title,body,options) {
  $('heading').textContent=title;
  $('copy').replaceChildren();
  if(typeof body==='string') {
    for(const text of body.split('\n')){
      const p=document.createElement('p');p.textContent=text;$('copy').append(p);
    }
  } else $('copy').append(body);
  $('choices').replaceChildren(...options.map(([label,action])=>{
    const button=document.createElement('button');button.textContent=label;button.onclick=action;return button;
  }));
  keys.clear();
  if(!$('panel').open)$('panel').showModal();
}
function openBoat(port) {
  panel('Viajar en barco','Elige el siguiente desembarco.',[
    ...expedition.ports.filter(([id])=>id!==port).map(([id,label])=>[label,()=>{save();expedition.travel(id);}]),
    ['Cerrar',dismiss]
  ]);
}
function dismiss(){$('panel').close();}
$('panel').addEventListener('cancel',e=>{e.preventDefault();dismiss();});
function dialogue(name,lines){
  let i=0;
  function show() {
    panel(name,lines[i],[i+1<lines.length?['Continuar',()=>{i++;show();}]:['Cerrar',dismiss]]);
  }
  show();
}
const targets=[];
function marker(parent,x,y,z,color=0xbaa98c){
  const group=new T.Group(),body=new T.Mesh(new T.CapsuleGeometry(.23,.48,3,7),material(color));
  body.position.y=.48;
  const head=new T.Mesh(new T.SphereGeometry(.19,8,7),material(0xc3b7a3));head.position.y=1.04;
  group.add(body,head);group.position.set(x,y,z);parent.add(group);return group;
}
function teleport(x,z,room=null){
  state.x=x;state.z=z;state.room=room;
  height=floor(x,z);jump=null;keys.clear();save();dismiss();
}
function addTarget(name,x,z,act,extra={}){targets.push({name,x,z,act,room:null,...extra});}
const coastalLink=seams.find(s=>s.a.zone.id===2&&s.b.zone.id===7);
for(const [from,to] of [[coastalLink.a,coastalLink.b],[coastalLink.b,coastalLink.a]]){
  const [dx,dz]=from.direction;
  const p=nearestFloor(from.x-dx*1.35,from.z-dz*1.35,2.4,(x,z)=>zoneAt(x,z)===from.zone);
  if(!p)continue;
  const [x,z]=p,y=heightAt(x,z);
  const post=box(world,x-dz*.68,y+.6,z+dx*.68,.10,1.2,.10,0x8c816f);
  const board=box(world,post.position.x,y+1.12,post.position.z,.72,.24,.1,0xafa38a);
  board.rotation.y=dx?Math.PI/2:0;
  addTarget('Camino a '+to.zone.title,x,z,()=>dialogue(to.zone.title,['Sigue este camino costero para cruzar a '+to.zone.title+'.']));
}
function serviceLandmark(kind,x,z){
  const y=heightAt(x,z);
  if(kind==='sanctuary'){
    box(world,x,y+.09,z,1.9,.18,1.5,0x80969b);
    box(world,x,y+.51,z,.73,.68,.62,0xa9bbc0);
    const crest=new T.Mesh(new T.OctahedronGeometry(.35),material(0x9ed6d8));
    crest.position.set(x,y+1.13,z);world.add(crest);
  } else {
    box(world,x,y+.37,z,1.8,.74,.57,0xa58060);
    for(const k of [-.78,.78])box(world,x+k,y+.77,z-.12,.095,1.54,.095,0x826b57);
    box(world,x,y+1.53,z,1.95,.16,1.04,0xc1a176);
  }
}
for(const zone of zones)for(const {type,rect:[x,z,w,d]} of zone.services){
  const [u,v]=worldPoint(zone,x+w/2,z+d/2);
  const p=nearestFloor(u,v,3,(a,b)=>zoneAt(a,b)===zone);
  if(!p)continue;
  serviceLandmark(type,u,v);
  const label=type==='sanctuary'?'Santuario de Soraka':'Mercader';
  addTarget(label,...p,()=>{
    if(type==='sanctuary'){
      save();dialogue(label,['Puedes descansar aquí. Tu posición de prueba se ha guardado.']);
    }else dialogue(label,['Puesto del mercader de Lhradi.']);
  });
}
const lhradi=zones.find(q=>q.id===arena.zone);
const [ringX,ringZ]=worldPoint(lhradi,arena.x,arena.z);
for(const [dx,dz] of [[-2.4,-1.45],[2.5,1.3]]){
  const p=nearestFloor(ringX+dx,ringZ+dz,1.25);
  if(p){
    const fighter=marker(world,p[0],heightAt(...p),p[1],0x998173);
    addTarget('Combatiente',...p,()=>dialogue('Combatiente',['La arena de Sett está en el fondo del foso.']),{mesh:fighter,phase:dx});
  }
}
const doorNames={
  jo01_koeshin_house_02:'Templo Wuju',jo03_lhradi_theatre_sala:'Teatro de Lhradi',
  jo05_placidium_pagoda_upper:'Pagoda del Placidium',jo05_placidium_house_04:'Casa de Irelia',
  jo08_peaks_shelter:'Refugio de Cumbres'
};
for(const zone of zones) {
  for(const a of zone.actors.filter(a=>a.map===zone.key)) {
    const origin=a.name==='Sett'&&zone===lhradi?[ringX,ringZ]:worldPoint(zone,a.x,a.z);
    const p=nearestFloor(...origin,5,(x,z)=>zoneAt(x,z)===zone);
    if(!p)continue;
    const mesh=marker(world,p[0],heightAt(...p),p[1]);
    addTarget(a.name,...p,()=>dialogue(a.name,a.lines.length?a.lines:[zone.title]),{mesh,phase:targets.length*1.52});
  }
  for(const portal of zone.portals) {
    if(!portal.targetMap||byKey.has(portal.targetMap)||portal.targetMap==='clearing')continue;
    const [x,z,w,d]=portal.rect,p=nearestFloor(...worldPoint(zone,x+w/2,z+d/2),2.75,(a,b)=>zoneAt(a,b)===zone);
    if(!p)continue;
    const inside=zone.actors.filter(a=>a.map===portal.targetMap);
    const title=doorNames[portal.targetMap]??(portal.targetMap.includes('temple')?'Templo':'Interior');
    addTarget(title,...p,()=>{
      teleport(0,3.55,{name:title,id:portal.targetMap,out:p});
      for(const actor of interiorActors) actor.mesh.visible=actor.room===portal.targetMap;
    });
    let count=0;
    for(const a of inside){
      const offset=count++*1.7-1;
      const mesh=marker(interior,offset,0,-1);
      mesh.visible=false;
      addTarget(a.name,offset,-1,()=>dialogue(a.name,a.lines.length?a.lines:[title]),{room:portal.targetMap,mesh,phase:targets.length});
    }
  }
}
const interiorActors=targets.filter(t=>t.room);
const portal=new T.Mesh(new T.TorusGeometry(1.05,.15,9,24),material(0x858f99));
portal.position.set(spawn[0],heightAt(...spawn)+1.2,spawn[1]+1.18);world.add(portal);
const port=zones.find(z=>z.id===7);
const ferryPoint=nearestFloor(...worldPoint(port,17.5,39));
if(expedition)addTarget('Portal a Bandle',...spawn,()=>{save();expedition.travel('summit');});
if(ferryPoint)addTarget('Muelle de Weh’le',...ferryPoint,()=>expedition?openBoat('wehle'):dialogue('Muelle de Weh’le',['Aquí conectarán los barcos de las demás islas.']));
if(expedition?.arrival==='koeshin')[state.x,state.z]=spawn;
if(expedition?.arrival==='wehle'&&ferryPoint)[state.x,state.z]=ferryPoint;
const exits={name:'Salir',x:0,z:3.85,act:()=>teleport(...state.room.out)};
let nearby=null;

const order=[1,2,3,4,5,6,8,7];
function nextMouth(zone){
  const next=order[order.indexOf(zone.id)+1];
  if(!next)return null;
  for(const s of seams){
    if(s.a.zone.id===zone.id&&s.b.zone.id===next)return s.a;
    if(s.b.zone.id===zone.id&&s.a.zone.id===next)return s.b;
  }
}
const mount=new T.Group();hero.add(mount);
const bytes=globalThis.ioniaHeroBytes;
const loader=new GLTFLoader();
const gltf=await (bytes?loader.parseAsync(bytes,''):loader.loadAsync('../assets/characters/protagonista.glb'));
const raw=gltf.scene,bounds=new T.Box3().setFromObject(raw,true);
const size=bounds.getSize(new T.Vector3()),center=bounds.getCenter(new T.Vector3());
raw.position.set(-center.x,-bounds.min.y,-center.z);mount.add(raw);
mount.scale.setScalar(1.43/size.y);
const animate=viajeroMarcha(raw,hero);

const minimap=$('minimap').getContext('2d');
const backdrop=document.createElement('canvas');
backdrop.width=160;backdrop.height=160;
function project(x,z){
  const {x0,z0,z1}=mapBounds,s=151/(z1-z0);
  return [36+(x-x0)*s,4+(z-z0)*s];
}
function mapBase(){
  const ctx=backdrop.getContext('2d'),{x0,x1,z0,z1}=mapBounds;
  ctx.fillStyle='#748b8d';ctx.fillRect(0,0,160,160);
  for(let z=z0;z<z1;z+=2)for(let x=x0;x<x1;x+=2){
    const c=classify(x+.5,z+.5).kind;
    if(c==='water')continue;
    ctx.fillStyle='#'+colors[c].toString(16).padStart(6,'0');
    ctx.fillRect(...project(x,z),.87,.87);
  }
  for(const q of zones) {
    ctx.fillStyle='#343c34';ctx.font='bold 6px system-ui';ctx.textAlign='center';
    ctx.fillText(String(q.id).padStart(2,'0'),...project(q.position[0],-q.position[1]));
  }
}
mapBase();
function drawMini(ctx){
  ctx.drawImage(backdrop,0,0);
  const [x,z]=validOutside(),q=zoneAt(x,z),next=q?nextMouth(q):null;
  if(next){
    ctx.fillStyle='#f6d582';ctx.beginPath();ctx.arc(...project(next.x,next.z),2.3,0,Math.PI*2);ctx.fill();
  }
  ctx.fillStyle='#fff';ctx.beginPath();ctx.arc(...project(x,z),2.35,0,Math.PI*2);ctx.fill();
}
const reviewSpots=[
  ['1 · Lhradi, terraza este',3,56.2,34.4],
  ['2 · Navori, casa costera',5,9.1,73],
  ['3 · Estuario, paso lateral este',6,49.3,25.6],
  ['4 · Estuario, ribera oeste',6,22.3,34.7],
  ['5 · Estuario, terraza sur',6,11.8,37.1],
  ['6 · Cumbres, hondonada',8,48.5,75.5],
  ['Estuario · Llegada de Navori',6,73.5,24.5],
  ['Weh’le · Casa en terraza',7,67.5,31]
];
function openEstuaryLevels(){
  const q=zones.find(z=>z.id===6),scale=5;
  const canvas=document.createElement('canvas');
  canvas.width=q.width*scale;canvas.height=q.height*scale;
  canvas.style.cssText='width:min(380px,75vw);height:auto;margin:auto;image-rendering:pixelated';
  const ctx=canvas.getContext('2d'),colors=['','#b4c6a5','#e3c36f','#bd7e72'];
  for(let z=0;z<q.height;z++)for(let x=0;x<q.width;x++){
    const [u,v]=worldPoint(q,x+.5,z+.5),c=classify(u,v);
    ctx.fillStyle=c.kind==='inlandWater'?'#638fa4':c.kind==='bridge'?'#786955':colors[estuaryLevelAt(x+.5,z+.5)];
    ctx.fillRect(x*scale,z*scale,scale,scale);
    if(c.kind==='path'){
      ctx.fillStyle='#f6ead0';ctx.fillRect(x*scale+1,z*scale+1,3,3);
    }
    if(c.kind==='cliff'){
      ctx.fillStyle='#706b60';ctx.fillRect(x*scale+1,z*scale+1,3,3);
    }
  }
  ctx.font='bold 14px system-ui';ctx.textAlign='center';ctx.textBaseline='middle';
  for(const [x,z,n] of [[13,11,2],[9,32,1],[9,51,2],[66,10,3],[66,28,2],[65,51,1]]){
    ctx.fillStyle='#f7f2e7';ctx.fillRect(x*scale-10,z*scale-10,20,20);
    ctx.fillStyle='#32372e';ctx.fillText(String(n),x*scale,z*scale);
  }
  panel('Estuario · Plano de niveles',canvas,[['Volver al mapa',openAtlas],['Cerrar',dismiss]]);
}
function openAtlas(){
  const canvas=document.createElement('canvas');
  canvas.width=160;canvas.height=160;canvas.style.cssText='width:min(230px,55vw);height:auto;margin:auto;image-rendering:pixelated';
  drawMini(canvas.getContext('2d'));
  panel('Isla principal de Jonia',canvas,[
    ['Cerrar',dismiss],
    ['Plano de niveles del Estuario',openEstuaryLevels],
    ...reviewSpots.map(([label,id,x,z])=>{
      const zone=zones.find(q=>q.id===id);
      const p=nearestFloor(...worldPoint(zone,x,z),4,(a,b)=>zoneAt(a,b)===zone);
      return [label,()=>{if(p)teleport(...p);}];
    }),
    ...order.map(id=>{
      const q=zones.find(z=>z.id===id);
      const local=id===1?q.spawns.from_bandle_portal:
        q.portals.find(p=>p.name==='to_previous')?.rect??Object.values(q.spawns)[0];
      const p=nearestFloor(...worldPoint(q,...local.slice(0,2)),8,(x,z)=>zoneAt(x,z)===q)
        ??nearestFloor(q.position[0],-q.position[1],15,(x,z)=>zoneAt(x,z)===q);
      return [String(id).padStart(2,'0')+' · '+q.title,()=>{if(p)teleport(...p);}];
    })
  ]);
}
$('reset').onclick=openAtlas;
$('minimap').onclick=openAtlas;
$('interact').onclick=()=>{if(overview>0){overview=0;keys.clear();return;}if(nearby&&!$('panel').open)nearby.act();};

let height=floor(state.x,state.z),jump=null,jumpQueued=false,overview=0;
const navoriLink=seams.find(s=>s.a.zone.id===4&&s.b.zone.id===5).b;
const overviewLength=4.8;
let yaw=0,moveYaw=0,wasMoving=false,manual=0,free=false;
let last=performance.now(),elapsedSave=0,lastPad=[];
const point=new T.Vector3(),offset=new T.Vector3();
const accepted=new Set(['w','a','s','d','arrowup','arrowdown','arrowleft','arrowright','shift',' ','e','m','c']);
window.addEventListener('keydown',e=>{
  const k=e.key.toLowerCase();
  if($('panel').open||!accepted.has(k))return;
  e.preventDefault();keys.add(k);
  if(!e.repeat&&k===' ')jumpQueued=true;
  if(!e.repeat&&k==='e')$('interact').onclick();
  if(!e.repeat&&k==='m')openAtlas();
  if(!e.repeat&&k==='c')free=!free;
});
window.addEventListener('keyup',e=>keys.delete(e.key.toLowerCase()));
window.addEventListener('blur',()=>keys.clear());
for(const button of document.querySelectorAll('[data-key]')){
  const k=button.dataset.key;
  button.onpointerdown=e=>{button.setPointerCapture(e.pointerId);keys.add(k);if(k===' ')jumpQueued=true;};
  for(const event of ['pointerup','pointercancel','lostpointercapture'])button.addEventListener(event,()=>keys.delete(k));
}
renderer.domElement.onpointerdown=e=>renderer.domElement.setPointerCapture(e.pointerId);
renderer.domElement.onpointermove=e=>{
  if(renderer.domElement.hasPointerCapture(e.pointerId)){yaw-=e.movementX*.006;manual=2.2;}
};
window.addEventListener('resize',()=>{renderer.setSize(innerWidth,innerHeight);camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();});
function frame(now){
  const elapsed=(now-last)/1000,dt=Math.min(.045,elapsed);last=now;
  const atNavori=!state.room&&zoneAt(state.x,state.z)?.id===5&&Math.hypot(state.x-navoriLink.x,state.z-navoriLink.z)<5.5;
  if(atNavori&&!state.navoriSeen&&!$('panel').open){
    state.navoriSeen=true;overview=overviewLength;keys.clear();save();
  }
  overview=Math.max(0,overview-elapsed);
  const pad=Array.from(navigator.getGamepads?.()??[]).find(Boolean);
  const axis=i=>Math.abs(pad?.axes[i]??0)>.19?pad.axes[i]:0;
  const pressed=i=>!!pad?.buttons[i]?.pressed,edge=i=>pressed(i)&&!lastPad[i];
  const paused=$('panel').open||overview>0;
  if(pad){
    if(overview>0){
      if(edge(0)||edge(2))$('interact').onclick();
    }else if(paused){
      const buttons=[...$('choices').querySelectorAll('button')],i=buttons.indexOf(document.activeElement);
      if(edge(12)||edge(14))buttons[(i+buttons.length-1)%buttons.length]?.focus();
      if(edge(13)||edge(15))buttons[(i+1)%buttons.length]?.focus();
      if(edge(0))(buttons.includes(document.activeElement)?document.activeElement:buttons[0])?.click();
    }else{
      if(edge(0))jumpQueued=true;
      if(edge(2)||edge(3))$('interact').onclick();
      if(edge(9))openAtlas();
      if(edge(10))free=!free;
      if(axis(2)){yaw-=axis(2)*dt*2.7;manual=2.2;}
    }
    lastPad=pad.buttons.map(b=>b.pressed);
  } else lastPad=[];
  const running=keys.has('shift')||pressed(1)||pressed(7);
  const u=axis(0)+Number(keys.has('d')||keys.has('arrowright'))-Number(keys.has('a')||keys.has('arrowleft'));
  const v=axis(1)+Number(keys.has('s')||keys.has('arrowdown'))-Number(keys.has('w')||keys.has('arrowup'));
  const moving=Math.hypot(u,v)>.18, x0=state.x,z0=state.z;
  if(!wasMoving||manual||free)moveYaw=yaw;
  wasMoving=moving;
  manual=Math.max(0,manual-dt);
  const speed=(running?8.6:4.7)*dt/Math.max(1,Math.hypot(u,v));
  const dx=(u*Math.cos(moveYaw)+v*Math.sin(moveYaw))*speed,dz=(v*Math.cos(moveYaw)-u*Math.sin(moveYaw))*speed;
  if(!paused&&!$('panel').open){
    if(jumpQueued&&!jump)jump={t:0,d:.65,y:height};
    if(jump){
      jump.t+=dt;
      const progress=Math.min(1,jump.t/jump.d);
      const y=jump.y+1.15*4*progress*(1-progress);
      const x=state.x+dx,z=state.z+dz,h=floor(x,z);
      if((state.room||canCross(state.x,state.z,x,z))&&h<=y+.2&&h>=jump.y-1.6){
        state.x=x;state.z=z;
      }
      height=Math.max(y,floor(state.x,state.z));
      if(progress>=1){height=floor(state.x,state.z);jump=null;}
    } else for(const [a,b] of [[dx,0],[0,dz]]){
      const x=state.x+a,z=state.z+b,h=floor(x,z);
      if((Math.abs(h-height)<.85||h<height&&height-h<1.6&&!state.room&&downhillLedge(state.x,state.z,x,z))&&(state.room||canCross(state.x,state.z,x,z))){
        state.x=x;state.z=z;height=h;
      }
    }
  }
  jumpQueued=false;
  const distance=Math.hypot(state.x-x0,state.z-z0);
  if(distance>.001){
    const angle=Math.atan2(state.x-x0,state.z-z0)-hero.rotation.y;
    hero.rotation.y+=Math.atan2(Math.sin(angle),Math.cos(angle))*(1-Math.exp(-dt*20));
    if(!manual&&!free){
      const change=hero.rotation.y-Math.PI-yaw;
      yaw+=Math.atan2(Math.sin(change),Math.cos(change))*(1-Math.exp(-dt*2.6));
    }
  }
  animate(dt,distance/Math.max(dt,.001),running,0,jump?{...jump,kind:'jump'}:null);
  hero.position.set(state.x,height+.015,state.z);
  world.visible=!state.room;interior.visible=!!state.room;
  nearby=null;let best=1.8;
  const room=state.room?.id??null;
  for(const t of targets){
    if(t.room!==room)continue;
    let x=t.x,z=t.z;
    if(t.mesh&&!paused){
      const tick=now*.001;
      const a=x+.28*Math.sin(tick+t.phase),b=z+.22*Math.cos(tick+t.phase);
      if(Number.isFinite(floor(a,b))){x=a;z=b;}
      t.mesh.position.set(x,t.room?0:heightAt(x,z),z);
      t.mesh.rotation.y=tick+t.phase;
    }
    const d=Math.hypot(state.x-x,state.z-z);
    if(d<best){best=d;nearby=t;}
  }
  if(room&&Math.hypot(state.x-exits.x,state.z-exits.z)<1.9)nearby=exits;
  $('interact').hidden=overview<=0&&(!nearby||paused);
  if(overview>0)$('interact').textContent='E · Omitir panorámica';
  else if(nearby)$('interact').textContent='E · '+nearby.name;
  const zone=room?null:zoneAt(state.x,state.z);
  if(zone&&!state.visited.includes(zone.id))state.visited.push(zone.id);
  const shortcut=zone?.id===2?seams.find(s=>s.a.zone.id===2&&s.b.zone.id===7)?.a:null;
  const next=zone?nextMouth(zone):null;
  $('zone').textContent=state.room?.name??zone?.title??'Senda costera';
  $('objective').textContent=room?'Explora el interior.':next?'Siguiente tramo · '+byKey.get(next.portal.targetMap).title:
    zone?.id===7?'Explora la costa y el muelle.':'Sigue el camino hacia la siguiente zona.';
  if(shortcut) $('objective').textContent='Norte · Lhradi  |  Oeste · Weh’le';
  $('status').textContent='Zonas visitadas '+state.visited.length+' / 8';
  drawMini(minimap);
  point.set(state.x,height+.94,state.z);
  offset.set(Math.sin(yaw)*7.5,room?5.5:5.25,Math.cos(yaw)*7.5);
  if(!room)for(let t=.25;t<1;t+=.15){
    const x=state.x+offset.x*t,z=state.z+offset.z*t;
    const kind=classify(x,z).kind;
    const cover=kind==='house'?3.3:kind==='trees'?2:kind==='cliff'||kind==='rock'||kind==='ridge'?.85:0;
    offset.y=Math.max(offset.y,Math.min(11,(heightAt(x,z)+cover-point.y)/t));
  }
  camera.position.copy(point).add(offset);
  if(overview>0){
    const t=1-overview/overviewLength;
    const blend=T.MathUtils.smoothstep(t,0,.24)*(1-T.MathUtils.smoothstep(t,.76,1));
    camera.position.lerp(new T.Vector3(state.x-9+11*t,height+10+7*t,state.z+9-7*t),blend);
    point.lerp(new T.Vector3(63,11,-218),blend);
    $('objective').textContent='Placidium de Navori · Vista desde la llegada';
  }
  camera.lookAt(point);renderer.render(scene,camera);
  elapsedSave+=dt;
  if(elapsedSave>3){save();elapsedSave=0;}
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
