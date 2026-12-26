import time,json,math,re,gzip;T00=time.time()
src=open(__file__.replace('\\','/').rsplit('/',1)[0]+'/scene.py',encoding='utf8').read().split('# ---------- light')[0]
def r(a,b,n=None):
    global src
    assert a in src,a[:80];src=src.replace(a,b)
import sys;sys.argv+=['--','x']
r("def mat(name,","MP={}\ndef mat(name,");r("    m=bpy.data.materials.new(name);m.use_nodes=True;N=","    MP[name]=dict(col=col,rough=rough,metal=metal,tex=tex,scale=scale,bump=bump,tint=tint,emit=emit,noise=noise)\n    m=bpy.data.materials.new(name);m.use_nodes=True;N=")
r("b=bmesh.new();B[m]=(b,b.loops.layers.uv.new('UVMap'))","b=bmesh.new();u0=b.loops.layers.uv.new('UVMap');b.faces.layers.int.new('tag');B[m]=(b,b.loops.layers.uv[0])")
r("def quad(m,pts,uv=None):\n    b,u=bm(m);f=","""TAG=0
SUB=dict(brick=.6,ashlar=.7,flaky=.6,pub=.5,dark=.5,buff=.6,render=.6,flag=.5,tar=.6,slate=1.2)
def quad(m,pts,uv=None):
    if m in SUB and len(pts)==4 and not getattr(quad,'busy',0):
        V=[Vector(p) for p in pts];c=(V[0]+V[1]+V[2]+V[3])/4;s=SUB[m]*(1 if abs(c.x+3)<44 and -17<c.y<3 else 4 if m in('tar','flag') else 1.8 if XF else 1e9);nu=max(1,min(80,math.ceil(max((V[1]-V[0]).length,(V[2]-V[3]).length)/s)));nw=max(1,min(80,math.ceil(max((V[3]-V[0]).length,(V[2]-V[1]).length)/s)))
        if nu*nw>1:
            if uv is None:
                a=V[1]-V[0];nn=a.cross(V[3]-V[0]);nn=nn.normalized() if nn.length else Vector((0,0,1))
                if abs(nn.z)>.92: uv=[(p[0],p[1]) for p in pts]
                else: t=Vector((-nn.y,nn.x,0)).normalized();q=nn.cross(t);uv=[(p.dot(t),p.dot(q)) for p in V]
            U=[Vector(x) for x in uv];bl=lambda A,i,j:(A[0]*(1-i/nu)+A[1]*(i/nu))*(1-j/nw)+(A[3]*(1-i/nu)+A[2]*(i/nu))*(j/nw);quad.busy=1
            for i in range(nu):
                for j in range(nw): C=((i,j),(i+1,j),(i+1,j+1),(i,j+1));quad(m,[bl(V,*k) for k in C],[tuple(bl(U,*k)) for k in C])
            quad.busy=0;return
    b,u=bm(m);f=""")
r("    for l,q in zip(f.loops,uv): l[u].uv=q","    f[b.faces.layers.int[0]]=TAG\n    for l,q in zip(f.loops,uv): l[u].uv=q")
r("    e=.035;box(sur,x0-sw,x1+sw,y-e","    global TAG;TAG=random.randint(20,255) if not lit else LITTAG\n    e=.035;box(sur,x0-sw,x1+sw,y-e")
r("(x1-.5,y+.9,z1+.15),(x0+.5,y+.9,z1+.15)])","(x1-.5,y+.9,z1+.15),(x0+.5,y+.9,z1+.15)])\n    TAG=0")
r("# ---------- the Co-op\n","TAG=0\n# ---------- the Co-op\n");r("gutter(12.1,18.98,6.3)","TAG=0;gutter(12.1,18.98,6.3)");r("quad('render',[(12.2,4,-.3)","TAG=2;quad('render',[(12.2,4,-.3)") if 0 else None
r("c.extrude=ext;","c.extrude=ext;c.resolution_u=2;c.bevel_resolution=0;")
r("math.radians(1),","math.radians(1),") if "math.radians(1)," in src else None
# lamps where they are recorded on the street
i=src.index("z=gz(9.5);tube('black'");j=src.index("for x in (12.6,14.2")
src=src[:i]+"""LAMPS=[];FAR=[]
for f in sorted(json.load(open(D+'/feat_scene.json')),key=lambda f:f['p'][0]):
    X_,Y_=f['p'];o_=-(Y_+yc(X_))
    if f['k']=='street-light' and 1<o_<17 and not -90<X_<45 and -300<X_<245 and all(abs(X_-q[0])>13 for q in FAR): FAR.append((X_,-(4.25 if o_<8.2 else 12.5)-yc(X_),-1 if o_<8.2 else 1))
print('far lamps',len(FAR))
for lx,ly,sg in ((9.4,-4.25,-1),(-15.3,-4.25,-1),(-36.2,-12.5,1),(-59.3,-13,1),(31.8,-12.5,1),(-81,-13.5,1),(19.75,2.6,-1),*FAR):
    if not 19<lx<26:   # every post stands on a pavement, whatever the bend in the road
        near_=-(ly+yc(lx))<8.3;ly=-(4.2 if near_ else 12.55)-yc(lx);sg=-1 if near_ else 1
    z=gz(lx)+(0 if 19<lx<26 else .1);tube('pole',(lx,ly,z),(lx,ly,z+1.3),.085,12);tube('pole',(lx,ly,z+1.3),(lx,ly,z+7.6),.055,12);tube('black',(lx,ly,z+7.55),(lx,ly+sg*.55,z+7.7),.035,8);y0,y1=sorted((ly+sg*.5,ly+sg*1.2));box('black',lx-.14,lx+.14,y0,y1,z+7.66,z+7.74);box('led',lx-.1,lx+.1,y0+.1,y1-.06,z+7.645,z+7.659);LAMPS.append((lx,ly+sg*.85,z+7.6))
"""+src[j:]
r("Mt['glass']=g","Mt['glass']=g;Mt['led']=mat('led',(1,.86,.68),1);Mt['leaf']=mat('leaf',(.1,.16,.04),.8);Mt['fir']=mat('fir',(.018,.04,.016),.8,noise=.4);Mt['bulb']=mat('bulb',(1,.7,.35),.5);Mt['star']=mat('star',(1,1,1),.5)")
r("br(Vector((0,0,0)),Vector((0,0,1)),.27,.016,6)","br(Vector((0,0,0)),Vector((0,0,1)),.27,.016,5)")
r("        if k:\n            for i in range(3):\n                v=Vector","        if not k:\n            for q_ in range(2):\n                c_=e+Vector([random.gauss(0,.02) for _ in range(3)]);a_=Vector([random.gauss(0,1) for _ in range(3)]).normalized()*.062;b_=a_.cross(Vector([random.gauss(0,1) for _ in range(3)])).normalized()*.062;quad('leaf',[c_-a_-b_,c_+a_-b_,c_+a_+b_,c_-a_+b_],[(0,0),(1,0),(1,1),(0,1)])\n        if k:\n            for i in range(3):\n                v=Vector")
r("for k0 in range(4):","for k0 in range(3):")
r("keep=B.get('bark');B['bark']=","keep=B.get('bark');bb.faces.layers.int.new('tag');B['bark']=");r("bb=bmesh.new();bb.loops.layers.uv.new('UVMap')","B.pop('leaf',None);bb=bmesh.new();bb.loops.layers.uv.new('UVMap')")
r("me=bpy.data.meshes.new('tree');bb.to_mesh(me);me.materials.append(Mt['bark']);TR.append(me)","TR.append((bb,B.pop('leaf')[0]))")
i=src.index("        ob=bpy.data.objects.new('t',random.choice(TR))");j=src.index("print('trees',nt_)");src=src[:i]+"        h=min(17,t[3]);INST.append((random.randrange(3),q[0],q[1],t[2]-Z0-.2,h,random.random()*6.3));nt_+=1\n"+src[j:]
r("nt_=0\n","nt_=0;INST=[]\n")
src=src.split("for name,(b,u) in B.items():")[0]
r("(.13,.122,.11),.8,noise=.35","(.26,.245,.22),.8,noise=.35")
# chimneys on the neighbours' ridges
r("    for r in b['r']:\n        Pp","    if b['id']==WHITE: m='render'\n    for r in b['r']:\n        Pp")
r("        for i in range(len(ring)):\n            A,Bq=","""        zr=[loc(x,y) for x,y,s in ring if abs(s)<1e-9]
        if not r.get('flat') and len(zr)>1 and abs(zr[0][1])<45:
            za_,zb_=Vector(zr[0]),Vector(zr[-1]);dd=(zb_-za_)
            if dd.length>3:
                dd.normalize()
                for cc in (za_+dd*.55,zb_-dd*.55):
                    if random.random()<.8:
                        top=r['ridge']-Z0+random.uniform(1.0,1.5);cm='dark' if m=='render' else m;box(cm,cc.x-.42,cc.x+.42,cc.y-.42,cc.y+.42,r['ridge']-Z0-.6,top);box('kerb',cc.x-.48,cc.x+.48,cc.y-.48,cc.y+.48,top,top+.1);[tube('pot',(cc.x+o,cc.y,top+.1),(cc.x+o,cc.y,top+.45),.1,5) for o in (-.2,.2)]
        for i in range(len(ring)):
            A,Bq=""")
D=__file__.replace('\\','/').rsplit('/',1)[0];g0=dict(__file__=__file__,__name__='s');WHITE=0
for b_ in sorted(json.load(open('D:/GitHub/AIbility/saddleworth-whats-on/scripts/street/uppermill.json',encoding='utf8'))['b'],key=lambda b:-max((-(b['p'][i][0]+17.71)*.5167-(b['p'][i][1]+88.08)*.8562) for i in range(len(b['p'])))):
    q=[(-(x+17.71)*.5167-(y+88.08)*.8562,(x+17.71)*.8562-(y+88.08)*.5167) for x,y in b_['p']];cx=sum(p[0] for p in q)/len(q);cy=sum(p[1] for p in q)/len(q)
    if b_['id'] not in(316893048,767366943) and -60<cx<-1 and -4<cy<22: WHITE=0;print('white',WHITE,round(cx),round(cy));break
exec(compile(src,'scene','exec'),globals())
print('near',[(b['id'],[round(v,1) for v in loc(*b['p'][0])]) for b in W['b'] if -45<loc(*b['p'][0])[0]<0 and -4<loc(*b['p'][0])[1]<25]);print('built',round(time.time()-T00));import numpy as np,struct
from mathutils.bvhtree import BVHTree
# ---------- Christmas: fir garland with lights round the pub door, and the tree in the square
def needles(p,d,r,n,ln):
    for _ in range(n):
        v=(Vector((random.gauss(0,1),random.gauss(0,1),random.gauss(0,1))).normalized()+d*.5).normalized();s=v.orthogonal().normalized()*ln*.11;a=p+v*r*.2;e=p+v*ln;quad('fir',[a-s,a+s,e+s*.5,e-s*.5])
def bulb(p,r):
    global TAG;TAG=random.randint(1,255);ax=[Vector(v)*r for v in ((1,0,0),(0,1,0),(-1,0,0),(0,-1,0))]
    for i in range(4):
        for s in (1,-1): b,u=bm('bulb');f=b.faces.new([b.verts.new(p+q) for q in (ax[i],ax[(i+1)%4],Vector((0,0,s*r)))]);f[b.faces.layers.int[0]]=TAG
    TAG=0
XS=[]
def garland(p0,ux,pts):
    nn=Vector((ux.y,-ux.x,0))
    for (x0,z0),(x1,z1) in zip(pts,pts[1:]):
        L=math.hypot(x1-x0,z1-z0);n=int(L/.02)
        for i in range(n):
            t=i/n;p=p0+ux*(x0+(x1-x0)*t)+nn*.16+Vector((0,0,z0+(z1-z0)*t));needles(p,nn*.4,.1,5,random.uniform(.12,.22))
            if i%5==0: bulb(p+nn*.14+Vector((random.uniform(-.1,.1),0,random.uniform(-.1,.1))),.028)
GC=json.load(open(D+'/garland.json'));VT=[];PT=[]
for m in ('dark','buff','render','ashlar','quoin'):
    o=len(VT);b=B[m][0];b.verts.index_update();VT+=[v.co.copy() for v in b.verts];PT+=[[o+v.index for v in f.verts] for f in b.faces]
bw=BVHTree.FromPolygons(VT,PT);cp=Vector((GC['X'],GC['Y'],gz(GC['X'])+2));best=None
for a in (25,32,40,50,62):
    A=math.radians(a);f=Vector((GC['fx'],GC['fy'],0));d=Vector((f.x*math.cos(A)-f.y*math.sin(A)*GC['s'],f.y*math.cos(A)+f.x*math.sin(A)*GC['s'],0));h=bw.ray_cast(cp,d,40)
    if h[0] and best is None: best=h
print('garland',GC,best and [round(v,1) for v in best[0]])
if best:
    n=best[1];n=n if n.dot(cp-best[0])>0 else -n;ux=Vector((-n.y,n.x,0)).normalized();p0=Vector((best[0].x,best[0].y,gz(best[0].x)+.12));garland(p0,ux,[(-2.2,.2),(-2.2,3.3),(2.2,3.3),(2.2,.2)])
def on_wall(key,x,out,z):   # a point on a modelled wall: metres along it, out from it, and up
    e=EDGE[key];return Vector((e['o'][0]+e['ux'][0]*x+e['ux'][1]*out,e['o'][1]+e['ux'][1]*x-e['ux'][0]*out,(e['base'] if 'base' in e else gz(e['o'][0]+x)+.1)+z))
def string(key,pts,st=.28,r=.045,sag=0):   # warm bulbs on a wire
    for (x0,o0,z0),(x1,o1,z1) in zip(pts,pts[1:]):
        n=max(1,int(math.dist((x0,o0,z0),(x1,o1,z1))/st))
        for i in range(n+1): t=i/n;bulb(on_wall(key,x0+(x1-x0)*t,o0+(o1-o0)*t,z0+(z1-z0)*t-sag*4*t*(1-t)),r)
CH=(935066929,176.8);string(CH,[(.1,.22,2.62),(2.2,.22,2.62),(4.1,.22,2.55)],.24,.045,.14);string(CH,[(.1,.2,3.5),(4.1,.2,3.5)],.24,.04,.1)
GA=(317108262,181.0);string(GA,[(.3,.18,3.35),(4.7,.18,3.35),(9.1,.18,3.35),(13.4,.18,3.35)],.3,.045,.16)
MU=(949526125,(183.4,-27.6))
for i in range(62): [bulb(on_wall(MU,.4+i*.295,.32,5.35-j*.17),.032) for j in range(1+(i*7)%4)]
EZ=max((v.co.z for v in B['pub'][0].verts if -.4<v.co.y<.2 and 1<v.co.x<11),default=8)
print('pub eaves',round(EZ,2))
for a in range(4): # the pub: a string under the eaves, a guess
    for i in range(10): t=i/10;x=.2+2.9*(a+t);bulb(Vector((x,-.28,EZ-.12-.5*t*(1-t))),.045)
def en(e,n): return (Vector((*loc(e[0]+n[0],e[1]+n[1]),0)))
ph=(-133.1,-33.9);br_=math.radians(168);E_,N_=math.sin(br_)*18,math.cos(br_)*18
tx=ph[0]+E_*dv[0]+N_*dv[1];ty=ph[1]-(E_*nv[0]+N_*nv[1])+3.5;tz=gz(tx)+.1;TREE=(tx,ty,tz);print('xmas tree',TREE)
Mt['xtrunk']=mat('xtrunk',(.05,.042,.035),.95);tube('xtrunk',(tx,ty,tz),(tx,ty,tz+8.6),.11,8)
for i in range(260):
    t=i/260;h=.9+7.7*t;R=(2.1*(1-t)**.85+.12)*random.uniform(.8,1.08);a=i*2.39996;d=Vector((math.cos(a),math.sin(a),-.22));o=Vector((tx,ty,tz+h));k=max(3,int(R/.16))
    for j in range(k): f=(j+1)/k;needles(o+d*R*f+Vector((0,0,.12*f*f)),d,.1,4,.24)
    if i%2==0: bulb(o+d*R*1.02+Vector((0,0,.12)),.075)
for i in range(8): a=i*math.pi/4;L=.75 if i%2==0 else .45;c=Vector((tx,ty,tz+9.4));e=c+Vector((math.cos(a)*.75*L*1.2,math.sin(a)*.0-math.cos(a)*.5*L,math.sin(a)*L));tube('star',c,e,.035,4)
# ---------- nothing may stand in the road
bad={}
for m,(b,u) in B.items():
    if m in('tar','flag','kerb','yellow','line','grass','yard','lane','hill'): continue
    for v in b.verts:
        x,y,z=v.co
        if -300<x<250 and 4.8<-(y+yc(x))<11.9 and .3<z-gz(x)<4.2: k=(m,round(x/4)*4);bad[k]=bad.get(k,0)+1
print('IN ROAD',bad or 'nothing')
for f in json.load(open(D+'/feat_scene.json')):
    x,y=f['p'];o=-(y+yc(x))
    if f['k']!='street-light' or 0<o<17 or not(AX0+6<x<AX1-6 and AY0+6<y<AY1-6) or covered((x,y)) or 19<x<26 or nearest((x,y))>12 or any(math.hypot(x-q[0],y-q[1])<14 for q in LAMPS): continue
    rr=min(ROUTE,key=lambda q:math.hypot(q[0]-x,q[1]-y));d=Vector((rr[0]-x,rr[1]-y));d=d.normalized() if d.length>.1 else Vector((1,0));k=KL[int((y-AY0)/MS),int((x-AX0)/MS)]
    if k==TAR: x-=d.x*max(0,3.2-math.hypot(rr[0]-x,rr[1]-y));y-=d.y*max(0,3.2-math.hypot(rr[0]-f['p'][0],rr[1]-f['p'][1]))
    if math.hypot(x+102.2,y-28.6)<1: x,y=-102.24,27.03   # New Street: onto the pavement, between the two doors
    z=ground(x,y);tube('pole',(x,y,z),(x,y,z+1.2),.075,10);tube('pole',(x,y,z+1.2),(x,y,z+5.8),.05,8);tube('black',(x,y,z+5.8),(x+d.x*.6,y+d.y*.6,z+5.9),.03,6);box('black',x+d.x*.7-.2,x+d.x*.7+.2,y+d.y*.7-.2,y+d.y*.7+.2,z+5.86,z+5.94);box('led',x+d.x*.7-.14,x+d.x*.7+.14,y+d.y*.7-.14,y+d.y*.7+.14,z+5.845,z+5.859);LAMPS.append((x+d.x*.7,y+d.y*.7,z+5.8))
print('lamps in all',len(LAMPS),'trees',len(INST));CELL=26
def hashed(L,p=lambda q:q):
    h={}
    for q in L:
        a=p(q);i,j=int(a[0]//CELL),int(a[1]//CELL)
        for u in (-1,0,1):
            for v in (-1,0,1): h.setdefault((i+u,j+v),[]).append(q)
    return h
LH=hashed([Vector(q) for q in LAMPS]);SHH=hashed(SHOPS,lambda q:q[0])
# text objects to faces
dg=bpy.context.evaluated_depsgraph_get();TX=[]
for ob in list(sc.objects):
    if ob.type!='FONT': continue
    ev=ob.evaluated_get(dg);me=ev.to_mesh();me.transform(ob.matrix_world);b,u=bm(ob.data.materials[0].name);vs=[b.verts.new(v.co) for v in me.vertices]
    for p in me.polygons:
        try: b.faces.new([vs[i] for i in p.vertices])
        except Exception: pass
# ---------- trace soft shading and lamplight
HID={'pole','glass','fir','bulb','star','leaf','led','warm','shop'};VS=[];PS=[]
for m,(b,u) in B.items():
    if m in HID: continue
    o=len(VS);b.verts.index_update();VS+=[v.co.copy() for v in b.verts];PS+=[[o+v.index for v in f.verts] for f in b.faces]
# the one ground surface, 1.5 m squares, tucked just under the High Street's own paving
HD=HT.copy();HD=np.where((OO>-.2)&(OO<13.7),gzv(XX)+np.interp(OO,[-.2,.5,2.5,4,12.3,13.1,13.7],[.105,.09,.03,-.3,-.3,.085,.105]),HD);HD=np.where(LANE,np.minimum(HD,LV-np.where((XX>fv_(FW)+.1)&(XX<fv_(FE)-.1),.3,.05)),HD);SK=(OO>1.5)&(OO<12.6)|BMASK
gs=3;ys_,xs_=np.arange(0,ny_,gs),np.arange(0,nx_,gs);gN=len(xs_);GV_=[(AX0+i*AS,AY0+j*AS,float(HD[j,i])) for j in ys_ for i in xs_]
GF_=[(a:=j*gN+i,a+1,a+gN+1,a+gN) for j in range(len(ys_)-1) for i in range(gN-1) if not(SK[ys_[j],xs_[i]] and SK[ys_[j],xs_[i+1]] and SK[ys_[j+1],xs_[i]] and SK[ys_[j+1],xs_[i+1]])]
# where the river goes under the High Street: open the bank slope across the arch, and carry the water through
_n0=len(GV_)
def _in(x,o,e=0): t=min(1,max(0,(o+.42)/14.22));return BE[0]+(BW_[0]-BE[0])*t-e<x<BE[1]+(BW_[1]-BE[1])*t+e
def _cut(f):
    q=[GV_[k] for k in f];z=[p[2] for p in q];x=sum(p[0] for p in q)/4;O=-(sum(p[1] for p in q)/4+yc(x));return max(z)-min(z)>.9 and min(z)<RVZ+1.2 and (-2.6<O<1.2 or 12.4<O<16.2) and _in(x,O,.5)
_b=len(GF_);GF_=[f for f in GF_ if not _cut(f)];print('bridge: bank squares opened',_b-len(GF_))
for j in range(15):
    for i in range(7):
        t=j/14;O=-3.6+t*20.8;u=min(1,max(0,(O+.42)/14.22));a,b=BE[0]+(BW_[0]-BE[0])*u,BE[1]+(BW_[1]-BE[1])*u;x=a+(b-a)*i/6;GV_.append((x,-O-yc(x),RVZ-.03))
GF_+=[(_n0+(j+1)*7+i,_n0+(j+1)*7+i+1,_n0+j*7+i+1,_n0+j*7+i) for j in range(14) for i in range(6)]
o=len(VS);VS+=[Vector(v) for v in GV_];PS+=[[o+k for k in f] for f in GF_]
bv=BVHTree.FromPolygons(VS,PS);print('faces',len(PS),round(time.time()-T00))
def hemi(n):
    o=[]
    for i in range(n): z=math.sqrt(1-(i+.5)/n);r_=math.sqrt(1-z*z);a=i*2.39996;o.append((r_*math.cos(a),r_*math.sin(a),z))
    return o
import os;DR_=os.environ.get('DRAFT');H1,H2=(hemi(4),hemi(6)) if DR_ else (hemi(9),hemi(22));H3=[(-y,x,z) for x,y,z in hemi(2 if DR_ else 6)];rc=bv.ray_cast
def sky(p,n,hs):
    t=n.orthogonal().normalized();b=n.cross(t);s=0
    for x,y,z in hs:
        h=rc(p,t*x+b*y+n*z,14)[3];s+=1 if h is None else min(.8,(h/14)**.6)
    return s/len(hs)
XS=[];SP=[(Vector((x,-.15,1.9)),1.5,Vector((0,-1,0))) for x in (14.7,15.8,16.9)]+[(Vector((x,-.15,2.2)),.55,Vector((0,-1,0))) for x in (1.4,2.6,8.2,9.6)]+[(Vector((x,-.34,3.05)),.5,Vector((0,-.2,-1)).normalized()) for x in (4.3,6.85)]
def lam(p,n):
    L=S_=X=0
    hk=(int(p.x//CELL),int(p.y//CELL))
    for q in LH.get(hk,()):
        d=q-p;l=d.length
        if l<26:
            d/=l;c=n.dot(d)
            if c>0 and d.z>.12 and rc(p,d,l-.35)[0] is None: L+=c*52/(l*l)*min(1,d.z*1.7)
    if -9<p.x<27 and -15<p.y<.3:
        for q,I,ax in SP:
            d=q-p;l=max(.25,d.length);d=d/l;c=n.dot(d);k=-d.dot(ax)
            if c>0 and k>0 and rc(p,d,max(.01,l-.2))[0] is None: S_+=I*c*k/(l*l+.12)
        if 2<p.x<9 and p.y>-5:
            for q in XS:
                d=q-p;l=d.length;c=n.dot(d/l)
                if c>0: X+=.03*c/(l*l+.03)
    Q=0
    for q,ax,I,*pb in SHH.get(hk,()):
        d=q-p;l=d.length
        if l<9:
            l=max(.4,l);d=d/l;c=n.dot(d);k=-d.dot(ax)
            if c>0 and k>0 and rc(p,d,max(.01,l-.3))[0] is None:
                if pb and pb[0]==1: S_+=I*c*k/(l*l+.3)
                else: Q+=I*c*k/(l*l+.3)
    return L,S_,X,Q
e8=lambda v,m:int(255*min(1,math.sqrt(max(0,v)/m)));out={}
print('ready to shade',round(time.time()-T00))
def dump(m,b,trace=True):
    b.faces.ensure_lookup_table();b.normal_update();u=b.loops.layers.uv[0];tg=b.faces.layers.int.get('tag');P=[];Nn=[];Uv=[];A=[];C=[];I=[];idx={}
    for f in b.faces:
        n=f.normal.copy();c=f.calc_center_median();tag=f[tg] if tg else 0;flip=False;sm=f.smooth;ao=1;li=(0,0,0,0)
        near=abs(c.x+3)<46 and abs(c.y+6)<14 or -9<c.x<13 and 8<c.y<21 or m in('tar','flag') or tag==4
        if trace:
            if not sm:
                a1=sky(c+n*.012,n,H1);a2=sky(c-n*.012,-n,H1)
                if m in('tar','flag','kerb','line','yellow','lane','yard') and abs(n.z)>.7:   # the ground always faces up
                    if n.z<0: flip=True;n=-n;a1=a2
                elif tag!=4 and m in ('dark','buff','render','brick','ashlar') and not(-.2<c.x<19.2 and c.y<11 and c.y>-.2): a1=max(a1,.5)
                elif (n.y>.9 if abs(c.y)<.011 and -.1<c.x<19.1 and abs(n.y)>.9 else a2>a1+.02): flip=True;n=-n;a1=a2
                ao=max(.1,a1)
                if not near or f.calc_area()<.06: li=lam(c+n*.015,n)
            elif n.z<0: n=-n;flip=True
        room=1 if tag and m not in('bulb',) and (tag!=4 and (m in('inner','curt') or tag in(2,3) or (c.y>.17 and abs(c.x-6)<13 and c.y<4.2 and c.y>.17 and m not in ('white','blue','wframe','lintel','black')))) else 0
        L=[]
        for l in (reversed(f.loops) if flip else f.loops):
            v=l.vert.co;q=l[u].uv
            if trace and not sm and near and f.calc_area()>=.06 and not room:
                s=v+(c-v)*.06+n*(.16 if abs(c.y)<.011 and -.1<c.x<19.1 else .16 if tag==4 else .07 if m in('dark','buff','render') else .02);k0=(m,round(v.x,2),round(v.y,2),round(v.z,2),round(n.x,1),round(n.y,1),round(n.z,1))
                if k0 not in CA: CA[k0]=(sky(s,n,H2 if abs(c.x+3)<46 else H1+H3),lam(s,n))
                ao_,li_=CA[k0]
                if tag==4: ao_=.3+.7*ao_
            else: ao_,li_=(ao,li) if m!='fir' else (random.uniform(.35,1),(.25,0,.55 if abs(c.x-5.5)<3 else .35,0))
            nn=l.vert.normal*(1 if l.vert.normal.z>0 else -1) if sm else n
            key=(round(v.x,4),round(v.y,4),round(v.z,4),round(q[0],3),round(q[1],3),round(nn.x,2),round(nn.y,2),round(nn.z,2),tag,room,int(ao_*63))
            i=idx.get(key)
            if i is None:
                i=idx[key]=len(P);P.append((v.x,v.z,-v.y));Nn.append((nn.x*127,nn.z*127,-nn.y*127,0));Uv.append((q[0],q[1]));A.append((int(255*ao_),room*255,tag,e8(li_[0],1.6)));C.append((e8(li_[1],2.5),e8(li_[2],1.2),e8(li_[3],2.5),0))
            L.append(i)
        if len(L)<=4:
            for i in range(1,len(L)-1): I+=[L[0],L[i],L[i+1]]
        else:
            from mathutils.geometry import tessellate_polygon
            ls=[Vector(P[i]) for i in L];n3=Vector((n.x,n.z,-n.y))
            for a,b_,c_ in tessellate_polygon([ls]):
                if (ls[b_]-ls[a]).cross(ls[c_]-ls[a]).dot(n3)<0: b_,c_=c_,b_
                I+=[L[a],L[b_],L[c_]]
    rd_=lambda a,k:(np.round(np.array(a,'f8')*k)/k).astype('<f4')
    out[m]=(rd_(P,512),np.array(Nn,'i1'),rd_(Uv,256),np.array(A,'u1'),np.array(C,'u1'),np.array(I,'<u4'))
CA={}
for m,(b,u) in B.items(): t=time.time();dump(m,b,m not in HID);print(m,len(out[m][0]),len(out[m][5])//3,round(time.time()-t,1),flush=True)
t=time.time();gx_=np.gradient(HD,AS,axis=1);gy_=np.gradient(HD,AS,axis=0);gA=[];gC=[];gn=[];US=np.zeros(len(GV_),bool);US[np.array(GF_).ravel()]=True
for k,v in enumerate(GV_):
    j,i=(k//gN)*gs,(k%gN)*gs;n=Vector((-gx_[j,i],-gy_[j,i],1)).normalized() if k<_n0 else Vector((0,0,1));gn.append((n.x*127,n.z*127,-n.y*127,0))
    if US[k]: p=Vector(v)+n*.12;ao=.12+.88*sky(p,n,H1+H3);l=lam(p,n)
    else: ao=1;l=(0,0,0,0)
    gA.append((int(255*ao),0,0,e8(l[0],1.6)));gC.append((e8(l[1],2.5),e8(l[2],1.2),e8(l[3],2.5),0))
gI=np.array([(a,b,c,a,c,d) for a,b,c,d in GF_],'<u4').ravel();out['grd']=((np.round(np.array([(x,z,-y) for x,y,z in GV_])*256)/256).astype('<f4'),np.array(gn,'i1'),np.array([(x,y) for x,y,z in GV_],'<f4'),np.array(gA,'u1'),np.array(gC,'u1'),gI);MP['grd']=dict(MP['tar']);print('grd',len(GV_),len(GF_)*2,round(time.time()-t,1))
print('shaded ground',round(time.time()-T00))
# ---------- where you can walk: ground height and the room left around you, every half metre
BL=np.zeros((mX.shape),bool)
def mark(x,y): i,j=int((x-AX0)/MS),int((y-AY0)/MS);(0<=i<BL.shape[1] and 0<=j<BL.shape[0]) and BL.__setitem__((j,i),True)
for b in W['b']:
    p=[loc(*q) for q in b['p']]
    if any(AX0<q[0]<AX1 and AY0<q[1]<AY1 for q in p) and b['id']!=1032875122: s_=win(p,0);BL[s_]|=inpoly(mX[s_],mY[s_],p)
s_=win([(-64.2,-99),(-55,-88.6)],0);BL[s_]|=inpoly(mX[s_],mY[s_],[(-64.2,-99),(-55,-99),(-55,-88.6),(-64.2,-88.6)])
for a,b,w_ in SOLID: s_=win((a,b),w_+.3);BL[s_]|=dline(mX[s_],mY[s_],[a,b])<w_
for i,x,y,z,h,a in INST:
    if AX0<x<AX1 and AY0<y<AY1: s_=win([(x,y)],.5);BL[s_]|=np.hypot(mX[s_]-x,mY[s_]-y)<.3
SOFT={'glass','bulb','star','leaf','led','leafy','tar','flag','grass','lane','yard','line','yellow','kerb','warm','shop','fir','hill'}
for m,(b,u) in B.items():
    if m in SOFT: continue
    for f in b.faces:
        zz=[l.vert.co.z for l in f.loops];c=f.calc_center_median()
        if not(AX0+1<c.x<AX1-1 and AY0+1<c.y<AY1-1): continue
        g=float(HW[int((c.y-AY0)/AS),int((c.x-AX0)/AS)])
        if min(zz)<g+1.5 and max(zz)>g+.42:
            P_=[l.vert.co for l in f.loops];e=max((P_[1]-P_[0]).length,(P_[-1]-P_[0]).length)
            if e<.3: mark(c.x,c.y)
            elif len(P_)==4 and e<14:
                n=int(e/.2)+1
                for i in range(n+1):
                    for k in range(n+1):
                        q=(P_[0]*(1-i/n)+P_[1]*(i/n))*(1-k/n)+(P_[3]*(1-i/n)+P_[2]*(i/n))*(k/n)
                        if g+.42<q.z<g+1.5: mark(q.x,q.y)
kl2=KL.copy();wet=(kl2==WAT)&~((mo>-.3)&(mo<13.8))
for q,h in DECK: qq=np.kron(q[:-1,:-1],np.ones((2,2),bool));wet&=~qq
BL|=wet;BL|=(mX<-243)|(mX>243)|(mY<-149)|(mY>61)
st=np.hypot(*np.gradient(HW,AS));qq=np.kron(((st>1.1)&~((OO>-1)&(OO<14)))[:-1,:-1],np.ones((2,2),bool))
for q,h in DECK: qq&=~np.kron(q[:-1,:-1],np.ones((2,2),bool))
BL|=qq
WH=HW.copy();WH=np.where((OO>-.2)&(OO<13.7),gzv(XX)+np.where((OO>4.6)&(OO<12.03),-.02,.12),WH);WH=np.where(LANE,LV,WH)
# room around each half-metre point, up to a metre
CL=np.full(XX.shape,1.);pad=np.pad(BL,6,constant_values=True)
for dj in range(-5,5):
    for di in range(-5,5):
        d=math.hypot((di+.5)*MS,(dj+.5)*MS)
        if d>1.15: continue
        k=pad[6+dj:6+dj+2*ny_:2,6+di:6+di+2*nx_:2][:ny_,:nx_];CL=np.where(k,np.minimum(CL,max(0,d-.12)),CL)
ok=CL>.3;R=np.zeros(ok.shape,bool);R[int((-9.3-AY0)/AS),int((25-AX0)/AS)]=True;n0=0
while R.sum()!=n0:
    n0=R.sum()
    for _ in range(12): q=R.copy();q[1:]|=R[:-1];q[:-1]|=R[1:];q[:,1:]|=R[:,:-1];q[:,:-1]|=R[:,1:];R=q&ok
print('walk map',round(time.time()-T00));print('walkable m2',int(R.sum()*AS*AS))
for nm,x,y in (('Abaco',-54.5,-15.5),('Dinnerstone',-137,-53.5),('Shalimar',-146.5,-62.5),('Commie gate',-143,-22),('Saints',-22,-33),('Greenes',-57,-85),('playground',14,-70),('stones west',5,-135),('stones east',17,-137),('Moorgate bridge',124,-86),('Neil Mellor',-88,15.5),('Strachans',-93,16.5),('Albion lane',-28,12),('Muse',166,-14.8),('Museum',188,-30),('Hei Hei',204,-7.5),('church steps',-124,-17),('library',18,-34),('Wade Row',-86,-81),('Moorgate St',118,-47),('School St',116,20),('Court St',27,52),('Con Club door',-62.4,-24.6),('Hare garden',-.5,22),('Commie yard',-163,-11),('Commie side',-157.5,-32.5)):
    j,i=int((y-AY0)/AS),int((x-AX0)/AS);d=[(math.hypot(a,b)*AS,a,b) for a in range(-8,9) for b in range(-8,9) if 0<=j+a<ny_ and 0<=i+b<nx_ and R[j+a,i+b]];print('REACH',nm,round(min(d)[0],1) if d else 'NO','open' if ok[j,i] else 'blocked','h',round(float(WH[j,i]),2))
_=np.save(D+'/walk.npy',np.stack([BL[:ny_*2-2:2,:nx_*2-2:2],R[:-1,:-1]]));out_w=np.round(WH[::-1]*100).astype('<i2').tobytes()+np.round(np.clip(CL[::-1],0,1)*255).astype('u1').tobytes()
savepng(D+'/web/ground1.png',(TAR,FLAG,GRASS));savepng(D+'/web/ground2.png',(SETT,WAT,RUB))
for i,(a,l) in enumerate(TR): dump(f'tree{i}',a,False);dump(f'leaf{i}',l,False)
blob=b'';hd={}
for m,arrs in out.items():
    hd[m]=dict(n=len(arrs[0]),i=len(arrs[5]),o=len(blob))
    for a in arrs: blob+=a.tobytes()
walk=dict(o=len(blob),nx=nx_,ny=ny_,x0=AX0,z0=-AY1,s=AS);blob+=out_w
lim=lambda x,k:min(sorted(W['street'],key=lambda q:abs(loc(q[0],q[1])[0]-x))[:4],key=lambda q:q[k])[k]
PA=[[x,round(yc(x),2),round(gz(x),3),round(lim(x,3),1),round(lim(x,4),1)] for x in range(-338,258)]
R_=[[round(x,2),round(y,2),round(z,3)] for x,y,z in road]
json.dump(dict(walk=walk,meshes=hd,mats=MP,inst=[[i,round(x,2),round(z,2),round(-y,2),round(h,2),round(a,2)] for i,x,y,z,h,a in INST],lamps=[(x,z,-y) for x,y,z in LAMPS],tree=(tx,tz,-ty),road=R_,path=PA,z0=Z0,axis=[dv,nv]),open(D+'/web/street.json','w'))
open(D+'/web/street.gz','wb').write(gzip.compress(blob,9,mtime=0));print('BYTES',len(blob),'total s',round(time.time()-T00))
