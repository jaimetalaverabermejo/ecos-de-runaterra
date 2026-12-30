import fs from 'node:fs/promises';
import path from 'node:path';
import os from 'node:os';
import {fileURLToPath} from 'node:url';
import {execFileSync} from 'node:child_process';
const here=path.dirname(fileURLToPath(import.meta.url)),old=path.join(here,'../v11');
const read=n=>fs.readFile(path.join(here,n),'utf8'),readOld=n=>fs.readFile(path.join(old,n),'utf8');
const temp=await fs.mkdtemp(path.join(os.tmpdir(),'ecos-v12-'));const base=path.join(temp,'v11.html');
if(process.argv[3])await fs.copyFile(process.argv[3],base);else execFileSync(process.execPath,[path.join(old,'build.mjs'),base],{cwd:here,stdio:'inherit'});
let html=await fs.readFile(base,'utf8');
const start=html.indexOf('const bundled = ')+'const bundled = '.length,end=html.indexOf(';\nconst scenes=',start);
const bundle=JSON.parse(html.slice(start,end)),dialogue=await read('dialogue.css');
for(const entry of Object.values(bundle.scenes))entry.html=entry.html.replace('</style>',()=>dialogue+'</style>');
const serialize=x=>JSON.stringify(x).replace(/<\/script/gi,'<\\/script'),protect=s=>s.replace(/<\/script/gi,'<\\/script');
html=html.slice(0,start)+serialize(bundle)+html.slice(end);
const css=await read('arena.css');html=html.replace('</style>',()=>css+'</style>');
let loader=await readOld('loader.js'),menu=await readOld('menu.js');
const oldLoader=loader,oldMenu=menu;
loader=loader.replace('const previewScript=async key=>{','window.runaterraModelVendor=vendor;\nconst previewScript=async key=>{')
.replace('if(rest){const mixer=new T.AnimationMixer(model);','let mixer=null;if(rest){mixer=new T.AnimationMixer(model);')
.replace(' draw();addEventListener',' let frame,last=0;const animate=now=>{frame=requestAnimationFrame(animate);if(now-last<42)return;const dt=Math.min(.06,(now-last)/1000);last=now;if(document.hidden||!parent.document.querySelector("#rpg-menu")?.open)return;mixer?.update(dt);renderer.render(scene,cam);document.body.dataset.animating="true"};draw();frame=requestAnimationFrame(animate);addEventListener')
.replace('()=>{renderer.dispose();renderer.forceContextLoss()}','()=>{cancelAnimationFrame(frame);renderer.dispose();renderer.forceContextLoss()}');
menu=menu.replace("['Guardar','◇']","['Combate','⚔'],['Guardar','◇']")
.replace('function closeMenu(){if(exited)return;','function closeMenu(){if(exited)return;window.runaterraArena?.dispose();if(section==="Combate")section="Equipo";')
.replace("button('Cerrar ×',closeMenu)","button(section==='Combate'?'Volver al menú':'Cerrar ×',()=>{if(section==='Combate'){section='Equipo';render()}else closeMenu()})")
.replace('function render(){const nav','function render(){window.runaterraArena?.dispose();dlg.classList.toggle("battle-mode",section==="Combate");const nav')
.replace("else if(section==='Mapa')renderMap();else settings();","else if(section==='Mapa')renderMap();else if(section==='Combate')window.runaterraArena.mount(content);else settings();")
.replace("n==='Mapa'?'Atlas de regiones':'Partida actual'","n==='Mapa'?'Atlas de regiones':n==='Combate'?'Arena de práctica':'Partida actual'");
if(loader===oldLoader||menu===oldMenu||!html.includes(protect(oldLoader))||!html.includes(protect(oldMenu)))throw Error('Missing V11 code');
const arena=await read('arena.js'),data=JSON.parse(await read('combat-data.json'));
html=html.replace(protect(oldLoader),()=>protect(loader)).replace(protect(oldMenu),()=> 'window.runaterraCombatData='+serialize(data)+';\n'+protect(arena)+'\n'+protect(menu));
html=html.replace('<title>Ecos de Runaterra · V11 · Menús y ecos','<title>Ecos de Runaterra · V12 · Arena de combate');
const out=path.resolve(process.argv[2]||'Ecos_de_Runaterra_V12_Combate.html');await fs.writeFile(out,html);await fs.rm(temp,{recursive:true,force:true});console.log(out+' bytes='+Buffer.byteLength(html));

