"""Rebuild standalone JO05 preview using current JO04 and JO05 source modules.
Usage: python build-placidium-preview.py Navori_Modular.html output.html [debug]
Template supplies only embedded WebGL engine, original model/assets and other scenes.
"""
from pathlib import Path
import re,sys
root=Path(__file__).resolve().parent
src=Path(sys.argv[1]).read_text()
a=src.index('var $2 =');b=src.index('\n})();',a)
assert 'var heroLoading =' in src[a:b] and 'const assetTable=' in src
def body(path):
 s=path.read_text();s=re.sub(r'\bimport [^;\n]*;\s*','',s);return re.sub(r'\bexport (?=function|const)','',s)
# Both map modules have their own function scope; no accidental JO05 collision overwrite.
insert='const riceImports=(()=>{\n'
for name in ['materials','vegetation','relief','architecture']:
 insert+=body(root/f'{name}.mjs')+'\n'
insert+=body(root.parent/'rice-detail.mjs')+'\nreturn {riceSurface:jumpSurface,riceMap:m,riceInside:inside,riceTop:top,riceValid:valid,riceCanopy:canopy,riceWillow:willow,buildDetailedRice:buildRice};\n})();\n(()=>{\nconst {riceSurface,riceMap,riceInside,riceTop,riceValid,riceCanopy,riceWillow,buildDetailedRice}=riceImports;\nconst T=three_exports,cloneRig=clone;\n'
for name in ['atmosphere','ionia-preset','materials','vegetation','placidium-look','relief','ionia-roof','placidium-detail','landmarks']:
 insert+=body(root/f'{name}.mjs')+'\n'
insert+='const basilichImports=(()=>{const buildRice=buildDetailedRice;\n'+body(root/'basilich-look.mjs')+'\n'+body(root.parent/'basilich.mjs')+'\nreturn {buildBasilich};})();\n'
g=body(root.parent/'game.mjs')
g=g.replace(".load('./assets/'+name+'.png')",".load(assetTable['./assets/'+name+'.png'])").replace('await fetch(url)','await fetch(assetTable[url]||url)')
g=g.replace("import('./basilich.mjs')","Promise.resolve(basilichImports)").replace("import('./bandle.mjs')","Promise.resolve().then(()=>(init_bandle(),bandle_exports))")
if len(sys.argv)>3:
 hook="""window.pilotTest={state(){return {p:p.toArray(),valid:riceActive?riceValid(p.x/U,p.z/U):valid(p.x/U,p.z/U),riceActive,enabled:pilotEnabled,hero:!!player.asset,pilotTrees:pilotTrees.length,halls:pilotHalls.length,tiers:pilotEnv.lodges.length,cliffs:reliefFaces.length,stairs:pilotStairs.length,visual:pilotEnv.visual,gesture:gesture?.kind??null}},pose(x,z,y=.28,pt=.31,zm=14.5){if(x===undefined)visitPilot();else{place(x,z);yaw=y;pitch=pt;zoom=zm;manual=time+5;}render(0)},toggle(f){toggleLandmark(f);render(0)},visit(k){visitLandmark(k);render(0)},landmarks(){return landmarkPairs.map(({old,next})=>({pos:next.position.toArray(),visible:next.visible,old:old.visible}))},nav(){let h=2166136261;for(let z=.25;z<H;z+=.5)for(let x=.25;x<W;x+=.5)for(let v of [+free(x,z),+valid(x,z),Math.round(top(x,z)*1000),Math.round(placPass(x,z)*1000)])h=Math.imul(h^(v|0),16777619);return {h,walkable:can.reduce((a,b)=>a+b,0),links:links.reduce((a,b)=>a+b.length,0),walls:walls.length}},walkSim(n){for(let i=0;i<n;i++)motion(.08)},step(dt){riceActive?renderRice(dt):render(dt)}};\n"""
 g=g.replace('let last=performance.now()',hook+'let last=performance.now()',1)
src=src[:a]+insert+g+'\n})();'+src[b:]
src=src.replace('<body data-start="rice">','<body data-start="pilot">',1)
assert '<body data-start="pilot">' in src
Path(sys.argv[2]).write_text(src)
