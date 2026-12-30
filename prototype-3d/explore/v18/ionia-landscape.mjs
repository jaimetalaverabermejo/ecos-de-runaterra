export function landscape(T,world,{heightAt,zoneAt,classify,waterAt,seaLevel,mapBounds}){
 const {x0,z0,x1,z1}=mapBounds,cols=x1-x0,rowsCount=z1-z0;
 const T2=T,U3=1,top=heightAt,sat=T.MathUtils.clamp;
 const HSH=(a,b)=>{const n=Math.sin(a*74.73+b*137.21)*43758.54;return n-Math.floor(n)};
 const phone=matchMedia('(pointer:coarse)').matches;
      const { min: min2, max: max2, abs: abs2, sin: sin2, hypot: hypot2 } = Math, clamp4 = sat;
      function textures(kind2) {
        const n3 = 256, N3 = n3 * n3, h3 = new Float32Array(N3), al2 = new Uint8Array(N3 * 4), nor = new Uint8Array(N3 * 4), rm = new Uint8Array(N3 * 4);
        function value(x2, y2) {
          let a2 = Math.imul(x2, 99713) ^ Math.imul(y2, 46751);
          a2 = Math.imul(a2 ^ a2 >>> 13, 1597334677);
          return ((a2 ^ a2 >>> 16) >>> 0) / 4294967296 - 0.5;
        }
        function noise(x2, y2, w3, b2 = w3) {
          x2 *= w3;
          y2 *= b2;
          let i2 = Math.floor(x2), j2 = Math.floor(y2), v2 = x2 - i2, u2 = y2 - j2;
          v2 = v2 * v2 * (3 - 2 * v2);
          u2 = u2 * u2 * (3 - 2 * u2);
          let c2 = (i2 + w3) % w3, d2 = (j2 + b2) % b2, e2 = (c2 + 1) % w3, f2 = (d2 + 1) % b2;
          return (value(c2, d2) * (1 - v2) + value(e2, d2) * v2) * (1 - u2) + (value(c2, f2) * (1 - v2) + value(e2, f2) * v2) * u2;
        }
        for (let i2 = 0; i2 < N3; i2++) {
          let x2 = i2 % n3 / n3, y2 = (i2 / n3 | 0) / n3, a2 = noise(x2, y2, 5), b2 = noise(x2, y2, 16), c2 = noise(x2, y2, 48), d2 = value(i2 % n3, i2 / n3 | 0), v2 = 0.79 + a2 * 0.17 + b2 * 0.17 + c2 * 0.21 + d2 * 0.13, r3 = 0.85 + 0.22 * c2;
          if (kind2 === 1) {
            let t2 = y2 + 0.08 * noise(x2, y2, 2, 6) + 0.012 * noise(x2, y2, 5, 14), g2 = noise(x2, t2, 6, 103), f2 = Math.pow(0.5 + 0.5 * sin2(t2 * 100.531 + 3 * a2), 7);
            let edge = min2(x2, 1 - x2, y2, 1 - y2), seam = clamp4(edge * 75, 0, 1);
            v2 = (0.86 + 0.22 * noise(x2, t2, 4, 19) + 0.2 * g2 - 0.17 * f2 + 0.07 * d2 + 0.095 * Math.exp(-((edge - 0.028) ** 2) * 3200)) * (0.45 + 0.55 * seam);
            r3 = 0.61 + 0.27 * g2 + 0.2 * f2 + 0.12 * a2;
            h3[i2] = 0.21 * g2 - 0.17 * f2 + 0.53 * seam;
          } else if (kind2 === 2) {
            v2 = 0.8 + 0.23 * a2 + 0.32 * b2 + 0.22 * c2 + 0.12 * d2;
            h3[i2] = v2 * 0.4;
            r3 = 0.78 + 0.12 * c2;
          } else if (kind2 === 3) {
            v2 = 0.85 + 0.15 * a2 + 0.19 * b2 + 0.09 * d2;
            h3[i2] = 0.2 * noise(x2, y2, 4, 20) + 0.06 * c2;
            r3 = 0.39 + 0.11 * a2 + 0.09 * c2;
          } else h3[i2] = a2 * 0.42 + b2 * 0.4 + c2 * 0.32 + d2 * 0.14;
          for (let j2 = 0; j2 < 3; j2++) {
            al2[i2 * 4 + j2] = clamp4(v2 * 255, 0, 255);
            rm[i2 * 4 + j2] = clamp4(r3 * 255, 0, 255);
          }
          al2[i2 * 4 + 3] = rm[i2 * 4 + 3] = 255;
        }
        for (let i2 = 0; i2 < N3; i2++) {
          let x2 = (h3[i2 % n3 ? i2 - 1 : i2 + n3 - 1] - h3[(i2 + 1) % n3 ? i2 + 1 : i2 - n3 + 1]) * 2, y2 = (h3[(i2 + N3 - n3) % N3] - h3[(i2 + n3) % N3]) * 2, k2 = 127 / hypot2(x2, y2, 1);
          nor.set([128 + x2 * k2, 128 + y2 * k2, 128 + k2, 255], i2 * 4);
        }
        function tex(ar3) {
          let t2 = new T2.DataTexture(ar3, n3, n3);
          t2.wrapS = t2.wrapT = T2.RepeatWrapping;
          t2.magFilter = T2.LinearFilter;
          t2.minFilter = T2.LinearMipmapLinearFilter;
          t2.generateMipmaps = true;
          t2.anisotropy = 4;
          t2.needsUpdate = true;
          return t2;
        }
        return { map: tex(al2), normalMap: tex(nor), roughnessMap: tex(rm) };
      }
      const [soil2, timber, rock2] = [0, 1, 2].map(textures);
    const dirt = ["#a88962", "#ab8c68", "#b99b71", "#a48962"];
    const grasses = ["#5f874b", "#668d51", "#789354", "#567c46", "#63874c"];
    const edges = ["#777c70", "#8f9886", "#a5ab93", "#728479"];
    const wood2 = ["#926344", "#ab7650", "#81533d", "#9d6a48"];
    const rice = ["#709e45", "#91b557", "#9abf5c", "#638b40", "#a4be55"];
    const teal = 2379094, bronze2 = 14066262, ink2 = 2504262, red2 = 10047042;
    const color = (p3, x2, z2) => p3[Math.min(p3.length - 1, Math.floor(HSH(x2, z2) * p3.length))];
    const loc = (x2, z2) => [x2 * U3, z2 * U3];
    const clock = { value: 0 };

const rockMat=new T.MeshStandardMaterial({...rock2,normalScale:new T.Vector2(.36,.36)});
const plankMat=new T.MeshStandardMaterial({...timber,normalScale:new T.Vector2(.4,.4)});
const matte=new T.MeshStandardMaterial({roughness:.92}),smoothMat=matte;
const emissive=new T.MeshStandardMaterial({emissive:0xff9b32,emissiveIntensity:1.55});
    const waterMat = new T2.ShaderMaterial({ fog: true, uniforms: { ...T2.UniformsUtils.clone(T2.UniformsLib.fog), clock }, vertexShader: `
 #include <fog_pars_vertex>
 varying vec3 vWorld; varying vec2 vType;
 void main(){vType=uv;vWorld=(modelMatrix*vec4(position,1.)).xyz;vec4 mvPosition=modelViewMatrix*vec4(position,1.);
 gl_Position=projectionMatrix*mvPosition;
 #include <fog_vertex>
 }`, fragmentShader: `
 #include <fog_pars_fragment>
 varying vec3 vWorld; varying vec2 vType; uniform float clock;
 void main(){
 vec2 q=vWorld.xz; float t=clock;
 float a=sin(q.x*4.8+q.y*2.6+t*1.1+sin(q.y*4.1-t*.37));
 float b=sin(q.x*2.4-q.y*4.6-t*.91+sin(q.x*1.8+t*.7));
 float broad=.46+.18*sin(q.x*.27+q.y*.38+t*.48)+.07*sin(q.y*1.5-q.x*.48);
 float crop=vType.y; float shore=clamp(vType.x,0.,1.); 
 vec3 deep=mix(vec3(.019,.15,.145),vec3(.040,.20,.125),crop);
 vec3 light=mix(vec3(.085,.44,.38),vec3(.23,.41,.19),crop);
 vec3 viewDir=normalize(cameraPosition-vWorld);
 float sheen=pow(1.-clamp(viewDir.y,0.,1.),2.8);
 vec3 rgb=mix(deep,light,clamp(broad+.105*a+.081*b+shore*.13,0.,1.));
 rgb=mix(rgb,vec3(.28,.48,.56),sheen*.72);
 rgb+=smoothstep(1.48,1.95,a+b)*(.10+shore*.12)*vec3(.74,1.,.89);
 rgb+=smoothstep(.72,.99,shore)*(.08+.06*a)*vec3(.66,.88,.71)*(1.-crop*.46);
 rgb+=vec3(.44,.55,.62)*smoothstep(.88,.99,sin(q.y*21.+a*2.+t)*cos(q.x*4.+b+t*.75));
 gl_FragColor=vec4(rgb,1.);
 #include <fog_fragment>
 #include <tonemapping_fragment>
 #include <colorspace_fragment>
 }` });
    const leavesMat = new T2.MeshStandardMaterial({ roughness: 0.93, side: T2.DoubleSide });
    leavesMat.onBeforeCompile = (shader) => {
      shader.uniforms.uRiceClock = clock;
      shader.vertexShader = "uniform float uRiceClock;\n" + shader.vertexShader.replace("#include <begin_vertex>", `#include <begin_vertex>
  #ifdef USE_INSTANCING
   float wave=sin(uRiceClock*1.95+instanceMatrix[3].x*.37+instanceMatrix[3].z*.22);
   float lift=max(0.,position.y+.09);
   transformed.x+=wave*1.12*lift*lift;
   transformed.z+=sin(uRiceClock*1.30+instanceMatrix[3].z*.49)*.16*lift;
  #endif`);
    };
    const geo = {
      box: new T2.BoxGeometry(),
      stone: new T2.DodecahedronGeometry(1),
      slab: new T2.CylinderGeometry(0.96, 1, 1, 7),
      wood: new T2.CylinderGeometry(0.72, 1, 1, 8),
      leaf: new T2.OctahedronGeometry(1),
      orb: new T2.SphereGeometry(1, 8, 7),
      blade: new T2.BufferGeometry()
    };
    geo.blade.setAttribute("position", new T2.Float32BufferAttribute([-0.3, 0, 0, 0.3, 0, 0, -0.18, 0.54, 0, 0.18, 0.54, 0, 0.22, 1, 0.2], 3));
    geo.blade.setIndex([0, 1, 2, 2, 1, 3, 2, 3, 4]);
    geo.blade.computeVertexNormals();
    const temp = new T2.Object3D(), qvec = new T2.Vector3(), tvec = new T2.Vector3(), up = new T2.Vector3(0, 1, 0);

const parts=new Map(),visual={props:0,crops:0,trees:0},clusters=[];
Object.assign(geo,{bole:geo.wood,limb:geo.wood,root:geo.wood,oldCrown:geo.stone,oldDiamond:geo.leaf});
    function carve(type, n2, profile, seed2 = 1) {
      const pos = [], uv = [], rgb = [], index = [], tree3 = ["bole", "limb", "root"].includes(type);
      profile.forEach(([h2, r3, value], j2) => {
        const t2 = h2 + 0.5;
        for (let i2 = 0; i2 <= n2; i2++) {
          const a2 = 2 * Math.PI * i2 / n2, flute = Math.sin(a2 * 5 + seed2 + t2 * 1.6), noise = Math.cos(a2 * 3 + seed2) + 0.5 * Math.sin(5 * a2 + seed2);
          let angle = a2 + 0.055 * Math.sin(3 * a2 + seed2), y2 = h2, x2 = 0, z2 = 0;
          let k2 = r3 * (1 + 0.082 * noise), c2 = value;
          if (tree3) {
            angle += t2 * 0.43;
            k2 *= 1 + 0.105 * flute + 0.034 * Math.cos(9 * a2);
            const bend = Math.sin(t2 * Math.PI);
            x2 = bend * (type === "bole" ? 0.27 * Math.cos(4 * t2) : type === "root" ? 0.36 : 1.04);
            z2 = bend * (type === "bole" ? 0.32 : 0.39 * Math.cos(4 * t2));
            c2 *= 1.79 + 0.59 * flute + 0.27 * Math.cos(11 * a2 + 0.8 * t2);
          } else {
            y2 += r3 * (0.083 * Math.cos(a2 + 0.8 * seed2) + 0.046 * noise + 0.035 * Math.sin(a2 * 4 + 2 * h2));
            k2 *= 1 + 0.058 * Math.cos(a2 * 2 + h2 * 6) + 0.036 * Math.sin(a2 * 3 + h2 * 9);
            x2 = 0.105 * h2;
            z2 = 0.067 * Math.sin(4 * h2);
            c2 *= 1 + 0.09 * noise;
          }
          pos.push(x2 + k2 * Math.cos(angle), y2, z2 + k2 * Math.sin(angle));
          uv.push(i2 / n2, tree3 ? t2 : (h2 + 1) * 0.5);
          rgb.push(c2 * (tree3 ? 1.13 : 1), c2, c2 * (tree3 ? 0.83 : 0.96));
          const b2 = j2 * (n2 + 1) + i2;
          if (i2 < n2 && j2) index.push(b2 - n2 - 1, b2, b2 + 1, b2 - n2 - 1, b2 + 1, b2 - n2);
        }
      });
      const g2 = new T2.BufferGeometry();
      for (const [key, data, size] of [["position", pos, 3], ["uv", uv, 2], ["color", rgb, 3]]) g2.setAttribute(key, new T2.Float32BufferAttribute(data, size));
      g2.setIndex(index);
      g2.computeVertexNormals();
      const normals = g2.attributes.normal;
      for (let i2 = 0; i2 < normals.count; i2 += n2 + 1) {
        const v2 = new T2.Vector3().fromBufferAttribute(normals, i2).add(new T2.Vector3().fromBufferAttribute(normals, i2 + n2)).normalize();
        for (const j2 of [i2, i2 + n2]) normals.setXYZ(j2, v2.x, v2.y, v2.z);
      }
      return g2;
    }
    const shapes = {
      ledge: carve("bluff", 8, [[-0.96, 0, 0.44], [-0.8, 1, 0.65], [-0.42, 1.04, 0.89], [0.02, 0.92, 1], [0.098, 0.77, 0.45], [0.14, 0.94, 0.87], [0.53, 1.02, 1], [0.68, 0.78, 1.13], [0.73, 0, 1.15]], 4),
      crag: carve("bluff", 7, [[-0.99, 0, 0.4], [-0.82, 0.91, 0.58], [-0.48, 1, 0.77], [-0.39, 0.8, 0.49], [-0.33, 0.99, 0.8], [0.31, 0.91, 1], [0.66, 0.72, 1.07], [0.81, 0.49, 1.12], [0.85, 0, 1.12]], 6),
      bluff: carve("bluff", 9, [[-0.99, 0, 0.4], [-0.87, 0.88, 0.53], [-0.61, 1, 0.75], [-0.21, 0.93, 0.92], [-0.14, 0.78, 0.42], [-0.102, 0.96, 0.78], [0.26, 0.91, 1], [0.31, 0.86, 0.63], [0.37, 0.93, 0.9], [0.62, 0.92, 1], [0.724, 0.75, 1.12], [0.76, 0.48, 1.1], [0.785, 0, 1.06]]),
      pebble: carve("pebble", 9, [[-0.88, 0, 0.56], [-0.66, 0.77, 0.71], [-0.24, 1, 0.85], [0.24, 0.97, 0.99], [0.65, 0.73, 1.1], [0.8, 0.47, 1.13], [0.87, 0, 1.14]], 3),
      turf: carve("turf", 10, [[-0.85, 0, 0.4], [-0.63, 0.88, 0.56], [-0.24, 1.05, 0.89], [0.28, 0.97, 1.08], [0.63, 0.68, 1.18], [0.79, 0, 1.2]], 2),
      crown: carve("bole", 24, [[-0.58, 0, 0.7], [-0.53, 0.61, 0.8], [-0.46, 0.74, 0.98], [-0.28, 0.82, 1], [-0.07, 0.79, 1.1], [0.18, 0.71, 1.12], [0.44, 0.55, 1], [0.52, 0, 1]]),
      bole: carve("bole", 24, [[-0.51, 0, 0.54], [-0.5, 1.37, 0.65], [-0.39, 1.14, 0.82], [-0.25, 1, 0.99], [-0.09, 0.89, 1.05], [0.09, 0.84, 1.1], [0.25, 0.87, 1.13], [0.44, 0.63, 1.16], [0.52, 0.46, 1.06], [0.53, 0, 1]]),
      limb: carve("limb", 11, [[-0.53, 0, 0.65], [-0.5, 1.37, 0.77], [-0.29, 1.1, 0.95], [0.02, 0.92, 1.1], [0.28, 0.67, 1.13], [0.49, 0.47, 1.1], [0.52, 0, 1]]),
      root: carve("root", 10, [[-0.54, 0, 0.7], [-0.5, 1.61, 0.91], [-0.26, 1.34, 0.99], [0.09, 0.93, 1.09], [0.57, 0.79, 0.94], [1.02, 0, 0.7]])
    };
    const underGrowthMix = { value: 1 };
    function patina(mat) {
      mat.onBeforeCompile = (s2) => {
        s2.uniforms.growth = underGrowthMix;
        s2.vertexShader = "varying vec3 mPos;varying float mHeight;\n" + s2.vertexShader.replace("#include <begin_vertex>", `
   #include <begin_vertex>
   mPos=(instanceMatrix*vec4(position,1.)).xyz;mHeight=position.y+(length(instanceMatrix[1].xyz)<2.57||length(instanceMatrix[0].xyz)<.39?1.8:0.);`);
        s2.fragmentShader = "uniform float growth;varying vec3 mPos;varying float mHeight;\n" + s2.fragmentShader.replace("#include <color_fragment>", `
   #include <color_fragment>
   float n1=sin(mPos.x*6.9+mPos.z*5.+sin(mPos.y*7.))+cos(mPos.z*11.-mPos.x*4.);
   float n2=sin(mPos.x*38.+mPos.z*23.)*cos(mPos.z*42.+mPos.y*36.);
   float h6=mHeight+.105*n1+.072*n2;
   float coverage=diffuseColor.r>diffuseColor.g*1.12?1.-smoothstep(-.34,-.13,h6):smoothstep(.26,.65,h6-1.8*step(1.2,mHeight));
   vec3 mossTone=mix(vec3(.052,.109,.032),vec3(.236,.326,.065),clamp(.45+.21*n1+.21*n2,0.,1.));
   diffuseColor.rgb=mix(diffuseColor.rgb,mossTone,growth*coverage*.82);`);
      };
    }
    function meadowTexture(kind2) {
      const cv2 = document.createElement("canvas");
      cv2.width = cv2.height = 384;
      const c2 = cv2.getContext("2d");
      let seed2 = 47;
      const rand2 = () => HSH(++seed2, kind2 + 31);
      if (kind2) for (let i2 = 0; i2 < 7; i2++) {
        const x2 = 64 + rand2() * 250, y2 = 22 + rand2() * 145;
        c2.strokeStyle = "#668444";
        c2.lineWidth = 4;
        c2.beginPath();
        c2.moveTo(x2 + 15, 384);
        c2.quadraticCurveTo(x2 - 23, 202, x2, y2);
        c2.stroke();
        for (let j2 = 0; j2 < 5; j2++) {
          const a2 = 1.257 * j2 + i2;
          c2.fillStyle = kind2 === 1 ? j2 % 2 ? "#fffde5" : "#ffeba0" : j2 % 2 ? "#f4b4ec" : "#d7bcff";
          c2.beginPath();
          c2.ellipse(x2 + Math.cos(a2) * 10, y2 + Math.sin(a2) * 8, 10, 6, a2, 0, 6.29);
          c2.fill();
        }
        c2.fillStyle = "#ffae30";
        c2.beginPath();
        c2.arc(x2, y2, 5, 0, 6.29);
        c2.fill();
      }
      const map2 = new T2.CanvasTexture(cv2);
      map2.colorSpace = T2.SRGBColorSpace;
      const mat = new T2.MeshLambertMaterial({ map: map2, side: T2.DoubleSide, alphaTest: 0.42 });
      mat.onBeforeCompile = (s2) => {
        s2.uniforms.gust = clock;
        s2.vertexShader = "uniform float gust;\n" + s2.vertexShader.replace("#include <project_vertex>", `
   vec4 mvPosition=instanceMatrix*vec4(transformed,1.);
   mvPosition.x+=uv.y*uv.y*(.048*sin(dot(mvPosition.xz,vec2(.86,.43))-gust*1.76)+.016*cos(gust*3.+mvPosition.z*4.));
   mvPosition=modelViewMatrix*mvPosition;gl_Position=projectionMatrix*mvPosition;`);
        s2.fragmentShader = s2.fragmentShader.replace("#include <opaque_fragment>", `
    outgoingLight=outgoingLight*.61+diffuseColor.rgb*.42;
    #include <opaque_fragment>`);
      };
      return mat;
    }
    const stalks = new T2.BufferGeometry(), pts = [], shades = [], idx = [];
    for (let i2 = 0; i2 < 23; i2++) {
      const a2 = i2 * 2.4, r3 = 0.37 * Math.sqrt(HSH(i2, 71)), x2 = r3 * Math.sin(a2), z2 = r3 * Math.cos(a2);
      const h2 = (0.61 + HSH(i2, 72) * 0.44) * (1 - r3 * 0.97), w2 = 0.016 + 0.028 * HSH(i2, 73), rot = i2 * 4.13;
      const dx = w2 * Math.cos(rot), dz = w2 * Math.sin(rot), b2 = pts.length / 3, lit = 0.78 + 0.38 * HSH(i2, 74);
      pts.push(x2 - dx, -0.12, z2 - dz, x2 + dx, -0.12, z2 + dz, x2 * 1.14 - dx * 0.63, h2 * 0.61, z2 * 1.14 - dz * 0.63, x2 * 1.14 + dx * 0.63, h2 * 0.61, z2 * 1.14 + dz * 0.63, x2 * 1.51 + 0.055, h2, z2 * 1.51);
      shades.push(0.19, 0.28, 0.14, 0.19, 0.28, 0.14, 0.58 * lit, 0.79 * lit, 0.43, 0.58 * lit, 0.79 * lit, 0.43, 1, 1, 0.71);
      idx.push(b2, b2 + 2, b2 + 1, b2 + 1, b2 + 2, b2 + 3, b2 + 2, b2 + 4, b2 + 3);
    }
    stalks.setAttribute("position", new T2.Float32BufferAttribute(pts, 3));
    stalks.setAttribute("color", new T2.Float32BufferAttribute(shades, 3));
    stalks.setIndex(idx);
    stalks.computeVertexNormals();
    const herb = new T2.MeshLambertMaterial({ vertexColors: true, side: T2.DoubleSide });
    herb.onBeforeCompile = (s2) => {
      s2.uniforms.gust = clock;
      s2.vertexShader = "uniform float gust;\n" + s2.vertexShader.replace("#include <project_vertex>", `
  vec4 mvPosition=instanceMatrix*vec4(transformed,1.);
  mvPosition.x+=position.y*position.y*.078*sin(mvPosition.x*.94+mvPosition.z*.5-gust*1.76);
  mvPosition=modelViewMatrix*mvPosition;gl_Position=projectionMatrix*mvPosition;`);
      s2.fragmentShader = s2.fragmentShader.replace("#include <opaque_fragment>", `
  outgoingLight=outgoingLight*.57+diffuseColor.rgb*.47;
  #include <opaque_fragment>`);
    };
    const tufts = [null, meadowTexture(1), meadowTexture(2)], petal = new T2.SphereGeometry(1, 6, 3), debris = new T2.MeshLambertMaterial();
    const meadow = new T2.PlaneGeometry(1, 1, 1, 2).translate(0, 0.5, 0);

Object.assign(geo,shapes,{stalks,meadow,petal});
const moss=rockMat.clone();moss.vertexColors=true;moss.normalScale.setScalar(.85);patina(moss);
const bark=new T.MeshStandardMaterial({...timber,vertexColors:true,roughness:.96});
const bucket=(x,z)=>Math.floor(x/20)+':'+Math.floor(z/20);

    function add(k2, material, c2, x2, y2, z2, w2, h2, d2, ry = 0, rx = 0, rz = 0) {
      if(material===plankMat && h2>Math.max(w2,d2))material=upright;
      const key = (k2==='stalks'||k2==='meadow'||k2==='petal'?Math.floor(x2/10)+':'+Math.floor(z2/10):bucket(x2,z2)) + ":" + k2 + ":" + material.id;
      if (!parts.has(key)) parts.set(key, { k: k2, material, rows: [] });
      temp.rotation.set(rx,ry,rz,k2==='frond'?'YXZ':'XYZ');
      temp.position.set(x2, y2, z2);
      temp.scale.set(w2, h2, d2);
      temp.updateMatrix();
      parts.get(key).rows.push([temp.matrix.clone(), new T2.Color(c2)]);
      visual.props++;
      if (k2 === "blade") visual.crops++;
    }
    function beam2(k2, mat, c2, a2, b2, w2, d2 = w2) {
      const v2 = tvec.fromArray(b2).sub(qvec.fromArray(a2)), ll2 = v2.length();
      const x2 = (a2[0] + b2[0]) / 2, y2 = (a2[1] + b2[1]) / 2, z2 = (a2[2] + b2[2]) / 2, key = bucket(x2, z2) + ":" + k2 + ":" + mat.id;
      if (!parts.has(key)) parts.set(key, { k: k2, material: mat, rows: [] });
      temp.position.set(x2, y2, z2);
      temp.quaternion.setFromUnitVectors(up, v2.normalize());
      temp.scale.set(w2, ll2, d2);
      temp.updateMatrix();
      parts.get(key).rows.push([temp.matrix.clone(), new T2.Color(c2)]);
      visual.props++;
    }
    function bunch(x2, z2, baseY, grain, weight = 1) {
      let [X2, Z2] = loc(x2, z2), g2 = HSH(x2, z2), section = 2 * Math.PI * g2;
      for (let i2 = 0; i2 < 5; i2++) {
        const a2 = section + i2 * 2.41, h2 = (0.36 + HSH(x2 + i2, z2) * 0.34) * weight, t2 = 0.081 * weight;
        add("blade", leavesMat, color(rice, x2 + i2, z2), X2 + 0.06 * Math.sin(a2), baseY, Z2 + 0.06 * Math.cos(a2), t2, h2, t2, a2, i2 % 2 ? 0.32 : -0.32, 0.3 * Math.sin(a2));
      }
      if (grain) {
        const h2 = (0.67 + g2 * 0.18) * weight;
        beam2("wood", smoothMat, 8231489, [X2, baseY, Z2], [X2 + 0.05, baseY + h2, Z2 + 0.1], 0.017 * weight);
        for (let j2 = 0; j2 < 4; j2++) add("orb", smoothMat, j2 === 3 ? 14339963 : 11516009, X2 + 0.047 + j2 * 0.018, baseY + h2 - 0.018 - j2 * 0.054, Z2 + 0.095, 0.034 * weight, 0.05 * weight, 0.03 * weight, 0, 0, -0.32);
      }
    }
    function foliagePaint(type) {
      const canvas = document.createElement("canvas");
      canvas.width = canvas.height = 512;
      const c2 = canvas.getContext("2d");
      let n2 = 0;
      const rnd = () => HSH(++n2, 18.3);
      function leaf2(x2, y2, angle, len, width, L2) {
        c2.save();
        c2.translate(x2, y2);
        c2.rotate(angle);
        const shade2 = (l2) => "rgb(" + [249, 255, 237].map((v2) => Math.min(255, Math.round(v2 * l2))).join(",") + ")";
        c2.fillStyle = shade2(L2);
        c2.beginPath();
        c2.moveTo(0, 0);
        c2.bezierCurveTo(0.26 * len, -width, 0.72 * len, -0.41 * width, len, -2);
        c2.quadraticCurveTo(len * 0.52, width, 0, 0);
        c2.fill();
        c2.fillStyle = shade2(L2 * 0.78);
        c2.beginPath();
        c2.moveTo(0, 0);
        c2.quadraticCurveTo(0.47 * len, -0.11 * width, len, -2);
        c2.quadraticCurveTo(len * 0.52, width, 0, 0);
        c2.fill();
        c2.restore();
      }
      if (type === "fern" || type === "lace") {
        for (let j2 = 0; j2 < (type === "fern" ? 1 : 7); j2++) {
          const start = type === "fern" ? 256 : 65 + j2 * 61, len = type === "fern" ? 460 : 265 + 190 * rnd(), bend = rnd() * 55 - 26;
          c2.lineWidth = 4;
          c2.strokeStyle = "#c9cfad";
          c2.beginPath();
          c2.moveTo(start, 507);
          c2.lineTo(start + bend, 507 - len);
          c2.stroke();
          for (let i2 = 1; i2 <= 18; i2++) for (const side of [-1, 1]) {
            const t2 = i2 / 19, l2 = (type === "fern" ? 203 : 54) * Math.pow(1 - t2, 0.56) * (0.75 + 0.33 * rnd());
            leaf2(start + t2 * bend, 507 - t2 * len + side * 4, -1.57 + side * (1.12 - 0.48 * t2), l2, Math.min(l2 * 0.44, type === "fern" ? 35 : 23), 0.57 + 0.38 * t2 + 0.16 * rnd());
          }
        }
      } else {
        for (let j2 = 0; j2 < 39; j2++) {
          const a2 = 2.4 * j2, r3 = Math.sqrt(rnd()), x2 = 256 + 169 * r3 * Math.cos(a2), y2 = 254 + 163 * r3 * Math.sin(a2);
          for (let i2 = 0; i2 < 7; i2++) leaf2(x2 + 32 * rnd() - 16, y2 + 26 * rnd() - 13, a2 + 2.4 * i2, 28 + 44 * rnd(), 19 + 24 * rnd(), 0.49 + 0.44 * (1 - y2 / 512) + 0.29 * rnd());
        }
      }
      const tex = new T2.CanvasTexture(canvas);
      tex.colorSpace = T2.SRGBColorSpace;
      const mat = new T2.MeshLambertMaterial({ map: tex, alphaTest: 0.32, side: T2.DoubleSide });
      mat.onBeforeCompile = (s2) => {
        s2.uniforms.swayTime = clock;
        s2.vertexShader = "uniform float swayTime;\n" + s2.vertexShader.replace("#include <project_vertex>", `
    vec4 mvPosition=instanceMatrix*vec4(transformed,1.);
    float drift=sin(mvPosition.x*.83+mvPosition.z*.46+swayTime*1.35);
    mvPosition.x+=uv.y*uv.y*(.063*drift+.024*sin(swayTime*2.7+mvPosition.z));
    mvPosition=modelViewMatrix*mvPosition;gl_Position=projectionMatrix*mvPosition;`);
        s2.fragmentShader = s2.fragmentShader.replace("#include <opaque_fragment>", `
    vec3 sunRay=mat3(viewMatrix)*normalize(vec3(-18.,17.,11.));
    float warm=pow(max(0.,dot(-normalize(vViewPosition),sunRay)),3.);
    outgoingLight=outgoingLight*.56+diffuseColor.rgb*(vec3(.59,.59,.56)+vec3(.69,.45,.17)*warm);
    #include <opaque_fragment>`);
      };
      return mat;
    }
    const fan = foliagePaint("crown"), lace = foliagePaint("lace"), fern = foliagePaint("fern");
    const spray = new T2.PlaneGeometry(1, 1, 2, 2), frond = new T2.PlaneGeometry(1, 1, 1, 5).translate(0, 0.5, 0);
    for (const g2 of [spray, frond]) {
      const p3 = g2.attributes.position;
      for (let i2 = 0; i2 < p3.count; i2++) {
        const u2 = p3.getX(i2), v2 = p3.getY(i2);
        p3.setZ(i2, g2 === spray ? -0.46 * (u2 * u2 + v2 * v2) : v2 * v2 * 0.53);
      }
      g2.computeVertexNormals();
    }
    geo.spray=spray;geo.frond=frond;
    const upright=plankMat.clone();
    upright.onBeforeCompile=s=>{
      s.vertexShader=s.vertexShader.replace('#include <uv_vertex>',`
      #include <uv_vertex>
      vec2 timberUV=vec2(uv.y,uv.x);
      vMapUv=timberUV;vNormalMapUv=timberUV;vRoughnessMapUv=timberUV;`);
    };
    const barkMat=bark;
    barkMat.normalScale.set(.88,.88);
    function tree2(x2, z2, size, pink) {
      const px2 = x2 * U3, pz2 = z2 * U3, y2 = top(x2, z2), bark = 0x805034;
      const palette = pink ? [11161715, 12674183, 14976412, 16099758, 16762810] : [3235404, 4159579, 5802065, 7840348, 10073193];
      const lean = (HSH(x2, z2) - 0.35) * 0.66;
      const at2 = (xx, yy, zz) => [px2 + xx * size, y2 + yy * size, pz2 + zz * size];
      beam2("bole", barkMat, bark, at2(0, -0.2, 0), at2(lean, 3.04, 0), 0.48 * size);
      for (let i2 = 0; i2 < 5; i2++) {
        const a2 = i2 * 2.4 + x2 * 0.4, r3 = 0.86 + HSH(x2 + i2, z2) * 0.84, xx = Math.sin(a2) * r3, zz = Math.cos(a2) * r3, yy = 3.2 + HSH(z2, i2) * 1.2;
        beam2("limb", barkMat, bark, at2(lean * 0.53, 1.44 + i2 * 0.2, 0), at2(xx, yy, zz), 0.18 * size);
        beam2("root", barkMat, 0x735037, at2(0, 0.35, 0), at2(xx * 0.54, -0.055, zz * 0.54), 0.18 * size);
        for (let j2 = 0; j2 < (phone?3:4); j2++) {
          const [X2, Y2, Z2] = at2(xx + (HSH(x2 + i2, j2) - 0.5) * 1.23, yy + (HSH(z2 + j2, i2) - 0.5) * 1, zz + (HSH(j2, x2 + z2) - 0.5) * 1.27), w2 = (0.68 + HSH(i2 + j2, x2) * 0.5) * size;

          const hue=new T.Color(color(palette,x2+i2+j2,z2)).lerp(new T.Color(pink?0xffb2cc:0x9ac35b),.22);
          const w=w2*1.13;
          beam2('limb',barkMat,bark,at2(xx,yy,zz),[X2,Y2,Z2],.046*size);
          for(let k=0;k<4;k++){
            const angle=k*2.4+X2+Z2,rad=k===3?.06:.41*w;
            add('spray',fan,hue.clone().multiplyScalar(.86+k*.145),X2+Math.sin(angle)*rad,Y2+(k-1.45)*.24*w,Z2+Math.cos(angle)*rad,w*1.94,w*1.48,w,angle,-.23-k*.37,.43*Math.sin(k+X2));
          }
          if(!pink&&j2===0&&HSH(x2,z2+4)<.42)
            for(let k=0;k<3;k++) add('frond',lace,hue,X2+.38*Math.sin(k*2),Y2,Z2+.38*Math.cos(k*2),.88*w,1.56*w,.55,k*2+X2,3.05,.14);
        }
      }
      for(let k=0;k<4;k++){
        const a=k*1.58+x2;
        add('frond',fern,0x90ba5e,px2+.46*size*Math.sin(a),y2,pz2+.46*size*Math.cos(a),.44*size,.66*size,.53*size,a,.72,0);
      }
      visual.trees++;
    }
    const lanterns=[];function lamp2(x2, z2, s2 = 1) {
      const [X2, Z2] = loc(x2, z2), y2 = top(x2, z2), B2 = (k2, mat, c2, a2, b2, d2, w2, h2, l2) => add(k2, mat, c2, X2 + a2 * s2, y2 + b2 * s2, Z2 + d2 * s2, w2 * s2, h2 * s2, l2 * s2);
      B2("slab", rockMat, 7634805, 0, 0.07, 0, 0.29, 0.21, 0.28);
      B2("box", plankMat, ink2, 0, 0.76, 0, 0.2, 1.49, 0.2);
      B2("box", smoothMat, bronze2, 0, 1.49, 0, 0.47, 0.12, 0.43);
      lanterns.push(new T.Vector3(X2,y2+1.76*s2,Z2));B2("box", emissive, 16767892, 0, 1.76, 0, 0.33, 0.44, 0.32);
      B2("stone", smoothMat, teal, 0, 2.035, 0, 0.38, 0.16, 0.36);
      for (const a2 of [-1, 1]) for (const b2 of [-1, 1]) B2("box", plankMat, 6573379, a2 * 0.175, 1.76, b2 * 0.169, 0.045, 0.48, 0.045);
      B2("orb", smoothMat, bronze2, 0, 2.22, 0, 0.069, 0.1, 0.069);
    }
const maskPixels=new Uint8Array(cols*rowsCount*4);
const biome=new T.DataTexture(maskPixels,cols,rowsCount);
biome.magFilter=biome.minFilter=T.LinearFilter;
function paint(x,z,kind) {
 const idx=((Math.floor(z)-z0)*cols+Math.floor(x)-x0)*4;
 maskPixels[idx]=kind==='path'?255:0;
 maskPixels[idx+1]=['rock','ridge','trees','house','cliff'].includes(kind)?255:0;
 maskPixels[idx+2]=kind==='grass'?255:0;
 maskPixels[idx+3]=255;
}
// Bake small grounding shadows in a single-channel world atlas.
const density=6,aw=cols*density,ah=rowsCount*density;
const shadowPixels=new Uint8Array(aw*ah);
const contactMap=new T.DataTexture(shadowPixels,aw,ah,T.RedFormat);
contactMap.minFilter=contactMap.magFilter=T.LinearFilter;
function contact(x,z,r,strength){
 const cx=(x-x0)*density,cz=(z-z0)*density,rad=Math.max(1.1,r*density);
 for(let j=Math.max(0,Math.floor(cz-rad));j<Math.min(ah,cz+rad);j++)
 for(let i=Math.max(0,Math.floor(cx-rad));i<Math.min(aw,cx+rad);i++){
   const f=Math.max(0,1-((i+.5-cx)**2+(j+.5-cz)**2)/(rad*rad));
   shadowPixels[j*aw+i]=Math.max(shadowPixels[j*aw+i],Math.round(255*strength*f*f));
 }
}

function blendGround(mat){
 mat.onBeforeCompile=shader=>{
  shader.uniforms.groundAO={value:contactMap};shader.uniforms.islandMap={value:biome};
  shader.vertexShader='varying vec3 terrainPoint;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nterrainPoint=position;');
  shader.fragmentShader='varying vec3 terrainPoint;uniform sampler2D groundAO;uniform sampler2D islandMap;\n'+shader.fragmentShader.replace('#include <color_fragment>',`
  #include <color_fragment>
  vec2 p=terrainPoint.xz;
  float a=sin(p.x*1.7+sin(p.y*2.7))*cos(p.y*2.12+p.x*.65);
  float b=sin(p.x*7.9+p.y*2.3)*sin(p.y*9.41-p.x*1.28);
  float grit=sin(p.x*126.+sin(p.y*99.))*cos(p.y*156.);
  vec2 warp=vec2(.117*a,.11*cos(p.x*3.1+p.y*4.3))+.065*b+.025*grit;
  vec2 span=vec2(${cols}.0,${rowsCount}.0);
  vec2 uv0=(p-vec2(${x0}.0,${z0}.0)+warp)/span;
  vec3 zoneData=texture2D(islandMap,uv0).rgb;
  float ao=texture2D(groundAO,(p-vec2(${x0}.0,${z0}.0))/span).r;
  float road=zoneData.r;
  for(int j=0;j<4;j++){
    vec2 axis=j<2?vec2(1.,0.):vec2(0.,1.);
    road=max(road,texture2D(islandMap,uv0+axis*(j%2==0?.48:-.48)/span).r*.87);
  }
  float track=smoothstep(.15,.68,road);
  float fleck=.5+.24*a+.14*b+.08*grit+.18*sin(p.x*.81+p.y*.55);
  vec3 earth=mix(vec3(64.,103.,54.)+fleck*vec3(62.,49.,12.),vec3(174.,128.,78.)+fleck*vec3(27.,41.,37.),track)/255.;
  earth*=.90+.20*fleck+.046*grit+.052*sin(p.x*4.3+p.y*2.7);
  vec3 shade=pow(max(earth,vec3(.01)),vec3(2.2));
  diffuseColor.rgb=mix(diffuseColor.rgb,shade*texture2D(map,p*.35).rgb,.87);
  diffuseColor.rgb*=1.-ao;
  diffuseColor.rgb*=1.-.41*zoneData.g-.16*zoneData.b-.56*track*(1.-track);

  `);
 };
 return mat;
}

const palettes=[0x78a753,0x88b267,0x81ad74,0x89a953,0x98b64b,0x74a578,0x69a778,0x94b287,0x7d9684,0x679470,0x649778,0x73995b,0x668d79,0x81a066,0x8cad78,0x83a96b,0x9ca86b,0x699986,0x60917f,0x719776,0x7b9566,0x8ca876,0x77a581,0x87a86c];
const oceanMat=waterMat.clone();
oceanMat.uniforms.clock=clock;
oceanMat.fragmentShader=oceanMat.fragmentShader.replace('float crop=vType.y','float crop=0.').replace('clamp(vType.x,0.,1.)','0.');
function surface(geometry,kind){
 const p=geometry.attributes.position;
 const uv=[],tints=[];
 const wall=kind==='wall', deck=kind==='bridge',wet=kind==='inlandWater';
 const stone=wall||kind.startsWith('stair')||['cliff','rock','ridge','ledge'].includes(kind);
 const c=new T.Color();
 for(let i=0;i<p.count;i++){
  const x=p.getX(i),z=p.getZ(i),y=p.getY(i),id=zoneAt(x,z)?.id||0;
  if(wet){uv.push(.36,id===4?1:0);continue}
  uv.push(wall?(x+z)*.27:x*(deck?.47:.21),wall?y*.32:z*(deck?2.4:.21));
  const hue=deck?0xb48353:kind==='ring'?0xc0895c:stone?(id===2?0xd4d8c6:id===8?0x8693a4:0x858d83):
    kind==='coast'?0xeac88f:kind==='stairLight'?0xc9bb9a:kind==='stairDark'?0xad9b77:(palettes[id]||palettes[0]);
  const tone=.96+.09*Math.sin(x*.73+z*.51)+.09*Math.cos(z*.39-x*.21)+.085*HSH(x,z);
  c.set(hue).multiplyScalar(tone);
  tints.push(c.r,c.g,c.b);
 }
 geometry.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
 if(wet)return waterMat;
 geometry.setAttribute('color',new T.Float32BufferAttribute(tints,3));
 const mat=new T.MeshStandardMaterial({...(stone?rock2:deck?timber:soil2),normalScale:new T.Vector2(.36,.36),roughness:.96,vertexColors:true,side:wall?T.DoubleSide:T.FrontSide});
 return stone||deck||kind==="ring"||kind==='coast'?mat:blendGround(mat);
}
function bank(x,z,high,low,dx,dz){
 const drop=high-low;
 if(drop<.22)return;
 const r=HSH(x,z),id=zoneAt(x,z)?.id;
 const stone=id===2?0xcbd6c3:color(edges,x,z);
 for(let i=0;i<2;i++){
  const off=(i-.5)*.49,u=x+.37*dx+off*dz,v=z+.37*dz+off*dx;
  const h=high+.04+HSH(u,v)*.12;
  add(i?'ledge':'bluff',moss,stone,u,(h+low)*.5,v,.35+.1*r,(h-low)*.68,.37+.05*r,r*5+i);
  if(r<.71)add('turf',moss,0x809844,u,h-.04,v,.36,.1,.33,r*3);
 }
}
function bridge(x,z,y,id){
 if(id===5||id===4)return;
 for(const [dx,dz] of [[1,0],[0,1],[-1,0],[0,-1]]){
  if(!['water','inlandWater'].includes(classify(x+dx,z+dz).kind))continue;
  const u=x+dx*.44,v=z+dz*.44;
  add('box',plankMat,0x833e28,u,y+.34,v,.13,.95,.13);
  add('box',matte,0xf0af5c,u,y+.83,v,.17,.1,.17);
  for(const a of [.28,.68])add('box',plankMat,0x9b4835,u,y+a,v,dx?.09:1.04,.105,dz?.09:1.04);
 }
}

function detail(x,z,y,id,kind){
 const r=HSH(x,z),a=HSH(z,x);
 paint(x,z,kind);
 if(kind==="bridge")bridge(x,z,y,id);
 if(['path','grass','land','meadow'].includes(kind)){
  const path=kind==='path',i=Math.floor(x),j=Math.floor(z);
  const corners=[[0,0],[0,1],[1,1],[1,0]].map(([u,v])=>top(i+u+( .5-u)*.004,j+v+(.5-v)*.004));
  const [A,B,C,D]=corners;
  const ground=(u,v)=>u<v?A+(B-A)*v+(C-B)*u:A+(D-A)*u+(C-D)*v;
  if(path){
   const count=r>.76?4:2;
   for(let k=0;k<count;k++){
    const u=.13+.74*HSH(i+k,j+.22),v=.13+.74*HSH(i+.37,j+k),h=ground(u,v);
    const slopeX=u<v?C-B:D-A,slopeZ=u<v?B-A:C-D;
    if(Math.hypot(slopeX,slopeZ)>.65)continue;
    add('slab',rockMat,color(dirt,x+k,z),i+u,h+.009,j+v,.09+.13*HSH(k,x),.026+.014*r,.095+.108*HSH(k,z),0,-Math.atan(slopeZ),Math.atan(slopeX));
   }
  }
  const adjacent=[[-1,0],[1,0],[0,-1],[0,1]].map(([dx,dz])=>classify(x+dx,z+dz).kind);
  for(let k=0;k<(phone?5:9);k++){
   const u=HSH(i+k,j+.84),v=HSH(j-k,i+.41),X=i+u,Z=j+v,g=HSH(X,Z),angle=g*6.28,h=ground(u,v);
   const patch=.5+.24*Math.sin(X*3.1+Z*2.35)+.21*Math.sin(Z*4.1-X*.98)+.1*Math.sin(X*16+Z*8);
   const dist=Math.min(...[u,1-u,v,1-v].map((d,l)=>adjacent[l]==='path'?d:2));
   if(path){
    if(g<.27)add('petal',debris,[11048560,8414020,11905419,7493442][k%4],X,h+.008,Z,.04,.016,.026,angle);
    continue;
   }
   if(dist<.27+.11*Math.sin(X*6+Z*5)||HSH(X+1,Z)>.38+patch*.82)continue;
   const flower=patch>.55&&HSH(X,Z+3)>.76;
   const height=(.13+.34*patch+.15*HSH(X+5,Z))*(dist<.47?.52:flower?1.18:1);
   const w=.41+.32*patch;
   add('stalks',herb,[10140496,7449687,11124568,11979363][k%4],X,h-.009,Z,w,height,w,angle);
   if(flower)for(let l=0;l<2;l++)add('meadow',tufts[Math.sin(X*2+Z)>0?1:2],0xffffff,X,h-.02,Z,.36+.46*patch,height*(1-l*.17),1,angle+l*1.57,-.1,.09*Math.cos(k));
  }
  if(!path&&r<.12&&adjacent.includes('path'))add('pebble',moss,0x899072,x,y+.04,z,.17+a*.22,.12+a*.19,.16+a*.16,a*6);
 }

 if(kind==='trees'||kind==='rock'||kind==='cliff'||kind==='ridge'){
  if((kind==='trees'||id&&kind==='rock'&&a<.11)&&r<.206){
   const size=(.64+a*.51)*(id>=9&&id<=13?1.26:1);
   if(id===8||id===2&&a<.39||id>=18&&a<.47){
    add('wood',barkMat,0x785038,x,y+size,z,.16,2.4*size,.16);
    for(let i=0;i<4;i++)for(let j=0;j<6;j++){
      const angle=i*2.4+j*Math.PI/3,rad=(1.19-i*.19)*size;
      add('frond',lace,[0x326852,0x428363,0x639167,0x91af74][i],x+.09*Math.sin(angle),y+(2.19+i*.63)*size,z+.09*Math.cos(angle),rad*1.64,rad*1.54,.14*size,angle,2.29+.15*Math.sin(j),0);
    }
    for(let i=0;i<4;i++)add('pine',matte,[0x204c48,0x216352,0x428066,0x709a73][i],x,y+(1.43+i*.63)*size,z,(.93-i*.15)*size,1.52*size,(.93-i*.15)*size,a);
   }else tree2(x,z,size,HSH(x+22,z)<([1,5,10,12].includes(id)?.69:id>=14?.16:.29));
  }else if(r<.61){
   const h=kind==='ridge'?1.5+r*4:kind==='trees'?.27:.36+r*.86;
   add(kind==='ridge'?'bluff':kind==='trees'?'pebble':'crag',moss,color(edges,x,z),x,y+h*.18,z,.47+a*.36,h,.5+r*.4,a*6,.08*r,.09);
  }
 
 }else if(kind==='rail'){
  add('box',plankMat,0x8c4f37,x,y+.42,z,.14,.94,.14);
  const ang=classify(x,z+1).kind==='rail'||classify(x,z-1).kind==='rail'?Math.PI/2:0;
  for(const height of [.33,.74])add('box',plankMat,0xae724d,x,y+height,z,1.04,.1,.09,ang);
  if(r>.76)lamp2(x,z,.85);
 }
}
geo.pine=new T.ConeGeometry(1,1,8);
function pools(x,z,y,q,bed){
 if(q?.id===4&&bed){
  for(let j=0;j<6;j++){
   const u=x-.34+j%3*.34,v=z-.25+Math.floor(j/3)*.5;
   bunch(u,v,y-.035,HSH(u,v)>.57,.94+.15*HSH(v,u));
   add('stalks',herb,0xf7df76,u,y-.04,v,.37,.84,.38,j*2.4);
  }
 }else if(q&&HSH(x,z)<.14&&classify(x+1,z).walk){
  bunch(x+.34,z,y-.02,false,1.16);
  if(q.id!==7)add('slab',matte,0x68a474,x,y+.018,z,.22,.025,.21);
 }
}
function lodge(id,name,x,y,z,w,d){
 const tiers=/pagoda|palace/.test(name)?3:/theatre|temple|templo|dojo/.test(name)?2:1;
 const roof=[0x29605e,0x1d6267,0x365877,0x843d35,0x406457,0x274771,0x226968,0x2d5870,0x364459][id]??(id<=13?0x28594e:id<=17?0x305877:0x68434a);
 const gold=0xe1a856,post=0x984932;
 const bar=(c,a,b,w)=>beam2('box',upright,c,a,b,w);
 let base=y;
 for(let level=0;level<tiers;level++){
  const h=level?2.18:Math.max(2.5,Math.min(w*.68,3.55));
  add('box',rockMat,0x726660,x,base+.14,z,w+.23,.42,d+.23);
  add('box',matte,0xf5dfb0,x,base+h/2,z,w,h,d);
  for(const side of [-1,1]){
   const f=z+side*(d/2+.03);
   for(const a of [-.49,-.18,.18,.49])add('box',plankMat,post,x+a*w,base+h/2,f,.16,h,.16);
   for(const a of [.31,h-.29])add('box',plankMat,post,x,base+a,f,w+.2,.16,.15);
   for(const a of [-.34,.34]){
    add('box',matte,0xffc674,x+w*a,base+h*.55,f,.24*w,h*.38,.08);
    for(let j=-2;j<=2;j++)add('box',matte,0x6a3731,x+w*(a+j*.05),base+h*.55,f+.055*side,.043,h*.4,.04);
   }
   add('box',plankMat,0x905037,x,base+h*.42,f,Math.min(1.7,w*.32),h*.84,.12);
   add('box',matte,gold,x,base+h*.42,f+.08*side,.045,h*.84,.035);
  }
  if(!level){
   for(const side of [-1,1]){
    for(const dir of [-1,1]){
     const cx=x+(w*.5-.15)*side,cz=z+(d*.5-.13)*dir;
     add('box',plankMat,0x905037,cx,base+h/2,cz,.31,h+.25,.32);
     for(const hh of [.39,h-.33])add('box',matte,gold,cx,base+hh,cz,.33,.083,.34);
    }
    const cx=x+(w*.5+.012)*side;
    for(let j=-1;j<2;j++){
     const tz=z+j*d*.27;
     add('box',matte,0xffcb78,cx,base+h*.54,tz,.04,h*.42,d*.22);
     for(let l=-2;l<=2;l++) add('box',plankMat,post,cx+.046*side,base+h*.54,tz+l*d*.053,.07,h*.45,.055);
    }
    for(const hh of [.32,h*.32,h*.76,h-.2])add('box',plankMat,post,cx,base+hh,z,.17,.12,d);
   }
  }
  base+=h;
  const half=w*.5+.67,reach=d*.5+.78,lift=Math.min(1.65,d*.32);
  for(const side of [-1,1]){
   const at=(u,v)=>[x+u*half,base+lift*(1-v)**2+.58*Math.pow(u,6)*v*v,z+side*v*reach];
   for(let j=0;j<12;j++){
    const u=(j-5.5)/6;
    for(let k=0;k<5;k++){
     const v=(k+.5)/5;
     add('box',rockMat,j%2?roof:new T.Color(roof).multiplyScalar(1.12),...at(u,v),half/6+.055,.16,reach*.29,0,side*Math.atan((2*lift*(1-v)-1.16*u**6*v)/reach),Math.atan(3.48*u**5*v*v/half));
    }
    bar(gold,at(u-1/12,1),at(u+1/12,1),.093);
   }
   for(const u of [-1,1])add('orb',emissive,0xffbb5d,...at(u,1),.135,.19,.135);
  }
  add('wood',matte,gold,x,base+lift,z,.12,w+1.6,.12,0,0,Math.PI/2);
  base+=lift*.78;w*=.7;d*=.73;
 }
}
    function willow(x,z) {
      const willow={x,z},joints=[],willowLeaf=matte;geo.oldThread=geo.wood;
      const { x: x2, z: z2 } = willow, X2 = x2 * U3, Z2 = z2 * U3, Y2 = top(x2, z2);
      const A2 = (a2, b2, c2) => [X2 + a2, Y2 + b2, Z2 + c2], bark = 6044482, inner = 7753819;
      beam2("bole", matte, bark, A2(0, -0.45, 0), A2(0.15, 2.5, 0.24), 0.83);
      beam2("crown", matte, inner, A2(0.14, 2.42, 0.23), A2(0.64, 5.75, -0.1), 0.57);
      const palette = [11096438, 12280453, 13923480, 15109290, 15901879, 16302027, 14647455];
      for (let i2 = 0; i2 < 10; i2++) {
        const a2 = 2.399 * i2 + 0.46, cx = Math.sin(a2), cz = Math.cos(a2), r3 = 2.4 + HSH(i2, 0.61) * 2.09, peak = 5.2 + HSH(i2, 0.32) * 1.62;
        const u2 = A2(cx * 0.4, 2.9 + HSH(i2, 0.21) * 1.32, cz * 0.39), v2 = A2(cx * r3 * 0.57, peak + 0.32, cz * r3 * 0.54), w2 = A2(cx * r3, peak - 0.27, cz * r3 * 0.92);
        beam2("limb", matte, bark, u2, v2, 0.24 + 0.14 * HSH(i2, 3));
        joints.push([u2, v2, 0.24 + 0.14 * HSH(i2, 3)]);
        beam2("limb", matte, inner, v2, w2, 0.19 + 0.1 * HSH(i2, 0.9));
        beam2("root", matte, bark, A2(0, 0.39, 0), A2(cx * 0.95, -0.045, cz * 0.89), 0.23);
        for (let j2 = 0; j2 < 7; j2++) {
          const t2 = 0.39 + j2 * 0.106, l2 = HSH(i2, j2 + 0.31), rr3 = r3 * t2 + (l2 - 0.5) * 0.49;
          const px2 = cx * rr3 + cz * (HSH(i2, 0.41 + j2) - 0.5) * 1.52, pz2 = cz * rr3 - cx * (HSH(i2, 0.52 + j2) - 0.5) * 1.47;
          const yy = peak + 0.63 * Math.sin(t2 * Math.PI) - 0.51 * t2;
          clusters.push([X2 + px2, Y2 + yy, Z2 + pz2, 1 + 0.32 * l2, color(palette, i2, j2), j2 < 4 ? v2 : w2, j2 >= 2 ? 1.15 + l2 * 1.72 : 0]);
          add("stone", willowLeaf, color(palette, i2, j2), X2 + px2, Y2 + yy, Z2 + pz2, 0.81 + 0.32 * l2, 0.42 + 0.31 * l2, 0.76 + 0.34 * l2, a2, 0.24 * j2, 0.18 * i2);
          if (j2 < 2) continue;
          let prev = A2(px2, yy - 0.12, pz2);
          const hang = 0.82 + l2 * 1.72 + (j2 > 4 ? 0.27 : 0);
          for (let k2 = 1; k2 <= 6; k2++) {
            const q2 = k2 / 6, dx = px2 + (cx * 0.34 + 0.13 * cz) * q2 * q2, dz = pz2 + (cz * 0.33 - 0.12 * cx) * q2 * q2, y2 = yy - hang * q2;
            const next = A2(dx, y2, dz);
            if (k2 < 4) beam2("oldThread", matte, 9327465, prev, next, 0.041);
            for (const side of [-1, 1]) {
              add("leaf", willowLeaf, color(palette, i2 + j2, k2 + side * 0.81), X2 + dx + cz * side * 0.17, Y2 + y2 + 0.03, Z2 + dz - cx * side * 0.17, 0.15 + 0.065 * l2, 0.31 - 0.13 * q2, 0.092, a2, 0.55 * side, 0.34 * side);
            }
            prev = next;
          }
        }
      }
    }
function timberDecks(spans){
    for (const [a2, b2, w2, h2, east] of spans) {
      const length = (east ? w2 : h2) * U3, width = (east ? h2 : w2) * U3, count = Math.ceil(length / 0.33);
      const mid = (east ? b2 + h2 * 0.5 : a2 + w2 * 0.5) * U3;
      for (let i2 = 0; i2 < count; i2++) {
        let f2 = (i2 + 0.5) / count, x2 = east ? a2 + w2 * f2 : a2 + w2 * 0.5, z2 = east ? b2 + h2 * 0.5 : b2 + h2 * f2, y2 = top(x2, z2);
        const variation = HSH(x2, z2);
        add("box", plankMat, color(wood2, x2, z2), x2 * U3, y2 - 0.084, z2 * U3, east ? length / count - 0.014 : width - 0.012, 0.193 + variation * 0.018, east ? width - 0.012 : length / count - 0.014, east ? 0 : Math.PI);
        if (i2 % 2 === 0) for (let s2 of [-1, 1]) {
          let d2 = s2 * (width * 0.5 - 0.34), v2 = 0.088, px2 = east ? x2 * U3 : mid + d2, pz2 = east ? mid + d2 : z2 * U3;
          add("orb", smoothMat, 5652278, px2, y2 + 3e-3, pz2, v2, 0.025, v2);
        }
      }
      for (const s2 of [-1, 1]) {
        const border = s2 * (width * 0.5 - 0.144), posts = 4, pts2 = [];
        for (let j2 = 0; j2 <= posts; j2++) {
          const f2 = j2 / posts, x2 = east ? (a2 + w2 * f2) * U3 : mid + border, z2 = east ? mid + border : (b2 + h2 * f2) * U3, y2 = top(x2 / U3, z2 / U3);
          pts2.push([x2, y2, z2]);
          add("box", plankMat, 6965309, x2, y2 + 0.5, z2, 0.263, 1.1, 0.263);
          add("box", rockMat, j2 === 0 || j2 === posts ? bronze2 : 9726289, x2, y2 + 1.079, z2, 0.33, 0.13, 0.33);
          if (j2 === 0 || j2 === posts) {
            add("box", plankMat, 5849657, x2, y2 - 0.8, z2, 0.268, 1.6, 0.268);
            add("stone", rockMat, 8227709, x2, y2 - 0.57, z2, 0.36, 0.33, 0.38);
          }
        }
        for (let j2 = 0; j2 < posts; j2++) {
          const p3 = pts2[j2], q2 = pts2[j2 + 1];
          for (const dy of [0.37, 0.83]) beam2("box", plankMat, dy > 0.5 ? 9788739 : 6834236, [p3[0], p3[1] + dy, p3[2]], [q2[0], q2[1] + dy, q2[2]], 0.145, 0.135);
          beam2("box", plankMat, 6112316, [p3[0], p3[1] - 0.23, p3[2]], [q2[0], q2[1] - 0.23, q2[2]], 0.23, 0.2);
        }
      }
    }
}
function finish(){
 const chunks=[];
 for(const {k,material,rows} of parts.values()){
  if(['bole','crag','ledge','bluff','slab','pebble','stalks'].includes(k)){
   for(const [m] of rows){
    const e=m.elements,r=Math.hypot(e[0],e[1],e[2]);
    contact(e[12],e[14],k==='bole'?1.45:k==='stalks'?.25:r*1.35+.12,k==='bole'?.52:k==='stalks'?.19:.37);
   }
  }
  const mesh=new T.InstancedMesh(geo[k],material,rows.length);
  rows.forEach(([matrix,color],i)=>{mesh.setMatrixAt(i,matrix);mesh.setColorAt(i,color)});
  mesh.castShadow=!['petal','meadow','stalks','blade','leaf','orb','oldDiamond'].includes(k);
  mesh.receiveShadow=k!=='blade';
  mesh.computeBoundingSphere();world.add(mesh);
  chunks.push([mesh,['stalks','meadow','petal'].includes(k)?(phone?12:21):k==='blade'||k==='oldDiamond'||k==='leaf'?26:72]);
 }
 contactMap.needsUpdate=true;parts.clear();
 const dust=new T.InstancedMesh(geo.leaf,new T.MeshBasicMaterial(),phone?52:112);
 dust.frustumCulled=false;world.add(dust);
 for(let i=0;i<dust.count;i++)dust.setColorAt(i,new T.Color(i%3?0xffc7ba:0xffe6a3));
 const lights=Array.from({length:2},()=>{const l=new T.PointLight(0xffad48,0,4.2,1.7);world.add(l);return l});
 let lx=Infinity,lz=Infinity;
 world.userData.step=(dt,x,y,z)=>{
  const t=clock.value+=dt;
  if(Math.hypot(x-lx,z-lz)>.8){
    lx=x;lz=z;
    const dist=p=>(x-p.x)**2+(z-p.z)**2;
    lanterns.sort((a,b)=>dist(a)-dist(b));
    lights.forEach((l,i)=>{if(lanterns[i])l.position.copy(lanterns[i])});
  }
  lights.forEach((l,i)=>l.intensity=(3.8+.16*Math.sin(3*t+i))*T.MathUtils.smoothstep(13-Math.hypot(l.position.x-x,l.position.z-z),0,6));
  for(const [mesh,far] of chunks){
   const {center,radius}=mesh.boundingSphere;
   mesh.visible=Math.hypot(center.x-x,center.z-z)<far+radius;
  }
  for(let i=0;i<dust.count;i++){
   const wrap=v=>v-26*Math.floor((v+13)/26);
   temp.position.set(x+wrap(i*73.31+t*.76-x),y+.21+((i*3.35-t*.49)%9+9)%9,z+wrap(i*171.77+Math.sin(i+t)-z));
   temp.rotation.set(i+t*1.65,t+i,i+t*.73);temp.scale.set(.034,.069,.012);temp.updateMatrix();dust.setMatrixAt(i,temp.matrix);
  }
  dust.instanceMatrix.needsUpdate=true;
 };
}
biome.needsUpdate=true;return {timberDecks,willow,paint,bank,detail,lodge,surface,pools,finish,oceanMat,lamp2,tree2};
}

