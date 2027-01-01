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
def extract(name):
 a=next(a for a in g['animations'] if a['name']==name)
 duration=max(float(acc(s['input'])[-1,0]) for s in a['samplers'])
 out=[]
 for t in range(48):
  p=pose(a,t/48*duration/.8)
  def angles(i,j):
   x,y,z=p[j]-p[i];return [np.arctan2(-z,-y),np.arctan2(x,np.hypot(y,z))]
  d=p[41]-p[3];u=p[23]-p[24];v=p[4]-p[5];h=p[42]-p[41]
  f=[np.arctan2(d[2],d[1]),-np.arctan2(u[2],u[0]),np.arcsin(u[1]/np.linalg.norm(u)),np.arctan2(h[2],h[1]),-np.arctan2(v[2],v[0]),p[3][1],d[0]]
  for hip,knee,ankle,toe,shoulder,elbow,wrist in [(5,8,10,17,24,26,27),(4,6,11,16,23,25,28)]:
   foot=p[toe]-p[ankle]
   f+=angles(hip,knee)+angles(knee,ankle)+[np.arctan2(-foot[1],foot[2])]
   for i,j in [(shoulder,elbow),(elbow,wrist)]:
    w=p[j]-p[i];f+=list(w/np.linalg.norm(w))
  out.append(f)
 return {'name':name,'duration':duration,'frames':np.array(out).round(5).tolist()}
if __name__=='__main__':print(json.dumps([extract(n) for n in ('Idle1','Walk','Run1')],separators=(',',':')))
