"""Zet de uitgelezen modellen van ede-in-3d om naar data/gebouwen.bin.gz (zie docs/HERKOMST.md)."""
import sys,gzip; sys.path.insert(0,'werk')
from kies import *
UIT='game/steden/ede/data/gebouwen.bin.gz'
WEGLATEN=set()
from doorgang import snij
GROND={'Chico Sol','Chica Salundandu','De Keetmolen','De Keetmolen (wieken)','On the Rocks','Monument voor Bombardementsslachtoffers','Maple Leafs-Polar Bearsmonument','Gedenksteen Leijdesdorff-Hoek','Boerderij De Slijpkruik','Boerderij Kalverkamp'}
s={q['naam']:q for q in json.load(open('werk/sites.json'))}
t=np.load(os.environ['NG_DATA']+'/r_terr.npy',mmap_mode='r'); H,W=t.shape
def grond(X,Y): return t[np.clip(((1000-Y)*2).astype(int),0,H-1),np.clip(((X+2000)*2).astype(int),0,W-1)]
RB=np.fromfile('werk/modellen.bin','<f4').reshape(-1,22); start=np.cumsum([0]+[m['nv'] for m in J])
b8=lambda v:np.clip(np.round(v*255),0,255).astype('u1')
def vat(i,dy):
    a=RB[start[i]:start[i+1]].copy()
    a=snij(a,lambda x,z:float(grond(*[np.array([k]) for k in fA(x,z)])[0])-22.54) if not J[i]['as'] else a
    X,Y=fA(a[:,0].astype(float),a[:,2].astype(float)); p=np.c_[X,a[:,1]+22.54+dy,-Y]; n=a[:,3:6]; c=np.clip(a[:,6:9],0,1); r=a[:,9]; k=a[:,10].astype(int); w=a[:,11:19].copy(); f=np.clip(a[:,19:22],0,1)
    # lege driehoeken eruit, en de draairichting gelijk aan de normaal
    q=p.reshape(-1,3,3); vl=np.cross(q[:,1]-q[:,0],q[:,2]-q[:,0]); ok=np.linalg.norm(vl,axis=1)>1e-5; 
    om=(vl*n.reshape(-1,3,3).sum(1)).sum(1)<0
    ix=np.arange(len(p)).reshape(-1,3); ix[om]=ix[om][:,[0,2,1]]; ix=ix[ok].ravel()
    lum=c.max(1); rood=(c[:,0]>1.22*c[:,1])&(c[:,0]>1.5*c[:,2])&(lum>.04)&(lum<.5); ny=n[:,1]
    soort=np.zeros(len(p),int); soort[(k==2)|((k==0)|(k==3))&rood&(abs(ny)<.3)]=2           # 2 baksteen
    soort[((k==0)|(k==2))&(ny>.35)&(ny<.97)]=3                                             # 3 pannen of leien
    soort[(k==0)&(ny>=.97)]=4; soort[k==4]=5; soort[k==1]=1; soort[w[:,4]>0]=1             # 4 plat dak, 5 metaal, 1 glas
    return p[ix],n[ix],c[ix],r[ix],soort[ix],w[ix],f[ix]
import shapely
def doorsnee(p,top):
    # muren om tegenaan te lopen: het model doorgesneden op een halve en een hele meter boven de grond, zodat poorten en doorgangen open blijven
    g=grond(p[:,0],-p[:,2]); q=p.reshape(-1,3,3); lij=[]
    for h in(.5,1.):
        d=(p[:,1]-g-h).reshape(-1,3); m=(d.max(1)>0)&(d.min(1)<=0)&(np.ptp(q[:,:,1],axis=1)>.25); Q,D=q[m],d[m]
        for t_,e in zip(Q,D):
            r=[t_[i]+(t_[j]-t_[i])*(e[i]/(e[i]-e[j])) for i,j in((0,1),(1,2),(2,0)) if (e[i]>0)!=(e[j]>0)]
            if len(r)==2 and np.hypot(*(r[0]-r[1])[[0,2]])>.02: lij.append(((r[0][0],r[0][2]),(r[1][0],r[1][2])))
    if not lij: return []
    u=shapely.union_all(shapely.linestrings(np.array(lij))).buffer(.18,cap_style='square',join_style='mitre',quad_segs=1); uit=[]
    u=shapely.union_all([shapely.Polygon(z.exterior) for z in shapely.get_parts(u)])
    for z in shapely.get_parts(u):
        if z.area<.15: continue
        xy=np.array(z.simplify(.22).exterior.coords); go=grond(xy[:,0],-xy[:,1])
        for a_,b_,o in zip(xy[:-1],xy[1:],go): uit.append([round(float(a_[0]),2),round(float(a_[1]),2),round(float(b_[0]),2),round(float(b_[1]),2),round(float(o)-1.5,1),round(top,1)])
    return uit
stuk={}; wiek=[]; muren=[]; lijst=[]; tot=0
for i in kies():
    m=J[i]; naam=m['naam']
    if naam in WEGLATEN: continue
    q=s.get(naam.replace(' (wieken)','')); bx=m['bx']; mx,my=fA(np.array([(bx[0]+bx[3])/2]),np.array([(bx[2]+bx[5])/2])); dy=0.
    v=vat(i,dy); tot+=len(v[0])//3
    if m['as']:
        A=m['as']; X,Y=fA(A[0],A[2]); X2,Y2=fA(A[0]+A[3],A[2]+A[5]); wiek.append((naam,v,[float(X),A[1]+22.54+dy,float(-Y),float(X2-X),A[4],float(Y-Y2)])); continue
    c=(int(np.floor(mx[0]/250)),int(np.floor(-my[0]/250))); stuk.setdefault(c,[]).append(v); lijst.append([naam,round(float(mx[0]),1),round(float(-my[0]),1),round(bx[1]+22.54+dy,1),round(bx[4]+22.54+dy,1)])
    muren+=doorsnee(v[0],bx[4]+22.54+dy)
def pak(vs,o):
    p,n,c,r,k,w,f=[np.concatenate([v[j] for v in vs]) for j in range(7)]
    P=np.round((p-o)*100); assert P.min()>=0 and P.max()<65536,(P.min(0),P.max(0))
    rec=np.zeros(len(p),[('p','<u2',3),('n','i1',3),('c','u1',4),('w','u1',4),('g','u1',4),('f','u1',4)])
    rec['p']=P; rec['n']=np.round(n*127); rec['c'][:,:3]=b8(np.sqrt(c)); rec['c'][:,3]=k*20
    glas=w[:,4]>0; rec['w']=b8(np.c_[w[:,0],w[:,1],w[:,2]*2,w[:,3]*2]); rec['g']=np.c_[np.minimum(w[:,4:6],255).astype('u1'),b8(w[:,6:8]*2)]; rec['g'][~glas]=0
    rec['f'][:,:3]=b8(np.sqrt(f)); rec['f'][:,3]=b8(r)
    u,inv=np.unique(rec,return_inverse=True); 
    eerst=np.full(len(u),len(rec)); np.minimum.at(eerst,inv,np.arange(len(rec))); vo=np.argsort(eerst); nw=np.empty(len(u),int); nw[vo]=np.arange(len(u)); return u[vo],nw[inv].astype('<u4')
kop={'versie':1,'stukken':[],'wieken':[],'muren':muren,'lijst':lijst}; dat=[]
def erbij(vs,o):
    u,ix=pak(vs,o); d=np.diff(ix.astype('<i8'),prepend=0).astype('<i4')
    dat.extend([u['p'].T.astype('<u2').tobytes(),d.tobytes()]); dat.extend(u[a].T.tobytes() for a in 'ncwgf'); return {'n':len(u),'i':len(ix),'o':[round(float(e),2) for e in o]}
# kolommen op volgorde: p (u2, x y z na elkaar), index (i4, verschillen), n, c, w, g, f
for c,vs in sorted(stuk.items()):
    al=np.concatenate([v[0] for v in vs]); kop['stukken'].append(erbij(vs,np.floor(al.min(0))-1))
for naam,v,A in wiek: k=erbij([v],np.floor(v[0].min(0))-1); k['as']=[round(e,4) for e in A]; kop['wieken'].append(k)
import struct
j=json.dumps(kop,ensure_ascii=False,separators=(',',':')).encode(); j+=b' '*(-len(j)%4)
def rond(b): return b+b'\0'*(-len(b)%4)
ruw=struct.pack('<4sI',b'EDE1',len(j))+j+b''.join(rond(x) for x in dat)
open(UIT,'wb').write(gzip.compress(ruw,9,mtime=0)); print(len(lijst),'gebouwen',tot,'driehoeken',sum(k['n'] for k in kop['stukken']),'hoekpunten',len(kop['stukken']),'stukken',len(muren),'muren',round(len(ruw)/1e6,1),'MB ->',round(os.path.getsize(UIT)/1e6,1),'MB')
json.dump(lijst,open('werk/lijst.json','w'),ensure_ascii=False)

