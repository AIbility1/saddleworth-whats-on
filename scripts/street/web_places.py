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
CH=(935066929,176.8);string(CH,[(.1,1.6,.4),(.1,1.6,2.84),(4.1,1.6,2.84)]);string(CH,[(.1,.1,2.95),(.1,1.6,2.84)]);string(CH,[(4.1,.1,2.95),(4.1,1.6,2.84)])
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

json.dump({('%s|%s'%k).replace(' ',''):[round(v,3) for v in (*e['o'],*e['ux'],e['L'],e.get('base',gz(e['o'][0]+e['ux'][0]*e['L']/2)+.1))] for k,e in EDGE.items() if e},open(D+'/web/edges.json','w'))
print('EDGES',len(EDGE))
raise SystemExit
