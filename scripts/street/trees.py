# Four trees, grown rather than built: the crown is filled with points and the branches grow out to reach them, as light draws a real tree.
#   python trees.py <out folder>      writes trees.bin and trees.json; one unit is the height of the tree
import numpy as np,json,sys
OUT=sys.argv[1];rng=np.random.default_rng(11);KIND=[('round',.17,.36,.44,.60),('tall',.20,.27,.46,.58),('spread',.15,.44,.38,.62),('young',.26,.25,.38,.62)]
buf=bytearray();meta=[]
def put(a):
    while len(buf)%4: buf.append(0)
    o=len(buf);buf.extend(a.tobytes());return o
for name,base,rx,rz,cz in KIND:
    P=[]
    while len(P)<1500:
        q=rng.uniform(-1,1,3);r=np.linalg.norm(q)
        if r>1 or rng.random()>.25+.75*r**2: continue
        w=1-.25*max(0,-q[2]);P.append((q[0]*rx*w,q[1]*rx*w,cz+q[2]*rz*(.93 if q[2]>0 else 1)))
    P=np.array(P);P=P[P[:,2]>base+.02];P[:,2]=np.minimum(P[:,2],1);st=.021;V=[np.zeros(3)];par=[-1];drift=rng.normal(0,.10,2)
    while V[-1][2]<base+.06: k=V[-1][2];V.append(V[-1]+st*np.array([drift[0]*np.sin(k*19),drift[1]*np.sin(k*15+1),1]));par.append(len(V)-2)
    # a few main limbs to start from, then the crown fills itself
    top=len(V)-1
    for i in range(6):
        a=i*2.4+rng.uniform(-.4,.4);p=top-rng.integers(0,4);d=np.array([np.cos(a),np.sin(a),rng.uniform(.75,1.5)]);d/=np.linalg.norm(d)
        for s in range(5): V.append(V[p]+d*st);par.append(p);p=len(V)-1
    alive=np.ones(len(P),bool)
    for it in range(75):
        A=np.array(V);Q=P[alive]
        if len(Q)<8: break
        D=np.linalg.norm(Q[:,None]-A[None],axis=2);n=D.argmin(1);m=D[np.arange(len(Q)),n];ok=m<.24;new=0
        for v in np.unique(n[ok]):
            w=Q[ok&(n==v)]-A[v];g=(w/np.linalg.norm(w,axis=1)[:,None]).sum(0);g=g/(np.linalg.norm(g)+1e-9)+(A[v]-A[par[v]])/st*.35+np.array([0,0,.10])+rng.normal(0,.10,3);x=A[v]+g/np.linalg.norm(g)*st
            if np.linalg.norm(A-x,axis=1).min()<st*.45: continue
            V.append(x);par.append(int(v));new+=1
        A=np.array(V);ix=np.where(alive)[0];alive[ix[np.linalg.norm(P[ix][:,None]-A[None],axis=2).min(1)<.036]]=False
        if not new: break
    V=np.array(V);n=len(V);kids=[[] for _ in range(n)]
    for i in range(1,n): kids[par[i]].append(i)
    R=np.zeros(n);e=2.35;tip=.0009
    for i in range(n-1,-1,-1): R[i]=(sum(R[k]**e for k in kids[i])+(tip**e if not kids[i] else (tip*.35)**e))**(1/e) if True else 0
    R*=1.0;R=R/R[0]*({'spread':.024,'young':.013}.get(name,.021));R=np.maximum(R,.0008);z=V[:,2];R+=np.where(np.array([len(k) for k in kids])>=0,.011*np.exp(-z/.018)*(np.hypot(V[:,0],V[:,1])<.03),0)
    S=V.copy()                      # ease the kinks
    for _ in range(3):
        T=S.copy()
        for i in range(1,n):
            if kids[i]: b=max(kids[i],key=lambda k:R[k]);T[i]=S[i]*.5+(S[par[i]]+S[b])*.25
        S=T
    chains=[];todo=[(0,-1)]
    while todo:
        i,p=todo.pop();c=[p,i] if p>=0 else [i]
        while kids[i]:
            ks=sorted(kids[i],key=lambda k:-R[k]);todo+= [(k,i) for k in ks[1:]];i=ks[0];c.append(i)
        chains.append(c)
    chains.sort(key=lambda c:-R[c[1]])
    pos,nor,uv,col,idx=[],[],[],[],[];cut=0
    for c in chains:
        r0=R[c[1]];sides=10 if r0>.012 else 7 if r0>.006 else 5 if r0>.0028 else 3;step=1 if r0>.006 else 2;k=c[::step]
        if k[-1]!=c[-1]: k.append(c[-1])
        pt=S[k];rr=R[k].copy()
        if c[0]!=0 and len(rr)>1: rr[0]=min(rr[0],rr[1]*1.35)
        rr[-1]*=.45;t=np.gradient(pt,axis=0) if len(pt)>1 else np.array([[0,0,1.]]);t/=np.linalg.norm(t,axis=1)[:,None]+1e-9;u=np.cross(t[0],[.3,.9,.2]);u/=np.linalg.norm(u);b0=len(pos);L=0
        for j in range(len(pt)):
            if j: L+=np.linalg.norm(pt[j]-pt[j-1])
            u=u-t[j]*u.dot(t[j]);u/=np.linalg.norm(u)+1e-9;w=np.cross(t[j],u)
            for a in range(sides+1):
                h=a/sides*2*np.pi;d=u*np.cos(h)+w*np.sin(h);flute=1+(.10*np.sin(h*5+L*9)*np.exp(-pt[j][2]/.10) if r0>.012 else 0);pos.append(pt[j]+d*rr[j]*flute);nor.append(d);uv.append((round(max(1,rr[j]*90))*a/sides if r0<=.012 else 3*a/sides,L*9));col.append(1)
        for j in range(len(pt)-1):
            for a in range(sides):
                p=b0+j*(sides+1)+a;q=p+sides+1;idx+=[p,p+1,q+1,p,q+1,q]
        if r0>.0032: cut=len(idx)
    # sprays of twigs on the outer branches: bare in winter, in leaf in summer
    cen=np.array([0,0,cz-.10]);CP,CN,CU,CI,CC=[],[],[],[],[];cand=[i for i in range(n) if R[i]<.0030 and V[i][2]>base];rng.shuffle(cand);tips=[i for i in cand if not kids[i]];rest=[i for i in cand if kids[i]];take=(tips+rest)[:1700 if name!='young' else 800];rng.shuffle(take)
    for i in take:
        d=S[i]-S[par[i]];d/=np.linalg.norm(d)+1e-9;o=S[i]-cen;o/=np.linalg.norm(o)+1e-9;d=d*.8+o*.5+np.array([0,0,.12])+rng.normal(0,.22,3);d/=np.linalg.norm(d);s=np.cross(d,rng.normal(size=3));s/=np.linalg.norm(s);L=rng.uniform(.058,.100);a0=S[i]-d*L*.10;f=np.cross(s,d)*L*.12
        dep=np.linalg.norm((S[i]-[0,0,cz])/[rx,rx,rz]);shade=np.clip(.42+.6*dep**1.6,.4,1);b=len(CP)
        for x,y in((-.5,0),(.5,0),(.5,1),(-.5,1)): CP.append(a0+s*x*L+d*y*L+f*(4*(y-.5)**2-1)*.5);nn=o*.85+np.array([0,0,.35])+s*x*.5;CN.append(nn/np.linalg.norm(nn));CU.append((x+.5,y));CC.append(shade*(.9+.1*y))
        CI+=[b,b+1,b+2,b,b+2,b+3]
    def mesh(p,nr,uvs,c,ix):
        p=np.array(p,np.float32);nr=np.array(nr);y=lambda a:np.stack([a[:,0],a[:,2],-a[:,1]],1);assert len(p)<65536
        return dict(n=len(p),i=len(ix),p=put(y(p).astype('<f4')),nr=put((np.clip(np.c_[y(nr),np.zeros(len(nr))],-1,1)*127).astype('i1')),uv=put(np.array(uvs,'<f4')),c=put((np.repeat(np.array(c)[:,None],4,1)*255).astype('u1')),ix=put(np.array(ix,'<u2')))
    w=mesh(pos,nor,uv,col,idx);w['far']=cut;t=mesh(CP,CN,CU,CC,CI);meta.append(dict(name=name,wood=w,twig=t));print(name,'nodes',n,'wood tris',len(idx)//3,'far',cut//3,'sprays',len(take))
while len(buf)%4: buf.append(0)
import gzip;open(OUT+'/trees.gz','wb').write(gzip.compress(bytes(buf),9));json.dump(meta,open(OUT+'/trees.json','w'),separators=(',',':'));import os;print(os.path.getsize(OUT+'/trees.gz'))
