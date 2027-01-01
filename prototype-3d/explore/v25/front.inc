 if(item.kind==='estate'){
  const x=77.5,z=51.35,y=heightAt(x,23.85);
  const F=(m,c,u,h,t,w,l,d,...r)=>put(cube,m,c,x+u,y+h,z+t,w,l,d,...r);
  const oak=0x38212a,bone=0xb09982,gold=0xd4a265,claret=0x62142c;
  F(stone,bone,0,2.84,0,9,5.84,4.7);
  for(const h of [.25,2.91,5.63]){
   F(stone,oak,0,h,0,9.23,.33,4.86);
   F(iron,gold,0,h+.16,0,9.25,.04,4.89)
  }
  for(const a of [-1,1]){
   for(let j=0;j<9;j++)F(iron,j%2?0x431d33:0x56273b,0,5.86+j*.21,a*(2.43-j*.264),9.48,.174,.379,0,0,a*.67);
   const u=a*3.59;
   put(new T.CylinderGeometry(1.13,1.19,1,10),stone,bone,x+u,y+3.19,z+1.53,1,6.38,1);
   put(new T.ConeGeometry(1.42,1,10),iron,claret,x+u,y+7.86,z+1.53,1,3.35,1);
   for(const h of [.42,3.03,6.22,9.47])put(peg,iron,gold,x+u,y+h,z+1.53,h>9?.122:1.32,.19,h>9?.122:1.32);
   for(const h of [1.73,4.32])for(const b of [1.63,3.58]){
    const t=b>3?2.74:2.4;
    F(wood,oak,a*b,h,t,1.07,1.87,.15);
    for(const i of [-1,0,1])F(light,gold,a*b+i*.27,h,t+.085,.178,1.48,.055);
    F(wood,oak,a*b,h+.28,t+.14,1,.083,.05);
    F(iron,gold,a*b,h-.96,t+.09,1.19,.078,.28)
   }
   F(wood,oak,a*.44,1.29,2.47,.86,2.51,.22);F(iron,gold,a*.12,1.16,2.61,.086,.36,.065);
   F(stone,oak,a*.93,1.42,2.58,.18,2.84,.39)
  }
  F(wood,claret,0,4.41,2.42,1.62,2.54,.17);
  for(let i=0;i<10;i++){
   const t=i*.628;F(iron,i%2?gold:0xbd2649,.41*Math.sin(t),4.5+.41*Math.cos(t),2.56,.16,.58,.06,0,-t)
  }
  return
 }
