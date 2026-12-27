import * as T from 'three';
import {GLTFLoader} from 'gltfloader';
import {viajeroMarcha} from './hero-motion.mjs';
import {zones,zoneAt,byKey,worldPoint,seams,spawn,stand,canCross,heightAt,classify,nearestFloor,harbors} from './terrain.mjs';
import {buildIsland,colors} from './visual.mjs';

const $=id=>document.getElementById(id);
window.addEventListener('error',()=>{
  $('error').hidden=false;
  $('error').textContent='La vista 3D se ha detenido. Abre el archivo en un navegador con WebGL 2.';
});
const expedition=window.parent!==window?window.parent.runaterraExploration:null;
const storageKey=expedition?'ecos-explore-outer':'ecos-jonia-islas-gris-v1';
let saved;
try {saved=JSON.parse(localStorage.getItem(storageKey));} catch {}
const state={x:spawn[0],z:spawn[1],room:null,visited:[14],...saved};
if(!Number.isFinite(stand(state.x,state.z))){[state.x,state.z]=spawn;state.room=null;}
const validOutside=()=>state.room===null?[state.x,state.z]:state.room.out;
function save(){
  const [x,z]=validOutside();
  try{localStorage.setItem(storageKey,JSON.stringify({x,z,visited:state.visited}));}catch{}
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
for(const zone of zones) {
  for(const a of zone.actors.filter(a=>a.map===zone.key)) {
    const origin=worldPoint(zone,a.x,a.z);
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
    const title=portal.displayName?.replace(/^Entrar: /i,'')??'Interior';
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
const islandNames={14:'Fae’lor',16:'Isla de las Órdenes',21:'Islote del Reencuentro'};
for(const {zone,p} of harbors) {
  addTarget('Viajar en barco',...p,()=>expedition?openBoat(String(zone.id)):panel('Barco · '+islandNames[zone.id],
    'Elige el siguiente desembarco.',[
      ...harbors.filter(other=>other.zone!==zone).map(other=>[
        islandNames[other.zone.id],()=>teleport(...other.p)
      ]),
      ['Cerrar',dismiss]
    ]));
}
const arrivingHarbor=harbors.find(h=>String(h.zone.id)===expedition?.arrival);
if(arrivingHarbor)[state.x,state.z]=arrivingHarbor.p;
const exits={name:'Salir',x:0,z:3.85,act:()=>teleport(...state.room.out)};
let nearby=null;

const order=[14,15,16,17,19,18,20,21];
function routesFrom(zone) {
  return seams.flatMap(({a,b})=>a.zone===zone?[b.zone]:b.zone===zone?[a.zone]:[]);
}
const mount=new T.Group();hero.add(mount);
const bytes=globalThis.vastayaHeroBytes;
const loader=new GLTFLoader();
const gltf=await (bytes?loader.parseAsync(bytes,''):loader.loadAsync('../assets/characters/protagonista.glb'));
const raw=gltf.scene,bounds=new T.Box3().setFromObject(raw,true);
const size=bounds.getSize(new T.Vector3()),center=bounds.getCenter(new T.Vector3());
raw.position.set(-center.x,-bounds.min.y,-center.z);mount.add(raw);
mount.scale.setScalar(1.43/size.y);
const animate=viajeroMarcha(raw,hero);

const minimap=$('minimap').getContext('2d');
const islandByZone=id=>id<=15?14:id<=20?16:21;
const atlas=new Map();
for(const id of [14,16,21]){
  const members=zones.filter(q=>islandByZone(q.id)===id);
  const x0=Math.min(...members.map(q=>q.x0))-5,z0=Math.min(...members.map(q=>q.z0))-5;
  const x1=Math.max(...members.map(q=>q.x0+q.width))+5,z1=Math.max(...members.map(q=>q.z0+q.height))+5;
  const scale=151/Math.max(x1-x0,z1-z0);
  const project=(x,z)=>[80+(x-(x0+x1)/2)*scale,80+(z-(z0+z1)/2)*scale];
  const canvas=document.createElement('canvas'),ctx=canvas.getContext('2d');
  canvas.width=160;canvas.height=160;
  ctx.fillStyle='#748b8d';ctx.fillRect(0,0,160,160);
  for(let z=z0;z<z1;z+=2)for(let x=x0;x<x1;x+=2){
    const c=classify(x+.5,z+.5).kind;
    if(c==='water')continue;
    ctx.fillStyle='#'+colors[c].toString(16).padStart(6,'0');
    ctx.fillRect(...project(x,z),scale*2.08,scale*2.08);
  }
  for(const q of members) {
    ctx.fillStyle='#343c34';ctx.font='bold 8px system-ui';ctx.textAlign='center';
    ctx.fillText(String(q.id),...project(q.position[0],-q.position[1]));
  }
  atlas.set(id,{canvas,project});
}
let activeIsland=14;
function drawMini(ctx){
  const [x,z]=validOutside(),q=zoneAt(x,z);
  if(q)activeIsland=islandByZone(q.id);
  const {canvas,project}=atlas.get(activeIsland);
  ctx.drawImage(canvas,0,0);
  ctx.fillStyle='#fff';ctx.beginPath();ctx.arc(...project(x,z),2.35,0,Math.PI*2);ctx.fill();
}
function openAtlas(){
  const canvas=document.createElement('canvas');
  canvas.width=160;canvas.height=160;canvas.style.cssText='width:min(230px,55vw);height:auto;margin:auto;image-rendering:pixelated';
  drawMini(canvas.getContext('2d'));
  panel('Jonia · '+islandNames[activeIsland],canvas,[
    ['Cerrar',dismiss],
    ...order.map(id=>{
      const q=zones.find(z=>z.id===id);
      const local=q.spawns.from_previous??q.spawns.from_coast??q.spawns.draft_entry;
      const p=harbors.find(h=>h.zone===q)?.p??nearestFloor(...worldPoint(q,...local),10,(x,z)=>zoneAt(x,z)===q);
      return [String(id).padStart(2,'0')+' · '+q.title,()=>{if(p)teleport(...p);}];
    })
  ]);
}
$('reset').onclick=openAtlas;
$('minimap').onclick=openAtlas;
$('interact').onclick=()=>{if(nearby&&!$('panel').open)nearby.act();};

let height=floor(state.x,state.z),jump=null,jumpQueued=false;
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
  const pad=Array.from(navigator.getGamepads?.()??[]).find(Boolean);
  const axis=i=>Math.abs(pad?.axes[i]??0)>.19?pad.axes[i]:0;
  const pressed=i=>!!pad?.buttons[i]?.pressed,edge=i=>pressed(i)&&!lastPad[i];
  const paused=$('panel').open;
  if(pad){
    if(paused){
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
      if((Math.abs(h-height)<.85)&&(state.room||canCross(state.x,state.z,x,z))){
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
  $('interact').hidden=!nearby||paused;
  if(nearby)$('interact').textContent='E · '+nearby.name;
  const zone=room?null:zoneAt(state.x,state.z);
  if(zone&&!state.visited.includes(zone.id))state.visited.push(zone.id);
  const next=zone?routesFrom(zone):[];
  $('zone').textContent=state.room?.name??zone?.title??'Senda entre terrazas';
  const floorLevel=zone?.levels[Math.floor(state.z-zone.z0)*zone.width+Math.floor(state.x-zone.x0)];
  $('objective').textContent=room?'Explora el interior.':next.length?'Conexiones · '+next.map(q=>q.title).join(' · '):
    zone?'Viajes desde el desembarco':'Sigue el sendero por la ladera.';
  $('status').textContent=(zone?'Cota '+floorLevel+' · ':'')+'Zonas visitadas '+state.visited.length+' / '+zones.length;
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
  camera.lookAt(point);renderer.render(scene,camera);
  elapsedSave+=dt;
  if(elapsedSave>3){save();elapsedSave=0;}
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
