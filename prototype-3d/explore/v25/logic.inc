const palaceDoor=nearestFloor(77.5,54.45,1.5);
addTarget('Entrar en la mansión de Vladimir',...palaceDoor,()=>visitBastion('V0','entry',palaceDoor));
const chamber=new T.Group();interior.add(chamber);
const duke=approachBastion(bastionPlans.V1,[19.8,4.65],true);
npcDoors.set('V1',palaceDoor);
addTarget('Vladimir',...duke,()=>dialogue('Vladimir',['Los libros más interesantes de esta casa no llevan título.']),{room:'V1',mesh:marker(chamber,0,0,0),phase:5});
function unlock(flag){
 locks[flag]=true;
 for(const g of builtFloors.values())g.userData.locks?.(locks);
 save()
}
for(const plan of Object.values(bastionPlans)){
 for(const link of plan.links){
  const pos=approachBastion(plan,link.point,true);
  const out=id=>id.startsWith('V')?palaceDoor:id==='R'?state.room.out:courtDoor;
  if(link.unlock){
   const hatch=link.unlock==='hatch',label=hatch?(plan.id==='P0'?'Levantar la argolla':'Soltar el cerrojo'):plan.id==='V0'?'Tirar del libro sin título':'Girar la rosa de piedra';
   addTarget(label,...pos,()=>unlock(link.unlock),{room:plan.id,enabled:()=>!locks[link.unlock]})
  }
  addTarget(link.label,...pos,()=>{
   if(link.go){
    if(link.go==='S1'&&plan.id==='S2'&&!secretOpen)openService();
    visitBastion(link.go,link.spawn,out(link.go))
   }else teleport(...out(plan.id))
  },{room:plan.id,enabled:()=>link.unlock?locks[link.unlock]:!link.hidden||secretOpen});
 }
}
function openService(){
 secretOpen=true;unlock('service');
 const group=builtFloors.get('S1');
 if(group)group.userData.service?.();
}
const clues={
 P0:'Oeste · Servicio    /    Este · Aposentos    ·    Revisa la alfombra central.',
 P1:'La escalera de regreso está en el ala este.',
 S1:'En el registro del norte hay una marca de cantero.',
 S2:'Sigue las rosas de cobre hacia el este.',
 R:'Norte · Biblioteca    /    Sur · Criptas',
 V0:'Oeste · Biblioteca    /    Este · Comedor',
 V1:'Oeste · Alcoba    /    Este · Gabinete'
};
function mapFloor(ctx,p){
 const {width:w,height:h}=ctx.canvas;
 const s=Math.min((w-6)/p.width,(h-6)/p.height);
 ctx.save();ctx.fillStyle='#171522';ctx.fillRect(0,0,w,h);
 ctx.translate((w-s*p.width)/2,(h-s*p.height)/2);ctx.scale(s,s);
 if(!p.mapCanvas){
  const c=document.createElement('canvas');c.width=p.width*4;c.height=p.height*4;
  const g=c.getContext('2d');g.fillStyle='#a8937a';
  p.cells.forEach((row,z)=>{for(let x=0;x<p.width;x++)if(row[x]==='.')g.fillRect(x*4,z*4,4,4)});
  g.fillStyle='#5e4d43';for(const f of p.fixtures)g.fillRect(...f.rect.map(v=>v*4));
  p.mapCanvas=c
 }
 ctx.drawImage(p.mapCanvas,0,0,p.width,p.height);
 ctx.fillStyle='#302332';for(const r of p.walls)ctx.fillRect(...r);
 if(p.secret&&!secretOpen)ctx.fillRect(...p.secret);
 for(const l of p.links){
  if(l.hidden&&!secretOpen||l.unlock&&!locks[l.unlock])continue;
  ctx.fillStyle='#ffcd68';ctx.fillRect(l.point[0]-1.4,l.point[1]-1.4,2.8,2.8)
 }
 const x=state.x/.67+p.width/2,z=state.z/.67+p.height/2;
 ctx.translate(x,z);ctx.rotate(yaw);ctx.beginPath();ctx.moveTo(0,-6/s);ctx.lineTo(4/s,4/s);ctx.lineTo(0,2/s);ctx.lineTo(-4/s,4/s);ctx.closePath();
 ctx.fillStyle='#fff';ctx.strokeStyle='#312028';ctx.lineWidth=1/s;ctx.stroke();ctx.fill();ctx.restore()
}
