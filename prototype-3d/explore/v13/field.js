
function createFieldCombat({T,GLTFLoader,renderer,hero,context,ground,cross,clock}){
 let active=null,failed=false;
 function stop(){failed=false;if(!active)return;const a=active;active=null;a.group.removeFromParent();hero.visible=a.heroVisible;if(a.shade)a.shade.visible=a.shadeVisible;document.body.classList.remove('field-combat');for(const m of a.models.values())if(m.pivot)m.pivot.removeFromParent();window.runaterraMenuHooks.fieldState={active:false};}
 function find(ctx){
  const origin=ctx.origin,scale=ctx.scale,pts=[[-2.55,.65],[-1.25,1.95],[1.35,-1.7],[2.65,-.25]];
  const base=ground(origin.x,origin.z);let best=null;
  for(const dist of [2,4,6,9,13,0])for(let q=0;q<(dist?12:1);q++){const c={x:origin.x+Math.cos(q*Math.PI/6)*dist/scale,z:origin.z+Math.sin(q*Math.PI/6)*dist/scale};const ch=ground(c.x,c.z);if(!Number.isFinite(ch)||Math.abs(ch-base)>2.0)continue;
   for(let j=0;j<12;j++){const a=j*Math.PI/6,rx=Math.cos(a),rz=-Math.sin(a),nx=Math.sin(a),nz=Math.cos(a);
    const positions=pts.map(([x,z])=>{const wx=c.x+(x*rx+z*nx)/scale,wz=c.z+(x*rz+z*nz)/scale;return {x:wx,z:wz,y:ground(wx,wz)};});
    if(positions.some(p=>!Number.isFinite(p.y)||Math.abs(p.y-ch)>.65))continue;
    if(positions.some(p=>!cross(c.x,c.z,p.x,p.z)))continue;
    const cpos=ctx.toWorld(c.x,c.z,ch);
    // Ground validation uses the real collision floor. Avoid obvious camera blockers.
    const score=(dist===0?5:dist)+Math.max(...positions.map(p=>Math.abs(p.y-ch)))*2+Math.abs(Math.sin(a-ctx.yaw))*.3;
    if(!best||score<best.score)best={score,center:cpos,positions:positions.map(p=>ctx.toWorld(p.x,p.z,p.y)),rx,rz,nx,nz,angle:a};
   }if(best&&dist>=4)break;
  }return best;
 }
 function init(){const ctx=context(),formation=find(ctx);if(!formation){failed=true;window.runaterraMenuHooks.fieldState={active:false,error:'Busca un espacio abierto y llano para iniciar el combate.'};return false;}
  const group=new T.Group();ctx.scene.add(group);const cam=new T.PerspectiveCamera(42,innerWidth/innerHeight,.08,180);const a={ctx,formation,group,cam,models:new Map(),heroVisible:hero.visible,shade:ctx.shade,shadeVisible:ctx.shade?.visible,last:0,eventId:0,eventStart:0};active=a;hero.visible=false;if(a.shade)a.shade.visible=false;document.body.classList.add('field-combat');
  const fill=new T.HemisphereLight(0xffefd5,0x30445b,.6);group.add(fill);
  window.runaterraMenuHooks.fieldState={active:true,models:0,region:ctx.label,positions:formation.positions.map(p=>p.toArray())};return true;
 }
 async function load(a,u){const item={};a.models.set(u.id,item);try{const bytes=await parent.getChampion(u.key),g=await new GLTFLoader().parseAsync(new Uint8Array(bytes).slice().buffer,'');if(active!==a)return;const obj=g.scene;
  obj.traverse(o=>{if(o.isMesh){o.frustumCulled=false;o.castShadow=true;o.receiveShadow=true;if(/^(Mushroom|Harmonica|Joke|Wolverine|cane|Azakana|Sushi|Fish|Instrument|IvernApple_Mat|Bird|mask$)|smear|_blur|_fish_|^blades$/i.test(o.material?.name||''))o.visible=false}});
  const idle=g.animations.find(c=>/^(raw_)?idle_?[01]?(_(base|raw|loop|first|var0))?$/i.test(c.name))||g.animations.find(c=>/^idle/i.test(c.name));const mixer=idle?new T.AnimationMixer(obj):null;if(mixer){mixer.clipAction(idle).play();mixer.update(.15)}obj.updateMatrixWorld(true);
  const pts=[],v=new T.Vector3();obj.traverseVisible(o=>{if(!o.isMesh||!o.geometry?.attributes.position)return;o.skeleton?.update();for(let i=0;i<o.geometry.attributes.position.count;i++){o.getVertexPosition(i,v).applyMatrix4(o.matrixWorld);if(Number.isFinite(v.y))pts.push([v.x,v.y,v.z]);}});if(!pts.length)throw Error('Modelo vacío');
  const q=(axis,t)=>{const a=pts.map(v=>v[axis]).sort((a,b)=>a-b);return a[Math.min(a.length-1,Math.floor(a.length*t))]};const center=new T.Vector3((q(0,.01)+q(0,.99))/2,q(1,.012),(q(2,.01)+q(2,.99))/2);const size=Math.max(q(1,.985)-center.y,(q(0,.99)-q(0,.01))*.78,(q(2,.99)-q(2,.01))*.78,.01);
  const pivot=new T.Group();pivot.add(obj);obj.position.sub(center);pivot.scale.setScalar(1.95/size);a.group.add(pivot);Object.assign(item,{pivot,mixer});
 }catch(e){item.error=String(e);}}
 function tick(now){const state=parent.runaterraArena?.visual;if(!state?.units?.length){stop();return false;}if(failed)return false;if(!active&&!init())return false;const a=active,dt=Math.min(.06,(now-(a.last||now))/1000);if(now-a.last<30)return true;a.last=now;
  const f=a.formation,current=state.units.filter(u=>u.hp>0);
  for(const [id,m] of a.models)if(m.pivot)m.pivot.visible=current.some(u=>u.id===id);
  if(state.event&&a.eventId!==state.event.serial){a.eventId=state.event.serial;a.eventStart=now;}
  for(const u of current){let m=a.models.get(u.id);if(!m){load(a,u);continue;}if(!m.pivot)continue;
   const team=current.filter(x=>x.side===u.side),i=team.findIndex(x=>x.id===u.id),idx=(u.side?2:0)+i;const p=f.positions[idx].clone(),other=f.positions[u.side?0:2];if(team.length===1)p.lerp(f.positions[idx+1],.35);
   const t=(now-a.eventStart)/560;if(state.event?.actor===u.id&&t>=0&&t<1)p.lerp(other,.12*Math.sin(t*Math.PI));
   m.pivot.position.copy(p);m.pivot.position.y+=.045;m.pivot.rotation.y=Math.atan2(other.x-p.x,other.z-p.z);m.mixer?.update(dt);
  }
  a.cam.aspect=innerWidth/innerHeight;a.cam.position.copy(f.center).add(new T.Vector3(f.nx*11.6,6.1,f.nz*11.6));a.cam.lookAt(f.center.clone().add(new T.Vector3(0,.58,0)));a.cam.updateProjectionMatrix();renderer.render(a.ctx.scene,a.cam);
  window.runaterraMenuHooks.fieldState={active:true,region:a.ctx.label,models:[...a.models.values()].filter(m=>m.pivot).length,positions:f.positions.map(p=>p.toArray()),errors:[...a.models.values()].filter(m=>m.error).map(m=>m.error)};return true;
 }
 return {tick,stop};
}
