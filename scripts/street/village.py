# Build one village street in 3D from its own data folder and its own fronts file. Nothing in here belongs to one village.
#   blender -b -P village.py -- <village folder>
# The folder holds village.json, wide.json, dtm.bin (from vdata.mjs) and fronts.py. The drawing helpers and the exporter are the
# Uppermill ones, lifted by name out of scene.py, fronts.py, area.py and web.py (in STREET_SRC, or beside this file), which stay as they are.
import sys,os,json,math,re,time,gzip,ast;T00=time.time()
HERE=os.path.dirname(os.path.abspath(__file__)).replace('\\','/');SRC=os.environ.get('STREET_SRC',HERE).replace('\\','/')
VD=os.path.abspath(sys.argv[sys.argv.index('--')+1]).replace('\\','/');D=VD;V=json.load(open(VD+'/village.json',encoding='utf8'));os.makedirs(VD+'/web',exist_ok=True);_rx=V.get('reach',318);RXB=(335,330) if _rx<=318 else (_rx+35,)*2;RXT=(320,300) if _rx<=318 else (_rx+25,)*2
TXT={f:open(f'{SRC}/{f}.py',encoding='utf8').read() for f in ('scene','fronts','area','web')}
def between(f,a,b=None):   # the part of a file from one marker up to the next
    s=TXT[f];i=s.index(a) if a else 0;return s[i:s.index(b,i+1) if b else None]
def lift(f,*names):   # whole top-level statements that define these names
    s=TXT[f];out=[];got=set()
    for n in ast.parse(s).body:
        k=[n.name] if isinstance(n,(ast.FunctionDef,ast.ClassDef)) else [t.id for t in getattr(n,'targets',[]) if isinstance(t,ast.Name)]
        if set(k)&set(names): out.append(ast.get_source_segment(s,n));got|=set(k)
    assert set(names)<=got,(f,set(names)-got);return '\n'.join(out)+'\n'
def swap(s,*ab):
    for a,b in zip(ab[::2],ab[1::2]): assert a in s,a[:90];s=s.replace(a,b)
    return s
HEAD='''
import bpy,bmesh,random,numpy as np
from mathutils import Vector
random.seed(4);W=json.load(open(VD+'/wide.json',encoding='utf8'));bpy.ops.wm.read_factory_settings(use_empty=True);sc=bpy.context.scene
dv=tuple(W['axis']);nv=(dv[1],-dv[0]);_c=min(W['street'],key=lambda q:abs((q[0]-W['mid'][0])*dv[0]+(q[1]-W['mid'][1])*dv[1]));P=(_c[0]-8.2*nv[0],_c[1]-8.2*nv[1]);Z0=round(_c[2],2)
loc=lambda x,y:((x-P[0])*dv[0]+(y-P[1])*dv[1],-((x-P[0])*nv[0]+(y-P[1])*nv[1]))   # x along the street, y up the map from it
unloc=lambda a,b:(a*dv[0]-b*nv[0]+P[0],a*dv[1]-b*nv[1]+P[1])
road=sorted([(*loc(s[0],s[1]),s[2]-Z0) for s in W['street']],key=lambda q:q[0]);_rx=np.array([q[0] for q in road]);RX0,RX1=float(_rx[0]),float(_rx[-1])
BRS=V.get('bridges') or ([V['bridge']] if V.get('bridge') else []);BR=BRS[0] if BRS else None;REACHX=V.get('reach',318)
for BR in BRS[::-1]:   # the survey leaves bridges out: carry the road across
    _a,_b=BR['x'];_h=[next(q[2] for q in road if q[0]>=_a),next(q[2] for q in road if q[0]>=_b)];road=[(q[0],q[1],_h[0]+(_h[1]-_h[0])*(q[0]-_a)/(_b-_a)+BR.get('hump',.3)*math.sin(math.pi*(q[0]-_a)/(_b-_a))) if _a<q[0]<_b else q for q in road]
tx_=np.arange(RX0,RX1,.5);_k=np.exp(-(np.arange(-24,25)/11.)**2);_k/=_k.sum();_e=lambda v,k:np.convolve(np.pad(np.interp(tx_,_rx,v),len(k)//2,mode='edge'),k,'valid')
_y=np.array([q[1] for q in road]);GZT=_e(np.array([q[2] for q in road]),_k);_k2=_k[18:31]/_k[18:31].sum();YCT=-_e(_y,_k2)-8.2
gzv=lambda x:np.interp(x,tx_,GZT);ycv=lambda x:np.interp(x,tx_,YCT);gz=lambda x:float(np.interp(x,tx_,GZT));yc=lambda x:float(np.interp(x,tx_,YCT))
KT=V.get('kerbs');_kx,_kn,_kf=zip(*KT) if KT else ((0,1),(3.5,3.5),(3.78,3.78));_kn=[8.2-v for v in _kn];_kf=[8.2+v for v in _kf]   # kerbs: how far each lies from the mapped middle of the road
KNv=lambda x:np.interp(x,_kx,_kn);KFv=lambda x:np.interp(x,_kx,_kf)
def rw(x,o):   # from the standard cross-section (kerbs at 4.7 and 11.98) to where that really is here
    if not KT: return o
    a,b=float(KNv(x)),float(KFv(x));return o+a-4.7 if o<=4.7 else o+b-11.98 if o>=11.98 else a+(o-4.7)*(b-a)/7.28
def odv(X,Y):   # and back, for whole grids
    r=-(Y+ycv(X))
    if not KT: return r
    a,b=KNv(X),KFv(X);return np.where(r<=a,r-a+4.7,np.where(r>=b,r-b+11.98,4.7+(r-a)*7.28/(b-a)))
od=lambda x,y:float(odv(np.float64(x),np.float64(y))) if KT else -(y+yc(x))
yo=lambda x,o:-rw(x,o)-yc(x)
road=[(q[0],q[1],gz(q[0])) for q in road];print('road',RX0,RX1,'base height',Z0)
DT=np.fromfile(VD+'/dtm.bin','<f4');_DN=round(len(DT)**.5);DT=DT.reshape(_DN,_DN).astype('f8');_dc=_DN/2-.5;_gh=_DN//2-5;_n=2*_gh//5+1;W['g']=dict(step=5,n=_n,half=_gh,z=[float(DT[int(np.clip(_dc-(-_gh+5*j),0,_DN-1)),int(np.clip(-_gh+5*i+_dc,0,_DN-1))]*10) for j in range(_n) for i in range(_n)])
'''
AREA='''
AX0,AX1,AY0,AY1=V.get('area',[-252,252,-152,64]);AS,MS=.5,.25
WY=[(w['t'],[loc(*q) for q in w['p']],w['id']) for w in W['osm']];WY=[w for w in WY if any(AX0<q[0]<AX1 and AY0<q[1]<AY1 for q in w[1]) and w[2] not in V.get('drop',())]
PTS=[(q['t'],loc(*q['p'])) for q in W['pts']];PTS=[q for q in PTS if AX0<q[1][0]<AX1 and AY0<q[1][1]<AY1]
MAIN=lambda t:t.get('name') in V['street'];RD={'residential','service','unclassified','tertiary'}|set(V.get('roads',{}));HWD=lambda t:V.get('roads',{}).get(t['highway'],1.9 if t['highway']=='service' else 2.7);CR=V.get('corners',0)
FEAT=[dict(k=f['k'],p=loc(*f['p'])) for f in W['feat'] if round(loc(*f['p'])[0]) not in V.get('nolamp',())];json.dump(FEAT,open(VD+'/feat_scene.json','w'))
GONE=set();DECK=[];SOLID=[];GAPS=[];ROUTE=[];OPEN_=[];WIDE=([],[]);NOCHIM=set();LAMPX=[]
nx_,ny_=int((AX1-AX0)/AS)+1,int((AY1-AY0)/AS)+1;XX,YY=np.meshgrid(np.linspace(AX0,AX1,nx_),np.linspace(AY0,AY1,ny_))
mX,mY=np.meshgrid(np.arange(AX0+MS/2,AX1,MS),np.arange(AY0+MS/2,AY1,MS));KL=np.zeros(mX.shape,'u1');YARD,TAR,FLAG,GRASS,SETT,WAT,RUB=range(7)
BY={b['id']:b for b in W['b']}
'''
KIT='''
# ---------- pieces a village's fronts file can call on
def cutroof(i,y,south,north):   # one building, two roofs, parted along a line at y; (eaves, ridge), or (eaves,) for a flat top
    b=next(b for b in W['b'] if b['id']==i);ps=[loc(*q) for q in b['p']];out=[]
    for sg,h in ((-1,south),(1,north)):
        o=[]
        for p,q in zip(ps,ps[1:]+ps[:1]):
            if sg*(p[1]-y)>=0: o.append(p)
            if (p[1]-y)*(q[1]-y)<0: t=(y-p[1])/(q[1]-p[1]);o.append((p[0]+(q[0]-p[0])*t,y))
        o=[unloc(*p) for p in o]
        if len(h)==1: out.append(dict(p=o,eave=b['lo']+h[0],ridge=b['lo']+h[0],flat=1));continue
        A,B_=max(zip(o,o[1:]+o[:1]),key=lambda t:math.dist(*t)) if len(h)<3 else (unloc(0,0),unloc(1,0));a=math.atan2(B_[1]-A[1],B_[0]-A[0]);v=[-math.sin(a)*x+math.cos(a)*z for x,z in o];out.append(dict(p=o,eave=b['lo']+h[0],ridge=b['lo']+h[1],a=a,m=(min(v)+max(v))/2,half=(max(v)-min(v))/2))
    b['r']=out
def hip(i,x0,x1,y0,y1,e,g,ya,yb,over=.25):   # a hipped roof on a flat top, its ridge running from ya to yb
    z=next(b for b in W['b'] if b['id']==i)['lo']-Z0;x=(x0+x1)/2;A,B_,C_,D_=[(p,q,z+e) for p,q in ((x0-over,y0-over),(x1+over,y0-over),(x1+over,y1+over),(x0-over,y1+over))];R,T_=(x,ya,z+g),(x,yb,z+g)
    quad('slate',[A,B_,R]);quad('slate',[B_,C_,T_,R]);quad('slate',[C_,D_,T_]);quad('slate',[D_,A,R,T_])
    for p,q in ((A,B_),(B_,C_),(C_,D_),(D_,A)): tube('black',p,q,.06,6)
def chim(m,x,y,z0,z1,w=.95,d=.75,a=0,pots=2):   # a chimney stack just where the photographs show one
    c,s=math.cos(a),math.sin(a)
    def bx(m,w,d,z0,z1):
        q=[(x+c*u-s*v,y+s*u+c*v) for u,v in ((-w/2,-d/2),(w/2,-d/2),(w/2,d/2),(-w/2,d/2))]
        for p,r in zip(q,q[1:]+q[:1]): quad(m,[(*p,z0),(*r,z0),(*r,z1),(*p,z1)])
        quad(m,[(*p,z1) for p in q])
    bx(m,w,d,z0,z1-.3);bx(m,w+.14,d+.14,z1-.3,z1)
    for i in range(pots): u=(i-(pots-1)/2)*.36;tube('pot',(x+c*u,y+s*u,z1),(x+c*u,y+s*u,z1+.38),.1,8)
def roadz(x,y): return gz(x)-.02 if -.2<od(x,y)<13.7 else ground(x,y)
ISL=[]
def island(P_,h=.1):   # a kerbed refuge in the road, from its outline
    ISL.append(P_)
    n=len(P_);cx,cy=sum(p[0] for p in P_)/n,sum(p[1] for p in P_)/n;Zc=roadz(cx,cy)+h
    if sum(p[0]*q[1]-q[0]*p[1] for p,q in zip(P_,P_[1:]+P_[:1]))<0: P_=P_[::-1]
    e=[(*p,roadz(*p)+h) for p in P_];k=[(cx+(p[0]-cx)*.86,cy+(p[1]-cy)*.86,p[2]) for p in e]
    for i in range(n):
        a,b=e[i],e[(i+1)%n];c,d=k[i],k[(i+1)%n];quad('kerb',[(*a[:2],a[2]-.35),(*b[:2],b[2]-.35),b,a]);quad('kerb',[a,b,d,c]);quad('flag',[(cx,cy,Zc),c,d])
def oval(x,y,l,w,a,n=18): return [(x+math.cos(a)*l*math.cos(t)-math.sin(a)*w*math.sin(t),y+math.sin(a)*l*math.cos(t)+math.cos(a)*w*math.sin(t)) for t in (i*2*math.pi/n for i in range(n))]
def keepleft(x,y,z,r,a,off):   # the blue disc with its white arrow, on both faces
    for s in (1,-1):
        n=Vector((math.cos(a)*s,math.sin(a)*s,0));R=Vector((-n.y,n.x,0));U=Vector((0,0,1));c=Vector((x,y,z))+n*off;d=-(R+U).normalized();e=(R-U).normalized();f=c+n*.012;pt=lambda q,t:c+(R*math.cos(t)+U*math.sin(t))*q;m=16
        for i in range(m):
            t,u=i*2*math.pi/m,(i+1)*2*math.pi/m;quad('ksblue',[c,pt(r*.93,t),pt(r*.93,u)]);quad('paper',[pt(r*.93,t),pt(r,t),pt(r,u),pt(r*.93,u)])
        g=lambda q,w:f+d*q*r+e*w*r;quad('paper',[g(-.6,-.1),g(.15,-.1),g(.15,.1),g(-.6,.1)][::-1]);quad('paper',[g(.05,-.42),g(.7,0),g(.05,.42)][::-1])
def beacon(x,y,a):
    z=roadz(x,y)+.08;tube('lgrey',(x,y,z),(x,y,z+3.3),.055,10);keepleft(x,y,z+2.3,.3,a,.07);N,M=10,6;p=lambda i,j:(x+.19*math.sin(math.pi*j/M)*math.cos(2*math.pi*i/N),y+.19*math.sin(math.pi*j/M)*math.sin(2*math.pi*i/N),z+3.46-.19*math.cos(math.pi*j/M))
    for i in range(N):
        for j in range(M): q=[p(i,j),p(i+1,j),p(i+1,j+1),p(i,j+1)];quad('globe',q[:1]+q[2:] if j==0 else q[:3] if j==M-1 else q)
def kbollard(x,y,a):
    z=roadz(x,y)+.08;tube('blackp',(x,y,z),(x,y,z+.12),.19,12);tube('yell',(x,y,z+.12),(x,y,z+.95),.16,12);disc_top('yell',x,y,z+.95,.16);keepleft(x,y,z+.7,.15,a,.17)
mk('ksblue',(.008,.09,.42));mk('globe',(.80,.42,.16))
'''
GROUND='''
ex=XX*dv[0]-YY*nv[0]+P[0];ey=XX*dv[1]-YY*nv[1]+P[1];DTb=blur(DT,2);HT=samp(DTb,ex+_dc,_dc-ey)-Z0;RAWH=HT.copy()
def ground(x,y):
    if AX0<x<AX1 and AY0<y<AY1: return hat(HT,x,y)
    X,Y=unloc(x,y);return float(samp(DTb,np.array([X+_dc]),np.array([_dc-Y]))[0])-Z0
WATER=np.zeros(XX.shape,bool)
for t,p,i in WY:
    if t.get('natural')=='water': WATER|=inpoly(XX,YY,p)
OO=odv(XX,YY);LANE=np.zeros(XX.shape,bool);LV=np.zeros(XX.shape);ENDX_=(XX>RX0+3.8)&(XX<RX1-3.8)|(REACHX<=318);COR=(OO>-.2)&(OO<13.7)&ENDX_;NEARC=(OO>-1.9)&(OO<15.4)&~COR&ENDX_
RIV=[]
for t,p,i in WY:   # every open river: its true middle, level and width, read off the survey
    if t.get('waterway') not in V.get('waterways',('river','stream')) or t.get('tunnel') or str(t.get('layer','0')).startswith('-') or not V.get('rivers'): continue
    q=[]
    for a,b in zip(p,p[1:]): n=max(1,round(math.dist(a,b)));q+=[(a[0]+(b[0]-a[0])*k/n,a[1]+(b[1]-a[1])*k/n) for k in range(n)]
    q=np.array([c for c in q+[p[-1]] if AX0-3<c[0]<AX1+3 and AY0-3<c[1]<AY1+3])
    if len(q)<12: continue
    ga=lambda v,w:np.convolve(np.pad(v,3*w,mode='edge'),(lambda k:k/k.sum())(np.exp(-(np.arange(-3*w,3*w+1)/w)**2)),'valid')
    of=np.arange(-7,7.01,.5)
    for _ in range(2):
        T_=np.gradient(np.stack([ga(q[:,0],3),ga(q[:,1],3)],1),axis=0);T_/=np.hypot(T_[:,0],T_[:,1])[:,None]+1e-9;Nn_=np.stack([-T_[:,1],T_[:,0]],1)
        S_=samp(HT,(q[:,0,None]+Nn_[:,0,None]*of-AX0)/AS,(q[:,1,None]+Nn_[:,1,None]*of-AY0)/AS);lo=np.where(np.abs(of)<4.6,S_,1e9).min(1);w=(S_<lo[:,None]+.15)&(np.abs(of)<5.6);q=q+Nn_*ga((w*of).sum(1)/np.maximum(1,w.sum(1)),4)[:,None]
    S_=samp(HT,(q[:,0,None]+Nn_[:,0,None]*of-AX0)/AS,(q[:,1,None]+Nn_[:,1,None]*of-AY0)/AS);z=np.minimum.accumulate(ga(np.where(np.abs(of)<3.6,S_,1e9).min(1),4))+.06
    hw=np.array([sum(next((abs(of[k]) for k in r if s[k]>zz+.35),6.5) for r in (range(14,29),range(14,-1,-1)))/2 for s,zz in zip(S_,z)]);hw=ga(np.clip(hw,1.3,5.2),4);RIV.append((q,z,hw,Nn_));print('river',t.get('name') or t.get('waterway'),len(q),'m, level',round(float(z[0]+Z0),1),'to',round(float(z[-1]+Z0),1),'half width',round(float(hw.min()),1),round(float(hw.max()),1))
def river_at(X,Y):   # how far into the water, and its level: distance less half width, everywhere on a grid
    D_=np.full(X.shape,99.);Z_=np.zeros(X.shape);x0,y0,st=X[0,0],Y[0,0],X[0,1]-X[0,0]
    for q,z,hw,_ in RIV:
        for (a,b),zz,h in zip(q,z,hw):
            s=(slice(max(0,int((b-y0-12)/st)),max(0,int((b-y0+12)/st))),slice(max(0,int((a-x0-12)/st)),max(0,int((a-x0+12)/st))))
            if X[s].size: d=np.hypot(X[s]-a,Y[s]-b)-h;c=d<D_[s];D_[s]=np.where(c,d,D_[s]);Z_[s]=np.where(c,zz,Z_[s])
    return D_,Z_
RD_,RZ_=river_at(XX,YY) if RIV else (np.full(XX.shape,99.),np.zeros(XX.shape));HT=np.where((RD_>.4)&(RD_<4),np.maximum(HT,RZ_+.3),HT);HT0=HT.copy()
BRO=np.zeros(XX.shape,bool);SPAN=BRO.copy()
BDS=[];WZA=np.zeros(XX.shape);SPIN=BRO.copy()   # one entry for each bridge that carries the main road over water
for BR in (BRS if RIV else []):
    ON,OF=BR.get('o',(3.9,12.8));_x=[min(((abs(odv(q[k:k+1,0],q[k:k+1,1])[0]-o),q[k,0],z[k],hw[k]) for q,z,hw,_ in RIV for k in range(len(q)) if BR['x'][0]<q[k,0]<BR['x'][1])) for o in (ON,OF)];XN,XFR=_x[0][1],_x[1][1];BH=BR.get('half') or max(_x[0][3],_x[1][3])+.2;WZ=min(_x[0][2],_x[1][2])
    mid_=(lambda XN,XFR,ON,OF:lambda o:XN+(XFR-XN)*(o-ON)/(OF-ON))(XN,XFR,ON,OF);BRX=(XX>BR['x'][0])&(XX<BR['x'][1]);BRO|=BRX&((OO<ON-.25)|(OO>OF+.25))&(OO>-9)&(OO<24);SP1=(np.abs(XX-mid_(OO))<BH+1.3)&(OO>ON-1.2)&(OO<OF+1.2);SPAN|=SP1;WZA=np.where(SP1,WZ,WZA);SPIN|=SP1&(OO>ON)&(OO<OF);BDS.append(dict(BR=BR,ON=ON,OF=OF,XN=XN,XFR=XFR,BH=BH,WZ=WZ,mid_=mid_));print('bridge: river passes the near side at',round(XN,1),'the far side at',round(XFR,1),'half span',round(BH,1),'water',round(WZ+Z0,1),'road',round(gz((XN+XFR)/2)+Z0,1))
NEARC&=~BRO
STREETS=[];rg_=np.zeros(XX.shape,bool);jz_=np.full(XX.shape,np.nan);dk_=np.zeros(XX.shape);rm_=np.zeros(XX.shape,bool);rv_=np.zeros(XX.shape);rd_=np.full(XX.shape,1e9);GAPN=[];GAPF=[]
for t,p,i in WY:   # the side streets: a level surface across each, and an opening in the pavement where it meets the main road
    if t.get('highway') in RD and not MAIN(t):
        q=[p[0]]
        for a,b in zip(p,p[1:]):
            n=max(1,round(math.dist(a,b)/1.0));q+=[(a[0]+(b[0]-a[0])*k/n,a[1]+(b[1]-a[1])*k/n) for k in range(1,n+1)]
        if len(q)<4: continue
        A=np.array(q);z=samp(HT,(A[:,0]-AX0)/AS,(A[:,1]-AY0)/AS);zr_=z;o=odv(A[:,0],A[:,1]);z=np.where((o>-.3)&(o<13.8)&((REACHX<=318)|(A[:,0]>RX0+3.8)&(A[:,0]<RX1-3.8)),gzv(A[:,0])+.02,z);N=len(z);G_k=np.exp(-(np.arange(-12,13)/5.)**2);zp=np.pad(z,12,mode='edge');z=np.convolve(zp,G_k/G_k.sum(),'valid')
        w=HWD(t);named=bool(t.get('name')) and t['highway']!='service';STREETS.append((t,q,z,w,named));hw=w+(2.6 if named else .6);SG=t.get('name') in V.get('sidegrade',());ZJ=[np.nan,np.nan]
        if SG:
            j_=(o>-.2)&(o<13.7)&(A[:,0]>RX0)&(A[:,0]<RX1);z=np.where(j_,gzv(A[:,0])+.02,zr_)
            if j_.any():
                J_=np.flatnonzero(j_)
                for e_,d_ in ((J_[0],-1),(J_[-1],1)):
                    if 0<=e_+d_<N:
                        g_=zr_[e_]-z[e_]
                        for k in range(1,41):
                            if 0<=e_+d_*k<N: z[e_+d_*k]-=g_*(1-k/41)
            zt_=z.copy();z=np.convolve(np.pad(z,12,mode='edge'),G_k/G_k.sum(),'valid')
            if j_.any():
                z=np.where(j_,zt_,z)
                for e_,d_ in ((J_[0],-1),(J_[-1],1)):
                    if 0<=e_+d_<N:
                        g_=z[e_+d_]-zt_[e_+d_]
                        for k in range(20):
                            if 0<=e_+d_*(k+1)<N: z[e_+d_*(k+1)]-=g_*(1-k/20)
                        ZJ[int(o[e_+d_]>6.7)]=float(z[e_+d_])
            STREETS[-1]=(t,q,z.copy(),w,named)
            if j_.any():
                for e_,d_ in ((J_[0],-1),(J_[-1],1)):
                    if 0<=e_+d_<N: z[[e_,max(0,min(N-1,e_-d_))]]=z[e_+d_]
        for G,lo,hi in ((GAPN,-.6,4.7),(GAPF,12,14.4)):
            k=[k for k in range(N) if lo<o[k]<hi]
            if k:
                d=np.array(q[min(N-1,k[-1]+1)])-np.array(q[max(0,k[0]-1)]);s=min(1.7,1/max(.3,abs(d[1])/max(.01,math.hypot(*d))));xs=[q[j][0] for j in k];cr=CR if named and t.get('name') not in V.get('nocorner',()) else 0;G.append((min(xs)-w*s-cr,max(xs)+w*s+cr,t.get('name') or 'service'))
        for k in range(0,N):
            s_=(slice(max(0,int((q[k][1]-hw-AY0)/AS)),max(0,int((q[k][1]+hw-AY0)/AS)+2)),slice(max(0,int((q[k][0]-hw-AX0)/AS)),max(0,int((q[k][0]+hw-AX0)/AS)+2)))
            if XX[s_].size==0: continue
            d=np.hypot(XX[s_]-q[k][0],YY[s_]-q[k][1]);c=(d<hw)&(d<rd_[s_]);rd_[s_]=np.where(c,d,rd_[s_]);rv_[s_]=np.where(c,z[k],rv_[s_]);rm_[s_]|=c;rg_[s_]=np.where(c,SG,rg_[s_]);jz_[s_]=np.where(c,np.where(OO[s_]>6.7,ZJ[1],ZJ[0]),jz_[s_]);dk_[s_]=np.where(c,np.where(OO[s_]>6.7,o[k]-13.7,-.2-o[k]),dk_[s_])
def merge_(G):
    out=[]
    for a,b,n in sorted(G):
        if out and a<out[-1][1]+1: out[-1]=(out[-1][0],max(b,out[-1][1]),out[-1][2]+'/'+n)
        else: out.append((a,b,n))
    return out
GAPN+=WIDE[0];GAPF+=WIDE[1];GAPN,GAPF=merge_(GAPN),merge_(GAPF);print('openings north',[(round(a),round(b),n) for a,b,n in GAPN]);print('openings south',[(round(a),round(b),n) for a,b,n in GAPF])
GM=np.zeros(XX.shape,bool)
for a,b,n in GAPN: GM|=(XX>a)&(XX<b)&(OO>-2)&(OO<4.7)
for a,b,n in GAPF: GM|=(XX>a)&(XX<b)&(OO>12)&(OO<15.5)
GMW=np.zeros(XX.shape,bool)   # the gaps and a little either side, where the ground must stay under the pavement
for a,b,n in GAPN: GMW|=(XX>a-1.7)&(XX<b+1.7)&(OO>.3)&(OO<5)
GM&=ENDX_
for a,b,n in GAPF: GMW|=(XX>a-1.7)&(XX<b+1.7)&(OO>11.7)&(OO<13.3)
GMW&=ENDX_
fx_=(COR|NEARC)&~BRO;vl_=gzv(XX)+np.where(GM,-.02,.105)
for key,(m,el,k) in FR.items():
    e=EDGE[key]=edge_(BY[key[0]],key[1]) if key[0] in BY else False
    if not e: print('NO EDGE',key);continue
    if e.get('mid'):
        if e['off']>1.6: print('LOOSE EDGE',key,round(e['off'],1))
        continue
    (ox,oy),(ux,uy),L=e['o'],e['ux'],e['L'];cx,cy=ox+ux*L/2,oy+uy*L/2;off=od(cx,cy);g_=(off-13.6) if off>8.2 else (-.2-off)
    if g_>.25: lx=(XX-ox)*ux+(YY-oy)*uy;ly=-(XX-ox)*uy+(YY-oy)*ux;q=(lx>-.3)&(lx<L+.3)&(ly<.6)&(ly>-g_-.4)&~COR;fx_|=q;vl_=np.where(q,gzv(XX)+.10,vl_)
rm_&=~WATER;_soft=np.where(ENDX_,np.clip((np.where(OO<6.7,-.2-OO,OO-13.7))/6,0,1),1);cv_=gzv(XX)+np.where(GM,-.02,.05);_jn=rg_&np.isfinite(jz_);_d=np.maximum(np.where(OO<6.7,-.2-OO,OO-13.7),0);_f=np.clip(_d/8,0,1);_f=_f*_f*(3-2*_f);_r=np.maximum(np.clip(_d/np.maximum(dk_,.5),0,1),_f);rv_=np.where(_jn,jz_+(rv_-jz_)*_r+(cv_-jz_)*(1-_f),rv_);_soft=np.where(_jn,1,_soft);rv_=rv_*_soft+cv_*(1-_soft);_m=rm_&~COR&~NEARC;HT=np.where(COR|NEARC|WATER,HT,pull(HT,_m,rv_,5));RAWH=HT.copy()
HT=np.where(WATER&~COR,RAWH,pull(HT,fx_,vl_,7));
if rg_.any(): _g=rg_&rm_&~COR&~WATER;HT=np.where((COR|NEARC|WATER|fx_|rm_&~rg_)&~_g,HT,pull(HT,_g,rv_,6))
mk_=np.zeros(XX.shape,bool);mv_=np.zeros(XX.shape)
for key,e in EDGE.items():
    if not e or not e.get('mid'): continue
    (ox,oy),(ux,uy),L=e['o'],e['ux'],e['L'];hs=[hat(HT,ox+ux*L*t+uy*1.2,oy+uy*L*t-ux*1.2) for t in (.15,.5,.85)];e['base']=FR[key][2].get('base',0)+max(hs[1],max(hs)-.35)
    lx=(XX-ox)*ux+(YY-oy)*uy;ly=-(XX-ox)*uy+(YY-oy)*ux;q=(lx>-.2)&(lx<L+.2)&(ly<.8)&(ly>-FR[key][2].get('apron',1.5))&~COR&~mk_&~NEARC;mk_|=q;mv_=np.where(q,e['base'],mv_)
HT=np.where(COR|NEARC|WATER,HT,pull(HT,mk_&~rm_,mv_,1.5));shape_ground();HT=np.where(BRO,HT0,HT);HT=np.where((RD_<0)&~(COR&~BRO)|SPAN,np.minimum(HT,np.where(SPAN,WZA,RZ_)-.5),HT);HW=HT.copy();HWK=np.where(SPIN,gzv(XX),HW)
def river_ground(HD,SK):   # the bed under the bridge, and paint water only where water shows
    global KL
    if not RIV: return HD,SK
    HD=np.where(BRO|SPAN|(RD_<0)&~COR,HT,HD);SK=SK&~BRO;d,z=river_at(mX,mY);h=samp(HD[::3,::3],(mX-AX0)/AS/3,(mY-AY0)/AS/3);w=(d<1.7)&(h<z+.02);inn=np.zeros(mX.shape,bool)
    b=inn.copy()
    for d_ in BDS: x_=d_['BR']['x'];inn|=(np.abs(mX-d_['mid_'](mo))<d_['BH']+.3)&(mo>d_['ON']-1)&(mo<d_['OF']+1);b|=(mX>x_[0])&(mX<x_[1])&((mo<d_['ON']-.2)|(mo>d_['OF']+.2))&(mo>-1.3)&(mo<14.7)
    KL=np.where(b&(KL==FLAG),GRASS,KL);KL=np.where((w|inn),WAT,KL);return HD,SK
def river_water():   # flat from bank to bank
    for q,z,hw,n in RIV:
        r=[]
        for k in range(0,len(q),2):
            r.append([]);[(r[-1].append(len(GV_)),GV_.append((float(q[k,0]+n[k,0]*u*(hw[k]+1.6)),float(q[k,1]+n[k,1]*u*(hw[k]+1.6)),float(z[k])))) for u in (-1,-.5,0,.5,1)]
        for a,b in zip(r,r[1:]):
            for i in range(4): GF_.append((a[i],b[i],b[i+1],a[i+1]) if False else (a[i+1],a[i],b[i],b[i+1]))
def bridge():
    for d_ in BDS: globals().update(d_);bridge_()
def bridge_():   # parapets, an open arch on each side and the vault between them
    if not(BR and RIV): return
    rise=BR.get('rise',1.7);SP_=WZ+BR.get('spring',.45);wl=BR.get('walls',[BR['x'],BR['x']])
    for o,(xa,xb),c in ((ON,wl[0],XN),(OF,wl[1],XFR)):
        s_=1 if o==ON else -1;y_=lambda x:yo(x,o);sd=.24*s_
        def under(x,up=0): t=(x-c)/(BH+up);return None if abs(t)>=1 else SP_+(rise+up)*math.sqrt(1-t*t)
        n=round((xb-xa)/.4)
        for k in range(n):
            a,b=xa+(xb-xa)*k/n,xa+(xb-xa)*(k+1)/n;m=under((a+b)/2);z0=[(under(q) or SP_) if m else WZ-1.4 for q in (a,b)];ht=BR.get('h',1.1)
            for w in (-.17,.17): quad('dark',[(a,y_(a)+w,z0[0]),(b,y_(b)+w,z0[1]),(b,y_(b)+w,gz(b)+ht),(a,y_(a)+w,gz(a)+ht)],[(a,z0[0]),(b,z0[1]),(b,gz(b)+ht),(a,gz(a)+ht)])
            if 'h' in BR:   # big rounded coping stones
                c_=[(.27*math.cos(t*math.pi/6),ht-.1+.3*math.sin(t*math.pi/6)) for t in range(7)];j=.012 if k%3==0 else 0
                for (u0,h0),(u1,h1) in zip(c_,c_[1:]): quad(BR.get('cope','dark'),[(a+j,y_(a)+u0,gz(a)+h0),(b,y_(b)+u0,gz(b)+h0),(b,y_(b)+u1,gz(b)+h1),(a+j,y_(a)+u1,gz(a)+h1)])
            else: quad('kerb',[(a,y_(a)-.23,gz(a)+1.18),(b,y_(b)-.23,gz(b)+1.18),(b,y_(b)+.23,gz(b)+1.18),(a,y_(a)+.23,gz(a)+1.18)])
            for w in (-.23,.23) if 'h' not in BR else (): quad('kerb',[(a,y_(a)+w,gz(a)+1.06),(b,y_(b)+w,gz(b)+1.06),(b,y_(b)+w,gz(b)+1.18),(a,y_(a)+w,gz(a)+1.18)])
            SOLID.append(((a,y_(a)),(b,y_(b)),.22));e=.17*s_+.05*s_;quad('kerb',[(a,y_(a)+e,gz(a)-.05),(b,y_(b)+e,gz(b)-.05),(b,y_(b)+e,gz(b)+.14),(a,y_(a)+e,gz(a)+.14)])
        for x in (xa,xb): quad('dark',[(x,y_(x)-.17,gz(x)-1.5),(x,y_(x)+.17,gz(x)-1.5),(x,y_(x)+.17,gz(x)+BR.get('h',1.1)),(x,y_(x)-.17,gz(x)+BR.get('h',1.1))])
        rg=lambda u,q:(c+(BH+u)*math.cos(q),SP_+(rise+u)*math.sin(q));N=25
        for i in range(N):
            q0,q1=math.pi*(i+.04)/N,math.pi*(i+.96)/N;p=[rg(0,q0),rg(0,q1),rg(.45,q1),rg(.45,q0)];quad('quoin',[(X,y_(X)+sd,Z) for X,Z in p]);quad('quoin',[(p[0][0],y_(p[0][0])+sd,p[0][1]),(p[1][0],y_(p[1][0])+sd,p[1][1]),(p[1][0],y_(p[1][0]),p[1][1]),(p[0][0],y_(p[0][0]),p[0][1])])
        for X,g in ((c-BH,-1),(c+BH,1)):   # the stone it springs from, and walls that hold the banks back
            quad('quoin',[(X,y_(X)+sd,WZ-1),(X+g*.45,y_(X+g*.45)+sd,WZ-1),(X+g*.45,y_(X+g*.45)+sd,SP_),(X,y_(X)+sd,SP_)])
            for j in range(4):
                fl=-s_*(XFR-XN)/(OF-ON);a,b=X+g*j*.35+fl*j,X+g*(j+1)*.35+fl*(j+1);p,q=y_(X)+s_*j*1.0,y_(X)+s_*(j+1)*1.0;tp=max(WZ+.5,gz(X)-.35-j*.6);[quad('dark',[(a+e,p,WZ-1),(b+e,q,WZ-1),(b+e,q,tp),(a+e,p,tp)]) for e in (0,g*.35)];quad('kerb',[(a,p,tp),(b,q,tp),(b+g*.35,q,tp),(a+g*.35,p,tp)]);quad('dark',[(b,q,tp-.6),(b+g*.35,q,tp-.6),(b+g*.35,q,tp),(b,q,tp)])
    def bar(t,i):
        o=ON+(OF-ON)*t;c=mid_(o);X,Z=(c+BH,WZ-1) if i==0 else (c-BH,WZ-1) if i==18 else (c+BH*math.cos(math.pi*(i-1)/16),SP_+rise*math.sin(math.pi*(i-1)/16));return (X,yo(X,o),Z)
    for t in range(10):
        for i in range(18): quad('dark',[bar(t/10,i),bar((t+1)/10,i),bar((t+1)/10,i+1),bar(t/10,i+1)])
# ---- what the ground is made of
mo=odv(mX,mY);KL[np.abs(mo-6.7)>40]=GRASS
for t,p,i in WY:
    if t.get('landuse') in('retail','commercial','industrial'): area_(YARD,p)
for t,p,i in WY:
    if t.get('landuse') in('grass','flowerbed','recreation_ground','cemetery') or t.get('leisure') in('park','garden') or t.get('natural') in('wood','scrub','grassland'): area_(GRASS,p)
for t,p,i in WY:
    if t.get('amenity')=='parking': area_(TAR,p)
for t,p,i in WY:
    h=t.get('highway');n=t.get('name')
    if h in RD and not MAIN(t) and n and h!='service': path_(FLAG,p,4.0)
    if h: ROUTE+=[q for a,b in zip(p,p[1:]) for q in [(a[0]+(b[0]-a[0])*k/8,a[1]+(b[1]-a[1])*k/8) for k in range(8)]]
for t,p,i in WY:
    h=t.get('highway')
    if t.get('area')=='yes': continue
    if h in RD and not MAIN(t): path_(SETT if t.get('surface') in('sett','cobblestone') else TAR,p,HWD(t))
    elif h in('footway','path','pedestrian','steps') and t.get('footway')!='crossing': path_(SETT if t.get('surface')=='sett' else FLAG if h in('steps','pedestrian') or t.get('surface')=='paving_stones' else YARD if t.get('surface') in('compacted','dirt') else TAR,p,2.6 if h=='pedestrian' else 1.05)
for t,p,i in WY:
    if t.get('leisure')=='playground': area_(RUB,p)
    if t.get('leisure')=='outdoor_seating': area_(FLAG,p)
    if t.get('natural')=='water': area_(WAT,p)
KL=np.where((mo>-1.2)&(mo<14.6),FLAG,KL)
for G,o0,o1 in ((GAPN,-2.5,5),(GAPF,11.9,16)):
    for a,b,n in G: KL=np.where((mX>a)&(mX<b)&(mo>o0)&(mo<o1),TAR,KL)
paint()
'''
PAVE='''
BRW=[(d_,[d_['BR'].get('walls',[d_['BR']['x']]*2)[k] for k in (1,0)]) for d_ in BDS]
OUTB=lambda x,o:covered((x,yo(x,o)))
def edge_o(x,near):   # how far back the pavement runs before it meets a wall
    r=np.arange(4.4,-.21,-.1) if near else np.arange(12.3,13.61,.1);last=float(r[0])
    for o in r:
        if OUTB(x,float(o)) or any(w_[near][0]-1<x<w_[near][1]+1 and (o<d_['ON'] if near else o>d_['OF']) for d_,w_ in BRW): break
        last=float(o)
    return last+(-.12 if near else .12)
def runs(G,a,b):   # the stretches between the side streets
    x=a;o=[]
    for g0,g1,_ in G:
        if g1<a or g0>b: continue
        if g0>x: o.append((x,g0))
        x=max(x,g1)
    if x<b: o.append((x,b))
    return o
x0_,x1_=max(RX0+2,-REACHX),min(RX1-2,REACHX);_ec={}
strip('tar',4.7,11.98,-.02,x0_,x1_)
for near,G in ((1,GAPN),(0,GAPF)):
    for a,b in runs(G,x0_,x1_):
        n=max(1,round((b-a)/.91));w_=(b-a)/n
        for k in range(n): kerb(a+k*w_,*((-4.74,-4.56) if near else (-12.1,-11.94)),w_*.994)
        n=max(1,round((b-a)/1.0));st=(b-a)/n
        for k in range(n):
            x,y=a+k*st,a+(k+1)*st;eo=[edge_o(q,near) for q in (x+.02,(x+y)/2,y-.02)];e=min(eo) if near else max(eo);p,q=(e,4.56) if near else (12.1,e)
            quad('dark' if any(u<(x+y)/2<v for u,v in V.get('verge',())) else 'flag',[(y,yo(y,p),gz(y)+.12),(y,yo(y,q),gz(y)+.12),(x,yo(x,q),gz(x)+.12),(x,yo(x,p),gz(x)+.12)],[(y,p),(y,q),(x,q),(x,p)])
        for x in (a,b): p,q=(edge_o(x,near),4.74) if near else (11.94,edge_o(x,near));quad('kerb',[(x,yo(x,p),gz(x)-.06),(x,yo(x,q),gz(x)-.06),(x,yo(x,q),gz(x)+.125),(x,yo(x,p),gz(x)+.125)])
        for o in ((4.98,5.2) if near else (11.55,11.75)): [strip('yellow',o,o+.075,-.012,max(a,u),min(b,v),*([(min(b,v)-max(a,u))/max(1,round((min(b,v)-max(a,u))/1.5))+1e-6] if V.get('yellowfit') else [])) for u,v in V.get('yellown' if near else 'yellowf',V.get('yellow',((a,b),))) if min(b,v)-max(a,u)>.5]
    for a,b,n in G:   # narrow end pieces, so the shade at the kerb stays at the kerb
        a,b=max(a,x0_),min(b,x1_)
        ON,_wl=next(((d_['ON'],w_) for d_,w_ in BRW if w_[1][1]>a and w_[1][0]<b),(0,0))
        for p,q in ((a,a+.12),(a+.12,b-.12),(b-.12,b)): [strip('tar',*((lo_,4.72) if near else (11.96,14.0)),-.02,p,q-1e-6,min(1.0,(q-p)/max(1,round(q-p)))) for p,q,lo_ in (((p,min(q,_wl[1][0]),-.4),(max(p,_wl[1][0]),min(q,_wl[1][1]),ON),(max(p,_wl[1][1]),q,-.4)) if near and _wl else ((p,q,-.4),)) if q-p>.01]
x=x0_+1
while x<x1_-3:
    if not any(abs(x+1-c)<9 for c in CROSS) and any(u<x+1<v for u,v in V.get('centre',((-1e9,1e9),))): strip('line',8.32,8.42,-.012,x,x+2,1)
    x+=5
CNR=[]
def corner(near,G):   # the pavement sweeps round into each side street, with the kerb on the curve
    for t,q,z,w,named in STREETS:
        if not named or t.get('name') in V.get('nocorner',()) or not any(abs(od(*c)-6.7)<9 for c in q): continue
        A=q if abs(od(*q[0])-6.7)<abs(od(*q[-1])-6.7) else q[::-1];K=[k for k in range(1,len(A)) if (od(*A[k])<4.7 if near else od(*A[k])>12)]
        if not K or (od(*A[-1])<8)!=bool(near) and (od(*A[min(len(A)-1,K[0]+6)])<8)!=bool(near): continue
        for s in (-1,1):
            pt=[]
            for k in K[:26]:
                a,b=A[max(0,k-2)],A[min(len(A)-1,k+2)];L=math.dist(a,b) or 1;n=(-(b[1]-a[1])/L*s,(b[0]-a[0])/L*s);pt.append(((A[k][0]+n[0]*w,A[k][1]+n[1]*w),n))
            e=next((j for j,(c,n) in enumerate(pt) if (od(*c)<-.55 if near else od(*c)>14.05)),None)
            if e is None: continue
            (P2,n2),(P1,_n)=pt[e],pt[0]
            if globals().get('NK') and inpoly(np.array([P2[0]]),np.array([P2[1]]),NK)[0]: continue
            o0=4.74 if near else 11.94;sx=1 if n2[0]>0 else -1;g=[(b if sx>0 else a) for a,b,_ in G if a-1<P1[0]<b+1]
            if not g or abs(g[0]-P2[0])>7: continue
            xg=g[0];P0=(xg,yo(xg,o0));C=(P1[0],yo(P1[0],o0));bz=lambda t:tuple((1-t)**2*P0[i]+2*t*(1-t)*C[i]+t*t*P2[i] for i in (0,1));B0=(xg,yo(xg,edge_o(xg,near)));B2=(P2[0]+n2[0]*1.9,P2[1]+n2[1]*1.9);z0=gz(xg)+.12;z2=ground(*P2)+.112;N=9;CNR.append((xg,near,[(*bz(i/9),0) for i in range(10)],[(B0[0]+(B2[0]-B0[0])*i/9,B0[1]+(B2[1]-B0[1])*i/9) for i in range(10)],(s if A is q else -s)==1))
            for i in range(N):
                t,u=i/N,(i+1)/N;p,r=bz(t),bz(u);f=lambda v:(B0[0]+(B2[0]-B0[0])*v,B0[1]+(B2[1]-B0[1])*v);h=lambda v:z0+(z2-z0)*v;zz=lambda c,v:max(h(v),gz(c[0])+.12 if near and od(*c)>1 or not near and od(*c)<13 else -9)
                in_=lambda c,v:(lambda d:(c[0]+(d[0]-c[0])*.16/max(.2,math.dist(c,d)),c[1]+(d[1]-c[1])*.16/max(.2,math.dist(c,d))))(f(v));a,b=in_(p,t),in_(r,u);za,zb=zz(p,t),zz(r,u)
                quad('kerb',[(*p,za-.3),(*r,zb-.3),(*r,zb+.005),(*p,za+.005)]);quad('kerb',[(*p,za+.005),(*r,zb+.005),(*b,zb+.005),(*a,za+.005)]);quad('flag',[(*a,za),(*b,zb),(*f(u),h(u)),(*f(t),h(t))])
if CR: corner(1,GAPN);corner(0,GAPF)
for t,q,z,w,named in STREETS:   # the broken line up the middle of the busier side roads
    if t.get('name') in V.get('dashes',()):
        for k in range(3,len(q)-3,5):
            if -2<od(*q[k])<15.5: continue
            for a,b in zip(q[k:k+2],q[k+1:k+3]): L=math.dist(a,b) or 1;n=(-(b[1]-a[1])/L*.05,(b[0]-a[0])/L*.05);za,zb=ground(*a)+.03,ground(*b)+.03;quad('line',[(a[0]-n[0],a[1]-n[1],za),(b[0]-n[0],b[1]-n[1],zb),(b[0]+n[0],b[1]+n[1],zb),(a[0]+n[0],a[1]+n[1],za)])
def signal(x,near,face):   # a traffic light on the kerb; face=1 is read by somebody looking along +x
    o=4.1 if near else 12.6;y=yo(x,o);z=gz(x)+.12;tube('black',(x,y,z),(x,y,z+3.2),.055,10);box('blackp',x-.12,x+.12,y-.17,y+.17,z+2.35,z+3.3);box('white',x-.02,x+.02,y-.24,y+.24,z+2.28,z+3.37)
    for i,m in enumerate(('green','goldp','postred')):
        X=x-face*.125;c=z+2.52+i*.3;[quad(m,[(X,y,c),(X,y+.1*math.cos(a*math.pi/5),c+.1*math.sin(a*math.pi/5)),(X,y+.1*math.cos((a+1)*math.pi/5),c+.1*math.sin((a+1)*math.pi/5))]) for a in range(10)]
    LAMPX.append(x)
def crossing(x):
    for s in (-1.5,1.5):
        o=5.1
        while o<11.7: strip('line',o,o+.12,-.011,x+s-.06,x+s+.06,.12);o+=.5
    for f,near,s in ((1,1,-2),(-1,0,2),(1,0,-2),(-1,1,2)): signal(x+s,near,f)
    strip('line',5.0,8.3,-.011,x-3.4,x-3.1,.3);strip('line',8.4,11.7,-.011,x+3.1,x+3.4,.3)
for c in CROSS: crossing(c)
LAMPS=[];FAR=[]
def lamp(x,near):   # the black posts with a swan-neck top and a hanging lamp, or a plain modern post
    y=yo(x,4.2 if near else 12.55);sg=-1 if near else 1;z=gz(x)+.1;tube('pole',(x,y,z),(x,y,z+1.4),.09,12);tube('pole',(x,y,z+1.4),(x,y,z+6.1),.055,12);tube('pole',(x,y,z+4.3),(x,y,z+4.36),.09,10)
    if V.get('swan') and V['swan'][0]<x<V['swan'][1]:
        pts=[(0,6.1),(0,6.5),(.18,6.9),(.5,7.15),(.85,7.1),(1.05,6.8),(1.05,6.55)]
        for a,b in zip(pts,pts[1:]): tube('pole',(x,y+sg*a[0],z+a[1]),(x,y+sg*b[0],z+b[1]),.03,8)
        c=Vector((x,y+sg*1.05,z+6.55));tube('pole',c,c+Vector((0,0,-.14)),.09,10);n=14
        for i in range(n):
            q=lambda j,r,h:(c.x+r*math.cos(j*2*math.pi/n),c.y+r*math.sin(j*2*math.pi/n),c.z+h);quad('pole',[q(i,.09,-.12),q(i+1,.09,-.12),q(i+1,.3,-.3),q(i,.3,-.3)]);quad('led',[q(i,0,-.31),q(i,.2,-.31),q(i+1,.2,-.31)])
        LAMPS.append((c.x,c.y,c.z-.4))
    else:
        tube('pole',(x,y,z+6.1),(x,y,z+7.6),.05,10);tube('black',(x,y,z+7.55),(x,y+sg*.55,z+7.7),.035,8);y0,y1=sorted((y+sg*.5,y+sg*1.2));box('black',x-.14,x+.14,y0,y1,z+7.66,z+7.74);box('led',x-.1,x+.1,y0+.1,y1-.06,z+7.645,z+7.659);LAMPS.append((x,y+sg*.85,z+7.6))
for f in sorted(FEAT,key=lambda f:f['p'][0]):
    X_,Y_=f['p'];o_=od(X_,Y_);near=o_<8.2
    if f['k']!='object--street-light' or not 1<o_<17 or abs(X_)>max(300,REACHX-8): continue
    for a,b,_ in (GAPN if near else GAPF):
        if a-.6<X_<b+.6: X_=a-.8 if X_<(a+b)/2 else b+.8
    for q in LAMPX:
        if abs(X_-q)<.8: X_+=1.4
    for a,b in V.get('lamps',()):
        if abs(X_-a)<2: X_=b
    if all(abs(X_-q[0])>13 for q in FAR): FAR.append((X_,near))
for x_,n_ in V.get('addlamps',()): FAR.append((x_,bool(n_)))
for q in FAR: lamp(*q)
print('street lamps',[round(q[0]) for q in FAR])
'''
WALLS='''
def walls():
    for t,p,i in WY:
        k=t.get('barrier')
        if k=='wall': wall_(p,1.05,down=V.get('walldown',.6))
        elif k=='retaining_wall': wall_(p,.75)
        elif k=='fence': fence_(p)
        elif k=='hedge': hedge_(p)
    kerbs()
TAG=0;build();walls();bridge();things();extras();TAG=0;unframe()
'''
R1=['mk','G_','stock_','letters','flat','disc','arch','words','sign','door','shop','SKEW','dine','rail','picket','lowwall','hedge','proj','banner','W1','AW','DR','SH','do','dormer','brackets','bollards']
src='\n'.join([HEAD,
 swap(between('scene','# ---------- materials','# ---------- Hare & Hounds'),"{D}/tex/","{SRC}/tex/"),swap(lift('scene','gutter','strip','kerb'),'(x,-o0-c,','(x,yo(x,o0),','(x,-o1-c,','(x,yo(x,o1),','(y,-o1-d,','(y,yo(y,o1),','(y,-o0-d,','(y,yo(y,o0),','(x,y0-c,a)','(x,yo(x,-y0),a)','(x+w_,y0-d,b)','(x+w_,yo(x+w_,-y0),b)','(x+w_,y1-d,b)','(x+w_,yo(x+w_,-y1),b)','(x,y1-c,a)','(x,yo(x,-y1),a)','(x,y-c,a-.24)','(x,yo(x,-y),a-.24)','(x+w_,y-d,b-.24)','(x+w_,yo(x+w_,-y),b-.24)','(x+w_,y-d,b)','(x+w_,yo(x+w_,-y),b)','(x,y-c,a)','(x,yo(x,-y),a)'),
 "Mt['brick']="+between('scene',"Mt['brick']=mat(",'\n')[len("Mt['brick']="):],
 between('fronts',None,'SHT=3;FR={}'),"SHT=3;FR={};OV_={};PUBS=set();MIX=['dark','dark','buff','brick'];WALLS={};CROSS=[];gx=lambda *a:[W1(*q) for q in a]\ndef F(i,x,m,*el,**k): FR[(i,x)]=(m,el,k)\n",
 swap(lift('fronts','outline','EDGE','grab','SHOPS','LITROOM','build'),'        if gap>.25:','        gap=min(gap,V.get("forecourt",{}).get(str(key[0]),99))\n        if gap>.25:'),AREA,
 lift('area','inpoly','dline','edge_','blur','samp','pull','hat','win','area_','path_','savepng','wall_','fence_','hedge_','frame','unframe','bench','bin_','disc_top','parasol','seat','cafe','picnic','tub','aboard','awning','lantern','things','kiosk','play','lights','post','canopy','leanto','ENDS','NSIDE'),
 swap(lift('area','pieces'),' or 17.5<mx<27.5 and -3<my<46',''),swap(lift('area','kerbs'),' or 15<m.x<32 and m.y<48',' or any(inpoly(np.array([m.x]),np.array([m.y]),o_)[0] for o_ in OPEN_+([NK] if globals().get("NK") else []))'),
 KIT,"shape_ground=paint=extras=lambda:None\nexec(compile(open(VD+'/fronts.py',encoding='utf8').read(),'fronts of '+V['id'],'exec'),globals())",
 GROUND,between('scene',"DC=['bgreen'",'# ---------- the buildings around'),"MATB.update(WALLS)",between('fronts','# ---------- roofs squared','RAWB='),PAVE,
 swap(between('scene','# ---------- the buildings around','TAG=0;build();area_walls()'),"random.choice(['dark','dark','buff','render' if random.random()<.14 else 'buff'])","random.choice(MIX)","-335<c[0]<330",f"{-RXB[0]}<c[0]<{RXB[1]}"),
 WALLS,between('scene',"hp,hz,hw=W['hills']","for name,(b,u) in B.items():")])
miss=[]
def r(a,b,n=None):   # the web build's own changes to the drawing code; the ones for Uppermill's hand-made buildings find nothing here
    global src
    if a in src: src=src.replace(a,b)
    else: miss.append(a[:40])
for n in ast.parse(TXT['web']).body:
    s=ast.get_source_segment(TXT['web'],n)
    if s.startswith('exec('): break
    if s.startswith('r("'): exec(s,globals())
for _a,_b in (("            first=None;last=-9","            pw_=V.get('pave',{}).get(t['name'],(2.0,2.0))[s>0];first=None;last=-9"),("(w+.15,w+2.0)","(w+.15,w+pw_)"),("(w+2.0,w+2.0)","(w+pw_,w+pw_)"),("(w+2)","(w+pw_)"),("oo=-(m.y+yc(m.x))","oo=od(m.x,m.y)"),("-1.0<-(my+yc(mx))<14.2","-1.0<od(mx,my)<14.2"),("o=-(y+yc(x))\n        if -.3<o<4.2: y=-yc(x)-3.9\n        if 4.2<=o<13.7: y=-yc(x)-13.0","o=od(x,y)\n        if -.3<o<4.2: y=yo(x,3.9)\n        if 4.2<=o<13.7: y=yo(x,13.0)")): src=swap(src,_a,_b)
for _a,_b in (("random.choice(TR))","random.choice(TR))"),): pass
i=src.index("        ob=bpy.data.objects.new('t',random.choice(TR))");j=src.index("print('trees',nt_)");src=src[:i]+"        h=min(17,t[3]);(RIV and AX0<q[0]<AX1 and AY0<q[1]<AY1 and hat(RD_,q[0],q[1])<.7) or any(a<q[0]<b and c<q[1]<d for a,b,c,d in V.get('notrees',())) or INST.append((random.randrange(3),q[0],q[1],t[2]-Z0-.2,h,random.random()*6.3));nt_+=1\n"+src[j:]
src=swap(src,"(1 if abs(c.x+3)<44 and -17<c.y<3 else 4 if m in('tar','flag') else 1.8 if XF else 1e9)","(4 if m in('tar','flag') else 1.8 if XF else 1e9)","abs(zr[0][1])<45","abs(zr[0][1]+yc(zr[0][0])+6.7)<60")
src=src if _rx<=318 else swap(src,'(1.6 if -14.6<q[1]+yc(q[0])<1.8','(7 if abs(q[1]+yc(q[0])+6.4)<32 and AX0+1<q[0]<AX1-1 else 1.6 if -14.6<q[1]+yc(q[0])<1.8');src=swap(src,'-320<q[0]<300',f'{-RXT[0]}<q[0]<{RXT[1]}');src=swap(src,'if random.random()<.8:',"if random.random()<.8 and b['id'] not in NOCHIM:");print('not needed here:',len(miss));WHITE=0
exec(compile(src,'street','exec'),globals());print('built',round(time.time()-T00))
import struct
from mathutils.bvhtree import BVHTree
exec(compile(lift('web','needles','bulb','XS','garland','on_wall','string'),'christmas','exec'),globals())
XMAS='''
def xmas(tx,ty,tz):
'''+'\n'.join('    '+l for l in between('web',"Mt['xtrunk']=",'# ---------- nothing may').splitlines())
exec(compile(XMAS,'xmas','exec'),globals());TAG=0;tx,ty=TREE;tz=ground(tx,ty)+.05;xmas(tx,ty,tz);TAG=0;christmas();TAG=0
def cut(s,a,b,new=''): i=s.index(a);j=s.index(b,i);return s[:i]+new+s[j:]
out_=swap(between('web','# ---------- nothing may stand in the road'),"-300<x<250 and 4.8<",f"{-max(300,REACHX-8)}<x<{max(300,REACHX-8)} and 4.8<","f['k']!='street-light'","f['k']!='object--street-light'"," or 19<x<26 or"," or",
 "SK=(OO>1.5)&(OO<12.6)|BMASK","HD=np.where((GM&(OO<4.7)&(OO>-1.9)|GM&(OO>12))&~(rg_&((OO<-.2)|(OO>13.7))),gzv(XX)-.035,HD);HD=np.where(GMW,np.minimum(HD,gzv(XX)-.035),HD);SK=(OO>1.5)&(OO<12.6)|BMASK;HD,SK=river_ground(HD,SK)","(XX>19)&(XX<26.4)","(XX>1e9)",
 "near=abs(c.x+3)<46 and abs(c.y+6)<14 or -9<c.x<13 and 8<c.y<21 or m in","near=m in","and not(-.2<c.x<19.2 and c.y<11 and c.y>-.2)","","(n.y>.9 if abs(c.y)<.011 and -.1<c.x<19.1 and abs(n.y)>.9 else a2>a1+.02)","a2>a1+.02",
 " or (c.y>.17 and abs(c.x-6)<13 and c.y<4.2 and c.y>.17 and m not in ('white','blue','wframe','lintel','black'))","","(.16 if abs(c.y)<.011 and -.1<c.x<19.1 else .16 if tag==4","(.16 if tag==4","H2 if abs(c.x+3)<46 else H1+H3","H1+H3",".55 if abs(c.x-5.5)<3 else .35",".35",
 " and b['id']!=1032875122","","(mX<-243)|(mX>243)|(mY<-149)|(mY>61)","(mX<AX0+9)|(mX>AX1-9)|(mY<AY0+3)|(mY>AY1-3)","R[int((-9.3-AY0)/AS),int((25-AX0)/AS)]=True","R[int((-6.7-yc(START)-AY0)/AS),int((START-AX0)/AS)]=True",
 "range(-338,258)","range(int(RX0),int(RX1)+1)","json.dump(dict(walk=","json.dump(dict(village=V['id'],walk=","4.8<-(y+yc(x))<11.9","4.8<od(x,y)<11.9","o=-(y+yc(x))","o=od(x,y)","&~((mo>-.3)&(mo<13.8))","&~DRY_","WH=np.where((OO>-.2)&(OO<13.7),","WH=np.where((OO>-.2)&(OO<13.7)&~BRO,","&~((OO>-1)&(OO<14))","&~((OO>-1)&(OO<14)&~BRO)","g=float(HW[int(","g=float(HWK[int(","round(lim(x,4),1)]","round(lim(x,4),1),*kerbs_(x)]")
for _a in ("HD=np.where((OO>-.2)&(OO<13.7)","SK=(OO>1.5)&(OO<12.6)","WH=np.where((OO>-.2)&(OO<13.7)"):
    assert out_.count(_a)==1,(_a,out_.count(_a));out_=out_.replace(_a,_a+"&ENDX_")
out_=cut(out_,"def _in(x,o,e=0)","o=len(VS);VS+=[Vector(v)","river_water()\n");out_=cut(out_,"XS=[];SP=[","def lam(","XS=[];SP=[]\n");out_=cut(out_,"s_=win([(-64.2,-99)","for a,b,w_ in SOLID");out_=cut(out_,"in (('Abaco'","    j,i=int((y-AY0)","in REACH:\n")
# ---------- where each listed business is, for the labels and the ways in
DRY_=(mo>-.3)&(mo<13.8)
for d_ in BDS: DRY_&=~((mX>d_['BR']['x'][0])&(mX<d_['BR']['x'][1])&((mo<d_['ON'])|(mo>d_['OF'])))
def kerbs_(x):   # for the viewer: the two kerbs, and how far out the street's own paving runs
    if not KT: return []
    b=next((d_ for d_ in BDS if d_['BR']['x'][0]<x<d_['BR']['x'][1]),None);return [round(rw(x,o),2) for o in (4.7,11.98,b['ON'] if b else 0,b['OF'] if b else 13.6)]
PL={};r2=lambda v:round(v,2)
for i,(k,a,b,d) in PLACES.items():
    e=EDGE.get(k)
    if not e: print('NO PLACE',i,k);continue
    a=a or 0;b=b or e['L'];d=d or (a+b)/2;q=lambda t:[r2(e['o'][0]+e['ux'][0]*t),r2(-(e['o'][1]+e['ux'][1]*t))];PL[i]=dict(a=q(a),b=q(b),d=q(d),n=[r2(e['ux'][1]),r2(e['ux'][0])],y=r2(e.get('base',gz(e['o'][0]+e['ux'][0]*e['L']/2)+.12)))
for i,(ax,ay,bx,by,dx,dy,nx,ny,y) in HANDMADE.items(): PL[i]=dict(a=[r2(ax),r2(-ay)],b=[r2(bx),r2(-by)],d=[r2(dx),r2(-dy)],n=[r2(nx),r2(-ny)],y=r2(y))
json.dump(PL,open(VD+'/web/places.json','w'));print('PLACES',len(PL))
REACH=[*REACH,*[(i,p['d'][0]+p['n'][0]*1.1,-(p['d'][1]+p['n'][1]*1.1)) for i,p in PL.items()]]
def offroad(x,y):   # a side-road lamp goes behind the kerb, never on the tarmac
    if not V.get('lampkerb'): return x,y
    ok=lambda a,b:KL[int((b-AY0)/MS),int((a-AX0)/MS)]!=TAR and not on_road(np.array([a]),np.array([b]),-.8)[0] and not mouth_(np.array([a]),np.array([b]))[0]
    for a,b,c,d,*_ in V.get('sidelamps',()):   # placed by hand from the photographs
        if math.dist((x,y),(a,b))<3: return c,d
    if ok(x,y): return x,y
    NB=[p for p in PS_ if math.dist(p[0],(x,y))<60]
    def gap(a,b): return -1 if any(inpoly(np.array([a]),np.array([b]),p)[0] for p in NB) else min([float(dline(np.array([a]),np.array([b]),w+w[:1])[0]) for w in NB] or [99])
    for g_ in (1.7,1.0,.45):
        c=next(((a,b) for r in range(1,40) for t in range(24) for a,b in [(x+math.cos(t*math.pi/12)*r/4,y+math.sin(t*math.pi/12)*r/4)] if ok(a,b) and gap(a,b)>g_),None)
        if c and (math.dist(c,(x,y))<7 or g_<.5): print('LAMP MOVED',(round(x,1),round(y,1)),'to',(round(c[0],1),round(c[1],1)),'clear of walls by',g_);return c
    return next(((x+math.cos(t*math.pi/12)*r/4,y+math.sin(t*math.pi/12)*r/4) for r in range(1,40) for t in range(24) if ok(x+math.cos(t*math.pi/12)*r/4,y+math.sin(t*math.pi/12)*r/4)),(x,y))
def swan_(x,y):   # the same swan-neck post as on the main street, its arm over the road
    for a,b,c,d,*u in V.get('sidelamps',()):
        if u and math.dist((x,y),(c,d))<.01:
            z=ground(x,y)+.1;ux,uy=u;tube('pole',(x,y,z),(x,y,z+1.4),.09,12);tube('pole',(x,y,z+1.4),(x,y,z+6.1),.055,12);tube('pole',(x,y,z+4.3),(x,y,z+4.36),.09,10);pts=[(0,6.1),(0,6.5),(.18,6.9),(.5,7.15),(.85,7.1),(1.05,6.8),(1.05,6.55)]
            for p,q in zip(pts,pts[1:]): tube('pole',(x+ux*p[0],y+uy*p[0],z+p[1]),(x+ux*q[0],y+uy*q[0],z+q[1]),.03,8)
            c_=Vector((x+ux*1.05,y+uy*1.05,z+6.55));tube('pole',c_,c_+Vector((0,0,-.14)),.09,10);n=14
            for i in range(n):
                q=lambda j,r,h:(c_.x+r*math.cos(j*2*math.pi/n),c_.y+r*math.sin(j*2*math.pi/n),c_.z+h);quad('pole',[q(i,.09,-.12),q(i+1,.09,-.12),q(i+1,.3,-.3),q(i,.3,-.3)]);quad('led',[q(i,0,-.31),q(i,.2,-.31),q(i+1,.2,-.31)])
            LAMPS.append((c_.x,c_.y,c_.z-.4));return True
    return False
def on_road(X,Y,e=.3):   # on the carriageway of the main street or of a side road?
    o=odv(X,Y);r=(o>4.7+e)&(o<11.98-e)&(X>RX0+3)&(X<RX1-3)
    for t,q,z,w,n in STREETS:
        for a,b in q:
            if AX0<a<AX1 and AY0<b<AY1: k=np.abs(X-a)<w;r[k]|=np.hypot(X[k]-a,Y[k]-b)<w-e-(.6 if t['highway']=='service' else 0)
    for p in ISL:
        c=(sum(v[0] for v in p)/len(p),sum(v[1] for v in p)/len(p));r&=~(np.hypot(X-c[0],Y-c[1])<max(math.dist(c,v) for v in p))
    return r
PS_=[[loc(*c) for c in b['p']] for b in W['b']]
def near_(x,y,p):   # part of a mapped building, or within half a metre of it
    for (a,b),(c,d) in zip(p,p[1:]+p[:1]):
        L=(c-a)**2+(d-b)**2 or 1;t=min(1,max(0,((x-a)*(c-a)+(y-b)*(d-b))/L))
        if math.hypot(a+t*(c-a)-x,b+t*(d-b)-y)<.5: return True
    return bool(inpoly(np.array([x]),np.array([y]),p)[0])
def surf_(X,Y): return KL[np.clip(((Y-AY0)/MS).astype(int),0,KL.shape[0]-1),np.clip(((X-AX0)/MS).astype(int),0,KL.shape[1]-1)]
def mouth_(X,Y):   # tarmac or setts in an open junction, or the mouth of a side road where it crosses the pavement
    k=np.isin(surf_(X,Y),(TAR,SETT));r=np.zeros(X.shape,bool);o=odv(X,Y)
    for p in globals().get('OPEN_',()): r|=k&inpoly(X,Y,p)
    for a,b,n in globals().get('GAPN',()): r|=(X>a+.3)&(X<b-.3)&(o>-1.9)&(o<4.7)
    for a,b,n in globals().get('GAPF',()): r|=(X>a+.3)&(X<b-.3)&(o>12)&(o<15.4)
    for p in ISL:
        c=(sum(v[0] for v in p)/len(p),sum(v[1] for v in p)/len(p));r&=~(np.hypot(X-c[0],Y-c[1])<max(math.dist(c,v) for v in p))
    return r
def other_(X,Y):   # any other tarmac or setts: yards, parking, forecourts. Footpaths are left out
    k=np.isin(surf_(X,Y),(TAR,SETT))
    for t,p,i in WY:
        if t.get('highway') in('footway','path','pedestrian','steps','bridleway'): k&=~(dline(X,Y,p)<(2.7 if t['highway']=='pedestrian' else 1.4))
    for p in ISL:
        c=(sum(v[0] for v in p)/len(p),sum(v[1] for v in p)/len(p));k&=~(np.hypot(X-c[0],Y-c[1])<max(math.dist(c,v) for v in p))
    return k
def road_check():
    t0=time.time();hz=lambda X,Y:samp(HT,(X-AX0)/AS,(Y-AY0)/AS);bad={};oth={}
    for m,(b,u) in B.items():
        if m in('tar','flag','kerb','yellow','line','grass','yard','lane','hill','water'): continue
        A=np.array([v.co[:] for v in b.verts]).reshape(-1,3);A=A[(A[:,0]>AX0+1)&(A[:,0]<AX1-1)&(A[:,1]>AY0+1)&(A[:,1]<AY1-1)]
        o=odv(A[:,0],A[:,1]);g=np.where((o>-.2)&(o<13.7),gzv(A[:,0]),hz(A[:,0],A[:,1]));h=A[:,2]-g;A=A[(h>.25)&(h<2.3)]
        if len(A):
            r_=on_road(A[:,0],A[:,1])|mouth_(A[:,0],A[:,1])
            for x,y,_ in A[r_]:
                if not (abs(od(x,y)-8.2)>4 and any(near_(x,y,p) for p in PS_ if abs(p[0][0]-x)<70)): bad.setdefault((round(x/2)*2,round(y/2)*2),set()).add(m)
            for x,y in {(round(x/.5)*.5,round(y/.5)*.5) for x,y,_ in A[~r_&other_(A[:,0],A[:,1])]}:
                if not any(near_(x,y,p) for p in PS_ if abs(p[0][0]-x)<70): oth.setdefault((round(x/2)*2,round(y/2)*2),set()).add(m)
    T_=np.array([q[1:3] for q in INST]).reshape(-1,2)
    if len(T_):
        for x,y in T_[on_road(T_[:,0],T_[:,1])|mouth_(T_[:,0],T_[:,1])]: bad.setdefault((round(x/2)*2,round(y/2)*2),set()).add('TREE')
    print('ON THE ROAD',len(bad),sorted((k,sorted(v)) for k,v in bad.items())[:140] or 'nothing')
    print('ON OTHER TARMAC',len(oth),sorted((k,sorted(v)) for k,v in oth.items())[:300] or 'nothing')
    out=[]
    for t,q,z,w,n in STREETS:
        for i in range(0,len(q)-4,2):
            a,b=q[i],q[i+4]
            if not all(AX0+4<c[0]<AX1-4 and AY0+4<c[1]<AY1-4 for c in(a,b)): continue
            L=math.dist(a,b) or 1;v=((b[1]-a[1])/L,-(b[0]-a[0])/L);h=lambda c,d:hat(HT,c[0]+v[0]*d,c[1]+v[1]*d);g=abs(h(a,0)-h(b,0))/L;c=abs(h(q[i+2],w-.4)-h(q[i+2],.4-w))/(2*w-.8)
            if g>.2 or c>.15: out.append((t.get('name') or t['highway'],round(q[i+2][0]),round(q[i+2][1]),'along %d%%'%(g*100) if g>.2 else 'across %d%%'%(c*100)))
    print('STEEP ROAD',len(out),out[:140] or 'nothing')
    e=1.0;k=(KL==TAR)&(mX>AX0+3)&(mX<AX1-3)&(mY>AY0+3)&(mY<AY1-3);X,Y=mX[k],mY[k];g=np.hypot((hz(X+e,Y)-hz(X-e,Y))/2/e,(hz(X,Y+e)-hz(X,Y-e))/2/e);j=g>.35;X,Y,g=X[j],Y[j],g[j];j=np.ones(len(X),bool)
    for b in W['b']:
        p=[loc(*c) for c in b['p']];c=(sum(v[0] for v in p)/len(p),sum(v[1] for v in p)/len(p));r=max(math.dist(c,v) for v in p);n=np.hypot(X-c[0],Y-c[1])<r
        if n.any(): j[n]&=~inpoly(X[n],Y[n],p)
    for l,_ in globals().get('CLF',{}).values():   # a retaining wall stands here, so the step is meant
        for v in l: j&=np.hypot(X-v[0],Y-v[1])>2.8
    c={}
    for x,y,s_ in zip(X[j],Y[j],g[j]): c.setdefault((round(x/6)*6,round(y/6)*6),[]).append(s_)
    c=sorted(((round(len(v)*MS*MS,1),k,'%d%%'%(max(v)*100)) for k,v in c.items() if len(v)*MS*MS>3),reverse=True);print('STEEP TARMAC',len(c),c[:140] or 'nothing','check took',round(time.time()-t0,1))
_a="print('lamps in all'";assert out_.count(_a)==1;out_=out_.replace(_a,"road_check();"+_a)
_a="    z=ground(x,y);tube('pole',(x,y,z),(x,y,z+1.2),.075,10)";assert out_.count(_a)==1;out_=out_.replace(_a,"    x,y=offroad(x,y)\n    if swan_(x,y): continue\n"+_a)
exec(compile(out_,'export','exec'),globals())
