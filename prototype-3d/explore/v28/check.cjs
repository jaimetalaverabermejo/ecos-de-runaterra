const fs=require('fs'),vm=require('vm'),assert=require('assert')
const pack=JSON.parse(fs.readFileSync('Ecos_de_Runaterra_V28.html','utf8').split('const bundled = ')[1].split(';\nconst scenes=')[0])
const id=process.argv[2]||'noxus',sc=pack.scenes[id],mods={...pack.vendor,...sc.modules},cache={}
globalThis[sc.heroGlobal]=Uint8Array.from(Buffer.from(pack.hero,'base64')).buffer
const noop=()=>{},ev={},el=()=>new Proxy({style:{},open:false,hidden:false,checked:false,value:'',dataset:{},children:[],classList:{add:noop,remove:noop,toggle:noop,contains:()=>false},addEventListener:(k,f)=>(ev[k]??=[]).push(f),getContext:()=>el(),createLinearGradient:()=>el(),createRadialGradient:()=>el(),createImageData:(x,y)=>({data:new Uint8ClampedArray(x*y*4)}),getImageData:(a,b,x,y)=>({data:new Uint8ClampedArray(x*y*4)}),width:180,height:180},{get:(o,k)=>k in o?o[k]:noop})
const store={},bridge={arrival:id==='noxus'?'noxus-review':id==='main'?'jo:4':null,pieces:pack.pieces,ports:[],hero:globalThis[sc.heroGlobal]}
Object.assign(globalThis,{window:globalThis,self:globalThis,parent:{getChampion:async()=>{throw Error("NPC remoto omitido en prueba local")},runaterraExploration:bridge},devicePixelRatio:1,innerWidth:1000,innerHeight:650,location:{search:'',href:'http://localhost/'},localStorage:{getItem:()=>null,setItem:noop},matchMedia:()=>({matches:false}),addEventListener:(k,f)=>(ev[k]??=[]).push(f),document:{body:el(),getElementById:k=>store[k]??=el(),createElement:el,querySelector:el,querySelectorAll:()=>[]},requestAnimationFrame:cb=>globalThis.frame26=cb,createImageBitmap:async()=>({width:256,height:256}),fakeRenderer:{domElement:el(),shadowMap:{},capabilities:{getMaxAnisotropy:()=>4},setPixelRatio:noop,setSize:noop,render:(s,c)=>{s.updateMatrixWorld();c.updateMatrixWorld()}}})
Object.defineProperty(globalThis,'navigator',{value:{getGamepads:()=>[],userAgent:'test'}})
mods[sc.entry]=mods[sc.entry].replace(/new T.WebGLRenderer\(.*?\);/,'fakeRenderer;')+'\nglobalThis.test={scene,camera,hero,state,orbit26,animate,raw,keys};'
function get(k){if(!mods[k])throw Error(k);return cache[k]??=new vm.SourceTextModule(mods[k],{identifier:k})}
;(async()=>{
 const entry=get(sc.entry);await entry.link(get);await entry.evaluate()
 const T=get('three').namespace,{scene,camera,hero,state,orbit26,animate,raw,keys}=test
 console.log('loaded',id,state.room?.id)
 let t=performance.now()
 const tick=()=>frame26(t+=32)
 tick()
 const d=camera.position.distanceTo(hero.position)
 ev.wheel.forEach(f=>f({deltaY:-650,preventDefault:noop}))
 orbit26.drag(28)
 for(let i=0;i<18;i++)tick()
 const z=camera.position.distanceTo(hero.position);console.log('zoom',d,z);assert(z<d)
 for(let i=0;i<5;i++)ev.wheel.forEach(f=>f({deltaY:250,preventDefault:noop}))
 for(let i=0;i<20;i++)tick()
 const far=camera.position.distanceTo(hero.position)
 assert(far>z)
 ev.dblclick.forEach(f=>f())
 for(let i=0;i<24;i++)tick()
 console.log('out/reset',far,camera.position.distanceTo(hero.position))
 let start=hero.position.clone()
 keys.add('w');for(let i=0;i<7;i++)tick();keys.clear()
 assert(start.distanceTo(hero.position)>.01)
 const step=hero.position.clone()
 keys.add('s');keys.add('shift');for(let i=0;i<5;i++)tick();keys.clear()
 assert(step.distanceTo(hero.position)>.01)
 console.log('walk/run',start.distanceTo(step),step.distanceTo(hero.position))
 for(let i=0;i<8;i++)tick()
 for(let j=0;j<=32;j++){
   animate(.02,4.7,false,0,{kind:'jump',t:j/50,d:.64})
   raw.updateMatrixWorld(true)
   raw.traverse(o=>assert(o.matrixWorld.elements.every(Number.isFinite)))
 }
 for(let i=0;i<10;i++)tick()
 
 let count=0,hidden=0;scene.traverse(o=>{if(o.__owners||o.__owner)count++;if(o.__glass?.hidden.size)hidden++})
 console.log('groups',count,hidden)
 for(let j=0;j<90;j++){animate(.02,j<45?4.7:8.6,j>=45,0,null);raw.updateMatrixWorld(true);if(j%6===0){const box=new T.Box3().setFromObject(raw,true);assert(Number.isFinite(box.min.y));if(j%30===0)console.log('bounds',box.min.y,box.max.y)}}
for(let j=0;j<15;j++)orbit26.check(camera,state.room)
 {const tagged=new Map()
scene.traverseVisible(o=>{if(!o.__owners)return;for(let i=0;i<o.count;i++){const who=o.__owners[i];if(!who)continue
 if(!tagged.has(who))tagged.set(who,[]);tagged.get(who).push([o,i])}})
let tests=0
for(const [owner,all] of tagged){
 if(all.length<2||all.length>650)continue
 let [obj,i]=all.find(([o,k])=>{let m=new T.Matrix4();o.getMatrixAt(k,m);return o.geometry.boundingBox.clone().applyMatrix4(m).getSize(new T.Vector3()).y>.18})||[];if(!obj)continue;let M=new T.Matrix4();obj.getMatrixAt(i,M);M.premultiply(obj.matrixWorld)
 const c=obj.geometry.boundingBox.getCenter(new T.Vector3()).applyMatrix4(M)
 camera.position.copy(c).z+=3;hero.position.copy(c).z-=3;hero.position.y-=.89
 orbit26.check(camera,state.room)
 if(!all.every(([o,n])=>o.__glass?.hidden.has(n)))console.log('miss',obj.userData.part,all.length,all.filter(([o,n])=>o.__glass?.hidden.has(n)).length);assert(all.every(([o,n])=>o.__glass?.hidden.has(n)),'owner incomplete')
 if(++tests===12)break
}
assert(tests>0)
camera.position.set(-500,2,0);hero.position.set(-500,0,2)
for(let i=0;i<5;i++)orbit26.check(camera,state.room)
scene.traverse(o=>assert(!o.__glass?.hidden.size,'not restored'))
console.log('objects',tests)
}
console.log('OK',id)
})().catch(e=>{console.error(e.stack.slice(0,600));process.exitCode=1})
