"""Export authored terrain, mouths, buildings and actors for the island test."""
import json,re
from pathlib import Path
here=Path(__file__).resolve().parent
repo=here.parents[1]
def read(path):return json.loads(path.read_text())
region=repo/'public/assets/world/regions/Jonia'
world=repo/'src/contenido/mundo'
atlas=read(repo/'src/data/world/regions/ionia/region-map.json')
points={int(p['id'][2:4]):p for p in atlas['points']}
tilemaps={}
for n in range(1,9):
    tilemaps[n]=read(next((region/'Zones').glob(f'JO{n:02d}*/JO{n:02d}*.tmj')))
names={points[n]['targetMapId']:n for n in tilemaps}
positions=[(55,-65),(65,-3),(54,65),(60,137),(61,223),(-20,164),(-30,7),(-25,83)]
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
    row={'id':n,'key':p['targetMapId'],'title':{4:'Camino de los Arrozales',5:'Placidium de Navori',6:'Senda del Estuario',7:'Puerto de Weh’le',8:'Paso de las Cumbres'}.get(n,p['name']),
         'width':t['width'],'height':t['height'],'position':positions[n-1]}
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
        implicit_water=(n==1 and (gid==3680 or floor==3680) or
                        n==2 and floor==3568 or n==7 and gid==66 or n==2 and gid==4717 and floor==4717)
        if implicit_water:
            cells[i]|=2
        if n==1 and gid==3680 and (cells[i]&4): cells[i]|=2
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
    if n==5 and not row['services']:
        for original in layers['Interactions']['objects']:
            if 'soraka' in original['name'].lower():
                row['services'].append({'type':'sanctuary','rect':rect(original)})
                break
    if n==3:
        for actor in read(world/'npcs/ionia-navori.json'):
            if actor.get('mapaId')==row['key'] and actor.get('servicio',{}).get('tipo')=='tienda':
                row['services'].append({'type':'shop','rect':[actor['x']/scale,actor['y']/scale,0,0]})
    if n==2:
        # Put the small house back from the landing; move the door and
        # footprint together and clear the old building-art collision.
        original=[o for o in row['collisions'] if o.get('buildingId')=='jo02_white_cliffs_house_01']
        if original:
            for i,kind in enumerate(kinds):
                x,z=i%t['width']+.5,i//t['width']+.5
                if kind==3 and 41.5<=x<=46 and 31<=z<=35.5:
                    cells[i]&=~1
            for o in original:o['rect'][1]-=1.35
            for o in row['portals']:
                if o['name']=='door_house_1':o['rect'][1]-=1.35
    if n==5:
        house_id='jo05_placidium_house_02'
        # Set the footprint into the shelf without encroaching on the nearby stair.
        original=[o for o in row['collisions'] if o.get('buildingId')==house_id]
        if original:
            for i,kind in enumerate(kinds):
                x,z=i%t['width']+.5,i//t['width']+.5
                if kind==3 and 2.5<=x<=7.5 and 75<=z<=80:
                    cells[i]&=~1
            for o in original:o['rect'][0]+=.20
            for o in row['portals']:
                if o.get('targetMap')==house_id:o['rect'][0]+=.20
    row['actors']=[]
    for map_id,by_name in actors.items():
        if map_id!=p['targetMapId'] and not map_id.startswith(p['targetMapId']+'_'):continue
        for name,a in by_name.items():
            row['actors'].append({'map':map_id,'name':name,'x':a['x']/scale,'z':a['y']/scale,
                'lines':dialogues.get(a.get('dialogoId'),[])[:7]})
    rows.append(row)
(here/'data.mjs').write_text('export default '+json.dumps(rows,ensure_ascii=False,separators=(',',':'))+';\n')
