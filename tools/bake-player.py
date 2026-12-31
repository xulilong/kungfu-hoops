from pathlib import Path
import numpy as np
import sys,base64,json
src=Path(sys.argv[1])
v=[];groups={}
for line in open(src/'base.obj'):
 if line.startswith('v '):v.append(list(map(float,line.split()[1:])))
 if line.startswith('g '):grp=line.split()[1];groups[grp]=[]
 if line.startswith('f '):groups[grp].append([int(s.split('/')[0])-1 for s in line.split()[1:]])
v=np.array(v)
for n,f in [('asian-male-young',1),('universal-male-young-maxmuscle-averageweight',.98)]:
 t=np.loadtxt(src/(n+'.target'));v[t[:,0].astype(int)]+=t[:,1:]*f
joints={g[6:]:v[np.unique(f)].mean(axis=0) for g,f in groups.items() if g.startswith('joint-')}
faces=np.asarray(groups['body'])
# Keep the head, shoulders, arms, hands and lower legs; clothing replaces hidden surfaces.
mid=v[faces].mean(axis=1)
x,y,z=mid.T;x=abs(x)
keep=(y>4.61)|((x>1.26)&(y>3.88))|((x>1.76)&(y>3.44))|((x>1.95)&(y>0))|((y< -1.60)&(y> -7.47))
faces=faces[keep]
idx,inv=np.unique(faces,return_inverse=True)
tris=inv.reshape(-1,4)[:,[0,1,2,0,2,3]]
verts=v[idx].copy()
def ramp(x,a,b):
 u=np.clip((x-a)/(b-a),0,1);return u*u*(3-2*u)
def ptx(v):
 x,y,z=v.T
 return np.array([x*.112,(y-4.66)*.112+.439,(z-.1)*.110-.011*ramp(y,5.4,6.34)]).T
bones=[[0,0,0],[0,.704,.031]]
for side in ['r-','l-']:
 for name in ['shoulder','elbow','hand','upper-leg','knee','ankle']:bones.append(ptx(joints[side+name]).round(5).tolist())
positions=ptx(verts)
payload=[]
for i,(a,y,z) in enumerate(verts):
 x=abs(a);s=1 if a>=0 else -1
 j=2 if a<0 else 8
 w=0; first=second=0
 if y<0:
  first=j+3;second=j+4;w=1-ramp(y,-4.22,-2.94)
 elif y>=5.32 or x<1.14:
  first=0;second=1;w=ramp(y,5.41,6.22)
 elif y>=3.78 and x<2.47:
  first=0;second=j;w=ramp(x,1.21,2.29)*(1-ramp(y,4.94,5.4))
 else:
  d=(x-3.327)*.64-(y-2.873)*.68+(z-.079)*.56
  if d<1.42:first=j;second=j+1;w=ramp(d,-.78,.81)
  else:
   first=j+1;second=j+2
   w=ramp((x-4.579)*.51-(y-1.693)*.5+(z-1.839)*.7,-.48,.35)
   # Partially flex fingers, shorten the flat bind pose to allow a ball grip.
   if z>2.48:
    q=ramp(z,2.48,3.35)
    positions[i]+=np.array([-.051*s*q,-.012*q,-.046*q])
 # Bake slight facial tint, eye socket occlusion and lip detail.
 color=np.array([1.,.99,.98])
 if y>5.8:
  shade=1-.34*np.exp(-((y-7.00)/.088)**2-((x-.31)/.26)**2)*ramp(z,1.05,1.31)
  shade-=.46*np.exp(-((y-6.384)/.085)**2-(x/.26)**4)*ramp(z,1.22,1.38)
  shade-=.22*ramp(y,6.67,7.42)*ramp(z,.47,-.53)
  color*=shade
 if y< -1 and s==1:color=np.array([.017,.047,.145])
 payload.append([first,second,round(w*255),*np.clip(np.round(color*255),0,255).astype(int)])
def binary(a,dtype):return base64.b64encode(np.array(a,dtype=dtype).tobytes()).decode('ascii')
asset=dict(p=binary(np.round(positions*20000),'<i2'),i=binary(tris,'<u2'),w=binary(payload,'u1'),b=bones)
# Compact match LOD. Collapse nearby vertices, but never mix unrelated joints.
cells=np.round(positions/np.where((positions[:,1]>.565),.013,.019)[:,None]).astype(int)
attr=np.array(payload)
cells=np.column_stack([cells, np.where(attr[:,2]>127,attr[:,1],attr[:,0])])
_,index,cluster=np.unique(cells,axis=0,return_index=True,return_inverse=True)
cluster=cluster.ravel()
small=np.column_stack([np.bincount(cluster,weights=x)/np.bincount(cluster) for x in positions.T])
ix=cluster[tris].reshape(-1,3)
ix=ix[(ix[:,0]!=ix[:,1])&(ix[:,1]!=ix[:,2])&(ix[:,2]!=ix[:,0])]
asset['lod']=dict(p=binary(np.round(small*20000),'<i2'),i=binary(ix,'<u2'),w=binary(attr[index],'u1'))
print(len(index),'match vertices',len(ix),'triangles')
Path('dist/player.js').write_text('// Derived from CC0 MakeHuman hm08, asian-male-young and universal-male-young-maxmuscle-averageweight. See MODEL.txt.\nconst athleteData='+json.dumps(asset,separators=(',',':'))+';\n')
print(len(idx),'vertices',tris.size//3,'triangles')
