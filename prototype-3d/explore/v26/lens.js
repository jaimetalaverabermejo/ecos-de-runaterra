// The map generators keep their original batches. Remember the logical owner of each row.
export function lens(T,canvas,scene,hero){
 const clamp=T.MathUtils.clamp
 let target=1,zoom=1,tilt=0,angle=0
 function scale(n){target=clamp(target*n,.39,1.88)}
 canvas.addEventListener('wheel',e=>{e.preventDefault();scale(Math.exp(clamp(e.deltaY*(e.deltaMode?16:1),-230,230)*.00145))},{passive:false})
 const reset=()=>{target=1;tilt=0}
 canvas.addEventListener('dblclick',reset)
 window.addEventListener('keydown',e=>{
  if(e.ctrlKey||e.metaKey||e.altKey||e.target.matches?.('input,textarea'))return
  if(['+','=','Add'].includes(e.key))scale(.88)
  if(e.key==='-'||e.key==='Subtract')scale(1/.88)
  if(e.key==='0')reset()
 })
 const sph=new T.Spherical(),seen=new WeakSet(),blocks=new Map(),grid=new Map(),fading=new Set(),dirty=new Set()
 const mx=new T.Matrix4(),local=new T.Matrix4(),bounds=new T.Box3(),zero=new T.Matrix4().makeScale(0,0,0)
 const visible=m=>{for(;m;m=m.parent)if(!m.visible)return false;return true}
 
 function index(m){
  if(!m.isMesh||m.isSkinnedMesh||m.isSprite||m.__ghost||seen.has(m)||Array.isArray(m.material))return
  seen.add(m)
  let root=m,owner
  while(root){if(root===hero)return;owner=owner||root.__owner;root=root.parent}
  if(!owner&&!m.__owners&&!m.__solid)return
  m.updateWorldMatrix(true,false)
  const g=m.geometry
  if(!g.boundingBox)g.computeBoundingBox()
  for(let i=0;i<(m.isInstancedMesh?m.count:1);i++){
   const id=owner||m.__owners?.[i]
   if(!id&&!m.__solid)continue
   if(m.isInstancedMesh){m.getMatrixAt(i,local);mx.multiplyMatrices(m.matrixWorld,local)}
   else mx.copy(m.matrixWorld)
   bounds.copy(g.boundingBox).applyMatrix4(mx)
   const {min:a,max:b}=bounds
   if(bounds.isEmpty()||!Number.isFinite(a.x+b.x+a.z+b.z))continue
   if(!id&&(b.y-a.y<.37||b.x-a.x>42||b.z-a.z>42))continue
   const tag=id||m.uuid+'_'+i
   let block=blocks.get(tag)
   if(!block){block={items:[],tag};blocks.set(tag,block)}
   block.items.push({m,i});if(fading.has(block))pending.add(block)
   if(b.y-a.y<.055||b.x-a.x>85||b.z-a.z>85)continue
   const box=bounds.clone().expandByScalar(.065),part={box,block,m}
   for(let x=Math.floor(box.min.x/6);x<=Math.floor(box.max.x/6);x++)for(let z=Math.floor(box.min.z/6);z<=Math.floor(box.max.z/6);z++){
    const k=x*65536+z;if(!grid.has(k))grid.set(k,[]);grid.get(k).push(part)
   }
  }
 }
 function glass(m){
  const mat=m.material.clone();mat.transparent=true;mat.depthWrite=false;mat.opacity=.067;mat.side=T.FrontSide;mat.alphaTest=0;return mat
 }
 function switchBlock(block,on){
  for(const p of block.items){
   const {m,i}=p
   if(!!p.active===on)continue
   p.active=on
   if(!m.isInstancedMesh){
    if(on){p.original=m.material;m.material=glass(m)}
    else{m.material.dispose();m.material=p.original}
    continue
   }
   const data=m.__glass??={hidden:new Map(),mesh:null}
   if(on){
    const orig=new T.Matrix4();m.getMatrixAt(i,orig);data.hidden.set(i,orig);m.setMatrixAt(i,zero)
   }else{m.setMatrixAt(i,data.hidden.get(i));data.hidden.delete(i)}
   dirty.add(m)
  }
 }
 const col=new T.Color()
 function rebuild(m){
  const d=m.__glass
  m.instanceMatrix.needsUpdate=true
  if(!d.hidden.size){if(d.mesh)d.mesh.visible=false;return}
  if(!d.mesh||d.mesh.instanceMatrix.count<d.hidden.size){
   if(d.mesh){d.mesh.removeFromParent();d.mesh.material.dispose();d.mesh.dispose()}
   const ghost=new T.InstancedMesh(m.geometry,glass(m),Math.max(8,d.hidden.size*2))
   ghost.__ghost=true;ghost.frustumCulled=false;ghost.raycast=()=>{};m.add(ghost);d.mesh=ghost
  }
  let j=0;const g=d.mesh;g.visible=true
  for(const [i,t] of d.hidden){g.setMatrixAt(j,t);if(m.instanceColor){m.getColorAt(i,col);g.setColorAt(j,col)}j++}
  g.count=j;g.instanceMatrix.needsUpdate=true;if(g.instanceColor)g.instanceColor.needsUpdate=true
 }
 const ray=new T.Ray(),hit=new T.Vector3(),aim=new T.Vector3(),found=new Set(),cells=new Set()
 const pending=new Set();let frame=0,prevRoom
 function check(camera,room){
  if(frame++%15===0||room!==prevRoom){scene.traverseVisible(index);prevRoom=room}
  for(const b of pending)switchBlock(b,true);pending.clear();found.clear();cells.clear()
  const a=camera.position,p=hero.position
  for(let x=Math.floor((Math.min(a.x,p.x)-.4)/6);x<=Math.floor((Math.max(a.x,p.x)+.4)/6);x++)
   for(let z=Math.floor((Math.min(a.z,p.z)-.4)/6);z<=Math.floor((Math.max(a.z,p.z)+.4)/6);z++){
    const bin=grid.get(x*65536+z);if(bin)cells.add(bin)
   }
  ray.origin.copy(a)
  for(const h of [1.49,.89,.34]){
   aim.copy(p);aim.y+=h;ray.direction.subVectors(aim,a).normalize()
   const far=a.distanceTo(aim)-.15
   for(const bin of cells)for(const {box,block,m} of bin){
    if(found.has(block)||!visible(m))continue
    if(box.containsPoint(a)||(ray.intersectBox(box,hit)&&hit.distanceTo(a)<far))found.add(block)
   }
  }
  for(const b of found){b.linger=3;if(!fading.has(b)){switchBlock(b,true);fading.add(b)}}
  for(const b of fading)if(!found.has(b)&&--b.linger<=0){switchBlock(b,false);fading.delete(b)}
  for(const m of dirty)rebuild(m);dirty.clear()
 }
 return {drag(d){tilt=clamp(tilt+d*.005,-.7,.98)},
 adjust(offset,dt){const f=1-Math.exp(-dt*15);zoom+=(target-zoom)*f;angle+=(tilt-angle)*f
 sph.setFromVector3(offset);sph.radius*=zoom;sph.phi=clamp(sph.phi-angle,.19,1.46);offset.setFromSpherical(sph)},
 check}
}
