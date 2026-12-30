(()=>{'use strict';
const original=window.getChampion, embedded=window.runaterraEmbeddedModels, pending=new Map(),cache=new Map();
const toBuffer=s=>Uint8Array.from(atob(s),c=>c.charCodeAt(0)).buffer;
const allowed=/^[a-z_]+$/;
const store=(key,buffer)=>{cache.set(key,buffer);let total=0;for(const b of cache.values())total+=b.byteLength;while(total>100*1024*1024&&cache.size>1){let first=cache.keys().next().value;total-=cache.get(first).byteLength;cache.delete(first)}return buffer};
window.getChampion=key=>{
 if(!allowed.test(key))return Promise.reject(Error('Modelo desconocido'));
 if(cache.has(key))return Promise.resolve(cache.get(key));
 if(pending.has(key))return pending.get(key);
 const task=(async()=>{if(embedded[key])return store(key,toBuffer(embedded[key]));
 const raw='https://raw.githubusercontent.com/jaimetalaverabermejo/ecos-de-runaterra/91dceb331e143c9e6444f605337bbba4d63fbbe1/public/bandle-v8/modelos/'+key+'.js';
 try{const response=await fetch(raw,{signal:AbortSignal.timeout(25000)});if(!response.ok)throw Error(response.status);const js=await response.text(),match=js.match(/^window\.glb_[a-z_]+="([A-Za-z0-9+/=]+)";?\s*$/);if(!match)throw Error('Formato inválido');return store(key,toBuffer(match[1]))}catch(error){if(!original)throw error;return store(key,await Promise.race([original(key),new Promise((_,reject)=>setTimeout(()=>reject(Error('Modelo remoto no disponible')),25000))]))}
 })().finally(()=>pending.delete(key));pending.set(key,task);return task;
};
const vendor={};for(const k of ['three','threecore','gltfloader','geometryutils','skeletonutils'])vendor[k]=URL.createObjectURL(new Blob([bundled.vendor[k]],{type:'text/javascript'}));
const previewScript=async key=>{
 const status=document.getElementById('status');let renderer;
 try{
 const T=await import('three'),{GLTFLoader}=await import('gltfloader');
 const bytes=await parent.getChampion(key);const gltf=await new GLTFLoader().parseAsync(new Uint8Array(bytes).slice().buffer,'');
 const model=gltf.scene;const hide=/^(Mushroom|Harmonica|Joke|Wolverine|cane|Azakana|Sushi|Fish|Instrument|IvernApple_Mat|Bird|mask$)|smear|_blur|_fish_|^blades$/i;
 model.traverse(o=>{if(o.isMesh){if(hide.test(o.material?.name||''))o.visible=false;o.frustumCulled=false}});
 const rest=gltf.animations.find(c=>/^(raw_)?idle_?[01]?(_(base|raw|loop|first|var0))?$/i.test(c.name))||gltf.animations.find(c=>/^idle/i.test(c.name));
 if(rest){const mixer=new T.AnimationMixer(model);mixer.clipAction(rest).play();mixer.update(.15)}
 model.updateMatrixWorld(true);
 const points=[],p=new T.Vector3();model.traverseVisible(o=>{if(!o.isMesh||!o.geometry?.attributes.position)return;o.skeleton?.update();for(let i=0;i<o.geometry.attributes.position.count;i++){o.getVertexPosition(i,p).applyMatrix4(o.matrixWorld);if(Number.isFinite(p.y))points.push([p.x,p.y,p.z])}});
 if(!points.length)throw Error('Modelo vacío');
 const quant=(axis,t)=>{const a=points.map(v=>v[axis]).sort((a,b)=>a-b);return a[Math.max(0,Math.min(a.length-1,Math.floor(a.length*t)))]};
 const lo=new T.Vector3(quant(0,.01),quant(1,.012),quant(2,.01)),hi=new T.Vector3(quant(0,.99),quant(1,.985),quant(2,.99));
 const center=lo.clone().add(hi).multiplyScalar(.5),size=hi.clone().sub(lo);const factor=2.2/Math.max(size.y,size.x*.92,size.z*.92,.01);
 const pivot=new T.Group();pivot.add(model);pivot.scale.setScalar(factor);model.position.sub(center);pivot.rotation.y=-.22;
 const scene=new T.Scene();scene.add(pivot);scene.add(new T.HemisphereLight(0xffedcd,0x243b59,2.4));
 const sun=new T.DirectionalLight(0xffe6bf,3.2);sun.position.set(3,5,4);scene.add(sun);
 const rim=new T.DirectionalLight(0x86c8ff,3.1);rim.position.set(-4,2,-3);scene.add(rim);
 renderer=new T.WebGLRenderer({antialias:true,alpha:true});renderer.setPixelRatio(Math.min(devicePixelRatio,1.4));renderer.setClearColor(0,0);renderer.outputColorSpace=T.SRGBColorSpace;
 renderer.domElement.style.cssText='width:100%;height:100%;display:block';document.body.prepend(renderer.domElement);
 const cam=new T.PerspectiveCamera(34,1,.05,30);const draw=()=>{const w=innerWidth,h=innerHeight;renderer.setSize(w,h,false);cam.aspect=w/Math.max(1,h);const dist=Math.max(4.5,4.0/Math.max(.5,cam.aspect));cam.position.set(.35,.15,dist);cam.lookAt(0,0,0);cam.updateProjectionMatrix();renderer.render(scene,cam)};
 draw();addEventListener('resize',draw);status.hidden=true;document.body.dataset.ready='true';
 addEventListener('pagehide',()=>{renderer.dispose();renderer.forceContextLoss()},{once:true});
 }catch(e){status.textContent='Modelo 3D no disponible';document.body.dataset.error=String(e);renderer?.dispose()}
};
window.runaterraPreviewHTML=key=>'<!doctype html><meta charset="utf-8"><style>html,body{height:100%;margin:0;background:transparent;overflow:hidden}#status{position:absolute;inset:0;display:grid;place-items:center;color:#ddd3b1;font:13px system-ui}#status[hidden]{display:none}</style><body><span id="status">Cargando modelo…</span><script type="importmap">'+JSON.stringify({imports:vendor})+'<\/script><script type="module">('+previewScript.toString()+')('+JSON.stringify(key)+');<\/script></body>';
})();