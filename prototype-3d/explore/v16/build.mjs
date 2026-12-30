import fs from 'node:fs';
import {fileURLToPath} from 'node:url';
import path from 'node:path';
const here=path.dirname(fileURLToPath(import.meta.url));
const input=process.argv[2],output=process.argv[3]||'Ecos_de_Runaterra_V16.html';
if(!input)throw Error('Usage: node build.mjs <V15.html> [V16.html]');
const html=fs.readFileSync(input,'utf8'),fx=fs.readFileSync(path.join(here,'effects.js'),'utf8');
const marker='const bundled = ',start=html.indexOf(marker)+marker.length,end=html.indexOf(';\nconst scenes=',start);
if(start<marker.length||end<0)throw Error('Invalid V15 bundle');
let prefix=html.slice(0,start),suffix=html.slice(end),bundle=JSON.parse(html.slice(start,end));
function change(s,old,replacement){if(!s.includes(old))throw Error('Missing patch: '+old.slice(0,100));return s.replace(old,replacement);}
for(const [key,scene] of Object.entries(bundle.scenes)){
 let s=scene.modules[scene.entry];
 s=change(s,'function createFieldCombat(',fx+'\nfunction createFieldCombat(');
 s=change(s,'active=null;a.group.removeFromParent()','active=null;a.fx.clear();a.group.removeFromParent()');
 s=change(s,'active=a;hero.visible=false','a.fx=createBattleVfx(T,group);active=a;hero.visible=false');
 s=change(s,'Object.assign(item,{pivot,mixer,idleAction,clips:','Object.assign(item,{pivot,mixer,idleAction,height:parent.runaterraEchoHeight?.[u.key]||1.82,clips:');
 s=change(s,'  a.cam.aspect=innerWidth/innerHeight;','  a.fx.update(state.event,a.models,now,state.event?a.models.get(state.event.actor)?.controller?.status(state.event.serial):null);\n  a.cam.aspect=innerWidth/innerHeight;');
 s=change(s,'clips:Object.fromEntries([...a.models]','vfx:a.fx.info(),clips:Object.fromEntries([...a.models]');
 // No basic attack fallback when an ability-specific clip is missing.
 s=s.replace(/basic:\[[^\]]*\],/g,'');
 s=change(s," if(slot==='basic'&&names.length)names=[names[event.serial%names.length]];\n",'');
 s=change(s,":/^attack/i.test(n)",":false");
 scene.modules[scene.entry]=s;
 console.log('Patched',key);
}
prefix=change(prefix,'V15 · Animaciones de combate','V16 · Habilidades y efectos de combate');
suffix=change(suffix,"if(a.kind==='basic'){damage(t,stat(u,'ataque')-stat(t,'defensa')*.45);addLog(u.name+' usa ataque básico.');return;}","if(a.kind!=='skill'||!a.s)return;");
suffix=change(suffix,"function ai(u){let candidates=u.skills.filter(s=>available(u,s)&&s.efectos?.some(e=>e.tipo==='daño'));const s=candidates[Math.floor(Math.random()*candidates.length)];let t=enemies(u).sort((a,b)=>a.hp-b.hp)[0];return s&&Math.random()<.78?{u,kind:'skill',s,t}:{u,kind:'basic',t};}",`function ai(u){
 const candidates=u.skills.filter(s=>available(u,s));
 if(!candidates.length)return {u,kind:'wait'};
 const score=s=>{const es=s.efectos||[],off=es.some(e=>e.tipo==='daño'),support=es.some(e=>e.tipo==='curacion'||/escudo/i.test(e.tipoEstado||e.gestorId||''));return 1+(off?1:0)+(support&&side(u.side).some(x=>x.shield<8)?1.4:0);};
 const weights=candidates.map(score);let roll=Math.random()*weights.reduce((a,b)=>a+b,0),s=candidates.at(-1);for(let i=0;i<candidates.length;i++){roll-=weights[i];if(roll<=0){s=candidates[i];break;}}
 const t=targetType(s)==='ally'?side(u.side).sort((a,b)=>(a.hp/a.max+a.shield/a.max)-(b.hp/b.max+b.shield/b.max))[0]:enemies(u).sort((a,b)=>a.hp-b.hp)[0];
 return {u,kind:'skill',s,t};
}`);
suffix=change(suffix,"const u=player();if(kind==='skill'&&!available(u,s))return;","const u=player();if(!['skill','wait','switch','potion'].includes(kind))return;if(kind==='wait'&&u.skills.some(s=>available(u,s)))return;if(kind==='skill'&&!available(u,s))return;");
suffix=change(suffix,"!['basic','skill'].includes(a.kind)","a.kind!=='skill'");
suffix=change(suffix,"const slot=a.kind==='basic'?'basic':a.s?.ranura,event={actor:u.id,target:t.id,serial:++serial,kind:a.kind,slot,skillId:a.s?.id||null,dash:", "const slot=a.s.ranura,affected=[...new Set((a.s.efectos||[]).flatMap(e=>targets(u,e,t)))],event={actor:u.id,casterKey:u.key,target:t.id,enemyTargets:affected.filter(x=>x.side!==u.side).map(x=>x.id),allyTargets:affected.filter(x=>x.side===u.side).map(x=>x.id),serial:++serial,kind:a.kind,slot,skillId:a.s.id,dash:");
suffix=change(suffix,"(a.kind==='basic'?'un ataque básico':a.s?.nombre||'la habilidad')","(a.s?.nombre||'la habilidad')");
suffix=change(suffix,"return {tail:Math.max(190,duration-impact+160),finish:animation?async()=>{await waitClip(event,1,Math.max(1200,duration*2),g);await new Promise(r=>setTimeout(r,120));}:null};","event.hit=true;return {tail:0,finish:async()=>{if(animation)await waitClip(event,1,Math.max(1200,duration*2),g);else await new Promise(r=>setTimeout(r,Math.max(190,duration-impact)));event.done=true;await new Promise(r=>setTimeout(r,300));}};");
suffix=change(suffix,"+button('Ataque básico','data-action=\"basic\"')+button('Esperar','data-action=\"wait\"')","+(!u.skills.some(s=>available(u,s))?button('Esperar','data-action=\"wait\"'):'')");
const out=prefix+JSON.stringify(bundle).replace(/<\/script/gi,'<\\/script')+suffix;
fs.writeFileSync(output,out);
console.log(output,fs.statSync(output).size);
