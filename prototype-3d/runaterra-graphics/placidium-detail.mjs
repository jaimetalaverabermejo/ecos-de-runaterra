import {ioniaRockProfiles} from './relief.mjs';
import {textures} from './materials.mjs';
// Geometry shares the approved JO04 profiles, without altering its or JO05 navigation.
export function createCliffDetail(T,U){
 const shapes=ioniaRockProfiles(T),maps=textures(T,2),batches=new Map(),tmp=new T.Object3D();
 const rock=new T.MeshStandardMaterial({map:maps.map,normalMap:maps.normalMap,normalScale:new T.Vector2(.65,.65),roughnessMap:maps.roughnessMap,roughness:.92,vertexColors:true});
 const moss=new T.MeshStandardMaterial({roughness:.94,vertexColors:true});
 rock.onBeforeCompile=s=>{
  s.vertexShader='varying vec3 rockWorld;varying float rockHeight;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nrockWorld=(instanceMatrix*vec4(position,1.)).xyz;rockHeight=position.y;');
  s.fragmentShader='varying vec3 rockWorld;varying float rockHeight;\n'+s.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
   float n=sin(rockWorld.x*6.9+rockWorld.z*5.+sin(rockWorld.y*7.))+cos(rockWorld.z*11.-rockWorld.x*4.);
   float n2=sin(rockWorld.x*38.+rockWorld.z*23.)*cos(rockWorld.z*42.+rockWorld.y*36.);
   float c=smoothstep(.22,.69,rockHeight+.105*n+.072*n2);
   diffuseColor.rgb=mix(diffuseColor.rgb,mix(vec3(.051,.095,.032),vec3(.20,.29,.068),clamp(.5+.18*n+.2*n2,0.,1.)),c*.72);`);
 };
 const hash=(x,z)=>{let n=Math.sin(127.1*x+311.7*z+.135)*43758.5453;return n-Math.floor(n)};
 const colors=[0x8b9283,0xa09d91,0x798575,0x929a90,0xa6a28e],green=[0x76974b,0x638d4c,0x809f57,0x536e3c];
 function add(name,mat,c,x,y,z,w,h,d,rot=0){
  let geo=shapes[name],key=geo.id+':'+mat.id+':'+Math.floor(x/(U*12))+':'+Math.floor(z/(U*12));if(!batches.has(key))batches.set(key,{geo,mat,rows:[]});
  tmp.position.set(x,y,z);tmp.rotation.set(0,rot,0);tmp.scale.set(w,h,d);tmp.updateMatrix();batches.get(key).rows.push([tmp.matrix.clone(),new T.Color(c)]);
 }
 function face(x,z,a,b,head,bottom,cap){
  const X=(x+.5)*U,Z=(z+.5)*U,depth=head-bottom;
  if(depth<.42)return;
  // Layer two to six interlocking courses, with slight inset/offset from one layer to the next.
  let n=Math.max(1,Math.min(6,Math.ceil(depth/2.5))),step=depth/n;
  for(let row=0;row<n;row++)for(let j=0;j<3;j++){
   let f=hash(x*11+j+row*2.7,z*13+a-b),u=(j-1)*U*.30+(f-.5)*.11;
   let y=bottom+step*(row+.48),offset=U*(.267+(f-.5)*.032),X2=X+a*offset+Math.abs(b)*u,Z2=Z+b*offset+Math.abs(a)*u;
   let width=(.37+f*.08)*U*.69,thick=U*(.235+(hash(x+j,z-row)*.055));
   let type=['bluff','crag','ledge'][(row+j+(f*3|0))%3];
   add(type,rock,colors[(x+z+j+row)%colors.length],X2,y,Z2,a?thick:width,(step+.17)/1.77,b?thick:width,hash(j+z,row+x)*6.28);
   if(cap&&row===n-1&&f>.26)add('turf',moss,green[(j+x+z)%4],X2-a*.035,head-.11,Z2-b*.035,width*.91,.15,thick*.92,hash(x+j,z)*6.28);
  }
 }
 function crest(x,z,head){
  const X=(x+.5)*U,Z=(z+.5)*U;
  for(let j=0;j<3;j++){let f=hash(x+j*.33,z),ang=hash(z+j,x)*6.28;
   add('ledge',rock,colors[(x+z+j)%5],X+.51*Math.cos(ang),head-.09+f*.12,Z+.51*Math.sin(ang),.50+.13*f,.35+.21*f,.56,ang);
   if(f>.24)add('turf',moss,green[(x+j)%4],X+.51*Math.cos(ang),head+.12+f*.12,Z+.51*Math.sin(ang),.49,.18,.51,ang);
  }
 }
 function mountain(x,z,y,w,h,d,rot){
  // Distant silhouette remains the original footprint; subdivided vertical strata catch light.
  for(let j=0;j<4;j++){let f=hash(x+j,z),a=rot+j*2.4;
   add('bluff',rock,0x657d85,x+Math.cos(a)*w*.35,y+h*(.12+f*.19),z+Math.sin(a)*d*.35,w*(.48+f*.16),h*(.46+f*.13),d*(.48+f*.16),a);
  }
 }
 function flush(scene){for(const {geo,mat,rows} of batches.values()){let o=new T.InstancedMesh(geo,mat,rows.length);rows.forEach(([mx,c],i)=>{o.setMatrixAt(i,mx);o.setColorAt(i,c)});o.computeBoundingSphere();o.castShadow=true;o.receiveShadow=mat===moss;scene.add(o)}}
 return {face,crest,mountain,flush};
}
// Timber panels, sills, bracket arms, lattice rails and stone plinths: the
// approved lodge facade language fitted to the existing urban hall dimensions.
export function detailHall(g,{w,d,h,Y,box,beam,orb,wood,red,gold,cream,ink}){
 const oak=0xa85b39,shade=0x53342e,stone=0x989286;
 for(const s of [-1,1]){
  const front=s*(d/2+.24),side=s*(w/2+.15);
  for(let i=0;i<Math.ceil(w/.65);i++){let n=Math.ceil(w/.65),bw=w/n;box(g,i%2?stone:0x827f75,(i+.5)*bw-w/2,h+.24,front,bw-.018,.39,.09)}
  for(let i=0;i<Math.ceil(d/.65);i++){let n=Math.ceil(d/.65),bw=d/n;box(g,i%2?stone:0x827f75,side,h+.24,(i+.5)*bw-d/2,.095,.39,bw-.018)}
  for(const a of [-w*.5,-w*.16,w*.16,w*.5]){
   box(g,shade,a,h+Y-.36,front,.42,.33,.40);box(g,oak,a,h+Y-.16,front+s*.2,.36,.19,.84);
   beam(g,wood,[a,h+Y-.84,front],[a,h+Y-.18,front+s*.48],.12);
   box(g,gold,a,h+Y-.16,front+s*.59,.20,.10,.045);
  }
  for(const a of [-w*.31,w*.31]){
   for(const hh of [1.32,1.56,2.38,2.65])box(g,shade,a,h+hh,s*(d/2+.343),w*.19,.053,.063);
   box(g,oak,a,h+1.02,s*(d/2+.28),w*.24,.14,.27);box(g,shade,a,h+2.99,s*(d/2+.29),w*.24,.20,.26);
   for(let j=-2;j<=2;j++)box(g,oak,a+j*w*.039,h+.78,front,w*.036,.38,.064);
  }
  for(const a of [-d*.31,0,d*.31]){
   for(const hh of [1.42,1.64,2.19,2.42])box(g,shade,s*(w/2+.234),h+hh,a,.055,.05,d*.193);
   box(g,oak,s*(w/2+.23),h+1.13,a,.30,.15,d*.25);
   box(g,shade,s*(w/2+.22),h+2.83,a,.29,.14,d*.25);
  }
  for(const hh of [.53,Y-.47]){box(g,shade,0,h+hh,s*(d/2+.115),w+.2,.14,.18);box(g,shade,s*(w/2+.115),h+hh,0,.18,.14,d+.20)}
  for(const a of [-w*.075,w*.075]){
   for(let j=-1;j<=1;j++)box(g,oak,a+j*w*.021,h+1.58,d/2+.398,w*.019,2.57,.045);
   for(const hh of [.45,.94,2.66])box(g,shade,a,h+hh,d/2+.43,w*.135,.074,.054);
  }
 }
 // Carved transom (geometric ornament, no proprietary resource).
 box(g,0x224e56,0,h+3.06,d/2+.36,w*.25,.27,.12);
 box(g,gold,0,h+3.06,d/2+.44,.20,.20,.05).rotation.z=Math.PI/4;
 for(const s of [-1,1])box(g,gold,s*w*.055,h+3.06,d/2+.44,w*.058,.045,.04);
}
