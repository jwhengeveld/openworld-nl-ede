# welke modellen gaan mee, en welke panden vervallen daardoor (pijplijn.json: eigenpand, y = noord)
import re,sys,json; sys.path.insert(0,'werk')
from pas import *
WEG=re.compile(r'Shopfronts|TinQ|^BP |SuperTank|Esso|Texaco|Tango|Shell|TotalEnergies|Sakko|cabinet|transformer|flagpoles|Villa Brutus',re.I)
def kies():
    r=[]
    for i,m in enumerate(J):
        a,b=np.array(m['bx'][:3]),np.array(m['bx'][3:]); X,Y=fA(np.array([a[0],b[0]]),np.array([a[2],b[2]]))
        if WEG.search(m['naam']) or X.min()<-1995 or X.max()>995 or -Y.max()<-995 or -Y.min()>2995: continue
        r.append(i)
    return r
if __name__=='__main__':
    K=kies(); print(len(K),'modellen mee; niet mee:',[J[i]['naam'] for i in range(len(J)) if i not in K])
    pt=[]
    for i in K:
        a=pol(J[i],fA)
        if a is None or not J[i]['voet'] : continue
        if a.area<55 and J[i]['id'] not in('keetmolen','riedel-silos'): continue
        for k in tr.query(a):
            if g[k].intersection(a).area>.5*g[k].area: q=g[k].representative_point(); pt.append([round(q.x,2),round(q.y,2)])
    pt=[list(t) for t in sorted({tuple(p) for p in pt})]; print(len(pt),'panden vervallen')
    P='game/steden/ede/pijplijn.json'; j=json.load(open(P)) if os.path.exists(P) else {"dakNaarFoto":True,"hoogteVrij":True}
    j['eigenpand']=pt; json.dump(j,open(P,'w'),indent=1)
