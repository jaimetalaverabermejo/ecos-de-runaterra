export function createHighCanopy(TH,unit,branchGeo,{pointTree,willow,top,HSH,forest,swaps,shapes,fern,forestBins,fork,sprig,spray,fan,treeColors}){
  const trees=[...pointTree,...(willow?[[willow.x,willow.z,1.58,true]]:[])].map(([x,z,s,pink],i)=>{
   const big=i===pointTree.length;
   return {x:x*unit,z:z*unit,y:top(x,z),s,pink,big,
    width:big?1.18:1.24+.07*HSH(x,z),height:big?1.17:1.21+.08*HSH(z,x)};
  });
  const upper=new TH.Group(),changes=[],mx=new TH.Matrix4();
  forest.add(upper);
  function enlarge(mesh,wood){
   const initial=mesh.instanceMatrix.array.slice();
   for(let i=0;i<mesh.count;i++){
    mesh.getMatrixAt(i,mx);
    const e=mx.elements,px=e[12],pz=e[14];
    let best=Infinity,t;
    for(const a of trees){
     const dist=(px-a.x)**2+(pz-a.z)**2;
     if(dist<best){best=dist;t=a}
    }
    const dy=e[13]-t.y;
    if(!wood&&dy<1.53*t.s)continue;
    const spread=wood==='trunk'?1.13:t.width;
    for(let k=0;k<12;k+=4){e[k]*=spread;e[k+1]*=t.height;e[k+2]*=spread}
    e[12]=t.x+(px-t.x)*t.width;e[13]=t.y+dy*t.height;e[14]=t.z+(pz-t.z)*t.width;
    mesh.setMatrixAt(i,mx)
   }
   changes.push([mesh,initial,mesh.instanceMatrix.array.slice()])
  }
  for(const [mesh,,shape] of swaps){
   if(shape===shapes.bole||shape===shapes.crown)enlarge(mesh,'trunk');
   if(shape===shapes.limb)enlarge(mesh,'limb')
  }
  for(const mesh of forest.children)if(mesh.isInstancedMesh&&mesh.material!==fern)enlarge(mesh,false);
  forestBins.clear();
  for(const t of trees){
   const {x,y,z,s,big,pink}=t,turn=HSH(x,z)*6.283;
   const palette=treeColors?.(x/unit,z/unit)??(pink?[0xc45780,0xe5799a,0xf898b0,0xffbdc4,0xffcfc5]:[0x428052,0x56984c,0x7ab549,0x9aca61,0xb6d977]);
   const start=new TH.Vector3(x+(big?.46:0),y+s*3.23,z);
   const tip=new TH.Vector3(x+.38*s*Math.sin(turn),y+s*(big?5.19:5.63),z+.34*s*Math.cos(turn));
   fork(start,tip,.174*s);
   const count=big?31:17;
   for(let j=0;j<count;j++){
    const a=turn+j*2.4,r=Math.sqrt(j/count),b=HSH(x+j,z);
    const radius=(big?2.54:2.08)*s*r*(.91+.18*b);
    const h=(big?5.74:6.11)-1.17*r*r+.29*Math.sin(a*3+turn)*r+.31*b;
    const c=new TH.Vector3(tip.x+radius*Math.sin(a),y+s*h,tip.z+radius*Math.cos(a));
    const joint=start.clone().lerp(tip,.8-.48*r);
    const elbow=joint.clone().lerp(c,.63);elbow.y-=.26*s;
    fork(joint,elbow,.084*s);fork(elbow,c,.049*s);
    const w=s*(.87+.34*HSH(z+j,x));
    for(let k=0;k<5;k++){
     const angle=a+2.4*k,rho=k===4?.09:.43;
     const tint=palette[Math.max(0,Math.min(4,Math.floor(2.5-1.6*r+k*.36+HSH(x+k,j)-.5)))];
     sprig(spray,fan,c.x+w*rho*Math.sin(angle),c.y+w*(k-2)*.195,c.z+w*rho*Math.cos(angle),w*1.83,w*1.29,w,angle,-.4-.23*k,.38*Math.sin(angle),tint)
    }
   }
  }
  for(const {g,mat,list} of forestBins.values()){
   const mesh=new TH.InstancedMesh(g,mat,list.length);
   list.forEach(([m,c],i)=>{mesh.setMatrixAt(i,m);mesh.setColorAt(i,c)});
   mesh.receiveShadow=true;mesh.castShadow=g===spray||g===branchGeo;
   mesh.computeBoundingSphere();upper.add(mesh)
  }
  forestBins.clear();
  return active=>{
   upper.visible=active;
   for(const [mesh,small,large] of changes){
    mesh.instanceMatrix.array.set(active?large:small);mesh.instanceMatrix.needsUpdate=true;mesh.computeBoundingSphere()
   }
  }
 }
