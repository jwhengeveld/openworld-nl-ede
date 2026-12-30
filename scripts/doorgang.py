"""Doorgangen onder gebouwen (uit OpenStreetMap: tunnel=building_passage) uit de driehoeken snijden, met zijwanden en een plafond."""
import json,gzip,os
import numpy as np
WEG=[r for r in json.load(gzip.open(os.path.expanduser('bron/assets/ede-map-v1.json.gz')))['roads'] if r.get('tunnelType')=='building_passage' and r['layer']<=0 and r['id'] not in('w961378352','w494663072','w494663075','w956231562','w956231563') and len(r['pts'])==4]
BR={'w274278314':10.,'w274278316':10.}
def knip(P,d):
    # deel van de veelhoek met d>=0
    U=[]
    for i in range(len(P)):
        j=(i+1)%len(P)
        if d[i]>=0: U.append(P[i])
        if (d[i]>=0)!=(d[j]>=0): U.append(P[i]+(P[j]-P[i])*(d[i]/(d[i]-d[j])))
    return np.array(U) if len(U)>2 else None
def snij(a,grondm):
    """a: n x 22 in de maat van de bron; grondm(x,z) geeft de grondhoogte in dezelfde maat"""
    for r in WEG:
        p=np.array(r['pts'],float).reshape(2,2); L=np.hypot(*(p[1]-p[0])); u=(p[1]-p[0])/L; v=np.array([-u[1],u[0]]); B=BR.get(r['id'],max(r['width'],3.4))/2; H=4.2 if r['modes'][0]&1 and r['width']>5 else 3.2 if r['modes'][0]&1 else 2.7
        t=(a[:,[0,2]]-p[0])@u; w=(a[:,[0,2]]-p[0])@v; T=t.reshape(-1,3); W=w.reshape(-1,3)
        raak=(T.max(1)>-4)&(T.min(1)<L+4)&(W.max(1)>-B)&(W.min(1)<B)
        if not raak.any(): continue
        dak=max(grondm(*p[0]),grondm(*p[1]))+H; q=a.reshape(-1,3,22); raak&=q[:,:,1].min(1)<dak
        if not raak.any(): continue
        uit=[q[~raak].reshape(-1,22)]; weg=[]
        for D in q[raak]:
            rest=D
            for f in(lambda P:(P[:,[0,2]]-p[0])@u+4,lambda P:L+4-(P[:,[0,2]]-p[0])@u,lambda P:(P[:,[0,2]]-p[0])@v+B,lambda P:B-(P[:,[0,2]]-p[0])@v,lambda P:dak-P[:,1]):
                d=f(rest); b=knip(rest,-d); rest=knip(rest,d)
                if b is not None: uit.append(np.concatenate([b[[0,i,i+1]] for i in range(1,len(b)-1)]))
                if rest is None: break
            if rest is not None: weg.append(rest)
        if weg:
            W_=np.concatenate(weg); s=(W_[:,[0,2]]-p[0])@u; s0,s1=s.min(),s.max()
            if s1-s0>1:
                bas=W_[np.argsort(W_[:,6:9].sum(1))[int(len(W_)*.7)]].copy(); bas[9:]=0; bas[9]=.9; gr=min(grondm(*p[0]),grondm(*p[1]))-.6
                def vlak(P,n):
                    R=np.repeat(bas[None],6,0)
                    for k,i in enumerate((0,1,2,0,2,3)): R[k,:3]=P[i]; R[k,3:6]=n
                    return R
                pt=lambda s,w,y:(p[0][0]+u[0]*s+v[0]*w,y,p[0][1]+u[1]*s+v[1]*w)
                for z in(-1,1): uit.append(vlak([pt(s0,z*B,gr),pt(s1,z*B,gr),pt(s1,z*B,dak),pt(s0,z*B,dak)],(-z*v[0],0,-z*v[1])))
                uit.append(vlak([pt(s0,-B,dak),pt(s1,-B,dak),pt(s1,B,dak),pt(s0,B,dak)],(0,-1,0))); print('  doorgang',r['id'],r['name'],round(s1-s0,1),'m diep')
        a=np.concatenate(uit).astype('f4')
    return a
