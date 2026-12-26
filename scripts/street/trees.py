# Eight trees of the Pennine valleys, grown rather than built: the crown is filled with points and the branches grow out to reach them, as light draws a real tree.
#   python trees.py <out folder>      writes trees.gz and trees.json; one unit is the height of the tree
# What each looks like (outline, how the limbs leave the trunk, how the sprays hang, colour of bark and leaf) follows the Woodland Trust's and Forest Research's
# descriptions of the species. Which kind stands where is worked out in app/street/trees.js.
import numpy as np,json,sys,gzip,os,time
OUT=sys.argv[1]
# base: where the crown starts · rx, rz, cz: half width, half height and middle of the crown · thick: trunk, as a share of height · lead: a trunk that runs on up to here · up: how hard the twigs
# turn upward · kink: how crooked · e: how fast limbs thin out · droop: the sprays hang · len: length of a spray · n: how many · cell: which picture of leaves · bark, top: colour of the trunk, of the upper limbs
# leaf: its colour against the season's green (or its own colour, for evergreens: ever) · limbs: how steeply the first ones leave the trunk · full: how much of the inside is filled
KIND=[
 dict(name='sycamore',base=.17,rx=.37,rz=.43,cz=.59,thick=.021,up=.10,kink=.10,e=2.1,droop=0,len=(.064,.104),n=1500,cell=0,bark=(.62,.60,.55),top=(.50,.48,.44),leaf=(.92,1.0,.95),limbs=(.75,1.5),full=.25),
 dict(name='ash',base=.26,rx=.29,rz=.385,cz=.62,thick=.019,up=.30,kink=.08,e=2.0,droop=.10,len=(.074,.112),n=1150,cell=1,bark=(.70,.69,.63),top=(.60,.60,.54),leaf=(1.06,1.08,.95),limbs=(1.4,2.4),full=.12),
 dict(name='oak',base=.15,rx=.46,rz=.41,cz=.585,thick=.028,up=.04,kink=.24,e=2.15,droop=0,len=(.058,.094),n=1650,cell=0,bark=(.54,.50,.43),top=(.44,.41,.36),leaf=(1.02,.96,.78),limbs=(.35,1.0),full=.22),
 dict(name='birch',base=.20,rx=.19,rz=.40,cz=.60,thick=.012,lead=.95,up=.22,kink=.08,e=2.0,droop=.62,len=(.070,.120),n=1050,cell=2,bark=(1.0,.99,.94),top=(.40,.31,.29),leaf=(1.12,1.10,.80),limbs=(1.1,1.8),full=.35),
 dict(name='thorn',base=.13,rx=.43,rz=.42,cz=.57,thick=.024,up=.05,kink=.30,e=2.2,droop=0,len=(.10,.17),n=760,cell=2,bark=(.52,.48,.42),top=(.44,.40,.36),leaf=(.86,.95,.82),limbs=(.5,1.2),full=.35),
 dict(name='pine',base=.50,rx=.27,rz=.24,cz=.76,thick=.020,lead=.90,up=.12,kink=.20,e=2.2,droop=0,len=(.060,.096),n=1150,cell=3,bark=(.60,.47,.38),top=(1.0,.56,.34),leaf=(.78,1.0,.92),limbs=(.1,.6),full=.45,ever=1),
 dict(name='holly',base=.05,rx=.27,rz=.475,cz=.525,thick=.017,lead=.92,up=.12,kink=.12,e=2.2,droop=0,len=(.075,.120),n=1250,cell=2,bark=(.66,.66,.60),top=(.5,.52,.42),leaf=(.60,.80,.56),limbs=(.3,.8),full=.30,ever=1,cone=.42),
 dict(name='spruce',base=.07,rx=.21,rz=.465,cz=.535,thick=.014,lead=.985,up=-.10,kink=.05,e=2.3,droop=.25,len=(.060,.100),n=1500,cell=3,bark=(.50,.42,.36),top=(.46,.38,.32),leaf=(.62,.86,.72),limbs=(-.1,.2),full=.40,ever=1,cone=.93)]
buf=bytearray();meta=[]   # places (1.2 = 32767) and picture places (1 = 1024) are whole numbers, one axis after another, and each corner is told as a step from the last: a third of the download
def put(a):
    while len(buf)%4: buf.append(0)
    o=len(buf);buf.extend(a.tobytes());return o
unit=lambda v:v/(np.linalg.norm(v)+1e-9)
for number,K in enumerate(KIND):
    t0=time.time();rng=np.random.default_rng(11+number*7);g=lambda k,d=0:K.get(k,d);name,base,rx,rz,cz=K['name'],K['base'],K['rx'],K['rz'],K['cz'];lead=g('lead');cone=g('cone')
    lobes=[(unit(rng.normal(size=3)),rng.uniform(.10,.30)) for _ in range(9)]   # no crown is an egg: a few bulges and bites
    P=[]
    while len(P)<1500:
        q=rng.uniform(-1,1,3);r=np.linalg.norm(q)
        if r>1 or rng.random()>K['full']+(1-K['full'])*r**2: continue
        u=q/(r+1e-9);m=.84+sum(a*max(0,u@v)**5 for v,a in lobes)
        if cone: h=(q[2]+1)/2;m*=(1-h*cone)*(1.35 if cone>.6 else 1.15);m=min(m,1.25)
        w=1-.25*max(0,-q[2]) if not cone else 1;P.append((q[0]*rx*w*m,q[1]*rx*w*m,cz+q[2]*rz*(.93 if q[2]>0 else 1)))
    P=np.array(P)
    if name=='pine': P[:,2]=np.round(P[:,2]/.085)*.085+rng.normal(0,.010,len(P))   # flat plates of needles
    P=P[P[:,2]>base+.02];P[:,2]=np.minimum(P[:,2],1);st=.021;V=[np.zeros(3)];par=[-1];drift=rng.normal(0,.10 if not lead else .035,2);end=lead or base+.06
    while V[-1][2]<end: k=V[-1][2];V.append(V[-1]+st*np.array([drift[0]*np.sin(k*19),drift[1]*np.sin(k*15+1),1]));par.append(len(V)-2)
    top=len(V)-1
    if not lead:   # a few main limbs to start from, then the crown fills itself
        for i in range(6):
            a=i*2.4+rng.uniform(-.4,.4);p=top-rng.integers(0,4);d=unit(np.array([np.cos(a),np.sin(a),rng.uniform(*K['limbs'])]))
            for s in range(5): d=unit(d+rng.normal(0,K['kink']*.7,3));V.append(V[p]+d*st);par.append(p);p=len(V)-1
    alive=np.ones(len(P),bool)
    for it in range(80):
        A=np.array(V);Q=P[alive]
        if len(Q)<8: break
        D=np.sqrt(((Q[:,None]-A[None])**2).sum(2));n=D.argmin(1);m=D[np.arange(len(Q)),n];ok=m<(.24 if not lead else .34);new=0
        for v in np.unique(n[ok]):
            w=Q[ok&(n==v)]-A[v];q=unit((w/np.linalg.norm(w,axis=1)[:,None]).sum(0))+(A[v]-A[par[v]])/st*.35*(v>top or not lead)+np.array([0,0,K['up']])+rng.normal(0,K['kink'],3);x=A[v]+unit(q)*st
            if np.linalg.norm(A-x,axis=1).min()<st*.45: continue
            V.append(x);par.append(int(v));new+=1
        A=np.array(V);ix=np.where(alive)[0];alive[ix[np.sqrt(((P[ix][:,None]-A[None])**2).sum(2)).min(1)<.036]]=False
        if not new: break
    V=np.array(V);n=len(V);kids=[[] for _ in range(n)]
    for i in range(1,n): kids[par[i]].append(i)
    R=np.zeros(n);e=K['e'];tip=.0009
    for i in range(n-1,-1,-1): R[i]=(sum(R[k]**e for k in kids[i])+(tip**e if not kids[i] else (tip*.35)**e))**(1/e)
    R=R/R[0]*K['thick'];R=np.maximum(R,.0007);z=V[:,2]
    if lead: R[:top+1]=np.maximum(R[:top+1],K['thick']*(1-np.arange(top+1)/top)**.8*.92)
    R+=.55*K['thick']*np.exp(-z/.018)*(np.hypot(V[:,0],V[:,1])<.03)
    S=V.copy()                      # ease the kinks
    for _ in range(3 if K['kink']<.2 else 1):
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
    pos,nor,uv,col,idx=[],[],[],[],[];cut=0;B0,B1=np.array(K['bark']),np.array(K['top'])
    for c in chains:
        r0=R[c[1]];sides=9 if r0>.012 else 6 if r0>.006 else 4 if r0>.0028 else 3;step=1 if r0>.006 else 2;k=c[::step]
        if k[-1]!=c[-1]: k.append(c[-1])
        pt=S[k];rr=R[k].copy()
        if c[0]!=0 and len(rr)>1: rr[0]=min(rr[0],rr[1]*1.35)
        rr[-1]*=.25
        if len(k)<4 and r0<.0045: rr=np.minimum(rr,.0013*np.linspace(1,.3,len(rr)))   # a short side shoot is a thin twig, not a peg
        t=np.gradient(pt,axis=0) if len(pt)>1 else np.array([[0,0,1.]]);t/=np.linalg.norm(t,axis=1)[:,None]+1e-9;u=unit(np.cross(t[0],[.3,.9,.2]));b0=len(pos);L=0
        for j in range(len(pt)):
            if j: L+=np.linalg.norm(pt[j]-pt[j-1])
            u=u-t[j]*u.dot(t[j]);u/=np.linalg.norm(u)+1e-9;w=np.cross(t[j],u)
            # the bark changes up the tree: a pine's turns orange, a birch's twigs are dark; the foot is green and dirty
            hi=np.clip((pt[j][2]-(.30 if name=='pine' else .55 if name=='birch' else .35))/.22,0,1);hi=max(hi,np.clip((.0055-rr[j])/.003,0,1)) if name!='pine' else hi;tint=(B0*(1-hi)+B1*hi)*np.clip(.70+pt[j][2]*5,0,1)
            for a in range(sides+1):
                h=a/sides*2*np.pi;d=u*np.cos(h)+w*np.sin(h);flute=1+(.10*np.sin(h*5+L*9)*np.exp(-pt[j][2]/.10) if r0>.012 else 0);pos.append(pt[j]+d*rr[j]*flute);nor.append(d);uv.append((round(max(1,rr[j]*90))*a/sides if r0<=.012 else 3*a/sides,L*9));col.append(tint)
        for j in range(len(pt)-1):
            for a in range(sides):
                p=b0+j*(sides+1)+a;q=p+sides+1;idx+=[p,p+1,q+1,p,q+1,q]
        if r0>.0032: cut=len(idx)
    # sprays on the outer branches: twigs in winter, leaves in summer
    cen=np.array([0,0,cz-.10]);CP,CN,CU,CI,CC=[],[],[],[],[];cand=[i for i in range(top+1 if lead else 1,n) if R[i]<.0034 and V[i][2]>base];rng.shuffle(cand);tips=[i for i in cand if not kids[i]];rest=[i for i in cand if kids[i]];take=(tips+rest)[:K['n']]
    if lead: take+=[top]*4
    rng.shuffle(take);cu,cv=(K['cell']%2)*.5,(K['cell']//2)*.5;tl=np.array(K['leaf']);tl=tl/max(1,tl.max())
    for i in take:
        o=unit(S[i]-cen);d=unit(S[i]-S[par[i]])*.8+o*.5+np.array([0,0,.12-K['droop']*1.6])+rng.normal(0,.22,3);d=unit(d);s=unit(np.cross(d,rng.normal(size=3)))
        if cone and cone>.6: s=unit(np.cross(d,[0,0,1])+rng.normal(0,.35,3)*1.0)   # a spruce holds its sprays flat
        L=rng.uniform(*K['len'])*(1.30 if rng.random()<.16 else 1);   # the odd spray stands out past the rest, so the crown has a broken edge
        a0=S[i]-d*L*.10;f=np.cross(s,d)*L*.12
        dep=np.linalg.norm((S[i]-[0,0,cz])/[rx,rx,rz]);shade=np.clip(.30+.62*dep**1.7+.16*(S[i][2]-cz)/rz,.26,1);b=len(CP);v=tl*(1+rng.normal(0,.05,3))
        for x,y in((-.5,0),(.5,0),(.5,1),(-.5,1)): CP.append(a0+s*x*L+d*y*L+f*(4*(y-.5)**2-1)*.5);nn=o*.85+np.array([0,0,.35])+s*x*.5;CN.append(unit(nn));CU.append((cu+(x+.5)*.5,cv+y*.5));CC.append(np.clip(v*shade*(.88+.12*y),0,1))
        CI+=[b,b+1,b+2,b,b+2,b+3]
    def mesh(p,nr,uvs,c,ix):
        p=np.array(p,np.float32);nr=np.array(nr);y=lambda a:np.stack([a[:,0],a[:,2],-a[:,1]],1);assert len(p)<65536
        return dict(n=len(p),i=len(ix),p=put(np.round(np.clip(y(p)/1.2,-1,1)*32767).astype('<i2').T),nr=put((np.clip(np.c_[y(nr),np.zeros(len(nr))],-1,1)*127).astype('i1')),uv=put(np.round(np.array(uvs)*1024).astype('<i2').T),c=put((np.clip(np.c_[np.array(c),np.ones(len(c))],0,1)*255).astype('u1')),ix=put(np.diff(np.array(ix,'<i4'),prepend=0).astype('<i2')))
    w=mesh(pos,nor,uv,col,idx);w['far']=cut;t=mesh(CP,CN,CU,CC,CI);meta.append(dict(name=name,ever=g('ever'),leaf=[round(float(v),3) for v in tl],wood=w,twig=t));print(name,'nodes',n,'wood tris',len(idx)//3,'far',cut//3,'sprays',len(take),'%.0f s'%(time.time()-t0),flush=True)
while len(buf)%4: buf.append(0)
open(OUT+'/trees.gz','wb').write(gzip.compress(bytes(buf),9));json.dump(meta,open(OUT+'/trees.json','w'),separators=(',',':'));print(os.path.getsize(OUT+'/trees.gz'),len(buf))
