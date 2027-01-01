import json,struct,numpy as np
from scipy.spatial.transform import Rotation
def read(n):
 h=open(n+'.glb','rb').read();l=struct.unpack_from('<I',h,12)[0];g=json.loads(h[20:20+l]);return g,h[28+l:]
g,h=read('shen')
def acc(i):
 a=g['accessors'][i];v=g['bufferViews'][a['bufferView']];return np.frombuffer(h,'<f',a['count']*dict(SCALAR=1,VEC3=3,VEC4=4)[a['type']],v.get('byteOffset',0)+a.get('byteOffset',0)).reshape(a['count'],-1)
def pose(a,t):
 P=[dict(n) for n in g['nodes']]
 for c in a['channels']:
  s=a['samplers'][c['sampler']];T=acc(s['input']).ravel();X=acc(s['output']);P[c['target']['node']][c['target']['path']]=[np.interp(t*.8,T,x) for x in X.T]
 p={}
 def visit(i,m=np.eye(4)):
  n=P[i];q=np.eye(4);q[:3,:3]=Rotation.from_quat(n.get('rotation',[0,0,0,1])).as_matrix()@np.diag(n.get('scale',[1]*3));q[:3,3]=n.get('translation',[0]*3);q=m@q;p[i]=q[:3,3]
  for j in n.get('children',[]):visit(j,q)
 visit(2);return p
def cycle(name):
 a=next(a for a in g['animations'] if a['name']==name)
 run=name=='Run1'
 out=[]
 for t in range(32):
  p=pose(a,t/32*(1 if run else .7878788/.8))
  def angle(i,j):
   x,y,z=p[j]-p[i];return np.arctan2(-z,-y)
  leg=angle(4,6);bend=angle(6,11)-leg
  out.append([leg,bend,angle(23,25),angle(3,41)])
 x=np.array(out); x[:,0]-=x[:,0].mean()+(0.37 if run else .20)
 x[:,2]-=x[:,2].mean();x[:,3]-=x[:,3].mean()
 return x.round(4).tolist()
print(json.dumps([cycle('Walk'),cycle('Run1')],separators=(',',':')))
