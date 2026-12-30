
function battleHooks(){try{return document.querySelector('iframe')?.contentWindow.runaterraMenuHooks}catch{return null}}
function fieldReady(){const s=battleHooks()?.fieldState;return !!s?.active&&s.models>=engine.visual.units.length&&!s.error;}
async function waitClip(event,fraction,limit,g){const start=performance.now();while(g===generation&&root&&performance.now()-start<limit){const status=battleHooks()?.fieldActionStatus?.(event);if(status?.done||status?.progress>=fraction)return;await new Promise(r=>setTimeout(r,60));}}
async function animateTurn(a,g){
 const u=a.u;if(!alive(u)||!u.active||u.effects.some(e=>e.kind==='stun')||!['basic','skill'].includes(a.kind))return {tail:350};
 const t=a.t&&alive(a.t)&&a.t.active?a.t:enemies(u)[0];if(!t)return {tail:350};
 const slot=a.kind==='basic'?'basic':a.s?.ranura,event={actor:u.id,target:t.id,serial:++serial,kind:a.kind,slot,skillId:a.s?.id||null,dash:['shen-shadow-dash','riven-broken-wings','riven-valor','kennen-lightning-rush','tristana-rocket-jump','wukong-e'].includes(a.s?.id)};
 engine.visual.event=event;
 const animation=battleHooks()?.playFieldAction?.(event);const duration=Math.max(500,Math.min(3600,animation?.duration||700));event.duration=duration;
 addLog(u.name+' prepara '+(a.kind==='basic'?'un ataque básico':a.s?.nombre||'la habilidad')+'.');render();
 const impact=Math.round(duration*.57);if(animation)await waitClip(event,.57,Math.max(1200,duration*2),g);else await new Promise(r=>setTimeout(r,impact));return {tail:Math.max(190,duration-impact+160),finish:animation?async()=>{await waitClip(event,1,Math.max(1200,duration*2),g);await new Promise(r=>setTimeout(r,120));}:null};
}
