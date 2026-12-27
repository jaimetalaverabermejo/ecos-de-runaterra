import {writeFileSync} from 'node:fs';
import {m,top} from '../rice-detail.mjs';

// Sample the approved JO04 3D terrain, including its authored stair and bridge profiles.
const step=.5,w=m.w*2+1,h=m.h*2+1;
const floors=Array.from({length:w*h},(_,i)=>Math.round(top((i%w)*step,Math.floor(i/w)*step)*100)/100);
const beds=m.b.map((value,i)=>value&&!m.Paths[i]&&!m.Obstacles[i]&&!m.Structures[i]?value:0);
writeFileSync(new URL('./rice-profile.mjs',import.meta.url),
  'export default '+JSON.stringify({w,h,step,floors,beds})+';\n');
