import {buildTerraceLodge} from 'ionia-architecture';
export function islandCraft(T,world,api,art){
 const {heightAt:top,zoneAt,classify,seaLevel,zones,layout}=api;
 const {add,beam2:beam,contact,lamp2,lanterns,rockMat,plankMat,matte,emissive,moss,ferN,lace,HSH,wood2,color,timber,rock2,geo}=art;
 const ink=0x482f31,oak=0x975333,brass=0xe2ae61,jade=0x276364;
 const box=(c,x,y,z,w,h,d,m=plankMat,ry=0,rx=0,rz=0)=>add('box',m,c,x,y,z,w,h,d,ry,rx,rz);
 const bar=(c,a,b,w,m=plankMat)=>beam('box',m,c,a,b,w);
 const homes=[],fronts=[],focus={value:new T.Vector3()};
 // Feather a small sightline only when a facade lies between camera and player.
 function sightline(mat){
   mat.onBeforeCompile=shader=>{
     shader.uniforms.islandFocus=focus;
     shader.fragmentShader='uniform vec3 islandFocus;\n'+shader.fragmentShader.replace('#include <clipping_planes_fragment>',`
     #include <clipping_planes_fragment>
     vec3 toPlayer=(viewMatrix*vec4(islandFocus,1.)).xyz;
     float along=dot(-vViewPosition,toPlayer)/max(dot(toPlayer,toPlayer),.01);
     if(along>0. && along<.995){
       float delta=length(vViewPosition+along*toPlayer);
       float fade=smoothstep(.82,1.76,delta);
       if(fade<fract(dot(gl_FragCoord.xy,vec2(.75487766,.56984029)))) discard;
     }`);
   };
 }
 for(const q of zones){
   for(const o of q.structures||[])if(o.kind==='building'){
     const [a,b,w,d]=o.rect;fronts.push([q.x0+a+w/2,q.z0+b+d,w]);
   }
   for(const o of q.collisions)if(o.buildingId){
     const [a,b,w,d]=o.rect;fronts.push([q.x0+a+w/2,q.z0+b+d,w]);
   }
 }
 function approach(x,z){
   return fronts.some(([a,b,w])=>Math.abs(x-a)<w*.5+1.25&&z>b-1&&z<b+6)||layout.sites.some(p=>Math.abs(x-p.x)<4.6&&z>p.z&&z<p.z+10);
 }
 function lodge(id,name,x,y,z,w,d,door=x){
   const major=w>7&&[12,15,17,18,20,21].includes(id);
   const tone=id<=13?0x397566:id===18?0x67405a:id===20?0x326b70:id===21?0x934546:0x325574;
   const body=Math.max(6.9,w),depth=Math.max(3.65,d);
   const sx=w/body,sz=d/depth,sy=major?1.06:w>5?.93:.81;
   const base=top(door,z+d/2+.03);
   const row=(level,scale,raise)=>{
     const house=buildTerraceLodge(T,1,[x-(body+.76)/2,z-(depth+1.08)/2,body+.76,depth+1.08],timber.map,rock2.map,
       {scene:world,top:()=>base+raise,upper:!!level,tone,offset:level?0:(door-x)/sx});
     house.name=name+' / '+level;
     house.scale.set(sx*scale,sy*(level?.72:1),sz*scale);
     house.traverse(o=>{if(o.isMesh)sightline(o.material)});homes.push(house);
   };
   row(0,1,0);
   if(major)row(1,.69,4.61*sy);
   if(id===20&&major)row(2,.46,7.93*sy);
   for(const sign of [-1,1])lanterns.push(new T.Vector3(door+sign*1.35*sx,base+2.48*sy,z+d/2+.86*sz));
   for(let i=0;i<Math.ceil(w);i++){
     const a=x+w*((i+.5)/Math.ceil(w)-.5);
     for(const side of [-1,1]){
       const f=z+side*(d/2-.14),h=Math.max(.31,base-top(a,f)+.37);
       box(i%2?0x8e8477:0x786f65,a,base+.09-h/2,f,w/Math.ceil(w),h,.35,rockMat);
       contact(a,f,1.53,.52);
     }
   }
   for(const s of [-1,1]){
     const u=x+s*(w/2-.25);
     if(major)for(let k=0;k<3;k++){
       const f=z+d/2+.16+k*.012;
       box(k===1?brass:tone,u,base+2.28,f,.52-k*.09,1.62-k*.13,.025,matte);
       if(k===2)box(brass,u,base+2.31,f+.02,.19,.19,.03,matte,0,0,.785);
     }
   }
 }
 function arch(x,z,w,d,id){
   const a=w/2-.24,roof=id===20?jade:0x2a4558;
   const y=Math.max(top(x-a,z),top(x+a,z),top(x,z))+3.22;
   for(const s of [-1,1]){
     const u=x+s*a,h=top(u,z);
     box(0x9d3927,u,(h+y)/2,z,.36,y-h,.36);
     box(0x807767,u,h+.15,z,.65,.49,.65,rockMat);
     for(const b of [h+.42,y-.66,y-.19])box(brass,u,b,z,.415,.088,.415,matte);
     contact(u,z,.92,.4);
     for(const dir of [-1,1])bar(ink,[u,y-.77,z],[u+.59*dir,y-.05,z],.13);
     const l=u+.54*s;
     box(ink,l,y-.32,z,.04,.62,.04);
     add('orb',emissive,0xff9832,l,y-.76,z,.15,.23,.15);
     for(const h of [-.99,-.53])box(brass,l,y+h,z,.23,.056,.23,matte);
     lanterns.push(new T.Vector3(l,y-.76,z));
   }
   box(ink,x,y-.58,z,w+.14,.18,.22);
   box(0xa2432c,x,y,z,w+1.67,.27,.54);
   box(brass,x,y-.27,z+.29,.62,.94,.13,matte);
   box(roof,x,y-.27,z+.37,.51,.81,.065,matte);
   box(brass,x,y-.27,z+.41,.22,.22,.047,matte,0,0,.785);
   for(let i=-16;i<=16;i++){
     const t=i/16,u=x+t*(a+1.12),h=y+.22+.46*t**6;
     for(const s of [-1,1]){
       box(i%2?roof:0x375d69,u,h,z+s*.23,(a+1.12)/16+.018,.16,.59,rockMat,0,s*.38,Math.atan(2.76*t**5/(a+1.12)));
       box(brass,u,h-.11,z+s*.51,(a+1.12)/16+.02,.05,.06,matte,0,0,Math.atan(2.76*t**5/(a+1.12)));
     }
   }
 }
 function bench(x,z,w,d){
   const y=top(x,z);contact(x,z,1.14,.42);
   for(let j=-1;j<2;j++)box(j?oak:0xb26b42,x,y+.45,z+j*d/3,w,.095,d/3-.013);
   for(const s of [-1,1]){
     const u=x+s*w*.37;
     box(ink,u,y+.14,z,.15,.56,d);
     box(brass,u,y+.34,z,.17,.052,d+.03,matte);
   }
   box(ink,x,y+.26,z,w*.82,.095,.08);
 }
 function boat(x,z,turn){
   const p=(u,v,h)=>[x+(turn?v:u),seaLevel+h,z+(turn?u:v)];
   for(let i=0;i<12;i++){
     const u=(i-5.5)*.32,t=u/1.92,r=.74*(1-.82*t**4),h=.21+.28*t**4;
     box(i%2?oak:0xae7245,...p(u,0,h),turn?r*2:.328,.29,turn?.328:r*2);
     for(const s of [-1,1]){
       const edge=(a,b)=>p(a,s*.74*(1-.82*(a/1.92)**4),b+.28*(a/1.92)**4);
       for(const b of [.35,.47,.59])bar(b===.59?brass:ink,edge(u-.16,b),edge(u+.16,b),.125);
     }
   }
   for(const u of [-.84,0,.84])box(0xba8654,...p(u,0,.52),turn?1.31:.24,.1,turn?.24:1.31);
   bar(ink,p(1.42,0,.48),p(1.42,0,1.65),.073);
   add('orb',emissive,0xffac44,...p(1.42,0,1.51),.126,.19,.126);
   bar(oak,p(-1.32,-.53,.65),p(1,.74,.71),.064);
 }
 const wet=k=>k==='water'||k==='inlandWater';
 function deck(x,z,id,dock=false){
   const ravine=id===18&&z>=61&&z<63;
   const sides=[[1,0],[0,1],[-1,0],[0,-1]],kinds=sides.map(([u,v])=>classify(x+u,z+v).kind);
   const east=dock||id===14||id===13||ravine||!wet(kinds[0])&&!wet(kinds[2])&&(wet(kinds[1])||wet(kinds[3]));
   const floor=(a,b)=>dock?api.landingDock.height:top(x+a*.996,ravine?62:z+b*.996);
   const h=floor(0,0);
   for(let j=-1;j<2;j++){
     const a=east?j/3:0,b=east?0:j/3;
     const dx=floor(.5,b)-floor(-.5,b),dz=floor(a,.5)-floor(a,-.5);
     const slope=Math.hypot(dx,dz),c=color(wood2,x+a,z+b);
     box(c,x+a,floor(a,b)-.074,z+b,(east?.321:1.002)*Math.hypot(1,dx),.19*Math.hypot(1,slope),(east?1.002:.321)*Math.hypot(1,dz),plankMat,0,-Math.atan(dz),Math.atan(dx));
   }
   for(let i=0;i<4;i++){
     if(!wet(kinds[i]))continue;
     const [a,b]=sides[i],X=x+.438*a,Z=z+.438*b;
     const at=(u,dy)=>[X+b*u,floor(.438*a+b*u,.438*b+a*u)+dy,Z+a*u];
     bar(ink,at(-.5,-.145),at(.5,-.145),.192);
     const post=(Math.floor(x+z)%2===0);
     if(!dock&&id!==14&&id!==21){
       for(const y of [.36,.77])bar(y>.5?0xaa5733:ink,at(-.5,y),at(.5,y),.094);
       box(ink,...at(-.5,.33),.134,1.087,.134);
       box(brass,...at(-.5,.876),.172,.092,.172,matte);
     }
     if(!dock&&id!==14&&id!==21&&!wet(classify(X+.5*b+a*.28,Z+.5*a+b*.28).kind)){
       box(ink,...at(.5,.33),.134,1.087,.134);
       box(brass,...at(.5,.876),.172,.092,.172,matte);
     }
     if(ravine){
       bar(0x714330,at(-.5,-.51),at(.5,-.51),.144);
       bar(oak,at(-.5,post?-.53:-.12),at(.5,post?-.12:-.53),.099);
       if(x<318||x>325){
         const end=x<318?-.42:.42;
         box(ink,...at(end,.62),.16,1.63,.16);
         box(brass,...at(end,1.48),.28,.074,.29,matte);
         box(0xffcd86,...at(end,1.29),.23,.29,.23,emissive);
       }
     }
     if(post){
       const below=kinds[i]==='water'?seaLevel:api.waterAt(x+a,z+b);
       const depth=Math.max(.56,floor(.438*a,.438*b)-below+.3);
       add('wood',plankMat,0x6a4532,X,floor(.438*a,.438*b)+.18-depth*.5,Z,.12,depth+.36,.12);
       for(let j=0;j<3;j++)add('wood',matte,0xc0a37c,X,floor(.438*a,.438*b)+.14+j*.05,Z,.129,.036,.129);
     }
   }
 }
 function steps(x,z,lateral){
   const rise=(u)=>top(x+(lateral?u:0),z+(lateral?0:u));
   const n=Math.max(3,Math.min(12,Math.ceil(Math.abs(rise(.499)-rise(-.499))/.16)));
   for(let i=0;i<n;i++){
     const v=(i+.5)/n-.5,y=rise(v),u=x+(lateral?v:0),w=z+(lateral?0:v);
     const cross=(top(u+(lateral?0:.49),w+(lateral?.49:0))-top(u-(lateral?0:.49),w-(lateral?.49:0)));
     const span=Math.hypot(1,cross);
     box(i%2?0xc2ac8f:0xd9c7a6,u,y-.113,w,lateral?1/n-.005:span,.26,lateral?span:1/n-.005,rockMat,0,lateral?-Math.atan(cross):0,lateral?0:Math.atan(cross));
   }
 }
 function verge(x,z,h,id,kind){
   const r=HSH(x,z),g=HSH(z,x);
   if(kind==='boulder'||kind==='cliff'&&r<.35){
     const y=kind==='boulder'?.56:.41+g*.94;
     add('ledge',moss,id===18?0x716778:0x8c917b,x,h+y*.19,z,.49+r*.18,y,.5+r*.24,6*g);
   }
   if((kind==='trees'||kind==='rock')&&g<.41){
     for(let j=0;j<5;j++){
       const a=j*2.4+r*6,u=x+.28*Math.sin(a),v=z+.28*Math.cos(a);
       add('frond',ferN,id===18?0x748e87:id<14?0x75b26a:0x9fad52,u,top(u,v)-.04,v,.46,.39+g,.53,a,.64,.04);
     }
   }
   if(kind==='path'&&r<.22){
     for(const [a,b] of [[1,0],[-1,0],[0,-1],[0,1]]){
       if(classify(x+a,z+b).kind!=='trees'||approach(x+a,z+b)||g>.42)continue;
       lamp2(x+a*.75,z+b*.75,.74+.21*g);break;
     }
   }
 }
 function shore(x,z,h,low,a,b){
   if(h-low>1.16||h-low<.03||classify(x,z).kind==='bridge')return;
   const r=HSH(x+a,z+b),X=x+a*.62,Z=z+b*.62;
   if(r<.31)add('pebble',moss,0x799181,X,low+.046,Z,.24+r,.15+r*.6,.22+r,r*7);
   if(r>.57&&classify(x+a,z+b).kind==='inlandWater'){
     for(let j=0;j<7;j++){
       const t=HSH(j+x,z)*.82-.41;
       add('frond',lace,j%2?0x769546:0x9caf59,X+t*b,low-.072,Z+t*a,.14,.42+.37*HSH(j,z),.12,j*2.4,.25,.12);
     }
   }
 }
 function update(x,z,y){
   focus.value.set(x,y+.91,z);
   for(const g of homes)g.visible=(x-g.position.x)**2+(z-g.position.z)**2<72*72;
 }
 return {steps,lodge,arch,bench,boat,deck,verge,shore,update,approach};
}
