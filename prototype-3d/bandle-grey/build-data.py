"""Export authored Bandle content from a checkout for the lightweight 3D demo."""
import json
from pathlib import Path

root = Path(__file__).resolve().parents[2]
world = root / 'src/contenido/mundo'

def load(path):
    return json.loads(path.read_text())

def catalog(folder, names):
    entries = []
    for name in names:
        data = load(world / folder / f'{name}.json')
        entries.extend(data if isinstance(data, list) else [data])
    return {entry['id']: entry for entry in entries}

data = {
    'dialogues': catalog('dialogos', ['bandle-village', 'bandle-closing', 'bandle-ambient', 'bandle-routes', 'new-routes', 'campaign-recipes']),
    'actors': catalog('npcs', ['bandle-village', 'bandle-closing', 'bandle-ambient', 'new-routes', 'campaign-recipe-actors']),
    'duels': catalog('duelos', ['bandle-routes', 'gnar-cave', 'bandle-closing-kennen', 'veigar-secret']),
    'quests': {name: load(root / f'src/data/quests/{name}.json') for name in ['bandle-first-link', 'corki-first-epic', 'plans-bandle-glass-mirror']},
    'recipes': [entry for filename in ['crafting', 'catalog-equipment']
                for entry in load(root / f'src/data/recipes/{filename}.json')
                if entry['id'] in ['recipe-lost-chapter', 'recipe-bandle-glass-mirror']],
    'shop': load(root / 'src/data/shops/bandle-workshop.json')
}
data['actors'] = {key: value for key, value in data['actors'].items()
                  if value.get('mapaId', '').startswith(('bandle_', 'clearing', 'dark_forest', 'gnar_', 'portal_mountains', 'angar_corki', 'three-house'))}
data['dialogues'] = {key: value for key, value in data['dialogues'].items()
                     if not key.startswith(('ionia-', 'noxus-'))}
Path(__file__).with_name('data.mjs').write_text('export default ' + json.dumps(data, ensure_ascii=False, separators=(',', ':')) + ';\n')

tiled = root / 'public/assets/world/regions/bandle-city'
valley = load(next(tiled.rglob('Gnar_valley.tmj')))
layers = {layer['name']: layer for layer in valley['layers']}
valley_data = {key: layers[key]['data'] for key in ['Obstacles', 'Paths', 'TallGrass']}
valley_data.update(width=valley['width'], height=valley['height'])
valley_data['portals'] = {
    obj['name']: [(obj['x'] + obj['width']/2)/valley['tilewidth'],
                  (obj['y'] + obj['height']/2)/valley['tileheight']]
    for obj in layers['Portals']['objects']
}
Path(__file__).with_name('gnar-data.mjs').write_text('export default ' + json.dumps(valley_data,separators=(',', ':')) + ';\n')

zones = {}
for name in ['clearing','bandle_village','Dark_forest','angar_corki','portal_mountains']:
    tilemap = load(next(tiled.rglob(name + '.tmj')))
    layers = {l['name']:l for l in tilemap['layers']}
    zone = {k: tilemap[k] for k in ('width','height')}
    for k in ('Obstacles','Paths','TallGrass','Ledges_down','Ledges_left','Ledges_right'):
        zone[k] = [i for i,v in enumerate(layers.get(k,{}).get('data',[])) if v]
    zone['portals'] = {o['name']: [(o['x']+o['width']/2)/32,(o['y']+o['height']/2)/32]
                       for o in layers['Portals']['objects']}
    zone['pickups'] = [{**{k:o[k] for k in ('name','x','y')},
                        'gold':next((p['value'] for p in o.get('properties',[]) if p['name'] in ('quantity','gold')),None),
                       } for o in layers['Interactions']['objects']
                        if any(v in o['name'] for v in ('oro','gold','ruby','sapphire','sword','pocion'))]
    zones[name] = zone
Path(__file__).with_name('region-data.mjs').write_text('export default ' + json.dumps(zones,separators=(',', ':')) + ';\n')
