export function makeIonia(TH,scene,sun,renderer,height,unit,map,{landmark=null,moteCount=11000,fogDensity=.016,shaftStrength=1}={}){
 const mobile=matchMedia('(pointer:coarse)').matches;
 const size=new TH.Vector2(),target=new TH.WebGLRenderTarget(1,1,{
  type:renderer.extensions.has('EXT_color_buffer_float')?TH.HalfFloatType:TH.UnsignedByteType,
  depthTexture:new TH.DepthTexture(1,1),samples:mobile?0:2});
 const clock={value:0},pos=[],seed=[];
 const hash=i=>{const f=Math.sin(241.63*i+.87)*45731;return f-Math.floor(f)};
 // Place pollen above the ground and brighter motes around water and the willow.
 for(let i=1;i<moteCount;i++){
  const x=hash(i)*map.w,z=hash(i+12407)*map.h,r=hash(i+23400);
  const wet=map.Agua[Math.floor(z)*map.w+Math.floor(x)]||(landmark&&Math.hypot(x-landmark.x,z-landmark.z)<5);
  pos.push(x*unit,height(x,z)+.45+hash(i+11600)*(wet?1.66:5.7),z*unit);
  seed.push(r,wet?1:0)
 }
 const geo=new TH.BufferGeometry();
 geo.setAttribute('position',new TH.Float32BufferAttribute(pos,3));
 geo.setAttribute('pulse',new TH.Float32BufferAttribute(seed,2));
 const sparks=new TH.Points(geo,new TH.ShaderMaterial({
  uniforms:{clock},transparent:true,depthWrite:false,blending:TH.AdditiveBlending,
  vertexShader:`uniform float clock;attribute vec2 pulse;varying vec3 tint;
   void main(){
    float phase=pulse.x*32.+clock*(.6+pulse.x);
    vec3 p=position+vec3(.39*sin(phase),.22*sin(phase*1.35),.28*cos(phase));
    vec4 eye=modelViewMatrix*vec4(p,1.);float d=-eye.z;
    gl_Position=projectionMatrix*eye;
    float bright=pow(.5+.5*sin(phase*2.),2.);
    gl_PointSize=clamp((81.+pulse.y*132.)/max(2.,d),2.,39.);
    tint=mix(vec3(1.,.71,.23),vec3(.24,1.,.76),pulse.y)*(.24+.95*bright)*smoothstep(1.7,4.,d)*(1.-smoothstep(13.,29.,d));
   }`,
  fragmentShader:`varying vec3 tint;
   void main(){vec2 v=gl_PointCoord-.5;float r=dot(v,v);
    gl_FragColor=vec4(tint*(5.3*exp(-140.*r)+.42*exp(-19.*r)),1.);}`
 }));
 sparks.frustumCulled=false;sparks.renderOrder=10;scene.add(sparks);
 const pass=new TH.Scene(),ortho=new TH.OrthographicCamera(-1,1,1,-1,0,1);
 const uniforms={beauty:{value:target.texture},depthImage:{value:target.depthTexture},shadowDepth:{value:null},
  inv:{value:new TH.Matrix4()},sunVP:{value:sun.shadow.matrix},eyePos:{value:new TH.Vector3()},size:{value:size},clock,shaftStrength:{value:shaftStrength}};
 const quad=new TH.Mesh(new TH.PlaneGeometry(2,2),new TH.ShaderMaterial({
  uniforms,depthTest:false,depthWrite:false,
  vertexShader:`varying vec2 st;void main(){st=uv;gl_Position=vec4(position.xy,0.,1.);}`,
  fragmentShader:`varying vec2 st;
   uniform sampler2D beauty,depthImage;uniform highp sampler2DShadow shadowDepth;
   uniform vec2 size;uniform mat4 inv,sunVP;uniform vec3 eyePos;uniform float clock;uniform float shaftStrength;
   vec3 world(vec2 uv){vec4 p=inv*vec4(uv*2.-1.,texture2D(depthImage,uv).r*2.-1.,1.);return p.xyz/p.w;}
   float rand(vec2 p){return fract(52.982*fract(dot(p,vec2(.06711,.005837))));}
   void main(){
    vec3 col=texture2D(beauty,st).rgb;
    vec3 p=world(st),ray=p-eyePos;float dist=length(ray);ray/=dist;
    // Near-field ambient occlusion, limited to a small world-space radius.
    if(dist<33.){
     vec3 norm=normalize(cross(dFdx(p),dFdy(p)));float ao=0.;
     for(int i=0;i<8;i++){
      float a=float(i)*2.39996;vec2 offset=vec2(cos(a),sin(a))*(2.+float(i)*1.47)/size;
      vec3 delta=world(st+offset)-p;float r=length(delta);
      ao+=max(0.,dot(norm,delta)/max(r,.001)-.14)*(1.-smoothstep(.07,.58,r));
     }
     col*=1.-min(.33,ao*.13);
    }
    vec3 axis=normalize(vec3(-18.,17.,11.));float facing=max(dot(ray,axis),0.);
    float endD=min(31.,dist),illum=0.,haze=0.;
    const int steps=${mobile?16:32};
    float jitter=rand(gl_FragCoord.xy);
    vec3 start=(sunVP*vec4(eyePos,1.)).xyz,stepVec=(sunVP*vec4(ray*endD,0.)).xyz;
    for(int i=0;i<steps;i++){
     float t=(float(i)+jitter)/float(steps);vec3 q=start+stepVec*t;
     if(any(lessThan(q,vec3(.002)))||any(greaterThan(q,vec3(.998))))continue;
     float vis=texture(shadowDepth,q);
     vec3 w=eyePos+ray*t*endD;vec2 b=vec2(dot(w,vec3(.521,0.,.853)),dot(w,vec3(.536,.778,-.328)));
     float shaft=.5+.5*sin(2.4*b.x+.81*b.y+sin(b.y*1.9)+clock*.08);
     float streak=pow(shaft,5.)*(.54+.46*sin(7.*b.x-2.*b.y+clock*.13));
     float intensity=(.012+.45*streak+1.18*pow(shaft,14.)*(.52+.48*sin(1.75*b.y+sin(b.x))))*smoothstep(0.,3.,t*endD);
     illum+=vis*intensity;haze+=1.-vis;
    }
    float energy=illum*endD/float(steps)*(.008+.119*facing*facing);
    col*=vec3(.94,.987,1.04);
    col=mix(col,vec3(.115,.24,.31),min(.18,haze*endD*.008/float(steps)));
    col+=vec3(1.,.69,.285)*energy*shaftStrength*(1.-.42*smoothstep(28.,100.,dist));
    gl_FragColor=vec4(col,1.);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
   }`
 }));
 quad.frustumCulled=false;pass.add(quad);
 const hemi=scene.children.find(o=>o.isHemisphereLight);
 const render=(cam,active,seconds,density=fogDensity)=>{
  sparks.visible=active;clock.value=seconds;
  if(!active){renderer.render(scene,cam);return}
  sun.color.set(0xffdfac);sun.intensity=4.04;hemi.color.set(0xa6cffa);hemi.intensity=.94;
  scene.fog.color.set(0xc0d9d4);scene.fog.density=density;
  renderer.getDrawingBufferSize(size);target.setSize(size.x,size.y);
  try{renderer.setRenderTarget(target);renderer.render(scene,cam)}finally{renderer.setRenderTarget(null)}
  uniforms.inv.value.multiplyMatrices(cam.matrixWorld,cam.projectionMatrixInverse);
  uniforms.eyePos.value.copy(cam.position);
  uniforms.shadowDepth.value=sun.shadow.map.depthTexture;
  renderer.toneMappingExposure=1.01;renderer.render(pass,ortho)
 }
 render.hide=()=>{sparks.visible=false};return render;
}
