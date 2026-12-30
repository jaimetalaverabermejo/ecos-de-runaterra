
function createFieldCombat({T,GLTFLoader,renderer,hero,context,ground,cross}){
 let active=null,failed=false;
 
 function stop(){failed=false;if(!active){if(window.runaterraMenuHooks?.fieldState?.error)window.runaterraMenuHooks.fieldState={active:false};return;}const a=active;active=null;a.group.removeFromParent();hero.visible=a.heroVisible;if(a.shade)a.shade.visible=a.shadeVisible;a.restore?.();document.body.classList.remove('field-combat');window.runaterraMenuHooks.fieldState={active:false};}
 function find(ctx){
  const scale=ctx.scale,pts=[[-3.45,2.25],[-1.8,3.8],[1.8,-3.8],[3.45,-2.25]];
  const candidates=[],g=(x,z)=>{try{return ground(x,z)}catch{return Infinity}},safe=(x,z,h)=>{for(const [dx,dz] of [[0,0],[.65,0],[-.65,0],[0,.65],[0,-.65],[.55,.55],[-.55,-.55]]){const y=g(x+dx/scale,z+dz/scale);if(!Number.isFinite(y)||Math.abs(y-h)>.48)return false;}return true;};
  for(const origin of [ctx.origin,...(ctx.fallbacks||[])]){
   for(const dist of [0,3,6,10,15,23,34,48]){for(let q=0;q<(dist?12:1);q++){const c={x:origin.x+Math.cos(q*Math.PI/6)*dist/scale,z:origin.z+Math.sin(q*Math.PI/6)*dist/scale};const ch=g(c.x,c.z);if(!Number.isFinite(ch)||!safe(c.x,c.z,ch))continue;
    for(let j=0;j<12;j++){const a=j*Math.PI/6,rx=Math.cos(a),rz=-Math.sin(a),nx=Math.sin(a),nz=Math.cos(a);
     const positions=pts.map(([x,z])=>{const wx=c.x+(x*rx+z*nx)/scale,wz=c.z+(x*rz+z*nz)/scale;return {x:wx,z:wz,y:g(wx,wz)};});
     if(positions.some(p=>!Number.isFinite(p.y)||Math.abs(p.y-ch)>.65||!safe(p.x,p.z,p.y)))continue;
     if(positions.some(p=>{for(let t=.25;t<1;t+=.25){const x=c.x+(p.x-c.x)*t,z=c.z+(p.z-c.z)*t,y=g(x,z);if(!Number.isFinite(y)||Math.abs(y-ch)>.65)return true;}try{return !cross(c.x,c.z,p.x,p.z)}catch{return true;}}))continue;
     // Keep the entire fighting space on traversable terrain, not just individual feet.
     const cpos=ctx.toWorld(c.x,c.z,ch),points=positions.map(p=>ctx.toWorld(p.x,p.z,p.y));
     candidates.push({score:dist+Math.max(...positions.map(p=>Math.abs(p.y-ch)))*4+Math.abs(Math.sin(a-ctx.yaw))*.3,center:cpos,positions:points,rx,rz,nx,nz,angle:a});
    }
   }if(candidates.length>=8)break;}
   if(candidates.length)break;
  }
  if(!candidates.length)return null;
  candidates.sort((a,b)=>a.score-b.score);
  // Check visibility from the actual camera to each actor against exterior geometry.
  const obstacles=[];ctx.scene.updateMatrixWorld(true);ctx.scene.traverseVisible(o=>{if(!o.isMesh||o.isInstancedMesh||o.isSkinnedMesh||!o.geometry||o.material?.transparent||o.material?.opacity<.8)return;const geo=o.geometry;if(!geo.boundingBox)geo.computeBoundingBox();const box=geo.boundingBox;if(!box)return;const s=new T.Vector3();o.getWorldScale(s);if((box.max.y-box.min.y)*Math.abs(s.y)>.75)obstacles.push(o);});
  const ray=new T.Raycaster(),dir=new T.Vector3();
  for(const f of candidates.slice(0,32)){const camera=f.center.clone().add(new T.Vector3(f.nx*13.4,7.5,f.nz*13.4));let hits=0;for(const p of f.positions){const chest=p.clone().add(new T.Vector3(0,.82,0));dir.copy(chest).sub(camera);ray.set(camera,dir.clone().normalize());ray.far=dir.length()-.30;if(ray.intersectObjects(obstacles,false).length)hits++;}if(!hits)return f;}
  return null;
 }
 function init(){const ctx=context(),restore=ctx.activate?.(),formation=find(ctx);if(!formation){restore?.();failed=true;window.runaterraMenuHooks.fieldState={active:false,error:'No hay un campo exterior despejado cercano. Sal a una zona abierta para combatir.'};return false;}
  const group=new T.Group();ctx.scene.add(group);const cam=new T.PerspectiveCamera(42,innerWidth/innerHeight,.08,180);const a={ctx,restore,formation,group,cam,models:new Map(),heroVisible:hero.visible,shade:ctx.shade,shadeVisible:ctx.shade?.visible,last:0,eventId:0,eventStart:0};active=a;hero.visible=false;if(a.shade)a.shade.visible=false;document.body.classList.add('field-combat');
  const fill=new T.HemisphereLight(0xffefd5,0x30445b,.6);group.add(fill);
  window.runaterraMenuHooks.fieldState={active:true,models:0,region:ctx.label,exterior:true,fromInterior:ctx.fromInterior,positions:formation.positions.map(p=>p.toArray())};return true;
 }
 async function load(a,u){const item={};a.models.set(u.id,item);try{const bytes=await parent.getChampion(u.key),g=await new GLTFLoader().parseAsync(new Uint8Array(bytes).slice().buffer,'');if(active!==a)return;const obj=g.scene;
  obj.traverse(o=>{if(o.isMesh){o.frustumCulled=false;o.castShadow=true;o.receiveShadow=true;if(/^(Mushroom|Harmonica|Joke|Wolverine|cane|Azakana|Sushi|Fish|Instrument|IvernApple_Mat|Bird|mask$)|smear|_blur|_fish_|^blades$/i.test(o.material?.name||''))o.visible=false}});
  const idle=g.animations.find(c=>/^(raw_)?idle_?[01]?(_(base|raw|loop|first|var0))?$/i.test(c.name))||g.animations.find(c=>/^idle/i.test(c.name));const mixer=idle?new T.AnimationMixer(obj):null;if(mixer){mixer.clipAction(idle).play();mixer.update(.15)}obj.updateMatrixWorld(true);
  const pts=[],v=new T.Vector3();obj.traverseVisible(o=>{if(!o.isMesh||!o.geometry?.attributes.position)return;o.skeleton?.update();for(let i=0;i<o.geometry.attributes.position.count;i++){o.getVertexPosition(i,v).applyMatrix4(o.matrixWorld);if(Number.isFinite(v.y))pts.push([v.x,v.y,v.z]);}});if(!pts.length)throw Error('Modelo vacío');
  const q=(axis,t)=>{const a=pts.map(v=>v[axis]).sort((a,b)=>a-b);return a[Math.min(a.length-1,Math.floor(a.length*t))]};const center=new T.Vector3((q(0,.01)+q(0,.99))/2,q(1,.012),(q(2,.01)+q(2,.99))/2);const size=Math.max(q(1,.985)-center.y,.01);
  const pivot=new T.Group();pivot.add(obj);obj.position.sub(center);pivot.scale.setScalar((parent.runaterraEchoHeight?.[u.key]||1.82)/size);a.group.add(pivot);Object.assign(item,{pivot,mixer});
 }catch(e){item.error=String(e);}}
 function tick(now){const state=parent.runaterraArena?.visual;if(!state?.units?.length){stop();return false;}if(failed)return false;if(!active&&!init())return false;const a=active,dt=Math.min(.06,(now-(a.last||now))/1000);if(now-a.last<34)return true;a.last=now;
  const f=a.formation,current=state.units.filter(u=>u.hp>0);
  for(const [id,m] of a.models)if(m.pivot)m.pivot.visible=current.some(u=>u.id===id);
  if(state.event&&a.eventId!==state.event.serial){a.eventId=state.event.serial;a.eventStart=now;}
  for(const u of current){let m=a.models.get(u.id);if(!m){load(a,u);continue;}if(!m.pivot)continue;
   const team=current.filter(x=>x.side===u.side),i=team.findIndex(x=>x.id===u.id),idx=(u.side?2:0)+i;const p=f.positions[idx].clone(),other=f.positions[u.side?0:2];if(team.length===1)p.lerp(f.positions[idx+1],.35);
   const t=(now-a.eventStart)/560;if(state.event?.actor===u.id&&t>=0&&t<1)p.lerp(other,.08*Math.sin(t*Math.PI));
   m.pivot.position.copy(p);m.pivot.position.y+=.045;m.pivot.rotation.y=Math.atan2(other.x-p.x,other.z-p.z);m.mixer?.update(dt);
  }
  a.cam.aspect=innerWidth/innerHeight;a.cam.position.copy(f.center).add(new T.Vector3(f.nx*13.4,7.5,f.nz*13.4));a.cam.lookAt(f.center.clone().add(new T.Vector3(0,.8,0)));a.cam.updateProjectionMatrix();renderer.render(a.ctx.scene,a.cam);
  window.runaterraMenuHooks.fieldState={active:true,region:a.ctx.label,exterior:true,fromInterior:a.ctx.fromInterior,models:[...a.models.values()].filter(m=>m.pivot?.visible).length,activeIds:current.map(u=>u.id),positions:f.positions.map(p=>p.toArray()),errors:[...a.models.values()].filter(m=>m.error).map(m=>m.error)};return true;
 }
 return {tick,stop};
}
