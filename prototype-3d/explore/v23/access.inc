}
const rooms=new Map();
for(const q of zones)for(const [i,item] of q.structures.entries()){
 const p=plan(q,item,i),{name,id,exit}=p,[a,b,w,d]=item.rect;
 const out=nearestFloor(...worldPoint(q,a+w/2,b+d+.54),4,(x,z)=>zoneAt(x,z)===q&&z>=q.z0+b+d);
 if(!out)throw Error('Puerta sin acceso '+name);
 rooms.set(id,p);
 const group=new T.Group();group.visible=false;builtFloors.set(id,group);interior.add(group);
 addTarget('Entrar · '+name,...out,()=>{
  if(!group.userData.cutaway)furnish(T,group,p);
  teleport(0,exit-1.5,{id,out,name});
 });
 addTarget('Salir',0,exit,()=>teleport(...out),{room:id});
 const who=id==='NO03_Mansion_Basilich'?'Darius':id==='NO04_Casa_02'?'Rell':null;
 if(who){
  npcDoors.set(id,out);
  addTarget(who,0,-2,()=>dialogue(who,['…']),{room:id,mesh:marker(group,0,0,-2),phase:q.id})
 }
}
