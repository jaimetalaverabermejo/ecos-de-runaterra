import * as T from "three";
const V=T.Vector3;
const {min,max,sin,cos}=Math;
const clamp=T.MathUtils.clamp;
export function viajeroMarcha(raw,hero){
 const pieces=[...raw.children],rest=raw.position.y
 for(const part of pieces)part.name=part.name.replace(/^Body_/,'')
 function pivot(parent,x,y){
  let j=new T.Group();j.anchor=new V(x,y,0);j.position.copy(j.anchor).sub(parent.anchor||new V());parent.add(j);return j
 }
 let trunk=pivot(raw,0,.98),head=pivot(trunk,0,1.51),bag=pivot(trunk,0,1.37),limbs=[]
 for(let side of [-1,1]){
  let hip=pivot(raw,.10*side,.94),knee=pivot(hip,.144*side,.55),foot=pivot(knee,.156*side,.18),arm=pivot(trunk,.204*side,1.32),elbow=pivot(arm,.277*side,1.094)
  limbs.push({side,hip,knee,foot,arm,elbow})
 }
 for(let obj of pieces){
  if(!obj.isMesh)continue
  obj.geometry.computeBoundingBox();let c=obj.geometry.boundingBox.getCenter(new V()),n=obj.name,L=limbs[+(c.x>0)],j
  const piece=/^p[0-9]+$/.test(n)?Number(n.slice(1)):-1
  if(piece>=145&&piece<=154)j=limbs[1].arm
  else if(piece>=155)j=bag
  else if(piece>=105)j=trunk
  else if(/^Bombacho/.test(n))j=L.hip
  else if(/^(Bota|Suela|Correa)/.test(n))j=L.knee
  else if(/^(Brazo|Manga|Dobladillo)/.test(n))j=L.arm
  else if(/^(Brazal|Guante|Dedo|Pulgar|Remate)/.test(n)||n.startsWith('Runa')&&Math.abs(c.x)>.25)j=L.elbow
  else if(/^(Mochila|Manta)/.test(n))j=bag
  else if(c.y>1.54&&!n.startsWith('Cuello'))j=head
  else if(c.y>1.10)j=trunk
  if(!j)continue
  j.add(obj);obj.position.sub(j.anchor)
  if(/^Bombacho|^Brazo|^Bota|^Suela|^Correa/.test(n)){
   const joint=j===L.hip?L.knee:j===L.arm?L.elbow:L.foot
   // GLTFLoader can return interleaved POSITION/NORMAL/TEXCOORD attributes.
   // Isolate only position components before editing vertices during animation.
   const original=obj.geometry.attributes.position,xyz=new Float32Array(original.count*3)
   for(let i=0;i<original.count;i++){xyz[i*3]=original.getX(i);xyz[i*3+1]=original.getY(i);xyz[i*3+2]=original.getZ(i)}
   const attr=new T.BufferAttribute(xyz,3).setUsage(T.DynamicDrawUsage);
   obj.geometry.setAttribute('position',attr);
   const src=xyz.slice(),cy=joint.anchor.y
   ;(L.bends??=[]).push(()=>{const a=joint.rotation.x
   for(let i=0;i<src.length;i+=3){let y=src[i+1]-cy,z=src[i+2],ang=a*clamp(.5-y/.13,0,1)
    attr.array[i+1]=cy+y*cos(ang)-z*sin(ang);attr.array[i+2]=y*sin(ang)+z*cos(ang)}
   attr.needsUpdate=true;obj.geometry.computeVertexNormals()})
  }
 }
 // Periodic cubic interpolation: contact, compression, push-off, recovery, drive.
 const cycle=[
 [-.64,.35,-.10,.66,-1.15],
 [-.53,.68,.01,.58,-1.04],
 [-.32,.81,.09,.38,-1.00],
 [.06,.65,.41,.13,-1.07],
 [.36,.54,.79,-.17,-1.23],
 [.39,.93,1.04,-.43,-1.39],
 [.15,1.48,1.13,-.52,-1.48],
 [-.30,1.91,1.04,-.46,-1.52],
 [-.85,2.01,.76,-.22,-1.53],
 [-1.12,1.67,.39,.09,-1.45],
 [-1.08,1.07,.05,.38,-1.33],
 [-.86,.52,-.14,.58,-1.24]]
 function sample(f,k){
  const n=Math.floor(f),u=f-n,a=cycle[(n+11)%12][k],b=cycle[n%12][k],c=cycle[(n+1)%12][k],d=cycle[(n+2)%12][k]
  return b+.5*u*(c-a+u*(2*a-5*b+4*c-d+u*(3*(b-c)+d-a)))
 }
 let phase=0,g=0,r=0,clock=0
 return function(dt,speed,run,climb,pose){
 clock+=dt;let A=pose,kind=A?.kind
 const t=A?min(1,A.t/A.d):0,ease=x=>{x=clamp(x,0,1);return x*x*(3-2*x)},pulse=(a,b,c,d)=>ease((t-a)/(b-a))*(1-ease((t-c)/(d-c)))
 let jump=kind==='jump',air=jump?clamp((t-.16)/.65,0,1):0,arc=4*air*(1-air),crouch=jump?pulse(0,.11,.11,.24)+pulse(.73,.84,.84,1):0
 let pick=(kind==='pick'||kind==='empty')?pulse(0,.44,.55,1):0,open=kind==='door'?pulse(.04,.44,.65,1):0
 if(A&&kind!=='jump'){let a=A.target-hero.rotation.y;hero.rotation.y+=Math.atan2(sin(a),cos(a))*(1-Math.exp(-dt*17))}
 g+=(min(1,speed/2)-g)*(1-Math.exp(-dt*14));r+=((run&&speed>.15?1:0)-r)*(1-Math.exp(-dt*8))
 phase+=dt*min(1,speed/2)*(6.6+r*(3.25+1.95*min(1,speed/9.6)))*(1-arc)
 let stride=g*(1-arc)*(1-pick)*(1-open),wave=sin(phase),lift=wave*wave
 raw.position.y=rest+arc*1.03-.12*crouch-.31*pick+stride*((.043+.078*r)*(1-lift)-.047)
 trunk.rotation.set(.012*sin(clock*2)+stride*(.055+.19*r)+pick*1.04+open*.18+.23*crouch+.14*arc,-.12*wave*stride+.19*open,.044*cos(phase)*stride)
 head.rotation.x=-trunk.rotation.x*.62+.48*pick;head.rotation.y=-trunk.rotation.y*.65
 bag.rotation.x=.055*stride*sin(phase*2-.6)+.09*arc
 const blend=stride*ease(r),theta=phase-1.08
 trunk.rotation.x+=blend*(-.075+.027*cos(theta*2-.45))
 trunk.rotation.y+=blend*(.12*wave+.15*cos(theta-.22))
 trunk.rotation.z+=blend*(-.044*cos(phase)+.036*sin(theta-.55))
 head.rotation.y=-trunk.rotation.y*.84
 head.rotation.x=-trunk.rotation.x*.74+.48*pick+blend*(.125+.012*sin(theta*2-.65))
 bag.rotation.x+=blend*.046*sin(theta*2+.6)
 for(let L of limbs){
 let {hip,knee,foot,arm,elbow,side}=L,w=wave*side,swing=Math.max(0,side*cos(phase)),bend=stride*(.15+(.59+.64*r+.34*climb)*swing*swing)
 knee.rotation.x=bend+.96*crouch+1.69*pick+arc*(side>0?1.04:1.28)
 hip.rotation.x=-stride*w*(.41+.34*r)-bend*.48-.49*crouch-.87*pick+arc*(side>0?-1.15:.15)
 foot.rotation.x=-.8*(hip.rotation.x+knee.rotation.x)+.32*swing*stride+.25*arc
 arm.rotation.x=stride*(w*(.36+.38*r)+.38*r)+.48*crouch+side*.78*arc+(side>0?-1.17*open-.76*pick:-.37*pick+.22*open)
 arm.rotation.z=-side*(.14+.15*stride+.17*pick)
 elbow.rotation.x=-.14-stride*(.19+.78*r)-.53*arc-(side>0?.36*open+.51*pick:0)
 if(blend>0){
 const f=(theta*6/Math.PI+12+(side<0?6:0))%12
 const mix=(x,y)=>x+(y-x)*ease(r)*stride
 hip.rotation.x=mix(hip.rotation.x,sample(f,0))
 knee.rotation.x=mix(knee.rotation.x,sample(f,1)+.14*climb)
 foot.rotation.x=mix(foot.rotation.x,sample(f,2)-sample(f,0)-sample(f,1))
 arm.rotation.x=mix(arm.rotation.x,sample(f,3))
 elbow.rotation.x=mix(elbow.rotation.x,sample(f,4))
 }
 const drive=ease((.68-arm.rotation.x)/1.16)
 arm.rotation.y=-side*.045*blend
 elbow.rotation.y=-side*blend*(.085+.15*drive)
 arm.rotation.z-=side*.018*blend
 for(let update of L.bends||[])update()
 hip.updateMatrix();knee.updateMatrix()
 const sole=knee.children.find(o=>o.name.startsWith('Suela')),pos=sole.geometry.attributes.position
 const pt=new V();L.base=Infinity
 for(let i=0;i<pos.count;i++)L.base=min(L.base,pt.fromBufferAttribute(pos,i).add(sole.position).applyMatrix4(knee.matrix).applyMatrix4(hip.matrix).y)

 }
 const ground=min(limbs[0].base,limbs[1].base)
 const flight=clamp(((theta*6/Math.PI+12)%6-3.85)/2.15,0,1)
 raw.position.y=rest-ground+blend*Math.max(0,ground-.018)*sin(Math.PI*flight)**2

 }
}
