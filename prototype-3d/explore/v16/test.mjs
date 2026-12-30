import fs from 'node:fs';import os from 'node:os';import path from 'node:path';import assert from 'node:assert/strict';import vm from 'node:vm';import {pathToFileURL} from 'node:url';
const html=fs.readFileSync(process.argv[2]||'Ecos_de_Runaterra_V16.html','utf8'),start=html.indexOf('const bundled = ')+16,end=html.indexOf(';\nconst scenes=',start),b=JSON.parse(html.slice(start,end));
const tmp=fs.mkdtempSync(path.join(os.tmpdir(),'eco-vfx-'));try{
 fs.writeFileSync(path.join(tmp,'core.mjs'),b.vendor.threecore);
 fs.writeFileSync(path.join(tmp,'three.mjs'),b.vendor.three.replaceAll('from"threecore"','from"./core.mjs"'));
 const T=await import(pathToFileURL(path.join(tmp,'three.mjs')));
 for(const [name,scene] of Object.entries(b.scenes)){const code=scene.modules[scene.entry];assert(code.includes('a.fx.update(state.event'));assert(code.includes('a.fx.clear()'));assert(!code.includes("slot==='basic'"));new vm.SourceTextModule(code);console.log('Scene syntax:',name);}
 const fxCode=b.scenes.bandle.modules[b.scenes.bandle.entry].split('const battleEffects=')[1].split('function createFieldCombat(')[0],{createBattleVfx,battleEffects}=new Function('const battleEffects='+fxCode+';return {createBattleVfx,battleEffects};')();
 const group=new T.Group(),fx=createBattleVfx(T,group),models=new Map([['p',{key:'kennen',height:1.12,pivot:new T.Group()}],['e',{height:1.82,pivot:new T.Group()}],['a',{height:1.15,pivot:new T.Group()}]]);
 models.get('e').pivot.position.set(6,0,-4);models.get('a').pivot.position.set(-2,0,1);
 let serial=0;
 for(const [key,profiles] of Object.entries(battleEffects))for(const slot of Object.keys(profiles)){models.get('p').key=key;const e={actor:'p',casterKey:key,target:'e',slot,skillId:slot,serial:++serial,duration:1000,enemyTargets:['e'],allyTargets:['p','a']};for(const p of [0,.16,.35,.57,.8,1]){e.hit=p>=.57;fx.update(e,models,p*1000,{progress:p});assert(fx.info()?.objects>0);group.traverse(o=>{assert(o.position.toArray().every(Number.isFinite));if(o.geometry?.attributes.position)assert(o.geometry.attributes.position.array.every(Number.isFinite));});}e.done=true;fx.update(e,models,1000,{progress:1});fx.update(e,models,1350,{progress:1});assert.equal(group.children[0].children.length,0);assert.equal(fx.info(),null);}
 const src=html.slice(end), scripts=[...src.matchAll(/<script(?:\s[^>]*)?>([\s\S]*?)<\/script>/gi)];for(const match of scripts){if(match[0].startsWith('<script type="module"'))new vm.SourceTextModule(match[1]);else if(!match[0].startsWith('<script type="importmap"'))new vm.Script(match[1]);}
 const a=src.indexOf('(()=>{\nconst data=window.runaterraCombatData'),z=src.indexOf('})();',a)+5,arena=src.slice(a,z);
 assert(!arena.includes('Ataque básico'));assert(!arena.includes("kind:'basic'"));
 const dStart=src.indexOf('window.runaterraCombatData=')+'window.runaterraCombatData='.length,data=JSON.parse(src.slice(dStart,src.indexOf(';',dStart)));
 const ctx={window:{runaterraCombatData:data},document:{querySelector:()=>null},console,Math,performance,setTimeout};vm.createContext(ctx);
 vm.runInContext(arena.replace('engine.mount=(container)=>','window.unitTest={make,ai,available,targets,execute,setUnits:(u)=>{units=u;turn=3;}};engine.mount=(container)=>'),ctx);
 const ut=ctx.window.unitTest;const u=ut.make('shen',1,true),ally=ut.make('karma',1,true),enemy=ut.make('kennen',0,true);ut.setUnits([u,ally,enemy]);
 const kinds=new Set();for(let i=0;i<100;i++){const action=ut.ai(u);assert.equal(action.kind,'skill');assert(['q','w','e','r'].includes(action.s.ranura));kinds.add(action.s.ranura);}assert.equal(kinds.size,4);for(const s of u.skills)u.cd[s.ranura]=1;assert.equal(ut.ai(u).kind,'wait');
 console.log('PASS:',serial,'VFX profiles; timeline, finite geometry, cleanup; all scripts parse; AI chooses only QWER or cooldown wait.');
}finally{fs.rmSync(tmp,{recursive:true,force:true});}
