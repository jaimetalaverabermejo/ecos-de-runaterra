"""Rebuild standalone NO03 preview from current map modules.
Usage: python build-basilich-preview.py Navori_Modular.html output.html [debug]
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
 g=g.replace('let last=performance.now()', '''window.basilTest={pose(x,z,y=0,pt=.45,zm=14){if(!exploreEnv.valid(x,z))throw Error('invalid '+x+','+z);p.set(x*U,exploreEnv.top(x,z)+.103,z*U);yaw=y;pitch=pt;zoom=zm;nextExploreMap=0;frame(performance.now())},state(){return {key:exploreKey,p:p.toArray(),valid:exploreEnv?.valid(p.x/U,p.z/U),hero:!!player.asset,counts:exploreEnv?.counts}},toggle(f){basilLook(f);frame(performance.now())},step(dt){renderExplore(dt)}};let last=performance.now()''',1)
src=src[:a]+insert+g+'\n})();'+src[b:]
src=src.replace('<body data-start="rice">','<body data-start="basilich">',1)
assert '<body data-start="basilich">' in src
Path(sys.argv[2]).write_text(src)
