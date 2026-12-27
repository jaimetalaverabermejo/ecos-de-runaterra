"""Export authored terrain, mouths, buildings and actors for the island test."""
import json
import numpy as np
from scipy.ndimage import label, distance_transform_edt
from pathlib import Path
here=Path(__file__).resolve().parent
repo=here.parents[1]
def read(path):return json.loads(path.read_text())
region=repo/'public/assets/world/regions/Jonia'
world=repo/'src/contenido/mundo'
atlas=read(repo/'src/data/world/regions/ionia/region-map.json')
points={int(p['id'][2:4]):p for p in atlas['points']}
tilemaps={}
for n in range(9,14):
    tilemaps[n]=read(next((region/'Zones').glob(f'JO{n:02d}*/JO{n:02d}*.tmj')))
names={points[n]['targetMapId']:n for n in tilemaps}
positions=[(7,5),(33,81),(53,156),(72,236),(-43,190)]
actors={}
for file in sorted((world/'npcs').glob('ionia-*.json')):
    for a in read(file):
        if a.get('campeonId') and (a.get('mapaId') in names or any(a.get('mapaId','').startswith(k+'_') for k in names)):
            actors.setdefault(a.get('mapaId'),{}).setdefault(a['nombre'],a)
dialogues={}
for file in sorted((world/'dialogos').glob('ionia-*.json')):
    for d in read(file):
        dialogues[d['id']]=[line for node in d.get('nodos',[]) for line in node.get('lineas',[])]
rows=[]
for n,t in tilemaps.items():
    p=points[n]
    layers={l['name']:l for l in t['layers']}
    scale=t['tilewidth']
    def props(obj):return {p['name']:p['value'] for p in obj.get('properties',[])}
    def rect(o):return [o.get(k,0)/scale for k in ('x','y','width','height')]
    def with_props(o):return {'name':o['name'],'rect':rect(o),**props(o)}
    row={'id':n,'key':p['targetMapId'],'title':p['name'],
         'width':t['width'],'height':t['height'],'position':positions[n-9]}
    masks={'obstacles':'Obstacles','water':'Agua','path':'Paths','grass':'TallGrass','fence':'Vallas','down':'Ledges_down','left':'Ledges_left','right':'Ledges_right'}
    cells=[0]*(t['width']*t['height'])
    for bit,layer in enumerate(masks.values()):
        for i,v in enumerate(layers.get(layer,{}).get('data',[])):
            if v:cells[i]|=1<<bit
    # Older Jonia exteriors authored water as tiles in Ground/Obstacles.
    # Preserve the type of the obstacle rather than using its collision bit as art.
    tilesets=sorted([(j['firstgid'],j.get('name',Path(j.get('source','')).stem)) for j in t['tilesets']],reverse=True)
    def tileset(gid):
        return next((name.lower() for start,name in tilesets if gid>=start),'')
    ground=layers['Ground']['data']
    obstacles=layers.get('Obstacles',{}).get('data',[0]*len(cells))
    kinds=[]
    for i,raw in enumerate(obstacles):
        gid=raw&0x1fffffff
        floor=ground[i]&0x1fffffff
        name=tileset(gid) if gid else ''
        if n==9 and gid==66:
            cells[i]|=2
        kinds.append(1 if any(k in name for k in ('cliff','acantilado','marfil')) else
                     2 if any(k in name for k in ('threes','arbol')) else
                     3 if any(k in name for k in ('edific','monumental','santuario')) else 0)
    row['kinds']=kinds
    row['cells']=cells
    row['spawns']={o['name']:rect(o)[:2] for o in layers['Spawns']['objects']}
    row['portals']=[with_props(o) for o in layers['Portals']['objects']]
    row['collisions']=[with_props(o) for o in layers.get('Collisions',{}).get('objects',[])
                        if not props(o).get('activeFromFlag') and not props(o).get('blockedUntilFlag')]
    row['rails']=[rect(o) for o in layers.get('BridgeRails',{}).get('objects',[])]
    row['elevations']=[[*rect(o),props(o).get('level',0)] for o in layers.get('ElevationGuide',{}).get('objects',[])]
    row['services']=[]
    for layer in ('Interactions','Zones','Collisions'):
        for original in layers.get(layer,{}).get('objects',[]):
            o=with_props(original)
            if o.get('action')=='sanctuary' or 'soraka' in o['name'].lower() and layer=='Collisions':
                row['services'].append({'type':'sanctuary','rect':o['rect']})
                break
        if row['services']: break
    # Rebuild the approved plan, including its proposed level-0 basins.
    w,h=t['width'],t['height']
    E=np.full((h,w),-1)
    for x,z,a,b,level in row['elevations']:
        x,z,a,b=map(int,(x,z,a,b))
        E[max(0,z):z+b,max(0,x):x+a]=level
    if n==10:E[:]=1
    _,indices=distance_transform_edt(E<0,return_indices=True)
    fill=E[tuple(indices)]
    P=np.asarray(layers['Paths']['data']).reshape(h,w)
    gids=P&0x1fffffff
    stair=(gids>=2369)&(gids<=2374)
    flags=np.asarray(cells).reshape(h,w)
    walk=(((flags&1)==0)|(P!=0)) & ((flags&2)==0) & ~stair
    comps,_=label((E<0)&walk)
    ss,count=label(stair)
    mark=[]
    for j in range(1,count+1):
        yz,xz=np.where(ss==j);x0,y0,x1,y1=int(xz.min()),int(yz.min()),int(xz.max()+1),int(yz.max()+1)
        cx,cy=(x0+x1)/2,(y0+y1)/2
        flip=int(np.bincount((P[yz,xz]>>29).astype(int)).argmax())
        hi,lo=((cx,y0-1),(cx,y1)) if x1-x0>1 else ((x0-1,cy),(x1,cy)) if flip==5 else ((x1,cy),(x0-1,cy))
        hx,hy=np.clip(hi,[0,0],[w-1,h-1]).astype(int)
        lx,ly=np.clip(lo,[0,0],[w-1,h-1]).astype(int)
        c=comps[ly,lx]
        if E[hy,hx]==1 and E[ly,lx]<0 and c and np.count_nonzero(comps==c)>50:
            fill[comps==c]=0
        mark.append({'rect':[x0,y0,x1-x0,y1-y0],'hi':[int(hx),int(hy)],'lo':[int(lx),int(ly)]})
    row['levels']=fill.flatten().tolist()
    row['stairs']=mark
    row['actors']=[]
    for map_id,by_name in actors.items():
        if map_id!=p['targetMapId'] and not map_id.startswith(p['targetMapId']+'_'):continue
        for name,a in by_name.items():
            row['actors'].append({'map':map_id,'name':name,'x':a['x']/scale,'z':a['y']/scale,
                'lines':dialogues.get(a.get('dialogoId'),[])[:7]})
    rows.append(row)
(here/'data.mjs').write_text('export default '+json.dumps(rows,ensure_ascii=False,separators=(',',':'))+';\n')
