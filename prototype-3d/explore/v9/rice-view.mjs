import * as T from 'three';
import {buildRice,canopy,top,m,valid} from 'rice-detail-v6';
import textures from 'rice-textures';
export const scale=2.25;
export function terraceFloor(x,z){
  const u=Math.max(.2,Math.min(m.w-.2,x)),v=Math.max(.2,Math.min(m.h-.2,z));
  return valid(u,v)?top(u,v):Infinity;
}
export function createView(hero){
  const art={};
  for(const [name,url] of Object.entries(textures)){
    const tex=new T.TextureLoader().load(url);
    tex.wrapS=tex.wrapT=T.RepeatWrapping;
    tex.anisotropy=4;
    art[name]=tex;
  }
  art.grass.repeat.set(.78,.78);
  const env=buildRice(T,scale,art);
  env.look(true);
  env.season(true);
  env.relief(true);
  env.foliage(true);
  env.floorLook(true);
  let time=0;
  const {sin,cos}=Math;
  const {Group:Ar,Mesh:Pa,SphereGeometry:Pl,ShaderMaterial:Xl,PlaneGeometry:Bl,BackSide:d,DoubleSide:p}=T;
  const U2=scale,inside=(x,z)=>x>=0&&z>=0&&x<m.w&&z<m.h;
    function morning(env) {
    const group2 = new Ar(), sun2 = env.light, hemi = env.scene.children.find((o2) => o2.isHemisphereLight);
    env.scene.add(group2);
    const clock = { value: 0 }, rim4 = { value: 0 };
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
    for (let x2 = 3; x2 < 72; x2 += 8) for (let z2 = 4; z2 < 76; z2 += 7) {
      const i2 = x2 * 17 + z2 * 31, px = x2 + 2 * sin(i2), pz = z2 + 2 * cos(i2);
      if (!inside(px, pz)) continue;
      const o2 = new Pa(plane, mist);
      o2.position.set(px * U2, top(px, pz) + 0.75, pz * U2);
      o2.scale.set(23 + 6 * sin(i2), 4 + cos(i2), 1);
      o2.rotation.y = i2;
      group2.add(o2);
    }
    const mats2 = /* @__PURE__ */ new Set();
    hero.traverse((o2) => {
      if (o2.isMesh) {
        for (const m3 of [].concat(o2.material)) if (m3.isMeshStandardMaterial) mats2.add(m3);
      }
    });
    for (const m3 of mats2) {
      const prev = m3.onBeforeCompile;
      m3.onBeforeCompile = function(s2, r3) {
        prev.call(this, s2, r3);
        s2.uniforms.navoriRim = rim4;
        s2.fragmentShader = "uniform float navoriRim;\n" + s2.fragmentShader.replace("#include <opaque_fragment>", `
 float edgeLight=pow(1.-clamp(dot(normal,normalize(vViewPosition)),0.,1.),3.);
 float sunSide=max(0.,dot(normal,mat3(viewMatrix)*normalize(vec3(-18.,17.,11.))));
 outgoingLight+=navoriRim*vec3(.86,.51,.19)*edgeLight*sunSide;
 #include <opaque_fragment>`);
      };
      m3.needsUpdate = true;
    }
    return (f2) => {
      group2.visible = f2;
      rim4.value = +f2;
      clock.value = time;
      sun2.color.set(f2 ? 16768158 : 16768422);
      sun2.intensity = f2 ? 3.46 : 3.18;
      hemi.color.set(f2 ? 13494015 : 13953279);
      hemi.intensity = f2 ? 0.98 : 0.91;
      env.scene.fog.color.set(f2 ? 15391939 : 11719121);
      env.scene.fog.density = f2 ? 0.019 : 0.016;
    };
  }

  const dawn=morning(env);
  const focus=new T.Vector3(),arm=new T.Vector3();
  const camera=new T.PerspectiveCamera(42,1,.08,150);
  let zoom=11,pitch=.32;
  return {
    scene:env.scene,
    adjust(delta,dy){
      zoom=T.MathUtils.clamp(zoom+delta,6,19);
      pitch=T.MathUtils.clamp(pitch+dy,.12,1.22);
    },
    leave(){dawn(false)},
    draw(renderer,aspect,x,z,y,yaw,dt){
      time+=dt;
      hero.position.set(x*scale,y+.06,z*scale);
      focus.copy(hero.position);
      focus.y+=1.08;
      arm.set(sin(yaw)*cos(pitch),sin(pitch),cos(yaw)*cos(pitch)).multiplyScalar(zoom);
      for(let t=.2;t<1;t+=.1){
        const a=x+arm.x*t/scale,b=z+arm.z*t/scale;
        if(inside(a,b))arm.y=Math.max(arm.y,Math.min(zoom*1.13,(top(a,b)-focus.y+(canopy(a,b)?4.5:1.04))/t));
      }
      camera.aspect=aspect;
      camera.updateProjectionMatrix();
      camera.position.copy(focus).add(arm);
      camera.lookAt(focus);
      env.light.target.position.copy(hero.position);
      env.light.position.copy(hero.position).add(new T.Vector3(-18,17,11));
      env.animate(dt,x,z);
      dawn(true);
      if(env.light.shadow.map)env.reflect(renderer,camera,x,z);
      const tone=renderer.toneMapping,exposure=renderer.toneMappingExposure;
      renderer.toneMapping=T.ACESFilmicToneMapping;
      renderer.toneMappingExposure=1.08;
      renderer.render(env.scene,camera);
      renderer.toneMapping=tone;
      renderer.toneMappingExposure=exposure;
    }
  };
}
