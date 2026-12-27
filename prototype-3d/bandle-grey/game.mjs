import * as valley from './gnar.mjs';
import * as T from 'three';
import {GLTFLoader} from 'gltfloader';
import {areas,areaAt,ground,surface,buildings,spawn,zones,city,clearing,forest,hangar,summit,
  gnarArea,routeAt,connections,zoneAt,tileAt,canCross,exitPoint,landing} from './map.mjs';
import {drawRegion} from './region-visual.mjs';
import {viajeroMarcha} from './hero-motion.mjs';
import {initial,flag,setFlag,apply,give,matches,startQuest,finishQuest,objective} from './campaign.mjs';
import content from './data.mjs';

const $ = id=>document.getElementById(id);
const expedition=window.parent!==window?window.parent.runaterraExploration:null;
const saveKey=expedition?'ecos-explore-bandle':'ecos-bandle-grey-v5';
addEventListener('error',()=>{$('error').hidden=false;$('error').textContent='Se ha interrumpido la vista 3D. Vuelve a abrir la versión y comprueba que WebGL está activo.';});
let state=initial();
try {state=JSON.parse(localStorage.getItem(saveKey)) ?? state;} catch {}
if(expedition?.arrival==='summit') {
  [state.x,state.z]=exitPoint;state.room=null;state.landed=true;
}
const explorationGates=new Set([...connections.map(c=>c.flag).filter(Boolean),...buildings.map(b=>b.gate).filter(Boolean)]);
const has=id=>Boolean(expedition&&explorationGates.has(id))||flag(state,id);
const set=(id,value)=>setFlag(state,id,value);
function persist() { try {localStorage.setItem(saveKey,JSON.stringify(state));} catch {} }
const scene=new T.Scene(), camera=new T.PerspectiveCamera(54,innerWidth/innerHeight,.1,330);
scene.background=new T.Color(0x89939b);
scene.fog=new T.FogExp2(0x89939b,.009);
const renderer=new T.WebGLRenderer({antialias:true});
renderer.setPixelRatio(Math.min(devicePixelRatio,1.65));
renderer.setSize(innerWidth,innerHeight);
document.body.prepend(renderer.domElement);
scene.add(new T.HemisphereLight(0xe4edf4,0x535960,2.4));
const sun=new T.DirectionalLight(0xffefd7,2.1);
sun.position.set(-20,48,30); scene.add(sun);
const world=new T.Group(), interiors=new T.Group(), hero=new T.Group();
scene.add(world,interiors,hero);
const materials=new Map();
function material(color) {
  if(!materials.has(color)) materials.set(color,new T.MeshStandardMaterial({color,roughness:.92}));
  return materials.get(color);
}
const cube=new T.BoxGeometry();
function box(group,x,y,z,w,h,d,color) {
  const mesh=new T.Mesh(cube,material(color));
  mesh.position.set(x,y,z);mesh.scale.set(w,h,d);group.add(mesh);return mesh;
}
const portal=drawRegion(T,world,material,box);
valley.drawValley(T,world,material,box);
box(world,30,28.75,-242,28,.5,24,0x9ca39a);
const barriers=connections.filter(c=>c.flag).map(c=>{
  const [x,z]=c.a, span=c.width*2+.3;
  const mesh=box(world,x,.8,z,c.side===0?span:.42,1.6,c.side===1?span:.42,0x9a8465);
  return {x,z,id:c.flag,mesh};
});
function inGrass(x,z) {
  if(areaAt(x,z)===gnarArea) return valley.tileAt(valley.cell(x,z)).grass;
  const zone=zoneAt(x,z);
  return !!zone&&tileAt(zone,x,z).grass;
}
function playable(x,z) {
  if(state.room==='corki-room') {
    const workbench=Math.abs(x-3)<2.25&&Math.abs(z+3.4)<.9;
    return Math.abs(x)<10.3&&Math.abs(z)<7.4&&!workbench?0:Infinity;
  }
  if(state.room) return Math.abs(x)<5.6&&Math.abs(z)<4.6?0:Infinity;
  return surface(x,z,has);
}
function nearbyFloor(x,z) {
  const fits=(x,z)=>[[0,0],[.26,0],[-.26,0],[0,.26],[0,-.26]]
    .every(([dx,dz])=>Number.isFinite(surface(x+dx,z+dz,()=>true)));
  if(fits(x,z)) return [x,z];
  for(let r=.3;r<=4;r+=.3) for(let i=0;i<16;i++) {
    const a=i*Math.PI/8,p=[x+r*Math.cos(a),z+r*Math.sin(a)];
    if(fits(...p)) return p;
  }
  return [x,z];
}
function stand(x,z) {
  const heights=[[0,0],[.26,0],[-.26,0],[0,.26],[0,-.26]].map(([dx,dz])=>playable(x+dx,z+dz));
  return heights.some(h=>!Number.isFinite(h)) ? Infinity : heights[0];
}

function panel(title,body,options) {
  $('heading').textContent=title;
  $('copy').replaceChildren();
  if(typeof body==='string') {
    for(const text of body.split('\n')) {const p=document.createElement('p');p.textContent=text;$('copy').append(p);}
  } else $('copy').append(body);
  $('choices').replaceChildren(...options.map(([label,action,disabled])=>{
    const button=document.createElement('button');button.textContent=label;button.disabled=!!disabled;button.onclick=action;return button;
  }));
  keys.clear();
  if(!$('panel').open) $('panel').showModal();
}
function close() { $('panel').close();persist(); }
$('panel').addEventListener('cancel',e=>e.preventDefault());
function speak(id,done=close,fallback='') {
  const d=content.dialogues[id];
  if(!d) return panel('Bandle',fallback||id,[['Continuar',done]]);
  function show(nodeId,i=0) {
    const n=d.nodos.find(item=>item.id===nodeId);
    if(!n) return done();
    const lines=n.lineas ?? [];
    const finish=next=>{
      apply(state,n.acciones);
      persist();
      if(next) show(next); else done();
    };
    const options=i<lines.length-1 ? [['Continuar',()=>show(nodeId,i+1)]] :
      (n.opciones?.map(o=>[o.texto,()=>finish(o.siguienteNodoId)]) ?? [['Continuar',()=>finish(n.siguienteNodoId)]]);
    panel(n.interlocutor||'Bandle',lines[i]||'',options);
  }
  show(d.nodoInicialId);
}
function quest(id) {
  const q=content.quests[id], stage=state.quests[id];
  const dialogue=q.dialogues?.[{active:'active',ready:'ready',completed:'completed'}[stage] ?? 'start'];
  speak(dialogue,()=>{
    if(!stage) startQuest(state,id);
    else if(stage==='ready') finishQuest(state,id);
    close();
  },q.description);
}
function runDuel(id,actor) {
  const duel=content.duels[id];
  if(!duel) return;
  if(has('duel:'+id+':won')) return speak(duel.dialogoVictoriaId);
  speak(duel.dialogoInicioId,()=>{
    if(id==='kennen-portal-boss') set('story:kennen-portal-activated');
    battle(duel.entrenador||actor,18+(duel.equipo?.[0]?.maestria ?? 1)*7,()=>{
      set('duel:'+id+':won');apply(state,duel.accionesVictoria);
      give(state,{gold:duel.recompensaOro??0}); persist();
      speak(duel.dialogoVictoriaId);
    });
  });
}
function battle(name,maximum,win,link=false) {
  let hp=62,enemy=maximum,turn=0;
  function show(log='Elige una acción.') {
    const info=document.createElement('div');
    for(const [label,value,max] of [['Tu Eco',hp,62],[name,enemy,maximum]]) {
      const row=document.createElement('p');row.textContent=label+' · '+value+'/'+max;
      const bar=document.createElement('progress');bar.max=max;bar.value=value;info.append(row,bar);
    }
    const p=document.createElement('p');p.textContent=log;info.append(p);
    function round(damage,defend=false) {
      enemy=Math.max(0,enemy-damage);
      if(!enemy) {
        if(link) {enemy=maximum;hp=62;return show('El Eco se dispersa. Vuelve a debilitarlo y usa el Vinculador.');}
        return win();
      }
      const hit=defend?3:7+(turn%3);
      hp=Math.max(0,hp-hit);turn++;
      if(!hp) return panel('Derrota','Tu Eco necesita recuperarse.',[['Reintentar',()=>battle(name,maximum,win,link)],['Volver al mapa',close]]);
      show(defend?('Te defiendes. Pierdes '+hit+' de vida.'):('Infliges '+damage+' de daño. Tu Eco pierde '+hit+' de vida.'));
    }
    const buttons=[['Atacar',()=>round(13)],['Defender',()=>round(0,true)],['Retirarse',close]];
    if(has('story:type-tutorial-seen')) buttons.unshift(['Ataque de afinidad',()=>round(16)]);
    if(link) buttons.unshift(['Usar Vinculador',()=>{if(enemy<=maximum*.46) win(); else round(0); }]);
    if(state.items['minor-healing-potion']) buttons.push(['Poción',()=>{
      give(state,{items:{'minor-healing-potion':-1}});hp=Math.min(62,hp+25);persist();round(0);
    }]);
    panel(name,info,buttons);
  }
  show();
}
const shopItems={
 'minor-healing-potion':'Poción pequeña','amplifying-tome':'Tomo amplificador','sapphire-crystal':'Cristal de zafiro',
 'long-sword':'Espada larga',dagger:'Daga','ruby-crystal':'Cristal de rubí','cloth-armor':'Armadura de tela',
 'null-magic-mantle':'Manto de anulación','agility-cloak':'Capa de agilidad','glowing-mote':'Mota brillante'
};
function shop(mode='main') {
  const buttons=[['Cerrar',close]];
  if(mode==='buy') for(const {itemId,price} of content.shop.entries) buttons.push([
    shopItems[itemId]+' · '+price,()=>{give(state,{gold:-price,items:{[itemId]:1}});persist();shop('buy');},state.gold<price
  ]);
  if(mode==='main') buttons.unshift(['Comprar',()=>shop('buy')],['Fabricar',()=>shop('craft')]);
  if(mode==='craft') {
    for(const recipe of content.recipes.filter(r=>state.recipes.includes(r.id))) {
      const {resultItemId:item,name,ingredients,goldCost,resultQuantity}=recipe;
      buttons.unshift([
      name+' · '+ingredients.map(({itemId,quantity})=>quantity+' '+shopItems[itemId]).join(' + ')+' · '+goldCost+' oro',()=>{
        const items=Object.fromEntries(ingredients.map(({itemId,quantity})=>[itemId,-quantity]));
        give(state,{gold:-goldCost,items:{...items,[item]:resultQuantity}});
        if(item==='lost-chapter' && state.quests['corki-first-epic']==='active') state.quests['corki-first-epic']='ready';
        persist();shop('craft');
      }, state.gold<goldCost || ingredients.some(({itemId,quantity})=>(state.items[itemId]??0)<quantity)
      ]);
    }
  }
  panel(content.shop.name,'Oro · '+state.gold,buttons);
}

const targets=[];
function target(name,x,z,act,{room=null,available=()=>true,marker=false,absolute=false,explore=false}={}) {
  if(!room&&!absolute) [x,z]=nearbyFloor(x,z);
  const t={name,x,z,act,room,available,marker,explore};
  if(marker) {
    const group=new T.Group();
    group.add(new T.Mesh(new T.CapsuleGeometry(.29,.48,3,8),material(0xb9a997)));
    const head=new T.Mesh(new T.SphereGeometry(.24,8,6),material(0xd0c8b7));head.position.y=.6;group.add(head);
    (room?interiors:world).add(group);t.mesh=group;
    t.phase=targets.length*1.6;
  }
  targets.push(t);return t;
}
function npc(ids,x,z,room=null,extra,absolute=false) {
  const list=ids.split(' ').map(id=>content.actors[id]).filter(Boolean);
  if(!list.length) return;
  const current=()=>list.find(actor=>(actor.condiciones??[]).every(c=>matches(state,c)));
  target(list[0].nombre,x,z,()=>{
    const actor=current();
    if(extra) return extra(actor);
    const service=actor.servicio;
    if(service?.tipo==='duelo') return runDuel(service.dueloId,actor.nombre);
    if(service?.tipo==='mision') return quest(service.misionId);
    if(service?.tipo==='tienda') return shop();
    const variant=actor.variantesDialogo?.find(v=>v.condiciones.every(c=>matches(state,c)));
    speak(variant?.dialogoId??actor.dialogoId,close,'El sendero continúa más adelante.');
  },{room,available:()=>!!current(),marker:true,absolute});
}
function roomTravel(id,x,z) {
  state.room=id;state.x=x;state.z=z;
  height=stand(x,z);jumping=null;persist();
}
for(const {name,x,z,id,gate,orientation=1} of buildings) {
  const door=[x,z];
  const outside=nearbyFloor(x,z+orientation*.8);
  target(name,...door,()=>{
    if(gate&&!has(gate)) {
      return id==='three-house'?speak('bandle-treehouse-closed'):
        panel('Casa de Veigar','Las marcas del bosque mantienen la entrada cerrada.',[['Volver',close]]);
    }
    roomTravel(id,0,id==='corki-room'?6.4:3.8);
  },{absolute:true,explore:true});
  target('Salir',0,id==='corki-room'?6.9:4.05,()=>roomTravel(null,...outside),{room:id,explore:true});
}
const cottage=new T.Group(), workshop=new T.Group();
interiors.add(cottage,workshop);
function roomShell(group,w,d,h) {
  box(group,0,-.25,0,w,.5,d,0x989d9d);
  box(group,0,h/2,-d/2,w,h,.45,0x697074);
  for(const side of [-1,1]) box(group,side*w/2,h/2,0,.4,h,d,0x697074);
}
roomShell(cottage,12,10,2.9);
roomShell(workshop,21,15.2,4.4);
box(workshop,3,.48,-3.4,4.5,.96,1.8,0x8e7c68);
box(workshop,-5,.25,-2,5,.5,2.4,0x73787b);
box(workshop,-5,.77,-2,1.2,.16,5.1,0x89857d);
box(workshop,7,.98,-6.7,3,1.96,.8,0x66696b);
npc('lulu-bandle-linker lulu-bandle-care',0,-1,'bandle_house_04');
npc('poppy-bandle',0,-1,'bandle_house_03');
npc('tristana-bandle',0,-1,'bandle_house_07',()=>speak('tristana-bandle-greeting',()=>{
  if(has('story:type-tutorial-seen')) return close();
  panel('Afinidades','La afinidad cambia la eficacia de un ataque. En esta prueba, el ataque de afinidad hace más daño que el básico.',[['Continuar',()=>{
    set('story:type-tutorial-pending',false);set('story:type-tutorial-seen');close();
  }]]);
}));
npc('teemo-bandle-resting',2,-1,'bandle_house_04');
npc('rumble-treehouse-first rumble-treehouse-after',0,-1,'three-house');
function placeNpc(zone,ids,extra,preferred) {
  const actor=content.actors[ids.split(' ')[0]];
  if(!actor) return;
  const point=preferred??zone.point(actor.x/32,actor.y/32);
  npc(ids,...nearbyFloor(...point),null,extra,true);
}
function place(zone,tile,name,act,options={}) {
  const p=nearbyFloor(...zone.point(...tile));
  return target(name,...p,act,{...options,absolute:true});
}
placeNpc(city,'teemo-bandle-ready teemo-bandle-after-briefing teemo-bandle-between-meetings teemo-bandle');
placeNpc(city,'bandle-rumble-return-messenger-upper');
for(const ids of [
  'bandle-north-guard-1','bandle-north-guard-2',
  'bandle-citizen-girl-gnar-after bandle-citizen-girl-gnar',
  'bandle-citizen-boy-gnar-after bandle-citizen-boy-gnar',
  'bandle-treehouse-guard','bandle-corki-passage-elder','bandle-storm-child'
]) placeNpc(city,ids);
place(city,[41.5,2.45],'Fin de la guía',()=>{
  set('story:bandle-storm-guide-done');speak('bandle-storm-guide-arrived');
},{available:()=>has('story:bandle-storm-guide-active')&&!has('story:bandle-storm-guide-done')});
const [caveX,caveZ]=valley.caveDoor;
// Rewards are at the ends of the marked branches. The main trail stays open.
for(const [id,title,tile,items,gold] of [
  ['mirador','Cristal de zafiro',[7.5,42.85],{'sapphire-crystal':1},0],
  ['puentes-oeste','Bolsa de oro',[3.45,28.5],{},150],
  ['terraza-oeste','Bolsa de oro',[5.55,20.5],{},150],
  ['recodo-oeste','Bolsa de oro',[7.5,35.65],{},70],
  ['fondo-sur','Bolsa de oro',[24.25,44.45],{},70],
  ['senda-baja','Manto de anulación',[15.5,41.8],{'null-magic-mantle':1},0]
]) {
  const [x,z]=valley.toWorld(...tile), y=valley.elevation(x,z), key='bandle3d:gnar-pickup:'+id;
  const pickup=new T.Mesh(new T.OctahedronGeometry(.32),material(gold?0xe2bb64:0x9dc6d2));
  pickup.position.set(x,y+.42,z);world.add(pickup);
  const marker=target('Recoger '+title,x,z,()=>{
    if(has(key)) return;
    give(state,{gold,items});set(key);persist();
    panel(title,gold?'Has recogido '+gold+' de oro.':'Objeto añadido al inventario.',[['Continuar',close]]);
  },{absolute:true,available:()=>!has(key)});
  marker.prop=pickup;
}
box(world,caveX,valley.elevation(caveX,caveZ)+1.4,caveZ-1.1,2.5,2.8,.65,0x45434a);
target('Cueva de Gnar',caveX,caveZ,()=>roomTravel('gnar_cave',0,3.8),{absolute:true,explore:true});
target('Salir al valle',0,4.05,()=>roomTravel(null,caveX,caveZ+.52),{room:'gnar_cave',explore:true});
npc('gnar-cave-raging gnar-cave-calm',0,-1,'gnar_cave');
placeNpc(summit,'kennen-portal-guardian kennen-portal-after');
npc('corki-hangar',0,-2.5,'corki-room');
npc('corki-hangar-apprentice',-4,-.8,'corki-room');
placeNpc(city,'runeterra-merchant-bandle',()=>shop());
placeNpc(forest,'kled-dark-forest kled-dark-forest-after');
placeNpc(forest,'otter-merchant-lost',()=>{
  speak(has('story:merchant-following')?'dark-forest-merchant-following':'dark-forest-merchant-found',()=>{
    follower.x=state.x;follower.z=state.z;trail.length=0;close();
  });
});
for(const id of ['dark-forest-trainer-01','dark-forest-trainer-02','dark-forest-trainer-03','veigar-seal-guardian']) placeNpc(forest,id);
placeNpc(summit,'portal-mountains-trainer-01');
npc('veigar-house-reveal veigar-house-after',0,-1,'veigar-room');
for(let i=1;i<=3;i++) {
  const id='gnar-valley-trainer-0'+i,actor=content.actors[id];
  const [x,z]=valley.toWorld(actor.x/32,actor.y/32);
  npc(id,x,z,null,undefined,true);
}
for(const actor of Object.values(content.actors).filter(a=>a.mapaId==='bandle_village'&&/^bandle-(citizen|fauna)-.*-01$/.test(a.id))) placeNpc(city,actor.id);
const trail=[];
const merchant=content.actors['otter-merchant-lost'];
const follower=target('Mercader',...(has('story:merchant-following')&&!state.room?[state.x,state.z]:forest.point(merchant.x/32,merchant.y/32)),()=>speak('dark-forest-merchant-following'),{absolute:true,marker:true,available:()=>has('story:merchant-following')&&!has('story:merchant-rescued')});
place(clearing,[19.8,12.6],'Resonancia de Teemo',()=>{
  panel('Resonancia de Teemo','Una resonancia toma forma en el centro del claro y se vincula contigo.',[['Continuar',()=>{
    set('story:first-echo-pending',false);set('story:first-echo-linked');close();
  }]]);
},{available:()=>has('story:lulu-helped-teemo')&&!has('story:first-echo-linked')});
place(clearing,[15,10.5],'Eco salvaje',()=>battle('Eco salvaje',40,()=>{
  set('story:first-conventional-echo-linked');state.quests['bandle-first-link']='ready';
  if(state.items['echo-linker-hextech']) give(state,{items:{'echo-linker-hextech':-1}});
  panel('Vínculo establecido','Regresa con Lulu para contarle cómo ha respondido el Vinculador.',[['Continuar',close]]);
},true),{available:()=>state.quests['bandle-first-link']==='active',marker:true});
place(forest,[20.9,22.7],'Recolectora',()=>speak(state.quests['plans-bandle-glass-mirror']==='active'?'plans-bandle-glass-mirror-witness':'plans-bandle-lens-keeper-idle'),{marker:true});
place(forest,[14.4,37.1],'Primera marca',()=>panel('Una marca en el bosque','La inscripción responde a tus Ecos.',[['Activar',()=>{set('secret:veigar-trials-started');close();}]]));
place(forest,[21.9,16.9],'Última marca',()=>{
  if(!has('secret:veigar-combat')) return panel('Sello de Veigar','La resonancia distorsionada mantiene el sello cerrado.',[['Continuar',close]]);
  set('secret:veigar-rune');set('secret:veigar-door-open');persist();
  speak('veigar-house-reveal');
});
place(city,[38,33],'Santuario de Soraka',()=>speak('soraka-sanctuary-prayer'));
for(const g of barriers) {
  const c=connections.find(c=>c.flag===g.id&&c.a[0]===g.x&&c.a[1]===g.z);
  const towards=c.a.map((v,i)=>v+(v-c.b[i])*.075);
  target('Paso cerrado',...towards,()=>speak(
    g.id==='story:kennen-window-open'?'bandle-north-guard-closed':
      g.id==='story:corki-east-passage-open'?'bandle-corki-passage-blocked':'Habla con Teemo antes de salir a las rutas.'
  ),{available:()=>!has(g.id),absolute:true});
}
const rewards={
  ruby:['ruby-crystal','Cristal de rubí'],sapphire:['sapphire-crystal','Cristal de zafiro'],
  sword:['long-sword','Espada larga'],pocion:['minor-healing-potion','Poción pequeña']
};
for(const zone of zones) for(const entry of zone.pickups) {
  const item=Object.keys(rewards).find(type=>entry.name.includes(type));
  const [itemId,title]=rewards[item]??[null,'Bolsa de oro'];
  const gold=itemId?0:entry.gold??30,key='bandle3d:pickup:'+entry.name;
  const marker=place(zone,[entry.x/32,entry.y/32],'Recoger '+title,()=>{
    give(state,{gold,items:itemId?{[itemId]:1}:{}});
    set(key);persist();panel(title,gold?'Has recogido '+gold+' de oro.':'Objeto añadido al inventario.',[['Continuar',close]]);
  },{available:()=>!has(key)});
  const prop=new T.Mesh(new T.OctahedronGeometry(.28),material(gold?0xe2bb64:0x9dc6d2));
  prop.position.set(marker.x,surface(marker.x,marker.z,()=>true)+.35,marker.z);
  world.add(prop);marker.prop=prop;
}
target('Portal a Jonia',...exitPoint,()=>{
  if(expedition){persist();return expedition.travel('koeshin');}
  if(!has('duel:kennen-portal-boss:won')||!has('story:kennen-portal-activated')) {
    return panel('Portal a Jonia','Resuelve el encuentro con Kennen antes de cruzar.',[['Volver',close]]);
  }
  set('bandle3d:complete');roomTravel(null,...landing);close();
  panel('Jonia · Koeshin','Has cruzado el portal con Kennen y completado el recorrido de Bandle.',[['Continuar',close]]);
},{absolute:true,explore:true});
target('Portal de regreso',...landing,()=>roomTravel(null,...exitPoint),{absolute:true,available:()=>has('bandle3d:complete')});

const keys=new Set();
let nearby=null,yaw=0,height=0,jumping=null,jumpQueued=false,fall=state.landed?0:3.1,loaded=false;
let heat=0,overheated=false,grassTravel=0;
let overlookTime=0;
let freeCamera=false,manualCamera=0,movementYaw=0,wasMoving=false;
let lastPad=[];
const startHeight=stand(state.x,state.z);
if(!Number.isFinite(startHeight)) {state.x=spawn[0];state.z=spawn[1];state.room=null;}
height=stand(state.x,state.z);
const point=new T.Vector3(),offset=new T.Vector3();
const mini=$('minimap').getContext('2d');
const project=(x,z)=>[20+(x+136)*.365,8+(z+254)*.365];
const mapBackdrop=document.createElement('canvas');
mapBackdrop.width=160;mapBackdrop.height=160;
let mapFlags='';
function drawMapBackdrop(ctx) {
  ctx.fillStyle='#242b33';ctx.fillRect(0,0,160,160);
  for(const zone of zones) {
    for(let row=0;row<zone.height;row+=2) for(let col=0;col<zone.width;col+=2) {
      const [x,z]=zone.point(col+.5,row+.5),tile=tileAt(zone,x,z);
      ctx.fillStyle=tile.solid?'#373e44':tile.grass?'#759474':'#778389';
      ctx.fillRect(...project(x,z),zone.step*.73,zone.step*.73);
    }
  }
  for(const c of connections) {
    ctx.fillStyle=c.flag&&!has(c.flag)?'#5f5143':'#ab9b88';
    ctx.beginPath();for(const p of c.corners) ctx.lineTo(...project(...p));ctx.closePath();ctx.fill();
  }
  for(let row=0;row<50;row++) for(let col=0;col<30;col++) {
    const [x,z]=valley.toWorld(col,row),tile=valley.tileAt(row*30+col);
    ctx.fillStyle=tile.solid?'#373e44':tile.grass?'#759474':tile.path?'#c2af93':'#778389';
    ctx.fillRect(...project(x,z),.84,.84);
  }
}
function mapDraw(goal) {
  const signature=connections.map(c=>!c.flag||has(c.flag)).join(',');
  if(signature!==mapFlags) {
    mapFlags=signature;
    drawMapBackdrop(mapBackdrop.getContext('2d'));
  }
  mini.drawImage(mapBackdrop,0,0);
  const old=goal.slice(1).join(',');
  const named={'-12,18':'Casa de Lulu','-19,18':'Casa de Poppy','19,18':'Casa de Tristana','18,-3':'Casa del árbol',
     '5,13':'Teemo','22,8':'Mensajero de Bandle','0,68':'Resonancia de Teemo','-11,60':'Eco salvaje','4,-72':'Kennen','4,-79':'Portal a Jonia'};
  const mark=targets.find(t=>t.name===named[old]&&t.room===null&&t.available());
  const destination=old==='105,0'?valley.caveDoor:mark?[mark.x,mark.z]:has('bandle3d:complete')?landing:spawn;
  for(const [p,r,color] of [[destination,3.8,'#ffe7a4'],[[state.x,state.z],2.7,'#fff']]) {
    const [mx,my]=project(...p);
    mini.fillStyle=color;mini.beginPath();mini.arc(mx,my,r,0,Math.PI*2);mini.fill();
  }
}
function interact() { if(nearby&&!$('panel').open&&!fall&&loaded) nearby.act(); }
$('interact').onclick=interact;
$('reset').onclick=()=>panel('Reiniciar partida','Volverás a la caída inicial y perderás el progreso de esta versión.',[
  ['Cancelar',close],['Reiniciar',()=>{try{localStorage.removeItem(saveKey);}catch{} location.reload();}]
]);
const controls=new Set(['w','a','s','d','arrowup','arrowdown','arrowleft','arrowright','shift',' ','e']);
addEventListener('keydown',e=>{
  const k=e.key.toLowerCase();
  if(k==='c'&&!e.repeat&&!$('panel').open) {freeCamera=!freeCamera;return;}
  if($('panel').open||!controls.has(k)) return;
  e.preventDefault();keys.add(k);
  if(!e.repeat&&k==='e') interact();
  if(!e.repeat&&k===' ') jumpQueued=true;
});
addEventListener('keyup',e=>keys.delete(e.key.toLowerCase()));
addEventListener('blur',()=>keys.clear());
for(const button of document.querySelectorAll('[data-key]')) {
  const k=button.dataset.key;
  button.onpointerdown=e=>{button.setPointerCapture(e.pointerId);keys.add(k);if(k===' ') jumpQueued=true;};
  for(const event of ['pointerup','pointercancel','lostpointercapture']) button.addEventListener(event,()=>keys.delete(k));
}
renderer.domElement.onpointerdown=e=>renderer.domElement.setPointerCapture(e.pointerId);
renderer.domElement.onpointermove=e=>{if(renderer.domElement.hasPointerCapture(e.pointerId)){yaw-=e.movementX*.006;manualCamera=2.2;}};
addEventListener('resize',()=>{renderer.setSize(innerWidth,innerHeight);camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();});

let animate=()=>{};
const asset=globalThis.bandleHeroBytes ?? '../assets/characters/protagonista.glb';
const gltf=await (typeof asset==='string' ? new GLTFLoader().loadAsync(asset) : new GLTFLoader().parseAsync(asset,''));
const raw=gltf.scene, fit=new T.Group();
const bounds=new T.Box3().setFromObject(raw,true), size=bounds.getSize(new T.Vector3()), center=bounds.getCenter(new T.Vector3());
raw.position.set(-center.x,-bounds.min.y,-center.z);
fit.scale.setScalar(1.86/size.y);fit.add(raw);hero.add(fit);
animate=viajeroMarcha(raw,hero);
loaded=true;
let last=performance.now(),clock=0,saveElapsed=0;
function frame(now) {
  const elapsed=(now-last)/1000,dt=Math.min(.045,elapsed);last=now;clock+=dt;
  const x0=state.x,z0=state.z;
  const pad=Array.from(navigator.getGamepads?.()??[]).find(Boolean);
  const axis=i=>Math.abs(pad?.axes[i]??0)>.19?pad.axes[i]:0;
  const pressed=i=>!!pad?.buttons[i]?.pressed;
  const edge=i=>pressed(i)&&!lastPad[i];
  if(!fall&&!state.room&&valley.lookout(state.x,state.z)&&areaAt(state.x,state.z)===gnarArea&&!has('bandle3d:gnar-lookout')) {
    overlookTime=4.5;
    set('bandle3d:gnar-lookout');persist();keys.clear();
  }
  overlookTime=Math.max(0,overlookTime-elapsed);
  const pause=$('panel').open||overlookTime>0;
  if(pad) {
    if(pause) {
      const buttons=[...$('choices').querySelectorAll('button:not(:disabled)')];
      const index=buttons.indexOf(document.activeElement);
      if(edge(12)||edge(14)) buttons[(index+buttons.length-1)%buttons.length]?.focus();
      if(edge(13)||edge(15)) buttons[(index+1)%buttons.length]?.focus();
      if(edge(0)) (buttons.includes(document.activeElement)?document.activeElement:buttons[0])?.click();
    } else {
      if(edge(0)) jumpQueued=true;
      if(edge(2)||edge(3)) interact();
      if(edge(10)) freeCamera=!freeCamera;
      if(axis(2)) {yaw-=axis(2)*dt*2.7;manualCamera=2.2;}
    }
    lastPad=pad.buttons.map(button=>button.pressed);
  } else lastPad=[];
  const run=(keys.has('shift')||pressed(1)||pressed(7))&&!overheated;
  manualCamera=Math.max(0,manualCamera-dt);
  const u=axis(0)+Number(keys.has('d')||keys.has('arrowright'))-Number(keys.has('a')||keys.has('arrowleft'));
  const v=axis(1)+Number(keys.has('s')||keys.has('arrowdown'))-Number(keys.has('w')||keys.has('arrowup'));
  const scale=(run?9.6:5.25)*dt/Math.max(1,Math.hypot(u,v));
  const moving=Math.hypot(u,v)>.18;
  if(!wasMoving||manualCamera||freeCamera) movementYaw=yaw;
  wasMoving=moving;
  const dx=(u*Math.cos(movementYaw)+v*Math.sin(movementYaw))*scale;
  const dz=(v*Math.cos(movementYaw)-u*Math.sin(movementYaw))*scale;
  if(fall>0) {
    fall=Math.max(0,fall-elapsed);
    height=36*(fall/3.1)**2;
    if(!fall) {
      state.landed=true;persist();
      panel('Claro del Portal','Has caído en Bandle. Sigue el sendero hasta la ciudad y busca a Lulu.',[['Levantarse',close]]);
    }
  } else if(!pause) {
    if(jumpQueued&&!jumping) jumping={t:0,d:.68,y:height};
    if(jumping) {
      jumping.t+=dt;
      const t=Math.min(1,jumping.t/jumping.d);
      height=jumping.y+1.65*4*t*(1-t);
      const h=stand(state.x+dx,state.z+dz);
      if((state.room||canCross(state.x,state.z,state.x+dx,state.z+dz))&&h<=height+.24 && h>=jumping.y-1.6) {
        state.x+=dx;state.z+=dz;
        if(t>.36&&h>=height-.16) {height=h;jumping=null;}
      }
      if(t>=1) {height=stand(state.x,state.z);jumping=null;}
    } else {
      for(const [a,b] of [[dx,0],[0,dz]]) {
        const h=stand(state.x+a,state.z+b);
        if((state.room||canCross(state.x,state.z,state.x+a,state.z+b))&&Number.isFinite(h)&&(Math.abs(h-height)<.53||(b>0&&height-h>1.25&&height-h<1.65))) {state.x+=a;state.z+=b;height=h;}
      }
    }
  }
  if(!pause) {
    heat=T.MathUtils.clamp(heat+(run&&Math.hypot(u,v)>0?17:-23)*dt,0,100);
    if(heat===100) overheated=true;
    if(heat<=24) overheated=false;
  }
  jumpQueued=false;
  const distance=Math.hypot(state.x-x0,state.z-z0);
  if(distance>.001) {
    const angle=Math.atan2(state.x-x0,state.z-z0)-hero.rotation.y;
    hero.rotation.y+=Math.atan2(Math.sin(angle),Math.cos(angle))*(1-Math.exp(-dt*20));
  }
  if(!freeCamera&&!manualCamera&&distance>.005) {
    const delta=hero.rotation.y-Math.PI-yaw;
    yaw+=Math.atan2(Math.sin(delta),Math.cos(delta))*(1-Math.exp(-dt*3.2));
  }
  animate(dt,distance/Math.max(dt,.001),run,0,jumping?{...jumping,kind:'jump'}:null);
  hero.position.set(state.x,height+.015,state.z);
  world.visible=!state.room;interiors.visible=!!state.room;
  cottage.visible=state.room!=='corki-room';workshop.visible=state.room==='corki-room';
  portal.material.emissiveIntensity=expedition||has('story:kennen-portal-activated')?.9+.4*Math.sin(clock*4):0;
  for(const g of barriers) g.mesh.visible=!has(g.id);
  if(!state.room&&has('story:merchant-following')&&!has('story:merchant-rescued')) {
    if(!pause && distance>0) {
      const previous=trail.at(-1)??[follower.x,follower.z];
      if(Math.hypot(state.x-previous[0],state.z-previous[1])>.85) trail.push([state.x,state.z]);
      if(trail.length>2) {
        const [tx,tz]=trail[0],fx=tx-follower.x,fz=tz-follower.z,len=Math.hypot(fx,fz);
        const step=dt*5.25;
        if(len<=step) {follower.x=tx;follower.z=tz;trail.shift();}
        else {follower.x+=fx/len*step;follower.z+=fz/len*step;}
      }
    }
    if(!pause && zoneAt(state.x,state.z)===city && zoneAt(follower.x,follower.z)===city) {
      set('story:merchant-rescued');set('story:merchant-following',false);
      give(state,{gold:100});persist();speak('bandle-merchant-returned');
    }
  }
  nearby=null;let best=3.25;
  for(const t of targets) {
    const visible=t.room===state.room&&t.available();
    if(t.prop) t.prop.visible=visible&&!expedition;
    if(t.mesh) {
      t.mesh.visible=visible;
      if(visible) {
        const wx=t.x+.55*Math.sin(clock*.85+t.phase),wz=t.z+.29*Math.cos(clock*.85+t.phase);
        if(!pause&&Number.isFinite(playable(wx,wz))) {
          t.px=wx;t.pz=wz;t.mesh.rotation.y=Math.atan2(Math.cos(clock*.85+t.phase),-Math.sin(clock*.85+t.phase));
        }
        const px=t.px??t.x,pz=t.pz??t.z,area=areaAt(px,pz);
        t.mesh.position.set(px,(t.room||!area?0:ground(area,px,pz))+.54,pz);
      }
    }
    if(!visible||expedition&&!t.explore)continue;
    const dist=Math.hypot(state.x-(t.px??t.x),state.z-(t.pz??t.z));
    if(dist<best) {best=dist;nearby=t;}
  }
  if(!pause&&!fall&&!state.room&&nearby?.name==='Resonancia de Teemo'&&best<1.6) interact();
  if(!expedition&&!pause&&!fall&&!state.room&&!jumping&&inGrass(state.x,state.z)&&has('story:first-echo-linked')) {
    grassTravel+=distance;
    if(grassTravel>=13) {
      grassTravel=0;
      const training=state.quests['bandle-first-link']==='active';
      if(training) targets.find(t=>t.name==='Eco salvaje').act();
      else battle('Eco salvaje',38,()=>{give(state,{gold:30});panel('Victoria','Has ganado 30 de oro.',[['Continuar',close]]);});
    }
  }
  const goal=expedition?['Exploración libre · Portal a Jonia',4,-79]:objective(state);
  $('zone').textContent=state.room?(buildings.find(b=>b.id===state.room)?.name??(state.room==='gnar_cave'?'Cueva de Gnar':'Interior')):(areaAt(state.x,state.z)?.[0]??routeAt(state.x,state.z)?.name??'Bandle');
  const atLookout=!state.room&&areaAt(state.x,state.z)===gnarArea&&valley.lookout(state.x,state.z);
  $('objective').textContent=overlookTime?'Valle de Gnar · Desde el mirador':atLookout?'El acceso al fondo del valle queda al norte.':goal[0];
  $('status').textContent=(expedition?'Exploración libre':'Oro '+state.gold)+(run||heat>0?' · Calor '+Math.round(heat)+'%'+(overheated?' · Enfriando':''):'');
  $('interact').hidden=!nearby||!!fall||pause;
  if(nearby) $('interact').textContent='E · '+nearby.name;
  mapDraw(state.room?[0,0]:goal);
  point.set(state.x,height+1.15-(fall?Math.min(height*.32,7):0),state.z);
  const distanceCam=state.room?5.8:8.6;
  offset.set(Math.sin(yaw)*distanceCam, state.room?6.8:5.7,Math.cos(yaw)*distanceCam);
  // Lift the camera over high terrain at canyon entrances.
  if(!state.room) {
    for(let i=1;i<=5;i++) {
      const t=i/5, x=state.x+offset.x*t,z=state.z+offset.z*t, area=areaAt(x,z);
      if(area) offset.y=Math.max(offset.y,(ground(area,x,z)+1-point.y)/t);
    }
  }
  camera.position.copy(point).add(offset);camera.lookAt(point);
  if(overlookTime) {
    const t=1-overlookTime/4.5;
    const blend=Math.min(1,t*5,(1-t)*5);
    const vista=new T.Vector3(100+t*10,19+t*7,53-t*10);
    camera.position.lerp(vista,blend);
    point.lerp(new T.Vector3(115,-2,-1),blend);
    camera.lookAt(point);
  }
  renderer.render(scene,camera);
  saveElapsed+=dt;
  if(saveElapsed>2.5&&!fall) {saveElapsed=0;persist();}
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
