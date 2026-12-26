export function textures(T,kind){
 const {min,max,sin,hypot}=Math,clamp=(a,b,c)=>Math.max(b,Math.min(c,a));
 const n=256,N=n*n,h=new Float32Array(N),al=new Uint8Array(N*4),nor=new Uint8Array(N*4),rm=new Uint8Array(N*4);
 function value(x,y){let a=Math.imul(x,99713)^Math.imul(y,46751);a=Math.imul(a^(a>>>13),1597334677);return ((a^(a>>>16))>>>0)/4294967296-.5}
 function noise(x,y,w,b=w){x*=w;y*=b;let i=Math.floor(x),j=Math.floor(y),v=x-i,u=y-j;v=v*v*(3-2*v);u=u*u*(3-2*u);let c=(i+w)%w,d=(j+b)%b,e=(c+1)%w,f=(d+1)%b;return (value(c,d)*(1-v)+value(e,d)*v)*(1-u)+(value(c,f)*(1-v)+value(e,f)*v)*u}
 for(let i=0;i<N;i++){
 let x=i%n/n,y=(i/n|0)/n,a=noise(x,y,5),b=noise(x,y,16),c=noise(x,y,48),d=value(i%n,i/n|0),v=.79+a*.17+b*.17+c*.21+d*.13,r=.85+.22*c;
 if(kind===1){
 let t=y+.08*noise(x,y,2,6)+.012*noise(x,y,5,14),g=noise(x,t,6,103),f=Math.pow(.5+.5*sin(t*100.531+3*a),7);
 let edge=min(x,1-x,y,1-y),seam=clamp(edge*75,0,1);
 v=(.86+.22*noise(x,t,4,19)+.2*g-.17*f+.07*d+.095*Math.exp(-((edge-.028)**2)*3200))*(.45+.55*seam);
 r=.61+.27*g+.2*f+.12*a;h[i]=.21*g-.17*f+.53*seam;
 }else if(kind===2){v=.8+.23*a+.32*b+.22*c+.12*d;h[i]=v*.4;r=.78+.12*c}
 else if(kind===3){v=.85+.15*a+.19*b+.09*d;h[i]=.2*noise(x,y,4,20)+.06*c;r=.39+.11*a+.09*c}
 else h[i]=a*.42+b*.4+c*.32+d*.14;
 for(let j=0;j<3;j++){al[i*4+j]=clamp(v*255,0,255);rm[i*4+j]=clamp(r*255,0,255)}
 al[i*4+3]=rm[i*4+3]=255;
 }
 for(let i=0;i<N;i++){let x=(h[i%n?i-1:i+n-1]-h[(i+1)%n?i+1:i-n+1])*2,y=(h[(i+N-n)%N]-h[(i+n)%N])*2,k=127/hypot(x,y,1);nor.set([128+x*k,128+y*k,128+k,255],i*4)}
 function tex(ar){let t=new T.DataTexture(ar,n,n);t.wrapS=t.wrapT=T.RepeatWrapping;t.magFilter=T.LinearFilter;t.minFilter=T.LinearMipmapLinearFilter;t.generateMipmaps=true;t.anisotropy=4;t.needsUpdate=true;return t}
 return {map:tex(al),normalMap:tex(nor),roughnessMap:tex(rm)}
}
