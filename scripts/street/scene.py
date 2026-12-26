import bpy,bmesh,json,math,random,os,sys,time
from mathutils import Vector
D=os.path.dirname(os.path.abspath(__file__)).replace('\\','/');random.seed(4);arg=sys.argv[sys.argv.index('--')+1:]
W=json.load(open(D+'/wide.json',encoding='utf8'))
bpy.ops.wm.read_factory_settings(use_empty=True);sc=bpy.context.scene;Z0=161.3
P=(-17.71,-88.08);dl=math.hypot(6.24,10.34);dv=(-6.24/dl,-10.34/dl);nv=(dv[1],-dv[0])
loc=lambda x,y:((x-P[0])*dv[0]+(y-P[1])*dv[1],-((x-P[0])*nv[0]+(y-P[1])*nv[1]))   # x along the front, -y to the street
road=[(*loc(s[0],s[1]),s[2]-Z0) for s in W['street']]
road.sort(key=lambda q:q[0]);RAW=[q[2] for q in road]
def smooth_(v):   # the survey leaves bridges out, so fill the dips, then ease the profile
    n=len(v);w=14;up=[max(v[max(0,i-w):i+w+1]) for i in range(n)];cl=[min(up[max(0,i-w):i+w+1]) for i in range(n)];c=[max(a,b) for a,b in zip(v,cl)]
    g_=lambda c,i:sum(c[max(0,min(n-1,i+k))]*math.exp(-(k/6)**2) for k in range(-14,15))/sum(math.exp(-(k/6)**2) for k in range(-14,15))
    return [g_(c,i) for i in range(n)]
SMO=smooth_(RAW);off_=SMO[min(range(len(road)),key=lambda i:abs(road[i][0]-6))]-RAW[min(range(len(road)),key=lambda i:abs(road[i][0]-6))]
road=[(q[0],q[1],z-off_*math.exp(-((q[0]-6)/25)**2)) for q,z in zip(road,SMO)]
print('profile',[(round(q[0]),round(a,1),round(q[2],1)) for q,a in list(zip(road,RAW))[::9]])
def gz(x):
    b=sorted(road,key=lambda r:abs(r[0]-x))[:2];return b[0][2] if abs(b[0][0]-b[1][0])<1e-6 else b[0][2]+(b[1][2]-b[0][2])*max(-.5,min(1.5,(x-b[0][0])/(b[1][0]-b[0][0])))
def yc(x):
    b=sorted(road,key=lambda r:r[0]);x=max(b[0][0],min(b[-1][0],x))
    for p,q in zip(b,b[1:]):
        if p[0]<=x<=q[0]: return -(p[1]+(q[1]-p[1])*(x-p[0])/max(1e-6,q[0]-p[0]))-8.2 if abs(x)>45 else (-(p[1]+(q[1]-p[1])*(x-p[0])/max(1e-6,q[0]-p[0]))-8.2)*min(1,max(0,(abs(x)-25)/20))
    return 0
def ground(x,y):
    G=W['g'];X=P[0]+x*dv[0]-y*nv[0];Y=P[1]+x*dv[1]-y*nv[1];u=max(0,min(G['n']-1.001,(X+G['half'])/G['step']));v=max(0,min(G['n']-1.001,(Y+G['half'])/G['step']));i,j=int(u),int(v);z=lambda a,b:G['z'][b*G['n']+a]/10
    return (z(i,j)*(1-u+i)+z(i+1,j)*(u-i))*(1-v+j)+(z(i,j+1)*(1-u+i)+z(i+1,j+1)*(u-i))*(v-j)-Z0
# ---------- materials
def img(f,c=False):
    i=bpy.data.images.load(f'{D}/tex/{f}.png',check_existing=True);i.colorspace_settings.name='sRGB' if c else 'Non-Color';return i
def mat(name,col=(.5,.5,.5),rough=.6,metal=0,tex=None,scale=1,bump=.02,tint=None,emit=0,noise=0):
    m=bpy.data.materials.new(name);m.use_nodes=True;N=m.node_tree.nodes;L=m.node_tree.links;b=N['Principled BSDF'];b.inputs['Roughness'].default_value=rough;b.inputs['Metallic'].default_value=metal;b.inputs['Base Color'].default_value=(*col,1)
    if tex:
        uv=N.new('ShaderNodeUVMap');mp=N.new('ShaderNodeMapping');mp.inputs['Scale'].default_value=(1/scale,1/scale,1);L.new(uv.outputs[0],mp.inputs[0]);c=N.new('ShaderNodeTexImage');c.image=img(tex+'_c',True);h=N.new('ShaderNodeTexImage');h.image=img(tex+'_h');L.new(mp.outputs[0],c.inputs[0]);L.new(mp.outputs[0],h.inputs[0]);o=c.outputs[0]
        if tint:
            x=N.new('ShaderNodeMix');x.data_type='RGBA';x.blend_type='MULTIPLY';x.inputs[0].default_value=1;L.new(o,x.inputs[6]);x.inputs[7].default_value=(*tint,1);o=x.outputs[2]
        L.new(o,b.inputs['Base Color']);bp=N.new('ShaderNodeBump');bp.inputs['Strength'].default_value=1;bp.inputs['Distance'].default_value=bump;L.new(h.outputs[0],bp.inputs['Height']);L.new(bp.outputs[0],b.inputs['Normal'])
        if tex=='tar':
            w=N.new('ShaderNodeTexImage');w.image=img('wet');mp2=N.new('ShaderNodeMapping');mp2.inputs['Scale'].default_value=(.07,.13,1);L.new(uv.outputs[0],mp2.inputs[0]);L.new(mp2.outputs[0],w.inputs[0]);r=N.new('ShaderNodeMapRange');r.inputs[1].default_value=.35;r.inputs[2].default_value=.7;r.inputs[3].default_value=.72;r.inputs[4].default_value=.16;L.new(w.outputs[0],r.inputs[0]);L.new(r.outputs[0],b.inputs['Roughness'])
    elif noise:
        t=N.new('ShaderNodeTexNoise');t.inputs['Scale'].default_value=9;t.inputs['Detail'].default_value=8;tc=N.new('ShaderNodeTexCoord');L.new(tc.outputs['Object'],t.inputs[0]);r=N.new('ShaderNodeMapRange');r.inputs[3].default_value=1-noise;r.inputs[4].default_value=1+noise*.5;L.new(t.outputs[0],r.inputs[0]);x=N.new('ShaderNodeMix');x.data_type='RGBA';x.blend_type='MULTIPLY';x.inputs[0].default_value=1;x.inputs[6].default_value=(*col,1);L.new(r.outputs[0],x.inputs[7]);L.new(x.outputs[2],b.inputs['Base Color']);bp=N.new('ShaderNodeBump');bp.inputs['Distance'].default_value=.004;L.new(t.outputs[0],bp.inputs['Height']);L.new(bp.outputs[0],b.inputs['Normal'])
    if emit: b.inputs['Emission Color'].default_value=(*col,1);b.inputs['Emission Strength'].default_value=emit
    return m
Mt=dict(pub=mat('pub',tex='dark',scale=3.3,rough=.86,bump=.03,tint=(.80,.75,.69)),dark=mat('dark',tex='dark',scale=4.2,rough=.88,bump=.03,tint=(1.0,.94,.86)),buff=mat('buff',tex='buff',scale=5,rough=.88,bump=.025),slate=mat('slate',tex='slate',scale=4,rough=.55,bump=.012),flag=mat('flag',tex='flag',scale=5,rough=.62,bump=.012,tint=(.5,.5,.5)),tar=mat('tar',tex='tar',scale=3,rough=.6,bump=.006),
 white=mat('white',(.72,.71,.67),.45,noise=.12),wframe=mat('wframe',(.78,.78,.75),.3),pale=mat('pale',(.60,.62,.61),.5,noise=.12),pole=mat('pole',(.012,.012,.013),.35),quoin=mat('quoin',(.30,.25,.19),.88,noise=.5),pot=mat('pot',(.24,.10,.06),.8,noise=.3),teal=mat('teal',(.02,.22,.30),.5),xred=mat('xred',(.50,.03,.03),.5),bluesign=mat('bluesign',(.02,.06,.30),.4),blue=mat('blue',(.36,.43,.47),.5,noise=.1),lintel=mat('lintel',(.10,.082,.064),.85,noise=.45),black=mat('black',(.012,.012,.013),.35),iron=mat('iron',(.02,.02,.022),.4),gold=mat('gold',(.80,.52,.15),.34,.55),grey=mat('grey',(.055,.06,.065),.55,noise=.25),
 inner=mat('inner',(.035,.028,.022),.9),warm=mat('warm',(1,.62,.28),1,emit=1.6),shop=mat('shop',(1,.93,.8),1,emit=2.2),green=mat('green',(.20,.62,.05),.35),dgreen=mat('dgreen',(.02,.03,.02),.5),wood=mat('wood',(.21,.095,.035),.55,noise=.4),yellow=mat('yellow',(.62,.36,.03),.65,noise=.35),line=mat('line',(.55,.55,.52),.65,noise=.35),kerb=mat('kerb',(.13,.122,.11),.8,noise=.35),curt=mat('curt',(.32,.27,.2),.95),render=mat('render',(.50,.49,.45),.85,noise=.5),grass=mat('grass',(.075,.12,.03),.95,noise=.5),hill=mat('hill',(.12,.13,.06),1,noise=.3),red=mat('red',(.42,.02,.02),.4),bark=mat('bark',(.05,.042,.035),.95,noise=.4),paper=mat('paper',(.6,.62,.6),.6))
g=bpy.data.materials.new('glass');g.use_nodes=True;n=g.node_tree;[n.nodes.remove(x) for x in list(n.nodes)];o=n.nodes.new('ShaderNodeOutputMaterial');mx=n.nodes.new('ShaderNodeMixShader');fr=n.nodes.new('ShaderNodeFresnel');fr.inputs[0].default_value=1.75;tr=n.nodes.new('ShaderNodeBsdfTransparent');tr.inputs[0].default_value=(.62,.68,.68,1);gl=n.nodes.new('ShaderNodeBsdfGlossy');gl.inputs['Roughness'].default_value=.02
nz=n.nodes.new('ShaderNodeTexNoise');nz.inputs['Scale'].default_value=1.6;tc=n.nodes.new('ShaderNodeTexCoord');bp=n.nodes.new('ShaderNodeBump');bp.inputs['Distance'].default_value=.02;bp.inputs['Strength'].default_value=.35;n.links.new(tc.outputs['Object'],nz.inputs[0]);n.links.new(nz.outputs[0],bp.inputs['Height']);n.links.new(bp.outputs[0],gl.inputs['Normal']);n.links.new(fr.outputs[0],mx.inputs[0]);n.links.new(tr.outputs[0],mx.inputs[1]);n.links.new(gl.outputs[0],mx.inputs[2]);n.links.new(mx.outputs[0],o.inputs[0]);Mt['glass']=g
# ---------- one mesh per material
B={};XF=None;XFM=None;LITTAG=1
def bm(m):
    if m not in B: b=bmesh.new();B[m]=(b,b.loops.layers.uv.new('UVMap'))
    return B[m]
def quad(m,pts,uv=None):
    b,u=bm(m);f=b.faces.new([b.verts.new(p) for p in pts])
    if uv is None:
        a=Vector(pts[1])-Vector(pts[0]);nn=a.cross(Vector(pts[-1])-Vector(pts[0]));nn=nn.normalized() if nn.length else Vector((0,0,1))
        if abs(nn.z)>.92: uv=[(p[0],p[1]) for p in pts]
        else:
            t=Vector((-nn.y,nn.x,0)).normalized();s=nn.cross(t);uv=[(Vector(p).dot(t),Vector(p).dot(s)) for p in pts]
    for l,q in zip(f.loops,uv): l[u].uv=q
quad0=quad
def quad(m,pts,uv=None): return quad0(m,[XF(p) for p in pts] if XF and not getattr(quad,'busy',0) else pts,uv)
def box(m,x0,x1,y0,y1,z0,z1):
    v=[(x,y,z) for z in (z0,z1) for y in (y0,y1) for x in (x0,x1)]
    for f in ((0,1,5,4),(1,3,7,5),(3,2,6,7),(2,0,4,6),(4,5,7,6),(2,3,1,0)): quad(m,[v[i] for i in f])
def tube(m,a,b,r,seg=10):
    a,b=Vector(a),Vector(b);d=(b-a).normalized();u=d.orthogonal().normalized();w=d.cross(u);ring=[(u*math.cos(t)+w*math.sin(t))*r for t in [i*2*math.pi/seg for i in range(seg)]]
    for i in range(seg): j=(i+1)%seg;quad(m,[a+ring[i],a+ring[j],b+ring[j],b+ring[i]])
GOLDF=next(f for f in ('HARNGTON.TTF','CASTELAR.TTF','ALGER.TTF','georgiab.ttf') if os.path.exists('C:/Windows/Fonts/'+f));print('lettering',GOLDF)
def text(s,size,m,pos,rotz=0,ext=.02,font='georgiab.ttf',align='CENTER',rx=90):
    c=bpy.data.curves.new(s,'FONT');c.body=s;c.size=size;c.extrude=ext;c.bevel_depth=min(.006,ext/3);c.font=bpy.data.fonts.load('C:/Windows/Fonts/'+font,check_existing=True);c.align_x=align;c.align_y='CENTER';ob=bpy.data.objects.new(s,c);ob.location=pos;ob.rotation_euler=(math.radians(rx),0,rotz);c.materials.append(Mt[m]);sc.collection.objects.link(ob)
    if XFM: ob.matrix_basis=XFM@ob.matrix_basis
    return ob
def wall(m,x0,x1,z0,z1,holes,y=0,reveal=.2,rm=None):   # a front with real openings
    xs=sorted({x0,x1,*[h[0] for h in holes],*[h[1] for h in holes]});zs=sorted({z0,z1,*[h[2] for h in holes],*[h[3] for h in holes]})
    for a,b in zip(xs,xs[1:]):
        for c,d in zip(zs,zs[1:]):
            cx,cz=(a+b)/2,(c+d)/2
            if not any(h[0]<cx<h[1] and h[2]<cz<h[3] for h in holes): quad(m,[(a,y,c),(b,y,c),(b,y,d),(a,y,d)])
    for a,b,c,d in [h[:4] for h in holes]:
        r=rm or m
        quad(r,[(a,y,c),(a,y,d),(a,y+reveal,d),(a,y+reveal,c)]);quad(r,[(b,y,d),(b,y,c),(b,y+reveal,c),(b,y+reveal,d)]);quad(r,[(a,y,d),(b,y,d),(b,y+reveal,d),(a,y+reveal,d)]);quad(r,[(b,y,c),(a,y,c),(a,y+reveal,c),(b,y+reveal,c)])
def window(x0,x1,z0,z1,lights,sur,sash='wframe',transom=.36,y=0,sw=.16,mull=.13,lit=False,curtains=True,bars=0):
    e=.035;box(sur,x0-sw,x1+sw,y-e,y+.04,z1,z1+sw+.03);box(sur,x0-sw,x0,y-e,y+.06,z0,z1);box(sur,x1,x1+sw,y-e,y+.06,z0,z1);box(sur,x0-sw-.06,x1+sw+.06,y-.09,y+.06,z0-.13,z0)
    w=(x1-x0-mull*(lights-1))/lights
    for i in range(lights):
        a=x0+i*(w+mull);b=a+w
        if i: box(sur,a-mull,a,y+.0,y+.16,z0,z1)
        f=.05;yy=y+.11;box(sash,a,a+f,yy,yy+.05,z0,z1);box(sash,b-f,b,yy,yy+.05,z0,z1);box(sash,a,b,yy,yy+.05,z0,z0+f*1.3);box(sash,a,b,yy,yy+.05,z1-f,z1)
        if transom: zt=z1-(z1-z0)*transom;box(sash,a,b,yy-.01,yy+.045,zt-.025,zt+.025)
        for k in range(1,bars+1): xx=a+(b-a)*k/(bars+1);box(sash,xx-.012,xx+.012,yy+.005,yy+.035,z0,z1)
        for k in range(1,bars+2) if bars else []: zz=z0+(z1-z0)*k/(bars+2);box(sash,a,b,yy+.005,yy+.035,zz-.012,zz+.012)
        t=random.uniform(-.006,.006);quad('glass',[(a,yy+.03,z0),(b,yy+.03+t,z0),(b,yy+.03,z1),(a,yy+.03-t,z1)])
        if curtains and random.random()<.75:
            for q in ((a,a+w*.24),(b-w*.24,b)):
                k=6
                for j in range(k): xa=q[0]+(q[1]-q[0])*j/k;xb=q[0]+(q[1]-q[0])*(j+1)/k;quad('curt',[(xa,y+.26+.025*(j%2),z0),(xb,y+.26+.025*((j+1)%2),z0),(xb,y+.26+.025*((j+1)%2),z1),(xa,y+.26+.025*(j%2),z1)])
    dp=.9 if XF else 1.6;o_=.0 if XF else .3;q=[(x0-o_,z0-o_),(x1+o_,z0-o_),(x1+o_,z1+o_),(x0-o_,z1+o_)];quad('inner',[(a,y+dp,c) for a,c in q])
    for (a,c),(b,d) in zip(q,q[1:]+q[:1]): quad('inner',[(a,y+.2,c),(b,y+.2,d),(b,y+dp,d),(a,y+dp,c)])
    if lit and LITTAG==1 and not XF: quad('warm',[(x0+.5,y+1.2,z1+.1),(x1-.5,y+1.2,z1+.1),(x1-.5,y+.9,z1+.15),(x0+.5,y+.9,z1+.15)])
# ---------- Hare & Hounds, measured off the flattened photographs
top=[(1.13,4.32,6.85,7.86,4),(5.28,6.42,6.85,7.86,2),(7.58,11.07,6.85,7.86,4)];mid=[(.78,4.08,4.33,5.4,4),(5.1,6.3,4.33,5.4,2),(7.58,11.07,4.33,5.4,4)];gr=[(.68,3.82,1.52,3.08,3),(7.43,10.72,1.52,3.08,3)];door=(5.02,6.08,.32,2.95)
wall('pub',0,12.08,-.6,8.38,[t[:4] for t in top+mid+gr]+[door])
for t in top: window(*t,sur='white',transom=.38)
for t in mid: window(*t,sur='white',transom=.38)
for t in gr: window(*t,sur='blue',transom=.34,lit=True,sw=.2,mull=.16)
a,b,c,d=door;box('pale',a-.24,a,-.05,.2,c,d);box('pale',b,b+.24,-.05,.2,c,d);box('pale',a-.24,b+.24,-.05,.2,d,d+.26);box('pale',a-.1,b+.1,-.05,.05,d+.26,d+.36);box('pale',a+.16,b-.16,-.05,.05,d+.36,d+.44);box('black',a,b,.2,.26,c,d);[box('grey',a+.12+i*.45,a+.48+i*.45,.18,.2,c+.25+j*1.15,c+1.15+j*1.15) for i in (0,1) for j in (0,1)];tube('gold',(b-.14,.13,c+1.05),(b-.14,.13,c+1.25),.015);box('kerb',a-.35,b+.35,-.42,.2,-.3,c-.16);box('kerb',a-.3,b+.3,-.2,.2,c-.16,c)
s="HARE and HOUNDS";text("HARE",.72,'gold',(3.35,-.09,3.9),ext=.03,font=GOLDF);text("and",.5,'gold',(5.1,-.09,3.86),ext=.03,font=GOLDF);text("HOUNDS",.72,'gold',(7.35,-.09,3.9),ext=.03,font=GOLDF)
for x0,L in ((4.05,("EXTENSIVE","RANGE OF","SPIRITS","","CASK ALES","","DOGS","WELCOME")),(6.42,("LIVE","ENTERTAIN-","MENT","","DARTS","POOL","","SPORTS"))):
    box('black',x0,x0+.62,-.05,.0,1.45,2.85);[text(w,.1,'paper',(x0+.31,-.056,2.68-i*.155),ext=.001,font='trebucbd.ttf') for i,w in enumerate(L) if w]
for x in (4.3,6.85):
    tube('iron',(x,0,3.5),(x,-.36,3.56),.014);tube('iron',(x,0,3.2),(x,-.2,3.53),.01);tube('iron',(x,-.36,3.56),(x,-.36,3.47),.01)
    y=-.36;box('warm',x-.055,x+.055,y-.055,y+.055,3.13,3.36)
    for sx in (-1,1):
        for sy in (-1,1): tube('iron',(x+sx*.055,y+sy*.055,3.1),(x+sx*.085,y+sy*.085,3.38),.009,5)
    box('iron',x-.065,x+.065,y-.065,y+.065,3.09,3.13);tp=(x,y,3.54);c4=[(x-.11,y-.11,3.38),(x+.11,y-.11,3.38),(x+.11,y+.11,3.38),(x-.11,y+.11,3.38)];[quad('iron',[c4[i],c4[(i+1)%4],tp]) for i in range(4)]
for x in (4.55,6.9):   # two flags on angled poles
    a,b=Vector((x,0,5.35)),Vector((x-.25,-1.25,6.25));tube('iron',a,b,.018);n=6
    for i in range(n):
        for j in range(4):
            q=lambda i,j:a.lerp(b,.35+.62*i/n)+Vector((.07*math.sin(i*1.7+j*.8),.05*math.sin(j*1.3+i),-j*.2-.02*i));quad('grey',[q(i,j),q(i+1,j),q(i+1,j+1),q(i,j+1)])
# hanging sign
tube('iron',(11.55,0,5.5),(11.55,-1.15,5.5),.022);tube('iron',(11.55,0,5.05),(11.55,-1.0,5.48),.014);box('black',11.52,11.58,-1.08,-.14,3.95,5.4);box('gold',11.515,11.585,-1.08,-.14,3.9,4.24)
HR=[(.22,.02),(.62,.02),(.70,.08),(.60,.12),(.66,.30),(.72,.50),(.70,.66),(.80,.70),(.90,.78),(.86,.88),(.74,.92),(.70,1.02),(.60,1.26),(.52,1.30),(.54,1.10),(.58,.94),(.44,1.18),(.36,1.20),(.42,1.02),(.52,.88),(.46,.72),(.30,.60),(.16,.42),(.10,.22),(.12,.10)]
HD=[(.0,.20),(.16,.27),(.40,.26),(.60,.33),(.72,.40),(.86,.34),(.84,.29),(.72,.27),(.68,.18),(.86,.06),(.80,.03),(.60,.14),(.36,.16),(.20,.02),(.12,.03),(.20,.17),(.12,.20),(.0,.14)]
MN=[(.0+.2*math.cos(t),.2*math.sin(t)) for t in [math.radians(a) for a in range(70,291,20)]]+[(.07+.15*math.cos(t),.15*math.sin(t)) for t in [math.radians(a) for a in range(280,79,-20)]]
for sgn,xx in ((-1,11.512),(1,11.588)):
    for pp,oy,oz,k in ((HR,-.93,4.55,.60),(HD,-1.03,4.38,.50),(HD,-.62,4.26,.50),(MN,-.90,5.17,.62)): bb,u=bm('paper');bb.faces.new([bb.verts.new((xx,oy+p[0]*k,oz+p[1]*k)) for p in pp])
    text("HARE",.12,'black',(xx,-.61,4.14),rotz=math.radians(90*sgn),ext=.002);text("and HOUNDS",.1,'black',(xx,-.61,4.0),rotz=math.radians(90*sgn),ext=.002)
# eaves, gutter, downpipes, roof, chimney
def gutter(x0,x1,z,y=-.12):
    for i in range(8):
        t0,t1=math.pi+i*math.pi/8,math.pi+(i+1)*math.pi/8;f=lambda t:(y+.075*math.cos(t),z+.075*math.sin(t));p,q=f(t0),f(t1);quad('black',[(x0,*p),(x1,*p),(x1,*q),(x0,*q)])
    box('black',x0,x1,-.05,.0,z-.06,z+.06)
gutter(-.05,12.1,8.36);tube('black',(11.86,-.09,8.3),(11.86,-.09,.1),.045);tube('black',(.12,-.09,8.3),(.12,-.09,.1),.045)
quad('slate',[(-.12,-.2,8.38),(12.15,-.2,8.38),(12.15,5.28,11.4),(-.12,5.28,11.4)]);quad('slate',[(12.15,10.7,8.38),(-.12,10.7,8.38),(-.12,5.28,11.4),(12.15,5.28,11.4)]);tube('kerb',(-.12,5.28,11.42),(12.15,5.28,11.42),.09)
for x in (0,12.08): quad('pub',[(x,0,-.6),(x,10.4,-.6),(x,10.4,8.38),(x,0,8.38)]);quad('pub',[(x,0,8.38),(x,10.4,8.38),(x,5.28,11.3)])
box('pub',10.95,12.05,4.5,6.4,10.5,12.75);box('kerb',10.87,12.13,4.42,6.48,12.75,12.88);[tube('pot',(11.5,4.85+i*.6,12.85),(11.5,4.85+i*.6,13.25),.12) for i in range(3)]
# ---------- the Co-op
cw=[(13.7,14.5,4.6,5.9),(16.65,17.45,4.6,5.9)];sf=(12.5,17.75,.3,3.12)
wall('dark',12.08,18.95,-.7,6.32,cw+[sf])
for t in cw: window(*t,1,sur='lintel',sash='black',transom=0,bars=2,sw=.2,curtains=False)
box('green',12.0,17.8,-.28,.0,3.12,4.02);text("The",.5,'black',(12.52,-.29,3.55),font='trebuc.ttf',ext=.015);text("co-operative",.67,'black',(14.62,-.3,3.57),font='trebucbd.ttf',ext=.03);text("food",.67,'paper',(17.08,-.29,3.57),font='trebuc.ttf',ext=.015)
wall('dark',13.85,17.75,.3,.95,[],y=.02);box('wframe',13.8,17.8,-.05,.16,.9,.98)
for a,b in ((12.42,12.54),(13.76,13.9),(15.72,15.82),(17.66,17.8)): box('wframe',a,b,-.02,.16,.3 if a<13.8 else .95,3.12)
box('wframe',13.8,17.8,-.03,.14,2.82,3.12);box('black',12.5,13.8,-.2,.1,2.62,3.12);box('wframe',12.5,13.8,.0,.14,2.5,2.62)
quad('glass',[(13.9,.08,.98),(17.66,.08,.98),(17.66,.08,2.82),(13.9,.08,2.82)])
for a,b,c,d in ((12.54,12.66,.3,2.5),(13.64,13.76,.3,2.5),(12.66,13.64,2.38,2.5),(12.66,13.64,.3,.62)): box('green',a,b,.06,.12,c,d)
quad('glass',[(12.66,.1,.62),(13.64,.1,.62),(13.64,.1,2.38),(12.66,.1,2.38)]);box('iron',13.52,13.56,-.0,.04,1.1,1.75)
x=13.95
while x<17.6:
    if abs(x-15.77)>.09: quad('paper',[(x,.075,2.02),(x+.05,.075,2.02),(x+.05,.075,2.07),(x,.075,2.07)])
    x+=.11
TAG=2;PO=[(14.35,14.95,1.35,2.2,'teal'),(14.42,14.88,1.75,2.12,'paper'),(16.75,17.1,1.95,2.3,'bluesign'),(17.15,17.5,1.95,2.3,'teal'),(16.75,17.1,1.5,1.85,'teal'),(17.15,17.5,1.5,1.85,'bluesign'),(15.95,16.5,1.05,1.7,'xred'),(16.02,16.43,1.35,1.6,'paper'),(12.8,13.2,1.5,2.05,'xred'),(12.86,13.14,1.65,1.9,'paper')]
for i,(a,b,c,d,m) in enumerate(PO): y=.13-.002*i;quad(m,[(a,y,c),(b,y,c),(b,y,d),(a,y,d)])
quad('render',[(12.2,4,-.3),(18.8,4,-.3),(18.8,4,3.1),(12.2,4,3.1)]);quad('flag',[(12.2,.2,.28),(18.8,.2,.28),(18.8,4,.28),(12.2,4,.28)]);quad('render',[(12.2,.25,3.1),(18.8,.25,3.1),(18.8,4,3.1),(12.2,4,3.1)])
for i in range(3): box('shop',12.9+i*2,14.3+i*2,1.2,1.35,3.0,3.05)
cols=['xred','xred','paper','paper','teal','wood','green','gold','grey','bluesign']
def goods(x0,x1,y,z,hm):   # tins, boxes and bottles in runs of the same product, with a paler label
    x=x0
    while x<x1-.1:
        c=random.choice(cols);l=random.choice(['paper','gold','wood','grey']);w=random.uniform(.055,.12);h=random.uniform(.12,hm);kind=random.random()
        for k in range(random.randint(2,5)):
            if x+w>x1: break
            xm=x+w/2
            if kind<.45: tube(c,(xm,y+w/2,z),(xm,y+w/2,z+h*.8),w*.46,8);quad(c,[(xm-w*.3,y+w*.2,z+h*.8),(xm+w*.3,y+w*.2,z+h*.8),(xm+w*.3,y+w*.8,z+h*.8),(xm-w*.3,y+w*.8,z+h*.8)]);box(l,xm-w*.38,xm+w*.38,y-.004,y+.01,z+h*.25,z+h*.55)
            else: box(c,x+.003,x+w-.003,y,y+.1,z,z+h);box(l,x+w*.18,x+w*.82,y-.003,y,z+h*.45,z+h*.8)
            x+=w
        x+=random.uniform(0,.03)
for rr in (1.3,2.7):
    for h in range(5): box('white',12.6,18.6,rr+.35,rr+.75,.35+h*.42,.38+h*.42);box('paper',12.6,18.6,rr+.335,rr+.35,.335+h*.42,.385+h*.42);goods(12.65,18.5,rr+.4,.385+h*.42,.33)
for px,pw in ((14.1,1.5),(15.95,1.55)):   # the red Christmas stacks low in the window
    for j in range(3):
        x=px+j*.12
        while x<px+pw-j*.12: box('xred',x,x+.2,.35+j*.06,.6,.6+j*.27,.86+j*.27);box('paper',x+.03,x+.17,.345+j*.06,.35+j*.06,.68+j*.27,.78+j*.27);x+=.215
TAG=0
gutter(12.1,18.98,6.3);quad('slate',[(12.08,-.2,6.32),(19.05,-.2,6.32),(19.05,4.2,8.6),(12.08,4.2,8.6)]);quad('slate',[(19.05,9,6.32),(12.08,9,6.32),(12.08,4.2,8.6),(19.05,4.2,8.6)])
def sidewall(m,y0,y1,z0,z1,holes):
    ys=sorted({y0,y1,*[h[0] for h in holes],*[h[1] for h in holes]});zs=sorted({z0,z1,*[h[2] for h in holes],*[h[3] for h in holes]})
    for a,b in zip(ys,ys[1:]):
        for c,d in zip(zs,zs[1:]):
            if not any(h[0]<(a+b)/2<h[1] and h[2]<(c+d)/2<h[3] for h in holes): quad(m,[(18.95,a,c),(18.95,b,c),(18.95,b,d),(18.95,a,d)])
sw_=(4.3,5.7,4.05,5.95);sidewall('dark',0,25,-.8,6.3,[sw_]);a,b,c,d=sw_
quad('inner',[(18.55,a,c),(18.55,b,c),(18.55,b,d),(18.55,a,d)]);quad('glass',[(18.8,a,c),(18.8,b,c),(18.8,b,d),(18.8,a,d)])
for y0,y1,z0,z1 in ((a-.2,a,c,d),(b,b+.2,c,d),(a-.2,b+.2,d,d+.22),(a-.26,b+.26,c-.16,c)): box('lintel',18.7,18.99,y0,y1,z0,z1)
for i in range(5): y=a+(b-a)*i/4;box('white',18.8,18.86,y-.02,y+.02,c,d)
for i in range(6): z=c+(d-c)*i/5;box('white',18.8,18.86,a,b,z-.02,z+.02)
box('white',18.9,19.0,4.6,6.4,.95,2.75);box('paper',18.95,18.99,1.0,3.9,1.15,2.45);box('teal',18.99,18.995,1.1,1.7,1.25,2.35);box('gold',18.99,18.995,2.7,3.3,1.5,2.1);box('xred',18.99,18.995,3.35,3.75,1.3,1.6)
for i in range(22): z=-.3+i*.3;w1,w2=(.5,.28) if i%2 else (.28,.5);quad('quoin',[(18.95-w1,-.012,z+.008),(18.962,-.012,z+.008),(18.962,-.012,z+.292),(18.95-w1,-.012,z+.292)]);quad('quoin',[(18.962,-.012,z+.008),(18.962,w2,z+.008),(18.962,w2,z+.292),(18.962,-.012,z+.292)])
quad('dark',[(18.95,0,6.3),(18.95,9,6.3),(18.95,4.2,8.55)])
tube('iron',(18.35,0,3.75),(18.35,-.85,3.75),.016);tube('iron',(18.35,0,3.0),(18.35,-.85,3.0),.016)
for sg,xx in ((-1,18.33),(1,18.37)):
    for ch,dy,dz in (('C',-.2,.2),('O',.2,.2),('O',-.2,-.17),('P',.2,-.17)): text(ch,.5,'paper',(xx,-.45+dy*(1 if sg>0 else -1),3.36+dz),rotz=math.radians(90*sg),font='ARLRDBD.TTF' if os.path.exists('C:/Windows/Fonts/ARLRDBD.TTF') else 'ariblk.ttf',ext=.012)
    for dy,dz in ((-.2,.2),(.2,.2),(-.2,-.17),(.2,-.17)): bb,u=bm('grey');bb.faces.new([bb.verts.new((18.35+sg*.004,-.45+dy+.215*math.cos(i*math.pi/10),3.36+dz+.2*math.sin(i*math.pi/10))) for i in range(20)])
    ds=[(18.35+sg*.03,-.42+.3*math.cos(i*math.pi/12),2.5+.3*math.sin(i*math.pi/12)) for i in range(24)];di=[(18.35+sg*.036,-.42+.23*math.cos(i*math.pi/12),2.5+.23*math.sin(i*math.pi/12)) for i in range(24)]
    for m,p in (('bluesign',ds),('paper',di)): bb,u=bm(m);bb.faces.new([bb.verts.new(q) for q in p])
tube('iron',(18.35,0,2.5),(18.35,-.14,2.5),.014)
# ---------- ground
xs=[-120+i*1.5 for i in range(150)]
def strip(m,o0,o1,dz,a=-336,b=256,step=1.5,gap=None):
    x=a
    while x<b:
        y=nx_=x+step
        if gap and x<gap[0]<y: y=gap[0]
        elif gap and x<gap[1]<y: x=gap[1]
        if not(gap and gap[0]<(x+y)/2<gap[1]): c,d=yc(x),yc(y);quad(m,[(x,-o0-c,gz(x)+dz),(x,-o1-c,gz(x)+dz),(y,-o1-d,gz(y)+dz),(y,-o0-d,gz(y)+dz)][::-1],[(x,o0),(x,o1),(y,o1),(y,o0)][::-1])
        x=nx_
def kerb(x,y0,y1,w_=.905):
    a,b=gz(x)+.135,gz(x+w_)+.135;c,d=yc(x),yc(x+w_);quad('kerb',[(x,y0-c,a),(x+w_,y0-d,b),(x+w_,y1-d,b),(x,y1-c,a)])
    for y in (y0,y1): quad('kerb',[(x,y-c,a-.24),(x+w_,y-d,b-.24),(x+w_,y-d,b),(x,y-c,a)])
# Court Street, beside the Co-op: where its walls and kerbs run, going up from the High Street (y). The walls are the map's and the survey's; the kerbs are set
# from them by photographs of 2023 and 2026: a pavement each side, and room for a parked car, two lanes, and another parked car
CY1=62
def along(pts):
    def f(y):
        for (a,p),(b,q) in zip(pts,pts[1:]):
            if y<=b: return p+(q-p)*max(0,(y-a)/(b-a))
        return pts[-1][1]
    f.pts=pts;return f
FW=along([(-5,18.95),(9,19.0),(25,19.45),(25.02,21.3),(62,21.3)]);KW=along([(-5,20.95),(0,21.0),(25,22.45),(46,22.7),(54,22.8),(62,23.75)])
FE=along([(-5,30.4),(0,30.6),(8,31.05),(26,31.45),(62,31.6)]);KE=along([(-5,29.0),(0,29.1),(8,29.6),(46,30.05),(54,30.05),(62,29.15)]);GAP=(KW(-4.6),KE(-4.6))
strip('tar',4.7,11.98,-.02);strip('flag',-.2,4.55,.12,gap=GAP)
x=-334
while x<254:
    if x+.905<=GAP[0] or x>=GAP[1]: kerb(x,-4.74,-4.56)
    elif x<GAP[0]: kerb(x,-4.74,-4.56,GAP[0]-x)
    elif x+.905>GAP[1]: kerb(GAP[1],-4.74,-4.56,x+.91-GAP[1])
    x+=.91
strip('flag',12.1,13.6,.12)
x=-334
while x<254: kerb(x,-12.1,-11.94);x+=.91
for o in (4.98,5.2): strip('yellow',o,o+.075,-.012,-334,254,gap=GAP)
for o in (11.55,11.75): strip('yellow',o,o+.075,-.012,-334,254)
x=-333
while x<253: strip('line',8.32,8.42,-.012,x,x+2,1);x+=5
# the side road beside the Co-op, with its yellow lines
def sz(x,y): t=min(1,max(0,(y-1)/10));t=t*t*(3-2*t);return (gz(x)-.02)*(1-t)+(ground(x,y)+.06)*t
def side(m,f0,f1,dz,y0=-3.2,y1=CY1,st=1.0,n=1):   # a band between two lines that run up the street, n pieces wide so it follows the ground
    y=y0
    while y<y1-1e-6:
        b=min(y1,y+st)
        for k in range(n): p=[(f0(v)+(f1(v)-f0(v))*(k+u)/n,v) for u,v in ((0,y),(1,y),(1,b),(0,b))];quad(m,[(*q,sz(*q)+dz) for q in p],p)
        y=b
off=lambda f,d:lambda y:f(y)+d
side('tar',off(KW,-.1),off(KE,.1),0,-4.9,n=5);side('flag',off(FW,-.3),off(KW,-.15),.13,-4.5,n=2);side('flag',off(KE,.15),off(FE,.3),.13,-4.5,n=2)
for f,d in ((KW,-.15),(KE,.15)):
    side('kerb',f if d>0 else off(f,d),off(f,d) if d>0 else f,.145,-4.6);y=-4.6
    while y<CY1-1e-6: b=min(CY1,y+1);quad('kerb',[(f(y),y,sz(f(y),y)-.1),(f(b),b,sz(f(b),b)-.1),(f(b),b,sz(f(b),b)+.145),(f(y),y,sz(f(y),y)+.145)]);y=b
    [side('yellow',off(f,q),off(f,q+.075),.012,-4.4,3.6) for q in ((.22,.42) if d<0 else (-.295,-.495))]   # only round the corner
# the loading bay beside the shop, and the broken line up the middle
y=4.4
while y<21: side('line',off(KW,2.15),off(KW,2.25),.014,y,y+.6);y+=1.0
for y in (4.4,20.9): side('line',KW,off(KW,2.2),.014,y,y+.1)
mid=lambda y:(KW(y)+KE(y))/2+.35
for y in (0,5,10,15): side('line',off(mid,-.05),off(mid,.05),.014,y,y+2)
quad('iron',[(14.2,-7.4,gz(14.2)-.014),(14.9,-7.4,gz(14.9)-.014),(14.9,-6.9,gz(14.9)-.014),(14.2,-6.9,gz(14.2)-.014)])
# planters / screens, tables, lamp, ramp rail
x=.1
while x<11.0:
    if not 4.7<x<6.3: box('grey',x+.05,x+1.5,-2.42,-2.36,gz(x)+.2,gz(x)+1.12);[box('iron',x+.05,x+1.5,-2.43,-2.35,gz(x)+z,gz(x)+z+.03) for z in (.18,1.12)];box('iron',x-.02,x+.05,-2.44,-2.34,gz(x)+.1,gz(x)+1.2)
    x+=1.56
for tx in (1.6,8.3,10.1):
    z=gz(tx)+.12
    for i in range(5): box('wood',tx-.75,tx+.75,-1.62+i*.15,-1.49+i*.15,z+.72,z+.76)
    for yy in (-1.98,-.78): [box('wood',tx-.75,tx+.75,yy+i*.14,yy+.12+i*.14,z+.42,z+.46) for i in (0,1)]
    for xx in (tx-.55,tx+.55): tube('wood',(xx,-1.95,z),(xx,-1.1,z+.74),.035,4);tube('wood',(xx,-.6,z),(xx,-1.45,z+.74),.035,4);box('wood',xx-.02,xx+.02,-1.95,-.55,z+.36,z+.42)
z=gz(9.5);tube('black',(9.4,-4.25,z),(9.4,-4.25,z+1.3),.085,14);tube('black',(9.4,-4.25,z+1.3),(9.4,-4.25,z+7.6),.055,14);tube('black',(9.4,-4.25,z+7.55),(9.4,-4.8,z+7.7),.035);box('black',9.26,9.54,-5.45,-4.75,z+7.66,z+7.74)
for x in (12.6,14.2,15.8,17.4): tube('iron',(x,-1.9,gz(x)),(x,-1.9,gz(x)+1.15),.022)
for h in (.65,1.13): tube('iron',(12.6,-1.9,gz(12.6)+h),(17.4,-1.9,gz(17.4)+h),.022)
Mt['brick']=mat('brick',tex='brick',scale=2.4,rough=.85,bump=.01,tint=(1.55,1.35,1.3));Mt['ashlar']=mat('ashlar',tex='ashlar',scale=6,rough=.85,bump=.01);Mt['flaky']=mat('flaky',(.70,.69,.65),.8,noise=.2)
exec(compile(open(D+'/fronts.py',encoding='utf8').read(),'fronts','exec'),globals())
exec(compile(open(D+'/area.py',encoding='utf8').read(),'area','exec'),globals())
DC=['bgreen','navy','maroon','blackp','wframe','teald','sage','dgrey','wframe','blackp','brown'];RT_=np.array(ROUTE)
nearest=lambda q:min(abs(q[1]+yc(q[0])+6.7)-7,float(np.min(np.hypot(RT_[:,0]-q[0],RT_[:,1]-q[1]))))
BMASK=np.zeros(XX.shape,bool)
for b in W['b']: 
    pl=[loc(*q) for q in b['p']]
    if any(AX0-20<q[0]<AX1+20 and AY0-20<q[1]<AY1+20 for q in pl): BMASK|=inpoly(XX,YY,pl)
covered=lambda q:bool(AX0<q[0]<AX1 and AY0<q[1]<AY1 and BMASK[int(round((q[1]-AY0)/AS)),int(round((q[0]-AX0)/AS))])
MATB={}
for (i_,x_),v_ in FR.items(): MATB.setdefault(i_,v_[0])
# ---------- the buildings around, true positions and roof shapes, simple windows
for b_ in W['b']:   # no roof steeper than about 42 degrees: the odd bad survey reading made spikes
    for r_ in ([b_] if 'ridge' in b_ else [v for v in b_.values() if isinstance(v,dict) and 'ridge' in v]+[w for v in b_.values() if isinstance(v,list) for w in v if isinstance(w,dict) and 'ridge' in w]):
        if not r_.get('flat'): r_['ridge']=min(r_['ridge'],r_['eave']+.9*max(r_['half'],1.5))
def H(r,x,y): return r['eave'] if r.get('flat') else r['ridge']-min(1,abs(-math.sin(r['a'])*x+math.cos(r['a'])*y-r['m'])/max(r['half'],.1))*(r['ridge']-r['eave'])
def gwas(x,y):   # the ground before the three lanes were eased, so no plain window moves
    global HT
    h,HT=HT,HTW
    try: return ground(x,y)
    finally: HT=h
for bi,b in enumerate(W['b']):
    if b['id'] in (316893048,767366943) or b['id'] in GONE: continue
    c=loc(b['p'][0][0],b['p'][0][1])
    if not(-335<c[0]<330 and -175-yc(c[0])<c[1]<175-yc(c[0])): continue
    m=random.choice(['dark','dark','buff','render' if random.random()<.14 else 'buff'])
    m=MATB.get(b['id'],m)
    for r in b['r']:
        Pp=r['p'];n=len(Pp);sd=[(0 if r.get('flat') else -math.sin(r['a'])*x+math.cos(r['a'])*y-r['m']) for x,y in Pp]
        ring=[]
        for i in range(n):
            ring.append((*Pp[i],sd[i]));j=(i+1)%n
            if sd[i]*sd[j]<0: t=sd[i]/(sd[i]-sd[j]);ring.append((Pp[i][0]+(Pp[j][0]-Pp[i][0])*t,Pp[i][1]+(Pp[j][1]-Pp[i][1])*t,0))
        for sg in ((1,) if r.get('flat') else (1,-1)):
            pts=[(*loc(x,y),H(r,x,y)-Z0) for x,y,s in ring if s*sg>=-1e-6]
            if len(pts)>2: 
                k=[(p[0],p[1]) for p in pts];quad('slate',pts)
        RL=[loc(a[0],a[1]) for a in ring];ccw=sum(p[0]*q[1]-q[0]*p[1] for p,q in zip(RL,RL[1:]+RL[:1]))>0
        for i in range(len(ring)):
            A,Bq=ring[i],ring[(i+1)%len(ring)];p,q=loc(A[0],A[1]),loc(Bq[0],Bq[1]);z0=b['lo']-Z0-1;za,zb=H(r,A[0],A[1])-Z0,H(r,Bq[0],Bq[1])-Z0;L=math.hypot(q[0]-p[0],q[1]-p[1])
            if L<.05: continue
            gr_=grab(b,r,p,q,za,zb)
            if gr_ is True: continue
            if gr_:
                if min(za,zb)>gr_: z0=gr_
                else: continue
            quad(m,[(*p,z0),(*q,z0),(*q,zb),(*p,za)] if ccw else [(*q,z0),(*p,z0),(*p,za),(*q,zb)])
            nx,ny=(q[1]-p[1])/L,-(q[0]-p[0])/L
            sg_=1 if ccw else -1;mo_=((p[0]+q[0])/2+nx*sg_*.9,(p[1]+q[1])/2+ny*sg_*.9)
            if L>2.5 and not gr_ and (AX0+5<mo_[0]<AX1-5 and AY0+5<mo_[1]<AY1-4 and nearest(mo_)<30 or abs(mo_[1]+yc(mo_[0])+6.7)<34) and not covered(mo_):
                e=min(za,zb);cnt=max(1,int(L/2.5));g0=gwas(*mo_);dr=random.randrange(cnt) if L>4 else -1
                for fl in range(3):
                    zc=g0+.95+fl*2.7
                    if zc+1.5>e: break
                    for w in range(cnt):
                        u=(w+.5)/cnt
                        def at(du,o,z): uu=u+du/L;return (p[0]+(q[0]-p[0])*uu+nx*o*sg_,p[1]+(q[1]-p[1])*uu+ny*o*sg_,z)
                        if gwas(*at(0,.6,0)[:2])>zc-.25: continue
                        sur='lintel' if m!='render' else 'white'
                        if fl==0 and (w==dr or (dr>=0 and w%4==dr%4 and w!=dr)):
                            zd=ground(*at(0,.6,0)[:2])+.05;c_=DC[(bi+w)%len(DC)];quad(sur,[at(-.68,.03,zd),at(.68,.03,zd),at(.68,.03,zd+2.35),at(-.68,.03,zd+2.35)]);quad(c_,[at(-.46,.045,zd),at(.46,.045,zd),at(.46,.045,zd+2.1),at(-.46,.045,zd+2.1)]);quad('kerb',[at(-.7,.4,zd),at(.7,.4,zd),at(.7,.0,zd),at(-.7,.0,zd)]);quad('kerb',[at(-.7,.4,zd-.3),at(.7,.4,zd-.3),at(.7,.4,zd),at(-.7,.4,zd)])
                            for a0,a1 in ((-.36,-.05),(.05,.36)): quad('bmetal',[at(a0,.055,zd+.3),at(a1,.055,zd+.3),at(a1,.055,zd+.9),at(a0,.055,zd+.9)]);quad('glass',[at(a0,.055,zd+1.2),at(a1,.055,zd+1.2),at(a1,.055,zd+1.9),at(a0,.055,zd+1.9)])
                            continue
                        TAG=random.randint(20,255)
                        quad(sur,[at(-.62,.03,zc-.12),at(.62,.03,zc-.12),at(.62,.03,zc+1.5),at(-.62,.03,zc+1.5)]);quad('wframe',[at(-.48,.04,zc),at(.48,.04,zc),at(.48,.04,zc+1.35),at(-.48,.04,zc+1.35)]);quad(sur,[at(-.7,.12,zc-.13),at(.7,.12,zc-.13),at(.7,.0,zc-.05),at(-.7,.0,zc-.05)])
                        for a0,a1 in ((-.43,.43),):
                            for h0,h1 in ((.05,.66),(.71,1.3)): quad('inner',[at(a0,.045,zc+h0),at(a1,.045,zc+h0),at(a1,.045,zc+h1),at(a0,.045,zc+h1)]);quad('glass',[at(a0,.05,zc+h0),at(a1,.05,zc+h0),at(a1,.05,zc+h1),at(a0,.05,zc+h1)])
                        TAG=0
TAG=0;build();area_walls();methodist();spire();greenes();terraces();things()
hp,hz,hw=W['hills']['p'],W['hills']['z'],W['hills']['w'];HV=[(*loc(hp[i*2],hp[i*2+1]),hz[i]-Z0) for i in range(len(hz))]
def sheet(m,V,w,skip):
    b,u=bm(m);vs=[b.verts.new(v) for v in V]
    for i in range(len(V)-w):
        if i%w==w-1 or skip(V[i],V[i+w+1]): continue
        fc=b.faces.new((vs[i],vs[i+1],vs[i+w+1],vs[i+w]));fc.smooth=True
HG=W['g']['half'];hr=len(hz)//hw;hx0,hy0=hp[0],hp[1];hdx=hp[2]-hp[0];hdy=hp[hw*2+1]-hp[1];print('hill grid',hw,hr,hx0,hy0,hdx,hdy)
def hillz(X,Y):
    u=max(0,min(hw-1.001,(X-hx0)/hdx));v=max(0,min(hr-1.001,(Y-hy0)/hdy));i,j=int(u),int(v);z=lambda a,b:hz[b*hw+a];return (z(i,j)*(1-u+i)+z(i+1,j)*(u-i))*(1-v+j)+(z(i,j+1)*(1-u+i)+z(i+1,j+1)*(u-i))*(v-j)-Z0
def land(X,Y):
    d=max(abs(X),abs(Y))-HG+8;q=loc(X,Y);g_=ground(*q)
    if d<=0: return (*q,g_-14)
    t=min(1,d/150);t=t*t*(3-2*t);return (*q,(g_-.4)*(1-t)+hillz(X,Y)*t)
def axis(a,b):   # fine steps by the village, wide ones far away
    v=[-HG+8]
    while v[-1]<HG-8: v.append(min(HG-8,v[-1]+20))
    e=HG-8;st=14
    while e<b: e+=st;st*=1.18;v.append(min(e,b))
    e=-HG+8;st=14
    while e>a: e-=st;st*=1.18;v.insert(0,max(e,a))
    return v
AX,AY=axis(hx0,hx0+hdx*(hw-1)),axis(min(hy0,hy0+hdy*(hr-1)),max(hy0,hy0+hdy*(hr-1)))
sheet('hill',[land(X,Y) for Y in AY for X in AX],len(AX),lambda p,q:False)
G=W['g'];Mt['yard']=mat('yard',tex='tar',scale=3,rough=.85,tint=(1.5,1.45,1.35));Mt['lane']=mat('lane',tex='tar',scale=3,rough=.8);GV=[]
for j in range(G['n']):
    for i in range(G['n']): q=loc(-G['half']+i*G['step'],-G['half']+j*G['step']);GV.append((q[0],q[1],G['z'][j*G['n']+i]/10-Z0-(1.6 if -14.6<q[1]+yc(q[0])<1.8 else 1.5 if AX0<q[0]<AX1 and AY0<q[1]<AY1 else .25)))
GC_=G['step']*.75;print('grass step',G['step'])
sheet('grass',GV,G['n'],lambda p,q:all(AX0+GC_<r[0]<AX1-GC_ and AY0+GC_<r[1]<AY1-GC_ for r in(p,q)))
# winter trees
TR=[]
for k0 in range(4):
    bb=bmesh.new();bb.loops.layers.uv.new('UVMap');keep=B.get('bark');B['bark']=(bb,bb.loops.layers.uv[0])
    def br(a,d,l,r,k):
        e=a+d*l;tube('bark',a,e,r,9 if k>3 else 4 if k>1 else 3)
        if k:
            for i in range(3):
                v=Vector((random.gauss(0,1),random.gauss(0,1),random.gauss(.3,.6))).normalized();br(e if i else a+d*l*.75,(d*1.0+v*.75).normalized(),l*random.uniform(.62,.82),r*.6,k-1)
    br(Vector((0,0,0)),Vector((0,0,1)),.27,.016,6);me=bpy.data.meshes.new('tree');bb.to_mesh(me);me.materials.append(Mt['bark']);TR.append(me)
    if keep: B['bark']=keep
    else: del B['bark']
nt_=0
def tree_ok(q):
    if -15<q[1]+yc(q[0])<2: return False
    if not(AX0+1<q[0]<AX1-1 and AY0+1<q[1]<AY1-1): return True
    k=KL[int((q[1]-AY0)/MS),int((q[0]-AX0)/MS)];return k in(YARD,GRASS) and not covered(q)
W['trees']=[t for t in W['trees'] if all(math.hypot(loc(t[0],t[1])[0]-q[0],loc(t[0],t[1])[1]-q[1])>3 for k,q in PTS if k.get('natural')=='tree')]+[[*unloc(*q),ground(*q)+Z0,7.5,1] for k,q in PTS if k.get('natural')=='tree']
for t in W['trees']:
    q=loc(t[0],t[1])
    if -320<q[0]<300 and -150<q[1]<100 and (len(t)>4 or t[3]>4.5 and tree_ok(q) and random.random()<(.75 if AX0<q[0]<AX1 and AY0<q[1]<AY1 else .35)):
        ob=bpy.data.objects.new('t',random.choice(TR));h=min(17,t[3]);ob.scale=(h,h,h);ob.rotation_euler=(0,0,random.random()*6.3);ob.location=(q[0],q[1],t[2]-Z0-.2);sc.collection.objects.link(ob);nt_+=1
print('trees',nt_)
for name,(b,u) in B.items():
    me=bpy.data.meshes.new(name);b.to_mesh(me);ob=bpy.data.objects.new(name,me);me.materials.append(Mt[name]);sc.collection.objects.link(ob)
# ---------- light
w=bpy.data.worlds.new('w');sc.world=w;w.use_nodes=True;nt=w.node_tree;sky=nt.nodes.new('ShaderNodeTexSky');sky.sky_type='MULTIPLE_SCATTERING';sky.sun_elevation=math.radians(33);sky.sun_rotation=math.radians(180-50);sky.sun_disc=False
for k,v in (('air_density',1.1),('aerosol_density',1.6),('dust_density',1.6)):
    if hasattr(sky,k): setattr(sky,k,v)
tc=nt.nodes.new('ShaderNodeTexCoord');sp=nt.nodes.new('ShaderNodeSeparateXYZ');nt.links.new(tc.outputs['Generated'],sp.inputs[0])
def M(op,a,b):
    n=nt.nodes.new('ShaderNodeMath');n.operation=op
    for i,v in enumerate((a,b)):
        if hasattr(v,'node'): nt.links.new(v,n.inputs[i])
        else: n.inputs[i].default_value=v
    return n.outputs[0]
zz=M('ADD',M('MAXIMUM',sp.outputs[2],0),.12);cb=nt.nodes.new('ShaderNodeCombineXYZ');nt.links.new(M('DIVIDE',sp.outputs[0],zz),cb.inputs[0]);nt.links.new(M('DIVIDE',sp.outputs[1],zz),cb.inputs[1]);cb.inputs[2].default_value=3.7
no=nt.nodes.new('ShaderNodeTexNoise');no.inputs['Scale'].default_value=.55;no.inputs['Detail'].default_value=9;no.inputs['Roughness'].default_value=.56;nt.links.new(cb.outputs[0],no.inputs[0]);cr=nt.nodes.new('ShaderNodeMapRange');cr.inputs[1].default_value=.47;cr.inputs[2].default_value=.70;cr.inputs[4].default_value=.92;nt.links.new(no.outputs[0],cr.inputs[0])
cm=nt.nodes.new('ShaderNodeMix');cm.data_type='RGBA';nt.links.new(cr.outputs[0],cm.inputs[0]);nt.links.new(sky.outputs[0],cm.inputs[6]);cm.inputs[7].default_value=(13,12.4,11.8,1);nt.links.new(cm.outputs[2],nt.nodes['Background'].inputs[0]);nt.nodes['Background'].inputs[1].default_value=.05
sl=bpy.data.lights.new('sun','SUN');sl.energy=6.5;sl.angle=math.radians(1.2);sl.color=(1,.83,.62);so=bpy.data.objects.new('sun',sl);el=math.radians(33);az=math.radians(50);dr=Vector((math.sin(az)*math.cos(el),-math.cos(az)*math.cos(el),math.sin(el)));so.rotation_euler=dr.to_track_quat('Z','Y').to_euler();sc.collection.objects.link(so)
views={'street':((25.5,-9.3,1.75),(7.0,-.6,3.5),30),'front':((10.5,-11.6,1.75),(6.6,0,3.9),24),'close':((9.2,-3.4,1.7),(4.9,0,2.6),26)}
sc.render.engine='CYCLES';cy=sc.cycles;cy.samples=int(arg[2]);cy.use_denoising=True;cy.max_bounces=6;cy.transparent_max_bounces=8;cy.use_adaptive_sampling=True;cy.time_limit=float(arg[3])
sc.render.resolution_x=int(arg[1]);sc.render.resolution_y=int(int(arg[1])*9/16);sc.view_settings.view_transform='AgX';sc.view_settings.exposure=.75
try: sc.view_settings.look='AgX - Medium High Contrast'
except Exception as e: print(e)
cam=bpy.data.cameras.new('c');co=bpy.data.objects.new('c',cam);sc.collection.objects.link(co);sc.camera=co;sc.render.use_persistent_data=True
for v in arg[0].split(','):
    c,t,f=views[v];cam.lens=f;co.location=(c[0],c[1],c[2]+gz(c[0]));co.rotation_euler=(Vector(t)-co.location).to_track_quat('-Z','Y').to_euler()
    sc.render.filepath=f'{D}/out/{v}.png';t0=time.time();bpy.ops.render.render(write_still=True);print('RENDERED',v,round(time.time()-t0),'s',flush=True)
