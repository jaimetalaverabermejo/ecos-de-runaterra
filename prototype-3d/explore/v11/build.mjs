import fs from 'node:fs/promises';
import path from 'node:path';
import os from 'node:os';
import {fileURLToPath} from 'node:url';
import {execFileSync} from 'node:child_process';
const here=path.dirname(fileURLToPath(import.meta.url));
const old=path.join(here,'../v10'),temp=await fs.mkdtemp(path.join(os.tmpdir(),'ecos-v11-'));
const base=path.join(temp,'v10.html');
execFileSync(process.execPath,[path.join(old,'build.mjs'),base],{cwd:here,stdio:'inherit'});
let html=await fs.readFile(base,'utf8');
const read=n=>fs.readFile(path.join(here,n),'utf8');
const oldCss=await fs.readFile(path.join(old,'menu.css'),'utf8'), oldJs=await fs.readFile(path.join(old,'menu.js'),'utf8');
if(!html.includes(oldCss)||!html.includes(oldJs))throw Error('Missing V10 menu source');
html=html.replace(oldCss,'').replace(oldJs,'');
const start=html.indexOf('const bundled = ')+'const bundled = '.length,end=html.indexOf(';\nconst scenes=',start);
const bundle=JSON.parse(html.slice(start,end));
const dialogue=await read('dialogue.css');
let patched=0;
for(const [scene,entry] of Object.entries(bundle.scenes)){
 let code=entry.modules[entry.entry];
 if(scene!=='demacia'){
  const prior=code;
  code=code.replace('  t.mesh.visible=false;\n  if(t.started','  // Keep the NPC visible and interactive while its model is loading.\n  if(t.started');
  // The marker is the original fallback in the user's game, not a new character.
  code=code.replace('t.mesh.visible=visible&&(!models[t.name]||!!t.animateNpc);','t.mesh.visible=visible;')
    .replace('if(!visible||expedition&&!t.explore||models[t.name]&&!t.animateNpc)continue;','if(!visible||expedition&&!t.explore)continue;')
    .replace('if(t.mesh&&models[t.name]){t.mesh.visible=!!t.animateNpc;if(!t.animateNpc)continue;}','if(t.mesh&&models[t.name])t.mesh.visible=true;');
  if(code===prior)throw Error('No NPC patch '+scene);
  code+='\nwindow.runaterraMenuHooks.npcs=()=>targets.filter(t=>t.mesh&&models[t.name]).map(t=>({name:t.name,loaded:!!t.animateNpc,visible:t.mesh.visible,x:t.x,z:t.z,room:t.room??null}));\n';
  patched++;
 }
 entry.modules[entry.entry]=code;
 entry.html=entry.html.replace('</style>',()=>dialogue+'</style>');
}
const serialize=x=>JSON.stringify(x).replace(/<\/script/gi,'<\\/script');
html=html.slice(0,start)+serialize(bundle)+html.slice(end);
html=html.replace('<title>Ecos de Runaterra · V10 · Menús','<title>Ecos de Runaterra · V11 · Menús y ecos');
const cfg=JSON.parse(await read('catalog.json')),cache=path.join(here,'cache');await fs.mkdir(cache,{recursive:true});
const raw='https://raw.githubusercontent.com/jaimetalaverabermejo/ecos-de-runaterra/'+cfg.revision+'/';
async function get(rel,cached,model=false){try{return await fs.readFile(cached)}catch{}const resp=await fetch(raw+rel,{signal:AbortSignal.timeout(60000)});if(!resp.ok)throw Error(rel+' '+resp.status);let buffer=Buffer.from(await resp.arrayBuffer());if(model){const m=buffer.toString().match(/^window\.glb_[a-z_]+="([A-Za-z0-9+/=]+)";?\s*$/);if(!m)throw Error('Invalid model '+rel);buffer=Buffer.from(m[1])}else if(buffer[0]!==137||buffer[1]!==80)throw Error('Invalid icon '+rel);await fs.writeFile(cached,buffer);return buffer}
const icons={},models={};const keys=['kennen','veigar','lulu','riven','tristana','corki','ziggs','karma','wukong','shen'];
for(const [id,p] of Object.entries(cfg.iconPaths)){const n=path.basename(p);const bytes=await get(p,path.join(cache,n));icons[id]='data:image/png;base64,'+bytes.toString('base64')}
for(const key of keys){models[key]=(await get('public/bandle-v8/modelos/'+key+'.js',path.join(cache,key+'.b64'),true)).toString()}
const css=await read('menu.css'),loader=await read('loader.js'),menu=await read('menu.js');
html=html.replace('</style>',()=>css+'</style>');
const at=html.lastIndexOf('</body>');
const script='<script>window.runaterraMenuData='+serialize({catalog:cfg.catalog,recipes:cfg.recipes,icons})+';window.runaterraEmbeddedModels='+serialize(models)+';'+loader.replace(/<\/script/gi,'<\\/script')+'\n'+menu.replace(/<\/script/gi,'<\\/script')+'</script>';
html=html.slice(0,at)+script+html.slice(at);
const out=path.resolve(process.argv[2]||'Ecos_de_Runaterra_V11_Menus.html');await fs.writeFile(out,html);await fs.rm(temp,{recursive:true,force:true});console.log(out+' bytes='+Buffer.byteLength(html)+' NPC scenes='+patched+' models='+Object.keys(models).length+' icons='+Object.keys(icons).length);
