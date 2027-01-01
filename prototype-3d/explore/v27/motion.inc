 const hem=new T.Group()
 hem.position.set(0,1.034,.137);raw.add(hem)
 for(const o of [...trunk.children,...raw.children])if(/^(Faldon|Orla|Runa)/.test(o.name)){
  if(o.parent===trunk)o.position.add(trunk.anchor);hem.add(o);o.position.sub(hem.position)
 }
 for(const o of trunk.children)if(/^(Cinturon|Hebilla|Aguja|Cuero)/.test(o.name))o.visible=false
 const waist=new T.Mesh(new T.CylinderGeometry(.201,.194,.115,24),wine);waist.scale.z=.82;waist.position.y=.99;raw.add(waist)
 const belt=new T.Mesh(new T.CylinderGeometry(.205,.205,.046,24),leather);belt.scale.z=.83;belt.position.y=1.032;raw.add(belt);jewel(raw,brass,0,1.034,.176,.052,.04,.011)
 const clips=POSES
 const scratch=new V(),temp=new T.Quaternion(),mix=T.MathUtils.lerp
 function read(track,phase,k){
  const frames=track.frames,t=(phase%1)*frames.length,i=Math.floor(t)
  return mix(frames[i][k],frames[(i+1)%frames.length][k],t-i)
 }
 const dir=new V(),neutral=new V(),inv=new T.Quaternion()
 function reach(joint,parent,from,to,weight,defaultAngle){
  inv.copy(parent).invert()
  temp.setFromUnitVectors(from.normalize(),to.normalize().applyQuaternion(inv))
  joint.rotation.set(defaultAngle,0,0);joint.quaternion.slerp(temp,weight)
 }
 let phase=0,clock=0,g=0,r=0
 return function(dt,speed,run,climb,pose){
  const kind=pose?.kind,t=pose?clamp(pose.t/pose.d,0,1):0
  const jump=kind==='jump',air=jump?clamp((t-.16)/.65,0,1):0,arc=4*air*(1-air)
  const crouch=jump?max(0,1-Math.abs(t-.12)/.12,1-Math.abs(t-.84)/.14):0
  const pick=kind==='pick'||kind==='empty'?sin(t*Math.PI):0,open=kind==='door'?sin(t*Math.PI):0
  if(pose&&!jump){let a=pose.target-hero.rotation.y;hero.rotation.y+=Math.atan2(sin(a),cos(a))*(1-Math.exp(-dt*17))}
  clock+=dt;g+=((speed>.12?1:0)-g)*(1-Math.exp(-dt*15));r+=((run&&speed>.12?1:0)-r)*(1-Math.exp(-dt*11))
  const stride=g*(1-arc)*(1-pick)*(1-open)
  phase+=dt*clamp(speed/mix(4.7,8.6,r),0,1.22)*mix(1/clips[1].duration,1.23/clips[2].duration,r)*(1-arc)
  const at=k=>mix(read(clips[1],phase,k),read(clips[2],phase,k),r)
  const idle=k=>read(clips[0],clock/clips[0].duration,k)
  const yaw=mix((idle(1)+.85)*.65-.09,at(1)*.68,stride),lean=mix(.035+(idle(0)-.19)*.6,at(0)*.81,stride)
  trunk.rotation.set(lean+pick*.95+.22*crouch+.16*arc,yaw+.18*open,mix((idle(2)+.12)*.62,at(2)*.57,stride),'ZXY')
  trunk.position.x=mix(0,at(6)*.8,stride)
  head.rotation.set(-lean+mix(idle(3)*.52,(at(3)-.45)*.38,stride)+.42*pick,-yaw*.89,-trunk.rotation.z*.67,'YXZ')
  bag.rotation.x=.06*stride*sin(phase*Math.PI*4)+.09*arc
  for(const L of limbs){
   const {hip,knee,foot,arm,elbow,side:s}=L,i=s<0?7:18
   const thigh=at(i),shin=at(i+2)
   hip.rotation.set(mix(-.045,thigh,stride)-.49*crouch-.87*pick+arc*(s>0?-1.15:.15),stride*at(4)*.36,stride*at(i+1)*.57,'YXZ')
   knee.rotation.set(mix(.08,clamp(shin-thigh,.025,2.24),stride)+.96*crouch+1.69*pick+arc*(s>0?1.04:1.28),0,0)
   foot.rotation.x=mix(0,clamp(at(i+4)-.48,-.38,1.6),stride)-hip.rotation.x-knee.rotation.x+.25*arc
   // Carry Shen's asymmetrical guard through the shoulders and wrists. Keep wrists clear of the pack.
   const ax=at(i+5),ay=at(i+6),az=at(i+7)
   dir.set(ax*.8+s*.15,ay*.8-.26,az*.9)
   if(s<0)dir.lerp(neutral.set(-.35,-.84,.39),.72*(1-r))
   else dir.lerp(neutral.set(.26,-.96,.07),.65*(1-r))
   reach(arm,trunk.quaternion,neutral.set(s*.073,-.226,0),dir,stride,s*.06+arc*s*.78+.44*crouch+(s>0?-1.17*open-.76*pick:-.37*pick+.22*open))
   const parent=temp.multiplyQuaternions(trunk.quaternion,arm.quaternion)
   dir.set(at(i+8)*.89,at(i+9)*.86-.12,at(i+10)*.93)
   if(s<0)dir.lerp(neutral.set(.54,.56,.45),.77*(1-r))
   else dir.lerp(neutral.set(-.13,-.83,.43),.74*(1-r))
   reach(elbow,parent,neutral.set(s*.08,-.28,0),dir,stride,-.19-.5*arc-(s>0?.36*open+.51*pick:0))
   for(const update of L.bends||[])update()
   hip.updateMatrix();knee.updateMatrix()
   const sole=knee.children.find(o=>o.name.startsWith('Suela')),pos=sole.geometry.attributes.position
   L.base=Infinity
   for(let j=0;j<pos.count;j++)L.base=min(L.base,scratch.fromBufferAttribute(pos,j).add(sole.position).applyMatrix4(knee.matrix).applyMatrix4(hip.matrix).y)
  }
  const drive=max(0,...limbs.map(l=>-l.hip.rotation.x))
  hem.rotation.set(-.73*drive-.045,yaw*.12,trunk.rotation.z*.18,'YXZ')
  hem.position.z=.137+.043*drive;hem.position.y=1.034-.032*lean
  const ground=min(limbs[0].base,limbs[1].base)
  raw.position.y=rest-ground+stride*r*clamp(at(5)-.826,0,.077)
 }
}
