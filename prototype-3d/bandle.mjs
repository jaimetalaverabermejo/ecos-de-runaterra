// Claro del Portal: clearing.tmj and overworld.png (931f5c0). Extra ground inserted in the open meadow.
const source = [".......#tttttttttt..tttt########", ".......#tttttttttt..tttt########", ".......#tttt######..##########tt", "tttt#..###########pp##########tt", "tttt##############pp##########tt", "tttt##...........#pp..##.#####tt", "######............pp........##tt", "tt####............pp.........#tt", "tt................pp..........tt", ".#................pp..ggggggggtt", "tt.....#..........pp..ggggggggtt", "tt....................ggggggggtt", "tt...#................ggggggggtt", "ttppptt#..............ggggggggtt", "ttp.ptt#..............ggggggggtt", "ttp.p#.#..#...........ggggggggtt", "ttp.p###..............ggggggggtt", "ttp.pppppppppp........ggggggggtt", ".#pppppppppppp................tt", "tttt#......................##.tt", "tttttttttttttttttttttttttttttttt", "ttt.tttttttttttttttttttttttttttt", "tttttttttttttttttttttttttttttttt", "tttttttttttttttttttttttttttttttt"];
const grid=source.flatMap((s,z)=>z===12||z===16?[s,s]:[s]).map(s=>s.slice(0,14)+s[14].repeat(4)+s.slice(14));
const W=36,H=26,spawn=[23,7.5],portal=[3,12.5];
const POND=[[4.1,2.1,2.4,1.9],[31,2.7,2.8,2.0]];
const clamp=(v,a,b)=>Math.max(a,Math.min(v,b));
const smooth=v=>(v=clamp(v,0,1))*v*(3-2*v);
const rand=(x,z)=>{let v=Math.sin(x*92.376+z*38.149)*41524.993;return v-Math.floor(v)};
const ptype=(x,z)=>(x>=6&&x<8&&z>=3&&z<7)?'p':grid[Math.floor(z)]?.[Math.floor(x)]??'#';
const inPond=(x,z)=>POND.some(([a,b,w,h])=>((x-a)/w)**2+((z-b)/h)**2<1);

const north=[22.95,2.1],arch=[3,10.48], pi=Math.PI;
const route=[[3,12.54],[5.3,12.72],[9.4,14],[13.2,13.86],[17,12.52],[21.5,11.38],[23.08,7.2],[22.95,3.8]];
const shrubs=[[10.4,8.35,.93],[14.65,7.75,1.16],[18.75,8.35,.91],[8.95,19.5,1.02],[16.4,19.0,1.34],[24.05,19.98,1.50],[26.1,14.4,.99],[30.9,11.2,1.2],[28.8,20.44,.95],[9.65,10.35,1.08],[6.95,6.45,.99]];
const lanternSpots=[[1.63,12.41,.88,1],[4.42,12.31,.91,1],[7.2,12.10,1,1],[11.3,12.7,.92,0],[17,11.50,1,0],[21.03,8.52,.88,0],[23.25,8.46,.88,0],[21.80,5.25,.84,0],[24.25,5.23,.84,0],[21.75,2.33,.84,1],[24.25,2.36,.84,1],[26.18,7.36,.89,0],[30.13,5.16,.83,1],[30.02,18.55,.88,0],[17.22,17.3,.83,1],[6.62,18,.84,0]];
const walkRim=Array.from({length:8},(_,j)=>[.17*Math.cos(j*pi/4),.17*Math.sin(j*pi/4)]);
const lerp=(a,b,t)=>a+(b-a)*t;
const inside=(x,z)=>x>=0&&z>=0&&x<W&&z<H;
const radial=(x,z,a,b,w,h)=>Math.hypot((x-a)/w,(z-b)/h);
function distRoute(x,z){
 let d=99;
 for(let i=1;i<route.length;i++){
  const [a,b]=route[i-1],[c,e]=route[i],u=c-a,v=e-b,t=clamp(((x-a)*u+(z-b)*v)/(u*u+v*v),0,1);
  d=Math.min(d,Math.hypot(x-a-u*t,z-b-v*t));
 }return d;
}
function top(x,z){
 const p=1.28*smooth((x-8)/5)*smooth((22-x)/4)*smooth((12.7-z)/3)*smooth((z-4.9)/2);
 const high=3.48*smooth((7.35-z)/4.3);
 const archRise=.87*smooth((12.9-z)/2.8)*smooth((7.15-x)/3.3)*smooth((z-7.9)/1.8);
 return high+archRise+p+.22*Math.sin(x*.48)*Math.sin(z*.39)+.17*Math.sin(z*.77+x*.18);
}
function free(x,z){
 if(!inside(x,z)||z<1.53||inPond(x,z)||['t','#'].includes(ptype(x,z)))return false;
 if(z>arch[1]-.42&&z<arch[1]+.32&&Math.abs(x-arch[0])<1.55)return false;
 return !shrubs.some(([a,b,s])=>Math.hypot(x-a,z-b)<s*.24)&&!lanternSpots.some(([a,b,s])=>Math.hypot(x-a,z-b)<s*.15);
}
function valid(x,z,prev=top(x,z)){
 const y=top(x,z);return Math.abs(y-prev)<.62&&free(x,z)&&walkRim.every(([a,b])=>free(x+a,z+b)&&Math.abs(top(x+a,z+b)-y)<.62);
}
export const layout={W,H,portal,arch,north,spawn,valid,free,top};
export function buildBandle(T,U,art={}){
 const scene=new T.Scene();
 scene.background=new T.Color(0xa6cfcc);scene.fog=new T.FogExp2(0x9fcac3,.0195);
 scene.add(new T.HemisphereLight(0xffefd0,0x596a92,1.57));
 const light=new T.DirectionalLight(0xffe6ad,2.45);light.castShadow=true;
 const phone=typeof matchMedia!=='undefined'&&matchMedia('(pointer:coarse)').matches;
 light.shadow.mapSize.setScalar(phone?1024:2048);
 Object.assign(light.shadow.camera,{left:-22,right:22,top:24,bottom:-24,far:69});
 light.shadow.normalBias=.036;light.shadow.bias=-.00015;scene.add(light,light.target);
 const clock={value:0},pos=[],col=[],uvo=[];
 const earth=new T.MeshStandardMaterial({roughness:.95,vertexColors:true,map:art.grass||null});
 const stone=new T.MeshStandardMaterial({roughness:.93,map:art.slate||null});
 const wood=new T.MeshStandardMaterial({roughness:.92,map:art.planks||null});
 const moss=new T.MeshStandardMaterial({roughness:.94,map:art.grass||null});
 const shade=new T.MeshStandardMaterial({roughness:.88});
 const stems=new T.MeshStandardMaterial({roughness:.96,side:T.DoubleSide});
 stems.onBeforeCompile=shader=>{
  shader.uniforms.uBandleClock=clock;
  shader.vertexShader='uniform float uBandleClock;\n'+shader.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
  #ifdef USE_INSTANCING
   float wave=sin(uBandleClock*1.35+instanceMatrix[3].x*.39+instanceMatrix[3].z*.26);
   float lift=max(0.,position.y);
   transformed.x+=wave*.86*lift*lift;
   transformed.z+=sin(uBandleClock*1.06+instanceMatrix[3].z*.44)*.35*lift;
  #endif`);
 };
 const amber=new T.MeshStandardMaterial({color:0xffffff,emissive:0xff9b54,emissiveIntensity:1.04});
 const jewels=new T.MeshBasicMaterial({color:0xffffff});
 const geo={box:new T.BoxGeometry(),stone:new T.DodecahedronGeometry(1),slab:new T.CylinderGeometry(.94,1,1,8),
  beam:new T.CylinderGeometry(.70,1,1,9),leaf:new T.OctahedronGeometry(1),ball:new T.SphereGeometry(1,8,6),
  cap:new T.SphereGeometry(1,13,7,0,2*pi,0,.61*pi),blade:new T.BufferGeometry()};
 geo.blade.setAttribute('position',new T.Float32BufferAttribute([-.42,0,0,.42,0,0,-.29,.50,.02,.26,.54,.04,.48,1,.34],3));
 geo.blade.setIndex([0,1,2,2,1,3,2,3,4]);geo.blade.computeVertexNormals();
 const temp=new T.Object3D(),v=new T.Vector3(),v2=new T.Vector3(),up=new T.Vector3(0,1,0),batches=new Map(),trees=[];
 const visual={trees:0,blades:0,mushrooms:0,lights:0};
 function set(k,mat,c,x,y,z,w,h,d,ry=0,rx=0,rz=0){
  temp.position.set(x,y,z);temp.rotation.set(rx,ry,rz);temp.scale.set(w,h,d);stamp(k,mat,c);
 }
 function stamp(k,mat,c){
  const px=temp.position.x,pz=temp.position.z,id=Math.floor(px/(10*U))+':'+Math.floor(pz/(10*U))+':'+k+':'+mat.id;
  if(!batches.has(id))batches.set(id,{k,mat,rows:[]});
  temp.updateMatrix();batches.get(id).rows.push([temp.matrix.clone(),new T.Color(c)]);
  if(k==='blade')visual.blades++;
 }
 function beam(k,mat,c,a,b,w,d=w){
  const dx=v.fromArray(b).sub(v2.fromArray(a)),l=dx.length();
  if(l<1e-4)return;
  temp.position.set((a[0]+b[0])/2,(a[1]+b[1])/2,(a[2]+b[2])/2);
  temp.quaternion.setFromUnitVectors(up,dx.normalize());temp.scale.set(w,l,d);stamp(k,mat,c);
 }
 const col1=new T.Color('#83a749'),col2=new T.Color('#407859'),col3=new T.Color('#bb9c65'),col4=new T.Color('#6e7382'),c0=new T.Color();
 function palette(x,z){
  const n=clamp(.47+.25*Math.sin(x*.59+z*.46)+.20*Math.cos(z*.54-x*.77)+.12*Math.sin(z*1.63-x*2.2),0,1);
  const a=ptype(x+.002,z+.002),v=distRoute(x,z),g=c0.copy(col1).lerp(col2,n*(a==='g'||a==='t'?1:.78));
  const mask=1-smooth((v-.59)/.80);
  if(a==='p'||mask>.01)g.lerp(col3,Math.max(a==='p'?.66:0,mask)*(.88+n*.10));
  if(a==='#'&&z<6)g.lerp(col4,.47);
  for(const [a,b,w,h] of POND){const d=radial(x,z,a,b,w,h);if(d<1.18)g.lerp(col2,.38*(1-smooth((d-.93)/.25)));}
  return g.multiplyScalar(.94+.12*n);
 }
 const pondEff=(x,z)=>POND.find(([a,b,w,h])=>radial(x,z,a,b,w,h)<1.17);
 const pondY=([x,z])=>top(x,z)-.57;
 function landY(x,z){
  let y=top(x,z),pond=pondEff(x,z);
  if(pond){
   const f=smooth((radial(x,z,...pond)-.87)/.30);
   y=lerp(pondY(pond)-.94,y,f);
  }
  if(((x>=22&&x<=24&&z>=3.05&&z<=6.05)||(x>=6&&x<=8&&z>=3.25&&z<=6.48))&&ptype(x,z)==='p')y-=.26;
  if(Math.abs(x-arch[0])<1.08&&z>10.9&&z<12.15)y-=.20;
  return y;
 }
 function quad(x0,z0,x1,z1){
  const coords=[[x0,z0],[x0,z1],[x1,z0],[x1,z0],[x0,z1],[x1,z1]];
  for(const [x,z] of coords){pos.push(x*U,landY(x,z),z*U);const c=palette(x,z);col.push(c.r,c.g,c.b);uvo.push(x*.39,z*.39);}
 }
 for(let z=-6;z<H+6;z++)for(let x=-6;x<W+6;x++){
  const n=inside(x,z)?2:1;
  for(let a=0;a<n;a++)for(let b=0;b<n;b++)quad(x+a/n,z+b/n,x+(a+1)/n,z+(b+1)/n);
 }
 const landGeo=new T.BufferGeometry();landGeo.setAttribute('position',new T.Float32BufferAttribute(pos,3));
 landGeo.setAttribute('color',new T.Float32BufferAttribute(col,3));landGeo.setAttribute('uv',new T.Float32BufferAttribute(uvo,2));landGeo.computeVertexNormals();
 const land=new T.Mesh(landGeo,earth);land.receiveShadow=true;scene.add(land);

 const canopyColors=[['#32705c','#43886d','#579b70','#78ac6a','#a4bc70'],['#59618d','#706198','#9471aa','#b18bbe','#bd9ac6'],
 ['#6b8e4a','#83a552','#9daf58','#bdba69','#c9bc73']];
 const pick=(a,x,z)=>a[Math.min(a.length-1,Math.floor(rand(x,z)*a.length))];
 function tree(x,z,s,type){
  const X=x*U,Z=z*U,Y=top(x,z),r=rand(x,z),colors=canopyColors[type];
  const A=(a,b,c)=>[X+a*s,Y+b*s,Z+c*s],lean=(r-.5)*1.44;
  const bark=type===1?0x554253:0x544e3d;
  beam('beam',wood,bark,A(0,-.31,0),A(lean*.53,2.26,.14),.60*s);
  beam('beam',wood,0x765741,A(lean*.51,2.19,.13),A(lean,4.0,-.03),.36*s);
  for(let i=0;i<5;i++){
   const a=i*2.40+r*2.4,rr=.93+rand(i,x)*.88,xx=Math.sin(a)*rr,zz=Math.cos(a)*rr,yy=3.15+rand(z,i)*1.48;
   beam('beam',wood,bark,A(lean*.58,1.65+i*.23,.08),A(xx,yy,zz),.20*s);
   beam('beam',wood,0x6e5e49,A(0,.35,0),A(xx*.64,-.07,zz*.64),.25*s);
   for(let j=0;j<5;j++){
    const [u,v,w]=A(xx+(rand(j,x+i)-.5)*1.4,yy+(rand(x+j,i)-.5)*1.3,zz+(rand(i,z+j)-.5)*1.38);
    const k=(.62+.51*rand(i+j,x))*s;
    set('stone',moss,pick(colors,x+j,z+i),u,v,w,k,k*(.61+rand(z,i+j)*.27),k*.97,a,.15*j,.12*i);
    if(j%2===0)set('leaf',shade,pick(colors,x+j+.4,z+i),u+k*.39,v+k*.22,w+k*.53,.22*s,.07*s,.28*s,a,.53,.42);
   }
  }
  for(let j=0;j<3;j++){
   const a=r*2+j*2.40,xx=Math.sin(a)*.56,zz=Math.cos(a)*.56;
   set('cap',shade,type===1?0xb884a2:0xbca069,X+xx*s,Y+(.63+j*.27)*s,Z+zz*s,.21*s,.079*s,.23*s,a,.47,.25);
  }
  trees.push([x,z,s]);visual.trees++;
 }
 for(const [x,z,s] of shrubs)tree(x,z,s,Math.floor(rand(x+.16,z)*3));
 for(let z=-6;z<H+6;z++)for(let x=-6;x<W+6;x++){
  const k=ptype(x+.5,z+.5),i=rand(x,z);
  if(inside(x,z)&&k!=='t')continue;
  if(!inside(x,z)&&(i<.60||(x+z)%2!==0))continue;
  if(inside(x,z)&&i<.66)continue;
  const a=x+.28+rand(z+.45,x)*.46,b=z+.30+i*.33;
  if(pondEff(a,b)||Math.hypot(a-3,b-10.5)<2.5||Math.hypot(a-north[0],b-north[1])<2.6)continue;
  tree(a,b,.89+i*.64,i>.87?1:i>.81?2:0);
 }
 function mushroom(x,z,s,type=0){
  const X=x*U,Z=z*U,Y=top(x,z),bend=rand(x,z)*.14-.05,mat=[0xc3757c,0x9362a0,0xd78e55,0x6daaa3][type%4];
  beam('beam',shade,0xd5be96,[X,Y-.04,Z],[X+bend,Y+s*.65,Z+.06],s*.34);
  set('cap',moss,mat,X+bend,Y+s*.64,Z+.06,s*.69,s*.52,s*.67,1,.17,.10);
  set('slab',shade,0xeed6aa,X+bend,Y+s*.53,Z+.06,s*.62,s*.060,s*.61,1,.17,.10);
  for(let j=0;j<7;j++){
   const a=j*2.4,r=s*(.10+rand(j,x)*.37);
   set('ball',shade,0xebd2b2,X+bend+Math.sin(a)*r,Y+s*.64+s*.52*Math.sqrt(1-(r/(s*.69))**2),Z+.06+Math.cos(a)*r,.062*s,.028*s,.074*s,a,.15);
  }
  visual.mushrooms++;
 }
 function flora(x,z,s,tall=false,reeds=false){
  const X=x*U,Y=top(x,z),Z=z*U,r=rand(x,z),c=tall?['#417d55','#568f5e','#6a9c5c','#8ab569']:['#559046','#6c9e55','#789f55','#a4b95d'];
  for(let i=0;i<(tall?5:3);i++){
   const a=i*2.4+r*6,z1=Z+.16*Math.cos(a),x1=X+.15*Math.sin(a),h=s*(.34+rand(i,x)*.36);
   set('blade',stems,pick(c,x+i,z),x1,Y-.02,z1,s*.16,h,s*.10,a,.37,i%2?.28:-.24);
   if(reeds&&i%2===0){
    beam('beam',shade,0x668447,[x1,Y,z1],[x1+.12*s,Y+h+.27*s,z1],.019*s);
    set('leaf',shade,0xa78a55,x1+.12*s,Y+h+.28*s,z1,.057*s,.18*s,.058*s,a,.18);
   }
  }
  if(!reeds&&r>.47){
   const h=s*(.47+r*.30);
   const p=[[0xf8cb72,0xffdca0],[0xd29ac8,0xf3b7d5],[0xa8d3e2,0xc0efe6],[0xf0af93,0xffd7a4]][Math.floor(rand(x+2,z)*4)];
   beam('beam',shade,0x547e46,[X,Y,Z],[X+.032,Y+h,Z],.027*s);
   for(let j=0;j<5;j++){const a=j*1.257;set('leaf',shade,p[j%2],X+.097*s*Math.cos(a),Y+h,Z+.096*s*Math.sin(a),.092*s,.032*s,.081*s,a,.26,.03);}
   set('ball',shade,0xeac96c,X,Y+h+.026,Z,.076*s,.036*s,.068*s);
  }
 }
 for(let z=1;z<H-1;z++)for(let x=1;x<W-1;x++){
  const k=ptype(x+.5,z+.5),i=rand(x,z),j=rand(z,x),D=distRoute(x+.5,z+.5),Y=top(x+.5,z+.5);
  const stepGround=(x>=22&&x<24&&z>=3&&z<7)||(x>=6&&x<8&&z>=3&&z<7)||(x>=1&&x<5&&z>=10&&z<13);
  if(k==='#'){
   for(let g=0;g<(z<6?4:2);g++){
    let a=x+.22+rand(x+g,z+.31)*.62;
    if(z>=3&&z<=6){if(x===21||x===5)a=Math.min(a,x+.48);if(x===24||x===8)a=Math.max(a,x+.52);}
    const b=z+.18+rand(x+.18,z+g)*.63;
    if(inPond(a,b))continue;
    const h=(z<7?1.31:.56)+rand(g,z)*.79,y=top(a,b);
    set('stone',stone,pick([0x6d7787,0x717481,0x858397,0x616d75],x+g,z),a*U,y+.12,b*U,.78+i*.43,h,.76+j*.42,i*6,g*.13,.09*(g-2));
    if(i>.23){set('stone',moss,pick([0x6b8e60,0x86a563,0x518564],x+g,z),a*U,y+h*.76,b*U,.71+i*.32,.24+j*.12,.72,i+g);}
   }
   continue;
  }
  if(k==='t')continue;
  if((D<1.03||k==='p')&&!stepGround){
   for(let n=0;n<3+Math.floor(i*4);n++){
    const a=x+.13+rand(x+n,z+.39)*.74,b=z+.16+rand(x+.83,z+n)*.71;
    if(inPond(a,b)||distRoute(a,b)>1.28&&k!=='p')continue;
    const p=(n%2?.14:.24)+.20*j;
    set('slab',stone,pick([0xbeb08a,0xab9d80,0xc6b69b,0x9b9f82],x+n,z),a*U,top(a,b)+.012,b*U,p,.059,p*.89,n*.93);
   }
  }else if(!stepGround&&!inPond(x+.5,z+.5)){
   const density=k==='g'?6:i>.35?4:2;
   for(let n=0;n<density;n++){
    const a=x+.12+rand(x+n,z+.99)*.77,b=z+.12+rand(x+.99,z+n)*.76;
    if(!inPond(a,b))flora(a,b,(k==='g'?1.09:.66)+rand(n,z)*.24,k==='g',false);
   }
   if(k==='g'&&i>.89)mushroom(x+.45,z+.45,.26+j*.43,Math.floor(j*4));
  }
  if(D>1.3&&i>.76&&j>.44&&!inPond(x+.5,z+.5)&&k==='.')set('stone',moss,pick([0x819673,0x959b84,0x60896f],x,z),x*U+.62,Y+.135,z*U+.72,.30+j*.25,.24,.31+j*.18,i*8,0,.16);
 }
 // Denser fern and mushroom clusters frame openings without stealing walkable width.
 for(const [x,z,s,c] of [[6.2,16.75,.71,2],[5.4,19.68,.56,1],[9.0,18.9,.45,0],[12.35,9.52,.62,3],[16.2,9.68,.62,1],[18.51,20.55,.54,0],[26.2,11.81,.66,1],[27.15,13.38,.73,3],[32.5,17.74,.61,2],[29.24,21.21,.68,0],[23.79,19.4,.75,1],[31.02,6.14,.46,2],[4.9,13.05,.43,1],[1.7,12.24,.47,1]]){
  for(let j=0;j<4;j++)mushroom(x+j*.18,z+(j%2)*.22,s*(1-j*.16),c);
  for(let j=0;j<5;j++)flora(x+(rand(j,x)-.5)*.8,z+(rand(j,z)-.5)*.8,.89,true);
 }
 function stair(x,z,w,d,n,palette){
  for(let i=0;i<n;i++){
   const zz=z+(i+.5)*d/n,Y=top(x+w*.5,zz),a=top(x+w*.5,zz-d/n*.49),b=top(x+w*.5,zz+d/n*.49),h=Math.max(.29,Math.abs(a-b)+.175);
   for(let j=0;j<2;j++)set('box',stone,palette[(i+j)%palette.length],(x+w*(.25+j*.50))*U,Y-h*.50,(zz)*U,w*U*.50-.021,h,d*U/n+.021);
   set('box',stone,0xd3c5a9,(x+w*.5)*U,Y+.020,(zz+d/n*.31)*U,w*U-.13,.041,.087);
  }
 }
 stair(22,3.05,2,3,11,[0x9b9797,0xb6aca2,0xa69fa1]);
 stair(6,3.25,2,3.23,11,[0x939b95,0xb0afa1,0x9e9d8e]);
 stair(1.94,10.96,2.12,1.10,5,[0x8f829c,0xa697ad,0x948594]);
 function lantern(x,z,s=1,mint=false){
  const X=x*U,Z=z*U,Y=top(x,z),c=mint?0x9dddd0:0xffca76,body=0x5e493d,base=0x796c73;
  const B=(k,mat,c,a,b,d,r,h,t)=>set(k,mat,c,X+a*s,Y+b*s,Z+d*s,r*s,h*s,t*s);
  B('slab',stone,base,0,.12,0,.33,.23,.32);
  B('beam',wood,body,0,.87,0,.16,1.63,.19);
  B('box',wood,0x826145,0,1.50,0,.47,.12,.43);
  B('ball',mint?jewels:amber,c,0,1.72,0,.18,.24,.17);
  B('cap',wood,mint?0x336d65:0x684d65,0,1.94,0,.33,.25,.31);
  B('ball',shade,0xd2a46c,0,2.14,0,.060,.094,.061);
  for(const a of [-1,1])for(const b of [-1,1])B('box',wood,body,a*.177,1.74,b*.164,.044,.48,.044);
  visual.lights++;
 }
 for(const [x,z,s,mint] of lanternSpots)if(!inPond(x,z))lantern(x,z,s,!!mint);
 // North stair rises to the original city route; the demo ends at the gate.
 const XN=north[0]*U,ZN=1.45*U,YN=top(north[0],1.45);
 for(const side of [-1,1]){
  const X=XN+side*2.15;
  set('slab',stone,0x747284,X,YN+.26,ZN,.54,.51,.51,side*.12);
  beam('beam',wood,0x655144,[X,YN+.29,ZN],[X+side*.18,YN+3.46,ZN],.36);
  set('ball',shade,0xcaba79,X+side*.18,YN+3.46,ZN,.16,.13,.16);
  beam('box',wood,0x78605c,[X,YN+.87,ZN],[XN,YN+.93,ZN],.12,.15);
  beam('box',wood,0x80625a,[X,YN+1.23,ZN],[XN,YN+1.25,ZN],.12,.15);
 }
 beam('box',wood,0x725947,[XN-2.55,YN+2.90,ZN],[XN,YN+3.69,ZN],.26,.29);
 beam('box',wood,0x765d4b,[XN,YN+3.69,ZN],[XN+2.55,YN+2.90,ZN],.26,.29);
 set('box',wood,0x685367,XN,YN+2.74,ZN,1.17,.49,.15);
 set('leaf',jewels,0x8bd8c3,XN,YN+2.75,ZN+.10,.14,.162,.055,0,0,.62);
 // The pond loop and fern meadow have their own micro-landmarks.
 for(const [x,z] of [[31.0,5.39],[29.21,4.89],[5.41,4.4],[2.12,4.69]]){
  const Y=top(x,z),X=x*U,Z=z*U;set('slab',stone,0x777e87,X,Y+.16,Z,.53,.42,.51,.18);
  set('stone',stone,0x819491,X-.24,Y+.21,Z+.13,.34,.36,.33,1.3);
  set('stone',moss,0x739366,X+.12,Y+.38,Z-.08,.37,.11,.34,.54);
 }
 const xp=arch[0]*U,zp=arch[1]*U,yp=top(...arch),rx=2.36,ry=2.32,cy=yp+2.65;
 const stonePal=[0x817794,0x9186a1,0x756e89,0xa29ab0,0x686781];
 for(const side of [-1,1]){
  for(let i=0;i<5;i++){
   const X=xp+rx*side,dr=.69+i*.049;
   set('box',stone,stonePal[(i+2)%stonePal.length],X,yp+.40+i*.49,zp,1.10-i*.061,.46,1.15-i*.056,side*.028,0,side*(i%2?.054:-.028));
   set('stone',stone,stonePal[i],X-side*.33,yp+.30+i*.44,zp-.36,.49,dr*.48,.45,side*i*.13);
   if(i%2===0)set('stone',moss,0x607d6e,X+side*.38,yp+.48+i*.47,zp+.48,.40,.17,.34,i*.4);
  }
  set('slab',stone,0x878294,xp+rx*side,yp+.17,zp,1.07,.43,1.12,side*.34);
 }
 for(let i=0;i<15;i++){
  const a=pi*(i+.50)/15,X=xp+rx*Math.cos(a),Y=cy+ry*Math.sin(a);
  set('box',stone,stonePal[i%stonePal.length],X,Y,zp,.59,.78,1.04,0,0,a-pi*.5);
  if(i%4===0)set('stone',moss,0x617b73,X+.15*Math.cos(a),Y+.31,zp+.25,.32,.18,.33,i);
 }
 set('box',stone,0xa49ab3,xp,cy+ry+.16,zp,1.10,.88,1.37,0,0,0);
 set('leaf',jewels,0x9febdb,xp,cy+ry+.19,zp+.73,.19,.28,.09,0,0,.13);
 const waterFX=new T.ShaderMaterial({fog:true,uniforms:{...T.UniformsUtils.clone(T.UniformsLib.fog),clock},vertexShader:`
 #include <fog_pars_vertex>
 varying vec2 vUv;varying vec3 vWorld;
 void main(){vUv=uv;vWorld=(modelMatrix*vec4(position,1.)).xyz;vec4 mvPosition=modelViewMatrix*vec4(position,1.);
 gl_Position=projectionMatrix*mvPosition;
 #include <fog_vertex>
 }`,fragmentShader:`
 #include <fog_pars_fragment>
 varying vec2 vUv;varying vec3 vWorld;uniform float clock;
 void main(){
 vec2 u=(vUv-.5)*2.;float d=length(u),t=clock;
 float rings=sin(d*34.-t*1.7+sin(u.x*4.+u.y*3.)*.52);
 float wave=sin(vWorld.x*3.1+vWorld.z*2.7+t*.72)*sin(vWorld.z*7.3-t*1.3);
 float fres=pow(1.-clamp(normalize(cameraPosition-vWorld).y,0.,1.),2.5);
 float shore=smoothstep(.70,.98,d);
 vec3 c=mix(vec3(.026,.197,.235),vec3(.17,.55,.44),.23+shore*.37+wave*.105);
 c+=vec3(.39,.54,.47)*smoothstep(.76,1.,rings)*(.13+.26*shore)+fres*vec3(.09,.145,.16);
 gl_FragColor=vec4(c,1.);
 #include <tonemapping_fragment>
 #include <colorspace_fragment>
 #include <fog_fragment>
 }`});
 const floating=[];
 for(const p of POND){
  const [x,z,rx,rz]=p,Y=pondY(p),water=new T.Mesh(new T.CircleGeometry(1,72),waterFX);
  water.position.set(x*U,Y,z*U);water.rotation.x=-pi*.5;water.scale.set(rx*U,rz*U,1);scene.add(water);
  for(let i=0;i<18;i++){
   const a=i/18*pi*2,f=.55+rand(i,z)*.28,u=(x+Math.sin(a)*rx*f)*U,w=(z+Math.cos(a)*rz*f)*U;
   const o=new T.Mesh(new T.CircleGeometry(.21+rand(i,x)*.17,12,0,pi*1.8),shade.clone());
   o.material.color.set(i%2?0x86a957:0x688d66);o.rotation.set(-pi*.5,0,a);o.position.set(u,Y+.031,w);floating.push([o,Y,i,a]);scene.add(o);
   if(i%4===0){
    const flower=new T.Group();flower.position.copy(o.position);flower.position.y+=.045;
    for(let k=0;k<6;k++){
     const a=k*pi/3,p=new T.Mesh(geo.leaf,new T.MeshStandardMaterial({color:k%2?0xecb3cf:0xf9d8e4,roughness:.72}));
     p.position.set(.13*Math.sin(a),.045,.13*Math.cos(a));p.scale.set(.089,.043,.15);p.rotation.y=a;flower.add(p);
    }
    floating.push([flower,Y+.045,i,a]);scene.add(flower);
   }
  }
  for(let i=0;i<38;i++){
   const a=i/38*pi*2,x1=x+Math.sin(a)*rx*(1.025+.075*rand(i,x)),z1=z+Math.cos(a)*rz*(1.02+.085*rand(i,z));
   const Y1=Math.max(Y-.02,landY(x1,z1));
   set('stone',stone,pick([0x748e86,0x7f918b,0x899f91,0x748487],x1,z1),x1*U,Y1+.15,z1*U,.36+.17*rand(i,z),.27,.38+i%3*.045,a);
   if(i%3!==0)flora(x1,z1,.87+rand(i,z)*.61,true,true);
  }
 }
 // The eastern spring runs over a short ledge into its pond.
 const sourceY=pondY(POND[1]),springX=31.65*U,springZ=1.28*U;
 for(let i=0;i<10;i++){
  const a=i/9*2.1-1.05,Y=sourceY+.32+rand(i,9)*1.13;
  set('stone',stone,0x788591,springX+a*U,Y,springZ-.56*rand(i,8),.66+rand(i,8)*.62,1.09+rand(i,23)*.75,.71+rand(i,24)*.47,i*.77);
 }
 const fall=new T.Mesh(new T.PlaneGeometry(1.29,1.83),new T.ShaderMaterial({transparent:true,side:T.DoubleSide,depthWrite:false,uniforms:{clock},vertexShader:'varying vec2 v;void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:`
 varying vec2 v;uniform float clock;
 void main(){float edge=smoothstep(0.,.20,v.x)*(1.-smoothstep(.80,1.,v.x));float a=sin(v.x*105.+sin(v.y*7.+clock*2.1))*.13+sin(v.y*30.+clock*7.)*.14;
 gl_FragColor=vec4(.40+a,.72+a,.72+a,edge*(.66+a));}
 `}));
 fall.rotation.x=-.19;fall.position.set(springX,sourceY+.90,springZ+.08);scene.add(fall);

 // Layered portal: radial flow, an illuminated rim, orbiting motes and stone glyphs.
 const swirl=new T.ShaderMaterial({transparent:true,side:T.DoubleSide,depthWrite:false,uniforms:{clock},vertexShader:'varying vec2 v;void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:`
 varying vec2 v;uniform float clock;
 void main(){
 vec2 p=(v-.5)*2.;float r=length(p),a=atan(p.y,p.x),t=clock;
 float wave=sin(12.5*r+3.*a+t*2.25+sin(a*4.-t)*.27);
 float veil=sin(21.*r-2.*a+t*1.35);
 float rim=smoothstep(.72,.93,r)*(1.-smoothstep(.94,1.01,r));
 vec3 c=mix(vec3(.075,.035,.16),vec3(.47,.21,.76),.34+.20*wave+.15*veil);
 c+=vec3(.26,.65,.56)*(rim*.78+max(0.,sin(22.*r+5.*a+t*3.))*max(0.,.86-r)*.38);
 float soft=1.-smoothstep(.83,1.01,r);
 if(soft<.012)discard;
 gl_FragColor=vec4(c,soft*.97);
 #include <colorspace_fragment>
 }`});
 const gateFace=new T.Mesh(new T.PlaneGeometry(4.35,4.74),swirl);
 gateFace.position.set(xp,yp+2.49,zp+.07);scene.add(gateFace);
 const halo=new T.PointLight(0xa672ff,12,9.3,2);halo.position.set(xp,yp+2.55,zp+.62);scene.add(halo);
 const glyphMat=new T.MeshBasicMaterial({color:0xcfa0fc}),innerGlyph=new T.MeshBasicMaterial({color:0xa8ead4});
 for(const s of [-1,1]){
  const o=new T.Mesh(new T.TorusGeometry(.23,.026,6,24,pi*1.70),glyphMat);
  o.position.set(xp+s*2.29,yp+1.68,zp+.59);o.rotation.z=s*.64;scene.add(o);
  const a=new T.Mesh(geo.leaf,innerGlyph);a.scale.set(.081,.17,.048);a.position.set(xp+s*2.29,yp+1.69,zp+.60);a.rotation.z=s*.47;scene.add(a);
 }
 for(const {k,mat,rows} of batches.values()){
  const m=new T.InstancedMesh(geo[k],mat,rows.length);
  m.castShadow=(k==='box'||k==='beam'||k==='stone')&&mat!==jewels;
  m.receiveShadow=mat!==jewels&&k!=='blade';
  for(let i=0;i<rows.length;i++){m.setMatrixAt(i,rows[i][0]);m.setColorAt(i,rows[i][1]);}
  m.computeBoundingSphere();scene.add(m);
 }
 const ambientMotes=new T.InstancedMesh(geo.leaf,new T.MeshBasicMaterial({color:0xffffff}),phone?82:158);
 const gateMotes=new T.InstancedMesh(geo.leaf,new T.MeshBasicMaterial({color:0xffffff}),phone?42:68);
 for(let i=0;i<ambientMotes.count;i++)ambientMotes.setColorAt(i,new T.Color(i%5===0?0xc1eedc:i%3===0?0xffefb3:0xf7cb74));
 for(let i=0;i<gateMotes.count;i++)gateMotes.setColorAt(i,new T.Color(i%3===0?0xa9ffe4:i%3===1?0xe1b4ff:0x9673e5));
 ambientMotes.frustumCulled=gateMotes.frustumCulled=false;scene.add(ambientMotes,gateMotes);
 let elapsed=0;
 const mod=(a,b)=>((a%b)+b)%b;
 function tick(dt,x=spawn[0],z=spawn[1]){
  elapsed+=dt;clock.value=elapsed;halo.intensity=11.6+Math.sin(elapsed*1.19)*1.4;
  for(const [o,y,i,a] of floating){o.position.y=y+.036+Math.sin(elapsed*.90+i*.9)*.026;if(o.isMesh)o.rotation.z=a+Math.sin(elapsed*.43+i)*.13;}
  const cx=x*U,cz=z*U;
  for(let i=0;i<ambientMotes.count;i++){
   const k=rand(i,391),a=cx+mod(i*43.23+elapsed*(.62+k*.59)-cx,30)-15,
    b=cz+mod(i*24.83+Math.sin(i+elapsed*.67)*1.47-cz,30)-15;
   const y=top(a/U,b/U)+.3+mod(5-rand(i,271)*5+elapsed*(.35+k*.35),5);
   temp.position.set(a,y,b);temp.rotation.set(elapsed+i,.42*i,elapsed*.71);temp.scale.setScalar(.022+(i%6)*.011);temp.updateMatrix();
   ambientMotes.setMatrixAt(i,temp.matrix);
  }
  ambientMotes.instanceMatrix.needsUpdate=true;
  gateMotes.visible=Math.hypot(x-portal[0],z-portal[1])<16;
  if(gateMotes.visible){
   for(let i=0;i<gateMotes.count;i++){
    const a=elapsed*(.59+rand(i,3)*.65)+i*2.4,r=1.87+rand(i,4)*1.05+Math.sin(elapsed*.73+i)*.18;
    temp.position.set(xp+Math.sin(a)*r,yp+2.57+Math.cos(a)*r*.90,zp+.40+Math.sin(i*.25+elapsed)*.54);
    temp.rotation.set(i,elapsed*.93,i+elapsed);temp.scale.setScalar(.031+rand(i,6)*.057);temp.updateMatrix();gateMotes.setMatrixAt(i,temp.matrix);
   }
   gateMotes.instanceMatrix.needsUpdate=true;
  }
 }
 const map=document.createElement('canvas');map.width=W;map.height=H;
 const ctx=map.getContext('2d');
 for(let z=0;z<H;z++)for(let x=0;x<W;x++){
  const k=ptype(x+.5,z+.5);ctx.fillStyle=inPond(x+.5,z+.5)?'#579a9f':distRoute(x+.5,z+.5)<1.03?'#d8bd8a':({'#':'#566476',t:'#305f4c',g:'#648763',p:'#d8ba85','.':'#83a46d'}[k]);ctx.fillRect(x,z,1,1);
 }
 ctx.fillStyle='#cca7fd';ctx.fillRect(2,10,2,2);
 ctx.fillStyle='#95e0cf';ctx.fillRect(22,2,2,1);
 const hint=(x,z)=>Math.hypot(x-3,z-11.65)<5?'Portal del oeste · regreso a Jonia':z<5&&Math.abs(x-north[0])<4?'Camino a Ciudad de Bandle · fuera de esta demo':x>26&&z<7?'Estanque del manantial':x<9&&z<6?'Mirador del estanque de poniente':x>25&&z>8?'Pradera de helechos y setas':'Sigue los faroles hacia el portal del oeste';
 const canopy=(x,z)=>trees.some(([a,b,s])=>Math.hypot(x-a,z-b)<s*1.18);
 return {scene,light,map,top,valid,jumpSurface,inside,spawn,yaw:pi,portal,tick,canopy,hint,visual,name:'Claro del Portal',guide:'Sigue los faroles hacia el portal del oeste.'};
}

export function jumpSurface(x,z){return free(x,z)?top(x,z):Infinity}
