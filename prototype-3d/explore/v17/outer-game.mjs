import {makeDaylight} from 'ionia-daylight';
import * as region from 'outer-terrain';
const models={"Mel Medarda":"mel","Kennen": "kennen", "Irelia": "irelia", "Zed": "zed", "Akali": "akali", "Shen": "shen", "Riven": "riven"};
let busyModels=0;
const npcDoors=new Map();
import * as T from 'three';
import {GLTFLoader} from 'gltfloader';
import {viajeroMarcha} from 'outer-hero-motion';
import {zones,zoneAt,byKey,worldPoint,seams,spawn,stand,canCross,heightAt,classify,nearestFloor,harbors} from 'outer-terrain';
import {buildIsland,colors} from 'outer-visual';
import {rooms,roomFloor,interiorAccess,approach,dojoId} from 'ionia-interiors';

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

const scene=new T.Scene(),camera=new T.PerspectiveCamera(44,innerWidth/innerHeight,.08,660);
const renderer=new T.WebGLRenderer({antialias:true});
renderer.setPixelRatio(Math.min(devicePixelRatio,1.5));
renderer.setSize(innerWidth,innerHeight);
document.body.prepend(renderer.domElement);
const world=new T.Group(),interior=new T.Group(),hero=new T.Group();
scene.add(world,interior,hero);
const material=buildIsland(T,world);
const daylight=makeDaylight(T,scene,world,renderer,region);

const cube=new T.BoxGeometry();
function box(group,x,y,z,w,h,d,color){
  const mesh=new T.Mesh(cube,material(color));
  mesh.position.set(x,y,z);mesh.scale.set(w,h,d);group.add(mesh);return mesh;
}
const defaultRoom=new T.Group();
interior.add(defaultRoom);
box(defaultRoom,0,-.18,0,10,.36,9,0xa9a59a);
box(defaultRoom,0,1.4,-4.5,10,2.8,.35,0x878a80);
for(const s of [-1,1]) box(defaultRoom,s*5,1.4,0,.35,2.8,9,0x8e9086);
box(defaultRoom,3,.44,-2,2.3,.88,1.4,0x838071);
function floor(x,z) {
  if(!state.room)return stand(x,z);
  const plan=rooms[state.room.id];
  if(plan)return roomFloor(plan,x,z);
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
    ...(port==='21'?[['Puerto Oriental · Noxus',()=>{save();expedition.travel('noxus');}]]:[]),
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
const roomAccess=interiorAccess(T,interior,defaultRoom,box,addTarget,teleport,()=>state.room);
for(const zone of zones) {
  const spot=({5:[52.5,80.5],7:[18.5,39.0],20:[37.5,14.5]})[zone.id];
  if(spot)zone.actors.push({map:zone.key,name:'Mel Medarda',x:spot[0],z:spot[1],lines:['…']});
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
    npcDoors.set(portal.targetMap,p);
    const inside=zone.actors.filter(a=>a.map===portal.targetMap);
    const title=rooms[portal.targetMap]?.name??portal.displayName?.replace(/^Entrar: /i,'')??'Interior';
    addTarget(title,...p,()=>{
      if(rooms[portal.targetMap])roomAccess.enter(portal.targetMap,portal.targetSpawn,p,undefined,title);
      else teleport(0,3.55,{name:title,id:portal.targetMap,out:p});
      for(const actor of interiorActors) actor.mesh.visible=actor.room===portal.targetMap;
    });
    let count=0;
    for(const a of inside){
      const plan=rooms[portal.targetMap];
      const position=plan?approach(plan,a.x,a.z):[count++*1.7-1,-1];
      if(!position)continue;
      const mesh=marker(interior,position[0],0,position[1]);
      mesh.visible=false;
      addTarget(a.name,...position,()=>dialogue(a.name,a.lines.length?a.lines:[title]),{room:portal.targetMap,mesh,phase:targets.length});
    }
  }
}
const enclosure=zones.find(q=>q.id===15);
const dojoDoor=nearestFloor(...worldPoint(enclosure,32.5,14.55),2.75,(x,z)=>zoneAt(x,z)===enclosure);
if(dojoDoor)addTarget('Entrar en el dojo',...dojoDoor,()=>roomAccess.enter(dojoId,'from_outside',dojoDoor));
const interiorActors=targets.filter(t=>t.room&&t.mesh);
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
if(expedition?.arrival?.startsWith('jo:')){
  const destination=zones.find(q=>q.id===Number(expedition.arrival.slice(3)));
  if(destination){
    const local=destination.spawns.from_previous??destination.spawns.from_coast??
      destination.spawns.from_wanderers??destination.spawns.draft_entry??Object.values(destination.spawns)[0];
    const p=local&&nearestFloor(...worldPoint(destination,...local),15,(x,z)=>zoneAt(x,z)===destination);
    if(p){[state.x,state.z]=p;state.room=null;}
  }
}
const exits={name:'Salir',x:0,z:3.85,act:()=>teleport(...state.room.out)};
let nearby=null;

const order=[14,15,16,17,19,18,20,21];
function routesFrom(zone) {
  return seams.flatMap(({a,b})=>a.zone===zone?[b.zone]:b.zone===zone?[a.zone]:[]);
}
const mount=new T.Group();hero.add(mount);
const bytes=globalThis.vastayaHeroBytes;
const loader=new GLTFLoader();
prepareChampions(state.room?.id??null);
const gltf=await (bytes?loader.parseAsync(bytes,''):loader.loadAsync('../assets/characters/protagonista.glb'));
const raw=gltf.scene,bounds=new T.Box3().setFromObject(raw,true);
const size=bounds.getSize(new T.Vector3()),center=bounds.getCenter(new T.Vector3());
raw.position.set(-center.x,-bounds.min.y,-center.z);mount.add(raw);raw.traverse(o=>{if(o.isMesh)o.castShadow=true});
mount.scale.setScalar(1.66/size.y);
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
  if(expedition?.atlas){keys.clear();return expedition.atlas();}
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




function prepareChampions(room){
 let nearest=null,best=Infinity;
 for(const t of targets){
  if(!t.mesh||!models[t.name]||t.animateNpc)continue;
  // Keep the NPC visible and interactive while its model is loading.
  if(t.started||busyModels>=2||performance.now()<(t.retryAt||0))continue;
  const door=t.room!==room&&room===null?npcDoors.get(t.room):null;
  if(t.room!==room&&!door)continue;
  const [x,z]=door||[t.x,t.z];
  const distance=Math.hypot(state.x-x,state.z-z);
  if(distance>(door?10:38))continue;
  const score=distance+(door?16:0);
  if(score<best){nearest=t;best=score;}
 }
 if(!nearest)return;
 const t=nearest;busyModels++;
 loadNpc(t,t.mesh,models[t.name]).catch(error=>{
  t.started=false;t.retryAt=performance.now()+8000;console.error(t.name,error);
 }).finally(()=>busyModels--);
}
async function loadNpc(t,group,key){
 t.started=true;
 const buffer=await parent.getChampion(key);
 const glb=await new GLTFLoader().parseAsync(new Uint8Array(new Uint8Array(buffer)).buffer,'');
 const model=glb.scene;
 const mixer=new T.AnimationMixer(model);
 const hide=/^(Mushroom|Harmonica|Joke|Wolverine|cane|Azakana|Sushi|Fish|Instrument|IvernApple_Mat|Ivern_Wall_Of_Grass|IvernSquirrel_mat|Coin|Yasuo_Instrument_Mat|Bird|mask$)|smear|_blur|_fish_|^blades$/i;
 model.traverse(o=>{
  if(!o.isMesh)return;
  if((key==='yone'&&o.material.name==='Sheath')||(key==='gnar'&&/Boomerang|Weapon/i.test(o.material.name))||hide.test(o.material.name)&&!(key==='jhin'))o.visible=false;
  if(key==='irelia'){o.material.transparent=false;o.material.alphaTest=.45;o.material.depthWrite=true;o.material.needsUpdate=true;}
  if(key==='yone'&&o.material.name==='GhostKatana'){
   const geo=o.geometry,joints=geo.attributes.skinIndex,ids=geo.index.array,kept=[];
   for(let j=0;j<ids.length;j+=3){
    if(/^Tassle/i.test(o.skeleton.bones[joints.getX(ids[j])].name))continue;
    kept.push(ids[j],ids[j+1],ids[j+2]);
   }
   geo.setIndex(kept);
  }
  o.frustumCulled=false;
 });
 const preferred={irelia:'Idle1_First',maestro_yi:'Idle2_raw',lee_sin:'Idle_Active',samira:'idle_gun',ahri:'Idle1_Base1'};
 const rest=glb.animations.find(c=>c.name===preferred[key])||glb.animations.find(c=>/^(raw_)?idle_?[01]?(_(base|raw|loop|first|var0))?$/i.test(c.name))||glb.animations.find(c=>/^idle/i.test(c.name));
 if(!rest)throw Error('Reposo '+key);
 const idle=mixer.clipAction(rest);idle.play();mixer.update(.02);
 model.updateMatrixWorld(true);
 const ys=[],point=new T.Vector3();
 model.traverseVisible(o=>{
  if(!o.isMesh)return;
  o.skeleton?.update();
  for(let i=0;i<o.geometry.attributes.position.count;i++){
   o.getVertexPosition(i,point).applyMatrix4(o.matrixWorld);
   if(Number.isFinite(point.y))ys.push(point.y);
  }
 });
 ys.sort((a,b)=>a-b);
 const low=ys[Math.floor(ys.length*.012)],high=ys[Math.floor(ys.length*.985)];
 const h=high-low;
 if(!(h>0&&Number.isFinite(h)))throw Error(key);
 const ratio=({teemo:1.13,lulu:1.15,tristana:1.15,poppy:1.28,kennen:1.12,ziggs:1.23,veigar:1.32,gnar:1.12,corki:1.45,rumble:1.95,kled:1.87,sett:2.08,darius:2.14,ivern:2.55,wukong:1.68,jhin:1.93,irelia:1.77,maestro_yi:1.98,yone:1.95,swain:1.96})[key]||1.82;
 const factor=ratio*0.89/h;
 const pivot=new T.Group();pivot.scale.setScalar(factor);pivot.position.y=-low*factor-0;
 pivot.add(model);group.clear();group.add(pivot);
 const stride=key==='ziggs'&&glb.animations.find(c=>/^(walk|run|run_base|raw_run|raw_run_1)$/i.test(c.name));
 const walk=stride?mixer.clipAction(stride):idle;
 t.anim=idle;
 t.animateNpc=(dt,stop,patrol)=>{
  const next=patrol&&!stop?walk:idle;
  if(next!==t.anim){t.anim.fadeOut(.22);next.reset().fadeIn(.22).play();t.anim=next;}
  next.timeScale=next===idle ? .78 : .62;
  mixer.update(dt);
 };




 group.userData.champion=key;
}
function tickNpc(t,group,dt,stop){
 const key=models[t.name];
 if(!key)return;

 t.animateNpc?.(dt,stop,false);
}

function frame(now){
  if(!expedition?.menuOpen)fieldCombat.stop();
    if(expedition?.menuOpen){keys.clear();jumpQueued=false;last=now;if(parent.runaterraArena?.visual.units.length){fieldCombat.tick(now);}else fieldCombat.stop();lastPad=Array.from(navigator.getGamepads?.()??[]).find(Boolean)?.buttons.map(b=>b.pressed)??[];requestAnimationFrame(frame);return;}
  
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
      if(edge(9)){if(expedition?.openMenu)expedition.openMenu();else openAtlas();}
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
  prepareChampions(room);
  roomAccess.sync(room);
  for(const t of targets){
    if(t.mesh&&t.room)t.mesh.visible=t.room===room;
    if(t.room!==room)continue;
    if(t.mesh&&models[t.name])t.mesh.visible=true;
    if(t.mesh)tickNpc(t,t.mesh,dt,paused);
    let x=t.x,z=t.z;
    if(t.mesh&&!paused){
      const tick=now*.001;
      const a=models[t.name]?x:x+.28*Math.sin(tick+t.phase),b=models[t.name]?z:z+.22*Math.cos(tick+t.phase);
      if(Number.isFinite(floor(a,b))){x=a;z=b;}
      t.mesh.position.set(x,t.room?floor(x,z):heightAt(x,z),z);
      t.mesh.rotation.y=models[t.name]?0:tick+t.phase;
    }
    const d=Math.hypot(state.x-x,state.z-z);
    if(d<best){best=d;nearby=t;}
  }
  if(room&&!rooms[room]&&Math.hypot(state.x-exits.x,state.z-exits.z)<1.9)nearby=exits;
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
  daylight.arm(offset,yaw,room);
  if(!room)for(let t=.25;t<1;t+=.15){
    const x=state.x+offset.x*t,z=state.z+offset.z*t;
    const kind=classify(x,z).kind;
    const cover=kind==='house'?5.3:kind==='trees'?4.1:kind==='cliff'||kind==='rock'||kind==='ridge'?.85:0;
    offset.y=Math.max(offset.y,Math.min(11,(heightAt(x,z)+cover-point.y)/t));
  }
  camera.position.copy(point).add(offset);
  camera.lookAt(point);daylight.step(dt,state.x,height,state.z,room);renderer.render(scene,camera);
  elapsedSave+=dt;
  if(elapsedSave>3){save();elapsedSave=0;}
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);



window.runaterraMenuHooks={clear:()=>{keys.clear();jumpQueued=false;},save:()=>{try{localStorage.setItem('ecos-3d-storage-probe','1');localStorage.removeItem('ecos-3d-storage-probe');save();return localStorage.getItem(storageKey)!==null;}catch{return false}}};

window.runaterraMenuHooks.npcs=()=>targets.filter(t=>t.mesh&&models[t.name]).map(t=>({name:t.name,loaded:!!t.animateNpc,visible:t.mesh.visible,x:t.x,z:t.z,room:t.room??null}));


/* COMBAT_V16 */
const fieldCombat=createFieldCombat({T,GLTFLoader,renderer,hero,context:()=>{const fromInterior=!!state.room,out=fromInterior?(state.room?.out||spawn):[state.x,state.z],rice=false,outer=world,inner=interior,npcs=targets.filter(t=>t.mesh).map(t=>t.mesh);return {scene:scene,origin:{x:out[0],z:out[1]},fallbacks:[],scale:1,yaw,fromInterior,label:"outer",toWorld:(x,z,y)=>new T.Vector3(x,y,z),activate:()=>{const w=outer.visible,i=inner?.visible,vis=npcs.map(o=>[o,o.visible]);if(fromInterior){outer.visible=true;if(inner)inner.visible=false;}for(const o of npcs)o.visible=false;return ()=>{outer.visible=w;if(inner)inner.visible=i;for(const [o,v] of vis)o.visible=v;if(fromInterior)renderer.render(scene,camera);};}}},ground:stand,cross:(x,z,a,b)=>canCross(x,z,a,b)});
window.runaterraMenuHooks.stopField=()=>fieldCombat.stop();
window.runaterraMenuHooks.playFieldAction=e=>fieldCombat.play(e);
window.runaterraMenuHooks.fieldActionStatus=e=>fieldCombat.status(e);
