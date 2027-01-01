export function buildBastionFloor(p,group,T,open,locks){
 const kit=palaceKit(T),id=p.id,v=id[0]==='V',underground=id==='R'||id==='S2',court=id==='P0'||id==='P1';
 const dark=v?0x372231:0x26232e,stone=v?0xb39785:underground?0x494457:0x625e68,gold=v?0xf0bf68:0xc49252,
 red=v?0x8e1638:0x79192e,oak=v?0x572a2b:0x553832,cream=0xffe1ae,steel=0xa9a8b4,black=0x100f19;
 const bins=new Map(),layers={},pi=Math.PI,focus={value:new T.Vector3()};
 let layer='fixed',seed=111;
 const rnd=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
 function part(k,m,c,x,y,z,w,h,d,r=0,a=0,b=0){
  const key=layer+k+m;
  if(!bins.has(key))bins.set(key,{layer,k,m,list:[]});
  const [u,t]=landPoint(p,x,z);
  const mx=new T.Matrix4().makeRotationFromEuler(new T.Euler(b,a,r,'YXZ')).scale(new T.Vector3(w*scale,h,d*scale)).setPosition(u,y,t);
  bins.get(key).list.push([mx,new T.Color(c)])
 }
 const B=(c,...a)=>part('cube','stone',c,...a),wood=(c,...a)=>part('cube','wood',c,...a),
 cloth=(c,...a)=>part('cube','silk',c,...a),trim=(...a)=>part('cube','gold',gold,...a),
 ball=(c,...a)=>part('ball','silk',c,...a),fire=(...a)=>part('ball','light',cream,...a),
 rod=(c,x,y,z,r,h,m='stone')=>part('pillar',m,c,x,y,z,r,h,r),
 ring=(x,y,z,r,flat=false,c=gold)=>part('ring','gold',c,x,y,z,r,r*scale,.45,0,0,flat?pi/2:0);
 function rose(x,y,z,r,flat=false){
  ring(x,y,z,r,flat);
  for(let j=0;j<10;j++){
   const a=j*pi/5,t=.49*r;
   if(flat)ball(j%2?gold:red,x+t*Math.sin(a),y+.015,z+t*Math.cos(a),r*.19,.021,r*.4,0,a);
   else ball(j%2?gold:red,x+t*Math.sin(a),y+scale*t*Math.cos(a),z+.04,r*.18,r*.26,.059,-a)
  }
  if(flat)rod(gold,x,y+.019,z,r*.23,.042);else ball(gold,x,y,z+.064,r*.23,r*.15,.058)
 }
 function light(x,y,z,r=.22){
  fire(x,y,z,r,r*1.1,r);
  for(const a of [-1,1])rod(gold,x,y+a*r,z,r*.89,.06,'gold');
  for(const a of [-1,1])B(dark,x+r*.72*a,y,z+.07,.04,r*2,.056)
 }
 function candles(x,y,z,n=3){
  for(let i=0;i<n;i++){
   const t=x+(i-(n-1)*.5)*.24,h=.14+.26*rnd();
   rod(cream,t,y+h/2,z,.058,h,'silk');fire(t,y+h+.053,z,.047,.093,.047)
  }
 }
 function rug(x,z,w,d){
  cloth(dark,x,.012,z,w+.14,.02,d+.1);
  cloth(red,x,.029,z,w,.017,d);
  for(const a of [-1,1])for(const j of [.12,.24]){
   trim(x+a*(w*.5-j),.043,z,.04,.008,d-.1);trim(x,.043,z+a*(d*.5-j),w-.2,.008,.04)
  }
  for(let j=-1;j<=1;j++){
   if(v)rose(x,.052,z+j*d*.29,Math.min(w*.26,1.08),true);
   else for(const a of [-1,1])trim(x+a*.35,.05,z+j*d*.29,.11,.018,1.45,0,-a*.52)
  }
 }
 function shelf(x,z,w,d,h=2.35){
  wood(dark,x,h/2,z-d*.38,w,h,.14);
  for(const a of [-1,1])wood(oak,x+a*(w/2-.07),h/2,z,.14,h,d);
  const cols=Math.floor(w/.23);
  for(let j=0;j<5;j++){
   wood(oak,x,j*h/4+.055,z,w+.066,.102,d);
   trim(x,j*h/4+.055,z+d/2,w,.026,.046);
   if(j===4)break;
   for(let i=1;i<cols;i++){
    const u=x+(i/cols-.5)*w,H=(.53+.25*rnd())*h/4;
    wood([red,0x243b3d,0xa05d38,0x534560,0xb79862][Math.floor(rnd()*5)],u,j*h/4+.11+H/2,z,.193,H,d*.73);
    trim(u,j*h/4+.16,z+d*.37,.16,.019,.019)
   }
  }
 }
 function column(x,z,h){
  rod(stone,x,h*.5,z,.44,h);
  for(const t of [.18,h-.18])B(dark,x,t,z,1.16,.33,1.16);
  for(const t of [.35,.51,h-.38,h-.57])rod(gold,x,t,z,.56,.082,'gold');
  if(h>2.5)light(x,h-.92,z+.48,.19)
 }
 function flag(x,z,h){
  cloth(red,x,h*.51,z,1.42,h*.87,.048);
  for(const a of [-1,1]){
   trim(x+a*.623,h*.51,z+.036,.032,h*.86,.043);
   trim(x+a*.28,h*.57,z+.062,.088,h*.39,.062,-a*.39)
  }
  trim(x,h*.48,z+.062,.076,h*.51,.056)
 }
 function portal(x,z,r=1.38,h=1.72){
  for(const a of [-1,1]){B(stone,x+a*r,h*.5,z,.38,h,.47);trim(x+a*r,h,z,.56,.1,.59)}
  for(let i=0;i<13;i++){
   const a=pi*(i+.5)/13;
   B(i===6?gold:stone,x+r*Math.cos(a),h+r*scale*Math.sin(a),z,r*.263,.31,.51,a-pi/2)
  }
 }
 function panel(x,z){
  wood(oak,x,1.5,z,2.38,3,.18);
  cloth(0x291e33,x,1.6,z+.13,1.99,2.52,.092);
  for(const s of [-1,1]){
   trim(x+1.013*s,1.6,z+.21,.053,2.59,.055);
   trim(x,1.6+1.28*s,z+.21,2.1,.059,.055)
  }
  ring(x,1.86,z+.2,.77);
  ball(red,x,1.04,z+.24,.77,.49,.042);
  ball(0xc89372,x,1.91,z+.24,.371,.4,.063);
  ball(cream,x-.065,2.14,z+.29,.45,.26,.055,.34);
  for(const s of [-1,1])trim(x+s*.23,1.29,z+.32,.114,.64,.053,-s*.43)
 }
 const stairs=p.links.filter(l=>l.stair);
 const free=(x,z)=>p.cells[z]?.[x]==='.';
 for(let z=0;z<p.height;z++)for(let x=0;x<p.width;x++){
  const kind=p.cells[z][x],u=x+.5,t=z+.5;
  if(kind==='W'){
   const north=free(x,z+1),south=free(x,z-1),side=free(x-1,z)||free(x+1,z);
   const h=north&&!south?(v?4.21:court?3.77:2.86):south?.69:side?1.64:1.04;
   B(stone,u,h/2,t,1,h,1);
   B(dark,u,h-.04,t,1,.12,1.055);
   if(north){
    B(dark,u,.33,t+.514,1,.66,.08);
    trim(u,.67,t+.56,1,.05,.058);
    if(v){
     wood(oak,u,h-.41,t+.55,1,.26,.1);
     if(x%4===0)wood(oak,u,2.02,t+.55,.18,4.04,.16)
    }else{
     for(let j=1;j<5;j++)B(dark,u,h*j/5,t+.505,1,.022,.018);
     if(x%4===0){B(dark,u,h/2,t+.59,.28,h,.22);light(u,h*.62,t+.81)}
    }
   }
   continue
  }
  if(kind!=='.')continue;
  const c=v?((x+z)%2?0xcbb49f:0x614549):underground?[0x48424e,0x504b56,0x574e55][Math.floor(3*rnd())]:court?[0x6a6270,0x766e7a,0x6e6674][Math.floor(3*rnd())]:0x766753;
  const cuts=stairs.map(stairRect).filter(([a,b,w,d])=>a<x+1&&a+w>x&&b<z+1&&b+d>z);
  const tile=(a,b,w,d)=>{if(w>.012&&d>.012)B(c,a+w/2,-.073,b+d/2,w-.008,.146,d-.008)};
  if(!cuts.length)tile(x,z,1,1);
  else{
   const [a,b,w,d]=cuts[0],i=Math.max(a,x),j=Math.max(b,z),l=Math.min(a+w,x+1),q=Math.min(b+d,z+1);
   tile(x,z,1,j-z);tile(x,q,1,z+1-q);tile(x,j,i-x,q-j);tile(l,j,x+1-l,q-j)
  }
 }
 for(const [x,z,w,d] of p.walls){
  const h=w>d?1.14:1.93;
  B(stone,x+w/2,h*.5,z+d/2,w,h,d);B(dark,x+w/2,h,z+d/2,w+.04,.105,d+.04);
  trim(x+w/2,h-.15,z+d/2,w+.05,.045,d+.05)
 }
 for(const l of stairs){
  const [x,z,w,d]=stairRect(l);
  for(let j=0;j<10;j++){
   const h=l.stair*.88*(1-(j+.5)/10),t=z+(j+.5)*d/10;
   B(v?0xe4cbb6:0x998e88,x+w/2,h-.074,t,w,.148,d/10);
   trim(x+w/2,h,t+.123,w,.022,.04)
  }
  for(const a of [-1,1]){const u=x+w/2+a*w/2;rod(dark,u,.38,z+d,.124,.76);light(u,.83,z+d,.122)}
 }
 if(court){
  rug(35,10.45,4.2,8.5);
  if(id==='P0'){rug(35,33,1.76,13);rug(35,24,5.4,5.5)}
  for(const side of [-1,1]){
   const line=side>0?[[39,24.5],[46.3,30.7]]:[[31,24.5],[23.7,30.7]];
   const [[a,b],[u,t]]=line;
   for(let i=0;i<12;i++){
    const x=a+(u-a)*i/12,z=b+(t-b)*i/12;
    B(dark,x,.021,z,1.65,.042,.77,0,side*.87);
    for(const dir of [-1,1])trim(x+dir*.43,.047,z-side*dir*.51,.066,.015,.77,0,side*.87)
   }
  }
  for(const a of [-1,1]){
   flag(35+a*3.1,3.54,3.48);
   for(const z of [21.4,26.9]){const x=35+a*4.45;rod(dark,x,.44,z,.32,.88);light(x,1.08,z)}
  }
  if(id==='P0'){
   layer='hatchClosed';
   wood(0x693526,35,.078,24,2.32,.08,2.42);
   for(const a of [-1,1]){trim(35+a*1.1,.125,24,.065,.044,2.4);trim(35,.125,24+a*.86,2.24,.044,.116)}
   ring(35,.18,24.3,.28,true);
   layer='hatchOpen';B(black,35,.086,24,2.28,.074,2.4);
   wood(oak,35,.83,22.86,2.27,1.55,.14);
   for(let i=0;i<6;i++)wood(0x87674b,35,.131,23.05+.31*i,1.34,.04,.11);
   for(const a of [-1,1])trim(35+a*.72,.146,24,.1,.063,2.38);
   layer='fixed'
  }
 }
 if(id==='S1'){
  layer='service';B(stone,53,1.18,9.5,2,2.36,1);rose(53,1.42,10.03,.44);layer='fixed';
  rose(36.5,.034,6.5,.62,true)
 }
 if(id==='S2'){
  for(let i=0;i<6;i++)wood(oak,14,.12+i*.32,61.38,1.21,.084,.144);
  for(const a of [-1,1])rod(gold,14+.63*a,1.1,61.38,.074,2.2);
  ring(14,.039,62.5,.67,true);
  // Copper inlay follows the actual lower passage. Keep the final alcove unmarked.
  const path=[[16,61.55],[32.5,61.55],[32.5,45],[64.5,45],[64.5,33.5],[105.5,33.5],[105.5,25.43],[116.5,25.43],[116.5,46],[110,46]];
  for(let i=1;i<path.length;i++){
   const [u,t]=path[i-1],[x,z]=path[i],n=Math.ceil(Math.hypot(u-x,t-z)/3);
   for(let j=0;j<n;j++){
    const a=u+(x-u)*j/n,b=t+(z-t)*j/n;
    if(j===0)rose(a,.04,b,.52,true);
    else for(const s of [-1,1])trim(a+s*.13,.012,b,.068,.015,.42,0,-s*.59)
   }
  }
  for(const [x,z] of [[16,60.9],[29,60.9],[38,43.9],[51,43.9],[61,43.9],[69,31.9],[76,31.9],[95,31.9],[102,31.9],[111,44.9]]){
   for(const a of [-1,1])for(let i=0;i<5;i++){
    const u=x+a*(.57+i*.36);
    B(stone,u,2.14+i*.063,z,.31,.89,.26,.23*a);
    trim(u,2.42+i*.063,z+.15,.051,.37,.056,.23*a)
   }
   flag(x,z,2.35)
  }
  for(const x of [49,54,59])for(const a of [-1,1])column(x+a*1.4,7,2.55);
 }
 if(v){
  rug(17,17.4,5.46,10.14);
  for(const x of [3,7.8,12.6,21.4,26.2,31])if(!(id==='V0'&&x<10))panel(x,1.17);
  for(const a of [-1,1]){
   for(let i=0;i<5;i++){
    const x=17+a*(3.28+.28*i);
    rod(i%2?0x73152a:0x971533,x,2.08,1.64,.24,4.14,'silk');rod(gold,x,1.27,1.64,.25,.081,'gold')
   }
   cloth(red,17+a*2.35,3.83,1.92,4.87,.52,.33,a*.084)
  }
  for(const x of [5.5,28.5])rug(x,10.8,4.47,4.22);
  if(id==='V0')rose(17,.06,21.17,.83,true)
 }
 if(id==='R'){
  for(const side of [-1,1])for(let j=1;j<35;j++){
   const x=6.5+side*(j>13&&j<22?5:4);
   B(stone,x,1.64,j+.5,1,3.3,1);
   if(j%3===0)trim(x,1.89,j+.5,1.01,.07,1);
  }
  for(const z of [5,11,17,23,29])for(let i=0;i<13;i++){
   const a=(i+.5)*pi/13;
   B(stone,6.5+2.9*Math.cos(a),2.7+1.94*Math.sin(a),z,.75,.32,.75,a-pi/2)
  }
  for(const z of [1.32,34.67]){B(black,6.5,1.11,z,2.45,2.22,.21);portal(6.5,z);rose(6.5,1.25,z+.19,.57)}
  for(const z of [7,17,27])rose(6.5,.044,z,1,true)
 }
 for(const {rect:[a,b,w,d],type} of p.fixtures){
  const x=a+w/2,z=b+d/2,k=type.toLowerCase();
  if(k==='librería móvil'||k==='galería sellada'){
   layer='roseClosed';
   if(v){shelf(x,z,w,d,2.77);wood(0xaf1530,x,1.36,z+.61,.19,.53,.112);trim(x,1.43,z+.68,.18,.047,.05)}
   else {B(stone,x,1.21,z,w,2.42,d);rose(x,1.27,z+.54,.61)}
   layer='roseOpen';B(black,x,1.15,z,w,2.3,d);portal(x,b+d+.04,w*.44,1.6);layer='fixed';
  }else if(k==='columna'||k==='contrafuerte')column(x,z,v?4.1:court?3.77:2.72);
  else if(k==='estrado'){
   for(let j=0;j<3;j++)B(j===1?dark:stone,x,.1+j*.177,z,w-.55*j,.193,d-.18*j);
   B(dark,x,1.2,z,2.35,1.43,1.27);cloth(red,x,1.43,z+.43,1.68,1.54,.59);
   for(let i=-3;i<=3;i++){
    const h=3.65-Math.abs(i)*.47;
    B(dark,x+i*.39,h/2+.24,z-.55,.37,h,.29);trim(x+i*.39,h-.07,z-.39,.076,.57,.047)
   }
   for(const a of [-1,1]){
    trim(x+a*.35,2.22,z+.79,.12,1.2,.073,-a*.43);
    rod(dark,x+a*2.52,.88,z,.29,1.22);light(x+a*2.52,1.78,z,.31)
   }
  }else if(/estant|archivo|armario|aparador/.test(k)){
   if(w>=d)shelf(x,z,w,d);
   else {wood(oak,x,1.07,z,w,2.14,d);for(let i=0;i<5;i++)trim(x,.14+i*.48,z,w+.035,.042,d+.04)}
  }else if(/sarcófago|nicho/.test(k)){
   B(dark,x,.38,z,w,.76,d);B(stone,x,.82,z,w+.13,.18,d+.08);
   B(0x807580,x,.97,z,w*.85,.14,d*.91);rose(x,1.08,z,w*.28,true);
   for(const a of [-1,1])trim(x+a*w*.43,.46,z,.085,.67,d+.025)
  }else if(k==='frente-celda'||k.includes('reja')){
   for(let i=0;i<=7;i++)rod(dark,a+w*i/7,1.21,z,.068,2.42);
   for(const h of [.21,1.36,2.39])B(black,x,h,z,w+.11,.095,.15)
  }else if(/cama|catre|dosel/.test(k)){
   wood(oak,x,.21,z,w,.42,d);cloth(cream,x,.493,z,w,.19,d);
   cloth(red,x,.599,z+d*.12,w+.042,.095,d*.76);
   ball(cream,x,.67,z-d*.35,w*.36,.159,d*.13);
   if(k==='dosel'){
    for(const i of [-1,1])for(const j of [-1,1]){
     rod(oak,x+i*w*.48,1.47,z+j*d*.47,.103,2.94);
     rod(gold,x+i*w*.48,2.96,z+j*d*.47,.138,.151,'gold')
    }
    cloth(red,x,2.81,z,w+.32,.37,d+.34);trim(x,2.67,z,w+.36,.055,d+.37);
    for(const a of [-1,1])for(let i=0;i<5;i++)rod(i%2?red:0x58162b,x+a*(w*.48-i*.21),1.49,z+d*.46,.18,2.49,'silk')
   }
  }else if(/asiento|banco|diván|butaca/.test(k)){
   wood(oak,x,.22,z,w,.44,d);
   cloth(red,x,.48,z,w+.05,.163,d+.04);
   if(k==='diván'||k==='butaca'){
    const side=d>w;
    cloth(red,side?x+Math.sign(x-17)*w*.41:x,.84,side?z:z-d*.41,side?.26:w,.82,side?d:.26);
    for(const a of [-1,1])trim(x+a*w*.43,.59,z,.084,.093,d)
   }
  }else if(k==='chimenea'||k==='fogón'||k.includes('brasero')){
   if(k==='chimenea'){
    B(dark,x,1.19,z,w,2.38,d);B(black,x,.74,z+d*.5,w*.71,1.35,.04);
    B(stone,x,1.69,z,w+.5,.25,d+.42);trim(x,1.55,z,w+.31,.064,d+.3);
    rose(x,2.73,z,.89);for(const a of [-1,1])candles(x+a*w*.36,1.84,z)
   }else rod(dark,x,.34,z,w*.42,.68);
   for(let j=0;j<10;j++)fire(x+(j-4.5)*w*.059,k==='chimenea'?.42:.74,z+(k==='chimenea'?d*.52:0),w*.089,.18+.38*rnd(),.18)
  }else if(k==='fuente'||k==='bañera'){
   for(let i=0;i<3;i++)part('pillar','stone',i===1?gold:cream,x,.12+i*.22,z,w*(.43+.03*i),.26,d*(.43+.03*i));
   part('pillar','silk',k==='fuente'?red:0x71a1a1,x,.68,z,w*.43,.024,d*.43);
   if(k==='fuente'){rod(gold,x,1.15,z,.17,1);rod(cream,x,1.61,z,.88,.14);ball(red,x,1.86,z,.29,.26,.29)}
  }else if(k==='piano'){
   wood(black,x,.56,z,w,1.12,d);wood(dark,x,1.43,z-.53,w,.73,d*.57);
   for(let i=0;i<26;i++){
    wood(cream,a+.19+i*.144,1.14,z+1,.136,.07,.86);
    if(i%7!==2&&i%7!==6)wood(black,a+.26+i*.144,1.21,z+.82,.067,.07,.51)
   }
   candles(x-1,1.81,z-.45)
  }else if(k==='retrato')panel(x,z+.48);
  else if(k==='biombo'){for(let i=0;i<5;i++)wood(i%2?oak:red,a+i*w/5+.24,.86,z,w/5,1.72,.1,0,i%2?.4:-.4)}
  else if(/mesa|escritorio|retorta|torno|tocador|banquete|descarga/.test(k)){
   for(const i of [-1,1])for(const j of [-1,1])wood(oak,x+i*w*.4,.39,z+j*d*.36,.116,.78,.116);
   wood(oak,x,.82,z,w,.12,d);trim(x,.755,z,w,.046,d);
   if(k==='banquete'){
    cloth(red,x,.901,z,.88,.028,d);
    for(const i of [-1,1])for(const j of [-1,0,1]){
     rod(cream,x+i,.91,z+j*2.65,.42,.051,'silk');rod(gold,x+i*.66,1.03,z+j*2.65-.6,.119,.29,'gold')
    }
    for(const j of [-1,0,1])candles(x,.93,z+2.6*j)
   }else if(k==='retorta'){
    for(let i=0;i<7;i++){
     const u=x+w*(rnd()-.5)*.8,t=z+d*(rnd()-.5)*.73;
     ball(i%2?red:0x536488,u,1.07,t,.217,.207,.217);rod(gold,u,1.31,t,.087,.23,'gold')
    }
    ring(x,1.59,z-.43,.89)
   }else{
    cloth(cream,x,.899,z,w*.62,.02,d*.7);candles(x+w*.39,.89,z,1);
    for(let i=0;i<6;i++)rod(i%2?red:black,x+w*(rnd()-.5)*.51,.97,z+d*(rnd()-.5)*.55,.059,.13)
   }
  }else if(k.includes('barril')){
   rod(oak,x,.41,z,w*.44,.82,'wood');for(const h of [.1,.72])rod(dark,x,h,z,w*.46,.07)
  }else{
   wood(oak,x,.39,z,w,.78,d);for(const a of [-1,1])B(dark,x+a*w*.36,.39,z,.073,.82,d+.024)
  }
 }
 for(const [key,{layer,k,m,list}] of bins){
  if(!layers[layer]){layers[layer]=new T.Group();group.add(layers[layer])}
  const mesh=new T.InstancedMesh(kit[k],kit[m],list.length);
  list.forEach(([mx,c],i)=>{mesh.setMatrixAt(i,mx);mesh.setColorAt(i,c)});
  mesh.name=p.name+' / '+key;mesh.receiveShadow=true;mesh.castShadow=m!=='light';layers[layer].add(mesh)
 }
 group.userData.locks=flags=>{
  for(const key of ['hatch','rose'])for(const state of ['Open','Closed']){
   const l=layers[key+state];if(l)l.visible=!!flags[key]===(state==='Open')
  }
 };
 group.userData.locks(locks);
 group.userData.service=()=>{if(layers.service)layers.service.visible=false};
 if(open)group.userData.service();
 const lantern=new T.PointLight(underground?0xff9358:0xffb965,underground?10:4,6);group.add(lantern);
 group.userData.cutaway=(camera,point)=>{
  if(!point)return;
  lantern.position.copy(point);lantern.position.y+=1.13;
  kit.focus.value.copy(point)
 }
}
