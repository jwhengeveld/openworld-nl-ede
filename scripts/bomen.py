import sys,gzip; sys.path.insert(0,'werk')
from kies import *
d=json.load(gzip.open(os.path.expanduser('bron/assets/ede-tree-types.json.gz'))); print({k:(v if not isinstance(v,(dict,list)) else type(v).__name__) for k,v in d.items()}); 
G=d['groups']; print({k:len(v)//2 for k,v in G.items()})
N=('pine','spruce','fir','larch','yew','cedar','cypress','conifer','douglas','sequoia','metasequoia','redwood','thuja','swamp'); S=('poplar','birch','alder','fastig','column'); K=('cherry','plum','apple','hawthorn','magnolia','prunus','malus','crataegus','rowan','sorbus','amelanchier','pear','fruit','small')
u=[]; tel={}
for k,v in G.items():
    vm=3 if any(q in k for q in N) else 1 if any(q in k for q in S) else 2 if any(q in k for q in K) else 0; a=np.array(v,float).reshape(-1,2)/10; X,Y=fA(a[:,0],a[:,1]); ok=(X>-2000)&(X<1000)&(Y>-3000)&(Y<1000); tel[k]=(vm,int(ok.sum()))
    u+=[[round(float(x),1),round(float(y),1),vm,0] for x,y in zip(X[ok],Y[ok])]
print(tel,len(u)); json.dump({'bron':'Bomenlijst gemeente Ede en provincie Gelderland, via rolandsmeenk/ede-in-3d','bomen':u},open('tools/bomen/ede.json','w'),separators=(',',':'),ensure_ascii=False)
