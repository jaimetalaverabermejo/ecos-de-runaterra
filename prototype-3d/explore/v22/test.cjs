const vm=require('node:vm'),fs=require('node:fs'),assert=require('node:assert/strict');
const html=fs.readFileSync(process.argv[2],'utf8');
const read=(id,page=html)=>page.split('<script id="'+id+'"')[1].split('</script>')[0].replace(/^[^>]*>/,'');
const b=JSON.parse(read('engine22').split('const bundled = ')[1].split(';\nconst scenes=')[0]);
async function check(){
 const mods={...b.vendor};for(const g of Object.values(b.scenes))Object.assign(mods,g.modules);
 const cache={};
 function get(name){assert(mods[name],name);return cache[name]??=new vm.SourceTextModule(mods[name],{identifier:name})}
 for(const g of Object.values(b.scenes)){const m=get(g.entry);await m.link(get)}
 for(const k of ['three','ionia-interiors'])await get(k).evaluate();
 const T=get('three').namespace,api=get('ionia-interiors').namespace;
 let links=0,count=0;
 for(const p of Object.values(api.rooms)){
  const group=new T.Group();api.renderRoom(p,group,T);group.userData.cutaway(new T.Vector3(0,6,9));
  group.traverse(o=>{if(o.isInstancedMesh){assert(o.instanceMatrix.array.every(Number.isFinite),p.id);assert(o.instanceColor.array.every(Number.isFinite),p.id)}});
  for(const l of p.links){const pt=api.linkPoint(p,l);assert(pt&&Number.isFinite(api.roomFloor(p,...pt)),p.id);links++}
  for(const name in p.spawns)assert(api.arrival(p,name),p.id);
  if(['jo17_kinkou_interior_01','jo20_trial_shrine_interior_01','jo12_roots_temple'].includes(p.id)){
   for(let z=4.5;z<=18.5;z+=.1)assert(Number.isFinite(api.roomFloor(p,0,(z-p.height/2)*p.scale)),p.id)
  }
  count++
 }
 console.log({rooms:count,links});
}
async function notes(){
 const tags={},storage=new Map();let file;
 const get=id=>tags[id]??={value:'',textContent:'',focus(){},click(){this.onclick?.()},remove(){},appendChild(){},append(){},replaceChildren(){},style:{},showModal(){this.open=true}};
 for(let id of ['field-data','edition','engine22','models22'])get(id).textContent=read(id);
 const ctx={document:{createTextNode:s=>s,getElementById:get,createElement:()=>get(Math.random()),body:get('body')},bridge:{},window:{addEventListener(){}},localStorage:{getItem:k=>storage.get(k),setItem:(k,v)=>storage.set(k,v)},frame:{contentDocument:{querySelector:()=>null},getBoundingClientRect:()=>({left:0,top:0,width:900,height:600}),contentWindow:{ecosPick:(x,y)=>({position:[1,2,3],room:'test',screen:[x,y]})}},URL:{createObjectURL:f=>{file=f;return 'blob:test'}},Blob,setTimeout(){}};
 vm.runInNewContext(html.slice(html.lastIndexOf('<script>')+8,html.lastIndexOf('</script>')),ctx);
 ctx.window.ecosBook();get('note-add').click();get('note-hit').onclick({clientX:450,clientY:120});
 const text='Árbol </script> — prueba < & 🪨';
 get('note-body').value=text;get('note-edit').onsubmit({preventDefault(){}});
 get('note-json').click();const data=JSON.parse(await file.text());assert.equal(data.notes[0].text,text);assert.deepEqual(data.notes[0].screen,[.5,.2]);
 get('note-copy').click();const copy=await file.text();
 assert.equal(JSON.parse(read('field-data',copy)).notes[0].text,text);assert(copy.replace(read('field-data',copy),'')===html.replace(read('field-data'),''));
 console.log('JSON + portable HTML OK');
}
(async()=>{await check();await notes()})()
