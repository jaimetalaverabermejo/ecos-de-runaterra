// Curved tiled roof: same vertex-coloured tile courses, raised joints, eave
// caps and brass fascia technique as the approved terrace lodge. Local dimensions.
export function buildIoniaRoof(T,w,d,y,H,tint){
 const root=new T.Group(),A=w/2+1.12,F=d/2+.92,course=12,columns=Math.max(12,Math.ceil(2*A/.27)),tmp=new T.Object3D(),up=new T.Vector3(0,1,0),batches=new Map();
 const rod=new T.CylinderGeometry(1,1,1,8),box=new T.BoxGeometry(),ball=new T.SphereGeometry(1,10,7);
 const plain=new T.MeshStandardMaterial({roughness:.72}),brass=new T.MeshStandardMaterial({roughness:.53,metalness:.18}),tile=new T.Color(tint);
 const roof=(u,v,s)=>[u*A*(.69+.31*v),y+H*(1-v)**1.65+(.11+Math.min(.83,H*.48)*v*v)*Math.abs(u)**5,s*F*v];
 function put(geo,mat,c,p,scale,q){let key=geo.id+':'+mat.id;if(!batches.has(key))batches.set(key,{geo,mat,rows:[]});tmp.position.fromArray(p);tmp.scale.fromArray(scale);tmp.quaternion.identity();if(q)tmp.quaternion.copy(q);tmp.updateMatrix();batches.get(key).rows.push([tmp.matrix.clone(),new T.Color(c)])}
 function line(a,b,r,c,mat=plain,round=false){let u=new T.Vector3(...a),v=new T.Vector3(...b),dir=v.clone().sub(u);put(round?rod:box,mat,c,u.lerp(v,.5).toArray(),[r,dir.length()+.01,r],new T.Quaternion().setFromUnitVectors(up,dir.normalize()))}
 const fascia=0x20323d,gold=0xd6a256,wood=0x59362c;
 for(const s of [-1,1]){
  const pos=[],rgb=[],verts=(a,b,c,color)=>{pos.push(...a,...b,...c);for(let j=0;j<3;j++)rgb.push(color.r,color.g,color.b)};
  for(let j=0;j<course;j++)for(let i=0;i<columns;i++){
   let u=i/columns*2-1,u1=(i+1)/columns*2-1,v=j/course,v1=(j+1)/course;
   let a=roof(u,v,s),b=roof(u1,v,s),c=roof(u,v1,s),e=roof(u1,v1,s);
   let col=tile.clone().multiplyScalar([.85,1.02,1.13,1.26,.98][(i*17+j*31+i*j)%5]);
   verts(a,b,c,col);verts(c,b,e,col);
   if(i%2===0)line(a,c,.033,tile.clone().multiplyScalar(1.7),plain,true);
   line(c,e,.028,tile.clone().multiplyScalar(.62));
   if(i===0||i===columns-1){
    let u0=i===0?-1:1,aa=roof(u0,v,s),bb=roof(u0,v1,s);
    line(aa,bb,.19,fascia);line([aa[0],aa[1]+.10,aa[2]],[bb[0],bb[1]+.10,bb[2]],.052,gold,brass,true);
   }
   if(j===course-1){line(c,e,.20,fascia);line([c[0],c[1]+.1,c[2]],[e[0],e[1]+.1,e[2]],.042,gold,brass,true);
    put(rod,plain,tile.clone().multiplyScalar(1.15),[c[0],c[1]-.015,c[2]+s*.08],[.083,.14,.083],new T.Quaternion().setFromAxisAngle(new T.Vector3(1,0,0),Math.PI/2));
    if(i%3===0)put(box,plain,wood,[c[0],c[1]-.19,c[2]-s*.20],[.15,.28,.62]);
   }
  }
  const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(pos,3));geo.setAttribute('color',new T.Float32BufferAttribute(rgb,3));geo.computeVertexNormals();
  const mesh=new T.Mesh(geo,new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,roughness:.67}));mesh.castShadow=mesh.receiveShadow=true;root.add(mesh);
  for(const u of [-1,1]){
   const a=roof(u,.75,s),b=roof(u,1,s),tip=[b[0]+u*.52,b[1]+.54,b[2]];
   line(a,b,.19,fascia);line(b,tip,.23,fascia);line([b[0],b[1]+.13,b[2]], [tip[0],tip[1]+.13,tip[2]],.072,gold,brass);
   put(ball,brass,gold,[tip[0],tip[1]+.11,tip[2]],[.095,.095,.095]);
  }
 }
 // Ridge and finials remain inside the original roof envelope, with decorative curved tips.
 for(let i=0;i<16;i++){let a=roof(i/8-1,0,1),b=roof((i+1)/8-1,0,1);line([a[0],a[1]+.11,0],[b[0],b[1]+.11,0],.28,fascia);line([a[0],a[1]+.25,0],[b[0],b[1]+.25,0],.055,gold,brass,true)}
 for(const s of [-1,1]){let a=roof(s,0,1);line([a[0]-.22*s,a[1]+.10,0],[a[0]+.37*s,a[1]+.57,0],.17,fascia);put(ball,brass,gold,[a[0]+.37*s,a[1]+.64,0],[.12,.12,.12]);}
 for(const {geo,mat,rows} of batches.values()){let m=new T.InstancedMesh(geo,mat,rows.length);rows.forEach(([mx,c],i)=>{m.setMatrixAt(i,mx);m.setColorAt(i,c)});m.computeBoundingSphere();m.castShadow=m.receiveShadow=true;root.add(m)}
 return root;
}
