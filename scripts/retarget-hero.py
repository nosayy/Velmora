"""Bake the owner-supplied Grab3D and UAL GLBs. Requires numpy/scipy.
Usage: python scripts/retarget-hero.py hero.glb UAL1.glb UAL2.glb output.glb [poses.json]
The heroine's bind skeleton/skin is unchanged. Source rotations are transferred
in world bind space after aligning the anatomical long axes (A vs T pose).
"""
import json, struct, sys
import numpy as np
from scipy.spatial.transform import Rotation as R, Slerp

class GLB:
 def __init__(self,path):
  raw=open(path,'rb').read(); n=struct.unpack_from('<I',raw,12)[0]
  self.j=json.loads(raw[20:20+n]);self.b=bytearray(raw[28+n:])
  self.nodes=self.j['nodes'];self.names={n['name']:i for i,n in enumerate(self.nodes)}
  self.parents={c:i for i,n in enumerate(self.nodes) for c in n.get('children',[])}
  self.order=[]
  def visit(i):
   self.order.append(i)
   for c in self.nodes[i].get('children',[]):visit(c)
  for i in self.j['scenes'][self.j.get('scene',0)]['nodes']:visit(i)
  self.p=np.array([n.get('translation',[0,0,0]) for n in self.nodes],float)
  self.r=R.from_quat([n.get('rotation',[0,0,0,1]) for n in self.nodes])
  self.s=np.array([n.get('scale',[1,1,1]) for n in self.nodes])
  self.wp,self.wr,self.ws=self.world(self.p,self.r)
 def world(self,p,r):
  pos=np.zeros_like(p); rots=[None]*len(p); scales=np.ones_like(p)
  for i in self.order:
   k=self.parents.get(i)
   if k is None:pos[i]=p[i];rots[i]=r[i];scales[i]=self.s[i]
   else:pos[i]=pos[k]+rots[k].apply(p[i]*scales[k]);rots[i]=rots[k]*r[i];scales[i]=scales[k]*self.s[i]
  return pos,rots,scales
 def read(self,i):
  a=self.j['accessors'][i];v=self.j['bufferViews'][a['bufferView']]
  return np.frombuffer(self.b,dtype='<f4',count=a['count']*{'SCALAR':1,'VEC3':3,'VEC4':4}[a['type']],offset=v.get('byteOffset',0)+a.get('byteOffset',0)).reshape(a['count'],-1).copy()
 def sample(self,a,times):
  p=np.repeat(self.p[None],len(times),axis=0);q=np.repeat(self.r.as_quat()[None],len(times),axis=0)
  for c in a['channels']:
   i=c['target']['node'];path=c['target']['path'];s=a['samplers'][c['sampler']]
   if path not in ('rotation','translation'):continue
   t=self.read(s['input']).ravel();v=self.read(s['output'])
   if len(t)==1 or t[-1]==t[0]:out=np.repeat(v[:1],len(times),axis=0)
   elif path=='rotation':out=Slerp(t,R.from_quat(v))(np.clip(times,t[0],t[-1])).as_quat()
   else:out=np.stack([np.interp(times,t,v[:,i]) for i in range(3)],axis=1)
   if path=='rotation':q[:,i]=out
   else:p[:,i]=out
  return p,q
 def append(self,v,kind):
  v=np.asarray(v,dtype='<f4');self.b.extend(b'\0'*(-len(self.b)%4));o=len(self.b);self.b.extend(v.tobytes())
  vi=len(self.j['bufferViews']);self.j['bufferViews'].append({'buffer':0,'byteOffset':o,'byteLength':v.nbytes})
  a={'bufferView':vi,'componentType':5126,'count':len(v),'type':kind}
  if kind=='SCALAR':a.update(min=[float(v.min())],max=[float(v.max())])
  i=len(self.j['accessors']);self.j['accessors'].append(a);return i
 def save(self,path):
  self.j['buffers'][0]['byteLength']=len(self.b);j=json.dumps(self.j,separators=(',',':')).encode();j+=b' '*(-len(j)%4);self.b.extend(b'\0'*(-len(self.b)%4))
  open(path,'wb').write(struct.pack('<III',0x46546c67,2,28+len(j)+len(self.b))+struct.pack('<II',len(j),0x4e4f534a)+j+struct.pack('<II',len(self.b),0x004e4942)+self.b)

def align(a,b):
 a=a/np.linalg.norm(a);b=b/np.linalg.norm(b);c=np.cross(a,b);d=np.clip(a@b,-1,1)
 if np.linalg.norm(c)<1e-8:
  if d>0:return R.identity()
  c=np.cross(a,[1,0,0] if abs(a[0])<.9 else [0,1,0])
 return R.from_rotvec(c/np.linalg.norm(c)*np.arccos(d))

def duration(g,a):return max(float(g.read(s['input'])[-1,0]) for s in a['samplers'])
def find(g,n):return next(a for a in g.j['animations'] if a['name']==n)
def add(g,name,times,rot,hip):
 a={'name':name,'channels':[],'samplers':[]};ti=g.append(times,'SCALAR')
 def track(i,path,v):
  if path=='rotation':
   v=np.array(v)
   for k in range(1,len(v)):
    if v[k]@v[k-1]<0:v[k]*=-1
  oi=g.append(v,'VEC4' if path=='rotation' else 'VEC3');k=len(a['samplers'])
  a['samplers'].append({'input':ti,'output':oi,'interpolation':'LINEAR'});a['channels'].append({'sampler':k,'target':{'node':i,'path':path}})
 for i,q in rot.items():track(i,'rotation',q)
 track(g.names['Hips'],'translation',hip);g.j['animations'].append(a)

def bake(g,s,src,dst):
 a=find(s,src);times=np.linspace(0,duration(s,a),max(2,round(duration(s,a)*30)+1))
 pp,qq=s.sample(a,times);mapping={'Hips':'pelvis','Spine02':'spine_01','Spine01':'spine_02','Spine':'spine_03','neck':'neck_01','Head':'Head'}
 for L,l in [('Left','l'),('Right','r')]:
  mapping.update({L+k:v+'_'+l for k,v in [('Shoulder','clavicle'),('Arm','upperarm'),('ForeArm','lowerarm'),('Hand','hand'),('UpLeg','thigh'),('Leg','calf'),('Foot','foot'),('ToeBase','ball')]})
 pairs={g.names[k]:s.names[v] for k,v in mapping.items()}
 corrections={}
 for i,k in pairs.items():
  children=[c for c in g.nodes[i].get('children',[]) if c in pairs and s.parents.get(pairs[c])==k]
  # Spine and pelvis have multiple branches: their primary reference is up, not a limb.
  if g.nodes[i]['name'] in ('Hips','Spine','Spine01','Spine02','neck','Head'):children=[]
  correction=align(g.wp[children[0]]-g.wp[i],s.wp[pairs[children[0]]]-s.wp[k]) if children else R.identity()
  corrections[i]=s.wr[k].inv()*correction*g.wr[i]
 out={i:[] for i in pairs};hips=[]
 for p,q in zip(pp,qq):
  sp,sr,_=s.world(p,R.from_quat(q));wr={}
  for i in g.order:
   parent=wr.get(g.parents.get(i),R.identity())
   if i in pairs:
    desired=sr[pairs[i]]*corrections[i];local=parent.inv()*desired;out[i].append(local.as_quat());wr[i]=desired
   else:wr[i]=parent*g.r[i]
  h=g.p[g.names['Hips']].copy();h[1]+=(sp[s.names['pelvis'],1]-s.wp[s.names['pelvis'],1])*85
  hips.append(h)
 add(g,dst,times,out,hips)


def pose_bake(g,name,data):
 # Convert the existing collision-aware local joint poses (-Z forward) into
 # the heroine's +Z-forward skeleton. Missing library clips stay explicitly
 # procedural rather than silently swapping to a different character.
 times=np.linspace(0,data['duration'],len(data['frames']));out={};hips=[]
 n=g.names
 labels={'Hips':('pelvis','chest'),'Spine02':('pelvis','chest'),'Spine01':('pelvis','chest'),'Spine':('pelvis','chest'),'neck':('chest','head'),'Head':('chest','head')}
 child={'Hips':'Spine02','Spine02':'Spine01','Spine01':'Spine','Spine':'neck','neck':'Head','Head':'head_end'}
 for side,L in [('Left','L'),('Right','R')]:
  for part,a,b,c in [('Shoulder','chest','shoulder','Arm'),('Arm','shoulder','elbow','ForeArm'),('ForeArm','elbow','hand','Hand'),('UpLeg','hip','knee','Leg'),('Leg','knee','foot','Foot')]:
   labels[side+part]=(a if a=='chest' else a+L,b+L);child[side+part]=side+c
  labels[side+'Hand']=('elbow'+L,'hand'+L);child[side+'Hand']=None
  labels[side+'Foot']=('knee'+L,'foot'+L);child[side+'Foot']=None
 for frame in data['frames']:
  q={k:np.array(v)*[-1,1,-1] for k,v in frame.items()};wr={}
  if name in ('crawl','prone'):
   # Preserve the longitudinal swing but keep the legs near horizontal.
   for side in ('L','R'):
    q['knee'+side][1]=q['hip'+side][1]+.025
    q['foot'+side][1]=q['hip'+side][1]+.015
    q['elbow'+side][1]=max(q['elbow'+side][1],q['pelvis'][1]-.06)
    q['hand'+side][1]=max(q['hand'+side][1],q['pelvis'][1]-.07)
  for i in g.order:
   parent=wr.get(g.parents.get(i),R.identity());label=g.nodes[i]['name']
   if label in labels:
    a,b=labels[label];c=child[label]
    if c is None:
     # Keep wrist/ankle local rest rotation; it follows the parent.
     local=g.r[i];desired=parent*local
    else:
     rest=g.wp[n[c]]-g.wp[i];target=q[b]-q[a]
     desired=align(rest,target)*g.wr[i];local=parent.inv()*desired
    out.setdefault(i,[]).append(local.as_quat());wr[i]=desired
   else:wr[i]=parent*g.r[i]
  hip=g.p[n['Hips']].copy();hip[1]=(q['pelvis'][1]+(.3 if name in ('crawl','prone') else .9))*100
  hips.append(hip)
 add(g,name,times,out,hips)

def main():
 g,s,k=map(GLB,sys.argv[1:4])
 native=list(g.j['animations']);g.j['animations']=[]
 # Native locomotion was authored for this exact mesh; preserve bone rotations and vertical bob.
 for a in native:
  times=np.linspace(0,duration(g,a),max(2,round(duration(g,a)*30)+1));p,q=g.sample(a,times)
  h=g.names['Hips'];p[:,h,[0,2]]=g.p[h,[0,2]]
  add(g,a['name'],times,{i:q[:,i] for i in g.j['skins'][0]['joints']},p[:,h])
 for src,dst in [('Idle_Loop','idle'),('Jog_Fwd_Loop','jog'),('Crouch_Idle_Loop','crouchIdle'),('Crouch_Fwd_Loop','crouchWalk'),('Jump_Start','jump'),('Jump_Loop','fall'),('Swim_Fwd_Loop','swim'),('Swim_Idle_Loop','swimIdle')]:bake(g,s,src,dst)
 bake(g,k,'ClimbUp_1m','path')
 if len(sys.argv)>5:
  for name,data in json.load(open(sys.argv[5])).items():pose_bake(g,name,data)
 g.save(sys.argv[4])
if __name__=='__main__':main()
