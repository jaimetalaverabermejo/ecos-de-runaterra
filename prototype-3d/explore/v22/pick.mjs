export function survey({T,scene,renderer,camera,hero,state,zoneAt,key}){
 const r=new T.Raycaster(),vec=p=>p.toArray().map(n=>+n.toFixed(4));
 function snap(x,y,ground){
   renderer.render(scene,camera);
   const screen=renderer.domElement;
   r.setFromCamera(new T.Vector2(x*2-1,1-y*2),camera);
   const meshes=[];
   scene.traverseVisible(o=>{
     if(!o.isMesh||o.material?.visible===false||o.material?.transparent&&o.material.depthWrite===false||o.renderOrder<0||o.count===0)return;
     for(let q=o;q;q=q.parent)if(q===hero)return;
     const part=o.userData.part||'';
     if(ground&&(o.isInstancedMesh&&!state.room||/stalks|leaf|petal|spray|meadow|frond/.test(part)))return;
     if(!o.frustumCulled&&o.isInstancedMesh&&!o.name)return;
     meshes.push(o)
   });
   const hits=r.intersectObjects(meshes,false);
   const hit=hits.find(h=>h.distance<125&&(!ground||h.normal?.y>.42||h.face?.normal?.y>.42));
   if(!hit)return null;
   const obj=hit.object,room=state.room?.id||state.room||null;
   const q=room?null:zoneAt(hit.point.x,hit.point.z)||zoneAt(state.x,state.z);
   const at=vec(hit.point),ancestors=[];
   for(let p=obj;p;p=p.parent)if(p.name)ancestors.push(p.name);
   let anchor=null;
   if(hit.instanceId!=null){
    const m=new T.Matrix4();obj.getMatrixAt(hit.instanceId,m);
    anchor=vec(new T.Vector3().setFromMatrixPosition(m.premultiply(obj.matrixWorld)))
   }
   let image='';
   try{
    const c=document.createElement('canvas');c.width=640;c.height=Math.round(640*screen.height/screen.width);
    const ctx=c.getContext('2d');ctx.drawImage(screen,0,0,c.width,c.height);
    ctx.translate(x*c.width,y*c.height);
    for(const [color,width] of [['#141c2b',5],['#ffdc68',2]]){
      ctx.strokeStyle=color;ctx.lineWidth=width;ctx.beginPath();ctx.arc(0,0,11,0,Math.PI*2);ctx.stroke();ctx.strokeRect(-1,-1,2,2);
    }
    image=c.toDataURL('image/jpeg',.76)
   }catch{}
   return {version:22,scene:key,room,zone:q?.key??q?.id??null,place:document.getElementById('zone')?.textContent||key,position:at,
     tile:q&&Number.isFinite(q.x0)?[+(at[0]-q.x0).toFixed(3),+(at[2]-q.z0).toFixed(3)]:null,
     part:obj.userData.part||obj.name||obj.geometry.type,path:ancestors,instance:hit.instanceId??null,anchor,
     player:vec(hero.position),camera:vec(camera.position),rotation:vec(camera.quaternion),fov:camera.fov,screen:[x,y],image};
 }
 window.ecosProject=note=>{
   if(note.scene!==key||note.room!==(state.room?.id||state.room||null))return null;
   const hit=new T.Vector3(...note.position);
   if(hit.distanceTo(camera.position)>50)return null;
   hit.project(camera);
   if(Math.abs(hit.z)>1||Math.abs(hit.x)>.98||Math.abs(hit.y)>.97)return null;
   return [(1+hit.x)*50,(1-hit.y)*50]
 };
 window.ecosPick=snap;
 window.addEventListener('keydown',e=>{
   if(e.code==='KeyN'&&!e.repeat&&!e.altKey&&!e.ctrlKey&&!e.metaKey&&!document.querySelector('dialog[open]')){
     e.preventDefault();e.stopImmediatePropagation();parent.ecosBook?.()
   }
 },true)
}
