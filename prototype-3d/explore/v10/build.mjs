import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {execFileSync} from 'node:child_process';
const here=path.dirname(fileURLToPath(import.meta.url));
const v8=execFileSync('git',['show','91dceb331e143c9e6444f605337bbba4d63fbbe1:public/bandle-v8/index.html'],{cwd:here,encoding:'utf8',maxBuffer:40*1024*1024});
const start=v8.indexOf('const bundled = ')+'const bundled = '.length;
const end=v8.indexOf(';\nconst scenes=',start);
if(end<0)throw Error('Missing V8 bundle delimiter');
const bundle=JSON.parse(v8.slice(start,end));
for(const name of ['main-game','rice-detail-v6','rice-textures','rice-view'])bundle.scenes.main.modules[name]=fs.readFileSync(path.join(here,'../v9',name+'.mjs'),'utf8');
const childStyle=`#panel{background:linear-gradient(145deg,#172e3b,#0d1a26);border:1px solid #b2945f;border-radius:4px;color:#f0e5cc;box-shadow:0 12px 50px #000a}#panel h2{color:#f4dfae;font:24px Georgia}#panel button{background:#142b36;border-color:#967e54;color:#f0e5cc}#panel button:hover{background:#294958}#panel::backdrop{background:#07141a90}#interact{background:#102630eb;border-color:#d8b979;color:#f0e5cc}`;
for(const [scene,entry] of Object.entries(bundle.scenes)){
  let code=entry.modules[entry.entry];
  const old=code;
  const frame=/function frame\(now\)\s*\{/;
  if(!frame.test(code))throw Error('Missing loop '+scene);
  const saveFn=scene==='bandle'?'persist':'save';
  const saveKey=scene==='bandle'?'saveKey':'storageKey';
  code=code.replace(frame,m=>m+`
    if(expedition?.menuOpen){keys.clear();jumpQueued=false;last=now;lastPad=Array.from(navigator.getGamepads?.()??[]).find(Boolean)?.buttons.map(b=>b.pressed)??[];requestAnimationFrame(frame);return;}
  `);
  if(scene!=='bandle')code=code.replace('if(edge(9))openAtlas();','if(edge(9)){if(expedition?.openMenu)expedition.openMenu();else openAtlas();}');
  else code=code.replace('if(edge(0)) jumpQueued=true;','if(edge(9))expedition?.openMenu?.();if(edge(0)) jumpQueued=true;');
  if(code===old)throw Error('Missing pause injection '+scene);
  code+=`\nwindow.runaterraMenuHooks={clear:()=>{keys.clear();jumpQueued=false;},save:()=>{try{localStorage.setItem('ecos-3d-storage-probe','1');localStorage.removeItem('ecos-3d-storage-probe');${saveFn}();return localStorage.getItem(${saveKey})!==null;}catch{return false}}};\n`;
  entry.modules[entry.entry]=code;
  entry.html=entry.html.replace('</style>',childStyle+'</style>');
}
const payload=JSON.stringify(bundle).replace(/<\/script/gi,'<\\/script');
let html=v8.slice(0,start)+payload+v8.slice(end);
html=html.replace("travel('b:city',false);","travel('jo:4',false);").replace('<title>Ecos de Runaterra · Bandle y Jonia','<title>Ecos de Runaterra · V10 · Menús').replace("tag.src='./modelos/","tag.src='https://jaimetalaverabermejo.github.io/ecos-de-runaterra/bandle-v8/modelos/");
const css=fs.readFileSync(path.join(here,'menu.css'),'utf8');
const js=fs.readFileSync(path.join(here,'menu.js'),'utf8');
html=html.replace('</style>',()=>css+'</style>');
const bodyEnd=html.lastIndexOf('</body>');
html=html.slice(0,bodyEnd)+'<script>'+js.replace(/<\/script/gi,'<\\/script')+'</script>'+html.slice(bodyEnd);
const out=path.resolve(process.argv[2]||'Ecos_de_Runaterra_V10_Menus.html');
fs.writeFileSync(out,html);console.log(out+' '+Buffer.byteLength(html)+' bytes');
