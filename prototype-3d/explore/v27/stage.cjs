const vm=require('vm'),fs=require('fs'),assert=require('assert')
const html=fs.readFileSync('Viajero_V27.html','utf8'),mods=JSON.parse(html.split('Object.entries(')[1].split('))imports[n]')[0])
const buttons=Array.from({length:8},()=>({classList:{toggle(){}}}))
Object.assign(globalThis,{self:globalThis,window:globalThis,document:{body:{append(){}},querySelectorAll:()=>buttons},devicePixelRatio:1,innerWidth:1000,innerHeight:650,createImageBitmap:async()=>({width:512,height:512}),fakeRenderer:{domElement:{},setSize(){},setPixelRatio(){},setAnimationLoop(fn){globalThis.frame=fn},render(scene,camera){scene.updateMatrixWorld();camera.updateMatrixWorld()}},onresize:null,onwheel:null,onpointermove:null})
mods.entry=html.split('<script type=module>')[1].split('</script>')[0].replace('new T.WebGLRenderer({antialias:true,alpha:true})','fakeRenderer')+'\nglobalThis.model=hero;'
const cache={}
function get(k){return cache[k]??=new vm.SourceTextModule(mods[k],{identifier:k})}
;(async()=>{const m=get('entry');await m.link(get);await m.evaluate()
let clock=0;for(let i=0;i<3;i++){buttons[i].onclick();for(let j=0;j<90;j++){frame(clock+=16);model.traverse(o=>assert(o.matrixWorld.elements.every(Number.isFinite)))}}buttons[3].onclick();frame(5000);onwheel({deltaY:30});for(let j=4;j<8;j++){buttons[j].onclick();frame(5100+j)};console.log('Studio OK')})().catch(e=>{console.error(e.stack.slice(0,350));process.exitCode=1})
