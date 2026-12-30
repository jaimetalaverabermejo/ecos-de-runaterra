
const ecoLocations={
 kennen:[['bandle','Montañas de los Portales','Cumbre del portal'],['main','Koeshin','Koeshin · templo y casa'],['orders','Poblado de las Órdenes','Poblado de las Órdenes'],['orders','Templo Kinkou','Templo Kinkou'],['orders','Barranco de la Sombra','Barranco de la Sombra'],['orders','Santuario del Espíritu','Santuario del Espíritu'],['reunion','Islote del Reencuentro','Islote del Reencuentro']],
 lulu:[['bandle','Ciudad de Bandle','Casa de Lulu']],
 tristana:[['bandle','Ciudad de Bandle','Casa de Tristana']],
 veigar:[['bandle','Bosque Oscuro','Casa de Veigar']],
 riven:[['main','Paso de las Cumbres','Paso de las Cumbres'],['orders','Camino de los Errantes','Camino de los Errantes']]
};
function ecoRegistryInfo(c){
 const locations=ecoLocations[c.key]||[],groups=[...new Set(locations.map(p=>p[0]))],info=append(mk('div','eco-info eco-registry-info'),title(c.name),mk('small','eco-region',c.region+' · '+c.role),append(mk('section','eco-bio'),mk('h4','','Descripción'),mk('p','','Descripción pendiente de incorporar.')));
 const block=append(mk('section','eco-locations'),mk('h4','','Zonas conocidas'),mk('small','','Encuentros registrados en la historia, no lugares de captura confirmados.'));
 const nav=mk('div','tabs eco-map-tabs'),map=mk('div','eco-mini-map'),list=mk('div','eco-location-list');
 function show(id){const view=atlasViews[id];if(!view)return;nav.replaceChildren(...groups.map(k=>button(atlasViews[k].name,()=>show(k),k===id?'active':'')));map.replaceChildren();list.replaceChildren();const img=mk('img');img.src=bundled.maps[view.asset];img.alt='Mapa de '+view.name;map.append(img);for(const [_,name,label] of locations.filter(p=>p[0]===id)){const pt=view.points.find(p=>p[0]===name);if(!pt)continue;const pin=mk('span','eco-map-pin','◆');pin.style.left=pt[2]*100+'%';pin.style.top=pt[3]*100+'%';pin.title=label;map.append(pin);list.append(mk('div','', '◇ '+label));}}
 if(groups.length){block.append(nav,map,list);show(groups[0]);}else block.append(mk('p','','Ubicaciones pendientes de confirmar.'));info.append(block);return info;
}
