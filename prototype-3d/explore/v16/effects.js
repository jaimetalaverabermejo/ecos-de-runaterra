// Original low-poly spell effects; all geometry is temporary and owned by the battle.
const battleEffects={
 kennen:{q:['electricBolt',0xbba3ff,0xffffb0],w:['lightning',0xbba3ff,0xeafcff],e:['electricDash',0x8ac9ff,0xffdb77],r:['storm',0x9b7aff,0xf5edff]},
 lulu:{q:['doubleBolt',0xd88fff,0xfce6a0],w:['hex',0xf3a4fe,0xffe6a2],e:['shield',0xe8a9ff,0xffdb7a],r:['growth',0x99f2ae,0xffde93]},
 shen:{q:['slash',0x88defe,0xdaf8ff],w:['shield',0x77dcff,0xb1aaff],e:['dash',0xbb9aff,0x7bdeee],r:['shield',0x8dbbff,0xeee7ff]},
 karma:{q:['bolt',0x6df2cb,0xe6ffe1],w:['tether',0x7af6cf,0xffdb84],e:['shield',0x79f0bc,0xc0fff0],r:['aura',0xa3f2d3,0xffd473]},
 riven:{q:['tripleSlash',0x71eea8,0xe2ffe7],w:['burst',0x9dffc3,0xffefb5],e:['shield',0x71e5ae,0xd6fff7],r:['aura',0x7af4a5,0xffd591],'riven-wind-slash':['slash',0x8effb8,0xeaffd1]},
 tristana:{q:['rapid',0xffb05a,0xfff0a3],w:['lob',0xff8751,0xffe9aa],e:['bomb',0xffa65e,0xfbe9a1],r:['blast',0xffaa4b,0xfff7ce]},
 veigar:{q:['bolt',0xad82ff,0xffbbfd],w:['meteor',0x957cf8,0xf0b5ff],e:['cage',0xa476fc,0xdad1ff],r:['blast',0xb37aff,0xffbcf5]}
};
function createBattleVfx(T,parentGroup){
 const root=new T.Group();root.name='battle-spell-effects';parentGroup.add(root);
 let current=null,lastSerial=-1,objects=[],info=null;
 const clamp=x=>Math.max(0,Math.min(1,x)),v=(x=0,y=0,z=0)=>new T.Vector3(x,y,z);
 const mat=(color,opacity=1)=>new T.MeshBasicMaterial({color,transparent:true,opacity,depthWrite:false,blending:T.AdditiveBlending,side:T.DoubleSide});
 function clear(){for(const o of objects){o.removeFromParent();o.geometry?.dispose();o.material?.dispose();}objects=[];current=null;info=null;}
 function add(o){root.add(o);objects.push(o);return o;}
 function mesh(g,col,opacity=1){return add(new T.Mesh(g,mat(col,opacity)));}
 function orb(col,r=.15){return mesh(new T.SphereGeometry(r,12,8),col);}
 function ring(col,r=.8,tube=.028){const o=mesh(new T.TorusGeometry(r,tube,6,40),col);o.rotation.x=-Math.PI/2;return o;}
 function line(col,n=17){const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(new Float32Array(n*3),3));const o=add(new T.Line(g,new T.LineBasicMaterial({color:col,transparent:true,opacity:1,depthWrite:false,blending:T.AdditiveBlending})));o.frustumCulled=false;return o;}
 function segment(o,from,to,t,jitter=0,arc=0,seed=0){const a=o.geometry.attributes.position;const d=to.clone().sub(from),side=v(-d.z,0,d.x).normalize();for(let i=0;i<a.count;i++){const f=i/(a.count-1),p=from.clone().lerp(to,f),q=Math.sin(Math.PI*f);p.addScaledVector(side,q*jitter*Math.sin(i*7.7+t*23+seed));p.y+=q*(arc+jitter*.55*Math.cos(i*13.4-t*28+seed));a.setXYZ(i,p.x,p.y,p.z);}a.needsUpdate=true;}
 function point(models,id,h=.55){const m=models.get(id);if(!m?.pivot)return null;return m.pivot.position.clone().add(v(0,(m.height||1.65)*h,0));}
 function start(event,models,now){clear();lastSerial=event.serial;const m=models.get(event.actor);const source=point(models,event.actor);if(!source)return;
  const [type,col,light]=battleEffects[event.casterKey||m?.key]?.[event.skillId]||battleEffects[event.casterKey||m?.key]?.[event.slot]||['bolt',0x82e0ff,0xffe8a4];
  const enemies=(event.enemyTargets||[]).map(id=>({id,p:point(models,id)})).filter(x=>x.p),allies=(event.allyTargets||[]).map(id=>({id,p:point(models,id)})).filter(x=>x.p);
  const target=point(models,event.target)||source;const ground=(id,p)=>point(models,id,0)||p.clone().add(v(0,-.8,0));
  const defensive=['shield','growth','aura'].includes(type),dest=defensive?(allies.length?allies:[{id:event.actor,p:source}]):(enemies.length?enemies:[{id:event.target,p:target}]);
  const additional=type==='growth'?enemies.map(x=>({...x,override:'burst'})):type==='dash'?allies.map(x=>({...x,override:'shield'})):[];
  const effects=[...dest,...additional].map(({id,p,override})=>{const base=ground(id,p),height=models.get(id)?.height||1.6;
   const core=orb(col,type==='blast'?.36:type==='bomb'?.24:.16),halo=orb(light,.08),trail=line(col),extra=line(light),impact=ring(light,.72),wide=ring(col,1.05,.05),shell=(defensive||override==='shield'||type==='cage'||type==='hex')?mesh(new T.SphereGeometry(1,18,12),col,.16):null;
   const particles=Array.from({length:12},(_,i)=>orb(i%3?col:light,.045+(i%3)*.018));
   return {id,p,override,base,height,core,halo,trail,extra,impact,wide,shell,particles};
  });
  const charge=ring(col,.65,.045),chargeOrb=orb(light,.13);current={event,type,col,light,source,effects,charge,chargeOrb,now,ended:0};info={serial:event.serial,actor:event.actor,slot:event.slot,type,targets:[...new Set(effects.map(x=>x.id))],phase:0,objects:objects.length};
 }
 function update(event,models,now,status){if(!event){clear();lastSerial=-1;return;}if(event.serial!==lastSerial)start(event,models,now);if(!current)return;
  const c=current;if(event.done&&!c.ended)c.ended=now;if(c.ended&&now-c.ended>300){clear();return;}
  const elapsed=(now-c.now)/Math.max(500,event.duration||800),p=clamp(Math.max(status?.progress??elapsed,event.hit?.57:0)),fade=c.ended?clamp(1-(now-c.ended)/300):1,wind=clamp(p/.23),flight=clamp((p-.18)/.39),hit=clamp((p-.57)/.43),isHit=event.hit||p>=.57,alpha=(isHit?1-hit*.65:1)*fade;
  info.phase=p;const from=point(models,event.actor)||c.source;
  c.charge.position.copy(from).add(v(0,-.4,0));c.charge.scale.setScalar(.45+wind*.65);c.charge.material.opacity=(1-flight)*.7*fade;c.chargeOrb.position.copy(from);c.chargeOrb.scale.setScalar(.4+wind);c.chargeOrb.material.opacity=(1-flight)*fade;
  for(const x of c.effects){const t=x.override||c.type,target=x.p,base=x.base,mid=from.clone().lerp(target,flight),def=['shield','growth','aura'].includes(t),direct=['lightning','tether','storm','electricDash','dash','slash','tripleSlash','burst','hex','cage'].includes(t),sky=t==='meteor'||t==='storm';
   const f=t==='rapid'?((flight*3)%1):flight;if(t==='rapid')mid.copy(from).lerp(target,f);
   if(t==='lob'||t==='bomb')mid.y+=Math.sin(Math.PI*flight)*1.5;if(sky)mid.copy(target).add(v(0,3.8*(1-flight),0));
   if(def)mid.copy(target);if(t==='slash'||t==='tripleSlash'||t==='dash')mid.copy(from).lerp(target,flight);
   x.core.position.copy(mid);x.halo.position.copy(mid);x.core.scale.setScalar((t==='blast'?1.5:1)*(isHit?1+hit*2:.7+wind*.6));x.halo.scale.setScalar(1.2+hit);x.core.material.opacity=def?.25*alpha:(isHit?.55:1)*alpha;x.halo.material.opacity=alpha;
   const beamFrom=sky?target.clone().add(v(0,4.2,0)):from,beamTo=direct?target:mid;
   const electric=['electricBolt','lightning','electricDash','storm'].includes(t),j=electric?.28:t==='tether'?.08:0;
   segment(x.trail,beamFrom,beamTo,p,j,t==='lob'?.6:0,2);segment(x.extra,beamFrom.clone().add(v(.12,0,.12)),beamTo,p,j*.85,t==='doubleBolt'?.2:0,9);
   x.trail.material.opacity=(!def&&p>.12?(direct?.85:.45):0)*alpha;x.extra.material.opacity=(!def&&p>.15&&(electric||t==='doubleBolt'||t==='tether')?.85:0)*alpha;
   x.impact.position.copy(base).add(v(0,.1,0));x.wide.position.copy(base).add(v(0,.16,0));const spread=def?.8+wind*.55:.35+hit*1.6;x.impact.scale.setScalar(spread);x.wide.scale.setScalar(spread*.92);x.impact.material.opacity=(isHit||def||t==='cage'?.95:0)*alpha;x.wide.material.opacity=(isHit||def?.55:0)*alpha;
   if(x.shell){x.shell.position.copy(base).add(v(0,x.height*.48,0));if(t==='cage'){x.shell.scale.set(1.05,x.height*.65,1.05);x.shell.material.wireframe=true;}else{x.shell.scale.set(.55+x.height*.28,x.height*.65,.55+x.height*.28);}x.shell.material.opacity=(def?.19: .11)*wind*fade;}
   // Slashes are visible sweeping luminous crescents rather than merely a line.
   if(['slash','tripleSlash','dash'].includes(t)){const a=x.extra.geometry.attributes.position;const direction=target.clone().sub(from).normalize(),side=v(-direction.z,0,direction.x);const slash=t==='tripleSlash'?Math.sin(p*18):Math.sin(p*8);for(let i=0;i<a.count;i++){const q=(i/(a.count-1)-.5)*Math.PI*1.35,pt=mid.clone().addScaledVector(side,Math.sin(q)*1.1).addScaledVector(direction,Math.cos(q)*.65);pt.y+=Math.sin(q+slash)*.55;a.setXYZ(i,pt.x,pt.y,pt.z);}a.needsUpdate=true;x.extra.material.opacity=alpha;}
   for(let i=0;i<x.particles.length;i++){const o=x.particles[i],angle=i*2.399+p*(def?8:3),radius=def?.55+Math.sin(i+p*9)*.13:(isHit?.18+hit*1.40:.16);o.position.copy(def?target:isHit?target:mid).add(v(Math.cos(angle)*radius,Math.sin(i*4.1+p*10)*radius*.75,Math.sin(angle)*radius));o.material.opacity=(isHit||def?.9:.7)*alpha;o.scale.setScalar(.6+(1-hit)*.7);}
  }
 }
 return {update,clear,info:()=>info};
}
