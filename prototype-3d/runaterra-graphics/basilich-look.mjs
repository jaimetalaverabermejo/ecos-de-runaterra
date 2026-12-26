import {textures} from './materials.mjs';
import {ioniaRockProfiles} from './relief.mjs';
import {buildRice} from '../rice-detail.mjs';
import {createIoniaLandmarks} from './landmarks.mjs';

// The approved JO04 terrain/foliage renderer, driven by the authored NO03 masks.
// Architecture is region-specific: original masonry, stepped cornices, slate roofs.
export function createBasilichLook(T,U,art,{DATA,W,H,tile,top,free,inside,random}){
 const ix=(x,z)=>Math.floor(x)+W*Math.floor(z),N=W*H,m={w:W,h:H,beds:[],bridges:[],rails:[],walls:[]};
 for(const k of ['Obstacles','GroundDetails','Ledges_down','Paths','Structures','TallGrass','Agua','b'])m[k]=new Array(N).fill(0);
 const pointTree=[],reliefFaces=[],reliefCaps=[],reliefCores=[];
 const colors={'_':0x68734c,T:0x626b47,'.':0x937759,'+':0x59545a,'=':0x99866e,'^':0x696267,o:0x88765e,'~':0x485a60};
 const rockColors=[0x6a6561,0x787172,0x625e60,0x82766c];
 const isPaved=t=>t==='+'||t==='=';
 const noCover=(x,z)=>!['_','T'].includes(tile(Math.floor(x),Math.floor(z)))||!free(x,z);
 for(let z=0;z<H;z++)for(let x=0;x<W;x++){
  const t=tile(x,z),i=ix(x,z),n=random(x,z),g=top(x+.5,z+.5);
  m.Paths[i]=isPaved(t)?1:0;m.Structures[i]=noCover(x+.5,z+.5)?1:0;
  if(t==='T'&&(x+z)%2===0&&n>.29)pointTree.push([x+.5,z+.5,.64+.30*n,false]);
  if(t==='~')continue;
  for(const [a,b] of [[-1,0],[1,0],[0,-1],[0,1]])if(tile(x+a,z+b)==='~'){
   reliefFaces.push([x,z,a,b,g,-1.62,false]);
   reliefCores.push([rockColors[(x+z)%4],(x+.5)*U,(g-1.6)/2,(z+.5)*U,U,g+1.6,U,g-.12]);
  }
  if(t==='^'){
   reliefCaps.push([x,z,g+.39+(n*.45)]);
   reliefCores.push([rockColors[(x+z)%4],(x+.5)*U,g+.17,(z+.5)*U,U*.92,1.3+n*1.1,U*.92,g+1.1+n*.7]);
  }
 }
 const has=(x,z,k)=>inside(x,z)&&m[k][ix(x,z)],road=(x,z)=>has(x,z,'Paths');
 const paletteGreen=[0x414c32,0x56633b,0x697b45,0x85924f,0xa0a160],paletteOchre=[0x59462f,0x806039,0xa18248,0xb99858,0xc6aa65];
 const region={groundColor:(x,z)=>colors[tile(Math.floor(x),Math.floor(z))]??colors._,noCover,noRoadStones:true,noFlowers:true,mossStrength:.44,grasses:['#626a3f','#79834b','#8b8d51','#54643d','#747e42'],edges:rockColors,herbs:[0x82934e,0x798c45,0x9ca05a,0x9a9550],treeColors:(x,z)=>random(x,z)>.68?paletteOchre:paletteGreen};
 const env=buildRice(T,U,art,{m,W,H,ix,inside,has,road,wheat:()=>false,wet:()=>false,base:top,top,include:(x,z)=>inside(x,z)&&tile(Math.floor(x),Math.floor(z))!=='~',pointTree,stairRuns:[],willow:{x:-999,z:-999},lamps:[],lodges:[],reliefFaces,reliefCaps,reliefCores,urban:true,region});
 env.look(true);env.season(true);env.relief(true);env.foliage(true);env.floorLook(true);env.highCanopy(true);env.houseStyle(true);
 const group=new T.Group();for(const o of [...env.scene.children])if(!o.isLight&&o!==env.light.target)group.add(o);
 // Geometries and same material maps as JO04, in independently culled 12-tile chunks.
 const [st,wo,me]=[2,1,3].map(k=>textures(T,k));
 const mat=(map,extra={})=>new T.MeshStandardMaterial({...map,roughness:.88,...extra});
 const masonry=mat(st),timber=mat(wo),metal=mat(me,{metalness:.28,roughness:.64}),cloth=new T.MeshStandardMaterial({roughness:1,side:T.DoubleSide});
 const glass=new T.MeshStandardMaterial({color:0xffffff,emissive:0xd9a05e,emissiveIntensity:.31,roughness:.48});
 // A clipped-corner, chamfered paving stone: few triangles, no separate bevel meshes.
 const outline=[[-.42,-.50],[.42,-.50],[.50,-.40],[.50,.40],[.42,.50],[-.42,.50],[-.50,.40],[-.50,-.40]];
 function paverGeo(){const p=[],uv=[],idx=[];for(const [y,k] of [[-.5,1],[.18,1],[.5,.87]])for(const [a,b] of outline){p.push(a*k,y,b*k);uv.push(a+.5,b+.5)}
  for(let r=0;r<2;r++)for(let i=0;i<8;i++){let j=(i+1)%8,a=r*8+i,b=r*8+j;idx.push(a,b+8,b,a,a+8,b+8)}
  for(let i=1;i<7;i++)idx.push(16,16+i+1,16+i);
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(idx);g.computeVertexNormals();return g;
 }
 const geo={paver:paverGeo(),box:new T.BoxGeometry(1,1,1),cyl:new T.CylinderGeometry(.85,1,1,12),gem:new T.OctahedronGeometry(1),slab:new T.CylinderGeometry(.91,1,1,7),sphere:new T.SphereGeometry(1,10,7),...ioniaRockProfiles(T)};
 const palette=[0x68636a,0x77717a,0x817877,0x625f66,0x8c817b],base=0x5c575e,trim=0x9d8a79,dark=0x342f39,iron=0x49434a,red=0x742f3a,brass=0xc19a60,oak=0x6e4836;
 const bucket=new Map(),tmp=new T.Object3D();
 function item(k,m,c,x,y,z,w,h,d,ry=0,rx=0,rz=0){
  const key=k+':'+m.id+':'+Math.floor(x/(U*12))+':'+Math.floor(z/(U*12));if(!bucket.has(key))bucket.set(key,{k,m,rows:[]});
  tmp.position.set(x,y,z);tmp.rotation.set(rx,ry,rz);tmp.scale.set(w,h,d);tmp.updateMatrix();bucket.get(key).rows.push([tmp.matrix.clone(),new T.Color(c)]);
 }
 const box=(c,x,y,z,w,h,d,m=masonry,ry=0,rx=0,rz=0)=>item('box',m,c,x,y,z,w,h,d,ry,rx,rz);
 const beam=(c,a,b,w,d=w,m=masonry)=>{const v=new T.Vector3(...b).sub(new T.Vector3(...a));tmp.position.set((a[0]+b[0])/2,(a[1]+b[1])/2,(a[2]+b[2])/2);tmp.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),v.clone().normalize());tmp.scale.set(w,v.length(),d);tmp.updateMatrix();const key='box:'+m.id+':beam:'+Math.floor(tmp.position.x/(U*12))+':'+Math.floor(tmp.position.z/(U*12));if(!bucket.has(key))bucket.set(key,{k:'box',m,rows:[]});bucket.get(key).rows.push([tmp.matrix.clone(),new T.Color(c)])};
 const tint=(a,b)=>palette[Math.floor(random(a,b)*palette.length)];
 function pave(x,z,t){
  const X=(x+.5)*U,Z=(z+.5)*U;
  const colors=t==='+'?[0x6c6568,0x7d7472,0x746e70,0x655e63,0x8a7e73]:[0xa49a80,0x968a76,0xb1a28a,0x8a7f70];
  const rows=t==='+'?4:3,cols=t==='+'?4:3;
  for(let i=0;i<rows;i++)for(let j=0;j<=cols;j++){
   const shift=((z*rows+i)%2)*.5,l=Math.max(0,(j-shift)/cols),r=Math.min(1,(j+1-shift)/cols);
   if(r-l<.03)continue;
   const a=x+(l+r)/2,b=z+(i+.5)/rows,n=random(x+j*.67,z+i*.81);
   item('paver',masonry,colors[Math.floor(n*colors.length)],a*U,top(a,b)+.020,b*U,(r-l)*U-.026,.078,U/rows-.025,(n-.5)*.032);
  }
  for(const [a,b] of [[-1,0],[1,0],[0,-1],[0,1]])if(!isPaved(tile(x+a,z+b))){
   let px=X+a*U*.44,pz=Z+b*U*.44;
   box(0xa19783,px,top(px/U,pz/U)+.042,pz,a?.15:U-.03,.115,b?.15:U-.03);
  }
 }
 for(let z=0;z<H;z++)for(let x=0;x<W;x++)if(isPaved(tile(x,z)))pave(x,z,tile(x,z));
 function flag(X,Y,Z,s=1,face=1){
  box(brass,X,Y+s*.65,Z,.96*s,.064,.11,metal);box(dark,X,Y+s*.61,Z,.84*s,.086,.07,metal);
  // hanging fabric of alternating folds, original diamond-and-chevron device.
  for(let i=0;i<9;i++)box(i%2?0x833b45:red,X+(i-4)*s*.083,Y,Z+face*(.025*Math.cos(i*1.45)),s*.087,s*1.23,.035,cloth);
  for(const a of [-1,1])box(brass,X+a*.33*s,Y,Z+face*.052,.035*s,1.17*s,.025,metal);
  box(brass,X,Y-.42*s,Z+face*.055,.65*s,.044,.024,metal);
  box(brass,X,Y+.07*s,Z+face*.062,.23*s,.23*s,.024,metal,0,0,Math.PI/4);
  for(const a of [-1,1])box(0xe4c58a,X+a*.155*s,Y-.13*s,Z+face*.074,.23*s,.035*s,.025,metal,0,0,a*.6);
 }
 // Facades are constructed in local XY, using a rotation for the two side walls.
 function facade(X,Y,Z,width,height,rot,door,hall){
  const c=Math.cos(rot),s=Math.sin(rot);
  const local=(u,v,n)=>[X+u*c+n*s,Y+v,Z-u*s+n*c];
  const B=(color,u,v,n,w,h,d,mat=masonry,rz=0)=>{const p=local(u,v,n);box(color,...p,w,h,d,mat,rot,0,rz)};
  const ncol=Math.max(2,Math.round(width/.84)),bw=width/ncol;
  const nr=Math.ceil(height/.46),bh=height/nr;
  for(let row=0;row<nr;row++)for(let i=0;i<=ncol;i++){
   let l=(i-.5*(row%2))*bw-width/2,r=l+bw; l=Math.max(-width/2,l);r=Math.min(width/2,r);if(r-l<.08)continue;
   B(tint(i+X,row+Z), (l+r)/2,(row+.5)*bh,.017,r-l-.022,bh-.025,.086);
  }
  for(const u of [-width*.47,width*.47]){
   B(base,u,height*.52,.115,.25,height*.95,.25);
   for(let j=1;j<5;j++)B(trim,u,j*height/5,.205,.34,.10,.26);
   B(trim,u,.22,.21,.38,.35,.33);B(trim,u,height-.24,.19,.39,.27,.32);
  }
  B(base,0,.24,.14,width+.12,.40,.26);B(trim,0,.48,.18,width+.20,.13,.32);
  B(dark,0,height-.30,.15,width+.17,.20,.27);B(trim,0,height-.12,.21,width+.25,.13,.38);
  const count=Math.max(2,Math.round(width/1.82));
  function opening(u,v,w,h,isDoor=false){
   B(dark,u,v,.115,w+.24,h+.22,.15);
   B(isDoor?oak:0xa7875c,u,v,.205,w*.79,h*.82,.067,isDoor?timber:glass);
   for(const a of [-1,1]){
    B(trim,u+a*(w*.5+.055),v,.245,.14,h+.27,.20);
    B(iron,u+a*w*.22,v,.266,.045,h*.85,.045,metal);
   }
   B(iron,u,v-.05,.267,w*.80,.045,.045,metal);
   if(isDoor){
    for(let i=-1;i<=1;i++)B(dark,u+i*w*.22,v,.274,.035,h*.8,.045,timber);
    for(const a of [-1,1])B(brass,u+a*.105,v-.03,.33,.06,.10,.07,metal);
   }else{B(iron,u,v+.18,.273,w*.8,.044,.046,metal);B(trim,u,v-h*.52,.22,w+.45,.15,.28);}
   // Romanesque voussoirs follow a true semicircle over the lintel.
   const radius=w*.52+.06,cy=v+h/2;
   for(let i=0;i<9;i++){const a=(i+.5)*Math.PI/9;B(i===4?trim:tint(u+i,v),u+Math.cos(a)*radius,cy+Math.sin(a)*radius,.25,.18,.22,.21,masonry,a-Math.PI/2);}
   for(let i=0;i<7;i++){const a=(i+.5)*Math.PI/7;B(isDoor?dark:0x91663f,u+Math.cos(a)*w*.28,cy+Math.sin(a)*w*.28,.19,.16,.13,.07,isDoor?timber:glass,a-Math.PI/2);}
  }
  if(height<2){for(let j=0;j<count;j++){const u=(j+.5)*width/count-width/2;B(dark,u,height*.52,.14,.56,.67,.13);B(0xa48664,u,height*.52,.22,.38,.48,.07,glass);B(iron,u,height*.52,.27,.055,.52,.06,metal);}return;}
  for(let j=0;j<count;j++){let u=(j+.5)*width/count-width/2;if(door&&Math.abs(u)<.78)continue;opening(u,height*.64,Math.min(.63,width/count*.53),.78);}
  if(door)opening(0,1.0,Math.min(1.0,width*.31),1.75,true);
  else if(height>4&&width>4)for(let j=0;j<count;j++)opening((j+.5)*width/count-width/2,height*.30,.50,.61);
 }
 function pitchedRoof(X,Y,Z,w,d,h,shade){
  const rw=w+.40,rd=d+.42,run=rd/2,rise=h,slope=Math.hypot(run,rise),a=Math.atan2(rise,run);
  for(const s of [-1,1]){
   const rz=Z+s*run/2;
   box(shade,X,Y+rise/2,rz,rw,.11,slope,masonry,0,s*a);
   const count=Math.ceil(rw/.34),rows=Math.ceil(slope/.39);
   for(let row=0;row<rows;row++)for(let j=0;j<count;j++){
    const u=(j+.5)*rw/count-rw/2,frac=(row+.5)/rows,n=random(j+X,row+Z);
    box([shade,0x69464b,0x62434c,0x78545a][Math.floor(n*4)],X+u,Y+rise*(1-frac)+.055,Z+s*run*frac,rw/count-.022,.08,slope/rows+.035,masonry,0,s*a);
   }
   box(dark,X,Y-.04,Z+s*run,rw+.12,.22,.20,timber);
   box(trim,X,Y-.11,Z+s*(run+.055),rw+.18,.10,.18);
   for(let j=0;j<Math.ceil(rw/.68);j++){const u=(j+.5)*rw/Math.ceil(rw/.68)-rw/2;box(oak,X+u,Y-.22,Z+s*(run-.015),.15,.20,.30,timber);}

  }
  box(dark,X,Y+rise+.09,Z,rw+.16,.23,.28,masonry);
  box(trim,X,Y+rise+.20,Z,rw+.25,.075,.19,metal);
  // Solid triangular gables plus carved raking fascia.
  const shape=new T.Shape();shape.moveTo(-run,0);shape.lineTo(run,0);shape.lineTo(0,rise);shape.closePath();
  const g=new T.ShapeGeometry(shape),mr=mat(st,{color:0x71656a,side:T.DoubleSide});
  for(const s of [-1,1]){const mesh=new T.Mesh(g,mr);mesh.rotation.y=Math.PI/2;mesh.position.set(X+s*w/2,Y,Z);mesh.castShadow=true;mesh.receiveShadow=true;group.add(mesh);
   for(const b of [-1,1])beam(trim,[X+s*w/2,Y,Z+b*run],[X+s*w/2,Y+rise,Z],.15,.18);}
 }
 function building(x,z,w,h,name,hall){
  const X=(x+w/2)*U,Z=(z+h/2)*U,Y=top(x+w/2,z+h/2),Wb=w*U,D=h*U,Hb=hall?5.4:name.includes('alta')?4.6:3.35;
  box(dark,X,Y+Hb*.48,Z,Wb,Hb,D);box(base,X,Y+.21,Z,Wb+.16,.49,D+.16);
  for(const s of [-1,1]){
   facade(X,Y,Z+s*D/2,Wb,Hb,s===1?0:Math.PI,s===1,hall);
   facade(X+s*Wb/2,Y,Z,D,Hb,s*Math.PI/2,false,hall);
  }
  if(hall){
   box(base,X,Y+Hb+.05,Z,Wb+.31,.58,D+.31);box(trim,X,Y+Hb+.37,Z,Wb+.42,.18,D+.42);
   for(const s of [-1,1]){
    for(let j=0;j<Math.ceil(Wb/.85);j++){const u=(j+.5)*Wb/Math.ceil(Wb/.85)-Wb/2;box(base,X+u,Y+Hb+.66,Z+s*D/2,.53,.62,.62);box(trim,X+u,Y+Hb+1.01,Z+s*D/2,.65,.13,.74);}
    for(let j=0;j<Math.ceil(D/.85);j++){const u=(j+.5)*D/Math.ceil(D/.85)-D/2;box(base,X+s*Wb/2,Y+Hb+.66,Z+u,.62,.62,.53);box(trim,X+s*Wb/2,Y+Hb+1.01,Z+u,.74,.13,.65);}
   }
   // Stepped rooftop lantern halls behind parapets, kept within the footprint.
   if(w>7){
    for(const a of [-1,1]){
     const px=X+a*Wb*.425;box(base,px,Y+Hb+.55,Z,D*.36,1.10,D*.65);
     box(trim,px,Y+Hb+1.15,Z,D*.43,.19,D*.75);
     pitchedRoof(px,Y+Hb+1.25,Z,D*.39,D*.65,1.05,0x58404b);
    }
    const sw=Wb*.48,sd=D*.72,sh=1.42;box(base,X,Y+Hb+sh/2,Z,sw,sh,sd);
    for(const a of [-1,1])facade(X,Y+Hb,Z+a*sd/2,sw,sh,a===1?0:Math.PI,false,false);
    pitchedRoof(X,Y+Hb+sh,Z,sw,sd,1.35,0x64434b);
    for(const a of [-1,1])flag(X+a*Wb*.26,Y+Hb*.59,Z+D/2+.24,1.65);
   }
  }else{
   pitchedRoof(X,Y+Hb,Z,Wb,D,1.35+(name.includes('alta')?.45:0),name.includes('taberna')?0x783e44:0x5d414b);
   const cx=X-Wb*.27;box(base,cx,Y+Hb+1.03,Z-.65,.51,1.8,.53);
   box(trim,cx,Y+Hb+1.96,Z-.65,.69,.15,.70);
   if(name.includes('tienda')||name.includes('taberna')){
    const aw=Math.min(Wb*.57,6);for(let i=0;i<Math.ceil(aw/.35);i++){let n=Math.ceil(aw/.35);box(i%3===0?0xb39b76:red,X+(i+.5)*aw/n-aw/2,Y+2.35,Z+D/2+.48,aw/n,.095,1.10,cloth,0,.15)}
    for(const a of [-1,1])beam(dark,[X+a*aw*.47,Y+1.85,Z+D/2+.08],[X+a*aw*.47,Y+2.38,Z+D/2+.90],.068,.068,timber);
   }
  }
 }
 // Continuous authored wall rectangles grouped by identical X extent; decorative
 // stone courses and capstones remain within the original base.
 const runs=new Map();
 for(const [n,x,z,w,h] of DATA.rects)if(n.startsWith('Muralla')){let k=x+','+w,a=runs.get(k)||[],prev=a.at(-1);if(prev&&Math.abs(prev[1]+prev[3]-z)<1e-4)prev[3]+=h;else a.push([x,z,w,h]);runs.set(k,a)}
 function wall(x,z,w,h){
  const X=(x+w/2)*U,Z=(z+h/2)*U,Y=top(x+w/2,z+h/2),Wb=w*U,D=h*U,Hb=h<=2&&w<=7?5:4.15;
  box(base,X,Y+Hb*.43,Z,Wb,Hb*.91,D);
  for(const side of [-1,1]){
   for(const [width,rot,px,pz] of [[Wb,side===1?0:Math.PI,X,Z+side*D/2],[D,side*Math.PI/2,X+side*Wb/2,Z]]){
    const c=Math.cos(rot),s=Math.sin(rot),B=(col,u,v,n,ww,hh,dd)=>box(col,px+u*c+n*s,Y+v,pz-u*s+n*c,ww,hh,dd,masonry,rot);
    const rows=Math.ceil(Hb/.53),cols=Math.ceil(width/.95),bw=width/cols,bh=Hb/rows;
    for(let r=0;r<rows;r++)for(let j=0;j<=cols;j++){let l=(j-.5*(r%2))*bw-width/2,k=l+bw;l=Math.max(l,-width/2);k=Math.min(k,width/2);if(k-l>.07)B(tint(j+px,r+pz),(l+k)/2,(r+.5)*bh,.01,k-l-.035,bh-.038,.10)}
    B(dark,0,Hb*.69,.09,width+.10,.20,.23);B(trim,0,Hb*.87,.16,width+.25,.27,.35);B(base,0,.24,.12,width+.15,.48,.23);
    const n=Math.max(1,Math.floor(width/1.27));for(let i=0;i<n;i++){let u=(i+.5)*width/n-width/2;B(base,u,Hb+.25,.06,.74,.66,.65);B(trim,u,Hb+.62,.06,.86,.12,.76);}
    if(width>9)for(let a=-width/2+3;a<width/2-2;a+=6){B(base,a,Hb*.47,.11,.52,Hb*.94,.40);B(trim,a,Hb*.87,.23,.73,.32,.49);}
   }
  }
  box(base,X,Y+Hb-.04,Z,Wb+.30,.19,D+.30);
  const nc=Math.ceil(Wb/1.5),nr=Math.ceil(D/1.5);
  for(let i=0;i<nc;i++)for(let j=0;j<nr;j++)item('paver',masonry,tint(x+i,z+j),X+(i+.5)*Wb/nc-Wb/2,Y+Hb+.085,Z+(j+.5)*D/nr-D/2,Wb/nc-.045,.10,D/nr-.04);
  if(w>5&&w>h)for(let v=2;v<w;v+=5)flag((x+v)*U,Y+Hb*.48,Z+D/2+.13,1.10);
 }
 for(const a of runs.values())for(const r of a)wall(...r);
 for(const [name,x,z,w,h] of DATA.rects)if(name.startsWith('Edificio')||name.startsWith('Casa de gobierno')||name.startsWith('Fachada'))building(x,z,w,h,name,!name.startsWith('Edificio'));
 // The authored marketplace, sanctuary and statue remain in the original locations.
 const animated=[];
 function market(X,Y,Z,w,d){
  box(oak,X,Y+.58,Z,w*.92,.17,d*.90,timber);box(dark,X,Y+.18,Z,w*.77,.24,d*.75,timber);
  for(const a of [-1,1])for(const b of [-1,1]){
   box(oak,X+a*w*.40,Y+1.22,Z+b*d*.36,.14,2.4,.15,timber);
   beam(trim,[X+a*w*.40,Y+1.75,Z+b*d*.36],[X+a*w*.28,Y+2.30,Z+b*d*.36],.068,.07,timber);
  }
  for(const s of [-1,1])for(let i=0;i<12;i++){
   const u=(i+.5)*w/12-w/2;box(i%3?red:0xc2a47e,X+u,Y+2.42,Z+s*d*.25,w/12+.018,.070,d*.55,cloth,0,s*.14);
   box(i%3?red:0xc2a47e,X+u,Y+2.31,Z+s*d*.51,w/12+.016,.27,.07,cloth);
  }
  for(let i=0;i<6;i++){
   const px=X+(i-2.5)*w*.12,pz=Z+.12;box(0x76513a,px,Y+.78,pz,w*.105,.25,.53,timber);
   for(let j=0;j<5;j++)item('sphere',masonry,[0xa65a34,0xd1a257,0x966444,0x829047][(i+j)%4],px+(j%2-.5)*.16,Y+.96+(j%3)*.035,pz+(j%3-.9)*.14,.11,.11,.11);
  }
 }
 function basin(X,Y,Z,w,d){
  const shrine=new T.Group();shrine.position.set(X,Y,Z);shrine.scale.set(Math.min(.86,w/8.2),.82,Math.min(.86,d/8.2));
  createIoniaLandmarks(T).shrine(shrine);group.add(shrine);
 }
 for(const [name,x,z,w,h] of DATA.rects){const X=(x+w/2)*U,Z=(z+h/2)*U,Y=top(x+w/2,z+h/2);
  if(name==='puesto_mercado')market(X,Y,Z,w*U,h*U);
  if(name.startsWith('Santuario'))basin(X,Y,Z,w*U,h*U);
  if(name==='estandarte_mural'){box(dark,X,Y+1.47,Z,.21,2.94,.21,metal);flag(X,Y+2.02,Z+.18,.93)}
  if(name==='banco_liso'){box(oak,X,Y+.64,Z,w*U*.8,.17,.62,timber);for(const a of [-1,1])box(base,X+a*w*U*.29,Y+.27,Z,.31,.52,.56)}
  if(name==='brasero_piedra'){
   item('cyl',masonry,base,X,Y+.30,Z,.40,.60,.40);item('cyl',metal,iron,X,Y+.69,Z,.59,.22,.59);item('cyl',metal,brass,X,Y+.83,Z,.61,.09,.61);
   const lamp=new T.Group();lamp.position.set(X,Y+.84,Z);for(let k=0;k<4;k++){const m=new T.Mesh(new T.ConeGeometry(.15,.55,7),new T.MeshBasicMaterial({color:k%2?0xffbe64:0xee713a}));m.position.set(Math.sin(k*2)*.12,.25,Math.cos(k*2)*.12);lamp.add(m);}group.add(lamp);animated.push(lamp);
  }
 }
 // Moulded bollards, wrought-metal lanterns and existing fence footprints.
 for(let z=0;z<H;z++)for(let x=0;x<W;x++)if(DATA.fences[z][x]==='1'){
  const X=(x+.5)*U,Z=(z+.5)*U,Y=top(x+.5,z+.5),h=DATA.fences[z][x-1]==='1'||DATA.fences[z][x+1]==='1';
  box(base,X,Y+.19,Z,.28,.40,.28);box(iron,X,Y+.66,Z,.12,.99,.12,metal);
  box(trim,X,Y+1.16,Z,.27,.13,.27);for(const y of [.38,.91])box(iron,X,Y+y,Z,h?U:.08,.068,h?.08:U,metal);
 }
 // Only authored blocked prop tiles, not new obstacles in the streets.
 for(let z=18;z<H-3;z++)for(let x=0;x<W;x++)if(tile(x,z)==='o'&&(x<18&&z>=32&&z<=37||random(x,z)>.52)){
  const X=(x+.5)*U,Z=(z+.5)*U,Y=top(x+.5,z+.5);
  if(DATA.rects.some(([,a,b,w,h])=>x+.5>a-.3&&x+.5<a+w+.3&&z+.5>b-.3&&z+.5<b+h+.3))continue;
  if(x<18&&z>=32&&z<=37){
   // Sacred garden: the old blocked parcels become raised planting beds, not cargo.
   box(0x9e9381,X,Y+.16,Z,U-.10,.30,U-.10);
   box(0x625940,X,Y+.32,Z,U-.27,.08,U-.27);
   for(let j=0;j<5;j++){let a=j*2.4,r=j===0?0:.63,px=X+Math.sin(a)*r,pz=Z+Math.cos(a)*r;
    item('sphere',cloth,[0x617344,0x778853,0x8c955b][j%3],px,Y+.49,pz,.37,.31,.38);
    if((j+x+z)%3===0)item('gem',cloth,0xc3b3d5,px,Y+.78,pz,.082,.14,.08,a);
   }
   continue;
  }
  if(random(z,x)>.55){
   for(let i=0;i<2;i++){let px=X+(i-.5)*.65;item('cyl',timber,0x936748,px,Y+.45,Z,.35,.9,.35);for(const y of [.12,.42,.78])item('cyl',metal,iron,px,Y+y,Z,.37,.075,.37);}
  }else{
   box(oak,X,Y+.35,Z,.79,.70,.70,timber);for(const q of [-1,1]){box(dark,X+q*.35,Y+.35,Z+.36,.08,.70,.055,timber);box(dark,X,Y+.35+q*.31,Z+.36,.77,.08,.055,timber);}box(trim,X,Y+.35,Z+.37,.66,.07,.07,timber,0,0,.68);
  }
 }
 const lamp=(x,z)=>{let X=x*U,Z=z*U,Y=top(x,z);box(base,X,Y+.16,Z,.38,.32,.38);item('cyl',metal,iron,X,Y+.88,Z,.11,1.52,.11);box(brass,X,Y+1.67,Z,.41,.13,.41,metal);box(0xffcd86,X,Y+1.90,Z,.31,.40,.31,glass);for(const a of [-1,1])for(const b of [-1,1])box(iron,X+a*.17,Y+1.91,Z+b*.17,.046,.45,.046,metal);item('cyl',metal,iron,X,Y+2.15,Z,.29,.15,.29);item('gem',metal,brass,X,Y+2.29,Z,.07,.15,.07)};
 for(const [x,z] of [[44.2,68.6],[47.8,68.6],[43.9,62.1],[48.1,62.1],[44.2,56],[47.8,56],[26.8,56.2],[64.1,55.8],[24.8,39.1],[65.1,38.2],[44.2,38],[47.8,38],[15.8,37.5],[21,40.5],[15.8,40.5],[46.9,30.5]])if(!free(x,z))lamp(x,z);
 for(let z=61;z<76;z+=2.8)for(const x of [44.4,47.6]){let X=x*U,Z=z*U,Y=top(x,z);item('cyl',masonry,base,X,Y+.23,Z,.25,.46,.25);item('cyl',masonry,trim,X,Y+.50,Z,.32,.13,.32)}
 for(const {k,m,rows} of bucket.values()){
  const mesh=new T.InstancedMesh(geo[k],m,rows.length);rows.forEach(([mx,c],i)=>{mesh.setMatrixAt(i,mx);mesh.setColorAt(i,c)});mesh.castShadow=k!=='paver';mesh.receiveShadow=true;mesh.computeBoundingSphere();group.add(mesh);
 }
 let time=0;function tick(dt,x,z,camera){time+=dt;env.animate(dt,x,z);if(camera)env.cull(camera);for(let i=0;i<animated.length;i++)animated[i].scale.set(1+.09*Math.sin(time*8+i),1+.22*Math.sin(time*9+i),1+.09*Math.sin(time*7+i))}
 return {group,env,tick,counts:{trees:pointTree.length,cliffs:reliefFaces.length,terrain:env.visual,architecture:[...bucket.values()].reduce((a,b)=>a+b.rows.length,0)}};
}
