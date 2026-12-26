"""Rebundle the approved standalone Navori_Casa.html with extracted modules.
For this exact baseline only; fail closed if markers have changed. No assets are fetched.
"""
from pathlib import Path
import argparse
p=argparse.ArgumentParser();p.add_argument('baseline',type=Path);p.add_argument('output',type=Path);a=p.parse_args()
s=a.baseline.read_text();root=Path(__file__).parent

def mod(name):return (root/(name+'.mjs')).read_text().replace('export function ','function ',1)
def span(start,end,body):
 global s
 assert s.count(start)==1,(start,s.count(start));i=s.index(start);j=s.index(end,i);s=s[:i]+body+'\n'+s[j:]
def replace(old,new):
 global s
 assert s.count(old)==1,(old,s.count(old));s=s.replace(old,new)
span('function buildTerraceLodge(TH,unit,footprint,grain,slateMap){','\n const newLodge=',mod('architecture'))
replace('buildTerraceLodge(T2,U3,m.walls[0],plankMat.map,rockMat.map)','buildTerraceLodge(T2,U3,m.walls[0],plankMat.map,rockMat.map,{top,scene})')
span('function textures(kind2) {','const [soil2, timber, rock2]',mod('materials'))
replace('[0, 1, 2].map(textures)','[0, 1, 2].map(kind=>textures(T2,kind))')
span('const highCanopy=((TH,unit,branchGeo)=>{','const undergrowth =',mod('vegetation')+'\n const highCanopy=createHighCanopy(T2,U3,twig2,{pointTree,willow,top,HSH,forest,swaps,shapes,fern,forestBins,fork,sprig,spray,fan});')
span('function makeIonia(TH,scene,sun,renderer,height,unit,map){','function morning(env)',mod('atmosphere'))
replace('makeIonia(three_exports,riceEnv.scene,riceEnv.light,R2,top,U2,m)','makeIonia(three_exports,riceEnv.scene,riceEnv.light,R2,top,U2,m,{landmark:willow})')
a.output.write_text(s)
