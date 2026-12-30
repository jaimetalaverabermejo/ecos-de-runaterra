import fs from 'node:fs/promises';
import path from 'node:path';
import os from 'node:os';
import {fileURLToPath} from 'node:url';
import {execFileSync} from 'node:child_process';
const here=path.dirname(fileURLToPath(import.meta.url)),prev=path.join(here,'../v14');
const read=n=>fs.readFile(path.join(here,n),'utf8'), temp=await fs.mkdtemp(path.join(os.tmpdir(),'ecos-v15-')),base=path.join(temp,'v14.html');
if(process.argv[3])await fs.copyFile(process.argv[3],base);else execFileSync(process.execPath,[path.join(prev,'build.mjs'),base],{cwd:here,stdio:'inherit'});
let html=await fs.readFile(base,'utf8');
const start=html.indexOf('const bundled = ')+'const bundled = '.length,end=html.indexOf(';\nconst scenes=',start),bundle=JSON.parse(html.slice(start,end));
const oldField=await fs.readFile(path.join(prev,'field.js'),'utf8'),anim=await read('animations.js'),protect=s=>s.replace(/<\/script/gi,'<\\/script');
let field=oldField
 .replace('const item={};a.models.set(u.id,item);','const item={key:u.key};a.models.set(u.id,item);')
 .replace('const mixer=idle?new T.AnimationMixer(obj):null;if(mixer){mixer.clipAction(idle).play();mixer.update(.15)}','const mixer=new T.AnimationMixer(obj),idleAction=idle?mixer.clipAction(idle):null;if(idleAction){idleAction.play();mixer.update(.15)}')
 .replace('Object.assign(item,{pivot,mixer});','Object.assign(item,{pivot,mixer,idleAction,clips:new Map(g.animations.map(c=>[c.name,c]))});item.controller=makeClipController(T,item);')
 .replace('Math.min(.06,(now-(a.last||now))/1000)','Math.min(.25,(now-(a.last||now))/1000)')
 .replace('for(const [id,m] of a.models)if(m.pivot)m.pivot.visible=current.some(u=>u.id===id);','for(const [id,m] of a.models)if(m.pivot){const visible=current.some(u=>u.id===id);if(!visible||!state.event)m.controller?.stop();m.pivot.visible=visible;}')
 .replace('const t=(now-a.eventStart)/560;if(state.event?.actor===u.id&&t>=0&&t<1)p.lerp(other,.08*Math.sin(t*Math.PI));','const t=(now-a.eventStart)/Math.max(500,state.event?.duration||850);if(state.event?.actor===u.id&&state.event?.dash&&t>=0&&t<1)p.lerp(other,.06*Math.sin(t*Math.PI));')
 .replaceAll('f.nx*13.4,7.5,f.nz*13.4','f.nx*11.9,6.7,f.nz*11.9')
 .replace('new T.PerspectiveCamera(42,','new T.PerspectiveCamera(40,')
 .replace('new T.Vector3(0,.8,0)));a.cam.updateProjectionMatrix()','new T.Vector3(0,-.85,0)));a.cam.updateProjectionMatrix()')
 .replace('errors:[...a.models.values()]','clips:Object.fromEntries([...a.models].map(([id,m])=>[id,m.controller?.clip||null])),errors:[...a.models.values()]')
 .replace('return {tick,stop};','function play(event){if(!active)return null;const item=active.models.get(event.actor);const result=item?.controller?.play(event);if(result){active.eventId=event.serial;active.eventStart=performance.now();window.runaterraMenuHooks.lastAnimation={actor:event.actor,slot:event.slot,names:result.names,duration:result.duration};}return result;}\n return {tick,stop,play,status:e=>active?.models.get(e.actor)?.controller?.status(e.serial)||null};');
if(field===oldField)throw Error('Missing V14 field');
for(const [key,e] of Object.entries(bundle.scenes)){
 let code=e.modules[e.entry];if(!code.includes(oldField))throw Error('Missing V14 field '+key);
 code=code.replace(oldField,()=>anim+'\n'+field);
 code=code.replace('window.runaterraMenuHooks.stopField=()=>fieldCombat.stop();','window.runaterraMenuHooks.stopField=()=>fieldCombat.stop();\nwindow.runaterraMenuHooks.playFieldAction=e=>fieldCombat.play(e);\nwindow.runaterraMenuHooks.fieldActionStatus=e=>fieldCombat.status(e);');
 e.modules[e.entry]=code;
}
html=html.slice(0,start)+protect(JSON.stringify(bundle))+html.slice(end);
const oldRegistry=await fs.readFile(path.join(prev,'registry.js'),'utf8'),registry=await read('registry.js');
if(!html.includes(protect(oldRegistry)))throw Error('Missing V14 registry');
html=html.replace(protect(oldRegistry),()=>protect(registry));
html=html.replace('center.y=lo.y;const height=','center.y=(lo.y+hi.y)/2;const height=');
html=html.replace('cam.position.set(.35,1.58,dist);cam.lookAt(0,1.47,0);','cam.position.set(.35,.15,dist);cam.lookAt(0,0,0);');
const oldEvt='engine.visual.event={actor:u.id,target:t.id,serial:++serial,kind:a.kind};';
if(!html.includes(oldEvt))throw Error('Missing V14 action');
html=html.replace(oldEvt,'');
html=html.replace("make('riven',0,false),make('shen',1,true)","make('riven',0,false),make('tristana',0,false),make('veigar',0,false),make('shen',1,true)");
const helper=await read('turn-animation.js');
html=html.replace('async function resolve(){busy=true;',()=>helper+'\nasync function resolve(){busy=true;');
html=html.replace('execute(a);render();await new Promise(r=>setTimeout(r,560));','const timing=await animateTurn(a,g);if(g!==generation||!root)return;execute(a);render();if(timing.finish)await timing.finish();else await new Promise(r=>setTimeout(r,timing.tail));');
html=html.replace("function choose(kind,s){if(busy||result||!player())return;","function choose(kind,s){if(busy||result||!player()||!fieldReady())return;");
html=html.replace("ui.controls.classList.toggle('field-blocked',!!s?.error);","ui.controls.classList.toggle('field-blocked',!s?.active||s?.models<engine.visual.units.length||!!s?.error);");
const css=await read('layout.css');html=html.replace('</style>',()=>css+'</style>');
html=html.replace('<title>Ecos de Runaterra · V14 · Escalas y campo de combate','<title>Ecos de Runaterra · V15 · Animaciones de combate');
const out=path.resolve(process.argv[2]||'Ecos_de_Runaterra_V15.html');await fs.writeFile(out,html);await fs.rm(temp,{recursive:true,force:true});console.log(out+' bytes='+Buffer.byteLength(html));
