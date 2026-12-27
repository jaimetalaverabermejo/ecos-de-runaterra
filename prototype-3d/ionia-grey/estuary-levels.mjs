// Plan view traced against the three colours in the annotated 76 × 60 map.
// Levels are authored before meshes: the renderer and movement share this plan.
export const estuaryLevels=Object.freeze({
  heights:[0,5.05,8.35,11.65],
  terraces:[
    {name:'Terraza noroeste',level:2,points:[[0,0],[28.2,0],[29,7],[28.6,13],[27,16.3],[24.3,19.5],[21,21.5],[16,23],[7.5,22],[0,20.5]]},
    {name:'Terraza suroeste',level:2,points:[[0,41.8],[8.6,41.6],[11.3,40.5],[15.2,42.5],[19.1,44.5],[22.1,47.4],[24.1,51.2],[24.4,54.1],[23.25,56.9],[21,60],[0,60]]},
    {name:'Ribera oriental y llegada',level:2,points:[[46.5,0],[76,0],[76,33.2],[71.7,35],[65,35.8],[58.5,35],[53,33.5],[50,30.8],[48.3,27],[46.3,22.7],[44.5,17],[44.4,11],[45.5,5.8]]},
    {name:'Recinto noreste',level:3,points:[[55.1,3.8],[59,3.2],[70.7,3.2],[74.1,4.4],[76,6.6],[76,13.2],[74.2,16.4],[71.7,18.3],[61.3,18.4],[57.5,17.1],[55.2,14.7],[53.5,11.2],[52.3,9.7],[54.1,8.4]]}
  ]
});
function signedDistance(x,z,points){
  let inside=false,best=Infinity;
  for(let i=0,j=points.length-1;i<points.length;j=i++){
    const [ax,az]=points[j],[bx,bz]=points[i];
    if((az>z)!==(bz>z)&&x<(bx-ax)*(z-az)/(bz-az)+ax)inside=!inside;
    const dx=bx-ax,dz=bz-az;
    const t=Math.max(0,Math.min(1,((x-ax)*dx+(z-az)*dz)/(dx*dx+dz*dz)));
    best=Math.min(best,Math.hypot(x-ax-t*dx,z-az-t*dz));
  }
  return inside?best:-best;
}
export function estuaryLevelAt(x,z){
  return estuaryLevels.terraces.reduce((level,region)=>
    signedDistance(x,z,region.points)>=0?Math.max(level,region.level):level,1);
}
export function estuaryHeightAt(x,z,walkable){
  const [,,h2,h3]=estuaryLevels.heights,h1=estuaryLevels.heights[1];
  // Terrain owns the cliff face. Paths use a longer graded landing so the
  // two banks and the northeast enclosure can be crossed on foot.
  const halfWidth=walkable?2.45:.66;
  let second=0,third=0;
  for(const r of estuaryLevels.terraces){
    const d=signedDistance(x,z,r.points);
    const t=Math.max(0,Math.min(1,(d+halfWidth)/(halfWidth*2)));
    const grade=t*t*(3-2*t);
    if(r.level===2)second=Math.max(second,grade);
    else third=Math.max(third,grade);
  }
  return h1+(h2-h1)*second+(h3-h2)*third;
}
