# The ground around the High Street: one surveyed surface for the side streets, the square, the park and the river,
# with a painted plan of what covers it, the walls and hedges on it, and a map of where you can walk.
import numpy as np
AX0,AX1,AY0,AY1,AS=-252,252,-152,64,.5
unloc=lambda a,b:(a*dv[0]-b*nv[0]+P[0],a*dv[1]-b*nv[1]+P[1])
tx_=np.arange(-345,262,.5);GZT=np.array([gz(x) for x in tx_]);YCT=np.array([yc(x) for x in tx_])
gzv=lambda x:np.interp(x,tx_,GZT);ycv=lambda x:np.interp(x,tx_,YCT)
gz=lambda x:float(np.interp(x,tx_,GZT));yc=lambda x:float(np.interp(x,tx_,YCT))
OSM=json.load(open(D+'/osmmap.json',encoding='utf8'))['elements'];ND={e['id']:e for e in OSM if e['type']=='node'}
def oll(e): return loc((e['lon']+2.0055)*111320*math.cos(math.radians(53.5488))*.99985+.5,(e['lat']-53.5488)*111290-.8)
WY=[(e.get('tags',{}),[oll(ND[n]) for n in e['nodes'] if n in ND],e['id']) for e in OSM if e['type']=='way']
WY=[w for w in WY if any(AX0<q[0]<AX1 and AY0<q[1]<AY1 for q in w[1])]
PTS=[(e['tags'],oll(e)) for e in OSM if e['type']=='node' and e.get('tags')];PTS=[q for q in PTS if AX0<q[1][0]<AX1 and AY0<q[1][1]<AY1]
def inpoly(X,Y,p):
    c=np.zeros(np.broadcast(X,Y).shape,bool)
    for (x1,y1),(x2,y2) in zip(p,p[1:]+p[:1]):
        if y1!=y2: c^=((y1>Y)!=(y2>Y))&(X<(x2-x1)*(Y-y1)/(y2-y1)+x1)
    return c
def dline(X,Y,p):
    d=np.full(np.broadcast(X,Y).shape,1e9)
    for (x1,y1),(x2,y2) in zip(p,p[1:]):
        dx,dy=x2-x1,y2-y1;L=dx*dx+dy*dy or 1;t=np.clip(((X-x1)*dx+(Y-y1)*dy)/L,0,1);d=np.minimum(d,np.hypot(X-x1-t*dx,Y-y1-t*dy))
    return d
# ---- remodelled footprints
BY={b['id']:b for b in W['b']}
def remodel(i,pts,eave,ridge,a,b_,flat=False):   # one roof, ridge running along a-b
    b=BY[i]
    if pts: b['p']=[unloc(*q) for q in pts]
    A,C=unloc(*a),unloc(*b_);an=math.atan2(C[1]-A[1],C[0]-A[0]);v=[-math.sin(an)*x+math.cos(an)*y for x,y in b['p']]
    b['r']=[dict(p=b['p'],eave=b['lo']+eave,ridge=b['lo']+ridge,a=an,m=(min(v)+max(v))/2,half=(max(v)-min(v))/2,**({'flat':1} if flat else {}))]
remodel(973485627,[(-56,-25.6),(-50,-24),(-47,-35),(-53.2,-37)],11.6,14.0,(-56,-25.6),(-50,-24))
remodel(946149089,None,7.6,10.4,(-19,-37),(-26,-38));remodel(943664657,None,2.7,4.5,(150,-22),(150,-16))
GONE={1032875122,703312977}   # built by hand below
# ---- the wall edges the measured fronts sit on
def edge_(b,k):
    ps=[loc(*q) for q in b['p']];ar=sum(p[0]*q[1]-q[0]*p[1] for p,q in zip(ps,ps[1:]+ps[:1]))
    if isinstance(k,tuple):
        p,q=min(zip(ps,ps[1:]+ps[:1]),key=lambda s:math.hypot((s[0][0]+s[1][0])/2-k[0],(s[0][1]+s[1][1])/2-k[1]))
        if ar<0: p,q=q,p
        L=math.hypot(q[0]-p[0],q[1]-p[1]);return dict(o=p,ux=((q[0]-p[0])/L,(q[1]-p[1])/L),L=L,seg=[],b=b,mid=1,off=math.hypot((p[0]+q[0])/2-k[0],(p[1]+q[1])/2-k[1]))
    for p,q in zip(ps,ps[1:]+ps[:1]):
        L=math.hypot(q[0]-p[0],q[1]-p[1])
        if abs(min(p[0],q[0])-k)<.12 and L>2.5:
            side=1 if (p[1]+q[1])/2+yc((p[0]+q[0])/2)>-8.2 else -1
            if abs(q[0]-p[0])/L<.55: continue
            ux=((q[0]-p[0])/L,(q[1]-p[1])/L);o=p
            if ux[0]*side<0: ux=(-ux[0],-ux[1]);o=q
            return dict(o=o,ux=ux,L=L,seg=[],b=b)
    return False
# ---- a side road keeps clear of the houses: where a wall stands inside its width, its line slides to the middle of the room there is. The map is good to a metre or so,
# and its line can sit nearer one side than the road really does. Nothing moves beside the main street, where the openings are set out by hand
def between_walls(ways,blds,wide,still):
    seg=np.array([(*a,*b) for b_ in blds for ps in [[loc(*q) for q in b_['p']]] for a,b in zip(ps,ps[1:]+ps[:1])]);out=[];said=[]
    for t,p,i in ways:
        w=wide(t)
        if not w or t.get('bridge') or t.get('tunnel') or len(p)<2: out.append((t,p,i));continue
        q=[p[0]]
        for a,b in zip(p,p[1:]): n=max(1,round(math.dist(a,b)));q+=[(a[0]+(b[0]-a[0])*k/n,a[1]+(b[1]-a[1])*k/n) for k in range(1,n+1)]
        A=np.array(q);n=len(q);T=A[np.minimum(np.arange(n)+2,n-1)]-A[np.maximum(np.arange(n)-2,0)];T/=np.maximum(1e-9,np.hypot(T[:,0],T[:,1]))[:,None];N=np.stack([-T[:,1],T[:,0]],1);s=np.zeros(n)
        for k in range(n):
            if still(*q[k]): continue
            r=[9.,9.];d=seg[:,2:]-seg[:,:2];o=seg[:,:2]-A[k]
            for e,g in ((0,1),(1,-1)):   # how far to a wall, straight out on each side
                m=N[k]*g;c=m[0]*d[:,1]-m[1]*d[:,0];c=np.where(np.abs(c)<1e-9,1e-9,c);u=(o[:,0]*d[:,1]-o[:,1]*d[:,0])/c;v=(o[:,0]*m[1]-o[:,1]*m[0])/c;h=u[(u>0)&(v>=0)&(v<=1)];r[e]=min(9.,h.min()) if len(h) else 9.
            L,R=r;h=min(w,max(1.3,(L+R)/2-.2));s[k]=np.clip(h-(L-.2) if L-.2<h else -(h-(R-.2)) if R-.2<h else 0,-2.2,2.2)*(-1)
        if not np.abs(s).max()>.15: out.append((t,p,i));continue
        near=[(np.array(ps),ps) for ps in ([loc(*q) for q in b_['p']] for b_ in blds) if min(math.hypot(ps[0][0]-x,ps[0][1]-y) for x,y in q[::4])<60]
        def tight(X):   # how much of the road's width the walls take, all along it
            f=0
            for x,y in X:
                e=9
                for a_,ps in near:
                    b_=np.roll(a_,-1,0);d=b_-a_;u=np.clip(((x-a_[:,0])*d[:,0]+(y-a_[:,1])*d[:,1])/np.maximum(1e-9,(d**2).sum(1)),0,1);g=float(np.hypot(x-a_[:,0]-u*d[:,0],y-a_[:,1]-u*d[:,1]).min());e=min(e,-g if g<4 and inpoly(np.array(x),np.array(y),ps) else g)
                f+=max(0,w-e)**2
            return f
        soft=lambda s,m:np.convolve(np.pad(s,m,mode='edge'),np.ones(2*m+1)/(2*m+1),'valid')*np.clip(np.minimum(np.arange(n),np.arange(n)[::-1])/4,0,1)
        tries=[soft(np.array([max(s[max(0,k-3):k+4],key=abs) for k in range(n)]),4),soft(s,2),soft(s,5)];was=tight(A);got=[tight(A+N*c[:,None]) for c in tries];k=int(np.argmin(got))
        if got[k]>was*.9: out.append((t,p,i));continue
        s=tries[k]
        said.append((t.get('name') or t['highway'],[round(v) for v in A[np.abs(s).argmax()]],round(float(np.abs(s).max()),1)));out.append((t,[tuple(v) for v in A+N*s[:,None]],i))
    print('SLID',said);return out
WY=between_walls(WY,W['b'],lambda t:0 if t.get('name') in('High Street','Court Street') else {'residential':2.7,'unclassified':2.7,'tertiary':2.7,'service':1.9}.get(t.get('highway'),0),lambda x,y:-14<-(y+yc(x))<28)
# ---- the height of the ground
nx_,ny_=int((AX1-AX0)/AS)+1,int((AY1-AY0)/AS)+1;XX,YY=np.meshgrid(np.linspace(AX0,AX1,nx_),np.linspace(AY0,AY1,ny_))
DT=np.fromfile(D+'/dtm.bin','<f4').reshape(660,660).astype('f8')
def blur(a,n):
    for _ in range(n): a=np.pad(a,1,mode='edge');a=(a[:-2]+2*a[1:-1]+a[2:])/4;a=(a[:,:-2]+2*a[:,1:-1]+a[:,2:])/4
    return a
def samp(a,c,r): c=np.clip(c,0,a.shape[1]-1.001);r=np.clip(r,0,a.shape[0]-1.001);i=c.astype(int);j=r.astype(int);u=c-i;v=r-j;return (a[j,i]*(1-u)+a[j,i+1]*u)*(1-v)+(a[j+1,i]*(1-u)+a[j+1,i+1]*u)*v
ex=XX*dv[0]-YY*nv[0]+P[0];ey=XX*dv[1]-YY*nv[1]+P[1];HT=samp(blur(DT,2),ex+329.5,329.5-ey)-Z0
WATER=np.zeros(XX.shape,bool)
for t,p,i in WY:
    if t.get('natural')=='water': WATER|=inpoly(XX,YY,p)
def pull(H,mask,val,R):   # hold the ground to a level here and ease it back to the survey over R metres
    d=np.where(mask,val-H,0);have=mask.copy();dist=np.where(mask,0,1e9);n=int(R/AS)
    for s in range(1,n+1):
        w=np.pad(have,1).astype(float);dd=np.pad(np.where(have,d,0),1);S=0;C=0
        for a,b in ((0,1),(2,1),(1,0),(1,2),(0,0),(2,2),(0,2),(2,0)): k=.7 if a!=1 and b!=1 else 1;S=S+k*dd[a:a+H.shape[0],b:b+H.shape[1]];C=C+k*w[a:a+H.shape[0],b:b+H.shape[1]]
        new=~have&(C>0);d[new]=(S[new]/C[new]);dist[new]=s*AS*.92;have|=new
    t=np.clip(dist/R,0,1);t=t*t*(3-2*t);return H+np.where(have,d*(1-t),0)
OO=-(YY+ycv(XX));fv_=lambda f:np.interp(YY,[p[0] for p in f.pts],[p[1] for p in f.pts])
LANE=(XX>fv_(FW)-.3)&(XX<fv_(FE)+.3)&(YY>-2)&(YY<CY1);LV=np.zeros(XX.shape)
for j,i in zip(*np.nonzero(LANE)): LV[j,i]=sz(XX[j,i],YY[j,i])+(.12 if not KW(YY[j,i])<XX[j,i]<KE(YY[j,i]) else 0)
COR=(OO>-.2)&(OO<13.7);NEARC=(OO>-1.9)&(OO<15.4)&~COR
fx_=COR|LANE|NEARC;vl_=np.where(COR|NEARC,gzv(XX)+.105,LV)
for key,(m,el,k) in FR.items():
    e=EDGE[key]=edge_(BY[key[0]],key[1]) if key[0] in BY else False
    if not e: print('NO EDGE',key);continue
    if e.get('mid'):
        if e['off']>1.6: print('LOOSE EDGE',key,round(e['off'],1))
        continue
    (ox,oy),(ux,uy),L=e['o'],e['ux'],e['L'];cx,cy=ox+ux*L/2,oy+uy*L/2;off=-(cy+yc(cx));g_=(off-13.6) if off>8.2 else (-.2-off)
    if g_>.25: lx=(XX-ox)*ux+(YY-oy)*uy;ly=-(XX-ox)*uy+(YY-oy)*ux;q=(lx>-.3)&(lx<L+.3)&(ly<.6)&(ly>-g_-.4)&~COR;fx_|=q;vl_=np.where(q,gzv(XX)+.10,vl_)
RAWH=HT.copy()
TER=[(-56.2,-25.6),(-57.7,-17.0),(-54,-16.4),(-51.2,-16.2),(-50.2,-23.9)];STREETS=[];rm_=np.zeros(XX.shape,bool);rv_=np.zeros(XX.shape);rd_=np.full(XX.shape,1e9)
for t,p,i in WY:
    if t.get('highway') in('residential','unclassified','tertiary','service') and t.get('name')!='High Street' and not t.get('bridge') and i!=54447520:
        q=[p[0]]
        for a,b in zip(p,p[1:]):
            n=max(1,round(math.dist(a,b)/1.0));q+=[(a[0]+(b[0]-a[0])*k/n,a[1]+(b[1]-a[1])*k/n) for k in range(1,n+1)]
        if len(q)<4: continue
        A=np.array(q);z=samp(HT,(A[:,0]-AX0)/AS,(A[:,1]-AY0)/AS);o=-(A[:,1]+ycv(A[:,0]));z=np.where((o>-.3)&(o<13.8),gzv(A[:,0])+.02,z);N=len(z);G_k=np.exp(-(np.arange(-12,13)/5.)**2);zp=np.pad(z,12,mode='edge');z=np.convolve(zp,G_k/G_k.sum(),'valid')
        w=2.7 if t['highway']!='service' else 1.9;named=bool(t.get('name')) and t['highway']!='service';STREETS.append((t,q,z,w,named));hw=w+(2.6 if named else .6)
        for k in range(0,N):
            s_=(slice(max(0,int((q[k][1]-hw-AY0)/AS)),max(0,int((q[k][1]+hw-AY0)/AS)+2)),slice(max(0,int((q[k][0]-hw-AX0)/AS)),max(0,int((q[k][0]+hw-AX0)/AS)+2)))
            if XX[s_].size==0: continue
            d=np.hypot(XX[s_]-q[k][0],YY[s_]-q[k][1]);c=(d<hw)&(d<rd_[s_]);rd_[s_]=np.where(c,d,rd_[s_]);rv_[s_]=np.where(c,z[k],rv_[s_]);rm_[s_]|=c
rm_&=~WATER&~LANE&~inpoly(XX,YY,TER);_soft=np.clip((np.where(OO<6.7,-.2-OO,OO-13.7))/6,0,1);cv_=gzv(XX)+.05;rv_=rv_*_soft+cv_*(1-_soft);_m=rm_&~COR&~NEARC;HT=np.where(COR|NEARC|LANE|WATER,HT,pull(HT,_m,rv_,5));RAWH=HT.copy()
HT=np.where(WATER&~COR,RAWH,pull(HT,fx_,vl_,7))
# the river where the High Street crosses: one level under the bridge, eased back to the survey either side
RVZ=gz(73.5)-3.0;BE=(71.4,80.0);BW_=(67.0,75.8)   # the arch: from here to there along the road, on the east side and on the west
_q=WATER&~COR&(np.abs(XX-73.5)<45);_m=np.where(_q,HT,1e6)   # the river lies flat from bank to bank
for _ in range(9): _e=np.pad(_m,1,mode='edge');_m=np.minimum.reduce([_e[1:-1,1:-1],_e[:-2,1:-1],_e[2:,1:-1],_e[1:-1,:-2],_e[1:-1,2:]])
HT=np.where(_q,blur(np.where(_m<1e5,_m,HT),6),HT)
_w=np.clip((34-OO)/14,0,1)*np.clip((OO+26)/12,0,1)*(np.abs(XX-73.5)<22);HT=np.where(WATER&~COR,HT*(1-_w)+RVZ*_w,HT)
_z=(_w>.02)&~COR&~NEARC&~LANE&~WATER&(OO>-24)&(OO<34);_b=blur(np.where(COR|NEARC,gzv(XX)-.5,HT),14);HT=np.where(_z,np.minimum(HT,_b+.25),HT)   # ease the banks: no spikes where the survey is rough
def hat(H,x,y): return float(samp(H,np.array([(x-AX0)/AS]),np.array([(y-AY0)/AS]))[0])
mk_=np.zeros(XX.shape,bool);mv_=np.zeros(XX.shape);tv_=0
for key,e in EDGE.items():
    if not e or not e.get('mid'): continue
    (ox,oy),(ux,uy),L=e['o'],e['ux'],e['L'];hs=[hat(HT,ox+ux*L*t+uy*1.2,oy+uy*L*t-ux*1.2) for t in (.15,.5,.85)];e['base']=FR[key][2].get('base',0)+max(hs[1],max(hs)-.35)
    lx=(XX-ox)*ux+(YY-oy)*uy;ly=-(XX-ox)*uy+(YY-oy)*ux;q=(lx>-.2)&(lx<L+.2)&(ly<.8)&(ly>-FR[key][2].get('apron',1.5))&~COR&~mk_;q&=~(NEARC|inpoly(XX,YY,TER))
    if key==(973485627,(-53,-24.8)): tv_=e['base'];continue
    mk_|=q;mv_=np.where(q,e['base'],mv_)
HT=np.where(COR|NEARC|LANE|WATER,HT,pull(HT,mk_&~rm_,mv_,1.5));HT=np.where(inpoly(XX,YY,TER),tv_,HT)
# the Commie's terrace: a step above the street behind its front wall, sloping down to the yard at each end
_e=EDGE[(703312978,-149)];(_ox,_oy),(_ux,_uy)=_e['o'],_e['ux'];_lx=(XX-_ox)*_ux+(YY-_oy)*_uy;_ld=(XX-_ox)*_uy-(YY-_oy)*_ux
HT=np.where((_lx>-.3)&(_lx<13.3)&(_ld>-.8)&(_ld<6.2)&~COR,np.maximum(HT,gz(_ox)+.1+.85*np.clip(np.minimum(_lx,13-_lx)/2.4,0,1)),HT)
# the Conservative Club's garden: held up behind its front wall, with a path climbing from the gate to the door
CCY=[(-56.6,-25.2),(-57.6,-16.5),(-62.1,-16.5),(-72.0,-17.4),(-71.7,-29.5),(-68.8,-26.5),(-63.1,-25.8)];_t=np.clip((-17-YY)/8,0,1)
HT=np.where(inpoly(XX,YY,CCY)&~COR,gzv(XX)+.12+1.55*_t,HT)
# three lanes leave the pavement on one even slope, instead of rising to a hump first: beside Saints Cafe, School Street, and the passage up to the yard behind the High Street
HTW=HT.copy()   # as it was: the plain back windows keep their places
for _d,_L,_x0,_x1 in ((OO-13.7,12,-25,-11.5),(-.2-OO,11,109,121.5),(-.2-OO,10.5,-53,-43)):
    _y=np.where(OO>6.7,-(13.7+_L),.2+_L)-ycv(XX);_ze=samp(HT,(XX-AX0)/AS,(_y-AY0)/AS);_t=np.clip(_d/_L,0,1);_s=.5*_t+.5*_t*_t*(3-2*_t);_w=np.clip((XX-_x0)/1.5,0,1)*np.clip((_x1-XX)/1.5,0,1)
    HT=np.where((_d>0)&(_d<_L)&(_w>0)&~COR,HT*(1-_w)+((gzv(XX)+.1)*(1-_s)+_ze*_s)*_w,HT)
_g5=ground
def ground(x,y): return hat(HT,x,y) if AX0<x<AX1 and AY0<y<AY1 else _g5(x,y)
# ---- decks over the water: Moorgate Street bridge and the stepping stones
DECK=[]
def deck(p,w,ha,hb):
    a,b=Vector(p[0]),Vector(p[1]);d=dline(XX,YY,[tuple(a),tuple(b)]);t=np.clip(((XX-a.x)*(b.x-a.x)+(YY-a.y)*(b.y-a.y))/(b-a).length_squared,0,1);q=(d<w)&(t>0)&(t<1);DECK.append((q,ha+(hb-ha)*t))
MB=((121.2,-76.5),(126.6,-96));hA,hB=hat(RAWH,*MB[0]),hat(RAWH,*MB[1]);deck(MB,3.2,hA,hB);print('Moorgate bridge',round(hA,1),round(hB,1),'river',round(hat(RAWH,123.8,-86),1))
SS=[(2.4,-135),(10,-135),(18.4,-137.2)];wl=float(np.median(RAWH[(dline(XX,YY,SS)<1)&(XX>7)&(XX<14)]));[deck((a,b),.75,wl+.32,wl+.32) for a,b in zip(SS,SS[1:])]
HW=HT.copy()
for q,h in DECK: HW=np.where(q,h,HW)
# ---- what the ground is made of, painted at 25 cm
MS=.25;mX,mY=np.meshgrid(np.arange(AX0+MS/2,AX1,MS),np.arange(AY0+MS/2,AY1,MS));KL=np.zeros(mX.shape,'u1');YARD,TAR,FLAG,GRASS,SETT,WAT,RUB=range(7)
def win(p,r): xs=[q[0] for q in p];ys=[q[1] for q in p];a=lambda v,o,n:int(np.clip((v-o)/MS,0,n));return slice(a(min(ys)-r,AY0,mX.shape[0]),a(max(ys)+r,AY0,mX.shape[0])+1),slice(a(min(xs)-r,AX0,mX.shape[1]),a(max(xs)+r,AX0,mX.shape[1])+1)
def area_(c,p): s=win(p,0);KL[s]=np.where(inpoly(mX[s],mY[s],p),c,KL[s])
def path_(c,p,w): s=win(p,w);KL[s]=np.where(dline(mX[s],mY[s],p)<w,c,KL[s])
mo=-(mY+ycv(mX));KL[(np.abs(mo-6.7)>40)&~((mX>-150)&(mX<30)&(mY>0))]=GRASS
for t,p,i in WY:
    if t.get('landuse') in('grass','flowerbed') or t.get('leisure') in('park','garden') or t.get('natural')=='wood': area_(GRASS,p)
for t,p,i in WY:
    if t.get('landuse')=='retail': area_(YARD,p)
for t,p,i in WY:
    if t.get('landuse')=='grass' or t.get('landuse')=='flowerbed': area_(GRASS,p)
area_(GRASS,[(130,-104),(128,-96),(165,-86),(228,-67),(236,-46),(196,-44),(196,-40),(212,-26),(212,-56),(192,-56),(150,-78),(126,-84)])
for t,p,i in WY:
    if t.get('amenity')=='parking' or i==945068186: area_(TAR,p)
SQ=[(-157,-51),(-153,-53.5),(-144,-70),(-136,-80),(-133,-73),(-142,-62.5),(-131,-54.5),(-111,-40.5),(-110,-31)];area_(SETT,SQ)
RD={'residential','service','unclassified','tertiary'};ROUTE=[]
for t,p,i in WY:
    h=t.get('highway');n=t.get('name')
    if h in RD and n!='High Street':
        w=2.7 if h!='service' else 1.9
        if n and h!='service': path_(FLAG,p,w+1.3)
    if h: ROUTE+=[q for a,b in zip(p,p[1:]) for q in [(a[0]+(b[0]-a[0])*k/8,a[1]+(b[1]-a[1])*k/8) for k in range(8)]]
for t,p,i in WY:
    h=t.get('highway');n=t.get('name')
    if h in RD and n!='High Street': path_(SETT if t.get('surface') in('sett','cobblestone') or i in(0,) else TAR,p,2.7 if h!='service' else 1.9)
    elif h in('footway','path','pedestrian','steps') and not t.get('ford'): path_(SETT if t.get('surface')=='sett' else FLAG if h=='steps' or t.get('surface')=='paving_stones' else YARD if t.get('surface') in('compacted','dirt') else TAR,p,1.05)
_y=[-2+k for k in range(CY1+3)];area_(FLAG,[(FW(y),y) for y in _y]+[(FE(y),y) for y in _y[::-1]]);area_(TAR,[(KW(y),y) for y in _y]+[(KE(y),y) for y in _y[::-1]])   # Court Street, as built in scene.py
for t,p,i in WY:
    if t.get('leisure')=='playground': area_(RUB,p)
    if t.get('leisure')=='outdoor_seating': area_(FLAG,p)
for t,p,i in WY:
    if t.get('natural')=='water': area_(WAT,p)
path_(FLAG,[(-131,-54.2),(-112,-41)],1.4);path_(FLAG,[(-131,-54.2),(-141.5,-61.6)],1.7);area_(FLAG,[(173,-17.9),(184,-17.9),(186,-26),(192,-26),(193,-16),(173,-16)]);path_(TAR,[MB[0],MB[1]],3.2)
area_(FLAG,[(-56,-25),(-58,-16),(-52,-16),(-51,-15),(-50,-24)]);area_(FLAG,[(-27,-38.5),(-28,-31),(-19,-30),(-17,-37)]);area_(FLAG,[(-65,-100),(-66,-87),(-54,-87),(-54,-100)]);area_(SETT,[(-135,-19),(-128,-15),(-112,-5),(-108,-11),(-127,-24)])
from numpy import uint8
_h=samp(HT[::3,::3],(mX-AX0)/AS/3,(mY-AY0)/AS/3);KL=np.where((KL==WAT)&(np.abs(mX-73.5)<24)&(((mo>-15)&(mo<-.2))|((mo>13.7)&(mo<21)))&(_h>RVZ+.12),GRASS,KL)   # banks are not water
_u=np.clip((mo+.42)/14.22,0,1);KL=np.where((mo>-4.2)&(mo<17.8)&(mX>BE[0]+(BW_[0]-BE[0])*_u-.2)&(mX<BE[1]+(BW_[1]-BE[1])*_u+.2),WAT,KL)
def savepng(n,cs):
    import OpenImageIO as oi
    a=np.stack([(KL==c)*255. for c in cs],-1);a=np.pad(a,((1,1),(1,1),(0,0)),mode='edge');a=(a[:-2]+2*a[1:-1]+a[2:])/4;a=(a[:,:-2]+2*a[:,1:-1]+a[:,2:])/4;a=a.astype('u1')[::-1].copy();o=oi.ImageOutput.create(n);s=oi.ImageSpec(a.shape[1],a.shape[0],3,'uint8');o.open(n,s);o.write_image(a);o.close()
# ---- walls, fences and hedges, where the open map has them
HG=[(-.3,2),(-3.4,2),(-6.2,9),(-8,13.5),(-7.2,25),(5.9,25.6),(5.9,21),(2.2,17.5),(-4.2,17.6),(-4.2,10.2),(-.3,10.2)];area_(FLAG,HG);area_(GRASS,[(-7.9,14.5),(-4.6,17.9),(-4.4,24.9),(-7.2,24.9)])
CG=[(-149.2,-30),(-152.9,-34.6),(-156.9,-35.7),(-163.4,-27.7),(-167.5,-22),(-168,-8),(-160.7,-.3),(-154.2,-10.9),(-156.8,-12.5),(-153.2,-17.6),(-159.8,-22.2),(-157.2,-25.9),(-153.4,-23.3)];area_(FLAG,CG)
area_(GRASS,CCY);area_(FLAG,[(-56.4,-26),(-56.8,-21.6),(-72,-22.6),(-71.7,-29.5),(-68.8,-26.4)]);path_(FLAG,[(-63.1,-15.8),(-62.3,-25.5)],1.0)
GAPS=[(26,-72,1.4),(-82,-86,2.5),(2,-131,2.5),(-46,-56.5,1.6),(121,-79,4),(127.5,-98,4),(-14,-60,1.6),(57,-14,3),(27,-50,2),(18,-53,2),(-120,-101,4),(-152,-56,3)]
SOLID=[]   # lines you cannot walk through
def pieces(p,st=1.6):
    for a,b in zip(p,p[1:]):
        L=math.hypot(b[0]-a[0],b[1]-a[1]);n=max(1,math.ceil(L/st))
        for k in range(n):
            q,r=[(a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t) for t in (k/n,(k+1)/n)];mx,my=(q[0]+r[0])/2,(q[1]+r[1])/2
            if not(AX0+2<mx<AX1-2 and AY0+2<my<AY1-2) or -1.0<-(my+yc(mx))<14.2 or 17.5<mx<31.8 and -3<my<CY1 or any(nm and min(min(math.hypot(e_[0]-c[0],e_[1]-c[1]) for c in st) for e_ in(q,r))<ww-.15 for _t,st,_z,ww,nm in STREETS) or any(math.hypot(mx-g[0],my-g[1])<g[2] for g in GAPS): continue
            yield q,r
def wall_(p,h=1.0,m='dark',cap='kerb',w=.17,down=.6):
    for a,b in pieces(p):
        L=math.hypot(b[0]-a[0],b[1]-a[1]) or 1;n=((a[1]-b[1])/L*w,(b[0]-a[0])/L*w);ga,gb=ground(*a),ground(*b);SOLID.append((a,b,.2))
        P4=lambda s,z0,z1:[(a[0]+n[0]*s,a[1]+n[1]*s,ga+z0),(b[0]+n[0]*s,b[1]+n[1]*s,gb+z0),(b[0]+n[0]*s,b[1]+n[1]*s,gb+z1),(a[0]+n[0]*s,a[1]+n[1]*s,ga+z1)]
        quad(m,P4(1,-down,h));quad(m,P4(-1,-down,h)[::-1]);T_=P4(1.25,0,h+.07);U_=P4(-1.25,0,h+.07);V_=P4(1.25,h-.03,h+.07);X_=P4(-1.25,h-.03,h+.07);quad(cap,[T_[3],T_[2],U_[2],U_[3]]);quad(cap,V_);quad(cap,X_[::-1])
def fence_(p,h=1.1,m='bmetal',bars=True,gap=.14):
    for a,b in pieces(p,2.0):
        L=math.hypot(b[0]-a[0],b[1]-a[1]) or 1;ux=((b[0]-a[0])/L,(b[1]-a[1])/L);ga,gb=ground(*a),ground(*b);SOLID.append((a,b,.15));f=lambda s,z:(a[0]+ux[0]*s,a[1]+ux[1]*s,ga+(gb-ga)*s/L+z)
        tube(m,f(0,-.2),f(0,h+.08),.03,5)
        for z in (.14,h-.04): quad(m,[f(0,z),f(L,z),f(L,z+.035),f(0,z+.035)])
        if bars:
            for k in range(1,int(L/gap)): quad(m,[f(k*gap-.009,.14),f(k*gap+.009,.14),f(k*gap+.009,h),f(k*gap-.009,h)])
def hedge_(p,h=1.3,w=.4,den=9):
    for a,b in pieces(p,1.0):
        SOLID.append((a,b,w*.8));L=math.hypot(b[0]-a[0],b[1]-a[1]);g=ground(*a)
        for _ in range(int(den*L*h*2.2)):
            t=random.random();c=Vector((a[0]+(b[0]-a[0])*t+random.uniform(-w,w),a[1]+(b[1]-a[1])*t+random.uniform(-w,w),g+h*random.random()**.6));u=Vector([random.gauss(0,1) for _ in range(3)]).normalized()*.17;v=u.cross(Vector([random.gauss(0,1) for _ in range(3)])).normalized()*.17;quad('leafy',[c-u-v,c+u-v,c+u+v,c-u+v])
def area_walls():
    for t,p,i in WY:
        k=t.get('barrier')
        if i in(942855233,962070666,973485628,942804883,947510730,947510731): continue
        if k=='wall': wall_(p,1.05)
        elif k=='retaining_wall': wall_(p,.75)
        elif k=='fence': fence_(p)
        elif k=='hedge': hedge_(p)
    kerbs()
    for s in (-1,1):   # bridge sides
        a,b=Vector(MB[0]),Vector(MB[1]);d=(b-a).normalized();n=Vector((-d.y,d.x))*3.2*s
        for k in range(6):
            q=[a.lerp(b,(k+j)/6)+n for j in (0,1)];z=[hA+(hB-hA)*(k+j)/6 for j in (0,1)];SOLID.append((tuple(q[0]),tuple(q[1]),.2))
            for o in (0,.35): e_=[v+n.normalized()*o for v in q];quad('dark',[(*e_[0],z[0]-3.6),(*e_[1],z[1]-3.6),(*e_[1],z[1]+1.05),(*e_[0],z[0]+1.05)])
            e_=[v+n.normalized()*o for v in q for o in (-.05,.4)];quad('kerb',[(*e_[0],z[0]+1.08),(*e_[1],z[0]+1.08),(*e_[3],z[1]+1.08),(*e_[2],z[1]+1.08)])
    a,b=Vector(MB[0]),Vector(MB[1]);d=(b-a).normalized();n=Vector((-d.y,d.x))*3.2
    for k in range(8): q,r=a.lerp(b,k/8),a.lerp(b,(k+1)/8);z0,z1=hA+(hB-hA)*k/8,hA+(hB-hA)*(k+1)/8;quad('lane',[(*(q-n),z0),(*(r-n),z1),(*(r+n),z1),(*(q+n),z0)][::-1])
    for o in (-.42,13.8):   # the High Street crosses the river here
        x=63.;X0_,X1_=BE if o<0 else BW_
        def arch(x,up=0):   # underside of the arch, up= how far outside it
            c,h=(X0_+X1_)/2,(X1_-X0_)/2+up;t=(x-c)/h;return None if abs(t)>=1 else RVZ+1.0+(1.42+up)*math.sqrt(1-t*t)
        y_=lambda x:-o-yc(x)
        k_=62.
        while k_<84:   # the wall face, open where the river runs through
            a_,b_=k_,k_+.4;m_=arch((a_+b_)/2)
            for w in (-.17,.17): za,zb=[(arch(q) or RVZ+1.0) if m_ else RVZ-1.2 for q in (a_,b_)];quad('dark',[(a_,y_(a_)+w,za),(b_,y_(b_)+w,zb),(b_,y_(b_)+w,gz(b_)+.15),(a_,y_(a_)+w,gz(a_)+.15)])
            k_+=.4
        sd=.24 if o<0 else -.24;N=19;c,h=(X0_+X1_)/2,(X1_-X0_)/2
        rg=lambda u,q:(c+(h+u)*math.cos(q),RVZ+1.0+(1.42+u)*math.sin(q))
        for i in range(N):   # the ring of arch stones
            q0,q1=math.pi*(i+.04)/N,math.pi*(i+.96)/N;p=[rg(0,q0),rg(0,q1),rg(.42,q1),rg(.42,q0)];quad('quoin',[(X,y_(X)+sd,Z) for X,Z in p]);quad('quoin',[(p[0][0],y_(p[0][0])+sd,p[0][1]),(p[1][0],y_(p[1][0])+sd,p[1][1]),(p[1][0],y_(p[1][0]),p[1][1]),(p[0][0],y_(p[0][0]),p[0][1])])
        for X in (X0_,X1_):   # and the stone it springs from
            s_=-1 if X==X0_ else 1;quad('quoin',[(X,y_(X)+sd,RVZ-1),(X+s_*.42,y_(X+s_*.42)+sd,RVZ-1),(X+s_*.42,y_(X+s_*.42)+sd,RVZ+1),(X,y_(X)+sd,RVZ+1)])
            g_=1 if o<0 else -1   # walls that hold the banks back, stepping down away from the road
            for j in range(5): xa,xb=X+s_*j*.45,X+s_*(j+1)*.45;ya,yb=y_(X)+g_*j*1.1,y_(X)+g_*(j+1)*1.1;tp=gz(X)+.55-j*.42;[quad('dark',[(xa+e,ya,RVZ-1),(xb+e,yb,RVZ-1),(xb+e,yb,tp),(xa+e,ya,tp)]) for e in (0,s_*.35)];quad('kerb',[(xa,ya,tp),(xb,yb,tp),(xb+s_*.35,yb,tp),(xa+s_*.35,ya,tp)]);quad('dark',[(xb,yb,tp-.42),(xb+s_*.35,yb,tp-.42),(xb+s_*.35,yb,tp),(xb,yb,tp)])
        for k in range(8): x0_,x1_=63+k*2.4,63+(k+1)*2.4;quad('kerb',[(x0_,y_(x0_)+sd,gz(x0_)-.02),(x1_,y_(x1_)+sd,gz(x1_)-.02),(x1_,y_(x1_)+sd,gz(x1_)+.14),(x0_,y_(x0_)+sd,gz(x0_)+.14)])
        if o<0:   # the tunnel between the two faces
            def bar(t,i):
                a0=BE[0]+(BW_[0]-BE[0])*t;a1=BE[1]+(BW_[1]-BE[1])*t;c,h=(a0+a1)/2,(a1-a0)/2;O=-.42+(13.8+.42)*t
                X,Z=(a1,RVZ-1) if i==0 else (a0,RVZ-1) if i==14 else (c+h*math.cos(math.pi*(i-1)/12),RVZ+1.0+1.42*math.sin(math.pi*(i-1)/12));return (X,-O-yc(X),Z)
            for t in range(10):
                for i in range(14): quad('dark',[bar(t/10,i),bar((t+1)/10,i),bar((t+1)/10,i+1),bar(t/10,i+1)])
        while x<82:
            c0,c1=-o-yc(x),-o-yc(x+1);z0,z1=gz(x)+.1,gz(x+1)+.1;SOLID.append(((x,c0),(x+1,c1),.2))
            for w in (-.17,.17): quad('dark',[(x,c0+w,z0),(x+1,c1+w,z1),(x+1,c1+w,z1+1.05),(x,c0+w,z0+1.05)])
            quad('kerb',[(x,c0-.22,z0+1.08),(x+1,c1-.22,z1+1.08),(x+1,c1+.22,z1+1.08),(x,c0+.22,z0+1.08)]);x+=1
    d=0;L=sum(math.dist(a,b) for a,b in zip(SS,SS[1:]));n=int(L/.95)   # stepping stones
    for k in range(n+1):
        s=L*k/n;a,b=SS[0],SS[1];l0=math.dist(a,b)
        if s>l0: s-=l0;a,b=SS[1],SS[2]
        t=s/math.dist(a,b);x,y=a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t;an=random.uniform(-.2,.2)+math.pi/2;c,sn=math.cos(an),math.sin(an);f=lambda u,v,z:(x+u*c-v*sn,y+u*sn+v*c,wl+z);w,l=.33+random.uniform(-.04,.05),.52+random.uniform(-.06,.08);tp=[(-l,-w),(l,-w),(l,w),(-l,w)]
        quad('quoin',[f(u,v,.32) for u,v in tp])
        for (u,v),(u2,v2) in zip(tp,tp[1:]+tp[:1]): quad('quoin',[f(u*1.12,v*1.12,-.4),f(u2*1.12,v2*1.12,-.4),f(u2,v2,.32),f(u,v,.32)])
ENDS={}
def kerbs():   # raised pavements and kerbs along the named side streets
    for t,q,z,w,named in STREETS:
        if not named: continue
        both=t['name'] in('Smithy Lane',)
        for s in (-1,1):
            first=None;last=-9
            for k in range(len(q)-1):
                a,b=Vector(q[k]),Vector(q[k+1]);d=b-a
                if d.length<.2: continue
                p0,p2=Vector(q[max(0,k-1)]),Vector(q[min(len(q)-1,k+2)]);n0=(b-p0).normalized();n1=(p2-a).normalized();n0=Vector((-n0.y,n0.x))*s;n1=Vector((-n1.y,n1.x))*s;za,zb=z[k],z[k+1];g0,g1=(lambda o:ground(*(a+n0*o))),(lambda o:ground(*(b+n1*o)));P=lambda o,h:[(*(a+n0*o[0]),g0(o[0])+h[0]),(*(b+n1*o[0]),g1(o[0])+h[0]),(*(b+n1*o[1]),g1(o[1])+h[1]),(*(a+n0*o[1]),g0(o[1])+h[1])];za,zb=g0(w),g1(w)
                m=a+n0*(w+.7);oo=-(m.y+yc(m.x))
                if -.6<oo<14.1 or 15<m.x<33 and m.y<CY1 or not(AX0+3<m.x<AX1-3 and AY0+3<m.y<AY1-3): continue
                if any(st is not q and min(math.hypot(m.x-r[0],m.y-r[1]) for r in st[::2])<ww+.9 for _,st,_z,ww,_n in STREETS): continue
                quad('kerb',P((w,w),(-.05,.11)));quad('kerb',P((w,w+.15),(.11,.11)))
                quad('flag',P((w+.15,w+2.0),(.11,.11)));quad('kerb',P((w+2.0,w+2.0),(.11,-.3)))
                if last!=k-1: quad('kerb',[(*(a+n0*w),za-.1),(*(a+n0*(w+2)),g0(w+2)-.1),(*(a+n0*(w+2)),g0(w+2)+.11),(*(a+n0*w),za+.11)])
                if first is None or last!=k-1: first=k
                last=k;endq=[(*(b+n1*w),zb-.1),(*(b+n1*(w+2)),g1(w+2)-.1),(*(b+n1*(w+2)),g1(w+2)+.11),(*(b+n1*w),zb+.11)];ENDS[(id(q),s,first)]=endq
                if both or s==(1 if t['name']!='New Street' else NSIDE): [quad('yellow',P((o,o+.07),(.03,.03))) for o in (w-.42,w-.22)]
    for e in ENDS.values(): quad('kerb',e)
NSIDE=1
# ---- things standing about
def frame(x,y,ang=0,z=None):
    z=ground(x,y) if z is None else z;c,s=math.cos(ang),math.sin(ang);globals()['XF']=lambda p:(x+c*p[0]-s*p[1],y+s*p[0]+c*p[1],z+p[2]);globals()['XFM']=Matrix(((c,-s,0,x),(s,c,0,y),(0,0,1,z),(0,0,0,1)))
def unframe(): globals()['XF']=None;globals()['XFM']=None
def bench(x,y,a):
    frame(x,y,a)
    for i in range(3): box('wood',-.8,.8,-.25+i*.16,-.12+i*.16,.44,.48)
    for i in range(2): box('wood',-.8,.8,.24,.28,.6+i*.17,.72+i*.17)
    for s in (-.65,.65): box('iron',s-.03,s+.03,-.24,.28,0,.44);box('iron',s-.03,s+.03,.24,.3,.4,.9)
    unframe()
def bin_(x,y): frame(x,y);tube('blackp',(0,0,0),(0,0,.95),.25,10);tube('blackp',(0,0,.95),(0,0,1.02),.29,10);disc_top('blackp',0,0,1.02,.29);unframe()
def disc_top(m,x,y,z,r,n=12): quad(m,[(x+r*math.cos(i*2*math.pi/n),y+r*math.sin(i*2*math.pi/n),z) for i in range(n)]) if n==4 else [quad(m,[(x,y,z),(x+r*math.cos(i*2*math.pi/n),y+r*math.sin(i*2*math.pi/n),z),(x+r*math.cos((i+1)*2*math.pi/n),y+r*math.sin((i+1)*2*math.pi/n),z)]) for i in range(n)]
def parasol(x,y,m='dgrey',r=1.35,h=2.35,shut=False):   # in the current frame
    tube('fence',(x,y,0),(x,y,h+.35),.025,6);tube('blackp',(x,y,0),(x,y,.08),.26,10);n=8
    if shut: tube(m,(x,y,1.15),(x,y,2.5),.09,8);return
    for i in range(n): a,b=i*2*math.pi/n,(i+1)*2*math.pi/n;p,q=(x+r*math.cos(a),y+r*math.sin(a),h),(x+r*math.cos(b),y+r*math.sin(b),h);quad(m,[(x,y,h+.38),p,q]);quad(m,[p,q,(q[0],q[1],h-.14),(p[0],p[1],h-.14)])
def seat(x,y,a,m='blackp'):
    c,s=math.cos(a),math.sin(a);f=lambda u,v,z:(x+u*c-v*s,y+u*s+v*c,z);quad(m,[f(-.2,-.2,.45),f(.2,-.2,.45),f(.2,.2,.45),f(-.2,.2,.45)]);quad(m,[f(-.2,.2,.55),f(.2,.2,.55),f(.2,.24,.88),f(-.2,.24,.88)])
    for u in (-.18,.18):
        for v in (-.18,.18): quad(m,[f(u-.015,v,0),f(u+.015,v,0),f(u+.015,v,.45 if v<0 else .88),f(u-.015,v,.45 if v<0 else .88)])
def cafe(x,y,m='wood',c='blackp',n=3):
    tube(c,(x,y,0),(x,y,.72),.03,6);disc_top(m,x,y,.74,.36);disc_top(c,x,y,.02,.2,8);o=random.random()*6
    for k in range(n): a=o+k*2*math.pi/n;seat(x+.62*math.cos(a),y+.62*math.sin(a),a-math.pi/2,c)
def picnic(x,y,a=0,m='wood'):
    c,s=math.cos(a),math.sin(a);f=lambda u,v,z:(x+u*c-v*s,y+u*s+v*c,z)
    def b(u0,u1,v0,v1,z0,z1): q=[f(u,v,z) for z in (z0,z1) for v in (v0,v1) for u in (u0,u1)];[quad(m,[q[i] for i in k]) for k in ((0,1,5,4),(1,3,7,5),(3,2,6,7),(2,0,4,6),(4,5,7,6))]
    b(-.85,.85,-.38,.38,.72,.76);b(-.85,.85,-.78,-.52,.43,.47);b(-.85,.85,.52,.78,.43,.47)
    for u in (-.6,.6): b(u-.03,u+.03,-.75,.75,.34,.41);quad(m,[f(u,-.62,0),f(u,-.52,0),f(u,-.2,.72),f(u,-.3,.72)]);quad(m,[f(u,.62,0),f(u,.52,0),f(u,.2,.72),f(u,.3,.72)])
def tub(x,y,h=.45,r=.3,m='blackp',f=None):
    box(m,x-r,x+r,y-r,y+r,0,h)
    for _ in range(26): c=Vector((x+random.uniform(-r,r),y+random.uniform(-r,r),h+random.random()*.4));u=Vector([random.gauss(0,1) for _ in range(3)]).normalized()*.09;v=u.cross(Vector([random.gauss(0,1) for _ in range(3)])).normalized()*.09;quad(random.choice(f) if f and random.random()<.4 else 'leafy',[c-u-v,c+u-v,c+u+v,c-u+v])
def aboard(x,y,a,s,m='blackp'):
    c,sn=math.cos(a),math.sin(a);f=lambda u,v,z:(x+u*c-v*sn,y+u*sn+v*c,z)
    for d in (-1,1): quad(m,[f(-.3,.25*d,0),f(.3,.25*d,0),f(.3,.03*d,1.05),f(-.3,.03*d,1.05)])
    letters(s,.62/max(4,len(s))*1.5,'paper',f(0,-.15,.7),rotz=a,font='trebucbd.ttf',rx=78)
def awning(x0,x1,z,d,m,val=None,s=None,tc='paper',drop=.55):   # sloping blind with a hanging edge
    quad(m,[(x0,-d,z-drop),(x1,-d,z-drop),(x1,-.06,z),(x0,-.06,z)]);quad(val or m,[(x0,-d,z-drop-.24),(x1,-d,z-drop-.24),(x1,-d,z-drop),(x0,-d,z-drop)])
    for x in (x0,x1): quad(m,[(x,-d,z-drop),(x,-.06,z-drop),(x,-.06,z)])
    if s: words(s,x0,x1,z-drop-.24,z-drop,tc,'georgiab.ttf',.7,-d-.02)
def lantern(x,z):
    tube('iron',(x,-.02,z+.45),(x,-.42,z+.5),.014,5);G_('TAG',1);box('curt',x-.08,x+.08,-.5,-.34,z,z+.3);G_('TAG',0)
    for a in (-.09,.09):
        for b in (-.51,-.33): box('iron',x+a-.012,x+a+.012,b-.012,b+.012,z-.02,z+.32)
    box('iron',x-.11,x+.11,-.53,-.31,z+.3,z+.36)
def things():
    for t,(x,y) in PTS:
        o=-(y+yc(x))
        if -.3<o<4.2: y=-yc(x)-3.9
        if 4.2<=o<13.7: y=-yc(x)-13.0
        if t.get('amenity')=='bench':
            r=min(ROUTE,key=lambda q:math.hypot(q[0]-x,q[1]-y));bench(x,y,math.atan2(r[1]-y,r[0]-x)+math.pi/2)
        elif t.get('amenity')=='waste_basket': bin_(x,y)
        elif t.get('amenity')=='telephone': kiosk(x,y)
        elif t.get('amenity')=='post_box': frame(x,y);tube('postred',(0,0,0),(0,0,1.45),.24,14);tube('postred',(0,0,1.45),(0,0,1.55),.28,14);unframe()
        elif t.get('man_made')=='cross' or t.get('historic')=='memorial':
            frame(x,y);w=1.1 if t.get('man_made')=='cross' else .5
            for k in range(3): box('quoin',-w+k*.28,w-k*.28,-w+k*.28,w-k*.28,k*.2,k*.2+.2)
            box('quoin',-.18,.18,-.18,.18,.6,3.4 if w>1 else 1.4)
            if w>1: box('quoin',-.6,.6,-.15,.15,2.5,2.85)
            unframe()
        elif t.get('tourism')=='artwork': frame(x,y);box('quoin',-.4,.4,-.4,.4,0,.5);tube('bmetal' if t.get('material')=='metal' else 'wood',(0,0,.5),(0,0,2.1),.22,8);unframe()
        elif t.get('playground'): play(t['playground'],x,y)
def kiosk(x,y):
    frame(x,y);box('postred',-.45,.45,-.45,.45,0,.35);box('postred',-.45,.45,-.45,.45,2.1,2.45);box('postred',-.38,.38,-.38,.38,2.45,2.55)
    for a in (-.42,.42):
        for b in (-.42,.42): box('postred',a-.05,a+.05,b-.05,b+.05,.35,2.1)
    for a in (-.43,.43):
        for z in (.7,1.05,1.4,1.75): box('postred',a-.015,a+.015,-.4,.4,z,z+.03);box('postred',-.4,.4,a-.015,a+.015,z,z+.03)
        quad('glass',[(a,-.4,.35),(a,.4,.35),(a,.4,2.1),(a,-.4,2.1)]);quad('glass',[(-.4,a,.35),(.4,a,.35),(.4,a,2.1),(-.4,a,2.1)])
    for a in (-.46,.46): box('paper',-.32,.32,a-.012,a+.012,2.17,2.32)
    unframe()
def play(k,x,y):
    frame(x,y,random.choice((0,.5,1.2)));r='postred'
    if k=='roundabout':
        tube('mgrey',(0,0,.1),(0,0,.18),1.1,16);disc_top('mgrey',0,0,.18,1.1,16)
        for i in range(6): a=i*math.pi/3;c,s=math.cos(a),math.sin(a);tube(r,(1.0*c,1.0*s,.18),(1.0*c,1.0*s,.95),.025,5);tube(r,(1.0*c,1.0*s,.95),(.15*c,.15*s,.95),.025,5)
    elif k=='swing':
        for u in (-1.9,1.9):
            for v in (-1,1): tube(r,(u*1.08,v,0),(u,0,2.4),.045,6)
        tube(r,(-1.9,0,2.4),(1.9,0,2.4),.05,6)
        for u in (-.9,.9):
            for s in (-.22,.22): tube('iron',(u+s,0,2.4),(u+s,0,.5),.008,4)
            box('blackp',u-.24,u+.24,-.1,.1,.46,.5)
    elif k=='slide':
        for u in (-.35,.35): tube(r,(u,1.6,0),(u,1.0,1.7),.03,5);tube(r,(u,.4,0),(u,.4,2.5),.03,5);tube(r,(u,1.0,0),(u,1.0,2.5),.03,5)
        for i in range(6): box('mgrey',-.35,.35,1.55-i*.1,1.6-i*.1,.2+i*.27,.24+i*.27)
        box('mgrey',-.35,.35,.4,1.0,1.65,1.7);quad('lgrey',[(-.28,.4,1.68),(.28,.4,1.68),(.28,-2.2,.3),(-.28,-2.2,.3)])
        for s in (-.3,.3): quad(r,[(s,.4,1.68),(s,-2.2,.3),(s,-2.2,.5),(s,.4,1.9)])
    elif k=='climbingframe':
        for u in (-1.6,0,1.6):
            for v in (-.8,.8): tube('cgreen',(u,v,0),(u,v,2.6),.05,6)
        box('fence',-1.6,1.6,-.8,.8,1.2,1.26)
        for v in (-.8,.8):
            for z in (1.7,2.1): tube('yell',(-1.6,v,z),(1.6,v,z),.025,5)
        for a,b in ((-1.6,0),(0,1.6)): m_=(a+b)/2;quad('yell',[(a-.1,-1,2.5),(b+.1,-1,2.5),(m_,0,3.2)]);quad('yell',[(a-.1,1,2.5),(b+.1,1,2.5),(m_,0,3.2)]);quad('yell',[(a-.1,-1,2.5),(a-.1,1,2.5),(m_,0,3.2)]);quad('yell',[(b+.1,-1,2.5),(b+.1,1,2.5),(m_,0,3.2)])
    elif k=='seesaw': tube(r,(0,-.3,0),(0,-.3,.55),.05,6);tube(r,(0,.3,0),(0,.3,.55),.05,6);tube(r,(0,-.3,.55),(0,.3,.55),.04,6);box('yell',-1.6,1.6,-.12,.12,.5,.58)
    unframe()
# ---- pub and cafe terraces, and the buildings made by hand
def octo(m,x,y,r,z0,z1,r1=None):
    r1=r if r1 is None else r1
    for i in range(8): a,b=(i+.5)*math.pi/4,(i+1.5)*math.pi/4;p=lambda t,r,z:(x+r*math.cos(t),y+r*math.sin(t),z);quad(m,[p(a,r,z0),p(b,r,z0),p(b,r1,z1),p(a,r1,z1)] if r1>.01 else [p(a,r,z0),p(b,r,z0),(x,y,z1)])
def lancet(x0,x1,z0,z1,y,sur='quoin'): flat(x0,x1,z0,z1,sur,'bmetal',y,sw=.12);c,r=(x0+x1)/2,(x1-x0)/2;[disc(m,c,z1,a,b,y-d,0,180,8) for m,a,b,d in (('inner',0,r,.034),('glass',0,r,.04),(sur,r,r+.16,.035))]
def methodist():
    ux=(.852,.523);cx,cy=-124.6,-12.4;g=ground(cx+.6,cy-1.6);frame(cx,cy,math.atan2(ux[1],ux[0]),g);m='buff';D0=2.1
    def gable(x0,x1,y0,y1,e,r,mm=m,ov=.25):
        c=(x0+x1)/2;[quad(mm,[(x,y0,-2),(x,y1,-2),(x,y1,e),(x,y0,e)]) for x in (x0,x1)]
        for y in (y0,y1): quad(mm,[(x0,y,-2),(x1,y,-2),(x1,y,e),(x0,y,e)]);quad(mm,[(x0,y,e),(x1,y,e),(c,y,r)])
        for a in (x0-ov,x1+ov): k=(r-e)/((x1-x0)/2);quad('slate',[(a,y0-.05,e-k*ov),(a,y1,e-k*ov),(c,y1,r+.05),(c,y0-.05,r+.05)])
        for a in (x0,x1): tube('kerb',(a,y0-.08,e),(c,y0-.08,r+.12),.13,6)
    gable(-6.6,6.6,3.2,32,9.6,14.2);gable(-4.3,4.3,0,5,9.4,13.9)
    for x0,x1 in ((-8.8,-4.3),): quad(m,[(x0,1.6,-2),(x1,1.6,-2),(x1,1.6,7.2),(x0,1.6,7.2)]);quad(m,[(x0,1.6,-2),(x0,12,-2),(x0,12,7.2),(x0,1.6,7.2)]);quad('slate',[(x0-.2,1.4,7.1),(x1,1.4,7.1),(x1,12,9.3),(x0-.2,12,8)])
    octo(m,6.1,2.2,2.1,-2,13.2);octo('quoin',6.1,2.2,2.25,13.2,13.6);octo(m,6.1,2.2,1.75,13.6,16);octo('quoin',6.1,2.2,2.0,16,16.3);octo('slate',6.1,2.2,1.95,16.3,21.2,.01);tube('iron',(6.1,2.2,21),(6.1,2.2,22),.03,5)
    for x,w,z0,z1 in ((-1.55,.95,6.0,8.9),(0,1.1,6.0,9.7),(1.55,.95,6.0,8.9)): lancet(x-w/2,x+w/2,z0,z1,-.02)
    for x in (-3.5,3.4): lancet(x-.28,x+.28,6.2,7.9,-.02)
    for x in (-3.35,3.35): lancet(x-.3,x+.3,2.9,4.4,-.02)
    for x in (-.75,.75):   # two round-headed blue doors at the head of the steps
        box('royal',x-.6,x+.6,-.06,.0,D0,D0+2.1);disc('royal',x,D0+2.1,0,.6,-.05,0,180,10);disc('quoin',x,D0+2.1,.6,.85,-.08,0,180,12);box('quoin',x-.02,x+.02,-.08,-.05,D0,D0+2.6)
        for s in (-.72,.72): box('quoin',x+s-.1,x+s+.1,-.1,0,D0,D0+2.1)
    box('quoin',-4.3,4.3,-.12,0,5.3,5.6);tube('kerb',(0,-.05,14),(0,-.05,14.7),.12,6)
    for x in (-7.4,-6.0): lancet(x-.3,x+.3,2.8,5.0,1.58)
    for a in (-1.9,-1.1,-.3): r=2.1;x,y=6.1+r*.93*math.cos(a-.8),2.2+r*.93*math.sin(a-.8)
    for z0,z1 in ((3.0,4.8),(7.6,9.6),(14,15.5)):   # slits on the tower's front
        yy=2.2-(2.1 if z0<13 else 1.75)*.924;lancet(5.85,6.35,z0,z1,yy)
    # a stone landing with a flight down each side
    box('dark',-2.4,2.4,-2.2,0,-1.5,D0);box('kerb',-2.5,2.5,-2.3,0,D0-.02,D0+.05);rail(-2.4,2.4,2.2,D0,1.0)
    for s in (-1,1):
        n=11
        for k in range(n): x0=s*(2.4+k*.3);x1=s*(2.4+(k+1)*.3);a,b=min(x0,x1),max(x0,x1);box('flag' if 0 else 'kerb',a,b,-1.6,0,-1.5,D0-(k+1)*D0/(n+1))
        z=lambda x:D0-(abs(x)-2.4)/3.3*D0
        for k in range(12): x=s*(2.4+k*.29);quad('bmetal',[(x-.01,-1.6,z(x)-.1),(x+.01,-1.6,z(x)-.1),(x+.01,-1.6,z(x)+.95),(x-.01,-1.6,z(x)+.95)])
        tube('bmetal',(s*2.4,-1.6,D0+.95),(s*5.7,-1.6,.95),.025,5);tube('bmetal',(s*2.4,-1.6,D0+.2),(s*5.7,-1.6,.2),.02,5)
    unframe();frame(cx+ux[1]*2.24,cy-ux[0]*2.24,math.atan2(ux[1],ux[0]),g);sign(-1.5,1.5,.85,1.6,'royal','METHODIST CHURCH','paper',d=.05);unframe()
def spire():   # Sacred Heart's tower
    g=gz(146)+.1;x,y=146.6,-19.2;s=1.75;box('dark',x-s,x+s,y-s,y+s,g-1,g+11.5);box('quoin',x-s-.12,x+s+.12,y-s-.12,y+s+.12,g+11.5,g+11.8);octo('dark',x,y,1.75,g+11.8,g+15.6);octo('quoin',x,y,1.95,g+15.6,g+15.9);octo('slate',x,y,1.85,g+15.9,g+21.5,.01)
    for i in range(8):
        a=i*math.pi/4;frame(x+1.62*math.cos(a),y+1.62*math.sin(a),a+math.pi/2,g);flat(-.22,.22,12.4,14.9,'quoin','bmetal',0,sw=.1);unframe()
    for a,dx,dy in ((0,0,-1),(math.pi/2,1,0),(math.pi,0,1)):
        frame(x+dx*s,y+dy*s,a,g);disc('quoin',0,8.6,.75,1.0,-.05);disc('inner',0,8.6,0,.75,-.03);disc('glass',0,8.6,0,.75,-.04);[disc('quoin',.38*math.cos(k*math.pi/2+.78),8.6+.38*math.sin(k*math.pi/2+.78),.27,.34,-.05,n=10) for k in range(4)];unframe()
def greenes():
    g=ground(-59.5,-86.5)+.12;P_=lambda x,y,z:(x,y,g+z);x0,x1,y0,y1=-64.2,-55,-99,-88.6
    for a in ((x0-.7,x1+.9,y0-.7,y1+1.4,3.05,3.3),): box('bmetal',a[0],a[1],a[2],a[3],g+a[4],g+a[5])
    box('buff',x0,-60.6,y0,y1,g-1,g+3.05);box('fence',x0-.4,x1+.6,y0-.4,y1+1.2,g-.3,g+.02);tube('bmetal',(-62.5,-95,g+3.3),(-62.5,-95,g+4.6),.3,10)
    fr=[((-60.6,y1),(x1,y1)),((x1,y1),(x1,y0)),((x1,y0),(-60.6,y0))]
    for a,b in fr:
        L=math.dist(a,b);n=round(L/1.45);SOLID.append((a,b,.2))
        for k in range(n+1): x,y=a[0]+(b[0]-a[0])*k/n,a[1]+(b[1]-a[1])*k/n;box('bmetal',x-.06,x+.06,y-.06,y+.06,g,g+3.05)
        for z in (.55,2.45): tube('bmetal',(*a,g+z),(*b,g+z),.04,4)
        quad('bmetal',[(*a,g),(*b,g),(*b,g+.55),(*a,g+.55)]);quad('glass',[(*a,g+.55),(*b,g+.55),(*b,g+3.05),(*a,g+3.05)])
    G_('TAG',1);quad('inner',[(-60.5,y0,g),(-60.5,y1,g),(-60.5,y1,g+3),(-60.5,y0,g+3)]);quad('wood',[(-60.5,y0,g+.05),(x1,y0,g+.05),(x1,y1,g+.05),(-60.5,y1,g+.05)]);quad('wood',[(-60.5,y0,g+3),(x1,y0,g+3),(x1,y1,g+3),(-60.5,y1,g+3)])
    for i in range(3):
        for j in range(4): x,y=-59.4+i*1.6,-97.6+j*2.5;tube('fence',(x,y,g+.05),(x,y,g+.75),.05,5);disc_top('fence',x,y,g+.77,.42);tube('orange',(x,y,g+2.1),(x,y,g+2.4),.22,8)
    G_('TAG',0);frame(-57.8,y1+1.42,math.pi,g);letters("GREENE'S",.42,'goldp',(0,-.03,3.18),font='georgiab.ttf');unframe();SHOPS.append((Vector((-57.8,-88,g+2)),Vector((0,1,0)),1.2,1));SHOPS.append((Vector((-54.4,-94,g+2)),Vector((1,0,0)),1.2,1));SOLID.append(((x0,y1),(-60.6,y1),.3))
    for x,y in ((-62,-85.6),(-58.2,-85.8),(-54.2,-86.2)): frame(x,y);picnic(0,0,.2);unframe()
def lights(p,q,z=2.6,sag=.25,n=None):   # warm festoon bulbs, lit whenever the pub is
    n=n or max(3,int(math.dist(p,q)/.55));za,zb=ground(*p)+z,ground(*q)+z
    f=lambda t:(p[0]+(q[0]-p[0])*t,p[1]+(q[1]-p[1])*t,za+(zb-za)*t-sag*4*t*(1-t))
    for i in range(n):
        tube('black',f(i/n),f((i+1)/n),.007,4);x,y,z_=f((i+.5)/n);box('warm',x-.022,x+.022,y-.022,y+.022,z_-.08,z_-.03)
def post(x,y,h=2.7,m='wood'): z=ground(x,y);tube(m,(x,y,z),(x,y,z+h),.05,6)
def canopy(x,y,w,d,ang,col,h=2.25):   # a pop-up gazebo
    frame(x,y,ang);c=[(-w/2,-d/2),(w/2,-d/2),(w/2,d/2),(-w/2,d/2)]
    for a in c: tube('lgrey',(*a,0),(*a,h),.03,6)
    for a,b in zip(c,c[1:]+c[:1]): quad(col,[(*a,h),(*b,h),(0,0,h+.75)]);quad(col,[(*a,h-.28),(*b,h-.28),(*b,h),(*a,h)])
    unframe()
def leanto(x,y,ang,L,d,n):   # timber shelter against a wall: open front, slate roof
    frame(x,y,ang);quad('slate',[(-.2,-.05,2.95),(L+.2,-.05,2.95),(L+.2,d+.25,2.35),(-.2,d+.25,2.35)]);quad('wood',[(-.2,-.05,2.88),(L+.2,-.05,2.88),(L+.2,d+.25,2.28),(-.2,d+.25,2.28)][::-1]);box('wood',-.2,L+.2,d+.2,d+.28,2.2,2.36)
    for k in range(n+1): X=L*k/n;box('wood',X-.06,X+.06,d-.06,d+.06,0,2.32)
    box('wood',.1,L-.1,.05,.5,.42,.48);box('wood',.1,L-.1,.05,.1,.48,.95)
    for k in range(n): X=L*(k+.5)/n;box('wood',X-.55,X+.55,.8,1.35,.72,.76);tube('blackp',(X,1.07,0),(X,1.07,.72),.04,6);box('warm',X-.05,X+.05,d*.5-.05,d*.5+.05,2.38,2.5)
    unframe()
def gardens():   # beer gardens: where they are is from the map and from above, how they are laid out is a guess
    # the Hare and Hounds: down the car park side and round the back
    fence_([(-3.4,2.4),(-6.2,9),(-8,13.5),(-7.2,25),(5.9,25.6)],1.5,'wood',True,.16)
    canopy(-2.75,6.0,2.9,4.4,.2,'curt');frame(-3.4,5.2,.2);picnic(0,0,math.pi/2);unframe();frame(-3.9,8.0,.35);cafe(0,0);unframe()
    for x,y,a in ((-5.9,20.6,.1),(-2.2,20.4,0),(-2.4,23.4,0),(1.2,21.4,.1)): frame(x,y,a);picnic(0,0,0);unframe()
    for x,y,m in ((-5.9,20.6,'curt'),(-2.2,20.4,'lgrey'),(1.2,21.4,'curt')): frame(x,y);parasol(0,0,m,1.45);unframe()
    frame(3.6,24.4,0);box('wood',-1.7,1.7,-.9,.9,0,1.05);box('kerb',-1.85,1.85,-1.05,-.6,1.05,1.12);[box('wood',a-.05,a+.05,b-.05,b+.05,1.05,2.4) for a in (-1.65,1.65) for b in (-.85,.85)];box('wood',-1.7,1.7,.82,.9,1.05,2.4);quad('slate',[(-1.95,-1.25,2.35),(1.95,-1.25,2.35),(1.95,1.05,2.75),(-1.95,1.05,2.75)]);box('blackp',-1.3,1.3,.5,.8,1.05,1.9);box('warm',-1.2,1.2,-.1,-.04,2.3,2.36);frame(3.6,23.12,0);letters('OUTDOOR BAR',.24,'goldp',(0,-.03,2.12),font='georgiab.ttf');box('blackp',-1.2,1.2,0,.03,2.06,2.4);unframe()
    for a in (-1,0,1): frame(3.6+a*.8,22.7);tube('blackp',(0,0,0),(0,0,.7),.03,6);disc_top('wood',0,0,.72,.17);unframe()
    for q in ((-7.2,24.6),(-7.6,14.6),(1.9,24.4)): post(*q)
    lights((-7.6,14.6),(-4.2,17.6));lights((-7.2,24.6),(-4.2,17.7));lights((-4.2,17.7),(1.9,24.4));lights((-7.2,24.6),(1.9,24.4));lights((-.2,2.6),(-4.6,8.0));lights((-.2,9.6),(-6.2,9.2))
    g=ground(-2,20);SHOPS.append((Vector((-2,17.7,g+2.4)),Vector((0,1,0)),5,1));SHOPS.append((Vector((3.6,23.4,g+2.2)),Vector((0,-1,0)),3.5,1));SHOPS.append((Vector((-.2,6,g+2.4)),Vector((-1,0,0)),4,1))
    # the pub's own back: outline from the map, windows and doors a guess
    def side(a,b,h,wins=(),dr=None):
        L=math.dist(a,b);frame(*a,math.atan2(b[1]-a[1],b[0]-a[0]),0);H_=[w[:4] for w in wins]+([dr] if dr else []);[wall('pub',*w,[w]) for w in H_]
        def cuts(v,z): v=sorted(set(v));return [p+(q-p)*k/n for p,q in zip(v,v[1:]) for n in (max(1,math.ceil((q-p)/z)),) for k in range(n)]+[v[-1]]
        X_=cuts([0,L]+[v for w in H_ for v in w[:2]],.7);Z_=cuts([-1,h]+[v for w in H_ for v in w[2:4]],.7)
        for p,q in zip(X_,X_[1:]):
            for c,d in zip(Z_,Z_[1:]):
                if not any(w[0]<(p+q)/2<w[1] and w[2]<(c+d)/2<w[3] for w in H_): quad('pub',[(p,0,c),(q,0,c),(q,0,d),(p,0,d)])
        for w in wins: window(*w,sur='lintel',transom=.4)
        if dr: quad('dgreen',[(dr[0],.14,dr[2]),(dr[1],.14,dr[2]),(dr[1],.14,dr[3]),(dr[0],.14,dr[3])]);box('kerb',dr[0]-.12,dr[1]+.12,-.3,.05,dr[2]-.35,dr[2]);box('lintel',dr[0]-.15,dr[1]+.15,-.03,.05,dr[3],dr[3]+.2)
        unframe()
    side((12.08,10.4),(0,10.4),8.38,[(1.4,3.4,6.75,7.75,3),(5.2,6.3,6.75,7.75,2),(8.4,10.4,6.75,7.75,3),(1.6,3.2,4.75,5.75,2),(8.6,10.2,4.75,5.75,2)])
    side((12.08,10.4),(11.5,13.1),3.6);side((11.5,13.1),(6.2,20.5),3.6)
    side((6.2,20.5),(2.2,17.3),3.6,[(1.6,3.4,1.5,2.75,3)])
    side((2.2,17.3),(-4.2,17.5),3.6,[(.7,2.3,1.4,2.7,3),(4.3,5.6,1.4,2.7,2)],(2.95,3.85,.5,2.6))
    side((-4.2,17.5),(-4.2,10.2),3.6,[(2.2,3.8,1.4,2.7,3)]);side((-4.2,10.2),(0,10.2),4.35,[(1.5,2.6,1.5,2.7,2)])
    quad('pub',[(-4.2,17.5,3.6),(-4.2,10.2,3.6),(-4.2,10.2,4.35)])
    for a,b,c,d in (((12.2,10.4),(11.6,13.3),(6.2,20.7),(6.2,10.4)),((6.2,10.4),(6.2,20.7),(2.1,17.5),(2.1,10.4)),((2.1,10.4),(2.1,17.5),(-4.35,17.7),(-4.35,10.1))): quad('slate',[(*a,4.4),(*b,3.62),(*c,3.62),(*d,4.4)])
    YL=[(2.4,17.9),(-4.4,12.5),(-157.6,-26.6),(-160.2,-21.6),(-157.9,-5.4)];LAMPS.extend((x,y,ground(x,y)+4.4) for x,y in YL)   # yard lights on the back walls
    # the Commie: down the side by number 92 and into the yard behind
    fence_([(-163.6,-27.4),(-167.5,-22),(-168,-8),(-160.9,-.2)],1.6,'wood',True,.16)
    leanto(-155.0,-9.1,math.atan2(.843,-.537),7.4,2.3,3)
    for x,y,a,m in ((-155.6,-29.6,-.7,'postred'),(-158.9,-30.3,-.7,'blackp'),(-162.6,-24.2,.2,'lgrey'),(-164.8,-19.6,.1,'lgrey'),(-161.2,-17.4,.1,'postred'),(-165.6,-14.2,0,None)):
        frame(x,y,a);picnic(0,0,0);m and parasol(0,0,m,1.45);unframe()
    for q in ((-167.0,-20.8),(-167.4,-9.2),(-162.4,-27.2)): post(*q)
    lights((-153.4,-23.6),(-160.4,-31.0));lights((-159.8,-22.2),(-167.0,-20.8));lights((-159.8,-22.2),(-167.4,-9.2));lights((-159.8,-22.2),(-162.4,-27.2));lights((-153.6,-17.9),(-167.0,-20.8))
    for p,d in (((-156.5,-25.6),(-.6,-.8,0)),((-159.8,-21.5),(-1,.3,0)),((-158,-5),(-.843,-.537,0))): SHOPS.append((Vector((*p,ground(*p)+2.4)),Vector(d),4.5,1))
def terraces():
    # Abaco: raised stone terrace, railings, blinds and parasols
    p=[(-50.4,-23.8),(-51.4,-16.4),(-54.0,-16.7)];q=[(-55.4,-16.9),(-57.6,-17.2),(-56.4,-25.4)];wall_(p,.7,'buff',down=3.2);wall_(q,.7,'buff',down=2)
    for l in (p,q):
        for a,b in pieces(l,1.6):
            L=math.dist(a,b);n=max(1,int(L/.15));z0,z1=ground(*a)+.75,ground(*b)+.75;f=lambda t,z:(a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t,z0+(z1-z0)*t+z);[quad('bmetal',[f(k/n-.006,0),f(k/n+.006,0),f(k/n+.006,.6),f(k/n-.006,.6)]) for k in range(n)];quad('bmetal',[f(0,.58),f(1,.58),f(1,.62),f(0,.62)])
    for x,y in ((-52.4,-18.8),(-55.6,-19.3),(-52.0,-21.6)): frame(x,y);parasol(0,0,'dgrey',1.45);cafe(.1,.5,'fence');cafe(-.2,-.75,'fence');unframe()
    for x,y in ((-51.6,-17),(-53.6,-17.2),(-57,-17.8),(-56.9,-20)): frame(x,y);tub(0,0,.7,.2,'white',['postred','paper']);unframe()
    frame(-54.2,-15.2,2.9);aboard(0,0,0,'ABACO');unframe()
    x,y=-51.0,-16.0;z=ground(x,y);tube('pole',(x,y,z),(x,y,z+3),.05,8);G_('TAG',1);box('curt',x-.12,x+.12,y-.12,y+.12,z+3.05,z+3.5);G_('TAG',0);octo('pole',x,y,.24,z+3.5,z+3.75,.04)
    # Saints
    for x,y,m in ((-25,-34.6,'lgrey'),(-21.4,-33.8,'lgrey')): frame(x,y);parasol(0,0,m,1.5);cafe(.5,.5);cafe(-.5,-.6);unframe()
    frame(-23.2,-32.4,3.0);aboard(0,0,0,'SAINTS');unframe()
    # the Commie's front yard
    for i,(x,m) in enumerate(((2.2,'postred'),(4.6,'blackp'),(9.0,'blackp'),(11.4,'postred'))):
        e=EDGE[(703312978,-149)];ox,oy=e['o'];ux,uy=e['ux'];w=(ox+ux*x+uy*3.4,oy+uy*x-ux*3.4);frame(*w,math.atan2(uy,ux));parasol(0,0,m,1.4);picnic(0,0,0);unframe()
    gardens()
    # the Conservative Club: front wall, gate posts and flagpole
    for l in ([(-56.6,-25),(-57.5,-16.5),(-62.0,-16.55)],[(-64.2,-16.6),(-72.1,-17.4),(-71.8,-29)]):
        for a,b in zip(l,l[1:]):
            L=math.dist(a,b);n=max(1,round(L/1.5));nx,ny=(a[1]-b[1])/L*.17,(b[0]-a[0])/L*.17;SOLID.append((a,b,.2))
            for k in range(n):
                p,q=[(a[0]+(b[0]-a[0])*t/n,a[1]+(b[1]-a[1])*t/n) for t in (k,k+1)];z0,z1=[gz(v[0])+1.3+max(0,(-17.6-v[1])/8.4)*.72 for v in (p,q)];g0,g1=gz(p[0])-.5,gz(q[0])-.5
                quad('dark',[(p[0]+nx,p[1]+ny,g0),(q[0]+nx,q[1]+ny,g1),(q[0]+nx,q[1]+ny,z1),(p[0]+nx,p[1]+ny,z0)]);quad('dark',[(p[0]-nx,p[1]-ny,g0),(q[0]-nx,q[1]-ny,g1),(q[0]-nx,q[1]-ny,z1),(p[0]-nx,p[1]-ny,z0)][::-1])
                quad('kerb',[(p[0]+nx*1.25,p[1]+ny*1.25,z0+.05),(q[0]+nx*1.25,q[1]+ny*1.25,z1+.05),(q[0]-nx*1.25,q[1]-ny*1.25,z1+.05),(p[0]-nx*1.25,p[1]-ny*1.25,z0+.05)])
                for s_ in (1.25,-1.25): quad('kerb',[(p[0]+nx*s_,p[1]+ny*s_,z0-.03),(q[0]+nx*s_,q[1]+ny*s_,z1-.03),(q[0]+nx*s_,q[1]+ny*s_,z1+.05),(p[0]+nx*s_,p[1]+ny*s_,z0+.05)])
    for x in (-62.0,-64.2): z=gz(x);box('dark',x-.3,x+.3,-16.9,-16.3,z-.3,z+1.75);box('kerb',x-.38,x+.38,-16.98,-16.22,z+1.75,z+1.87);box('kerb',x-.24,x+.24,-16.84,-16.36,z+1.87,z+2.0)
    for s_ in (-1.15,1.15):   # low edging where the path is cut into the lawn
        for k in range(6): t0,t1=k/6,(k+1)/6;x0_,x1_=[-63.1+.8*t+s_ for t in (t0,t1)];y0_,y1_=[-16.9-8.1*t for t in (t0,t1)];zb=[gz(x0_)+.2+1.55*t for t in (t0,t1)];za=[gz(x0_)+.1+1.55*t for t in (t0,t1)];quad('dark',[(x0_,y0_,za[0]-.3),(x1_,y1_,za[1]-.3),(x1_,y1_,zb[1]),(x0_,y0_,zb[0])])
    x,y=-66.4,-18.6;z=ground(x,y);tube('wframe',(x,y,z),(x,y,z+7.2),.05,8);quad('wframe',[(x,y,z+5.9),(x+1.6,y+.1,z+5.8),(x+1.6,y+.1,z+6.85),(x,y,z+6.95)]);[quad('postred',[(x+a,y+.02+d_,z+c),(x+b,y+.09+d_,z+c-.05),(x+b,y+.09+d_,z+e-.05),(x+a,y+.02+d_,z+e)]) for d_ in (.03,-.05) for a,b,c,e in ((.68,.9,5.9,6.95),(0,1.6,6.32,6.54))]
    for px_,py_ in ((-59.2,-22.8),(-66.6,-23.3),(-69.4,-23.6)): frame(px_,py_,.1);picnic(0,0,0);parasol(0,0,'postred',1.35);unframe()
    # the club's outside steps, up along the side wall to the wing's door
    zb=EDGE[(947510729,(-69.05,-33.75))]['base'];frame(-67.9,-32.7,math.atan2(6.3,-.9),zb)
    for k in range(16): box('kerb',.35+k*.24,.35+(k+1)*.24+.02,.06,1.05,-.5,2.92-k*.183)
    for k in range(0,17,2): x=.4+k*.235;h=2.95-k*.183;tube('black',(x,1.0,h-.1),(x,1.0,h+.95),.018,6)
    for o in (.5,.95): tube('black',(.4,1.0,2.95+o),(4.16,1.0,.02+o),.02,6)
    unframe()
    # Dinnerstone and its neighbours
    for x,y,s in ((-129.6,-51.6,"WINE"),(-114.0,-41.6,'FLOWERS')): frame(x,y,2.6);aboard(0,0,0,s);unframe()
    for k in range(6): x,y=-115.6+k*.62,-43.7+k*.44;frame(x,y,.6);tub(0,0,.35,.17,'mgrey',['postred','goldp','paper','purple']);unframe()
    for x in (187.2,190): frame(x,-18.5);tub(0,0,.6,.45,'blackp',['postred','goldp']);unframe()
    for x in (176.5,179,181.5,184): frame(x,-16.6);tube('blackp',(0,0,0),(0,0,1),.07,8);unframe()
    frame(156.6,-18.4,math.pi/2);box('blackp',-.9,.9,-.04,.04,.9,2.3);[tube('mgrey',(s,0,0),(s,0,.9),.03,6) for s in (-.7,.7)];words('ANNEX',-.9,.9,1.3,2.0,'paper','trebuc.ttf',.5,-.05);unframe()
def edge_in(L): return L
