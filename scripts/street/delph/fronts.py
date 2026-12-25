# The middle of Delph. Every front drawn from 2026 street photographs (Mapillary, CC BY-SA, by mappo2), looked at and not copied in.
# x runs in metres from the left as you face the front, z up from the pavement. West side fronts start at their south end, east side fronts at their north end.
START=-60;TREE=(4.7,-2.9);CROSS=[];PUBS={552758649,406207475,552758660};MIX=['dark','dark','buff']
mk('cream',(.62,.55,.42));mk('pinkr',(.42,.13,.13));mk('coopg',(.055,.06,.065));mk('coopb',(.0,.36,.55));mk('redr',(.17,.095,.07),.95);mk('creamw',(.62,.52,.34),.9);mk('greyb',(.20,.22,.24));mk('steel',(.33,.35,.38));mk('teak',(.13,.06,.026));mk('blued',(.02,.09,.22));mk('pharm',(.03,.13,.08));mk('pinkd',(.60,.42,.42));mk('stonew',(.42,.35,.25));mk('ivy',(.05,.10,.025));mk('dtimb',(.075,.045,.028));mk('renderd',(.15,.148,.145),.9);mk('cope',(.15,.128,.10),.95)
BY_={b['id']:b for b in W['b']}
def axis_(b,m):   # the direction of the wall whose middle is nearest m
    ps=[loc(*q) for q in b['p']];k=min(range(len(ps)),key=lambda k:math.hypot((ps[k][0]+ps[(k+1)%len(ps)][0])/2-m[0],(ps[k][1]+ps[(k+1)%len(ps)][1])/2-m[1]));A,B_=b['p'][k],b['p'][(k+1)%len(ps)];return math.atan2(B_[1]-A[1],B_[0]-A[0])
def cut_(ps,px,py,nx,ny):   # the part of an outline on the side the arrow (nx,ny) points to
    n=[]
    for p,q in zip(ps,ps[1:]+ps[:1]):
        a,b=(p[0]-px)*nx+(p[1]-py)*ny,(q[0]-px)*nx+(q[1]-py)*ny
        if a>=0: n.append(p)
        if a*b<0: t=a/(a-b);n.append((p[0]+(q[0]-p[0])*t,p[1]+(q[1]-p[1])*t))
    return n
def split(i,m,*parts):   # one mapped outline that is really several houses: each gets its own walls and roof. parts=(number, cuts, eaves, ridge, side the ridge follows, wall)
    b=BY_[i];a0=axis_(b,m);ps=[loc(*q) for q in b['p']];at=W['b'].index(b);out=[]
    for k,cuts,e,g,ax,wm in parts:
        o=cuts if isinstance(cuts,list) else ps
        for c in (cuts if isinstance(cuts,tuple) else ()): o=cut_(o,*c)
        w=[unloc(*p) for p in o];nb={**b,'id':i*10+k,'p':w};BY_[nb['id']]=BY[nb['id']]=nb;a=axis_(nb,ax) if ax else a0;v=[-math.sin(a)*x+math.cos(a)*y for x,y in w];up=b['lo']+gz(m[0])+.12-(b['lo']-Z0)
        nb['r']=[dict(p=w,eave=up+e,ridge=up+g,a=a,m=(min(v)+max(v))/2,half=(max(v)-min(v))/2)];NOCHIM.update((nb['id'],552758641,1021082322));WALLS_[nb['id']]=wm;out.append(nb)
    W['b'][at:at+1]=out
_edge0=edge_
def edge_(b,k):   # where two walls of a cut-up outline start at the same place, take the one that runs along the street
    p=b['p']
    if not isinstance(k,tuple):
        q=[loc(*c) for c in p];n=len(q);c=[j for j in range(n) if abs(min(q[j][0],q[(j+1)%n][0])-k)<.12]
        c=[j for j in c if abs(q[j][0]-q[(j+1)%n][0])>2.5] or c
        if c: j=min(c,key=lambda j:abs(od((q[j][0]+q[(j+1)%n][0])/2,(q[j][1]+q[(j+1)%n][1])/2)-6.7));return {**_edge0({**b,'p':p[j:]+p[:j]},k),'b':b}
    return _edge0(b,k)
WALLS_={};XE=lambda x:(x,0,1,0);XW=lambda x:(x,0,-1,0)   # keep what lies east of x, or west of it
def roofs(i,m,parts,gx=None):   # roofs set by eye from the photographs: ridge along the wall at m; heights above the street at gx; parts = (from x, to x, eaves, ridge)
    b=BY_[i];ps=[loc(*q) for q in b['p']];a=axis_(b,m);up=gz(m[0] if gx is None else gx)+.12-(b['lo']-Z0);out=[]
    for x0,x1,e,g in parts:
        o=ps
        for x,s in ((x0,1),(x1,-1)):
            if x is None: continue
            n=[]
            for p,q in zip(o,o[1:]+o[:1]):
                if s*(p[0]-x)>=0: n.append(p)
                if (p[0]-x)*(q[0]-x)<0: t=(x-p[0])/(q[0]-p[0]);n.append((x,p[1]+(q[1]-p[1])*t))
            o=n
        w=[unloc(*p) for p in o];v=[-math.sin(a)*x+math.cos(a)*y for x,y in w];out.append(dict(p=w,eave=b['lo']+up+e,ridge=b['lo']+up+g,a=a,m=(min(v)+max(v))/2,half=(max(v)-min(v))/2))
    b['r']=out
N_=None
for q in ((552758668,(-113.9,-10.2),[(N_,N_,10.2,12.6)]),(552758667,(-99.8,-7),[(N_,N_,9.2,11.6)]),(552758657,(-63.1,3.4),[(N_,N_,7.8,10.2)]),(552758655,(-42.9,3.1),[(N_,N_,8.7,11.8)]),(552758658,(-85.4,6.8),[(N_,N_,8.2,10.4)]),(552758623,(31.0,-50.6),[(N_,N_,5.4,7.6)]),(552758654,(-18.1,.5),[(N_,N_,8.5,8.55)]),
 (552758649,(6,.9),[(N_,N_,7.8,10.2)]),(552758643,(40.3,-5.6),[(N_,N_,7.9,10.6)]),(1021088339,(48.2,-5.3),[(N_,N_,4.3,7.2)]),(1021088338,(63.7,-6),[(N_,N_,8.4,12.0)]),
 (552758660,(-72.9,-5.4),[(N_,N_,6.0,8.4)]),(552758662,(-51.7,-6.4),[(N_,N_,5.9,8.2)]),(552758666,(-25.9,-10.5),[(N_,N_,5.9,8.2)]),
 (552758652,(17.5,-17.5),[(N_,N_,5.8,8.2)]),(552758641,(44,-29.4),[(N_,N_,6.6,9.0)]),
 (1021082322,(71.6,-37.4),[(N_,N_,5.6,7.6)]),(1021082323,(72.6,-41.5),[(N_,N_,6.4,7.8)]),(1021082326,(82.7,-36.1),[(N_,N_,9.0,10.6)]),(1021082325,(86.5,-38.4),[(N_,N_,8.8,10.6)]),(1021082324,(90.1,-40.3),[(N_,N_,8.8,10.6)]),
 (1021078416,(77.3,-19.8),[(N_,N_,8.8,11.0)]),(1021078415,(86.3,-23.7),[(N_,N_,8.8,11.0)]),(406206109,(85.9,-29.1),[(N_,N_,8.9,11.0)]),(406206180,(89.5,-31.3),[(N_,N_,8.0,10.0)]),(406206277,(93.9,-33.1),[(N_,N_,8.0,10.0)]),(406206548,(98.1,-35),[(N_,N_,8.8,10.4)]),
 (1021078412,(108.6,-31.3),[(N_,N_,6.6,8.8)]),(552758622,(113.4,-37.5),[(N_,N_,8.1,10.2)]),(406207187,(117.6,-46.1),[(N_,N_,8.0,10.1)])): roofs(*q)
# outlines that hold more than one house
split(552758659,(-93.2,-11.2),(1,(XE(-92.6),),9.0,11.2,None,'dark'),(2,(XW(-92.6),),5.2,8.2,None,'dark'))
split(552758653,(-2.5,-14),(1,(XW(-9.5),),4.9,7.3,None,'dark'),(2,(XE(-9.5),XW(-.9)),7.2,9.4,None,'dark'),(3,(XE(-.9),(0,-23.8,0,1)),6.6,8.7,None,'dark'),(4,(XE(-4),(0,-23.8,0,-1)),5.0,7.0,None,'dark'))
split(552758640,(34.4,-21.2),(1,(XW(33.9),),6.0,8.3,None,'dark'),(2,(XE(33.9),XW(38.6)),5.9,8.1,None,'buff'),(3,[(38.6,-20.2),(43.9,-21.1),(42.6,-29.4),(38.6,-28.9)],5.5,8.9,(43.2,-25.3),'dark'))
split(406207475,(132.2,-77.3),(1,((131.6,-75.5,-.473,.88),),6.7,9.3,None,'dark'),(2,((131.6,-75.5,.473,-.88),),5.9,8.2,None,'dark'))
split(1021088338,(57.3,-9.7),(1,((57.0,-9.6,.962,-.27),),8.4,12.0,(63.7,-6),'buff'),(2,((57.0,-9.6,-.962,.27),),3.7,5.2,(53.8,-2.5),'buff'))
def mono_(i,hi):   # a lean-to roof: one slope, highest along the wall it leans on
    r=BY_[i]['r'][0];v=[-math.sin(r['a'])*x+math.cos(r['a'])*y for x,y in r['p']];h=unloc(*hi);h=-math.sin(r['a'])*h[0]+math.cos(r['a'])*h[1];r['m']=max(v) if abs(max(v)-h)<abs(min(v)-h) else min(v);r['half']=max(v)-min(v)
mono_(10210883382,(58.4,-4.8))
def board_():   # the agent's board hanging from its bracket, read from along the street
    for y0,y1,z0,z1,m in ((-1.25,-.45,2.55,3.1,'paper'),(-1.25,-.45,2.44,2.55,'postred'),(-1.25,-.45,1.95,2.44,'dgreen')): box(m,.32,.38,y0,y1,z0,z1)
    a,o=XF((0,0,0)),XF((0,-1,0));r=math.atan2(o[1]-a[1],o[0]-a[0])
    for sg in (-1,1): letters('FOR SALE',.17,'dgreen',XF((.35+sg*.04,-.85,2.76)),rotz=r+(0 if sg<0 else math.pi),ext=.004,font='trebucbd.ttf')
qu=lambda x,n,m='quoin',d=1:[do(box,m,min(x,x+d*(.42 if i%2 else .28)),max(x,x+d*(.42 if i%2 else .28)),-.03,.02,.05+i*.34,.36+i*.34) for i in range(n)]
def F(i,x,m,*el,**k): FR[(i,x)]=(m,[(q[0],q[1],{**q[2],'sur':'quoin','sw':.12}) if q[0] in('win','awin') and not q[2].get('sur') else q for q in el],k)
drain=lambda x,h:do(tube,'blackp',(x,-.09,.1),(x,-.09,h),.05,8)
Q='quoin';wh='wframe';bk='blackp'
def step(x0,x1,n=2,d=.32): return [do(box,'kerb',x0,x1,-(n-i)*d,0,-.1+i*.17,.07+i*.17) for i in range(n)]
def terrace(x0,x1,gap,h=.95,d=1.35):   # a raised stone landing with railings and its steps
    for a,b in ((x0,gap[0]),(gap[1],x1)):
        if b-a>.2: box('dark',a,b,-d,0,-.3,h-.1);box('flag',a-.04,b+.04,-d-.05,0,h-.1,h);rail(a+.05,b-.05,d-.03,h,.85)
    for i in range(5): box('kerb',gap[0],gap[1],-d+.28*i,0,-.2+i*h/5,(i+1)*h/5)
# ---------------------------------------------------------------- west side, going north
F(552758668,-119.1,'dark',SH(.15,2.9,4.1,'cream',[('w',.15,2.75)],riser=1.1,rm='buff',stock='cards'),DR(3.0,3.75,.1,3.1,bk,Q,True),SH(3.9,6.3,4.1,'cream',[('w',3.9,6.3)],riser=1.1,rm='buff',stock='cards'),do(box,'quoin',-.05,6.6,-.32,0,4.45,4.95),DR(7.1,8.0,.1,3.3,'dtimb',Q,False,True),W1(8.7,10.0,1.3,4.1,1,Q,wh),
 *[W1(a,a+1.0,5.6,7.6,1,Q,wh) for a in (.6,3.3,6.4,8.9)],do(words,'CO-OPERATIVE HALL',.8,9.7,8.35,9.25,'stonew','georgiab.ttf',.75,-.03),do(sign,.6,2.4,3.0,3.75,'maroon','MILLGATE','paper',sub=None,d=-.2,k=.5) if 0 else do(words,'MILLGATE',.5,2.5,3.35,3.8,'pinkr',y=-.06),do(sign,4.15,6.05,1.3,3.85,bk,d=.04),do(words,"What's On",4.2,6.0,3.2,3.7,'paper',y=-.055),do(quad,'bgreen',[(4.6,-.05,1.6),(5.6,-.05,1.6),(5.6,-.05,3.0),(4.6,-.05,3.0)]),drain(6.8,9.9))
F(552758667,-107.4,'dark',SH(.5,10.6,3.9,'white',[('w',.6,3.1),('p',3.1,3.5),('w',3.5,6.1),('p',6.1,6.5),('w',6.5,9.0),('d',9.1,10.4)],riser=.75,rm='dark'),*[do(box,'quoin',a,a+.5,-.12,.05,-.1,4.0) for a in (0,3.05,6.05,10.5,12.9,15.3)],do(box,'quoin',-.05,15.9,-.3,0,4.0,4.75),do(box,'quoin',-.1,15.95,-.45,0,4.75,4.95),
 *[do(box,bk,a,b,-.02,.01,.55,4.0) for a,b in ((11,12.9),(13.4,15.3))],*[do(box,'dark',a,b,-.1,.01,-.2,.55) for a,b in ((11,12.9),(13.4,15.3))],*[do(box,'steel',11,15.3,-.09,-.05,z,z+.05) for z in (.95,1.35,1.75)],*[W1(a,a+1.1,5.9,7.8,1,Q,wh) for a in (1.3,4.2,7.2,10.4,13.6)],do(box,'quoin',-.05,15.95,-.35,0,8.7,9.1))
F(552758667,(-92.1,-3.0),'dark',W1(1.2,2.2,5.9,7.8,1,Q,wh))
pr=lambda a,z0,z1:W1(a,a+1.9,z0,z1,2,Q,'teak',.3)
F(552758669,-137.7,'dark',*[pr(a,1.0,2.9) for a in (1.0,4.6,8.2,11.4)],*[pr(a,4.7,6.9) for a in (1.0,4.6,8.2,12.0)],do(box,'quoin',-.05,16,-.16,0,3.55,3.85),DR(14.2,15.1,.1,2.9,'bgreen',Q,False,True),drain(6.9,8.2))
F(552758669,(-122.6,-9.0),'dark')
F(552758658,-91.7,'buff',*[W1(a,a+w,6.6,7.5,2,Q,'dtimb',0) for a,w in ((.9,1.4),(3.9,1.4),(6.9,1.4),(9.9,1.4))],*[W1(a,a+1.7,3.6,5.2,2,Q,'dtimb',.3) for a in (.8,3.8,6.8,9.8)],*[W1(a,a+1.7,.9,2.6,2,Q,'dtimb',.3) for a in (.8,3.8,6.8)],DR(10.9,11.9,.55,2.95,'pinkd',Q,True),*step(10.6,12.3,3,.34))
F(552758658,(-78.8,9.1),'buff',W1(2.4,3.3,3.7,5.0,2,Q,'dtimb',0))
F(552758658,(-91.2,10.7),'buff')
F(552758657,-71.2,'buff',W1(.35,1.75,1.0,3.3,2,Q,wh),W1(.4,1.7,5.2,7.0,2,Q,wh),DR(2.3,3.2,.15,2.95,'pinkr',Q,True),W1(4.1,5.1,1.0,3.2,2,Q,wh),W1(4.2,5.4,5.2,7.0,2,Q,wh),W1(7.3,8.7,1.1,3.6,2,'steel','greyb'),W1(7.3,8.7,5.1,7.0,2,'steel','greyb'),drain(9.6,7.7),DR(10.0,10.9,.15,2.9,'greyb','steel',False,True),SH(11.3,15.9,3.7,'steel',[('w',11.4,13.0),('d',13.1,14.1),('w',14.2,15.8)],riser=.8,rm='greyb',stock='goods'),do(sign,11.2,16.0,3.75,4.25,'steel',d=.28),W1(10.6,11.8,4.95,6.9,2,'steel','greyb'),W1(13.4,14.6,4.95,6.9,2,'steel','greyb'))
F(552758657,(-70.9,7.8),'buff',W1(4.9,6.1,4.9,6.7,2,Q,wh),W1(1.3,2.2,4.7,6.1,2,Q,wh),do(sign,5.7,7.1,4.05,4.33,'paper','GRAINS ROAD',bk,d=.04,k=.55))
F(552758656,(-68.9,19.5),'dark',W1(1.0,2.6,3.3,4.4,2,Q,wh),W1(5.4,6.8,3.3,4.4,2,Q,wh),W1(.9,1.9,.5,1.6,2,Q,wh),W1(3.6,4.6,.5,1.6,2,Q,wh),DR(7.6,8.5,-1.25,.85,'cream',Q,True),do(rail,.2,5.2,1.0,0,.95))
F(552758656,(-66.1,14.4),'dark')
up_=lambda a:(W1(a,a+.75,6.0,7.9,1,Q,'dtimb'),W1(a+1.05,a+1.8,6.0,7.9,1,Q,'dtimb'),do(box,'quoin',a-.25,a+2.05,-.16,0,8.05,8.25))
F(552758655,-54.3,'dark',SH(.7,4.2,3.6,bk,[('w',.8,2.7),('d',2.8,4.1)],riser=.5,stock=None),do(sign,.55,4.35,3.65,4.95,bk,'Bay Leaf','paper','georgiai.ttf' if 0 else 'georgiab.ttf',sub='INDIAN RESTAURANT',d=.3,k=.62),SH(4.75,8.1,3.7,'white',[('w',4.85,7.0)],riser=1.35,rm='buff',stock='dress' if 0 else 'cards'),DR(7.15,8.0,.1,2.5,'blued','white',True),do(sign,4.7,8.2,3.75,4.75,'lgrey','ACCOUNTANTS',bk,'georgiab.ttf',d=.22,k=.5),
 SH(8.8,13.2,3.9,'dtimb',[('w',8.9,10.3),('d',10.4,11.5),('w',11.6,13.1)],riser=.45,rm='cream'),do(sign,8.7,13.3,3.95,4.75,'dtimb',d=.35),SH(13.9,17.8,3.9,bk,[('w',14.0,16.5),('d',16.6,17.7)],riser=.75,rm='mgrey'),do(sign,13.8,17.9,3.95,4.75,'dtimb',d=.35),SH(18.7,22.5,3.9,'white',[('w',18.8,21.2),('d',21.3,22.4)],riser=.75,rm='buff'),do(sign,18.6,22.6,3.95,4.75,bk,'CELLAR','goldp','georgiab.ttf',d=.35),
 *[do(box,'quoin',a,a+.55,-.22,0,-.1,5.0) for a in (0,4.25,8.25,13.3,18.05,22.35)],*[q for a in (1.4,5.4,10.0,14.8,19.6) for q in up_(a)],dormer(2.35,1.7,11.4,False),dormer(15.8,1.7,11.4,False),dormer(20.6,1.7,11.4,False),drain(18.3,8.4))
F(552758655,(-30.9,9.5),'dark',W1(2.5,3.6,1.1,2.8,2,Q,wh),W1(2.5,3.6,5.4,7.2,2,Q,wh),W1(7.6,8.7,5.4,7.2,2,Q,wh),DR(8.4,9.4,.1,2.5,'dtimb',Q,True))
big=lambda a,b,n,z0,z1:W1(a,b,z0,z1,n,Q,bk,.72)
F(552758654,-24.2,'buff',DR(1.0,2.2,.15,3.1,'dtimb',Q,True),do(box,'quoin',.55,.95,-.35,0,-.1,3.5),do(box,'quoin',2.25,2.65,-.35,0,-.1,3.5),do(box,'quoin',.4,2.8,-.55,0,3.5,3.95),big(5.4,10.9,4,1.5,5.0),do(box,'quoin',5.1,11.2,-.2,0,5.15,5.4),do(box,'quoin',-.05,12.4,-.1,0,.6,.85),*[AW(a,a+.8,6.1,7.8,Q,wh) for a in (1.2,2.2,7.2,8.2,9.2)],do(box,'quoin',-.1,12.45,-.4,0,8.2,8.5),do(sign,3.4,4.5,1.7,2.8,'bgreen',d=.05))
F(552758654,-11.8,'buff',big(.7,3.9,3,1.5,4.2),do(box,'quoin',.4,4.2,-.2,0,4.35,4.6),*[AW(a,a+.8,6.1,7.8,Q,wh) for a in (1.0,2.1)],do(box,'quoin',-.05,5.3,-.1,0,.6,.85),do(box,'quoin',-.05,5.35,-.4,0,8.2,8.5))
F(552758654,(-23.6,6.7),'buff',W1(1.3,2.4,6.1,7.8,1,Q,wh),big(8.8,10.0,1,1.5,4.3),big(3.6,6.9,3,1.5,4.3),*[AW(a,a+.9,6.1,7.8,Q,wh) for a in (4.2,5.4)],do(box,'quoin',-.05,11.35,-.1,0,.6,.85),do(box,'quoin',-.1,11.4,-.4,0,8.2,8.5),do(sign,8.6,10.5,.95,1.2,'paper','CHURCH STREET',bk,d=.04,k=.6))
F(552758649,-1.5,'dark',W1(.5,2.6,6.2,7.3,3,Q,wh),W1(.5,2.6,3.6,4.8,3,Q,wh),W1(.7,2.5,.9,2.3,3,Q,wh),drain(3.3,7.6),W1(4.0,7.2,6.2,7.3,4,Q,wh),W1(4.9,7.0,3.3,5.0,2,Q,'dtimb'),W1(5.0,6.9,.8,2.5,2,Q,'dtimb'),W1(8.6,9.5,6.0,7.4,1,Q,wh),W1(8.8,9.8,3.6,5.1,1,Q,wh),W1(10.5,12.7,6.2,7.3,3,Q,wh),W1(10.6,13.0,3.7,4.9,4,Q,wh),DR(9.0,9.9,.1,2.3,bk,Q,True),SH(10.3,13.6,2.4,'white',[('w',10.4,12.4),('w',12.5,13.5)],riser=.6,rm='buff'),do(awning,10.2,13.7,3.1,.9,bk,drop=.45),drain(14.5,7.6))
F(552758649,13.6,'dark',W1(.5,2.6,6.2,7.3,3,Q,wh),W1(.5,2.6,3.9,5.1,3,Q,wh),W1(4.3,5.1,6.0,7.4,1,Q,wh),W1(4.3,5.1,3.7,5.2,1,Q,wh),W1(6.7,9.2,6.2,7.3,3,Q,wh),W1(6.7,9.2,3.9,5.1,4,Q,wh),W1(.4,3.4,.95,2.5,4,Q,'dtimb',lit=True),DR(4.3,5.2,.1,2.4,bk,Q,True),W1(6.6,9.1,.95,2.4,3,Q,'dtimb',lit=True),do(awning,6.4,9.3,3.2,.6,'slate',drop=.35),
 do(sign,.1,5.6,2.95,3.5,'bgreen','SWAN INN','goldp','georgiab.ttf',d=.12,k=.8),do(proj,10.3,3.5,5.0,1.25,'bgreen','SWAN','goldp'),do(lantern,3.85,2.1),do(lantern,5.7,2.1),*qu(10.7,22,'quoin',-1))
F(552758649,(25.1,5.9),'dark',W1(3,4,6.2,7.3,1,Q,wh),W1(8.5,9.6,3.8,5.0,2,Q,wh),W1(4,5.2,1.1,2.4,2,Q,wh),DR(7.0,7.9,.1,2.2,'bgreen',Q))
F(552758643,37.4,'dark',W1(1.0,2.9,5.6,7.1,2,'lintel',bk),W1(1.0,2.9,2.6,4.3,2,'lintel',bk),W1(4.4,5.2,5.6,7.1,1,'lintel',bk),DR(4.2,5.1,1.15,3.3,bk,'lintel',True),*step(3.9,5.4,7,.27),*qu(0,22),base=0)
F(552758643,(38.1,-2.1),'dark',W1(3.9,4.8,4.9,6.4,1,Q,bk),W1(3.9,4.8,1.8,3.5,1,Q,bk),*qu(5.9,22,'quoin',-1))
F(552758643,(37.7,5.3),'dark',W1(4.0,4.8,4.7,6.0,1,Q,bk),W1(4.0,4.8,1.8,3.1,1,Q,bk))
F(1021088339,43.8,'dark',W1(.7,5.6,2.75,3.8,6,'lintel',wh,.99),W1(.9,4.0,.45,1.55,4,'lintel',wh,.99),DR(5.1,5.95,.05,1.85,'dtimb',Q),do(lambda:[quad('leafy',[c-u-v,c+u-v,c+u+v,c-u+v]) for _ in range(900) for c in [Vector((.3+random.random()*6.3,-.1-random.random()*.22,1.72+random.random()*.85))] for u in [Vector([random.gauss(0,1) for _ in range(3)]).normalized()*.12] for v in [u.cross(Vector([random.gauss(0,1) for _ in range(3)])).normalized()*.12]]),W1(7.2,8.4,1.0,2.4,2,Q,wh),base=0)
F(10210883381,57.0,'buff',DR(.75,1.75,.25,3.0,'teak',Q,True),do(box,'quoin',.35,.65,-.25,0,-.1,3.2),do(box,'quoin',1.85,2.15,-.25,0,-.1,3.2),do(box,'quoin',.2,2.3,-.5,0,3.3,3.65),W1(.8,1.7,5.3,7.6,1,Q,'teak'),W1(3.0,4.7,1.4,3.6,2,Q,'teak'),W1(3.0,4.7,5.2,7.5,2,Q,'teak'),AW(2.45,3.15,8.5,10.0,Q,wh),drain(2.6,8),*step(.55,1.95,3))
F(10210883381,(63.7,-6),'buff',W1(1.5,2.7,1.4,3.4,2,Q,'teak'),W1(5.5,6.7,1.4,3.4,2,Q,'teak'),W1(1.5,2.7,5.2,7.2,2,Q,'teak'),W1(5.5,6.7,5.2,7.2,2,Q,'teak'))
F(10210883381,(58.4,-4.8),'buff')
F(10210883382,(54.65,-8.95),'buff',W1(1.9,4.3,1.3,3.45,2,Q,'teak'),drain(.12,3.6),do(sign,2.2,4.2,.65,1.0,bk,'TASTE','goldp','georgiab.ttf',d=.05,k=.7),do(tube,'blackp',(.35,-.02,3.25),(.35,-1.35,3.25),.03,6),do(board_))
F(10210883382,(52.5,-7.5),'renderd')
# over the bridge
rk=[do(box,'kerb',a,a+.02,-.012,0,z,z+.3) for a,z in ()]
F(1021078416,(77.3,-19.8),'buff',AW(.8,2.1,5.4,7.4,'quoin',bk),W1(4.7,5.5,5.4,7.3,1,Q,bk),W1(7.6,9.1,5.4,7.3,2,Q,bk),W1(.8,2.1,1.6,3.5,2,Q,bk),do(box,'quoin',4.0,4.45,-.1,0,.9,3.9),do(box,'quoin',5.55,6.0,-.1,0,.9,3.9),do(box,'quoin',4.0,6.0,-.12,0,3.6,4.1),DR(4.5,5.5,1.0,3.5,bk,None,True),drain(6.6,8.6),do(box,'dark',4.2,5.8,-1.65,0,-3.2,-.05),*step(4.2,5.8,6,.27),*[do(rail,a,b,1.75,0,1.05,'black') for a,b in ((-.2,4.1),(5.9,9.6))])
F(1021078416,75.1,'buff',W1(3.3,4.4,5.2,7.4,1,Q,bk))
F(1021078415,79.8,'buff',W1(1.5,2.8,.6,3.2,2,Q,bk),W1(1.5,2.8,5.2,7.6,2,Q,bk))
F(406206109,84.1,'buff',SH(.1,4.0,3.55,'cream',[('w',.2,1.3),('w',1.4,3.9)],riser=.45,rm='buff',stock=None),do(sign,.0,4.1,3.6,4.2,'cream',d=.28),W1(1.3,2.7,5.0,7.6,2,Q,wh))
F(406206180,87.7,'dark',W1(.4,1.2,1.1,3.2,1,Q,wh),DR(2.6,3.5,.15,2.7,'sage',Q,True),W1(.4,1.3,4.9,6.8,1,Q,wh),W1(2.6,3.5,4.9,6.8,1,Q,wh),*step(2.4,3.7,2))
F(406206277,(93.9,-33.1),'dark',W1(.4,1.7,1.0,3.0,2,'steel',wh),W1(.4,1.7,4.9,6.8,2,'steel',wh),DR(2.8,3.7,.15,2.8,'teald','white',True))
F(406206548,(98.1,-35),'dark',W1(.4,2.9,6.8,8.1,3,Q,'dtimb'),W1(.4,2.7,4.2,5.4,3,Q,'dtimb'),SH(.2,2.9,2.9,'sage',[('w',.3,2.8)],riser=.75,rm='dark'),DR(3.1,3.9,.1,2.1,'sage',Q),W1(3.2,3.8,4.3,5.3,1,Q,'dtimb'))
F(406206548,(103.1,-36.7),'dark',W1(.4,3.9,1.2,2.6,4,'wood','dtimb',.99),W1(.6,3.5,4.4,5.6,3,Q,'dtimb'),W1(.6,3.5,6.9,8.0,3,Q,'dtimb'))
F(1021078412,(108.6,-31.3),'dark',W1(1.0,2.4,1.0,2.6,2,Q,wh),W1(1.0,2.4,4.0,5.5,2,Q,wh),W1(4.0,5.3,1.0,2.6,2,Q,'maroon'),W1(4.0,5.3,4.0,5.5,2,Q,'maroon'),DR(6.1,7.1,.1,2.4,'maroon',Q),drain(7.7,6.4))
F(552758622,(113.4,-37.5),'dark',SH(.4,7.2,2.9,'bgreen',[('w',.5,3.0),('p',3.1,5.8),('w',5.9,7.1)],riser=.5,rm=bk),do(sign,.3,7.3,2.95,3.4,'dgrey',d=.25),W1(2.9,4.3,4.1,5.4,2,Q,wh),W1(2.9,4.3,6.2,7.4,2,Q,wh))
F(406207187,(117.6,-46.1),'dark',drain(.4,7.9),DR(3.2,4.4,.1,2.2,bk,Q,True),do(box,'quoin',2.7,4.9,-.3,0,2.45,2.8),W1(7.6,9.6,.8,2.6,2,'white',wh),W1(7.9,9.3,4.1,5.4,2,Q,wh),W1(7.9,9.3,6.2,7.4,2,Q,wh))
F(406207187,(124.5,-49.9),'dark',do(sign,.3,2.3,3.4,3.75,'paper','HIGH STREET',bk,d=.04,k=.55),do(tube,'iron',(.9,0,2.9),(.9,-.8,2.9),.02,6))
# ---------------------------------------------------------------- east side, going south to north; each front starts at its north end
gy='greyb'
F(5527586591,-92.6,'dark',W1(.5,2.5,.95,2.9,5,Q,wh,.99,bars=True),DR(3.0,3.9,.15,2.9,bk,Q,True),W1(4.4,7.2,.95,2.9,6,Q,wh,.99,bars=True),DR(7.9,8.9,.15,2.9,bk,Q),do(box,'quoin',-.02,9.5,-.05,0,3.0,3.3),*[W1(a,a+1.2,z,z+1.5,2,Q,wh,bars=True) for a in (1.3,5.2) for z in (4.0,6.7)],drain(9.25,8.8),*qu(0,25))
F(5527586591,(-92.6,-15.0),'dark')
F(5527586591,(-82.9,-10.2),'dark');F(5527586591,(-82.5,-14.6),'dark')
F(5527586592,-102.9,'dark',W1(.45,1.65,.95,2.55,2,'white',wh,bars=True),DR(2.0,2.8,.15,2.45,bk,'white',True),W1(3.15,4.5,.95,2.55,2,'white',wh,bars=True),do(sign,.2,4.8,2.75,3.2,'pinkd','REDMONDS','maroon','georgiab.ttf',d=.1,k=.7),W1(.75,1.65,3.6,4.75,1,'white',wh),W1(3.2,4.1,3.6,4.75,1,'white',wh),
 DR(5.35,6.2,.15,2.5,gy,gy),W1(6.5,8.2,.95,2.55,2,gy,wh),W1(8.5,10.2,.95,2.55,2,gy,wh),do(box,gy,5.15,10.45,-.09,0,2.68,2.95),do(box,gy,6.35,10.4,-.05,0,.2,.8),W1(6.2,7.3,3.6,4.75,2,gy,wh),W1(8.8,9.9,3.6,4.75,2,gy,wh),drain(5.0,5.0))
F(5527586592,(-102.0,-17.3),'dark',W1(.95,1.75,3.6,4.7,1,Q,wh),do(sign,4.7,5.3,1.2,1.9,'bgreen',d=.05),*[do(tub,a,-.75,.55,.38) for a in (1.6,3.0,4.4)],do(rail,1.1,6.4,.2,0,1.0))
F(552758660,-80.7,'dark',W1(1.0,3.0,.95,2.6,3,'lintel',wh,lit=True),W1(1.1,2.8,3.9,5.3,2,Q,wh),DR(4.0,5.0,.1,2.4,bk,Q,True),W1(5.8,7.6,.95,2.6,2,'lintel',wh,lit=True),W1(5.8,7.6,3.9,5.3,2,Q,wh),W1(10.8,12.8,.95,2.6,3,'lintel',wh,lit=True),W1(10.9,12.6,3.9,5.3,2,Q,wh),W1(8.6,9.6,3.9,5.3,1,Q,wh),DR(8.7,9.6,.1,2.4,bk,Q,True),
 do(sign,9.9,13.6,2.85,3.5,'lgrey','THE BULLS HEAD',bk,'georgiab.ttf',d=.1,k=.72),do(proj,.5,3.7,5.0,1.2,bk,'BULLS HEAD','paper'),drain(8.1,5.9),*qu(15.9,16,'quoin',-1))
F(552758660,(-80.3,-11.7),'brick',do(box,'white',.25,3.9,-1.25,0,-.5,2.5),do(quad,'slate',[(.1,-1.45,2.45),(4.05,-1.45,2.45),(4.05,0,3.2),(.1,0,3.2)]),do(quad,'white',[(.25,-1.25,2.5),(.25,0,2.5),(.25,0,3.15)]),do(quad,'white',[(3.9,-1.25,2.5),(3.9,0,2.5),(3.9,0,3.15)]),do(flat,1.4,2.0,1.3,2.0,'white',wh,-1.25),W1(4,5,3.8,5.0,1,Q,wh))
F(552758662,-62.8,'dark',SH(.4,5.8,2.9,'greyb',[('w',.5,2.9),('d',3.0,4.0),('w',4.1,5.7)],riser=.75,rm='dark',stock='cards'),do(sign,.25,5.95,2.95,3.35,'greyb',d=.32),W1(1.4,2.2,4.1,5.4,1,Q,wh),W1(4.2,5.0,4.1,5.4,1,Q,wh),drain(6.1,5.7),
 W1(6.8,8.2,1.75,3.1,2,Q,wh,bars=True),DR(8.6,9.4,.95,3.0,bk,Q,True),W1(9.9,11.5,1.75,3.1,2,Q,wh,bars=True),W1(6.9,7.7,4.2,5.3,1,Q,wh),W1(8.6,10.6,4.2,5.3,3,Q,wh),W1(11.4,12.0,4.2,5.3,1,Q,wh),do(terrace,6.3,12.2,(9.6,10.9)),
 DR(12.9,13.8,.15,2.4,bk,Q,True),W1(14.7,17.9,.8,2.7,4,'white',wh,.99,bars=True),do(box,'white',14.5,18.1,-.22,0,2.85,3.1),do(proj,14.2,3.0,4.0,.8,bk,'FOR SALE','paper'),W1(14.8,17.4,4.1,5.3,4,Q,'dtimb'),W1(19.3,20.7,1.0,2.6,2,Q,wh),W1(19.3,20.7,4.1,5.3,2,Q,wh),DR(21.3,22.1,.15,2.4,'dtimb',Q,True))
F(552758662,(-42.0,-18.9),'dark',W1(18,19,3.9,5.0,1,Q,wh))
F(552758666,-34.3,'buff',W1(.8,1.7,3.9,5.1,1,Q,'dtimb'),W1(3.0,3.8,3.9,5.1,1,Q,'dtimb'),W1(5.2,6.0,3.9,5.1,1,Q,'dtimb'),W1(8.0,8.9,3.9,5.1,1,Q,'dtimb'),W1(.8,1.9,1.0,2.5,1,Q,'dtimb'),DR(2.5,3.4,.1,2.4,'maroon',Q),DR(4.4,5.3,.1,2.4,'maroon',Q),W1(6.0,7.2,1.0,2.5,1,Q,'dtimb'),W1(8.3,9.4,1.0,2.5,1,Q,'dtimb'),drain(10.0,5.7),
 W1(10.9,12.6,.8,2.5,2,Q,'dtimb',bars=True),DR(13.1,14.0,.1,2.4,bk,Q,True),W1(14.4,16.2,.8,2.5,2,Q,'dtimb',bars=True),do(sign,10.7,16.6,2.75,3.25,'navy','SADDLEWORTH CRAFTS CO-OPERATIVE LTD','paper','georgiab.ttf',d=.14,k=.95),W1(11.3,12.2,3.9,5.4,1,Q,bk),W1(14.9,15.9,3.9,5.4,1,Q,bk),do(proj,13.5,3.6,5.2,.75,bk,'CRAFTS','paper'),do(awning,10.7,16.6,2.72,.75,'white',drop=.35))
F(552758666,(-35.3,-15.9),'buff',do(sign,.35,1.1,.9,2.8,'navy','CRAFT','paper',d=.05,k=.2),do(sign,1.35,3.5,.95,2.8,'navy',d=.05),do(words,'CRAFT SHOP',1.4,3.45,2.3,2.7,'paper','georgiab.ttf',.8,-.06),do(words,'CAFE',1.4,3.45,1.75,2.2,'paper','georgiab.ttf',.8,-.06),do(words,'CAFE',1.6,3.2,1.0,1.4,'paper','georgiab.ttf',.8,-.06),DR(5.2,6.1,.1,2.3,'dtimb',Q,True),W1(7.2,8.6,.95,2.3,2,Q,wh))
F(5527586533,-.9,'dark',SH(.5,11.3,2.6,'coopg',[('w',.6,3.4),('w',3.5,6.4),('d',6.5,8.4),('w',8.5,11.2)],riser=.35),do(sign,.3,11.6,2.65,3.75,'coopg',d=.3),do(words,"Welcome to Delph's Co-op",4.2,8.6,2.85,3.55,'paper','trebuc.ttf',.6,-.32),do(words,'CO',2.5,3.6,3.2,3.7,'coopb','arialbd.ttf',.95,-.32),do(words,'OP',2.5,3.6,2.74,3.24,'coopb','arialbd.ttf',.95,-.32),
 *[AW(a+d,a+d+.75,4.25,5.6,Q,bk) for a in (1.2,4.7,8.2) for d in (0,1.0)],do(box,'quoin',.0,11.9,-.35,0,6.15,6.5),dormer(5.6,.95,8.3,False),do(rail,1.2,5.6,1.15,0,1.0),drain(11.8,6.4))
F(5527586532,-9.5,'buff',W1(.7,7.9,5.75,6.8,9,Q,wh,.99),W1(1.4,3.6,3.85,4.85,3,Q,wh),W1(5.2,7.2,3.85,4.85,3,Q,wh),*[do(box,'cream',a,b,-.09,0,.1,3.15) for a,b in ((.35,.85),(3.05,3.4),(4.5,5.35),(7.85,8.35))],do(box,'cream',.3,8.4,-.14,0,3.15,3.4),AW(1.0,1.9,.7,2.6,'cream',wh),AW(2.05,2.95,.7,2.6,'cream',wh),DR(3.5,4.4,.1,2.4,'dtimb','cream',True),AW(5.5,6.5,.7,2.6,'cream',wh),AW(6.7,7.7,.7,2.6,'cream',wh),
 do(sign,2.9,5.2,2.72,3.32,'white',d=.42),do(disc,'postred',4.05,3.04,0,.3,-.445,asp=.72),do(words,'POST OFFICE',3.6,4.5,2.95,3.13,'paper','arialbd.ttf',.6,-.455),do(rail,.6,3.1,1.1,0,1.0),drain(8.45,7.0))
F(5527586532,(-9.5,-18.4),'renderd')
F(5527586531,-16.0,'dark',W1(.8,2.1,3.3,4.5,2,Q,wh),W1(4.1,5.4,3.3,4.5,2,Q,wh),W1(.8,2.2,.8,2.3,2,Q,wh),W1(4.0,5.5,.8,2.3,2,Q,wh),DR(2.7,3.5,.1,2.2,'yell',Q,True),do(rail,0,6.4,1.0,0,.95))
F(5527586531,(-16.9,-17.1),'dark')
F(552758652,11.9,'dark',SH(.6,6.4,2.7,'white',[('w',.7,2.8),('d',2.9,4.0),('w',4.1,6.3)],riser=.6,rm='buff'),do(sign,.4,6.6,2.75,3.25,'pharm','everest','paper','trebucbd.ttf',d=.16,k=.75),do(box,'green',.15,.23,-1.05,-.2,3.95,4.2),do(box,'green',.15,.23,-.75,-.5,3.65,4.5),W1(1.0,4.2,3.9,5.1,5,Q,wh,.99),W1(6.6,9.4,3.9,5.1,4,Q,wh,.99),W1(7.4,8.8,.9,2.3,2,Q,wh),DR(9.6,10.5,.1,2.3,bk,Q,True))
F(5527586403,38.6,'dark',SH(.35,5.05,2.65,'teak',[('w',.45,2.0),('d',2.1,3.1),('w',3.2,4.95)],riser=.45,rm='buff',stock=None),do(box,'buff',0,5.38,-.03,0,2.7,3.5),*[do(box,'buff',a,b,-.03,0,-.1,2.7) for a,b in ((0,.33),(5.07,5.38))],W1(2.1,3.2,3.65,5.2,1,'lintel',wh,.5),do(flat,2.3,3.0,6.3,7.4,'lintel',wh,-.02))
F(5527586403,(38.6,-24.5),'dark',W1(.4,1.2,3.6,5.0,1,Q,'teak'))
F(5527586403,(43.2,-25.3),'dark')
F(5527586402,33.9,'buff',W1(1.0,2.7,3.6,5.4,2,Q,'teak'),W1(.9,2.6,.9,2.5,2,Q,'teak'),DR(3.2,4.1,.1,2.4,'teak',Q),drain(4.5,5.8))
F(5527586401,28.0,'dark',W1(.7,2.2,3.8,5.2,2,'lintel','teak'),W1(3.2,5.4,3.8,5.2,3,'lintel','teak'),DR(.35,1.15,.1,2.2,bk,'lintel',True),SH(1.6,5.8,2.8,'teak',[('w',1.7,3.4),('d',3.5,4.4),('w',4.5,5.7)],riser=.55,stock=None),do(sign,1.4,5.95,2.85,3.3,'teak',d=.3),do(rail,1.8,5.6,1.0,0,.9))
F(5527586401,(27.0,-26.6),'dark',SH(.1,4.2,2.8,'teak',[('w',.2,2.1),('p',2.15,4.1)],riser=.55,stock=None),do(sign,0,4.3,2.85,3.3,'teak',d=.3),W1(4.6,5.4,4.6,5.2,1,Q,bk),W1(8.5,9.7,3.6,4.9,1,Q,wh))
F(552758641,45.7,'redr',W1(1.0,2.7,3.0,4.0,3,'white',wh,.99),W1(4.6,6.3,3.0,4.0,3,'white',wh,.99),W1(1.0,2.7,5.1,6.1,3,'white',wh,.99),W1(4.6,6.3,5.1,6.1,3,'white',wh,.99),W1(1.0,2.6,.9,2.1,2,'white',wh),DR(3.3,4.2,.1,2.2,bk,'white'))
WALLS={552758641:'redr',1021082322:'creamw',1021078416:'buff',**WALLS_}
sh_=lambda a,z0,z1:W1(a,a+1.35,z0,z1,2,'white',wh,bars=True)
F(1021082322,(71.6,-37.4),'creamw',sh_(8.2,3.7,5.0),sh_(8.2,1.0,2.6),sh_(4.6,3.7,5.0),sh_(4.6,1.0,2.6),sh_(1.2,3.7,5.0),*qu(11.2,15,'white',-1))
F(1021082322,74.5,'dark',W1(1.4,2.6,.9,2.5,1,'white',wh),W1(1.4,2.6,3.7,5.0,1,'white',wh),do(sign,1.3,2.7,.55,.8,'sage',d=.3),do(sign,1.3,2.7,3.35,3.6,'sage',d=.3),*qu(3.0,15,'white',-1))
F(1021082323,77.2,'dark',DR(1.9,2.8,.1,2.2,'white',Q,True),do(awning,1.6,3.1,3.0,.8,'slate',drop=.4),W1(.4,1.2,3.6,4.9,1,Q,wh))
F(1021082326,80.6,'dark',W1(3.2,4.5,.8,2.9,2,Q,wh,bars=True),DR(1.9,2.7,.1,2.3,bk,Q),DR(.8,1.6,.1,2.3,bk,Q),W1(3.4,4.3,4.1,5.6,1,Q,wh),W1(3.4,4.3,6.8,8.1,1,Q,wh),W1(.9,1.7,4.1,5.6,1,Q,wh),W1(.9,1.7,6.8,8.1,1,Q,wh),*qu(5.1,25,'quoin',-1),drain(.2,8.8))
F(1021082326,(78.7,-38.2),'dark',DR(1.0,1.9,.1,2.3,'blued',Q),W1(1.4,2.4,3.6,5.0,1,Q,bk))
F(1021082325,84.8,'dark',W1(2.3,3.4,.7,2.8,1,Q,wh),DR(1.2,2.0,.1,2.4,'greyb',Q),W1(1.2,2.1,4.1,5.6,1,Q,wh),W1(1.2,2.1,6.8,8.1,1,Q,wh),drain(.3,8.6))
F(1021082324,88.1,'dark',W1(.5,1.7,.7,2.7,1,Q,wh),DR(1.9,2.6,.1,2.7,bk,Q),W1(2.8,4.0,.7,2.7,1,Q,wh),W1(.6,1.5,4.1,5.5,1,Q,wh),W1(.6,1.5,6.8,8.0,1,Q,wh),W1(2.9,3.8,4.1,5.5,1,Q,wh),W1(2.9,3.8,6.8,8.0,1,Q,wh))
# the White Lion: the gable to the junction, the front up Delph Lane, the side to Denshaw Road
F(4062074751,(131.3,-69.0),'dark',do(words,'WHITE LION',-.1,3.9,3.35,4.15,'goldp','trebucbd.ttf',.9,-.08),W1(.7,1.6,1.0,2.3,1,'lintel',wh,.5,lit=True),do(sign,2.3,3.4,1.05,2.75,bk,d=.05),do(words,'WHITE LION',2.35,3.35,2.4,2.65,'goldp',y=-.06),*[do(box,'paper',2.65,3.05,-.06,-.05,z,z+.05) for z in (2.15,1.95,1.7,1.45)],W1(4.4,5.3,1.0,2.4,1,'lintel',wh,.5,lit=True))
F(4062074751,(135.9,-66.5),'dark',*[do(box,bk,a,a+.6,-.35,-.28,.05,1.2) for a in (2.6,3.3)],*[do(box,'paper',a+.12,a+.48,-.36,-.35,z,z+.05) for a in (2.6,3.3) for z in (.35,.6,.85,1.0)])
F(4062074751,(130.05,-72.65),'dark',W1(1.6,3.2,1.0,2.3,2,'lintel',wh,lit=True),DR(4.2,5.2,.1,2.3,bk,'lintel',True),W1(1.0,2.2,3.6,4.8,2,'lintel',wh,.99),W1(4.2,5.4,3.6,4.8,2,'lintel',wh,.99),W1(1.4,4.8,5.3,6.2,5,'lintel',wh,.99),do(lantern,3.9,2.1),do(lantern,5.5,2.1))
F(4062074752,(133.7,-80.1),'dark',W1(.7,2.2,1.0,2.4,2,'lintel',wh,lit=True),W1(5.0,6.6,1.0,2.4,2,'lintel',wh,lit=True),W1(.5,3.2,3.95,4.95,4,'lintel',wh,.99),W1(3.6,5.0,3.95,4.95,2,'lintel',wh,.99),W1(5.5,7.6,3.95,4.95,3,'lintel',wh,.99),do(words,'WHITE LION',.6,4.6,2.75,3.35,'goldp','trebucbd.ttf',.9,-.08))
F(4062074752,(141.2,-81.2),'dark',W1(1.5,2.8,3.7,4.9,2,'lintel',wh))
F(4062074751,(138.7,-68.0),'dark',W1(.9,4.6,5.2,6.2,6,'lintel',wh,.99),W1(.8,2.2,3.35,4.25,3,'lintel',wh,.99),W1(3.6,4.7,3.2,4.4,1,'lintel',wh),W1(4.2,5.6,1.0,2.1,3,'lintel',wh,.99,lit=True),do(box,'dark',0,3.9,-1.7,0,-.4,2.35),do(quad,'slate',[(-.15,-1.95,2.3),(4.05,-1.95,2.3),(4.05,0,3.15),(-.15,0,3.15)]),do(quad,'dark',[(3.9,-1.7,2.35),(3.9,0,2.35),(3.9,0,3.1)]),do(quad,'dark',[(0,-1.7,2.35),(0,0,2.35),(0,0,3.1)]),do(sign,1.6,2.4,1.3,1.8,bk,d=1.73),drain(5.75,7.2))
F(4062074752,(141.2,-72.2),'dark')
F(4062074752,(142.4,-72.4),'dark',W1(.4,1.5,1.0,2.1,2,'lintel',wh,lit=True))
F(4062074752,(145.0,-75.1),'dark',W1(1.0,2.4,1.0,2.2,2,'lintel',wh,lit=True),W1(4.4,5.8,1.0,2.2,2,'lintel',wh,lit=True),*[do(tube,'sage',(a,-1.6,0),(a,-1.6,2.3),.06,8) for a in (.2,2.4,4.7,7.0)],do(quad,'slate',[(-.1,-1.85,2.3),(7.2,-1.85,2.3),(7.2,0,3.0),(-.1,0,3.0)]))
# no street photograph of this one: a plain front, all a guess
F(552758623,(22.0,-51.1),'dark',DR(1.2,2.3,.1,2.3,'navy',Q,True))
F(552758623,(31.0,-50.6),'dark',*[W1(a,a+1.4,1.0,2.4,2,Q,wh) for a in (1.2,4.7,8.2)],*[W1(a,a+1.4,3.9,5.0,2,Q,wh) for a in (1.2,4.7,8.2)])
# ---------------------------------------------------------------- places on the site
HANDMADE={}
PL_=lambda i,x,a=0,b=0,d=0:((i,x),a,b,d)
PLACES={'millgate-arts-centre':PL_(552758668,-119.1,0,0,3.4),'bulls-head':PL_(552758660,-80.7,0,0,9.1),'bay-leaf':PL_(552758655,-54.3,.6,4.3,3.4),'crumbles':PL_(552758666,-34.3,10.8,16.6,13.55),'swan-inn':PL_(552758649,13.6,0,0,4.7),
 'delph-fish-and-chip-shop':PL_(1021088339,43.8,0,0,5.5),'taste-saddleworth':PL_(10210883381,57.0,0,0,6.4),'white-lion':PL_(4062074751,(130.05,-72.65),0,0,4.7),'delph-band-club':PL_(552758623,(22.0,-51.1),0,0,1.75)}
REACH=[('King Street',-20,-1),('Church Street',-26,20),('Gartside Street',28,8),('Lawton Square',20,-45),('St Anns Square',-38,-20),('Grains Road',-68,25),('High Street',88,-33),('Denshaw Road',165,-52),('Delph Lane',133,-88),('Swan tables',18,-3.5)]
WIDE[0].append((100.5,121,'apron'))
# the church's retaining wall, round from Delph Lane into Hill End Road
CW=[(141.7,-105.3),(136.2,-97.6),(131,-90.3),(126.6,-84.4),(123.4,-80.2),(121.4,-77.6),(119.6,-75.9),(117.4,-74.9),(114.8,-74.7),(112.2,-75.0),(109.6,-76.1),(102.5,-80.3),(95.6,-84.8),(89,-90.6)]
CWH=[1.0,1.5,2.0,2.3,2.35,2.4,2.4,2.4,2.35,2.3,2.2,1.9,1.4,.9]
def cw_():   # points along it with the height of its top
    o=[]
    for (a,b),(h,k) in zip(zip(CW,CW[1:]),zip(CWH,CWH[1:])): n=max(1,round(math.dist(a,b)/.8));o+=[(a[0]+(b[0]-a[0])*t/n,a[1]+(b[1]-a[1])*t/n,h+(k-h)*t/n) for t in range(n)]
    return o+[(*CW[-1],CWH[-1])]
CWP=[]
def shape_ground():
    global HT,CWP
    q=cw_();out=[]
    for k,(x,y,h) in enumerate(q):
        a,b=q[max(0,k-2)],q[min(len(q)-1,k+2)];L=math.dist(a[:2],b[:2]);n=(-(b[1]-a[1])/L,(b[0]-a[0])/L);n=n if n[0]*(120-114)+n[1]*(-64+100)>0 else (-n[0],-n[1]);out.append((x,y,h,n,hat(HT,x+n[0]*2.0,y+n[1]*2.0)))
    g=[sum(o[4] for o in out[max(0,k-3):k+4])/len(out[max(0,k-3):k+4]) for k in range(len(out))];CWP=[(x,y,z,z+h,n) for (x,y,h,n,_),z in zip(out,g)]
    d=np.full(XX.shape,1e9);sd=np.zeros(XX.shape);zf=np.zeros(XX.shape);zt=np.zeros(XX.shape)
    for x,y,z,t,n in CWP:
        r=np.hypot(XX-x,YY-y);c=r<d;d=np.where(c,r,d);sd=np.where(c,(XX-x)*n[0]+(YY-y)*n[1],sd);zf=np.where(c,z,zf);zt=np.where(c,t,zt)
    bk_=(sd<-1.9)&(d<5);HT=pull(HT,(d<1.9)&(sd>=-1.5)|bk_,np.where(sd<-1.7,zt-.1,zf),6);flatten_mound()
def flatten_mound():   # a spike in the height data between the cream house and the river
    global HT
    b=(XX>58)&(XX<86)&(YY>-56)&(YY<-34);r=np.argwhere(b);H=HT.copy();n=0
    for i,j in r:
        w=H[max(0,i-8):i+9,max(0,j-8):j+9];m=float(np.median(w))
        if H[i,j]>m+.5: HT[i,j]=m+.5;n+=1
    print('mound: cells lowered',n,'highest was',round(float(H[b].max()),2),'cell',round(float(XX[0,1]-XX[0,0]),2))
def church_wall():
    for (x,y,z,t,n),(X,Y,Z,T_,N) in zip(CWP,CWP[1:]):
        for s in (.2,-.2): quad('dark',[(x+n[0]*s,y+n[1]*s,z-.7),(X+N[0]*s,Y+N[1]*s,Z-.7),(X+N[0]*s,Y+N[1]*s,T_),(x+n[0]*s,y+n[1]*s,t)])
        quad('kerb',[(x+n[0]*.27,y+n[1]*.27,t+.1),(X+N[0]*.27,Y+N[1]*.27,T_+.1),(X-N[0]*.27,Y-N[1]*.27,T_+.1),(x-n[0]*.27,y-n[1]*.27,t+.1)])
        for s in (.27,-.27): quad('kerb',[(x+n[0]*s,y+n[1]*s,t-.02),(X+N[0]*s,Y+N[1]*s,T_-.02),(X+N[0]*s,Y+N[1]*s,T_+.1),(x+n[0]*s,y+n[1]*s,t+.1)])
        SOLID.append(((x,y),(X,Y),.3))
    rd=[c for t,q,z,w,n in STREETS if t.get('name') in ('Hill End Road','Delph Lane') for c in q];W_=[max(1.3,min(2.4,min(math.dist(c,(x,y)) for c in rd)-2.95)) for x,y,*_ in CWP];W_=[sum(W_[max(0,k-3):k+4])/len(W_[max(0,k-3):k+4]) for k in range(len(W_))]
    for (x,y,z,t,n),(X,Y,Z,T_,N),u,v in zip(CWP,CWP[1:],W_,W_[1:]):   # the pavement at its foot
        a=lambda d,h:(x+n[0]*d,y+n[1]*d,z+h);b=lambda d,h:(X+N[0]*d,Y+N[1]*d,Z+h);quad('flag',[a(.1,.12),b(.1,.12),b(v,.12),a(u,.12)]);quad('kerb',[a(u,.125),b(v,.125),b(v+.16,.125),a(u+.16,.125)]);quad('kerb',[a(u+.16,.125),b(v+.16,.125),b(v+.16,-.25),a(u+.16,-.25)])
    ps=CWP[6:-6:3]
    for x,y,z,t,n in ps: tube('pinkr',(x,y,t+.1),(x,y,t+1.0),.055,6);tube('pinkr',(x,y,t+1.0),(x,y,t+1.12),.08,6)
    for a,b in zip(ps,ps[1:]):
        f=lambda u:(a[0]+(b[0]-a[0])*u,a[1]+(b[1]-a[1])*u,a[3]+(b[3]-a[3])*u+.92-1.3*u*(1-u))
        for i in range(6): tube('pinkr',f(i/6),f((i+1)/6),.02,4)
    k=min(range(len(CWP)),key=lambda k:math.dist(CWP[k][:2],(120.2,-76.4)));x,y,z,t,n=CWP[k];frame(x+n[0]*.75,y+n[1]*.75,math.atan2(n[0],-n[1]),z)
    for a in (-.75,.75): tube('steel',(a,.05,0),(a,.05,2.0),.03,6)
    box('blackp',-.95,.95,-.02,.02,1.35,1.95)
    for c in (-.55,0,.55):
        for e in (-1,1): quad('paper',[(c-.18,-.03,1.65+e*.24),(c+.02,-.03,1.65+e*.24),(c+.2,-.03,1.65),(c,-.03,1.65)])
    box('yell',1.4,2.4,-.35,.35,0,.62);quad('yell',[(1.35,-.42,.62),(2.45,-.42,.62),(2.4,.35,.95),(1.4,.35,.95)]);[quad('yell',[(X,-.35,.62),(X,.35,.62),(X,.35,.95)]) for X in (1.4,2.4)];unframe();SOLID.append(((x+n[0]*.75-.8,y+n[1]*.75),(x+n[0]*.75+.8,y+n[1]*.75),.45))
    x,y,z,t,n=CWP[min(len(CWP)-1,k+6)];frame(x+n[0]*.28,y+n[1]*.28,math.atan2(n[0],-n[1]),z);sign(-.75,.75,.55,.85,'paper','HILL END ROAD','blackp',d=.04,k=.6);unframe()
    x,y,z,t,n=CWP[k+3];frame(x+n[0]*.5,y+n[1]*.5,math.atan2(n[0],-n[1]),z);tube('steel',(0,.04,0),(0,.04,3.3),.035,6);sign(-.35,.35,2.35,3.25,'royal',d=.02);[box('paper',-.24,.24,-.03,-.02,h,h+.05) for h in (3.02,2.88,2.74,2.6)];unframe()
def off_(name,o,y0,y1):   # points beside a side street, so far to its left as you leave the main road
    q=next(q for t,q,z,w,n in STREETS if t.get('name')==name);r=[]
    for k in range(0,len(q),3):
        a,b=q[max(0,k-2)],q[min(len(q)-1,k+2)];L=math.dist(a,b) or 1
        if y0<q[k][1]<y1: r.append((q[k][0]-(b[1]-a[1])/L*o,q[k][1]+(b[0]-a[0])/L*o))
    return r
def stack(x,y,ax,h0,h1,w,d,pots,m='dark'): z=gz(ax)+.12;chim(m,x,y,z+h0,z+h1,w,d,math.pi/2-.12,pots)
def top_check():   # does any front stand higher than the roof behind it?
    for key,e in EDGE.items():
        if not e or not e['seg']: continue
        base=e['base'] if e.get('mid') else gz(e['o'][0]+e['ux'][0]*e['L']/2)+.12;g=sorted(((max(0,a[0]),min(e['L'],c[0]),min(a[1],c[1])-base) for a,c in e['seg']));big=max(g,key=lambda t:sum(v-u for u,v,h in g if abs(h-t[2])<.8))[2];low=[(round(u,1),round(v,1),round(h-big,1)) for u,v,h in g if h<big-.3 and v-u>.3]
        if low: print('WALL ABOVE ROOF',key,'wall top',round(big,1),low)
        if sum(v-u for u,v,h in g)<e['L']*.8: print('PART WALL',key,round(e['L'],1),[(round(u,1),round(v,1)) for u,v,h in g])
APRON=[(99.5,-37),(106,-35.2),(111,-33.8),(116,-41),(120,-50.6),(122,-58),(114,-56),(106,-46),(99,-40)]
NK=[(121,-64.1),(124.3,-72.5),(135,-87.4),(145.7,-102.4),(140,-108),(100,-100),(86,-94),(86.9,-84.1),(92.2,-79.8),(113.9,-65.3)]   # the wedge between Delph Lane and Hill End Road: its pavement follows the church wall instead
OPEN_.append([(98,-60),(121,-58),(121,-66),(113.9,-65.3),(104,-72),(96,-66)])
def paint():
    global KL
    for t,q,z,w,n in STREETS:   # tarmac right across each mouth; the pavement corners stand on top of it
        if n: KL=np.where(np.any([(mX-c[0])**2+(mY-c[1])**2<(w+2)**2 for c in q[::2] if -4<od(*c)<18] or [np.zeros(mX.shape,bool)],axis=0)&((mo<-1.2)|(mo>14.6)|(mo>4.7)&(mo<12)),TAR,KL)
    c=RIV and river_at(mX,mY)[0]
    if RIV: KL=np.where((c<6)&(KL!=TAR)&(KL!=SETT)&~((mo>-1.2)&(mo<14.6)),GRASS,KL)
    area_(TAR,APRON);KL=np.where((KL==GRASS)&(mX>99)&(mX<126)&(mo>-3)&(mo<5),TAR,KL);area_(TAR,[(x+n[0]*1.2,y+n[1]*1.2) for x,y,z,t,n in CWP]+[(87,-84),(92.2,-79.8),(113.9,-65.3),(121,-64),(124.3,-72.5),(135,-87.4),(145.7,-102.4)]);KL=np.where((KL==YARD)&((mo<-7)|(mo>18.5)|(mo>14)&(mX>93)&(mX<123)),GRASS,KL)
    for x0,x1 in ((-19,21),(30,57)): KL=np.where((mX>x0)&(mX<x1)&(mo>-4.6)&(mo<-.8)&(KL!=TAR),FLAG,KL)
    KL=np.where((mX>-93)&(mX<-69)&(mo>-1.3)&(mo<4.8),TAR,KL)
def bollard(x,o):
    y=yo(x,o);z=gz(x)+.11;tube('blackp',(x,y,z),(x,y,z+.95),.085,10);tube('blackp',(x,y,z+.72),(x,y,z+.78),.11,10);tube('blackp',(x,y,z+.95),(x,y,z+1.02),.105,10);SOLID.append(((x-.05,y),(x+.05,y),.14))
def flowers(x0,x1,o):   # the low stone planters outside the Swan row
    n=max(1,round((x1-x0)/1.2))
    for k in range(n):
        a,b=x0+(x1-x0)*k/n,x0+(x1-x0)*(k+1)/n;p,q=[(a,yo(a,o)),(b,yo(b,o)),(b,yo(b,o+.75)),(a,yo(a,o+.75))],gz((a+b)/2)+.1
        for u,v in zip(p,p[1:]+p[:1]): quad('dark',[(*u,q-.2),(*v,q-.2),(*v,q+.5),(*u,q+.5)])
        quad('leafy',[(*u,q+.46) for u in p]);SOLID.append((p[0],p[1],.2));SOLID.append((p[2],p[3],.2))
        for _ in range(60):
            t,w=random.random(),random.random();x=a+(b-a)*t;c=Vector((x,yo(x,o+.75*w),q+.5+random.random()*.2));u=Vector([random.gauss(0,1) for _ in range(3)]).normalized()*.07;v=u.cross(Vector([random.gauss(0,1) for _ in range(3)])).normalized()*.07;quad(random.choice(('leafy','leafy','postred','white','pinkr')),[c-u-v,c+u-v,c+u+v,c-u+v])
def extras():
    top_check();church_wall()
    wall_(off_('Grains Road',3.75,8,15),1.05);q=off_('Grains Road',3.75,14,62);wall_(q[:len(q)//2+1],1.7);wall_(q[len(q)//2:],2.3);hedge_(off_('Grains Road',4.4,33,46),3.0,.55,7)
    q=off_('Grains Road',4.2,62,104);wall_(q,1.3)
    # chimneys where the photographs show them
    stack(-93.0,-15.0,-93.2,10.4,12.5,1.7,.8,4);stack(-84.0,-13.4,-93.2,10.4,12.4,1.7,.8,3);stack(-101.7,-17.2,-93.2,7.2,9.9,1.5,.9,2)
    stack(-9.1,-18.2,-2.5,8.3,11.0,2.3,.85,6);stack(-1.2,-18.2,-2.5,8.3,10.9,2.3,.85,6);stack(9.6,-19.0,-2.5,7.6,10.0,1.8,.8,4);stack(-16.2,-18.6,-2.5,6.4,8.6,1.4,.8,2)
    stack(34.0,-27,34.4,7.2,9.6,1.3,.8,3);stack(28.0,-26.4,34.4,7.2,9.6,1.3,.8,3)
    stack(133.0,-68.9,133.0,8.5,10.6,1.5,.9,2);stack(123.3,-52.6,117.6,8.6,11.3,1.3,.8,2);stack(74.6,-37.8,71.6,6.6,9.0,1.0,.8,2)
    for x in (-16,-13,-10,-7,-4,-1,2,5,8,11,14,17,20,31.5,35,39,43,47): bollard(x,4.15)
    for x in (-83.5,-79.5): bollard(x,12.45)
    for x,o in ((15.4,1.6),(18.4,1.4),(21.0,1.5)): y=yo(x,o);frame(x,y,-.16,gz(x)+.12);picnic(0,0);unframe();SOLID.append(((x-.8,y),(x+.8,y),.75))
    flowers(-2,3.2,.9);flowers(6.2,9.4,.9)
    # the old lamp on its stone base at the corner of Gartside Street
    x=33.0;y=yo(x,1.6);z=gz(x)+.1
    for w,h0,h1 in ((1.0,0,.18),(.7,.18,.62)): box('kerb',x-w,x+w,y-w*.8,y+w*.8,z+h0,z+h1)
    tube('blackp',(x,y,z+.62),(x,y,z+1.6),.17,12);tube('blackp',(x,y,z+1.6),(x,y,z+4.0),.08,12);tube('blackp',(x-.5,y,z+3.55),(x+.5,y,z+3.55),.03,8)
    for k in range(8):
        a,b=k*math.pi/4,(k+1)*math.pi/4;p=lambda r,t,h:(x+r*math.cos(t),y+r*math.sin(t),z+h);quad('led',[p(.16,a,4.1),p(.16,b,4.1),p(.3,b,4.75),p(.3,a,4.75)]);tube('blackp',p(.17,a,4.08),p(.31,a,4.77),.018,5);quad('blackp',[p(.36,a,4.75),p(.36,b,4.75),(x,y,z+5.15)])
    tube('blackp',(x,y,z+5.1),(x,y,z+5.45),.03,6);LAMPS.append((x,y,z+4.4));SOLID.append(((x-.7,y),(x+.7,y),.6))
    # railings outside number 27, and the wall in front of it
    fence_([(53.2,yo(53.2,1.0)),(57.6,yo(57.6,1.0))],1.0)
    lx,ly=146.5,yo(146.5,13.4);z=ground(lx,ly);tube('blackp',(lx,ly,z),(lx,ly,z+4.6),.06,8);box('blackp',lx-.55,lx+.55,ly-.05,ly+.05,z+3.1,z+4.3);
    for sg in (-1,1): letters('WHITE',.26,'goldp',(lx,ly+sg*.06,z+3.85),rotz=0 if sg<0 else math.pi,ext=.004,font='trebucbd.ttf');letters('LION',.26,'goldp',(lx,ly+sg*.06,z+3.45),rotz=0 if sg<0 else math.pi,ext=.004,font='trebucbd.ttf')
    # the beer garden: a low wall and benches
    wall_([(148.5,yo(148.5,14.9)),(160,yo(160,14.9))],.45)
    for x,o in ((150.5,19),(154,19.2),(157.5,19)): y=yo(x,o);frame(x,y,-.4,ground(x,y));picnic(0,0);unframe();SOLID.append(((x-.8,y),(x+.8,y),.75))
    # the hipped roof of the old bank, with its deep eaves
    z=BY_[552758654]['lo']+(gz(-18.1)+.12-(BY_[552758654]['lo']-Z0))-Z0+8.5;ax=Vector((12.4,-1.35,0)).normalized();ay=Vector((.105,.9945,0));o_=Vector((-24.25,.9,0));q=lambda a,b,h:tuple(o_+ax*a+ay*b)[:2]+(z+h,)
    e=.55;A,B_,C_,D_=q(-e,-e,0),q(12.4+e,-e,0),q(12.4+e,10.2+e,0),q(-e,10.2+e,0);R_1,R_2=q(5.2,5.1,2.6),q(7.2,5.1,2.6)
    quad('slate',[A,B_,R_2,R_1]);quad('slate',[B_,C_,R_2]);quad('slate',[C_,D_,R_1,R_2]);quad('slate',[D_,A,R_1]);quad('quoin',[A,D_,C_,B_])
    for a,b in ((A,B_),(B_,C_),(C_,D_),(D_,A)): tube('blackp',a,b,.07,6)
def christmas():   # a guess: only the pubs, the co-op and the shops with a sign
    string((552758649,13.6),[(.2,.25,7.55),(3.6,.25,7.55),(7,.25,7.55),(10.5,.25,7.55)],.32,.045,.14);string((552758655,-54.3),[(.4,.42,5.15),(4.3,.42,5.15),(8.3,.42,5.15),(13.3,.42,5.15),(18,.42,5.15),(22.6,.42,5.15)],.32,.045,.14)
    # the Merry Christmas frame on the end wall of the row opposite Millgate
    global XF,XFM
    e=EDGE[(5527586592,(-102.0,-17.3))];(ox,oy),(ux,uy)=e['o'],e['ux'];b=e['base'];XF=lambda p:(ox+ux*p[0]-uy*p[1],oy+uy*p[0]+ux*p[1],b+p[2]);XFM=Matrix(((ux,-uy,0,ox),(uy,ux,0,oy),(0,0,1,b),(0,0,0,1)))
    for p,q in (((1.9,2.2),(5.5,2.2)),((5.5,2.2),(5.5,3.4)),((5.5,3.4),(1.9,3.4)),((1.9,3.4),(1.9,2.2))): [bulb(Vector(XF((p[0]+(q[0]-p[0])*k/14,-.1,p[1]+(q[1]-p[1])*k/14))),.035) for k in range(14)]
    words('MERRY',2.3,5.1,2.85,3.35,'bulb','georgiai.ttf',.85,-.1);words('CHRISTMAS',2.1,5.3,2.25,2.75,'bulb','georgiai.ttf',.85,-.1);XF=XFM=None
    string((552758660,-80.7),[(.3,.25,5.75),(5.4,.25,5.75),(10.6,.25,5.75),(15.6,.25,5.75)],.32,.045,.14);string((4062074751,(131.3,-69.0)),[(.1,.2,2.95),(3.0,.2,2.95),(6.1,.2,2.95)],.3,.045,.1);string((5527586533,-.9),[(.4,.36,3.85),(5.8,.36,3.85),(11.5,.36,3.85)],.3,.042,.1)
