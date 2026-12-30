import os,sys,json,numpy as np,shapely
sys.path.insert(0,'tools'); os.environ['STAD']='ede'
from common import bgt
from pyproj import Transformer
from shapely.strtree import STRtree
T=Transformer.from_crs(4326,28992,always_xy=True); RD=(174507,450892)
def fA(x,z):   # via lengte/breedte
    lon=5.671553+np.asarray(x)/68464.6685; lat=52.0460029-np.asarray(z)/111319.4908
    X,Y=T.transform(lon,lat); return X-RD[0],Y-RD[1]
o=T.transform(5.671553,52.0460029); print('oorsprong',o)
def fB(x,z): return np.asarray(x)+o[0]-RD[0],-np.asarray(z)+o[1]-RD[1]
p,g=bgt('pand'); g=np.array(g,dtype=object); print(len(g),'panden'); tr=STRtree(list(g))
J=json.load(open('werk/modellen.json'))
def pol(m,f):
    r=[]
    for v in m['voet']:
        q=np.array(v['o']); X,Y=f(q[:,0],q[:,1]); r.append(shapely.make_valid(shapely.Polygon(np.c_[X,Y])))
    return shapely.union_all(r) if r else None
def iou(a):
    k=tr.query(a); s=[g[i] for i in k if g[i].intersection(a).area>.4*g[i].area]
    if not s: return 0
    u=shapely.union_all(s); return u.intersection(a).area/u.union(a).area
if __name__=='__main__':
    for m in J:
        a,b=pol(m,fA),pol(m,fB)
        if a is None: continue
        A,B=iou(a),iou(b)
        print(f"{m['id']:34} {A:.2f} {B:.2f} opp {a.area:.0f}", '' if max(A,B)>.8 else '<<<')
