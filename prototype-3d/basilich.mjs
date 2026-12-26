import {createBasilichLook} from './runaterra-graphics/basilich-look.mjs';
// NO03 · original surface grid and collision rectangles from NO03_Basilich.tmj.
const DATA={"rows":["______________________________________________________________________=~~~~~~~~~~~~~~~~~","TT_TT_TT_TTTT__TT_TTTT__TTTTTTTTTTTTTTTTTTTTTTTTTTTTTT__TTTTTTTTTT__TT=~~~~~~~~~~~~~~~~~","__TTTTTTTT__TTTT_TTTTTTTTTTTTTTTT_TT__TT__TTTT__TTTTTT_TTTTTT_TT_TTTT_=~~~~~~~~~~~~~~~~~","TTTT_TT__TT___TTTTTT_TT_TTTT_TTTTTTTTTT__TT__TT_TTTTTT__TTTT_TT_TT__TT=~~~~~~~~~~~~~~~~~","__TTTTTTTTTT__TT_TTTT_TTTTTTTT_TT_TT_TT_TT_TT_TTTT_TT_TTTT_TTTTTT__TT_=~~~~~~~~~~~~~~~~~","_TTTT__TTTTTT__TT____TTTT__TT________TTTT______TTTT____TT__TTTTTT_____=~~~~~~~~~~~~~~~~~","__TTTT__________________TT____TT____TTTTTT______TT__TT____TT__________=~~~~~~~~~~~~~~~~~","_TT____TTTTTT__TT________TT______TTTT__TT__TTTTTTTTTT__TT__TT_________=~~~~~~~~~~~~~~~~~","_TT_TTTT__TTTT__TT____TTTTTTTTTTTT__TTTT____TT______TTTT________TT____=~~~~~~~~~~~~~~~~~","TTTT_TT____TTTTTT______TT____TT__TT__TT__________________TTTT_________=~~~~~~~~~~~~~~~~~","__TTTT__TTTTTT________________________________________________________====~~~~~~~~~~~~~~","___TTTT__TT______________________________________________________________=~~~~~~~~~~~~~~","_TT_TT__TTTTTT___________________________________________________________=~~~~~~~~~~~~~~","TTTT_____TTTTTTTT________________________________________________________=~~~~~~~~~~~~~~","__TTTTTTTT__TTTTTT_______________________________________________________=~~~~~~~~~~~~~~","TT_____TT__TT__TT________________________________________________________=~~~~~~~~~~~~~~","_TT___TT__TT_____________________________________________________________=~~~~~~~~~~~~~~","TT_TT____TT__TT________............................................______=~~~~~~~~~~~~~~","__TT________TT__TT_____............................................______=~~~~~~~~~~~~~~","TT_TTTT_______________............^^^^^^^^^^^^^^^^^^^^^^^..........______=~~~~~~~~~~~~~~","______TTTTTT____TT___...........^^^=====================^^^.....__.._____=====~~~~~~~~~~","TT_TT__TT__TT________...........^==_____________________==^......__..________=~~~~~~~~~~","__TTTT____TTTT__TT___.........^^^=_______________________=^^^....__..._______=~~~~~~~~~~","_TTTT________TTTT____.........^==_________________________==^._____...____^^_=~~~~~~~~~~","__TT__TTTTTTTT___TT__.........^=___________________________=^___...__.____^^_=~~~~~~~~~~","_TTTTTTTTTT__TTTT____.._...___^=___________________________=^...___..________=~~~~~~~~~~","__TTTT____TTTTTTTT___.._.++__.^=___________________________=^___...__._______=~~~~~~~~~~","TTTT_TT____TTTTTT____..o.++.o_^=___________________________=^.......o________=~~~~~~~~~~","__TT__TTTT______TT___.._.++...^=___________________________=^..........._____=~~~~~~~~~~","TTTT___TT_______T___.....++...^.=====_________________=====.^____++...______==~~~~~~~~~~","__TT____________TT__.....++...^^^^...===___________===...^^^^..o.++.....____=~~~~~~~~~~~","__TT________________.....++...^^^^^^^...===========...^^^^^^^_...++...._____=~~~~~~~~~~~","_TT_________________.....++...^^^^^^^^^^.....==....^^^^^^^^^^_.._++...______=~~~~~~~~~~~","TTTT____ooo__ooo____.....++......^^^^^^^^^^^^==^^^^^^^^^^^......_++...______=~~~~~~~~~~~","_TT_____ooo++ooo____...o.++.__....._^^^^^^^^^==^^^^^^^^..........++.o.______=~~~~~~~~~~~","TT______ooo++ooo____.....++..__....__..^^^^^^==^^^^^_............++...______=~~~~~~~~~~~","_TT_____ooo++ooo____.....++___.....__........==..................++...______=~~~~~~~~~~~","___________==_______...._++_.......__....____++______........._..++...______=~~~~~~~~~~~","===================++++++++._.......__.......++..................++...______=~~~~~~~~~~~","===================++++++++_........_........++........._______..++...______=~~~~~~~~~~~","____________________...__++o.....oo....oo....++....o....__....._o++...______====~~~~~~~~","___________________....._++++++++++++++++++++++++++++++++++++++++++..._________=~~~~~~~~","_TT_________^______......++++++++++++++++++++++++++++++++++++++++++_.._________=~~~~~~~~","TTTT_______________....o.++......._..........++....._..__..___.._++.o_____^^^^_=~~~~~~~~","___________________......++......__..........++...__._.._...__...++____.__^^^^_=~~~~~~~~","TTTT_______________......++....._...........++++__.............._++.._____^^^^_=~~~~~~~~","_TT___TT___________......++ooooo.._...ooooo++++++oooo..........._++.___._______=~~~~~~~~","_TT__TT__TT__TT_____.....++++++++++++++++++++++++++++++++++++++++++..__________=~~~~~~~~","_TT___TT____TT______.....++++++++++++++++++++++++++++++++++++++++++..____^^=====~~~~~~~~","_TT______TT__TT_____.....++.......__..._._.++++++.............___++..____^^=^^^^~~~~~~~~","____TTTT__TTTTTT_____....++o....____..._..._++++.___........____o++..._____=~~~~~~~~~~~~","TT_TT________TT______..o.++++..___.....__.__.++__....___...___.++++.o______=~~~~~~~~~~~~","_TT_TTTTTT____TT_____....++++ooo_._....oo_.__++....o...._..oooo++++....____=~~~~~~~~~~~~","_TT__________________......++++++++++++++++++++++++++++++++++++++__..._____=~~~~~~~~~~~~","_TT_TTTT__TT__TT______.....++++++++++++++++++++++++++++++++++++++..__..____=~~~~~~~~~~~~","_TTTTTT____TT__________...._.................++..........._________________=~~~~~~~~~~~~","_TT_TT__TTTT__TT_______....._................++......................______=~~~~~~~~~~~~","TT_TT__TT____TT_________................__+__++____________________________=~~~~~~~~~~~~","_TT___TT_________________.__.................++......................____===~~~~~~~~~~~~","TTTT_________TT______________________________++__________________________=^^~~~~~~~~~~~~","_TT_____TTTTTT_______________________________++________________________^^=~~~~~~~~~~~~~~","_TTTT________________________________________==________________________^^=~~~~~~~~~~~~~~","_TT_TT__TTTTTT_______________________________==__________________________=~~~~~~~~~~~~~~","_TTTT__TTTT__TT______________________________=========================___=~~~~~~~~~~~~~~","__TT_________________________________________=========================___=~~~~~~~~~~~~~~","_TT__TT______________________________________==______________________^___=~~~~~~~~~~~~~~","=======_______TT_______TT_=============______==____===================___=~~~~~~~~~~~~~~","^^^^^^=====================^^^^^^^^^^~=______==____=~~~~~~^^^^^^^^^^^=====~~~~~~~~~~~~~~","~~~~~~^^^^^^^^^^^^^^^^^^^^^~~~~~~~~~~~=______==____=~~~~~~~~~~~~~~~~~^^^^^~~~~~~~~~~~~~~","~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~=______==____=~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~","~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~=______==____=~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~","~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~=______==____=~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~","~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~=______==____=~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~","~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~=______==____=~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~","~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~=TTTT__==__TT=~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~","~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~=_TTTT_==__TT=~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~","~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~=__TT__==__TT=~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~","~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~=_TT___==_TT_=~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~"],"fences":["0000000000000000000000000000000000000000000000000000000000000000000000000000000000000000","0000000000000000000000000000000000000000000000000000000000000000000000000000000000000000","0000000000000000000000000000000000000000000000000000000000000000000000000000000000000000","0000000000000000000000000000000000000000000000000000000000000000000000000000000000000000","0000000000000000000000000000000000000000000000000000000000000000000000000000000000000000","0000000000000000000000000000000000000000000000000000000000000000000000000000000000000000","0000000000000000000000000000000000000000000000000000000000000000000000000000000000000000","0000000000000000000000000000000000000000000000000000000000000000000000000000000000000000","0000000000000000000000000000000000000000000000000000000000000000000000000000000000000000","0000000000000000000000000000000000000000000000000000000000000000000000000000000000000000","0000000000000000000000000000000000000000000000000000000000000000000000000000000000000000","0000000000000000000000000000000000000000000000000000000000000000000000000000000000000000","0000000000000000000000000000000000000000000000000000000000000000000000000000000000000000","0000000000000000000000000000000000000000000000000000000000000000000000000000000000000000","0000000000000000000000000000000000000000000000000000000000000000000000000000000000000000","0000000000000000000000000000000000000000000000000000000000000000000000000000000000000000","0000000000000000000000000000000000000000000000000000000000000000000000000000000000000000","0000000000000000000000000000000000000000000000000000000000000000000000000000000000000000","0000000000000000000000000000000000000000000000000000000000000000000000000000000000000000","0000000000000000000000000000000000000000000000000000000000000000000000000000000000000000","0000000000000000000000000000000000000000000000000000000000000000000000000000000000000000","0000000000000000000000000000000000000000000000000000000000000000000000000000000000000000","0000000000000000000000000000000000000000000000000000000000000000000000000000000000000000","0000000000000000000000000000000000000000000000000000000000000000000000000000000000000000","0000000000000000000000000000000000000000000000000000000000000000000000000000000000000000","0000000000000000000000000000000000000000000000000000000000000000000000000000000000000000","0000000000000000000000000000000000000000000000000000000000000000000000000000000000000000","0000000000000000000000000000000000000000000000000000000000000000000000000000000000000000","0000000000000000000000010000000000000000000000000000000000000000000010000000000000000000","0000000000000000000000010000000000000000000000000000000000000000000010000000000000000000","0000000000000000000000010000000000000000000000000000000000000000000010000000000000000000","0000000000000000000000010000000000000000000000000000000000000000000010000000000000000000","0000000000000000000000010000000000000000000000000000000000000000000010000000000000000000","0000000000000000000000000000000000000000000000000000000000000000000000000000000000000000","0000000000000000000000000000000000000000000000000000000000000000000000000000000000000000","0000000000000000000000010000000000000000000000000000000000000000000010000000000000000000","0000000000000000000000010000000000000000000000000000000000000000000010000000000000000000","0000000000000000000000000000000000000000000000000000000000000000000010000000000000000000","0000000000000000000000000000000000000000000000000000000000000000000010000000000000000000","0000000000000000000000000000000000000000000000000000000000000000000010000000000000000000","0000000000000000000000000000000000000000000000000000000000000000000010000000000000000000","0000000000000000000000010000000000000000000000000000000000000000000010000000000000000000","0000000000000000000000010000000000000000000000000000000000000000000000000000000000000000","0000000000000000000000000000000000000000000000000000000000000000000000000000000000000000","0000000000000000000000010000000000000000000000000000000000000000000010000000000000000000","0000000000000000000000010000000000000000000000000000000000000000000010000000000000000000","0000000000000000000000010000000000000000000000000000000000000000000010000000000000000000","0000000000000000000000010000000000000000000000000000000000000000000010000000000000000000","0000000000000000000000010000000000000000000000000000000000000000000010000000000000000000","0000000000000000000000010000000000000000000000000000000000000000000010000000000000000000","0000000000000000000000010000000000000000000000000000000000000000000010000000000000000000","0000000000000000000000000000000000000000000000000000000000000000000000000000000000000000","0000000000000000000000000000000000000000000000000000000000000000000000000000000000000000","0000000000000000000000000000000000000000000000000000000000000000000000000000000000000000","0000000000000000000000000000000000000000000000000000000000000000000000000000000000000000","0000000000000000000000000000000000000000000000000000000000000000000000000000000000000000","0000000000000000000000000000000000000000000000000000000000000000000000000000000000000000","0000000000000000000000000000000000000000000000000000000000000000000000000000000000000000","0000000000000000000000000000000000000000000000000000000000000000000000000000000000000000","0000000000000000000000000000000000000000000000000000000000000000000000000000000000000000","0000000000000000000000000000000000000000000000000000000000000000000000000000000000000000","0000000000000000000000000000000000000000000000000000000000000000000000000000000000000000","0000000000000000000000000000000000000000000000000000000000000000000000000000000000000000","0000000000000000000000000000000000000000000000000000000000000000000000000000000000000000","0000000000000000000000000000000000000000000000000000000000000000000000000000000000000000","0000000000000000000000000000000000000000000000000000000000000000000000000000000000000000","0000000000000000000000000000000000000000000000000000000000000000000000000000000000000000","0000000000000000000000000000000000000000000000000000000000000000000000000000000000000000","0000000000000000000000000000000000000000000000000000000000000000000000000000000000000000","0000000000000000000000000000000000000000000000000000000000000000000000000000000000000000","0000000000000000000000000000000000000000000000000000000000000000000000000000000000000000","0000000000000000000000000000000000000000000000000000000000000000000000000000000000000000","0000000000000000000000000000000000000000000000000000000000000000000000000000000000000000","0000000000000000000000000000000000000000000000000000000000000000000000000000000000000000","0000000000000000000000000000000000000000000000000000000000000000000000000000000000000000","0000000000000000000000000000000000000000000000000000000000000000000000000000000000000000","0000000000000000000000000000000000000000000000000000000000000000000000000000000000000000","0000000000000000000000000000000000000000000000000000000000000000000000000000000000000000"],"rects":[["Edificio de Basilich / casa 1",24.6,24.0,2.8,2.0],["Edificio de Basilich / casa 2",35.6,39.0,2.8,2.0],["Edificio de Basilich / casa 3",59.6,39.0,2.8,2.0],["Edificio de Basilich / casa_alta 1",64.6,27.0,2.8,2.0],["Edificio de Basilich / casa_alta 2",29.6,39.0,2.8,2.0],["Edificio de Basilich / casa_doble 1",52.6,39.0,5.8,2.0],["Edificio de Basilich / casa_doble 2",32.6,51.0,5.8,2.0],["Edificio de Basilich / casa_doble 3",52.6,51.0,5.8,2.0],["Edificio de Basilich / tienda 1",32.6,45.0,4.8,2.0],["Edificio de Basilich / taberna 1",53.6,45.0,8.8,2.0],["Casa de gobierno de Basilich",33.6,28.0,9.4,2.0],["brasero_piedra",44.15,40.0,0.7,1.0],["brasero_piedra",47.15,40.0,0.7,1.0],["brasero_piedra",44.15,52.0,0.7,1.0],["brasero_piedra",47.15,52.0,0.7,1.0],["estandarte_mural",43.15,34.0,0.7,1.0],["estandarte_mural",48.15,34.0,0.7,1.0],["banco_liso",68.15,64.0,1.7,1.0],["puesto_mercado",41.15,40.0,2.7,1.0],["puesto_mercado",48.15,40.0,2.7,1.0],["puesto_mercado",41.15,52.0,2.7,1.0],["puesto_mercado",48.15,52.0,2.7,1.0],["estatua_Swain",45.15,47.0,2.7,1.0],["Muralla manual de Basilich",23.0,14.0,46.0,1.0],["Muralla manual de Basilich",23.0,15.0,46.0,1.0],["Muralla manual de Basilich",23.0,16.0,46.0,1.0],["Muralla manual de Basilich",23.0,17.0,46.0,1.0],["Muralla manual de Basilich",19.0,18.0,6.0,1.0],["Muralla manual de Basilich",67.0,18.0,6.0,1.0],["Muralla manual de Basilich",19.0,19.0,6.0,1.0],["Muralla manual de Basilich",67.0,19.0,6.0,1.0],["Muralla manual de Basilich",19.0,20.0,6.0,1.0],["Muralla manual de Basilich",67.0,20.0,6.0,1.0],["Muralla manual de Basilich",19.0,21.0,6.0,1.0],["Muralla manual de Basilich",67.0,21.0,6.0,1.0],["Muralla manual de Basilich",19.0,22.0,2.0,1.0],["Muralla manual de Basilich",71.0,22.0,2.0,1.0],["Muralla manual de Basilich",19.0,23.0,2.0,1.0],["Muralla manual de Basilich",71.0,23.0,2.0,1.0],["Muralla manual de Basilich",19.0,24.0,2.0,1.0],["Muralla manual de Basilich",71.0,24.0,2.0,1.0],["Muralla manual de Basilich",19.0,25.0,2.0,1.0],["Muralla manual de Basilich",71.0,25.0,2.0,1.0],["Muralla manual de Basilich",19.0,26.0,2.0,1.0],["Muralla manual de Basilich",71.0,26.0,2.0,1.0],["Muralla manual de Basilich",19.0,27.0,2.0,1.0],["Muralla manual de Basilich",71.0,27.0,2.0,1.0],["Muralla manual de Basilich",19.0,28.0,2.0,1.0],["Muralla manual de Basilich",71.0,28.0,2.0,1.0],["Muralla manual de Basilich",19.0,29.0,2.0,1.0],["Muralla manual de Basilich",71.0,29.0,2.0,1.0],["Muralla manual de Basilich",19.0,30.0,2.0,1.0],["Muralla manual de Basilich",71.0,30.0,2.0,1.0],["Muralla manual de Basilich",19.0,31.0,2.0,1.0],["Muralla manual de Basilich",71.0,31.0,2.0,1.0],["Muralla manual de Basilich",19.0,32.0,2.0,1.0],["Muralla manual de Basilich",71.0,32.0,2.0,1.0],["Muralla manual de Basilich",19.0,33.0,2.0,1.0],["Muralla manual de Basilich",71.0,33.0,2.0,1.0],["Muralla manual de Basilich",18.0,34.0,3.0,1.0],["Muralla manual de Basilich",71.0,34.0,2.0,1.0],["Muralla manual de Basilich",18.0,35.0,3.0,1.0],["Muralla manual de Basilich",71.0,35.0,2.0,1.0],["Muralla manual de Basilich",18.0,36.0,3.0,1.0],["Muralla manual de Basilich",71.0,36.0,2.0,1.0],["Muralla manual de Basilich",18.0,37.0,3.0,1.0],["Muralla manual de Basilich",71.0,37.0,2.0,1.0],["Muralla manual de Basilich",71.0,38.0,2.0,1.0],["Muralla manual de Basilich",71.0,39.0,2.0,1.0],["Muralla manual de Basilich",18.0,40.0,3.0,1.0],["Muralla manual de Basilich",71.0,40.0,2.0,1.0],["Muralla manual de Basilich",18.0,41.0,3.0,1.0],["Muralla manual de Basilich",71.0,41.0,2.0,1.0],["Muralla manual de Basilich",18.0,42.0,3.0,1.0],["Muralla manual de Basilich",71.0,42.0,2.0,1.0],["Muralla manual de Basilich",19.0,43.0,2.0,1.0],["Muralla manual de Basilich",71.0,43.0,2.0,1.0],["Muralla manual de Basilich",19.0,44.0,2.0,1.0],["Muralla manual de Basilich",71.0,44.0,2.0,1.0],["Muralla manual de Basilich",19.0,45.0,2.0,1.0],["Muralla manual de Basilich",71.0,45.0,2.0,1.0],["Muralla manual de Basilich",19.0,46.0,2.0,1.0],["Muralla manual de Basilich",71.0,46.0,2.0,1.0],["Muralla manual de Basilich",19.0,47.0,2.0,1.0],["Muralla manual de Basilich",71.0,47.0,2.0,1.0],["Muralla manual de Basilich",19.0,48.0,2.0,1.0],["Muralla manual de Basilich",71.0,48.0,2.0,1.0],["Muralla manual de Basilich",19.0,49.0,2.0,1.0],["Muralla manual de Basilich",71.0,49.0,2.0,1.0],["Muralla manual de Basilich",19.0,50.0,2.0,1.0],["Muralla manual de Basilich",71.0,50.0,2.0,1.0],["Muralla manual de Basilich",19.0,51.0,2.0,1.0],["Muralla manual de Basilich",71.0,51.0,2.0,1.0],["Muralla manual de Basilich",19.0,52.0,2.0,1.0],["Muralla manual de Basilich",71.0,52.0,2.0,1.0],["Muralla manual de Basilich",19.0,53.0,2.0,1.0],["Muralla manual de Basilich",71.0,53.0,2.0,1.0],["Muralla manual de Basilich",19.0,54.0,6.0,1.0],["Muralla manual de Basilich",67.0,54.0,6.0,1.0],["Muralla manual de Basilich",19.0,55.0,6.0,1.0],["Muralla manual de Basilich",67.0,55.0,6.0,1.0],["Muralla manual de Basilich",19.0,56.0,6.0,1.0],["Muralla manual de Basilich",40.0,56.0,5.0,1.0],["Muralla manual de Basilich",47.0,56.0,5.0,1.0],["Muralla manual de Basilich",67.0,56.0,6.0,1.0],["Muralla manual de Basilich",19.0,57.0,6.0,1.0],["Muralla manual de Basilich",40.0,57.0,5.0,1.0],["Muralla manual de Basilich",47.0,57.0,5.0,1.0],["Muralla manual de Basilich",67.0,57.0,6.0,1.0],["Muralla manual de Basilich",23.0,58.0,22.0,1.0],["Muralla manual de Basilich",47.0,58.0,22.0,1.0],["Muralla manual de Basilich",23.0,59.0,22.0,1.0],["Muralla manual de Basilich",47.0,59.0,22.0,1.0],["Muralla manual de Basilich",23.0,60.0,22.0,1.0],["Muralla manual de Basilich",47.0,60.0,22.0,1.0],["Muralla manual de Basilich",23.0,61.0,22.0,1.0],["Muralla manual de Basilich",47.0,61.0,22.0,1.0],["Santuario · vaso de la fuente",10.625,32.5,2.75,2.0938],["Casa de gobierno de Basilich · ala este",49.0,28.0,9.4,2.0],["Fachada sobre la escalinata",43.0,26.0,6.0,1.0]]};
const W=88,H=78;
const inside=(x,z)=>x>=0&&z>=0&&x<W&&z<H;
const tile=(x,z)=>DATA.rows[z]?.[x]||'~';
const clamp=(n,lo,hi)=>Math.min(hi,Math.max(lo,n));
const hill=v=>{v=clamp(v,0,1);return v*v*(3-2*v)};
const random=(x,z)=>{let r=Math.sin(x*77.523+z*109.46)*41923.371;return r-Math.floor(r)};
const ground=(x,z)=>.4+(H-z)*.034+2.2*hill((39-z)/10)*hill((x-26)/11)*hill((69-x)/11);
const solidBins=new Map();
for(const [,x,z,w,h] of DATA.rects)for(let b=Math.floor(z);b<Math.ceil(z+h);b++)for(let a=Math.floor(x);a<Math.ceil(x+w);a++){
 const key=b*W+a; if(!solidBins.has(key))solidBins.set(key,[]);
 solidBins.get(key).push([x,z,w,h]);
}
const free=(x,z)=>{
 if(!inside(x,z))return false;
 const a=Math.floor(x),b=Math.floor(z);
 return !'~^To'.includes(tile(a,b))&&DATA.fences[b][a]==='0'&&!(solidBins.get(b*W+a)||[]).some(([sx,sz,w,h])=>x>sx&&x<sx+w&&z>sz&&z<sz+h);
};
const rim=Array.from({length:8},(_,j)=>[.17*Math.cos(j*Math.PI/4),.17*Math.sin(j*Math.PI/4)]);
const valid=(x,z)=>free(x,z)&&rim.every(([a,b])=>free(x+a,z+b));
const top=ground;
const colors={'~':0x3e6f79,'^':0x575258,T:0x5e6548,o:0x685748,'.':0x866349,'_':0x727752,'+':0x434047,'=':0xa18965};
const mapColors={'~':'#446b78','^':'#5f555b',T:'#4c5844',o:'#665745','.':'#8c6b53','_':'#6a7350','+':'#b09a83','=':'#ad9a77'};
const spawn=[46,71], portal=[46,74.55];
export function buildBasilich(T,U,art){
 const scene=new T.Scene();scene.background=new T.Color(0xa6a7aa);scene.fog=new T.FogExp2(0xa6a7aa,.0098);
 const light=new T.DirectionalLight(0xffdfb5,2.1);light.castShadow=true;light.shadow.mapSize.set(2048,2048);
 Object.assign(light.shadow.camera,{left:-25,right:25,top:25,bottom:-25,far:78});light.shadow.normalBias=.035;light.shadow.bias=-.0002;
 scene.add(light,light.target,new T.HemisphereLight(0xbcd2e2,0x73584e,1.34));
 const cubes=[],roofs=[],cyl=[],trees=[],rocks=[],flames=[],statueRows={cubes:[],rocks:[]};
 const box=(x,y,z,w,h,d,c,ry=0)=>cubes.push([x,y,z,w,h,d,c,ry]);
 const roof=(x,y,z,w,h,d,c)=>roofs.push([x,y,z,w,h,d,c,Math.PI/4]);
 const cylinder=(x,y,z,w,h,d,c)=>cyl.push([x,y,z,w,h,d,c,0]);
 const rock=(x,y,z,w,h,d,c,ry=0)=>rocks.push([x,y,z,w,h,d,c,ry]);
 const p=[],co=[];
 function tri(a,b,c,color){p.push(...a,...b,...c);for(let n=0;n<3;n++)co.push(color.r,color.g,color.b)}
 function quad(a,b,c,d,color){tri(a,c,b,color);tri(b,c,d,color)}
 function surface(){
  const geo=new T.BufferGeometry();
  geo.setAttribute('position',new T.Float32BufferAttribute(p,3));
  geo.setAttribute('color',new T.Float32BufferAttribute(co,3));
  geo.computeVertexNormals();
  const mesh=new T.Mesh(geo,new T.MeshStandardMaterial({vertexColors:true,roughness:.92}));
  mesh.receiveShadow=true;scene.add(mesh);
 }
 const sea=new T.Mesh(new T.PlaneGeometry(900,900),new T.MeshStandardMaterial({color:0x4b7985,roughness:.54,metalness:.22}));
 sea.rotation.x=-Math.PI/2;sea.position.set(W*U/2,-1.32,H*U/2);sea.receiveShadow=true;scene.add(sea);
 for(let z=0;z<H;z++)for(let x=0;x<W;x++){
  const t=tile(x,z),g=top(x+.5,z+.5),n=random(x,z), X=(x+.5)*U,Z=(z+.5)*U;
  if(t==='~'){
   if(n>.994 && (x%5===0||z>=69))box(X,-1.307,Z,U*(1+.8*n),.005,.047,0x74939b);
   continue;
  }
  const corner=(a,b)=>[a*U,top(a,b),b*U];
  const a=corner(x,z),b=corner(x+1,z),c=corner(x,z+1),d=corner(x+1,z+1);
  quad(a,b,c,d,new T.Color(colors[t]).multiplyScalar(.92+n*.16));
  const below=v=>[v[0],-1.6,v[2]];
  const cliff=new T.Color(n>.5?0x54505a:0x635b5d);
  if(tile(x,z-1)==='~')quad(b,a,below(b),below(a),cliff);
  if(tile(x,z+1)==='~')quad(c,d,below(c),below(d),cliff);
  if(tile(x-1,z)==='~')quad(a,c,below(a),below(c),cliff);
  if(tile(x+1,z)==='~')quad(d,b,below(d),below(b),cliff);
  if(t==='+'&&n>.35){
   const q=0x5c5356;
   box(X+(n-.6)*.52,g+.017,Z-(n-.4)*.68,U*.59,.025,U*.048,q,n*.23);
   for(const [dx,dz] of [[-1,0],[1,0],[0,-1],[0,1]])if(tile(x+dx,z+dz)!=='+')box(X+dx*U*.43,g+.037,Z+dz*U*.43,dx?.13:U*.94,.072,dz?.13:U*.94,0x756660);
  }
  if(t==='^'){
   const k=.74+n*.9;
   rock(X,g-.22+k*.39,Z,U*.70,k*1.6,U*.7,n>.5?0x514b53:0x61565a,n*2);
  }
  if(t==='T'&&(x+z)%2===0&&n>.29){
   const h=3+2*n;
   cylinder(X,g+h*.40,Z,.37,h*.8,.32,0x50443a);
   for(let j=0;j<3;j++)trees.push([X+(j-1)*.52,g+h*.69+j*.60,Z+.33*j,1.28-j*.20,2.14-j*.23,1.28-j*.19,[0x475845,0x536345,0x687049][j],n*4+j*.65]);
  }
  if(DATA.fences[z][x]==='1'){
   const horiz=DATA.fences[z][x-1]==='1'||DATA.fences[z][x+1]==='1';
   box(X,g+.7,Z,horiz?U:.2,.16,horiz?.2:U,0x656064);
   box(X,g+.34,Z,.22,.79,.22,0x545159);
   if(x%3===0)box(X,g+.84,Z,.34,.19,.34,0x7d777b);
  }
 }
 surface();
 const stone=0x514f57, dark=0x36333d,trim=0x83716b,red=0x8c323a,bronze=0xd0a36d;
 function merlon(x,z,y){box(x,y+.28,z,.58,.61,.66,stone);box(x,y+.63,z,.68,.13,.75,trim)}
 function lamp(X,Y,Z){
  cylinder(X,Y+.85,Z,.13,1.7,.13,dark);box(X,Y+1.79,Z,.41,.42,.41,bronze);
  roof(X,Y+2.05,Z,.38,.30,.38,dark);
 }
 function banner(X,Y,Z,s){
  box(X,Y+.48*s,Z,.85*s,.075*s,.11,bronze);
  box(X,Y,Z,.62*s,.95*s,.045,red);box(X,Y+.12*s,Z+.028,.075*s,.56*s,.025,bronze);
  box(X,Y+.21*s,Z+.028,.31*s,.075*s,.025,bronze);
 }
 // Preserve each authored wall footprint. Raised continuous caps and aligned merlons make
 // the contour legible even when the camera rotates.
 const wallRuns=new Map();
 for(const [type,x,z,w,h] of DATA.rects)if(type.startsWith('Muralla')){
  const key=x+','+w;
  const prev=wallRuns.get(key)||[];
  const last=prev.at(-1);
  if(last&&Math.abs(last[1]+last[3]-z)<1e-4)last[3]+=h;
  else prev.push([x,z,w,h]);
  wallRuns.set(key,prev);
 }
 for(const runs of wallRuns.values())for(const [x,z,w,h] of runs){
  const longX=w>h;
  const X=(x+w/2)*U,Z=(z+h/2)*U,Y=top(x+w/2,z+h/2);
  let ht=h<=2&&w<=7?5.0:4.15;
  box(X,Y+ht*.42,Z,w*U,ht*.92,h*U,stone);
  box(X,Y+ht*.71,Z,w*U+.14,.29,h*U+.14,dark);
  box(X,Y+ht*.87,Z,w*U+.28,.37,h*U+.28,trim);
  const N=Math.ceil((longX?w:h)*1.23);
  for(let i=0;i<N;i++){
   let t=(i+.5)/N;
   if(longX)merlon((x+w*t)*U,(z+h)*U-.30,Y+ht*.98);
   else merlon(X,(z+h*t)*U,Y+ht*.98);
  }
  if(longX&&w>=5)for(let i=2;i<w;i+=5)banner((x+i)*U,Y+ht*.46,(z+h)*U+.04,1.17);
 }
 function building(x,z,w,h,name,isHall=false){
  const X=(x+w/2)*U,Z=(z+h/2)*U,Y=top(x+w/2,z+h/2),height=isHall?5.4:name.includes('alta')?4.6:3.35;
  const wall=isHall?0x665860:name.includes('tienda')?0x80716a:0x71646a;
  box(X,Y+height*.48,Z,w*U,height,h*U,wall);
  box(X,Y+.26,Z,w*U+.12,.52,h*U+.14,stone);
  box(X,Y+height-.18,Z,w*U+.11,.39,h*U+.18,trim);
  if(isHall){
   box(X,Y+height+.18,Z,w*U+.18,.74,h*U+.13,stone);
   for(let q=x+.35;q<x+w;q+=.57)merlon(q*U,(z+h)*U-.29,Y+height+.49);
   if(w>5){banner(X-w*U*.27,Y+height*.61,(z+h)*U+.12,1.6);banner(X+w*U*.27,Y+height*.61,(z+h)*U+.12,1.6)}
  }else{
   roof(X,Y+height+.73,Z,w*U*.74,1.65,h*U*.76,name.includes('taberna')?0x67414a:0x503b46);
   if(w>2.7){box((x+.41)*U,Y+height+.75,Z,.56,1.22,.55,stone);box((x+.41)*U,Y+height+1.39,Z,.70,.16,.68,trim)}
  }
  const front=(z+h)*U;
  const count=w>8?5:w>5?4:w>3?3:2;
  for(let j=0;j<count;j++){
   const k=(j+.5)/count;
   const wx=(x+w*k)*U;
   box(wx,Y+height*.69,front+.012,.58,.85,.055,dark);
   box(wx,Y+height*.69,front+.045,.31,.53,.028,0xc09764);
  }
  box(X,Y+.84,front+.025,.90,1.64,.077,dark);
  box(X,Y+1.67,front+.07,1.13,.14,.12,trim);
 }
 for(const [name,x,z,w,h] of DATA.rects){
  if(name.startsWith('Edificio')||name.startsWith('Casa de gobierno')||name.startsWith('Fachada')){
   building(x,z,w,h,name,!name.startsWith('Edificio'));continue;
  }
  const X=(x+w/2)*U,Z=(z+h/2)*U,Y=top(x+w/2,z+h/2);
  if(name==='puesto_mercado'){
   box(X,Y+.51,Z,w*U*.79,.35,h*U*.79,0x725742);
   for(const x2 of [-1,1])for(const z2 of [-1,1])box(X+x2*w*U*.36,Y+1.27,Z+z2*h*U*.32,.12,2.54,.12,dark);
   for(let k=0;k<8;k++)box(X+(k-3.5)*w*U*.105,Y+2.48,Z,w*U*.105,.12,h*U*.91,k%3===0?0xc0a37c:0x843d4b);
   for(let k=0;k<5;k++)rock(X+(k-2)*.49,Y+.77,Z+.16,.32,.3,.34,[0xd2875c,0x9a6f52,0xd4b383][k%3]);
  }else if(name==='brasero_piedra'){
   cylinder(X,Y+.35,Z,.62,.7,.62,stone);cylinder(X,Y+.74,Z,.95,.18,.95,dark);flames.push([X,Y+.98,Z]);
  }else if(name==='estatua_Swain'){
   const startC=cubes.length,startR=rocks.length;
   box(X,Y+.35,Z,2.3,.7,1.53,stone);box(X,Y+.87,Z,1.89,.37,1.28,trim);
   rock(X,Y+2.05,Z,.85,1.85,.56,0x544d58,0);rock(X,Y+3.12,Z,.5,.5,.46,0x695e69,0);
   box(X,Y+2.06,Z-.31,1.52,1.62,.22,0x4f3542);
   box(X,Y+2.13,Z+.57,.17,2.14,.17,0x787581,-.25);
   statueRows.cubes=cubes.slice(startC);statueRows.rocks=rocks.slice(startR);
  }else if(name==='banco_liso'){
   box(X,Y+.65,Z,w*U*.8,.16,.6,trim);for(let j of [-1,1])box(X+j*w*U*.32,Y+.28,Z,.32,.59,.56,stone);
  }else if(name.startsWith('Santuario')){
   cylinder(X,Y+.28,Z,1.7,.55,1.7,stone);
   cylinder(X,Y+.54,Z,1.37,.06,1.37,0x619c9b);rock(X,Y+1.1,Z,.36,1.0,.38,0xc6bbb1,.3);
  }else if(name==='estandarte_mural'){
   box(X,Y+1.33,Z,.22,2.64,.22,stone);banner(X,Y+1.73,Z+.18,.85);
  }
 }
 for(const [x,z] of [[44.2,68.6],[47.8,68.6],[43.9,62.1],[48.1,62.1],[44.2,56],[47.8,56],[26.8,56.2],[64.1,55.8],[24.8,39.1],[65.1,38.2],[44.2,38],[47.8,38],[15.8,37.5],[21,40.5],[15.8,40.5],[46.9,30.5]]){
  if(!free(x,z))lamp(x*U,top(x,z),z*U);
 }
 // Some masonry bollards and quay markers frame the spawn without blocking its lane.
 for(let z=61;z<76;z+=2.8)for(const x of [44.4,47.6]){
  const X=x*U,Y=top(x,z),Z=z*U;
  cylinder(X,Y+.26,Z,.37,.52,.37,dark);cylinder(X,Y+.56,Z,.49,.11,.49,trim);
 }
 const dummy=new T.Object3D();
 function batch(geo,rows,mat,shadow=true){
  if(!rows.length)return;
  const m=new T.InstancedMesh(geo,mat,rows.length);
  rows.forEach(([x,y,z,w,h,d,c,ry],i)=>{
   dummy.position.set(x,y,z);dummy.scale.set(w,h,d);dummy.rotation.set(0,ry,0);dummy.updateMatrix();
   m.setMatrixAt(i,dummy.matrix);m.setColorAt(i,new T.Color(c));
  });
  m.castShadow=shadow;m.receiveShadow=true;scene.add(m);return m;
 }
 const matte=new T.MeshStandardMaterial({roughness:.94});
 batch(new T.BoxGeometry(1,1,1),cubes,matte);
 batch(new T.ConeGeometry(1,1,4),roofs,matte);
 batch(new T.CylinderGeometry(.76,1,1,8),cyl,matte);
 batch(new T.DodecahedronGeometry(1),trees,matte);
 batch(new T.IcosahedronGeometry(.63),rocks,matte);
 const flickers=flames.map(([x,y,z],i)=>{
  const flame=new T.Mesh(new T.ConeGeometry(.22,.58,6),new T.MeshBasicMaterial({color:i%2?0xffab5b:0xffbd63}));
  flame.position.set(x,y,z);scene.add(flame);return flame;
 });
 const map=document.createElement('canvas');map.width=W;map.height=H;
 const ctx=map.getContext('2d');
 for(let z=0;z<H;z++)for(let x=0;x<W;x++){ctx.fillStyle=mapColors[tile(x,z)];ctx.fillRect(x,z,1,1)}
 ctx.fillStyle='#50434b';for(const [n,x,z,w,h] of DATA.rects)if(n.startsWith('Edificio')||n.startsWith('Muralla')||n.startsWith('Casa de gobierno'))ctx.fillRect(x,z,w,h);
 ctx.fillStyle='#efca8e';ctx.fillRect(45,74,2,2);
 const original=new T.Group();
 for(const o of [...scene.children])if(!o.isLight&&o!==light.target&&o!==sea)original.add(o);
 scene.add(original);
 const enhanced=createBasilichLook(T,U,art,{DATA,W,H,tile,top,free,inside,random});
 scene.add(enhanced.group);
 // Retain the original authored statue geometry, not a replacement character.
 for(const [geo,rows] of [[new T.BoxGeometry(1,1,1),statueRows.cubes],[new T.IcosahedronGeometry(.63),statueRows.rocks]]){
  const statue=batch(geo,rows,new T.MeshStandardMaterial({roughness:.82,map:art.slate}));if(statue)enhanced.group.add(statue);
 }
 const oldWater=sea.material,waterClock={value:0};
 const newWater=new T.MeshStandardMaterial({color:0x527f89,roughness:.34,metalness:.20});
 newWater.onBeforeCompile=shader=>{
  shader.uniforms.uSeaClock=waterClock;
  shader.vertexShader='varying vec3 seaWorld;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nseaWorld=(modelMatrix*vec4(position,1.)).xyz;');
  shader.fragmentShader='uniform float uSeaClock;varying vec3 seaWorld;\n'+shader.fragmentShader.replace('#include <color_fragment>',`
   #include <color_fragment>
   vec2 q=seaWorld.xz;float w=sin(q.x*.62+q.y*1.14+uSeaClock*.75+sin(q.y*.91))+.48*cos(q.x*1.9-q.y*1.36-uSeaClock*.91);
   float micro=sin(q.x*6.3+q.y*4.8+uSeaClock*1.8)*cos(q.y*5.7-q.x*3.1);
   diffuseColor.rgb*=.89+w*.08+.055*micro;
   diffuseColor.rgb+=vec3(.09,.13,.14)*smoothstep(1.25,1.46,w)*(.5+.5*micro);
  `);
 };
 let newLook=true;
 function setLook(f){newLook=f;original.visible=!f;enhanced.group.visible=f;sea.material=f?newWater:oldWater;
  light.intensity=f?3.12:2.1;light.color.set(f?0xffdbac:0xffdfb5);
  light.shadow.mapSize.set(2048,2048);light.shadow.normalBias=f?.018:.035;
  scene.background.set(f?0xb0bec2:0xa6a7aa);scene.fog.color.copy(scene.background);scene.fog.density=f?.0105:.0098;
  const hemi=scene.children.find(o=>o.isHemisphereLight);hemi.intensity=f?1.28:1.34;hemi.color.set(f?0xcad4df:0xbcd2e2);hemi.groundColor.set(f?0x88705d:0x73584e);
  scene.environment=f?enhanced.env.scene.environment:null;scene.environmentIntensity=f?.24:0;
 }
 setLook(true);
 let elapsed=0;
 function tick(dt,x,z,camera){elapsed+=dt;waterClock.value=elapsed;if(newLook)enhanced.tick(dt,x,z,camera);flickers.forEach((f,i)=>{const a=elapsed*8+i*1.3;f.scale.set(1+.12*Math.sin(a),1+.22*Math.sin(a*1.71),1+.1*Math.cos(a));f.rotation.z=Math.sin(a)*.16})}
 function cameraHeight(x,z){
  let y=-Infinity;
  for(const [name,a,b,w,h] of DATA.rects){
   const wall=name.startsWith('Muralla'),hall=name.startsWith('Casa de gobierno')||name.startsWith('Fachada'),house=name.startsWith('Edificio');
   if(!(wall||hall||house))continue;
   const pad=wall?.10:.14;
   if(x<a-pad||x>a+w+pad||z<b-pad||z>b+h+pad)continue;
   const height=wall?(h<=2&&w<=7?5.8:4.95):hall?(w>7?8.7:6.5):name.includes('alta')?6.6:5.0;
   y=Math.max(y,top(a+w/2,b+h/2)+height);
  }
  return y;
 }
 return {scene,light,map,top,valid,jumpSurface,inside,spawn,yaw:0,portal,tick,setLook,cameraHeight,counts:enhanced.counts,name:'Basilich',guide:'Del camino del Puerto a la plaza, el mercado y la mansión.'};
}


export function jumpSurface(x,z){
 if(free(x,z))return top(x,z)
 if(!inside(x,z))return Infinity
 const a=Math.floor(x),b=Math.floor(z)
 if(DATA.fences[b][a]!=='1'||'~^To'.includes(tile(a,b))||(solidBins.get(b*W+a)||[]).some(([u,v,w,d])=>x>u&&x<u+w&&z>v&&z<v+d))return Infinity
 const horiz=DATA.fences[b][a-1]==='1'||DATA.fences[b][a+1]==='1'
 return top(x,z)+(Math.abs((horiz?z:x)%1-.5)<.09?.98:0)
}
