export function makeDaylight(T,scene,world,renderer,{mapBounds,heightAt,classify}){
 const {Group:Ar,Mesh:Pa,SphereGeometry:Pl,ShaderMaterial:Xl,PlaneGeometry:Bl,BackSide:d,DoubleSide:p}=T;
 const group2=new Ar(),clock={value:0};
 world.add(group2);
 scene.background=new T.Color(15391939);
 scene.fog=new T.FogExp2(15391939,.030);
 const sun=new T.DirectionalLight(16768158,3.46);
 scene.add(sun,sun.target,new T.HemisphereLight(13494015,10188388,.98));
 renderer.toneMapping=T.ACESFilmicToneMapping;renderer.toneMappingExposure=1.08;
 renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFShadowMap;
 sun.shadow.mapSize.setScalar(matchMedia('(pointer:coarse)').matches?1024:2048);
 Object.assign(sun.shadow.camera,{left:-21,right:21,top:21,bottom:-21,near:1,far:85});
 sun.shadow.camera.updateProjectionMatrix();sun.shadow.normalBias=.027;sun.shadow.bias=-.00022;
     const sky = new Pa(new Pl(119, 32, 20), new Xl({
      side: d,
      depthWrite: false,
      vertexShader: `varying vec3 d;
 void main(){d=position;gl_Position=projectionMatrix*viewMatrix*vec4(cameraPosition+position,1.);}`,
      fragmentShader: `varying vec3 d;void main(){
 vec3 v=normalize(d);float a=max(0.,dot(v,normalize(vec3(-18.,17.,11.))));
 vec3 c=mix(vec3(.91,.8,.65),vec3(.17,.5,.75),smoothstep(-.09,.39,v.y));
 c+=vec3(.29,.19,.09)*pow(a,6.)+vec3(.62,.54,.36)*pow(a,80.);
 gl_FragColor=vec4(c,1.);
 #include <colorspace_fragment>
 }`
    }));
    sky.frustumCulled = false;
    sky.renderOrder = -10;
    group2.add(sky);
    const mist = new Xl({
      transparent: true,
      depthWrite: false,
      side: p,
      forceSinglePass: true,
      uniforms: { tick: clock },
      vertexShader: `varying vec2 q;varying vec3 w;void main(){q=uv;w=(modelMatrix*vec4(position,1.)).xyz;gl_Position=projectionMatrix*viewMatrix*vec4(w,1.);}`,
      fragmentShader: `uniform float tick;varying vec2 q;varying vec3 w;
 void main(){vec2 p=w.xz;float t=tick*.22;
 float h=.45+.075*sin(p.x*.62+p.y*.34-t)+.034*sin(p.y*1.6-p.x+t);
 float f=1.-smoothstep(.0,.48,abs(q.y-h));float r=distance(cameraPosition,w);
 float k=.62+.24*sin(.87*p.x-.36*p.y-t)+.13*sin(1.5*p.y+t);
 gl_FragColor=vec4(.95,.9,.72,.28*f*f*k*sin(q.x*3.14159)*smoothstep(8.,23.,r)*(1.-smoothstep(48.,78.,r)));
 #include <colorspace_fragment>
 }`
    });
    const plane = new Bl(1, 1);

      const skyData = new Uint8Array(128 * 64 * 4);
      for (let i2 = 0; i2 < 8192; i2++) {
        let v2 = (i2 >> 7) / 64, c2 = new T.Color(4282692).lerp(new T.Color(16772297), T.MathUtils.clamp(v2 * 8 - 3.1, 0, 1)).lerp(new T.Color(6789582), T.MathUtils.clamp(v2 * 3 - 1.6, 0, 1));
        skyData.set([255 * c2.r, 255 * c2.g, 255 * c2.b, 255], i2 * 4);
      }
      const env = new T.DataTexture(skyData, 128, 64);
      env.mapping = T.EquirectangularReflectionMapping;
      env.needsUpdate = true;
 scene.environment=env;scene.environmentIntensity=.28;
 sun.shadow.radius=2.45;sun.shadow.normalBias=.018;sun.shadow.bias=-.00012;
 const haze=[];
 for(let i=mapBounds.x0+4;i<mapBounds.x1;i+=12)for(let j=mapBounds.z0+5;j<mapBounds.z1;j+=11){
   const seed=i*17+j*31,x=i+2*Math.sin(seed),z=j+2*Math.cos(seed);
   if(['water','house','ridge'].includes(classify(x,z).kind))continue;
   const o=new Pa(plane,mist);o.position.set(x,heightAt(x,z)+.75,z);o.scale.set(23+6*Math.sin(seed),4+Math.cos(seed),1);o.rotation.y=seed;
   group2.add(o);haze.push(o);
 }
 let zoom=10.3,pitch=.32;
 const canvas=renderer.domElement;
 canvas.addEventListener('wheel',e=>{zoom=T.MathUtils.clamp(zoom+e.deltaY*.008,6,19)},{passive:true});
 canvas.addEventListener('pointermove',e=>{if(canvas.hasPointerCapture(e.pointerId))pitch=T.MathUtils.clamp(pitch+e.movementY*.004,.14,1.22)});
 function arm(offset,yaw,room){
   const reach=room?8:zoom*Math.cos(pitch);
   offset.set(Math.sin(yaw)*reach,room?6:zoom*Math.sin(pitch),Math.cos(yaw)*reach);
 }
 function step(dt,x,y,z,room){
   sun.castShadow=!room;sun.position.set(x-18,y+17,z+11);sun.target.position.set(x,y,z);
   if(room)return;
   clock.value+=dt;world.userData.step(dt,x,y,z);
   for(const o of haze)o.visible=(o.position.x-x)**2+(o.position.z-z)**2<10000;
 }
 return {arm,step};
}
