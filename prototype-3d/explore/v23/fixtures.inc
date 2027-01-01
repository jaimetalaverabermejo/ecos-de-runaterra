   if(type==='oven'){
    B(ink,0,.92,0,w,1.84,d);
    for(const s of [-1,1])B(0x736059,s*w*.42,.97,d*.48,w*.17,1.88,.27);
    for(const h of [.23,1.64,1.87])B(0x615353,0,h,d*.47,w+.1,.17,.41);
    B(dark,0,2.38,0,w*.61,1.04,d*.71);
    for(let i=0;i<13;i++){
     const l=.21+.39*Math.abs(Math.sin(i*1.72));
     part('ball','light',i%2?0xff8222:0xffbb33,x+(i-6)*w*.042,.43,z+d*.52,w*.04,l,.07,.22*Math.sin(i))
    }
    for(let i=-3;i<=3;i++)B(ink,i*w*.088,.55,d*.61,.037,.5,.04)
   }else if(type==='anvil'){
    B(dark,0,.28,0,.77,.56,.67);B(ink,0,.69,0,.51,.33,.47);B(0x575361,0,.91,0,w,.17,.59);
    B(0xa6a6a4,0,1.01,0,w,.039,.54)
   }else if(type==='arms'){
    for(const i of [-1,1])B(dark,i*w*.45,.92,0,.11,1.84,.22);
    for(const h of [.23,1.27])B(red,0,h,0,w,.17,.18);
    for(let i=-2;i<=2;i++){
     const a=i*w*.176;
     B(0xb3b6c0,a,.87,.15,.13,1.31,.064);B(ink,a,.88,.19,.018,1.29,.018);
     brass(a,1.54,.15,.37,.075,.09);B(dark,a,1.73,.15,.079,.32,.085);brass(a,1.91,.15,.114,.11,.11)
    }
   }else if(type==='crate'){
    B(0x83573c,0,.54,0,w*.94,1.08,d*.94);
    for(const s of [-1,1])B(ink,w*s*.37,.55,0,.094,1.12,d*.97);
    box(dark,x,.54,z+d*.48,w*.91,.12,.064,.68);
   }else if(type==='cask'){
    for(const h of [.13,.45,.77])part('pillar','wood',0x935736,x,h,z,.29,.31,.29);
    for(const h of [.09,.34,.79])part('pillar','silk',ink,x,h,z,.31,.063,.31)
   }else if(type==='column'){
