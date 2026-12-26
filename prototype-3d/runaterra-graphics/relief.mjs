// Indexed swept rock and bark profiles extracted unchanged from the approved JO04 renderer.
export function carveRelief(T,type,n,profile,seed=1){
  const pos=[],uv=[],rgb=[],index=[],tree=['bole','limb','root'].includes(type);
  profile.forEach(([h,r,value],j)=>{
   const t=h+.5;
   for(let i=0;i<=n;i++){
    const a=2*Math.PI*i/n,flute=Math.sin(a*5+seed+t*1.6),noise=Math.cos(a*3+seed)+.5*Math.sin(5*a+seed);
    let angle=a+.055*Math.sin(3*a+seed),y=h,x=0,z=0;
    let k=r*(1+.082*noise),c=value;
    if(tree){
     angle+=t*.43;k*=1+.105*flute+.034*Math.cos(9*a);
     const bend=Math.sin(t*Math.PI);
     x=bend*(type==='bole'?.27*Math.cos(4*t):type==='root'?.36:1.04);
     z=bend*(type==='bole'?.32:.39*Math.cos(4*t));
     c*=1.79+.59*flute+.27*Math.cos(11*a+.8*t);
    }else{
     y+=r*(.083*Math.cos(a+.8*seed)+.046*noise+.035*Math.sin(a*4+2*h));
     k*=1+.058*Math.cos(a*2+h*6)+.036*Math.sin(a*3+h*9);
     x=.105*h;z=.067*Math.sin(4*h);c*=1+.09*noise;
    }
    pos.push(x+k*Math.cos(angle),y,z+k*Math.sin(angle));
    uv.push(i/n,tree?t:(h+1)*.5);
    rgb.push(c*(tree?1.13:1),c,c*(tree?.83:.96));
    const b=j*(n+1)+i;
    if(i<n&&j)index.push(b-n-1,b,b+1,b-n-1,b+1,b-n);
   }
  });
  const g=new T.BufferGeometry();
  for(const [key,data,size] of [['position',pos,3],['uv',uv,2],['color',rgb,3]])g.setAttribute(key,new T.Float32BufferAttribute(data,size));
  g.setIndex(index);g.computeVertexNormals();
  const normals=g.attributes.normal;
  for(let i=0;i<normals.count;i+=n+1){
   const v=new T.Vector3().fromBufferAttribute(normals,i).add(new T.Vector3().fromBufferAttribute(normals,i+n)).normalize();
   for(const j of [i,i+n])normals.setXYZ(j,v.x,v.y,v.z)
  }
  return g
 }

export function ioniaRockProfiles(T){
return {
  ledge:carveRelief(T,'bluff',8,[[-.96,0,.44],[-.8,1,.65],[-.42,1.04,.89],[.02,.92,1],[.098,.77,.45],[.14,.94,.87],[.53,1.02,1],[.68,.78,1.13],[.73,0,1.15]],4),
  crag:carveRelief(T,'bluff',7,[[-.99,0,.4],[-.82,.91,.58],[-.48,1,.77],[-.39,.8,.49],[-.33,.99,.8],[.31,.91,1],[.66,.72,1.07],[.81,.49,1.12],[.85,0,1.12]],6),
  bluff:carveRelief(T,'bluff',9,[[-.99,0,.4],[-.87,.88,.53],[-.61,1,.75],[-.21,.93,.92],[-.14,.78,.42],[-.102,.96,.78],[.26,.91,1],[.31,.86,.63],[.37,.93,.9],[.62,.92,1],[.724,.75,1.12],[.76,.48,1.1],[.785,0,1.06]]),
  pebble:carveRelief(T,'pebble',9,[[-.88,0,.56],[-.66,.77,.71],[-.24,1,.85],[.24,.97,.99],[.65,.73,1.1],[.8,.47,1.13],[.87,0,1.14]],3),
  turf:carveRelief(T,'turf',10,[[-.85,0,.4],[-.63,.88,.56],[-.24,1.05,.89],[.28,.97,1.08],[.63,.68,1.18],[.79,0,1.2]],2),
 };
}
