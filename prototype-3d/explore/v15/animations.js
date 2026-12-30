
const battleClips={
 kennen:{basic:['Attack1','Attack2'],q:['Spell1'],w:['Spell2'],e:['Spell3'],r:['Spell4']},
 lulu:{basic:['Attack1','Attack2'],q:['Spell1'],w:['Spell2'],e:['Spell3','lulu_spell3'],r:['Spell4']},
 shen:{basic:['Attack1','Attack2'],q:['Spell1','Spell1_Attack1'],w:['Spell2'],e:['Spell3'],r:['Spell4']},
 karma:{basic:['Attack1','Attack2'],q:['Spell1'],w:['Spell2_BASE'],e:['Spell3_Base'],r:['Channel_Wndup','Channel']},
 riven:{basic:['Attack1','Attack2','Attack3'],q:['Spell1A','Spell1B','Spell1C'],w:['Spell2'],e:['Spell3'],r:['Spell4A'],'riven-wind-slash':['Spell4B']},
 tristana:{basic:['Attack1','Attack2'],q:['Spell1'],w:['Spell2_In','Spell2_Mid'],e:['Spell3'],r:['Spell4']},
 veigar:{basic:['Attack1','Attack2'],q:['Spell1'],w:['Spell2'],e:['Spell3'],r:['Spell4']},
 corki:{basic:['Attack1','Attack2'],q:['Spell1'],w:['Spell2_Windup','Spell2_Loop'],e:['Spell3'],r:['Spell4']},
 wukong:{basic:['Attack1','Attack2'],q:['Spell1'],w:['Spell2'],e:['Spell3'],r:['Spell4']},
 ziggs:{basic:['Attack1','Attack2'],q:['Spell1'],w:['Spell2'],e:['Spell3'],r:['Spell4']}
};
function selectBattleClips(item,event){
 const map=battleClips[item.key]||{},slot=event.slot||event.kind,raw=map[event.skillId]||map[slot]||[];
 let names=raw.filter(n=>item.clips.has(n));
 if(slot==='basic'&&names.length)names=[names[event.serial%names.length]];
 if(item.key==='lulu'&&slot==='e')names=names.slice(0,1);
 if(item.key==='karma'&&slot==='r')names=names.slice(0,1);
 if(!names.length){const num={q:1,w:2,e:3,r:4}[slot];const fallback=[...item.clips.keys()].find(n=>num?new RegExp('^spell'+num+'(?:$|[_a-z])','i').test(n):/^attack/i.test(n));if(fallback)names=[fallback];}
 return names.map(n=>item.clips.get(n));
}
function makeClipController(T,item){
 let playing=null,last=null;let current=item.idleAction;
 function transition(next,fade=.10){if(current&&current!==next)current.fadeOut(fade);next.reset().setEffectiveWeight(1).fadeIn(fade).play();current=next;}
 function idle(){if(playing)last={serial:playing.serial,progress:1,done:true};if(item.idleAction&&current!==item.idleAction){item.idleAction.setLoop(T.LoopRepeat,Infinity);item.idleAction.clampWhenFinished=false;item.idleAction.setEffectiveTimeScale(1);transition(item.idleAction,.16);}playing=null;}
 function next(){if(!playing)return;const clip=playing.clips.shift();if(!clip){idle();return;}const action=item.mixer.clipAction(clip);action.setLoop(T.LoopOnce,1);action.clampWhenFinished=true;action.setEffectiveTimeScale(playing.rate);playing.action=action;playing.clip=clip.name;transition(action,.10);}
 item.mixer.addEventListener('finished',e=>{if(playing&&playing.action===e.action){playing.completed+=e.action.getClip().duration;next();}});
 return {play(event){const clips=selectBattleClips(item,event);if(!clips.length)return null;const original=clips.reduce((n,c)=>n+c.duration,0),rate=Math.max(1,original/3.2);playing={clips:[...clips],rate,action:null,clip:null,serial:event.serial,total:original,completed:0};last=null;next();return {duration:Math.max(500,original/rate*1000),names:clips.map(c=>c.name)};},get clip(){return playing?.clip||item.idleAction?.getClip().name||null;},status(serial){if(playing?.serial===serial)return {serial,progress:Math.min(1,(playing.completed+(playing.action?.time||0))/Math.max(.001,playing.total)),done:false};return last?.serial===serial?last:null;},stop:idle};
}
