const styles={jo17:'balance',jo18:'eclipse',jo20:'tide',jo12:'grove',jo01:'dawn',jo21:'meeting',jo16:'archive',jo05:'memory'};
export function layout(p,temple=false,nox=false){
 const id=p.id,name=p.name||'',types=p.fixtures.map(f=>f.type).join(' '),w=p.width,h=p.height;
 const theme=p.theme=temple?styles[id.slice(0,4)]:nox?p.forge?'smith':p.grand?'war':/Posada|Taberna/.test(name)?'ale':/Barrac/.test(name)?'arms':/Almacén|Tienda|Aduana|Lonja|intendencia/i.test(name)?'cargo':/Granja/.test(name)?'harvest':'hearth':
 /theatre/.test(id)?'theatre':/dojo/.test(id)?'training':/arroz/.test(types)?'harvest':/herborista|semillero|bonsai/.test(types)||/jo09|jo13/.test(id)?'herbs':/jo07|pesca/.test(id)?'fishing':/artesano|herramientas/.test(types)?'craft':/libreria|escritorio/.test(types)?'study':/cocina/.test(types)?'tea':'loom';
 p.nox=nox;p.seed=[...id].reduce((n,c)=>(n*31+c.charCodeAt(0))%997,0);
 const add=(type,x,z,a,b)=>p.fixtures.push({type,rect:[x-a/2,z-b/2,a,b]});
 if(temple){
  p.fixtures=[];
  add('altar',w/2,3.35,4,1.56);
  for(const sign of [-1,1]){
   const X=t=>w/2+t*sign;
   const pair=(type,x,z,a,b)=>add(type,X(x),z,a,b);
   if(theme==='tide'){
    pair('lotus',6.3,10,6.6,11.8);
    pair('gate',2.72,5,.55,.55);
    pair('shrineLamp',3.3,16.75,.8,.8)
   }else if(theme==='grove'){
    pair('garden',6.65,7,5.25,5.3);
    pair('groveStone',7.9,14,3.2,2.4);
    pair('shrineLamp',3,4.2,.92,.92)
   }else if(theme==='balance'){
    pair('sand',6.6,10,5.6,7.8);
    pair('swords',6.8,2.8,5.3,1.3);
    for(const z of [5.1,15.2])pair('column',3.34,z,.83,.83)
   }else if(theme==='eclipse'){
    for(let i=0;i<3;i++)pair('spire',7.4-i*1.6,3+i*1.75,1.7,1.42);
    pair('swords',7,10,4.7,1.15);pair('brazier',3.1,13.3,1.23,1.23)
   }else if(theme==='archive'){
    for(let j=0;j<3;j++)pair('scrolls',7,2.2+4*j,5.4,1.25);
    pair('desk',6.8,13.4,4.8,1.84)
   }else if(theme==='memory'){
    for(let j=0;j<2;j++)pair('votive',6,3.5+j*4,5.35,1.53);
    pair('shrineLamp',3.8,h-5,.87,.87)
   }else{
    pair(theme==='dawn'?'campana':'garden',6.2,4.4,3.9,3.7);
    pair(theme==='dawn'?'garden':'desk',6.25,10,5.3,3.45);
    pair('shrineLamp',3.25,13.55,.91,.91)
   }
  }
  return p
 }
 // Check the entire footprint, with clearance for the authored objects, exits and spawns.
 function fit(type,x,z,a,b){
  const u=x-a/2,v=z-b/2;
  if(u<1||v<1||u+a>w-1||v+b>h-1||Math.abs(x-w/2)<a/2+1.6)return;
  const near=([i,j,l,t])=>u<i+l+.4&&v<j+t+.4&&u+a+.4>i&&v+b+.4>j;
  if([...p.fixtures,...p.links].some(f=>near(f.rect))||Object.values(p.spawns||{}).some(([i,j])=>near([i-1,j-1,2,2])))return;
  for(let i=Math.floor(u);i<u+a;i++)for(let j=Math.floor(v);j<v+b;j++)if(p.cells[j*w+i]!=='.')return;
  add(type,x,z,a,b);return true
 }
 if(theme==='theatre')return p;
 const sets={smith:['coal','swords','crate'],war:['standard','desk','arms'],ale:['tap','dining','cask'],arms:['standard','chest','crate'],cargo:['crate','cask','chest'],hearth:['loom','chest','cask'],harvest:['rice','herbs','rice'],herbs:['herbs','garden','herbs'],fishing:['nets','cask','nets'],craft:['loom','desk','chest'],study:['scrolls','desk','garden'],tea:['tap','dining','herbs'],loom:['loom','herbs','chest'],training:['swords','standard','swords']};
 for(const sign of [-1,1]){
  const X=t=>sign<0?t:w-t;
  for(let j=0;j<3;j++){
   const k=sets[theme][(j+(sign>0?1:0))%3];
   if(['nets','loom','swords','scrolls','desk','standard','tap'].includes(k)&&p.fixtures.some(f=>f.type===k))continue;
   const wide=['swords','desk','tap','scrolls','dining','loom','nets'].includes(k);
   const a=wide?3.1:k==='cask'?1:1.75,b=k==='dining'?2.4:wide?1.32:a;
   for(const z of [2,h*.46,h-3,3.7,h*.62,h-2.1])if(fit(k,X(1.24+a/2+(p.seed%3)*.17),z,a,b))break
  }
 }
 return p
}

export function dress(T,group,p,{part,box,plain,trim,lamp,grand,back,H,W,D,s,dark,red,gold,ink,ivory,cloth,wall}){
 const stage=p.id.endsWith("theatre_sala"),dojo=p.id.includes("dojo"),k=p.theme,nox=p.nox,shrine=grand&&!nox,pi=Math.PI;
 const accent=({balance:0x29508b,grove:0x427353,tide:0x107574,eclipse:0x4e1f4a,archive:0xa34624,dawn:0xd06829,meeting:0x984663,memory:0x283952,fishing:0x276773,herbs:0x42673c,harvest:0xac6c23,study:0x335264,tea:0x964530,loom:0x705179,craft:0x865131,war:0x8c1f31,arms:0x442734,ale:0x854324,smith:0x38313a,cargo:0x47535d})[k]||cloth;
 const st=(c,...a)=>part('cube','stone',c,...a),orb=(c,...a)=>part('ball','silk',c,...a),glow=(c,...a)=>part('ball','light',c,...a),cyl=(c,x,y,z,r,h,m='wood')=>part('pillar',m,c,x,y,z,r,h,r);
 const ring=(x,y,z,r,c=gold,floor=false)=>part('ring','gold',c,x,y,z,r,r,.25,0,0,floor?pi/2:0);
 let seed=p.seed+41;const R=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
 function beam(c,x,y,z,a,b,d,r){
  const dx=a-x,dy=b-y,dz=d-z;
  part('pillar','wood',c,(x+a)/2,(y+b)/2,(z+d)/2,r,Math.hypot(dx,dy,dz)+.035,r,0,Math.atan2(dx,dz),Math.atan2(Math.hypot(dx,dz),dy))
 }
 function candle(x,y,z,h=.21){
  cyl(ivory,x,y+h/2,z,.046,h);glow(0xffef99,x,y+h+.062,z,.035,.086,.036)
 }
 function jar(x,y,z,c,r){
  orb(c,x,y+r,z,r,r*1.19,r);cyl(c,x,y+2.01*r,z,r*.57,.49*r,'silk');cyl(gold,x,y+2.26*r,z,r*.65,.044,'gold');cyl(ink,x,y+2.29*r,z,r*.45,.017)
 }
 function leaves(x,y,z,r,pink=false){
  const colors=pink?[0xc46b75,0xf6b0a3,0xffd5bd]:[0x315639,0x597c3d,0x92ad53];
  for(let i=0;i<26;i++){
   const a=i*2.4,b=r*Math.sqrt(R());
   orb(colors[i%3],x+b*Math.cos(a),y+r*(.26*R()-(i%6)*.024),z+b*.63*Math.sin(a),r*(.18+R()*.23),r*.15,r*.23,R()*.53,a)
  }
 }
 function tree(x,y,z,r,pink){
  const line=(u,h,v,a,b,d,t)=>beam(0x58372a,x+u*r,y+h*r,z+v*r,x+a*r,y+b*r,z+d*r,r*t);
  for(let i=0;i<6;i++)line(0,.65,0,.68*Math.sin(i),0,.41*Math.cos(i),.115);
  line(0,0,0,-.22,.99,0,.26);line(-.22,.93,0,.25,1.89,.12,.19);line(.25,1.82,.12,0,2.47,0,.129);
  for(const [a,b,v] of [[-1.6,1.7,.12],[1.68,1.56,-.1],[1.21,2.36,.1],[-.95,2.68,-.08],[.37,3,.04]]){
   const u=b<1.8?-.2:.22,t=b<1.8?1:1.84;
   line(u,t,.06,a*.71,b-.44,v,.105);line(a*.71,b-.44,v,a,b,v,.067);
   line(a*.71,b-.44,v,a*.71,b+.07,v+.18,.042);
   leaves(x+a*r,y+b*r,z+v*r,r*.93,pink);
   if(r>1)for(let i=0;i<7;i++){
    const l=.29+R()*.81;orb(0x638744,x+r*a+R()-.5,y+r*b-l*.42,z+v*r+.19,.044,l*.55,.064,.08)
   }
  }
 }
 function blade(x,y,z,h,angle=0){
  const stem=(c,t,l,w,d)=>plain(c,x-Math.sin(angle)*t*h,y+Math.cos(angle)*t*h,z,w*h,l*h,d*h,angle);
  stem(0xbcccd2,.41,.8,.084,.049);stem(0x455b70,.42,.71,.019,.058);stem(gold,.81,.053,.27,.078);stem(ink,.91,.19,.059,.067);stem(gold,1,.047,.079,.075)
 }
 function brazier(x,y,z,r){
  cyl(0x352930,x,y+r*.59,z,r*.48,r*1.16,'stone');
  for(const t of [.09,.96,1.31])cyl(gold,x,y+r*t,z,r*(t>1?.99:.67),.076,'gold');
  cyl(ink,x,y+1.24*r,z,r,.21,'stone');
  for(let j=0;j<11;j++)glow(j%2?0xff601f:0xffe269,x+.6*r*Math.sin(j*2.4),y+1.59*r,z+.6*r*Math.cos(j*2.4),.15*r,r*(.35+.64*R()),.19*r,.44*R())
 }
 function panels(){
  const z=back+.28;
  wall(true);
  for(const a of [-1,1]){
   for(let j=0;j<3;j++){
    const x=a*(W*.5-.98-j*.21);box(dark,x,H-.27-j*.22,z+.18,.39,.18,1.04-j*.18)
   }
   for(let j=0;j<4;j++){
    const x=a*(W*.31+j*.53),l=H*(.4+.12*Math.sin(j*2.2+p.seed));
    plain(j%2?accent:dark,x,H-l*.5-.25,z,.49,l,.07);trim(x,H-l-.24,z+.02,.49,.05,.09);
    plain(gold,x,H-l*.74,z+.052,.16,.16,.018,.785)
   }
  }
  if(k!=='grove'){
   plain(k==='eclipse'?0x191426:accent,0,H*.5,z,W*.54,H,.09);
   for(let i=-9;i<=9;i++)box(dark,W*.029*i,H*.5,z+.053,.039,H,.046)
  }
  const front=z+.15;
  if(k==='balance'){
   for(let i=0;i<100;i++){
    const v=(i-49.5)*.024,l=Math.sqrt(1.44-v*v);
    for(const a of [-1,1])plain(a>0?ivory:ink,a*l*.5,2.58+v,front+.03,l,.025,.026)
   }
   for(let i=0;i<48;i++){
    const a=pi*i/24,t=i%3?.19:.39;
    trim(1.61*Math.sin(a),2.58+1.61*Math.cos(a),front,.034,t,.042,-a)
   }
   ring(0,2.58,front,1.39);ring(0,2.58,front,1.25);
   for(const a of [-1,1]){
    orb(a>0?ink:ivory,0,2.58+a*.59,front+.07,.594,.6,.076);
    orb(a>0?ivory:ink,0,2.58+a*.59,front+.15,.18,.18,.05);
    blade(a*2.7,.39,front+.1,3.45,a*.25)
   }
  }else if(k==='grove'){
   tree(0,0,back+.98,1.48,false);
   for(const a of [-1,1])tree(4.4*a,0,back+.86,.98,true)
  }else if(k==='eclipse'){
   glow(0xff3519,0,2.78,front,1.37,1.37,.072);
   orb(0x120e1f,.32,2.96,front+.13,1.28,1.28,.074);
   for(const a of [-1,1])for(let i=0;i<6;i++)st(0x292335,a*(1.84+i*.29),1.52,front+.03,.21,2+i*.57,.25,-a*.27)
  }else if(k==='tide'){
   orb(0x63dacf,0,2.72,front,1.32,1.32,.08);
   for(let i=-3;i<=3;i++)orb(i%2?0xe1eee1:0x9fe5cd,i*.81,1.62+Math.sin(i*.87)*.41,front+.19,1.26,.137,.084);
   for(const a of [-1,1]){
    box(red,a*1.66,1.94,front+.2,.22,3.88,.27);trim(a*1.66,3.04,front+.2,.3,.11,.34)
   }
   for(let i=-6;i<=6;i++)box(ink,i*.41,3.99+i*i*.013,front+.2,.47,.23,.55,.062*i);
   box(red,0,3.49,front+.2,4.65,.18,.27)
  }else if(k==='archive'){
   for(let i=-3;i<=3;i++){
    const h=2.14+.38*Math.cos(i);
    plain(ivory,i*.86,2.71,front,.72,h,.04);
    for(const a of [-1,1])box(dark,i*.86,2.71+a*h/2,front,.87,.076,.1);
    for(let j=0;j<9;j++)plain(ink,i*.86+R()*.19-.09,1.99+j*.182,front+.03,.09+R()*.15,.051,.03,R()*2)
   }
  }else{
   for(let j=0;j<24;j++){
    const t=j*pi/12;plain(j%2?ivory:gold,Math.sin(t)*1.12,2.63+Math.cos(t)*1.12,front,.16,j%2?.54:1.23,.1,-t)
   }
   ring(0,2.63,front,.77);orb(k==='memory'?0x68a1bc:0xffb452,0,2.63,front,.63,.63,.11);
   for(const a of [-1,1])tree(a*3.86,0,back+1,.89,k!=='dawn')
  }
  wall(false)
 }
 if(shrine){
  panels();
  const depth=D-1.6;
  if(k==='tide'){
   for(let j=0;j<28;j++)box(j%2?0x85482a:0x9c5e38,0,.026,depth*((j+.5)/28-.5),3.88,.047,depth/28-.018);
   for(const a of [-1,1])for(let i=0;i<6;i++){
    const z=(i-2.5)*1.48;
    box(red,a*2.045,.36,z,.14,.72,.14);trim(a*2.045,.72,z,.166,.093,.166);
    if(i<5)for(const h of [.31,.59])box(red,a*2.045,h,z+.74,.083,.086,1.48)
   }
  }else if(['grove','balance','eclipse'].includes(k)){
   for(let i=0;i<11;i++)for(let j=-1;j<=1;j++){
    const z=((i+.5)/11-.5)*depth;
    st(k==='eclipse'?0x413450:k==='balance'?0x627788:0x878267,j*1.11,.018,z,1.09,.036,depth/11-.023)
   }
   for(const a of [-1,1])trim(a*1.65,.042,0,.034,.012,depth);
   for(const r of [1.32,1.16,.43])ring(0,.06,.37,r,gold,true);
   for(let j=0;j<12;j++){const t=j*pi/6;trim(.8*Math.sin(t),.063,.37+.8*Math.cos(t),.112,.014,.45,0,t)}
  }else{
   plain(accent,0,.024,0,3.54,.038,depth);
   for(const a of [-1,1])for(const x of [1.55,1.69])trim(x*a,.051,0,.034,.014,depth)
  }
  for(const a of [-1,1])for(let j=0;j<3;j++){
   const x=a*(W*.5-1.02),z=(j-1)*D*.267,side=a<0?'west':'east';
   part('cube','wood',dark,x,H-.5,z,1,.145,.16,0,0,0,side);
   part('cube','gold',gold,x-a*.39,H-1.08,z,.036,1.08,.036,0,0,0,side);
   part('ball','light',ivory,x-a*.39,H-1.74,z,.19,.32,.19,0,0,0,side);
   part('cube','silk',accent,x,H*.44,z+.55,.038,H*.75,.93,0,0,0,side)
  }
  for(const a of [-1,1]){
   const glowLight=new T.PointLight(k==='tide'?0x63ffe9:k==='eclipse'?0xff3926:0xffae55,6.2,5);
   glowLight.position.set(a*2.15,1.62,back+2.42);group.add(glowLight)
  }
 }else{
  wall(true);
  for(const a of [-1,1]){
   const x=a*W*.27;
   box(dark,x,H-.12,back+.23,W*.41,.24,.31);
   for(let i=-1;i<=1;i++){
    const u=x+i*.46,l=.39+.23*Math.cos(i+p.seed);
    box(dark,u,H-.21-l*.5,back+.51,.021,l,.02);
    if(k==='fishing'||k==='harvest'||k==='herbs'){
     for(let j=0;j<6;j++)orb(k==='harvest'?0xd79942:k==='herbs'?0x608644:0x739da9,u+.055*Math.sin(j),H-.28-l-.06*j,back+.51,.067,.16,.062,j*.52)
    }else lamp(u,H-.29-l,back+.52,.118)
   }
  }
  if(!grand){
   const z=back+.21;
   plain(accent,0,H*.68,z,1.45,H*.57,.056);
   for(const a of [-1,1])trim(a*.64,H*.68,z+.04,.033,H*.54,.032);
   if(nox){
    for(const a of [-1,1])trim(a*.22,H*.68,z+.06,.095,1.06,.046,-a*.4);
    trim(0,H*.66,z+.06,.076,1.33,.038)
   }else{
    ring(0,H*.68,z+.052,.49);
    for(let i=0;i<6;i++)orb(ivory,Math.sin(i*1.047)*.21,H*.68+Math.cos(i*1.047)*.21,z+.083,.088,.181,.036,-i*1.047)
   }
  }
  wall(false);
  if(nox){
   if(['smith','cargo','arms'].includes(k)){
    const n=Math.ceil((D-2*s)/.64),m=Math.ceil((W-2*s)/1.14);
    for(let i=0;i<n;i++)for(let j=0;j<m;j++){
     const w=(W-2*s)/m,d=(D-2*s)/n;
     st([0x554b49,0x645752,0x5e5553,0x61534b][Math.floor(R()*4)],(j+.5-m/2)*w,.001,(i+.5-n/2)*d,w-.017,.009,d-.012)
    }
   }
   for(const a of [-1,1]){
    const x=a*(W/2-.63),side=a<0?'west':'east';
    for(let j=0;j<3;j++){
     const z=(j-1)*D*.268;
     const slab=(m,c,h,l,b,d,v=0,t=0)=>part('cube',m,c,x-a*.055,h,z+v,l,b,d,0,0,t,side);
     if(k==='war'||k==='arms'){
      slab('silk',j%2?ink:accent,H*.61,.07,H*.68,1.26);
      for(const b of [-1,1])slab('gold',gold,H*.55,.11,1.15,.068,b*.23,-b*.398);
      for(const h of [.26,.94])slab('gold',gold,H*h,.13,.064,1.34)
     }else if(k==='smith'){
      for(const b of [-1,1])slab('gold',ink,1.43,.132,2.77,.16,b*.47);
      for(const y of [.5,2.54])slab('gold',0x6a5245,y,.16,.09,1.14);
      for(let i=0;i<5;i++)slab('silk',i%2?0xa38565:0xc2b3a5,1.52,.11,1.61,.045,(i-2)*.16)
     }else if(k==='ale'||k==='cargo'){
      for(let i=0;i<3;i++){
       const y=1.28+i*.54;
       slab('wood',dark,y,.41,.095,1.9);
       for(let j=0;j<5;j++){
        const v=(j-2)*.35,col=[0x658362,0xa36134,0xbc8b4e,0x614738][Math.floor(R()*4)];
        part('pillar','silk',col,x-a*.15,y+.18,z+v,.11,.264,.11,0,0,0,side);
        part('pillar','gold',gold,x-a*.15,y+.36,z+v,.049,.12,.049,0,0,0,side)
       }
      }
     }
    }
   }
  }
  if(!grand&&!stage&&!dojo&&!['smith','cargo','arms'].includes(k)){
   const width=Math.min(W*.37,3.9),length=D*.44;
   plain(accent,0,.014,.45,width,.018,length);
   for(const a of [-1,1]){
    for(const j of [.08,.17])trim(a*(width*.5-j),.027,.45,.024,.009,length-.11);
    for(let i=-6;i<=6;i++)plain(ivory,i*width/14,.023,.45+a*(length*.5+.056),.078,.017,.127)
   }
   for(const r of [.49,.61])ring(0,.035,.45,r,gold,true)
  }
  if(stage){
   wall(true);
   for(const a of [-1,1])for(let i=0;i<14;i++){
    const x=a*(W*.23+i*.41);
    cyl(i%2?0x852031:0xb53636,x,1.95,back+.52,.28,3.87,'silk')
   }
   tree(0,.18,back+1.12,1.14,true);wall(false)
  }
  if(dojo)for(const a of [-1,1])for(const r of [.72,1.46,1.58])ring(a*2.62,.061,0,r,0x743923,true)
 }
 function detail(type,x,z,w,d){
  const B=(c,u,y,v,l,h,b,r=0)=>box(c,x+u,y,z+v,l,h,b,r);
  const legs=h=>{for(const a of [-1,1])for(const b of [-1,1])B(dark,a*w*.4,h*.5,b*d*.37,.092,h,.092);B(red,0,h,0,w,.127,d)};
  if(type==='altar'&&shrine){
   for(let i=0;i<3;i++)st(i===1?ink:0x837668,x,.09+i*.18,z,w-i*.142,.18,d-.083*i);
   B(accent,0,.66,0,w-.35,.25,d-.18);trim(x,.81,z,w-.19,.063,d);
   for(const a of [-1,1]){
    for(let i=0;i<3;i++)candle(x+a*(.85+.122*i),.86,z+.14*Math.sin(i),.25+.13*i);
    jar(x+a*.54,.84,z,accent,.16)
   }
   cyl(gold,x,.93,z,.32,.19,'gold');
   if(k==='grove')leaves(x,1.24,z,.46,true);
   else if(k==='balance')for(const a of [-1,1])blade(x,.99,z,1.21,.56*a);
   else if(k==='eclipse')brazier(x,1,z,.41);
   else orb(k==='tide'?0x5fffe3:ivory,x,1.29,z,.28,.28,.28);
  }else if(type==='lotus'||type==='sand'||type==='garden'||type==='groveStone'){
   const water=type==='lotus',sand=type==='sand';
   st(ink,x,.095,z,w,.19,d);
   plain(water?0x317d81:sand?0xd4b985:0x475c37,x,.194,z,w-.14,.027,d-.14);
   for(const a of [-1,1]){
    st(0x706456,x+a*(w-.16)/2,.183,z,.16,.17,d);
    st(0x706456,x,.183,z+a*(d-.16)/2,w,.17,.16)
   }
   if(sand){
    for(let i=-14;i<=14;i++)plain(0xb99665,x,.213,z+i*d/32,w-.41,.009,.018);
    for(const a of [-1,1]){
     const u=x+a*.51,v=z+a*1.13;
     for(let i=0;i<4;i++)ring(u,.23,v,.52+i*.097,0x947b57,true);
     for(let j=0;j<3;j++)orb(j?0x47535d:0x273945,u+j*.21,.28,v,.31,.74-j*.19,.28,j*.23)
    }
   }else{
    for(let i=0;i<Math.floor(w*d*2.7);i++){
     const a=x+(w-.8)*(R()-.5),b=z+(d-.8)*(R()-.5);
     if(water){
      orb(0x87cebf,a,.218,b,.17,.008,.025);
      if(i%3===0){
       orb(0x487345,a,.234,b,.23,.023,.2);
       if(i%9===0)for(let j=0;j<7;j++)orb(i%2?0xff94aa:0xffd5cb,a+.088*Math.sin(j),.29,b+.088*Math.cos(j),.063,.086,.092,.46,j)
      }
     }else orb(i%2?0x6d8b42:0x889253,a,.27,b,.34,.09+R()*.12,.25)
    }
    if(!water)tree(x,.25,z,type==='groveStone'?.54:Math.min(.92,w*.26),k!=='grove'||x>0)
   }
  }else if(type==='gate'||type==='shrineLamp'||type==='standard'){
   st(ink,x,.15,z,.55,.3,.55);cyl(red,x,.77,z,.123,1.22);
   if(type==='standard'){plain(accent,x,1.88,z,.94,1.53,.042);trim(x,2.64,z,1.18,.05,.077);ring(x,1.97,z+.039,.32)}
   else {lamp(x,1.56,z,.24);for(let i=0;i<3;i++)st(ink,x,1.94+i*.09,z,.77-i*.22,.12,.77-i*.22);orb(gold,x,2.24,z,.084,.11,.084)}
  }else if(type==='spire'){
   st(0x322535,x,.18,z,w,.36,d);
   for(let i=-1;i<=1;i++){
    const t=2.1+Math.abs(x)*.13-.84*Math.abs(i);
    st(i?0x443446:0x1e1b2c,x+i*.32,t*.5,z,.24,t,.4,-i*.17);
    trim(x+i*.32,t*.51,z+.22,.031,t*.61,.023,-i*.17)
   }
  }else if(type==='brazier')brazier(x,0,z,.47);
  else if(type==='swords'){
   B(ink,0,.15,0,w,.28,d);
   for(const a of [-1,1])B(red,a*w*.43,.71,0,.11,1.42,.12);
   B(dark,0,1.18,0,w,.1,.11);
   for(let i=-2;i<=2;i++)blade(x+i*w*.161,.29,z+.09,1.58-.18*Math.abs(i))
  }else if(type==='scrolls'||type==='votive'){
   for(let j=0;j<4;j++)B(red,0,.13+j*.55,0,w,.082,d);
   for(const a of [-1,1])B(dark,a*w*.48,.94,0,.1,1.82,d);
   for(let i=-3;i<=3;i++)for(let j=0;j<3;j++){
    const u=x+i*w*.124,h=.179+j*.55;
    if(type==='votive'){plain(ink,u,h+.2,z,.24,.39,.09);trim(u,h+.23,z+.06,.036,.19,.02);candle(u,h,z+.23,.128)}
    else for(let l=0;l<2;l++)part('pillar','silk',l?0xdaba86:ivory,u,h+.107+l*.21,z,.105,d,.11,0,0,pi/2)
   }
  }else if(type==='nets'||type==='loom'){
   for(const a of [-1,1])B(red,a*w*.45,.88,0,.105,1.74,.16);
   for(const h of [.36,1.68])B(dark,0,h,0,w,.099,.12);
   for(let j=0;j<15;j++){
    const u=w*(j-7)*.055;
    B(j%4?accent:ivory,u,1,0,type==='nets'?.018:w*.053,1.33,.03);
    if(type==='nets')B(0xbc9a62,0,.41+j*.086,.02,w*.86,.019,.02)
   }
  }else if(type==='rice'||type==='coal'||type==='herbs'){
   B(dark,0,.22,0,w,.42,d);
   for(let i=0;i<17;i++){
    const u=x+(w-.26)*(R()-.5),v=z+(d-.26)*(R()-.5);
    if(type==='rice'){
     cyl(0xc39642,u,.74,v,.107,.63+R()*.39);cyl(red,u,.76,v,.113,.074)
    }else if(type==='coal')orb(ink,u,.49,v,.15,.19,.19)
    else leaves(u,.56,v,.26,i%5===0)
   }
  }else if(type==='desk'||type==='dining'||type==='tap'){
   legs(.75);
   for(let i=-1;i<=1;i++){
    const u=x+i*w*.31;
    if(type==='desk'){plain(ivory,u,.823,z,w*.23,.017,.44,0,i*.16);cyl(ink,u,.869,z-.13,.058,.081)}
    else jar(u,.832,z, i?accent:ivory,i?.117:.177)
   }
  }else if(type==='crate'&&nox){
   const count=k==='cargo'&&z<0?2:1;
   for(let i=0;i<count;i++){
    const u=i*.045,y=.495+i*.997;
    B(i?0x66412a:0x855536,u,y,0,w*.94,.98,d*.94);
    for(const a of [-1,1]){
     B(ink,u+a*w*.38,y,0,.088,1,d*.955);
     B(dark,u,y+a*.43,d*.48,w*.91,.091,.064)
    }
    B(dark,u,y,d*.49,w*.92,.096,.06,.64);B(ivory,u,y,d*.525,.28,.18,.018);
    for(let j=0;j<4;j++)B(dark,u-.085+j*.054,y,d*.537,.019,.1,.015)
   }
  }else if(type==='chest'||(!nox&&['cask','crate'].includes(type))){
   B(red,0,.29,0,w,.57,d);B(dark,0,.56,0,w,.07,d);trim(x,.46,z+d/2,.132,.18,.04)
  }else{
   if(/mesa|escritorio|banco-artesano|banco-herborista/.test(type)){
    const h=type==='mesa-te'?.47:.82;
    if(k==='war'||k==='study'||k==='archive'){
     plain(0xe4c591,x,h,z,w*.66,.019,d*.79);
     for(let i=0;i<8;i++)cyl(i%2?accent:ink,x+w*.52*(R()-.5),h+.06,z+d*.52*(R()-.5),.05,.118)
    }else if(k==='smith')for(let j=0;j<4;j++)st(0x626671,x-.17,h+.083,z+(j-1.5)*.24,.65,.14,.18);
    else {jar(x,h,z,accent,.116);for(const a of [-1,1])cyl(ivory,x+a*w*.23,h+.041,z+.12,.083,.081)}
   }
   if(/cocina|chimenea/.test(type)){
    B(ink,0,1.68,-d*.37,w*.58,1.98,.17);B(dark,0,1.63,0,w,.13,d);
    for(let i=-1;i<=1;i++)jar(x+i*w*.26,.72,z,accent,.11);
   }
   if(type==='oven'&&k==='smith'){
    for(let i=-1;i<=1;i++)for(let j=-1;j<=1;j++)orb(j===0?0xff8024:0x53342b,x+i*.32,.275,z+.62*d+.13*j,.18,.1,.14);
    for(const a of [-1,1])B(ink,a*w*.43,1.28,.6*d,.11,2.48,.14)
   }
   if(type==='oven')for(let j=0;j<8;j++)st(j%2?0x74645b:0x846d59,x+(j-3.5)*w/8,1.57,z+d*.55,w*.119,.29,.21);
   if(/cama|futon/.test(type))for(let i=0;i<3;i++)plain(i?accent:gold,x+w*(.23+.044*i),type==='futon'?.318:.473,z,w*.036,.015,d*.91);
   return false
  }
  return true
 }
 return detail
}
