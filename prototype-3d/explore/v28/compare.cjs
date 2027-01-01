const fs=require('fs'),vm=require('vm'),assert=require('assert')
const pack=JSON.parse(fs.readFileSync('Ecos_de_Runaterra_V28.html','utf8').split('const bundled = ')[1].split(';\nconst scenes=')[0])
const motion=pack.scenes.main.modules['main-hero-motion']
const mods={...pack.vendor,game:motion}
for(const [id,file] of [['old','Viajero_V27.html'],['sett','Viajero_Sett.html']]){
 mods[id]=JSON.parse(fs.readFileSync(file,'utf8').split('Object.entries(')[1].split('))imports[n]')[0]).motion
}
const cache={}
function get(k){return cache[k]??=new vm.SourceTextModule(mods[k],{identifier:k})}
Object.assign(globalThis,{self:globalThis,createImageBitmap:async()=>({width:512,height:512})})
;(async()=>{
 for(const id of ['game','old','sett','gltfloader']){
  let mod=get(id);if(mod.status==='unlinked')await mod.link(get);await mod.evaluate()
 }
 const T=get('three').namespace,loader=new (get('gltfloader').namespace.GLTFLoader)()
 async function actor(k){
  const raw=(await loader.parseAsync(Uint8Array.from(Buffer.from(pack.hero,'base64')).buffer,'')).scene
  const root=new T.Group();root.add(raw)
  const advance=get(k).namespace.viajeroMarcha(raw,root)
  return speed=>{advance(1/48,speed,speed>5,0,null);root.updateMatrixWorld(true)
    const p=[];root.traverse(o=>{if(o.isMesh)p.push(...o.matrixWorld.elements)});return p}
 }
 const game=await actor('game'),sett=await actor('sett'),old=await actor('old')
 for(const speed of [0,4.7,8.6,4.7,0]){
  let max=0
  for(let i=0;i<130;i++){
   const a=game(speed),b=sett(speed),c=old(speed),ref=speed?b:c
   if(i>=80)for(let j=0;j<a.length;j++)max=Math.max(max,Math.abs(a[j]-ref[j]))
  }
  console.log(speed,max);assert(max<.00001)
 }
})().catch(e=>{console.error(e.message.slice(0,200));process.exitCode=1})
