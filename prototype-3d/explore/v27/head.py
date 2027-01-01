import numpy as np, struct,json
from math import *
def build(data):
 l=struct.unpack_from('<I',data,12)[0];g=json.loads(data[20:20+l]);buf=bytearray(data[28+l:])
 g['nodes']=g['nodes'][:163];g['meshes']=g['meshes'][:99]
 g['scenes'][0]['nodes']=list(range(163))
 points=[];colors=[];faces=[]
 def rgb(c):return (np.array(list(bytes.fromhex(c)))/255.)**2.2
 def point(pos,c):
  points.append(pos);colors.append(c);return len(points)-1
 def strip(a,b,flip=False):
  for i in range(len(a)):
   j=(i+1)%len(a)
   for tri in [(a[i],a[j],b[i]),(b[i],a[j],b[j])]:faces.append(tri[::-1] if flip else tri)
 def loft(rows,n=32,shape=1):
  old=None
  for y,w,front,back,col in rows:
   ring=[]
   for i in range(n):
    t=2*pi*i/n;x=sin(t);z=cos(t);u=(front-back)/2
    ring.append(point([w*copysign(abs(x)**shape,x),y,(back+front)/2+u*copysign(abs(z)**shape,z)],rgb(col)*(.86+.14*z)))
   if old:strip(old,ring)
   old=ring
 def unit(v):return v/max(.00001,np.linalg.norm(v))
 def lock(path,col,n=10,axis=(1,0,0),shine=.21):
  v=np.array(path,dtype=float);old=None
  for j,(x,y,z,w,h) in enumerate(v):
   d=unit(v[min(j+1,len(v)-1),:3]-v[max(0,j-1),:3])
   b=unit(np.cross(d,axis));a=np.cross(b,d);ring=[]
   for i in range(n):
    t=2*pi*i/n
    ring.append(point([x,y,z]+w*cos(t)*a+h*sin(t)*b,rgb(col)*(.85+shine*cos(t*2+.45)+.25*j/len(v))))
   if old:strip(old,ring)
   old=ring
 def oval(x,y,z,a,b,c,col,axis=(1,0,0)):
  lock([(x,y+b*sin(t),z,a*cos(t),c*cos(t)) for t in np.linspace(-1.57,1.57,11)],col,16,axis,.035)
 # Sculpted jaw with a short occiput. Local origin is the neck joint.
 loft([(9,7,92,77,'aa5741'),(20,41,97,5,'b56548'),(38,65,98,-12,'ce7853'),(65,80,99,-43,'df8a5e'),(88,89,97,-67,'ed986b'),(111,98,96,-98,'f5a774'),(127,99,96,-104,'ee996a'),(139,99,92,-109,'cd764f'),(152,99,96,-110,'ea9262'),(166,99,100,-108,'ffb77a'),(196,96,98,-102,'ed9968'),(225,82,80,-91,'cb775a'),(251,51,48,-55,'a9573d'),(262,1,1,-1,'a35239')],40,.83)
 # Nose bridge and tip
 loft([(86,2,106,103,'a75941'),(91,16,115,91,'be5a3f'),(98,17,125,91,'ea8b56'),(104,14,126,87,'ffb17a'),(113,11,117,86,'f4a16d'),(142,10,102,85,'de8258'),(154,2,96,91,'efa571')],18,.87)
 for s in [-1,1]:
  oval(s*11,93,115,4,2.4,2.5,'723126')
  oval(s*96,106,-5,15,28,18,'d68155')
  oval(s*107,108,-5,5,17,12,'9e4832')
  oval(s*110,102,-1,4,11,7,'e99661')
  # eyes sit on the sloping planes of the cheeks
  def line(path,col,sh=.08):lock([(s*x,y,z,w,h) for x,y,z,w,h in path],col,10,(0,1,0),sh)
  line([(13,127,94,.4,1),(24,128,94,6,3),(37,129,91,8.5,4.2),(51,131,85,6,4),(64,135,78,.2,.3)],'fff1d2')
  oval(s*34,129,95,7.6,8.4,3.8,'352121')
  oval(s*34,128,97,5.9,6.7,2.6,'b05d24')
  oval(s*34,130,99,3.7,5.8,1.6,'271822')
  oval(s*32,132,100,1.9,1.9,1.4,'fff9da')
  line([(12,129,95,.1,.1),(25,135,97,1.9,1.9),(39,137,94,2.2,2),(54,137,87,2,2),(67,138,76,.1,.1)],'431e1b')
  line([(9,140,96,1,1),(19,144,99,5,3),(38,150,96,6,4),(54,154,89,5,4),(73,151,73,.1,.3)],'49211b')
  line([(18,116,96,.1,.1),(38,114,92,1,1),(58,119,82,.1,.1)],'c0714a')
 # Short sculpted beard, restricted to lower jaw
 loft([(2,1,83,81,'371e20'),(8,28,101,49,'40201c'),(20,51,108,16,'53261f'),(38,72,109,-4,'612c20'),(58,84,102,-10,'703422'),(70,80,89,-8,'743725')],36,.8)
 oval(0,66,103,30,10,5,'b6674c')
 oval(0,68,108,24,1.7,1.6,'532a25')
 for s in [-1,1]:
  lock([(s*x,y,z,w,h) for x,y,z,w,h in [(3,82,105,4,3),(14,81,106,8,6),(24,78,103,7,6),(38,65,99,6,4),(43,53,95,.1,.1)]],'59281b',10,(0,0,1))
  lock([(s*x,y,z,w,h) for x,y,z,w,h in [(91,120,23,4,7),(85,91,25,9,13),(79,71,37,13,26),(69,53,53,16,31),(42,32,70,11,20),(22,18,87,2,4)]],'613022',12,(1,0,0))
 # Hairline wraps down behind ears, tapering into the neck
 old=None
 for t in [0,.12,.32,.55,.72,.86,1]:
  ring=[]
  for j in range(48):
   a=j*pi/24;c=cos(a);h=103+93*c+16*abs(sin(2*a))
   y=h+(274-h)*t
   r=np.interp(y,[10,40,70,120,164,201,232,255,274],[.44,.68,.88,1.02,1.07,1.07,.95,.69,.01])
   ring.append(point([103*r*sin(a),y,111*r*c-8],rgb('51251e')*(.62+t*.87)))
  if old:strip(old,ring)
  old=ring
 for s in [-1,1]:
  lock([(s*91,204,36,13,22),(s*97,169,32,12,23),(s*96,144,25,9,19),(s*92,112,23,6,10),(s*87,98,23,.3,.3)],'57251c')
  for j in range(5):
   lock([(s*83,186+j*11,57,9,10),(s*(106-j*1.8),158+j*14,1,12,25),(s*(99-j*2),142+j*14,-54,13,24),(s*(74-j*2),136+j*17,-109,1,1)],['61281b','73301f','64281c','793321'][j%4])
 for j in range(-6,7):
  x=j*15;z=abs(j)**2*1.35
  lock([(x,185,-82+z,12,14),(x,144,-113+z,18,15),(x*.94,114,-117+z,16,16),(x*.85,72+z*.55,-101+z,16,12),(x*.81,39+z*.56,-75+z*.78,12,10),(x*.68,7+z*.55+(j%3)*6,-52+z*.65,.4,.4)],['51211a','62291e','55221b'][j%3])
 for j in range(-4,5):
  x=j*19;drop=abs(j)*6+5*sin(j*1.35)
  lock([(x*.8,190,88-drop,10,6),(x*.95,224,101-drop*1.65,19,21),(x+24,265-drop,68,25,30),(x+27,282-drop,8,24,26),(x+19,271-drop,-53,24,20),(x+21,244-drop+13*(j%2),-110-7*(j%3),.2,.3)],['6a291c','853920','74311e','8e4124'][j%4],12)
 lock([(-65,225,65,12,12),(-48,232,96,23,23),(-31,211,111,14,11),(-15,177,106,.1,.2)],'873920')
 P=np.array(points);P[:,1]+=1510;P*=.001
 F=np.array(faces);V=P[F];N=np.zeros_like(P);fn=np.cross(V[:,1]-V[:,0],V[:,2]-V[:,0])
 for i in range(3):np.add.at(N,F[:,i],fn)
 N/=np.maximum(np.linalg.norm(N,axis=1)[:,None],1e-14)
 def add(a,typ='VEC3'):
  a=np.array(a,dtype='<f4' if typ=='VEC3' else '<u2');v=len(g['bufferViews']);g['bufferViews'].append(dict(buffer=0,byteOffset=len(buf),byteLength=a.nbytes));buf.extend(a.tobytes());buf.extend(bytes(-len(buf)%4))
  g['accessors'].append(dict(bufferView=v,componentType=5126 if typ=='VEC3' else 5123,count=len(a),type=typ,min=np.atleast_1d(a.min(0)).tolist(),max=np.atleast_1d(a.max(0)).tolist()))
  return len(g['accessors'])-1
 g['materials'].append(dict(name='Retrato',doubleSided=True,pbrMetallicRoughness=dict(metallicFactor=0,roughnessFactor=.88)))
 g['nodes'].append(dict(name='Retrato',mesh=len(g['meshes'])));g['scenes'][0]['nodes'].append(163)
 g['meshes'].append(dict(primitives=[dict(attributes=dict(POSITION=add(P),NORMAL=add(N),COLOR_0=add(np.clip(colors,0,1))),indices=add(F.ravel(),'SCALAR'),material=len(g['materials'])-1)]))
 g['buffers'][0]['byteLength']=len(buf)
 j=json.dumps(g,separators=(',',':')).encode();j+=b' '*(-len(j)%4)
 return struct.pack('<4sIII4s',b'glTF',2,28+len(buf)+len(j),len(j),b'JSON')+j+struct.pack('<I4s',len(buf),b'BIN\0')+buf
if __name__=='__main__':open('retrato.glb','wb').write(build(open('hero.glb','rb').read()))
