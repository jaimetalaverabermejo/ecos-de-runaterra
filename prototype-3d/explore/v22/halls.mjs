// Plan coordinates are in tiles, all construction below uses scene units.
const kits=new WeakMap();
function kit(T){
 if(kits.has(T))return kits.get(T);
 function tex(stone){
  const n=256,bytes=new Uint8Array(n*n*4);
  let seed=127;
  for(let j=0;j<n;j++)for(let i=0;i<n;i++){
   const a=i/128*Math.PI,b=j/128*Math.PI;
   const wave=b*14+Math.sin(a*2+b*3)+.46*Math.cos(a-b*5);
   const v=stone?212+11*Math.cos(3*a+5*b)+8*Math.sin(13*b+5*a)+10*Math.sin(31*a-27*b):209+15*Math.sin(wave)+11*Math.cos(3*wave+a)+7*Math.sin(7*wave)+9*Math.cos(b*4+a);
   const c=Math.min(255,v+((seed=Math.imul(seed,16807)>>>0)/4294967296-.5)*(stone?46:22));
   bytes.set([c,c,c,255],4*(j*n+i))
  }
  const m=new T.DataTexture(bytes,n,n);m.generateMipmaps=true;m.minFilter=T.LinearMipmapLinearFilter;m.magFilter=T.LinearFilter;m.wrapS=m.wrapT=T.RepeatWrapping;m.needsUpdate=true;return m
 }
 const wood=tex(false),slate=tex(true),mat=opts=>new T.MeshStandardMaterial(opts);
 const k={cube:new T.BoxGeometry(),pillar:new T.CylinderGeometry(.94,1,1,12),ring:new T.TorusGeometry(1,.052,6,40),ball:new T.SphereGeometry(1,12,8),wood:mat({map:wood,roughness:.73}),stone:mat({map:slate,roughness:.88}),silk:mat({roughness:.89}),gold:mat({metalness:.39,roughness:.4}),paper:mat({emissive:0xff9a42,emissiveIntensity:.39}),light:mat({emissive:0xffac48,emissiveIntensity:1.55})};
 kits.set(T,k);return k
}
export function hall(T,group,p,{cell,world,height,stairwell,sacred}){
 const K=kit(T),s=p.scale,W=p.width*s,D=p.height*s,grand=sacred.has(p.id),dojo=p.id.includes('dojo'),stage=p.id.endsWith('theatre_sala');
 const dark=0x392229,red=grand?0x92382b:0x874329,gold=0xeab760,ivory=0xffe6b6,ink=0x172b32;
 const cloth=p.id.startsWith('jo20')?0x17606a:p.id.startsWith('jo17')?0x334878:p.id.startsWith('jo18')?0x562b54:p.id.startsWith('jo12')?0x315e45:dojo?0x793130:0x953728;
 const H=grand?4.75:stage||dojo?4:3.18,back=-D/2+s*.79;
 const bins=new Map(),layers={};let wallArt=false;
 function part(k,m,c,x,y,z,w,h,d,az=0,ay=0,ax=0,layer='core'){
  if(wallArt)layer='north';
  const id=[layer,k,m].join('/');
  if(!bins.has(id))bins.set(id,{k,m,layer,rows:[]});
  const mx=new T.Matrix4().makeRotationFromEuler(new T.Euler(ax,ay,az,'YXZ')).scale(new T.Vector3(w,h,d)).setPosition(x,y,z);
  bins.get(id).rows.push([mx,new T.Color(c)])
 }
 const box=(c,...a)=>part('cube','wood',c,...a),plain=(c,...a)=>part('cube','silk',c,...a),trim=(...a)=>part('cube','gold',gold,...a);
 function lamp(x,y,z,r){
   part('ball','light',ivory,x,y,z,r,r*1.36,r);
   for(const a of [-1,1])part('pillar','gold',gold,x,y+a*r*1.26,z,r*.73,.064,r*.73);
   for(let j=0;j<8;j++)box(red,x+r*.93*Math.sin(j*.7854),y,z+r*.93*Math.cos(j*.7854),.021,2*r,.021);
   plain(red,x,y-1.9*r,z,.042,r,.042)
 }
 function seal(x,y,z,r){
   for(const t of [1,.75])part('ring','gold',gold,x,y,z,r*t,r*t,.38);
   for(let i=0;i<8;i++){
     const a=i*Math.PI/4,b=r*.43;
     trim(x+b*Math.sin(a),y+b*Math.cos(a),z+.025,r*.076,r*(i%2?.46:.68),.044,-a)
   }
   plain(ivory,x,y,z+.04,r*.34,r*.34,.06,.785)
 }
 function post(x,z,h,r,layer='core'){
   const piece=(m,c,y,w,b)=>part('pillar',m,c,x,y,z,w,b,w,0,0,0,layer);
   piece('wood',red,h/2,r,h);
   piece('stone',0x716260,.14,r*1.57,.28);
   for(const y of [.29,.42,h-.36,h-.14])piece('gold',gold,y,r*1.21,.059);
   piece('wood',dark,h-.24,r*1.42,.15);
 }
 // Floor substrate, staggered boards and exposed edges.
 for(let j=0;j<p.height;j++)for(let i=0;i<p.width;){
   const kind=cell(p,i,j);if(kind===' '||stairwell(p,i,j)){i++;continue}
   const y=height(p,i+.5,j+.5);
   let n=1;
   while(n<(i===0&&j%2?2:4)&&i+n<p.width&&cell(p,i+n,j)===kind&&!stairwell(p,i+n,j)&&height(p,i+n+.5,j+.5)===y)n++;
   const [x,z]=world(p,i+n/2,j+.5);
   box(dark,x,y-.18,z,n*s,.31,s);
   for(const a of [-1,1])box([0xb47c50,0x995c3d,0xaf724d,0xbd8755,0xa96c47][(i*7+j*3+a+1)%5],x,y-.024,z+a*s*.25,n*s-.009,.048,s*.5-.008);
   if(kind==='W'&&j>0&&j<p.height-1){
     for(let l=i;l<i+n;l++){
       if(l===0||l===p.width-1)continue;
       const u=(l+.5-p.width/2)*s;
       box(dark,u,.34,z,s,.68,s*.66);
       plain(0xcaaa78,u,.41,z+.341*s,s-.069,.41,.035);
       box(red,u,.74,z,s,.12,s*.79)
     }
   }
   i+=n
 }
 for(const side of [-1,1]){
   const x=side*(W/2-s*.58),layer=side<0?'west':'east';
   box(dark,x,.21,0,.3,.46,D);
   for(let j=1;j<p.height-1;j++){
     const z=(j+.5-p.height/2)*s;
     if(cell(p,side<0?0:p.width-1,j)!=='W')continue;
     part('cube','stone',0xe8c99e,x,H*.5,z,.18,H,s,0,0,0,layer);
     if(j%4===1)post(x-side*.09,z,H,.115,layer);
   }
   for(const h of [.46,H*.75,H-.18])box(dark,x-side*.1,h,0,.22,.15,D,0,0,0,layer);
 }
 const bays=Math.max(2,Math.round((W-s)/2.45)),bay=(W-s)/bays;
 for(let j=0;j<bays;j++){
   const x=(j+.5-bays/2)*bay;
   plain(0xe4bf8e,x,H/2,back-.11,bay,H,.2,0,0,0,'north');
   box(dark,x,.54,back,bay,1.08,.12,0,0,0,'north');
   const pane=(m,c,u,y,d,w,h,b)=>part('cube',m,c,u,y,back+d,w,h,b,0,0,0,'north');
   pane('paper',ivory,x,H*.56,.04,bay*.83,H*.4,.07);
   for(let i=-3;i<=3;i++)pane('wood',dark,x+i*bay*.133,H*.56,.103,.038,H*.415,.054);
   for(const v of [.35,.42,.69,.76])pane('wood',dark,x,H*v,.11,bay*.87,.054,.083);
   for(const v of [.08,.32,.8,.93,.99])pane('wood',red,x,H*v,.06,bay,.127,.21);
   for(const v of [-1,1])pane('wood',dark,x+v*bay*.435,H*.56,.08,.095,H*.44,.145);
   post(x-bay/2,back+.12,H,.114,'north');
 }
 post((W-s)*.5,back+.12,H,.114,'north');
 for(const a of [-1,1])for(let i=0;i<2;i++){
   const u=a*(W/2-s*1.32);
   box(dark,u,H-.46,back+.49+i*.28,.26,.23,.55,0,0,0,'north');
 }
 if(grand||dojo||stage){
   const length=D-2.4*s;
   const width=dojo?W*.49:Math.min(W*.28,3.8);
   plain(ink,0,.009,0,width+.21,.018,length);
   plain(dojo?0xc99a60:cloth,0,.021,0,width,.01,length);
   for(const a of [-1,1])for(const b of [.08,.155])trim(a*(width/2-b),.031,0,.026,.008,length);
   for(let i=-2;i<=2;i++){
    const z=i*length*.17;
    for(const a of [-1,1])for(const b of [-1,1])trim(a*.23,.033,z+b*.23,.65,.008,.032,0,a*b*.785);
    plain(gold,0,.032,z,.14,.012,.14,0,.785)
   }
   if(grand){
     wallArt=true;
     plain(ink,0,2.24,back+.32,3.06,4.35,.17);
     plain(cloth,0,2.24,back+.42,2.82,4.18,.06);
     seal(0,2.78,back+.54,1.01);
     for(const a of [-1,1]){
       trim(a*1.29,2.27,back+.47,.032,3.95,.05);
       plain(cloth,a*2.35,2.96,back+.31,.84,2.88,.08);
       trim(a*2.35,1.61,back+.38,.85,.063,.04);
       seal(a*2.35,3.19,back+.4,.29);
       lamp(a*3.28,2.52,back+.64,.24);
       box(dark,a*3.28,3.61,back+.64,.04,1.86,.04);
     }
   }
 }
 for(const a of [-1,1]){
   wallArt=true;const x=a*(W*.5-1.16);
   lamp(x,H-.91,back+.63,.164);
   box(dark,x,H-.33,back+.63,.032,.69,.032);
 }
 wallArt=false;
 // A recessed threshold sits under each doorway at floor height.
 for(const {rect:[a,b,c,e],type} of p.fixtures){
   const [x,z]=world(p,a+c/2,b+e/2),y=height(p,a+c/2,b+e/2),w=c*s,d=e*s;
   const B=(col,u,h,v,l,t,f)=>box(col,x+u,y+h,z+v,l,t,f);
   const pot=(u,v,h,r,col)=>part('pillar','silk',col,x+u,y+h,z+v,r,r*1.47,r);
   const brass=(u,h,v,l,t,f)=>trim(x+u,y+h,z+v,l,t,f);
   if(type!=='prayer-mat')plain(0x56372a,x,y+.006,z,w+.055,.009,d+.055);
   if(type==='column'){
     post(x,z,H,.174);
     box(dark,x,H-.11,z,1.27,.23,.53);
     for(const a of [-1,1])box(red,x+a*.29,H-.44,z,.14,.78,.17,-a*.79);
     lamp(x,H-1.09,z+.29,.146);
     box(dark,x,H-.53,z+.29,.03,.87,.03)
   }else if(type==='altar'){
     for(let i=0;i<3;i++)part('cube','stone',i===1?0x755448:0xa59981,x,.105+.195*i,z,w-i*.09,.207,d-i*.055);
     B(red,0,.72,0,w,.29,d);brass(0,.84,0,w+.035,.052,d+.01);
     part('pillar','gold',gold,x,.99,z,.177,.22,.177);
     for(const a of [-1,1]){B(ivory,a*w*.34,1.04,0,.09,.38,.09);part('ball','light',ivory,x+a*w*.34,1.29,z,.047,.097,.047)}
   }else if(type==='campana'){
     for(const a of [-1,1])B(red,a*w*.43,.87,0,.081,1.74,.125);
     B(dark,0,1.74,0,w+.13,.14,.21);
     for(let i=0;i<5;i++)part('pillar','gold',i%2?gold:0x986837,x,1.57-i*.124,z,.105+.031*i,.14,.105+.031*i);
     pot(0,0,.87,.071,dark)
   }else if(type==='prayer-mat'){
     plain(gold,x,.051,z,w,.049,d);plain(0xab4933,x,.081,z,w-.058,.034,d-.058)
   }else if(/cama|futon/.test(type)){
     const h=type==='futon'?.09:.245;
     B(dark,0,h/2,0,w,h,d);B(ivory,0,h+.075,0,w-.048,.15,d-.03);
     B(cloth,w*.13,h+.182,0,w*.71,.084,d-.026);brass(w*.36,h+.228,0,.042,.016,d-.03);
     B(0xffebcc,-w*.34,h+.195,0,w*.204,.137,d*.72)
   }else if(/libreria|estante|armario|vajillero/.test(type)){
     const h=type==='estante-bajo'?.96:1.8;
     B(dark,0,h*.5,-d*.43,w,h,.074);
     for(const i of [-1,1])B(red,i*(w/2-.043),h*.5,0,.09,h,d);
     for(let i=0;i<4;i++)B(red,0,h*i/3+.04,0,w,.08,d);
     if(type==='armario-cerrado'){
       for(const i of [-1,1]){B(0x995536,i*w*.236,h/2,d*.44,w*.45,h*.91,.091);brass(i*.09,h*.5,d*.53,.046,.2,.04)}
     }else for(let j=0;j<3;j++)for(let i=0;i<6;i++){
       const t=h*(.151+.108*Math.abs(Math.sin(j*4+i)));
       B([cloth,0xb35b39,0xd4a15b,0x406462][(j+i)%4],(i-2.5)*w*.129,h*j/3+.08+t/2,.016,w*.112,t,d*.7)
     }
   }else if(/planta|bonsai|semillero/.test(type)){
     pot(0,0,.16,.21,0x286161);
     for(let i=0;i<10;i++)part('ball','silk',i%2?0x5d8343:0x94ab50,x+.14*Math.sin(i*2.4),.44+.025*i,z+.135*Math.cos(i*2.4),.081,.294,.07,Math.sin(i*2.4)*.95);
   }else if(/mesa|banco|escritorio|silla/.test(type)){
     const h=/silla|mesa-te|^banco$/.test(type)?.4:.75;
     for(const u of [-1,1])for(const v of [-1,1])B(dark,u*w*.38,h/2,v*d*.35,.078,h,.078);
     B(red,0,h,0,w,.107,d);brass(0,h-.065,0,w-.028,.027,d-.027);
     if(type==='silla')B(red,0,.69,-d*.42,w,.57,.062);
     else if(type!=='banco'){B(ivory,-w*.18,h+.06,0,w*.32,.014,d*.61);pot(w*.28,0,h+.14,.101,0x477576)}
   }else if(/barril|saco|cesta|ofrenda|lavabo/.test(type)){
     const r=Math.min(w,d)*.455;
     part('pillar','wood',0xb27b43,x,.263,z,r,.53,r);
     for(const h of [.11,.46])part('pillar','gold',0x664238,x,h,z,r+.01,.058,r+.01);
     for(let i=0;i<5;i++)part('ball','silk',type==='ofrenda'?0xf49942:ivory,x+r*.51*Math.sin(3*i),.534,z+r*.51*Math.cos(3*i),r*.31,.078,r*.31)
   }else if(type==='training'){
     B(dark,0,.1,0,w,.2,d);B(red,0,.86,0,.19,1.48,.19);B(0xd3a960,0,1.2,0,w,.125,.14)
   }else if(type==='biombo-plegado'){
     for(let j=0;j<8;j++){const u=(j-3.5)*w/8;B(dark,u,.89,0,w/8,1.78,.11);B(ivory,u,.94,.06,w/8-.063,1.49,.045)}
   }else{
     B(red,0,.31,0,w,.62,d);B(dark,0,.67,0,w,.093,d);brass(0,.47,d*.5,w,.055,.021);
     if(/cocina|chimenea/.test(type)){B(ink,0,.32,d*.51,w*.7,.4,.051);part('ball','light',0xff8a29,x,.22,z+d*.58,.16,.125,.063)}
     else brass(0,.36,d*.51,.136,.185,.054)
   }
 }
 for(const link of p.links){
   const [a,b,w,d]=link.rect,[x,z]=world(p,a+w/2,b+d/2);
   if(/^Subir|^Bajar/.test(link.label)){
     const dir=link.label.startsWith('Subir')?1:-1;
     for(let j=0;j<5;j++)box(0xb78a5d,x,dir*(.07+j*.14),z+d*s/2-j*.33*s,Math.max(1.7,w)*s,.132,.346*s)
   }else{
     const side=a+w>=p.width-1&&b+d<p.height-1;
     box(dark,x,-.16,z,side?.48:w*s,.31,side?d*s:s);
     plain(cloth,x,.024,z,side?.49:w*s,.04,side?d*s:.49);
     for(const i of [-1,1]){
       const u=x+(side?0:i*w*s*.5),v=z+(side?i*d*s*.5:0);
       post(u,v,.7,.082);part('ball','light',ivory,u,.821,v,.09,.126,.09)
     }
   }
 }
 for(const {k,m,layer,rows} of bins.values()){
   const mesh=new T.InstancedMesh(K[k],K[m],rows.length);
   rows.forEach(([mx,c],i)=>{mesh.setMatrixAt(i,mx);mesh.setColorAt(i,c)});
   mesh.name=p.id+' / '+layer+' / '+m;mesh.castShadow=m!=='light';mesh.receiveShadow=true;
   if(!layers[layer]){layers[layer]=new T.Group();group.add(layers[layer])}
   layers[layer].add(mesh)
 }
 group.userData.cutaway=camera=>{
   if(layers.west)layers.west.visible=camera.x>-W*.5;
   if(layers.east)layers.east.visible=camera.x<W*.5;
   if(layers.north)layers.north.visible=camera.z>back;
 };
}
