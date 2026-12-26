"""Rebuild standalone Placidium HTML from the approved Navori modular export.

Usage: python prototype-3d/runaterra-graphics/build-placidium-preview.py Navori_Modular.html Placidium_v2.html
The template provides the embedded WebGL engine, original models, assets and JO04/other
scene implementations. The JO04 relief extraction preserves identical geometry;
if JO04 data or geometry changes, rebuild that template before using this adapter.
"""
from pathlib import Path
import re
import sys
if len(sys.argv)!=3:
    raise SystemExit(__doc__)
root=Path(__file__).resolve().parent
src=Path(sys.argv[1]).read_text()
game=(root.parent/'game.mjs').read_text()
start=src.index('var $2 =')
end=src.index('\n})();',start)
if 'var heroLoading =' not in src[start:end] or 'const assetTable=' not in src:
    raise ValueError('Expected approved Navori modular export')
# A function scope is essential: a plain block in the non-strict standalone
# bundle leaks function declarations (notably top/free/valid) into JO04.
insert='const riceImports={riceSurface:jumpSurface,riceMap:m,riceInside:inside,riceTop:top,riceValid:valid,riceCanopy:canopy,riceWillow:willow,buildDetailedRice:buildRice};\n(()=>{\nconst {riceSurface,riceMap,riceInside,riceTop,riceValid,riceCanopy,riceWillow,buildDetailedRice}=riceImports;\nconst T=three_exports,cloneRig=clone;\n'
for name in ['atmosphere','ionia-preset','materials','vegetation','placidium-look','relief','ionia-roof','placidium-detail']:
    module=(root/f'{name}.mjs').read_text()
    module=re.sub(r'\bimport [^;\n]*;\s*','',module)
    module=re.sub(r'\bexport (?=function|const)','',module)
    insert+=module+'\n'
game=re.sub(r'\bimport [^;\n]*;\s*','',game)
game=game.replace(".load('./assets/'+name+'.png')",".load(assetTable['./assets/'+name+'.png'])").replace('await fetch(url)','await fetch(assetTable[url]||url)')
game=game.replace("import('./basilich.mjs')","Promise.resolve().then(()=>(init_basilich(),basilich_exports))").replace("import('./bandle.mjs')","Promise.resolve().then(()=>(init_bandle(),bandle_exports))")
src=src[:start]+insert+game+'\n})();'+src[end:]
src=src.replace('<body data-start="rice">','<body data-start="plac">',1)
if '<body data-start="plac">' not in src:
    raise ValueError('Unexpected start marker')
Path(sys.argv[2]).write_text(src)
