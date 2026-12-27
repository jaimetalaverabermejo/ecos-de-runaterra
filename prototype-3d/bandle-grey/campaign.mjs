import content from './data.mjs';
import {spawn} from './map.mjs';

export const initial = () => ({
  flags: ['story:first-echo-pending'], items: {}, quests: {}, recipes: [], gold: 500,
  x:spawn[0], z:spawn[1], room:null, landed:false
});
export const flag = (state,id) => state.flags.includes(id);
export function setFlag(state,id,value=true) {
  state.flags = state.flags.filter(key=>key!==id);
  if(value) state.flags.push(id);
}
export function give(state,reward={}) {
  state.gold += reward.gold ?? 0;
  for(const [id,n] of Object.entries(reward.items ?? {})) {
    state.items[id] = (state.items[id] ?? 0)+n;
  }
  state.recipes = [...new Set([...state.recipes,...(reward.unlockRecipes ?? [])])];
}
export function apply(state,actions=[]) {
  for(const action of actions) {
    switch(action.tipo ?? action.type) {
      case 'bandera': case 'set-flag': setFlag(state,action.id,action.valor ?? action.value ?? true); break;
      case 'dar-oro': give(state,{gold:action.cantidad}); break;
      case 'iniciar-mision': startQuest(state,action.misionId); break;
      case 'completar-mision': finishQuest(state,action.misionId); break;
      case 'evento-mision':
        if(action.objetivoId==='plans-bandle-glass-mirror-evidence') state.quests['plans-bandle-glass-mirror']='ready';
        break;
    }
  }
}
export function startQuest(state,id) {
  const q = content.quests[id];
  if(state.quests[id]) return;
  state.quests[id]='active';
  give(state,q.startRewards);
  apply(state,q.startActions);
}
export function finishQuest(state,id) {
  if(state.quests[id]!=='ready') return;
  const q = content.quests[id];
  state.quests[id]='completed';
  give(state,q.rewards);
  apply(state,q.completionActions);
}
export function matches(state,c) {
  switch(c.tipo) {
    case 'bandera': return flag(state,c.id)===(c.valor ?? true);
    case 'no': return !matches(state,c.condicion);
    case 'todas': return c.condiciones.every(item=>matches(state,item));
    case 'alguna': return c.condiciones.some(item=>matches(state,item));
    case 'mision-estado':
      return (state.quests[c.misionId] ?? 'none')===({'no-iniciada':'none',activa:'active',lista:'ready',completada:'completed'}[c.estado]);
    default: return false;
  }
}

export function objective(s) {
  const has = id=>flag(s,id);
  if(!s.landed) return ['La caída',0,76];
  if(!has('story:lulu-helped-teemo')) return ['Ve a la casa de Lulu y habla con ella.',-12,18];
  if(!has('story:first-echo-linked')) return ['Vuelve al centro del claro. Algo está resonando.',0,68];
  if(!s.quests['bandle-first-link']) return [content.quests['bandle-first-link'].title+' · Habla con Lulu.',-12,18];
  if(s.quests['bandle-first-link']==='active') return ['Debilita y vincula un Eco salvaje en el claro.',-11,60];
  if(s.quests['bandle-first-link']==='ready') return ['Regresa con Lulu.',-12,18];
  if(!has('story:teemo-post-recovery-briefing')) return ['Habla con Teemo en la plaza.',5,13];
  if(!has('echo:poppy-resonance')) return ['Visita a Poppy.',-19,18];
  if(!has('echo:tristana-resonance')) return ['Visita a Tristana.',19,18];
  if(!has('story:teemo-route-briefing')) return ['Vuelve con Teemo.',5,13];
  if(!has('story:gnar-calmed')) return ['Baja al valle y descubre qué sucede en la cueva de Gnar.',105,0];
  if(!has('story:treehouse-open')) return ['Habla con el mensajero en Bandle.',22,8];
  if(!has('story:kennen-window-open')) return ['Visita a Rumble en la Casa del árbol.',18,-3];
  if(!has('duel:kennen-portal-boss:won')) return ['Sube a las montañas y habla con Kennen.',4,-72];
  if(!has('bandle3d:complete')) return ['Cruza el portal a Jonia.',4,-79];
  return ['Has llegado a Jonia · Koeshin',0,-96];
}
