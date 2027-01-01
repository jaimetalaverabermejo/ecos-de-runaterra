 const focus={value:new T.Vector3()};
 for(const m of Object.values(k))if(m.isMaterial)m.onBeforeCompile=shader=>{
  shader.uniforms.palaceFocus=focus;
  shader.fragmentShader='uniform vec3 palaceFocus;\n'+shader.fragmentShader.replace('#include <clipping_planes_fragment>',`
   #include <clipping_planes_fragment>
   vec3 pathToHero=(viewMatrix*vec4(palaceFocus,1.)).xyz;
   float t=dot(-vViewPosition,pathToHero)/max(.001,dot(pathToHero,pathToHero));
   if(t>0. && t<.974 && length(vViewPosition+t*pathToHero)<1.17+1.3*(1.-t))discard;`)
 };
 k.focus=focus;
