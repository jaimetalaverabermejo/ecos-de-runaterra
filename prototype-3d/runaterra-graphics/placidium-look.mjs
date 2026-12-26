import {textures} from './materials.mjs';
import {createHighCanopy} from './vegetation.mjs';
// Visual adapter for the existing JO05 map. The original collision grid owns every footprint.
export function createPlacidiumLook(T,art){
 const HSH=(x,z)=>{let r=Math.sin((x+.618)*127.1+(z+.31)*311.7)*43758.5453;return r-Math.floor(r)},clock={value:0};
 const [soil,timber,rock]=[0,1,2].map(k=>textures(T,k));
 const matCache=new Map();
 function material(type){
  if(!matCache.has(type)){
   const src=type==='timber'?timber:type==='rock'?rock:soil;
   const map=type==='grass'?art.grass:type==='plain'?null:src.map;
   matCache.set(type,new T.MeshStandardMaterial({map,normalMap:type==='plain'?null:src.normalMap,normalScale:new T.Vector2(.47,.47),roughnessMap:type==='plain'?null:src.roughnessMap,roughness:.88}));
  }
  return matCache.get(type).clone();
 }
 function foliagePaint(type){
  const canvas=document.createElement('canvas');canvas.width=canvas.height=512;
  const c=canvas.getContext('2d');let n=0;
  const rnd=()=>HSH(++n,18.3);
  function leaf(x,y,angle,len,width,L){
   c.save();c.translate(x,y);c.rotate(angle);
   const shade=l=>'rgb('+[249,255,237].map(v=>Math.min(255,Math.round(v*l))).join(',')+')';
   c.fillStyle=shade(L);c.beginPath();c.moveTo(0,0);c.bezierCurveTo(.26*len,-width,.72*len,-.41*width,len,-2);c.quadraticCurveTo(len*.52,width,0,0);c.fill();
   c.fillStyle=shade(L*.78);c.beginPath();c.moveTo(0,0);c.quadraticCurveTo(.47*len,-.11*width,len,-2);c.quadraticCurveTo(len*.52,width,0,0);c.fill();c.restore()
  }
  if(type==='fern'||type==='lace'){
   for(let j=0;j<(type==='fern'?1:7);j++){
    const start=type==='fern'?256:65+j*61,len=type==='fern'?460:265+190*rnd(),bend=rnd()*55-26;
    c.lineWidth=4;c.strokeStyle='#c9cfad';c.beginPath();c.moveTo(start,507);c.lineTo(start+bend,507-len);c.stroke();
    for(let i=1;i<=18;i++)for(const side of [-1,1]){
     const t=i/19,l=(type==='fern'?203:54)*Math.pow(1-t,.56)*(.75+.33*rnd());
     leaf(start+t*bend,507-t*len+side*4,-1.57+side*(1.12-.48*t),l,Math.min(l*.44,type==='fern'?35:23),.57+.38*t+.16*rnd())
    }
   }
  }else{
   for(let j=0;j<39;j++){
    const a=2.4*j,r=Math.sqrt(rnd()),x=256+169*r*Math.cos(a),y=254+163*r*Math.sin(a);
    for(let i=0;i<7;i++)leaf(x+32*rnd()-16,y+26*rnd()-13,a+2.4*i,28+44*rnd(),19+24*rnd(),.49+.44*(1-y/512)+.29*rnd())
   }
  }
  const tex=new T.CanvasTexture(canvas);tex.colorSpace=T.SRGBColorSpace;
  const mat=new T.MeshLambertMaterial({map:tex,alphaTest:.37,side:T.DoubleSide});
  mat.onBeforeCompile=s=>{
   s.uniforms.swayTime=clock;
   s.vertexShader='uniform float swayTime;\n'+s.vertexShader.replace('#include <project_vertex>',`
    vec4 mvPosition=instanceMatrix*vec4(transformed,1.);
    float drift=sin(mvPosition.x*.83+mvPosition.z*.46+swayTime*1.35);
    mvPosition.x+=uv.y*uv.y*(.063*drift+.024*sin(swayTime*2.7+mvPosition.z));
    mvPosition=modelViewMatrix*mvPosition;gl_Position=projectionMatrix*mvPosition;`);
   s.fragmentShader=s.fragmentShader.replace('#include <opaque_fragment>',`
    vec3 sunRay=mat3(viewMatrix)*normalize(vec3(-18.,17.,11.));
    float warm=pow(max(0.,dot(-normalize(vViewPosition),sunRay)),3.);
    outgoingLight=outgoingLight*.56+diffuseColor.rgb*(vec3(.59,.59,.56)+vec3(.69,.45,.17)*warm);
    #include <opaque_fragment>`)
  };return mat
 }
 const stalks=new T.BufferGeometry(),pts=[],shades=[],idx=[];
 for(let i=0;i<23;i++){
  const a=i*2.4,r=.37*Math.sqrt(HSH(i,71)),x=r*Math.sin(a),z=r*Math.cos(a);
  const h=(.61+HSH(i,72)*.44)*(1-r*.97),w=.016+.028*HSH(i,73),rot=i*4.13;
  const dx=w*Math.cos(rot),dz=w*Math.sin(rot),b=pts.length/3,lit=.78+.38*HSH(i,74);
  pts.push(x-dx,-.12,z-dz,x+dx,-.12,z+dz,x*1.14-dx*.63,h*.61,z*1.14-dz*.63,x*1.14+dx*.63,h*.61,z*1.14+dz*.63,x*1.51+.055,h,z*1.51);
  shades.push(.19,.28,.14,.19,.28,.14,.58*lit,.79*lit,.43,.58*lit,.79*lit,.43,1,1,.71);
  idx.push(b,b+2,b+1,b+1,b+2,b+3,b+2,b+4,b+3)
 }
 stalks.setAttribute('position',new T.Float32BufferAttribute(pts,3));stalks.setAttribute('color',new T.Float32BufferAttribute(shades,3));
 stalks.setIndex(idx);stalks.computeVertexNormals();
 const herb=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide});
 herb.onBeforeCompile=s=>{
  s.uniforms.gust=clock;
  s.vertexShader='uniform float gust;\n'+s.vertexShader.replace('#include <project_vertex>',`
  vec4 mvPosition=instanceMatrix*vec4(transformed,1.);
  mvPosition.x+=position.y*position.y*.078*sin(mvPosition.x*.94+mvPosition.z*.5-gust*1.76);
  mvPosition=modelViewMatrix*mvPosition;gl_Position=projectionMatrix*mvPosition;`);
  s.fragmentShader=s.fragmentShader.replace('#include <opaque_fragment>',`
  outgoingLight=outgoingLight*.57+diffuseColor.rgb*.47;
  #include <opaque_fragment>`)
 };

 const fan=foliagePaint('crown'),spray=new T.PlaneGeometry(1,1,3,3);
 let pp=spray.attributes.position;for(let i=0;i<pp.count;i++){let u=pp.getX(i),v=pp.getY(i);pp.setZ(i,-.46*(u*u+v*v))}spray.computeVertexNormals();
 const branchGeo=new T.CylinderGeometry(.24,1,1,6),twigMat=material('timber'),up=new T.Vector3(0,1,0),temp=new T.Object3D();
 function canopy(group,pink,worldX,worldZ){
  const forest=new T.Group();group.add(forest);const forestBins=new Map();
  function sprig(g,mat,x,y,z,w,h,d,yaw,pitch,roll,tint){const key=g.id+'/'+mat.id;if(!forestBins.has(key))forestBins.set(key,{g,mat,list:[]});temp.rotation.set(pitch,yaw,roll,'YXZ');temp.position.set(x,y,z);temp.scale.set(w,h,d);temp.updateMatrix();forestBins.get(key).list.push([temp.matrix.clone(),new T.Color(tint)])}
  function fork(a,b,width){const vec=b.clone().sub(a),mid=a.clone().lerp(b,.5),length=vec.length();const rot=new T.Euler().setFromQuaternion(new T.Quaternion().setFromUnitVectors(up,vec.normalize()),'YXZ');sprig(branchGeo,twigMat,mid.x,mid.y,mid.z,width,length,width,rot.y,rot.x,rot.z,0x714939)}
  createHighCanopy(T,1,branchGeo,{pointTree:[[0,0,1,pink]],willow:null,top:()=>0,HSH:(x,z)=>HSH(x+worldX,z+worldZ),forest,swaps:[],shapes:{},fern:null,forestBins,fork,sprig,spray,fan})(true);
 }
 function ground(scene,{W,H,U,kind,top,free,paths,tall}){
  const bins=new Map(),pal=[0x9abb50,0x71ac57,0xa9bf58,0xb6ca63];
  for(let z=1;z<H-1;z++)for(let x=1;x<W-1;x++){
   if(kind(x+.5,z+.5)!==1||paths[x+z*W])continue;
   const patch=.5+.24*Math.sin(x*3.1+z*2.35)+.21*Math.sin(z*4.1-x*.98);
   for(let j=0;j<(tall[x+z*W]?11:6);j++){
    const u=x+HSH(x+j,z+.84),v=z+HSH(x-j,z+.41);if(!free(u,v)||kind(u,v)!==1)continue;
    if(patch<.45&&HSH(u,v)>.46)continue;
    const edge=[[.24,0],[-.24,0],[0,.24],[0,-.24]].some(([a,b])=>kind(u+a,v+b)!==1);
    if(edge)continue;
    const y=top(x+.5,z+.5)+.003; // tile mesh top, not its sloped theoretical surface
    const k=(x/10|0)+12*(z/10|0);if(!bins.has(k))bins.set(k,[]);
    const h=(.19+.45*patch+.15*HSH(u+5,v))*(tall[x+z*W]?1.45:1),w=.45+.46*patch;
    temp.position.set(u*U,y,v*U);temp.rotation.set(0,HSH(u,v)*6.283,0);temp.scale.set(w,h,w);temp.updateMatrix();bins.get(k).push([temp.matrix.clone(),new T.Color(pal[j%4])]);
   }
  }
  for(const rows of bins.values()){const mesh=new T.InstancedMesh(stalks,herb,rows.length);rows.forEach(([mx,c],i)=>{mesh.setMatrixAt(i,mx);mesh.setColorAt(i,c)});mesh.computeBoundingSphere();mesh.receiveShadow=true;scene.add(mesh)}
 }
 return {material,canopy,ground,tick:t=>clock.value=t};
}
