 // Refit the traveller around the original pivots. Keep the face and painted insignia.
 head.scale.set(1.115,1.05,1.10)
 trunk.scale.set(1.085,1,1.055)
 bag.scale.set(.93,.92,.95)
 const leather=new T.MeshStandardMaterial({color:0x49232a,roughness:.83}),brass=new T.MeshStandardMaterial({color:0xe9aa53,metalness:.37,roughness:.48}),wine=new T.MeshStandardMaterial({color:0x97263a,roughness:.9}),steel=new T.MeshStandardMaterial({color:0x343349,metalness:.27,roughness:.65})
 function jewel(parent,mat,x,y,z,w,h,d,turn=0){
  const m=new T.Mesh(new T.OctahedronGeometry(1),mat);m.position.set(x,y,z);m.scale.set(w,h,d);m.rotation.z=turn;m.castShadow=true;parent.add(m);return m
 }
 for(const {arm,knee,elbow,side:s} of limbs){
   arm.scale.set(1.04,1,1.08)
   jewel(knee,leather,0,-.074,.095,.082,.105,.032)
   jewel(knee,brass,0,-.068,.115,.049,.067,.018)
   jewel(knee,steel,0,-.068,.123,.037,.048,.015)
   jewel(elbow,brass,s*.039,-.135,.076,.045,.086,.02,-s*.2)
   jewel(elbow,wine,s*.039,-.135,.088,.028,.054,.014,-s*.2)
 }
 // Layered leather pauldron opposite the metal guard
 for(let i=0;i<3;i++){
  const m=new T.Mesh(new T.CylinderGeometry(.098,.134,.061,10),i===1?wine:leather)
  m.position.set(-.035-i*.018,.082-i*.045,0);m.rotation.z=-.42;limbs[0].arm.add(m)
  const rim=new T.Mesh(new T.CylinderGeometry(.132,.137,.011,10),brass);rim.position.y=-.028;m.add(rim)
 }
 jewel(bag,brass,0,-.16,-.116,.081,.099,.016)
 jewel(bag,steel,0,-.16,-.129,.061,.077,.012)
 jewel(bag,brass,0,-.16,-.139,.021,.047,.01)
 const steps=GAIT
 function channel(f,k,r){
  const u=(f%1+1)%1*32,i=Math.floor(u),j=(i+1)%32
  const get=a=>a[i][k]+(u-i)*(a[j][k]-a[i][k])
  return (1-r)*get(steps[0])+r*get(steps[1])
 }
