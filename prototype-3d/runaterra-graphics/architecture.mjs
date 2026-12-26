export function buildTerraceLodge(TH,unit,footprint,grain,slateMap,{top,scene,upper=false}){
  const [left,north,wide,deep]=footprint,x=left+wide/2,z=north+deep/2;
  const house=new TH.Group(),batches=new Map(),tmp=new TH.Object3D(),Y=new TH.Vector3(0,1,0);
  house.position.set(x*unit,top(x,z),z*unit);scene.add(house);
  const W=wide*unit/2-.38,D=deep*unit/2-.54;
  const cube=new TH.BoxGeometry(),rod=new TH.CylinderGeometry(1,1,1,10),ball=new TH.SphereGeometry(1,12,8),ring=new TH.TorusGeometry(1,.085,6,24);
  const wood=new TH.MeshStandardMaterial({map:grain,roughness:.83}),stone=new TH.MeshStandardMaterial({map:slateMap,roughness:.93});
  const plain=new TH.MeshStandardMaterial({roughness:.82}),brass=new TH.MeshStandardMaterial({roughness:.46,metalness:.34});
  const paper=new TH.MeshStandardMaterial({color:0xffe7b6,emissive:0xffad4d,emissiveIntensity:.72});
  const flame=new TH.MeshStandardMaterial({color:0xffbe6c,emissive:0xff6916,emissiveIntensity:2.1});
  const oak=0xa85b39,ink=0x492c30,red=0x9e3f31,gold=0xe6ae5a,jade=0x23515a;
  function put(g,mat,c,p,scale,q){
   const key=g.id+'/'+mat.id;
   if(!batches.has(key))batches.set(key,{g,mat,list:[]});
   tmp.position.fromArray(p);tmp.scale.fromArray(scale);tmp.quaternion.identity();if(q)tmp.quaternion.copy(q);
   tmp.updateMatrix();batches.get(key).list.push([tmp.matrix.clone(),new TH.Color(c)])
  }
  function box(c,a,b,e,s,t,v,mat=wood){put(cube,mat,c,[a,b,e],[s,t,v])}
  function line(a,b,r,c,mat=wood,round=false){
   const u=new TH.Vector3(...a),v=new TH.Vector3(...b),dir=v.clone().sub(u);
   put(round?rod:cube,mat,c,u.lerp(v,.5).toArray(),[r,dir.length()+.008,r],new TH.Quaternion().setFromUnitVectors(Y,dir.normalize()))
  }
  function medallion(a,b,e,r){
   put(ring,brass,gold,[a,b,e],[r,r,r]);
   for(let j=0;j<4;j++){let t=j*Math.PI/2;
    line([a+r*.7*Math.cos(t),b+r*.7*Math.sin(t),e],[a-r*.7*Math.sin(t),b+r*.7*Math.cos(t),e],r*.14,gold,brass)}
  }
  // Stone footing, plaster, and a continuous timber frame around all four sides.
  box(0x605952,0,.02,0,W*2+.18,.91,D*2+.18,stone);
  box(0xffdfae,0,1.94,0,W*2,3.04,D*2,plain);
  for(const s of [-1,1]){
   for(let i=0;i<10;i++)box([0x968a75,0x897e70,0xb0a38b][i%3],(i-4.5)*W*.2,.04,s*(D+.12),W*.2-.023,.79,.27,stone);
   for(let i=0;i<8;i++)box(i%2?0x998e77:0x837c68,s*(W+.1),.04,(i-3.5)*D*.25,.26,.79,D*.25-.024,stone);
   for(const h of [.49,1.07,2.88,3.29]){
    box(ink,0,h,s*(D+.065),W*2+.29,.145,.18);
    box(ink,s*(W+.065),h,0,.18,.145,D*2+.29)
   }
   for(let j=-13;j<=13;j++)box(j%2?oak:0x915036,j*W/13.5,.78,s*(D+.023),W/13.5-.018,.45,.075);
   for(const a of [-W,-1.23,1.23,W]){
    box(red,a,1.93,s*(D+.13),.24,3.04,.24);
    for(const h of [.56,2.98])box(ink,a,h,s*(D+.13),.32,.22,.33);
    box(gold,a,2.92,s*(D+.13),.34,.04,.34,brass);
    box(oak,a,3.18,s*(D+.31),.31,.2,1.35);
    line([a,2.64,s*(D+.16)],[a,3.19,s*(D+.86)],.14,ink);
    box(gold,a,3.18,s*(D+1),.19,.13,.04,brass)
   }
   for(const side of [-1,1]){
    const a=side*2.35,e=s*(D+.13);
    box(ink,a,1.99,e,1.79,1.61,.14);
    box(0xffffff,a,2,e+s*.09,1.53,1.36,.055,paper);
    for(let i=-3;i<=3;i++)box(ink,a+i*.219,2,e+s*.132,.047,1.4,.05);
    for(const h of [1.47,1.63,2.31,2.49])box(ink,a,h,e+s*.139,1.56,.048,.057);
    box(oak,a,1.18,e+s*.09,1.96,.14,.4);
    box(ink,a,2.83,e+s*.11,1.94,.13,.41)
   }
   for(const e of [-1.89,0,1.89]){
    box(ink,s*(W+.11),1.96,e,.14,1.46,1.57);
    box(0xffffff,s*(W+.195),1.96,e,.045,1.23,1.34,paper);
    for(let i=-2;i<=2;i++)box(ink,s*(W+.23),1.96,e+i*.25,.07,1.29,.048);
    for(let i=-1;i<=1;i++)box(ink,s*(W+.23),1.96+i*.41,e,.07,.044,1.39)
   }
   for(const e of [-1,1])box(red,s*(W+.1),1.89,e,.22,3.01,.22)
  }
  // Paired doors with bronze pulls and a carved transom.
  box(ink,0,1.46,D+.18,2.27,2.97,.2);
  for(let i=-5;i<5;i++)box(i%2?oak:0x94452c,(i+.5)*.198,1.41,D+.298,.185,2.55,.09);
  for(let i=-1;i<=1;i++)box(ink,i,1.4,D+.35,.1,2.65,.115);
  for(const h of [.23,.88,2.48,2.68])box(ink,0,h,D+.36,2.14,.095,.12);
  for(const s of [-1,1])put(ring,brass,gold,[s*.18,1.4,D+.44],[.098,.124,.18]);
  box(jade,0,2.98,D+.36,1.85,.44,.17,plain);
  medallion(0,2.98,D+.47,.19);
  for(const s of [-1,1])for(let i=0;i<3;i++)box(gold,s*(.42+.1*i),2.88+.095*i,D+.46,.34,.024,.032,brass);
  box(0xb9a88e,0,-.148,D+.32,2.55,.45,.67,stone);
  // Tile courses follow the same curved profile as the fascia and rafters.
  const A=W+1.01,F=D+1.14;
  function roof(u,v,s){
   return [u*(A-.45*(1-v)),3.48+2.25*(1-v)**1.65+(.18+.64*v*v)*Math.abs(u)**5,s*F*v]
  }
  for(const s of [-1,1]){
   const verts=[],colors=[];
   const tri=(a,b,c,tint)=>{verts.push(...a,...b,...c);for(let i=0;i<3;i++)colors.push(...new TH.Color(tint).toArray())};
   for(let j=0;j<12;j++)for(let i=0;i<32;i++){
    const u=i/16-1,v=j/12,t=(j+1)/12;
    const a=roof(u,v,s),b=roof(u+.0625,v,s),c=roof(u,t,s),e=roof(u+.0625,t,s);
    const color=[0x347372,0x296367,0x437e78,0x2d6d70,0x325f69][(j*31+i*17+i*j)%5];
    tri(a,b,c,color);tri(c,b,e,color);
    line(a,c,.033,0x558b83,plain,true);line(c,e,.035,0x1e454f,plain);
    if(i===0||i===31){
     const u0=i===0?-1:1,aa=roof(u0,v,s),bb=roof(u0,t,s);
     line(aa,bb,.19,ink);line(aa.map((p,k)=>p+(k===1?.108:0)),bb.map((p,k)=>p+(k===1?.108:0)),.048,gold,brass,true);
    }
    if(j===11){
     line(c,e,.18,ink);line([c[0],c[1]+.105,c[2]],[e[0],e[1]+.105,e[2]],.036,gold,brass,true);
     put(rod,plain,jade,[c[0],c[1],c[2]+s*.103],[.087,.13,.087],new TH.Quaternion().setFromAxisAngle(new TH.Vector3(1,0,0),Math.PI/2))
    }
   }
   const g=new TH.BufferGeometry();g.setAttribute('position',new TH.Float32BufferAttribute(verts,3));g.setAttribute('color',new TH.Float32BufferAttribute(colors,3));g.computeVertexNormals();
   const tiles=new TH.Mesh(g,new TH.MeshStandardMaterial({vertexColors:true,side:TH.DoubleSide,roughness:.67}));tiles.castShadow=tiles.receiveShadow=true;house.add(tiles);
   for(let j=0;j<24;j++){
    const a=roof(j/12-1,0,s),b=roof((j+1)/12-1,0,s);
    if(s>0)line(a,b,.148,jade,plain,true);
    const t=j/24,h=2.25*(1-t*D/F)**1.65;
    for(const dir of [-1,1])box(j%2?oak:0x854633,dir*W,3.32+h/2,s*(t+.5/24)*D,.19,h+.14,D/24+.009)
   }
   for(const dir of [-1,1]){
    const a=roof(dir,1,s),b=[a[0]+dir*.24,a[1]+.23,a[2]+s*.1];
    line(a,b,.12,jade,plain,true);line(b,[b[0]+dir*.06,b[1]+.24,b[2]],.07,gold,brass,true);
    for(let i=0;i<10;i++){
     const a=roof(dir,i/10,s),b=roof(dir,(i+1)/10,s);
     a[0]=b[0]=dir*(W+.15);a[1]-=.24+.60*(i/10)**2;b[1]-=.24+.60*((i+1)/10)**2;line(a,b,.16,ink)
    }
   }
   const r=roof(s,0,1);
   line(r,[r[0]+s*.36,r[1]+.31,0],.14,jade,plain,true);
   put(ring,brass,gold,[s*(W+.117),4.13,0],[.32,.32,.32],new TH.Quaternion().setFromAxisAngle(Y,Math.PI/2));
  }
  // Silk lanterns, woven baskets, rice sheaves and ceramic pots.
  if(!upper)for(const s of [-1,1]){
   const a=s*1.35,e=D+.86;
   line([a,3.21,e],[a,2.77,e],.022,ink,wood,true);
   put(ball,flame,0xffffff,[a,2.48,e],[.244,.334,.244]);
   for(const h of [2.17,2.78])box(ink,a,h,e,.31,.088,.31);
   for(let j=0;j<8;j++){
    let t=j*Math.PI/4,b=[a+.26*Math.cos(t),2.48,e+.26*Math.sin(t)];
    for(const k of [-1,1])line(b,[a+.16*Math.cos(t),2.48+k*.3,e+.16*Math.sin(t)],.017,red,wood,true)
   }
   line([a,2.16,e],[a,1.9,e],.035,red,wood,true);
   const light=new TH.PointLight(0xff9b43,1.8,2.7);light.position.set(a,2.43,e+.1);house.add(light);
   for(let j=0;j<2;j++){
    const px=s*(2.44+j*.63),pz=D+.27,h=j?.34:.53;
    put(ball,plain,s<0?0x337271:0xba7636,[px,h*.34,pz],[h*.65,h,h*.64]);
    for(let k=0;k<4;k++)put(rod,plain,s<0?jade:0x815231,[px,(.32+.25*k)*h,pz],[h*(.69-.046*k),.031,h*(.69-.046*k)]);
    for(let i=0;i<13;i++){
     const theta=i*2.4,r=h*(.41+.38*Math.sin(i*8)**2),v=[px+r*Math.sin(theta),h*(1.71+.46*Math.cos(i)**2),pz+r*Math.cos(theta)];
     line([px,.78*h,pz],v,.015,s<0?0x4f823e:0xd19a45,plain,true);
     put(ball,plain,s<0?(i%2?0x83a948:0x518548):0xe9b657,v,[.059,.13,.047])
    }
   }
  }
  for(const {g,mat,list} of batches.values()){
   const mesh=new TH.InstancedMesh(g,mat,list.length);
   list.forEach(([mx,c],i)=>{mesh.setMatrixAt(i,mx);mesh.setColorAt(i,c)});
   mesh.castShadow=mat!==flame&&mat!==paper;mesh.receiveShadow=true;house.add(mesh)
  }
  return house
 }
