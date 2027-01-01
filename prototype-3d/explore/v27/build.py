import json,base64,re
from pathlib import Path
from head import build
root=Path(__file__).parent
def read(n):return (root/n).read_text()
s=Path('Ecos_de_Runaterra_V26.html').read_text()
i=s.index('const bundled = ')+len('const bundled = ')
b,n=json.JSONDecoder().raw_decode(s[i:])
v=b['vendor']
b['hero']=base64.b64encode(build(base64.b64decode(b['hero']))).decode()
m=b['scenes']['main']['modules']['main-hero-motion']
m=m[:m.index(' const steps=')].replace('1.115,1.05,1.10','1.055,1.035,1.04').replace('Keep the face and painted insignia.','Fit the new portrait to the collar.')
m=m[:m.index('   ;(L.bends')]+'''   const v=new V(),rot=new T.Quaternion()
   ;(L.bends??=[]).push(()=>{
    for(let i=0;i<src.length;i+=3){
     const f=clamp(.5-(src[i+1]-cy)/.125,0,1)
     if(!f)continue
     rot.identity().slerp(joint.quaternion,f)
     v.fromArray(src,i).sub(joint.anchor).applyQuaternion(rot).add(joint.anchor).toArray(attr.array,i)
    }
'''+m[m.index('   attr.needsUpdate'):]
m+=read('motion.inc').replace('POSES',read('poses.json'))
for scene in b['scenes'].values():
 for a in scene['modules']:
  if a.endswith('hero-motion'):scene['modules'][a]=m
parts={k:v[k] for k in ['three','threecore','geometryutils','skeletonutils','gltfloader']}
parts['motion']=m
studio=read('studio.html').replace('MODULES26',json.dumps(parts).replace('</','<\\/')).replace('MODEL26',b['hero'])
Path('Viajero_V27.html').write_text(studio)
out=s[:i]+json.dumps(b,separators=(',',':'),ensure_ascii=False).replace('</','<\\/')+s[i+n:]
Path('Ecos_de_Runaterra_V27.html').write_text(out.replace('V26_con_notas','V27_con_notas').replace('version:26,notes','version:27,notes').replace('Notas_V26','Notas_V27'))
