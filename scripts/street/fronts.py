# Every street front, measured off the flattened reference photographs. x in metres from the left as you face it, z above the pavement.
from mathutils import Matrix
def mk(n,c,rough=.5,**k):
    if n not in Mt: Mt[n]=mat(n,c,.72 if n in('blackp','navy','dgrey','royal') else rough,**k)
    return n
for n,c in dict(navy=(.012,.025,.08),royal=(.008,.02,.20),teald=(.008,.062,.088),dgrey=(.05,.052,.056),mgrey=(.16,.165,.17),lgrey=(.50,.51,.51),orange=(.62,.085,.008),yell=(.68,.42,.02),brown=(.13,.035,.022),maroon=(.10,.015,.02),bgreen=(.01,.065,.04),cgreen=(.015,.20,.13),sage=(.09,.135,.10),purple=(.075,.008,.085),goldp=(.62,.36,.03),postred=(.55,.02,.02),sky=(.05,.20,.40),blackp=(.01,.01,.011),bmetal=(.02,.022,.025),fence=(.33,.17,.07),leafy=(.05,.09,.025)).items(): mk(n,c,noise=.15)
def G_(k,v): globals()[k]=v
def stock_(x0,x1,y,z,hm):   # shelf goods: only the faces you can see from the pavement
    x=x0
    while x<x1-.12:
        c=random.choice(['brown','paper','teald','wood','bgreen','goldp','dgrey','maroon','curt','lgrey','postred']);l=random.choice(['paper','goldp','wood','grey']);w=random.uniform(.09,.2);h=random.uniform(.14,hm)
        for k in range(random.randint(1,4)):
            if x+w>x1: break
            quad(c,[(x+.004,y,z),(x+w-.004,y,z),(x+w-.004,y,z+h),(x+.004,y,z+h)]);quad(l,[(x+w*.2,y-.004,z+h*.4),(x+w*.8,y-.004,z+h*.4),(x+w*.8,y-.004,z+h*.75),(x+w*.2,y-.004,z+h*.75)]);x+=w
        x+=random.uniform(0,.04)
def letters(s,size,m,pos,**k):
    k['ext']=0;ob=text(s,size,m,pos,**k);ob.data.bevel_depth=0;ob.data.resolution_u=2;return ob
def flat(x0,x1,z0,z1,sur='lintel',sash='wframe',y=0,sw=.14):   # a window on the face of the wall, for gables and dormers
    if sur: box(sur,x0-sw,x1+sw,y-.03,y+.02,z0-.12,z1+sw)
    G_('TAG',random.randint(20,255));quad('inner',[(x0,y-.034,z0),(x1,y-.034,z0),(x1,y-.034,z1),(x0,y-.034,z1)]);quad('glass',[(x0,y-.04,z0),(x1,y-.04,z0),(x1,y-.04,z1),(x0,y-.04,z1)]);G_('TAG',0)
    for a,b,c,d in ((x0,x0+.05,z0,z1),(x1-.05,x1,z0,z1),(x0,x1,z0,z0+.05),(x0,x1,z1-.05,z1),(x0,x1,(z0+z1)/2-.02,(z0+z1)/2+.02)): box(sash,a,b,y-.055,y-.03,c,d)
def disc(m,x,z,r0,r1,y,a0=0,a1=360,n=20,asp=1):
    p=lambda r,t:(x+r*math.cos(t),y,z+r*asp*math.sin(t))
    for i in range(n):
        t,u=math.radians(a0+(a1-a0)*i/n),math.radians(a0+(a1-a0)*(i+1)/n)
        quad(m,[p(r0,t),p(r1,t),p(r1,u),p(r0,u)] if r0>0 else [(x,y,z),p(r1,t),p(r1,u)])
def arch(x0,x1,z,sur,sash='wframe',tag=None):   # the round head over an opening
    c,r=(x0+x1)/2,(x1-x0)/2;G_('TAG',tag or random.randint(20,255));disc('inner',c,z,0,r,-.02,0,180,10);disc('glass',c,z,0,r,-.03,0,180,10);G_('TAG',0);disc(sur,c,z,r,r+.2,-.05,0,180,12);disc(sash,c,z,r-.05,r,-.045,0,180,12);box(sash,c-.02,c+.02,-.045,-.03,z,z+r)
def words(s,x0,x1,z0,z1,m,font='trebucbd.ttf',k=.62,y=-.17,al='CENTER'):
    h=(z1-z0)*k;h=min(h,(x1-x0)*.88/(.60*max(1,len(s))));letters(s,h*1.25,m,((x0+x1)/2 if al=='CENTER' else x0+.1,y,(z0+z1)/2),ext=.008,font=font,align=al)
def sign(x0,x1,z0,z1,col,s=None,tc='paper',font='trebucbd.ttf',sub=None,d=.15,k=.62):
    box(col,x0,x1,-d,0,z0,z1);h=z1-z0
    if s: words(s,x0,x1,z0+(h*.34 if sub else 0),z1,tc,font,k,-d-.008)
    if sub: words(sub,x0,x1,z0,z0+h*.38,tc,'trebuc.ttf',.55,-d-.008)
def door(x0,x1,z0,z1,col,sur=None,glass=False):
    if sur:
        for a,b,c,d in ((x0-.2,x0,z0,z1),(x1,x1+.2,z0,z1),(x0-.2,x1+.2,z1,z1+.24)): box(sur,a,b,-.04,.16,c,d)
    box(col,x0,x1,.14,.2,z0,z1);w=x1-x0
    if glass: G_('TAG',SHT);quad('inner',[(x0+.12,.135,z0+.9),(x1-.12,.135,z0+.9),(x1-.12,.135,z1-.12),(x0+.12,.135,z1-.12)]);G_('TAG',0);quad('glass',[(x0+.12,.13,z0+.9),(x1-.12,.13,z0+.9),(x1-.12,.13,z1-.12),(x0+.12,.13,z1-.12)])
    else:
        for i in (0,1):
            for a,b in ((.12,.42),(.5,.93)): box('bmetal' if col in('blackp','navy','dgrey') else col,x0+w*(.12+.42*i),x0+w*(.46+.42*i),.12,.14,z0+(z1-z0)*a,z0+(z1-z0)*b)
    box('gold',x1-.14,x1-.1,.08,.13,z0+.95,z0+1.15);box('kerb',x0-.15,x1+.15,-.25,.2,z0-.18,z0)
def shop(x0,x1,z1,fr,parts,riser=.55,rm=None,stock='goods',z0=0):   # one timber shopfront: glazed bays, doors, lit room behind
    rm=rm or fr
    for k,a,b in parts:
        if k=='w':
            box(rm,a,b,.02,.14,z0,z0+riser);box(fr,a,b,-.05,.14,z0+riser,z0+riser+.07);quad('glass',[(a,.08,z0+riser),(b,.08,z0+riser),(b,.08,z1),(a,.08,z1)]);n=max(1,round((b-a)/1.5))
            for i in range(n+1): x=a+(b-a)*i/n;box(fr,x-.045,x+.045,.0,.13,z0+riser,z1)
            box(fr,a,b,.0,.13,z1-.1,z1)
            if stock=='goods' and b-a>.7:
                G_('TAG',SHT);box('white',a,b,.35,.8,z0+riser-.05,z0+riser);stock_(a+.06,b-.06,.4,z0+riser,.42);box('white',a+SKEW[0],b-SKEW[1],.85,1.15,z0+riser+.75,z0+riser+.78);stock_(a+.06+SKEW[0],b-.06-SKEW[1],.9,z0+riser+.78,.3);G_('TAG',0)
            if stock is None and b-a>.9: dine(a,b,z0,z1)
            if stock=='cards':   # property and holiday cards hung in the window
                G_('TAG',SHT);xx=a+.18
                while xx<b-.45:
                    for zz in range(3): z_=z0+riser+.25+zz*.5;quad('paper',[(xx,.16,z_),(xx+.32,.16,z_),(xx+.32,.16,z_+.4),(xx,.16,z_+.4)]);quad(random.choice(['wood','leafy','sky','lgrey']),[(xx+.03,.155,z_+.17),(xx+.29,.155,z_+.17),(xx+.29,.155,z_+.37),(xx+.03,.155,z_+.37)])
                    xx+=.42
                G_('TAG',0)
            if stock=='dress':
                G_('TAG',SHT)
                for i in range(max(1,int((b-a)/1.2))):
                    x=a+.6+i*1.2
                    for j in range(10): t,u=j*math.pi/5,(j+1)*math.pi/5;quad('paper',[(x+.42*math.cos(t),.8+.3*math.sin(t),z0+riser),(x+.42*math.cos(u),.8+.3*math.sin(u),z0+riser),(x+.1*math.cos(u),.8+.08*math.sin(u),z0+riser+1.05),(x+.1*math.cos(t),.8+.08*math.sin(t),z0+riser+1.05)])
                    tube('paper',(x,.8,z0+riser+1.0),(x,.8,z0+riser+1.4),.12,10);tube('paper',(x,.8,z0+riser+1.4),(x,.8,z0+riser+1.52),.045,8)
                G_('TAG',0)
        elif k=='d': door(a+.05,b-.05,z0+.05,min(z1,z0+2.2),fr,None,True);box(fr,a,b,.0,.16,min(z1,z0+2.2),z1)
        elif k=='p': box(fr,a,b,-.06,.14,z0,z1);box(fr,a+.05,b-.05,-.08,-.06,z0+.15,z1-.15)
        elif k=='s':
            z=z0+.05
            while z<z1: box('mgrey',a,b,.05,.1,z,z+.09);z+=.105
    G_('TAG',SHT);dp=1.5;a,b=x0+SKEW[0],x1-SKEW[1];quad('inner',[(a,dp,z0),(b,dp,z0),(b,dp,z1+.1),(a,dp,z1+.1)]);quad('inner',[(x0,.16,z0),(a,dp,z0),(a,dp,z1),(x0,.16,z1)]);quad('inner',[(x1,.16,z0),(b,dp,z0),(b,dp,z1),(x1,.16,z1)]);quad('inner',[(x0,.16,z1),(x1,.16,z1),(b,dp,z1),(a,dp,z1)]);quad('wood',[(x0,.16,z0+.02),(x1,.16,z0+.02),(b,dp,z0+.02),(a,dp,z0+.02)]);G_('TAG',0)
SKEW=(.05,.05)
def dine(a,b,z0,z1,y=.55):
    G_('TAG',SHT);x=a+.35+random.random()*.3
    while x<b-.3:
        yy=y+random.random()*.35;box('fence',x-.3,x+.3,yy,yy+.03,z0+.72,z0+.76);quad('blackp',[(x-.03,yy,z0),(x+.03,yy,z0),(x+.03,yy,z0+.72),(x-.03,yy,z0+.72)]);quad('paper',[(x-.05,yy-.01,z0+.76),(x+.03,yy-.01,z0+.76),(x+.03,yy-.01,z0+.88),(x-.05,yy-.01,z0+.88)])
        for s in (-.45,.45): quad('blackp',[(x+s-.17,yy+.1,z0+.4),(x+s+.17,yy+.1,z0+.4),(x+s+.15,yy+.1,z0+.95),(x+s-.15,yy+.1,z0+.95)])
        zl=min(z1-.35,z0+1.95);quad('blackp',[(x-.006,yy,zl+.16),(x+.006,yy,zl+.16),(x+.006,yy,z1+.05),(x-.006,yy,z1+.05)]);quad('curt',[(x-.13,yy,zl),(x+.13,yy,zl),(x+.07,yy,zl+.17),(x-.07,yy,zl+.17)]);x+=random.uniform(1.15,1.5)
    zp=z0+1.25;x=a+.3
    while x<b-.5: w=random.uniform(.3,.6);quad(random.choice(('wood','dgrey','teald','brown')),[(x,1.4,zp),(x+w,1.4,zp),(x+w,1.4,zp+.5),(x,1.4,zp+.5)]);x+=w+random.uniform(.3,.9)
    G_('TAG',0)
def rail(x0,x1,d,z,h,m='bmetal',gap=.13):
    for zz in (z+.12,z+h-.04): box(m,x0,x1,-d-.015,-d+.015,zz,zz+.03)
    x=x0
    while x<=x1: tube(m,(x,-d,z),(x,-d,z+h),.011,4);x+=gap
    x=x0
    while x<=x1+.01: box(m,x-.03,x+.03,-d-.03,-d+.03,z,z+h+.08);x+=max(1.5,(x1-x0)/max(1,round((x1-x0)/2)))
def picket(x0,x1,d,h,m='wframe'):
    x=x0
    while x<x1: box(m,x,x+.08,-d-.02,-d,.08,h+random.uniform(-.04,.04));x+=.14
    for z in (.3,h-.25): box(m,x0,x1,-d,-d+.03,z,z+.06)
def lowwall(x0,x1,d,h,m='dark',cap='kerb'):
    quad(m,[(x0,-d-.3,-.8),(x1,-d-.3,-.8),(x1,-d-.3,h),(x0,-d-.3,h)]);quad(m,[(x1,-d,-.8),(x0,-d,-.8),(x0,-d,h),(x1,-d,h)]);box(cap,x0-.03,x1+.03,-d-.34,-d+.04,h,h+.09)
    for x in (x0,x1): quad(m,[(x,-d-.3,-.8),(x,-d,-.8),(x,-d,h),(x,-d-.3,h)])
def hedge(x0,x1,d,z,h):
    x=x0
    while x<x1:
        for _ in range(64): c=Vector((x+random.uniform(0,.3),-d+random.uniform(-.28,.28),z+h*random.random()**.7));a=Vector([random.gauss(0,1) for _ in range(3)]).normalized()*.07;b=a.cross(Vector([random.gauss(0,1) for _ in range(3)])).normalized()*.07;quad('leafy',[c-a-b,c+a-b,c+a+b,c-a+b])
        x+=.3
def proj(x,z0,z1,w,col,s,tc='paper',font='trebucbd.ttf'):   # a sign standing out from the wall, read from both ways
    tube('iron',(x,0,z1+.05),(x,-w-.15,z1+.05),.018);box(col,x-.03,x+.03,-w-.12,-.12,z0,z1);h=min((z1-z0)*.7,w*.94/(.6*len(s)))
    for sg in (-1,1): letters(s,h*1.2,tc,(x+sg*.034,-w/2-.12,(z0+z1)/2),rotz=math.radians(90*sg),ext=.004,font=font)
def banner(x,z0,z1,w,m1,m2): box('iron',x-.02,x+.02,-w-.1,0,z1,z1+.03);box(m1,x-.01,x+.01,-w-.08,-.08,(z0+z1)/2,z1);box(m2,x-.01,x+.01,-w-.08,-.08,z0,(z0+z1)/2)
def W1(x0,x1,z0,z1,n=1,s='lintel',f='wframe',t=.45,**k): return ('win',(x0,x1,z0,z1,n),dict(sur=s,sash=f,transom=t,**k))
def AW(x0,x1,z0,z1,s='quoin',f='wframe',**k): return ('awin',(x0,x1,z0,z1,1),dict(sur=s,sash=f,transom=.4,**k))
def DR(x0,x1,z0,z1,c,s=None,g=False,a=False): return ('door',(x0,x1,z0,z1),c,s,g,a)
def SH(x0,x1,z1,fr,parts,**k): return ('shop',(x0,x1,k.get('z0',0),z1),fr,parts,k)
do=lambda f,*a,**k:('do',f,a,k)
def dormer(xc,hw,zp,win=True):
    def f(top,m):
        quad(m,[(xc-hw,-.02,top-.05),(xc+hw,-.02,top-.05),(xc,-.02,zp)]);
        for s in (-1,1): a=(xc+s*(hw+.18),-.18,top-.25);b=(xc,-.18,zp+.12);quad('slate',[a,b,(b[0],3.2,b[2]),(a[0],3.2,a[2])]);tube('kerb',(xc+s*(hw+.1),-.1,top-.14),(xc,-.1,zp+.06),.07,6)
        if win: flat(xc-.28,xc+.28,top+.15,top+.15+min(1.2,(zp-top)*.55),y=-.02)
    return ('top',f)
def brackets(top,m):
    x=.4
    while x<LEN-.2:
        for o in (0,.22): box('lintel',x+o,x+o+.09,-.24,0,top-.26,top-.08)
        x+=1.35
def bollards(xs):   # just inside the kerb, following the bend
    for x in xs:
        y=0;w=XF((x,y,0))
        while -(w[1]+yc(w[0]))>12.75 and y>-20: y-=.1;w=XF((x,y,0))
        z=gz(w[0])+.12-XF((0,0,0))[2];box('lintel',x,x+.38,y,y+.38,z,z+.95)
SHT=3;FR={};OV_={};PUBS={317108261,317108262,943664522,953460425,703312978,942854217,973485627,949218992,703312975,939795609,947510729}
def F(i,x,m,*el,**k): FR[(i,x)]=(m,el,k)
gx=lambda *a:[W1(*q) for q in a]
# ---- far side, north end to south
F(942855982,-229.3,'buff',*[W1(x,x+.8,3.2,4.4,1,'lintel','bgreen',.4,bars=1) for x in (1.6,3.7,5.7,7.6,9.6,11.3)],SH(1.7,4.8,2.2,'bgreen',[('w',1.7,3.7),('d',3.7,4.8)],riser=.3),SH(5.8,8.7,2.2,'bgreen',[('d',5.8,6.9),('w',6.9,8.7)],riser=.3),SH(9.9,12.2,2.2,'bgreen',[('w',9.9,12.2)],riser=.3),do(sign,1.7,4.8,2.25,2.55,'sage'),do(sign,5.8,8.7,2.25,2.55,'dgrey'),do(sign,9.9,12.2,2.25,2.55,'dgrey'),do(box,'slate',.3,18.6,-2.3,.0,2.72,2.8),*[do(tube,'bmetal',(x,-2.2,0),(x,-2.2,2.75),.05,8) for x in (.5,3.6,6.7,9.8,12.9,16,18.4)],do(box,'kerb',0,12.6,-.08,0,6.0,6.18),W1(14,15.2,7.4,8.1,1,'lintel','bgreen',0),do(bollards,(3,5.6,8.2,10.8,13.4,16)))
F(939795610,-199.7,'ashlar',W1(1.5,2.1,4.7,5.8,1,'quoin'),do(box,'navy',2.35,2.95,-.75,-.25,4.0,4.55),do(words,'POLICE',2.35,2.95,4.1,4.45,'paper',y=-.76),do(tube,'iron',(2.65,0,3.9),(2.65,-.5,3.98),.02),DR(1.0,2.6,.05,2.2,'dgrey','quoin'))
F(939795610,-195.2,'ashlar',*[W1(x,x+.6,4.1,5.1,1,'quoin') for x in (.4,2.0,3.6)],W1(.3,1.2,1.4,2.5,2,'quoin'),W1(1.9,2.9,1.4,2.5,2,'quoin'),W1(4.4,5.1,1.4,2.5,1,'quoin'),do(sign,3.4,4.1,1.4,2.6,'paper'),do(sign,3.4,4.1,2.1,2.6,'navy','POLICE',d=.16),do(rail,0,5.6,1.6,0,1.25))
F(939795609,-189.9,'dark',*[W1(x,x+.8,4.0,5.5) for x in (1.2,3.3,6.0,8.8,12.6)],do(sign,.2,13.8,3.0,3.65,'bgreen'),*[do(words,'salt',x,x+1.6,3.02,3.62,'goldp','georgiab.ttf',.8,-.16) for x in (1.2,5.6,10.2)],DR(6.1,7.0,.35,2.6,'blackp','bgreen'),W1(2.6,4.3,1.1,2.6,2,'lintel','bgreen',0),W1(8.4,10.2,1.1,2.6,2,'lintel','bgreen',0),W1(11.6,13.2,1.1,2.6,2,'lintel','bgreen',0),*[do(banner,x,3.95,5.5,.9,'bgreen',m) for x,m in ((2.3,'sky'),(8.0,'orange'),(13.2,'purple'))],do(box,'bgreen',7.6,13.8,-1.5,-1.0,0,.5),do(hedge,7.7,13.6,1.25,.45,.4))
F(939795608,-175.6,'dark',*[W1(x,x+.9,4.3,5.7) for x in (1.2,4.2,7.0)],do(banner,3.4,4.1,5.7,.9,'orange','purple'),SH(1.0,4.4,2.5,'dgrey',[('w',1.0,3.3),('d',3.3,4.4)],stock=None,riser=.6),SH(5.4,8.6,2.5,'dgrey',[('w',5.4,8.6)],riser=.6),do(sign,.8,8.8,2.6,3.2,'blackp'))
F(703312975,-162.2,'dark',W1(5.2,6.2,3.8,5.3,1,'white','wframe',.4),W1(3.2,5.5,.8,2.5,2,'white','wframe',.5),do(sign,2.7,6.9,2.75,3.35,'lgrey','Shalimar','purple','georgiai.ttf'))
F(942885926,-110.4,'buff',W1(2.2,3.0,4.2,5.7,1,'quoin','sky',.5),do(sign,.1,5.2,3.05,3.95,'paper','J.W BUCKLEY LTD','royal',sub='BAKERS & CONFECTIONERS'),SH(.15,5.1,3.0,'royal',[('w',.3,3.1),('d',3.1,4.2),('p',4.2,5.1)],riser=.7),('top',brackets))
F(942885927,-105.6,'buff',W1(.7,1.5,4.0,5.6,1,'quoin'),W1(1.65,2.45,4.0,5.6,1,'quoin'),do(sign,.1,4.4,2.95,3.6,'teald','ALEXANDER NICHOLAS'),SH(.3,4.2,2.9,'teald',[('w',.3,2.9),('d',2.9,4.0)],stock=None,riser=.5),('top',brackets))
F(942885925,-101.3,'buff',W1(.8,1.6,4.0,5.6,1,'quoin'),W1(1.75,2.55,4.0,5.6,1,'quoin'),do(sign,.3,4.2,3.0,3.6,'lgrey'),do(words,'Finesse',.4,2.2,3.0,3.6,'dgrey','georgiai.ttf',.8,-.16),do(words,'Beauty & Holistic Salon',2.2,4.1,3.0,3.6,'dgrey',y=-.16),W1(.6,2.5,.65,2.5,1,'quoin','wframe',.25,lit=True),('door',(3.1,3.9,.1,2.2),'wframe','quoin',False,True),('top',brackets))
F(942885924,-97,'dark',W1(1.0,2.3,4.0,5.7,2,'lintel'),W1(4.2,5.4,4.0,5.7,2,'lintel'),W1(.9,2.4,.5,2.6,1,'quoin','bgreen',0,lit=True),do(sign,.8,2.5,2.62,2.85,'paper'),('door',(3.0,3.9,.1,2.2),'bgreen','quoin',True,True),do(sign,4.1,5.7,2.6,3.2,'yell',"Wilberry's Café",'blackp','georgiai.ttf'),dormer(1.6,1.15,8.6),dormer(4.8,1.15,8.6),('top',brackets))
F(942885923,-91.1,'dark',W1(.8,1.6,4.0,5.7,1,'quoin'),W1(1.75,2.55,4.0,5.7,1,'quoin'),do(sign,.05,4.6,2.8,3.5,'teald'),do(words,'Wild',.4,1.7,2.8,3.5,'paper','georgiai.ttf',.9,-.16),do(words,'STRAWBERRY',1.6,4.3,2.8,3.5,'paper','trebuc.ttf',.6,-.16),SH(.1,4.6,2.75,'teald',[('w',.15,1.5),('d',1.5,2.6),('p',2.6,3.6),('p',3.6,4.55)],riser=.6),dormer(1.7,1.2,8.6),('top',brackets))
F(942885922,-86.7,'buff',W1(.7,1.45,4.1,5.8,1,'royal'),W1(1.6,2.35,4.1,5.8,1,'royal'),do(sign,.05,4.7,2.95,3.45,'royal','RYDER & DUTTON'),SH(.1,4.7,2.9,'royal',[('w',.2,2.3),('p',2.3,2.9),('d',2.9,3.9),('p',3.9,4.65)],stock='cards',riser=.6),('top',brackets))
F(942885921,-82.2,'buff',W1(.9,1.75,4.1,5.9,1,'white','brown'),W1(1.9,2.75,4.1,5.9,1,'white','brown'),do(sign,.5,4.6,3.0,3.55,'orange','GOLDEN DRAGON','yell',sub='FISH & CHIPS · CHINESE MEALS TO TAKE AWAY'),SH(.7,4.0,2.95,'brown',[('d',.8,1.9),('w',1.9,3.9)],stock=None,riser=.35,rm='white'),*[do(box,'white',4.05,4.05+(.4 if i%2 else .25),-.03,.02,.1+i*.32,.4+i*.32) for i in range(9)],('top',brackets))
F(947510729,-63.1,'buff',W1(1.2,3.2,5.4,7.0,2,'quoin','brown',0,sw=.2),W1(1.2,3.2,2.35,3.95,2,'quoin','brown',0,sw=.2),W1(5.5,6.3,5.4,6.9,1,'quoin','brown',0,sw=.2),DR(5.45,6.35,1.75,3.75,'navy','quoin'),do(box,'quoin',5.0,5.3,-.12,0,1.7,4.25),do(box,'quoin',6.5,6.77,-.12,0,1.7,4.25),do(box,'quoin',4.9,6.77,-.2,0,4.25,4.45),do(quad,'quoin',[(4.85,-.18,4.45),(6.77,-.18,4.45),(5.9,-.18,5.0)]),do(sign,5.4,6.4,3.82,4.2,'blackp','UPPERMILL','goldp','georgiab.ttf',sub='CONSERVATIVE CLUB',d=.05),do(lambda *a:lantern(*a),5.9,4.45),do(sign,3.9,4.55,3.7,4.35,'blackp',d=.04))   # one door, in the middle of a front that runs across both walls
F(947510729,-68.8,'buff',W1(1.7,3.9,5.4,7.0,2,'quoin','brown',0,sw=.2),W1(1.7,3.9,2.35,3.95,2,'quoin','brown',0,sw=.2),do(sign,.3,.95,3.7,4.35,'blackp',d=.04),do(sign,.25,1.15,3.15,3.5,'paper','FUNCTION ROOM','dgrey',d=.04),do(lambda *a:awning(*a),1.4,4.2,4.35,.8,'lgrey'))
F(947510729,(-69.05,-33.75),'buff',DR(.35,1.2,3.1,5.1,'royal','quoin'),W1(1.75,2.75,3.7,4.95,1,'quoin','brown',.3,sw=.12),do(box,'kerb',0,1.4,-1.1,0,2.95,3.1),do(box,'dark',0,1.35,-1.05,0,-.3,2.95),do(rail,.05,1.4,1.05,3.1,1.0,'black'))   # the wing's upstairs door, reached by outside steps
F(942848796,-42.5,'dark',*[W1(x,x+.75,3.75,5.05) for x in (.8,3.1,5.0)],do(sign,.05,7.2,2.15,2.85,'paper'),do(words,'well',2.2,3.9,2.1,2.9,'teald','trebucbd.ttf',.95,-.16),do(words,'Pharmacy',4.0,5.4,2.2,2.8,'cgreen','trebuc.ttf',.6,-.16),SH(.2,7.1,2.1,'lgrey',[('p',.2,.5),('w',.5,3.0),('w',3.0,5.0),('d',5.0,6.0),('w',6.0,7.0)],riser=.3),do(proj,6.4,3.0,3.6,1.0,'paper','+','cgreen'))
F(942848795,-35.2,'dark',W1(.9,1.7,3.7,5.0),W1(2.9,3.6,3.7,5.0),do(sign,.1,4.3,2.2,2.75,'lgrey','ADELE HOWARTH-WINSTANLEY','dgrey',sub='BRIDE'),SH(.4,4.0,2.15,'dgrey',[('w',.4,1.5),('d',1.5,2.5),('w',2.5,4.0)],riser=.5,rm='dark',stock='dress'))
F(942848794,-30.8,'dark',W1(1.5,2.1,3.7,5.0),W1(3.3,4.0,3.7,5.0),do(sign,.7,4.1,2.3,2.8,'paper','CLOUD','mgrey','trebuc.ttf'),do(proj,1.0,3.0,3.55,.9,'lgrey','CLOUD','mgrey'),SH(.9,4.1,2.25,'lgrey',[('d',1.0,2.1),('w',2.3,4.0)],stock=None,riser=.4,rm='dark'))
F(938854376,-26,'dark',W1(2.3,3.0,3.8,5.1),do(sign,.05,3.7,2.35,2.8,'paper','bridges','mgrey','trebucbd.ttf'),SH(.15,3.5,2.3,'lgrey',[('w',.2,1.6),('d',2.2,3.1)],stock='cards',riser=.4,rm='dark'))
F(938855855,-14.4,'buff',W1(.6,1.6,3.95,5.9,1,'quoin','blackp'),W1(3.6,4.6,3.95,5.9,1,'quoin','blackp'),do(sign,.05,5.9,3.05,3.65,'purple'),do(words,'20-20 Saddleworth',.3,4.2,3.05,3.65,'paper',y=-.16),*[do(disc,'paper',x,3.35,.14,.22,-.165) for x in (4.75,5.2)],W1(.6,1.7,.8,2.6,1,'quoin','blackp',.3,lit=True),W1(3.5,4.7,.8,2.6,1,'quoin','blackp',.3,lit=True),DR(2.2,3.0,.05,2.3,'blackp','quoin',True),do(banner,5.4,3.9,5.6,.6,'purple','paper'),*[do(box,'quoin',5.98-(.45 if i%2 else .3),5.99,-.02,.0,i*.34,.32+i*.34) for i in range(22)])
F(942850237,-6.3,'buff',W1(.3,1.2,3.6,5.3,1,'quoin','blackp'),W1(2.6,3.5,3.6,5.3,1,'quoin','blackp'),do(sign,.1,1.9,2.75,3.35,'dgrey','MATTHEWS','paper','trebuc.ttf'),W1(.3,1.6,.7,2.5,1,'quoin','blackp',.3,lit=True),('door',(2.6,3.5,.1,2.1),'blackp','quoin',False,True))
F(942850242,1.6,'ashlar',*[W1(x,x+.9,4.95,6.9,1,'quoin','wframe',.45,sw=.22) for x in (2.6,6.7,9.0,15.3)],*[AW(x,x+1.05,1.0,2.7,'quoin','wframe',sw=.24) for x in (3.0,7.0)],*[W1(x,x+1.1,1.0,3.1,1,'quoin','wframe',.4,sw=.24) for x in (12.1,15.3)],('door',(9.3,10.3,.1,2.5),'bgreen','quoin',False,True),do(box,'quoin',0,18.7,-.14,0,4.35,4.6),do(box,'quoin',0,18.7,-.3,0,8.25,8.5),do(box,'quoin',0,18.7,-.1,0,.0,.7),do(box,'ashlar',11.0,13.4,-.8,0,4.9,7.3),do(box,'quoin',10.9,13.5,-.9,0,7.3,7.5),*[do(box,'quoin',11.0+i*.18,13.4-i*.18,-.8+i*.2,0,4.75-i*.18,4.93-i*.18) for i in range(4)],*[do(flat,x,x+.6,5.3,6.9,'quoin','wframe',-.8) for x in (11.35,12.45)],do(tube,'black',(5.6,-.1,0),(5.6,-.1,8.2),.06),do(tube,'black',(14.4,-.1,0),(14.4,-.1,8.2),.06))
F(1011640931,82.4,'buff',*[W1(x,x+w,4.1,5.6,1,'quoin') for x,w in ((1.3,.95),(6.3,1.0),(9.7,.8),(12.6,.9))],do(sign,.6,3.5,3.05,3.65,'navy','JBH'),do(sign,5.5,8.5,3.1,3.85,'blackp','ARIENTO','paper','georgia.ttf'),do(sign,11.4,14.2,3.05,3.75,'sage','HOPE'),W1(1.1,2.5,1.0,2.6,2,'quoin','wframe',.3),DR(3.2,4.0,.3,2.6,'wframe','quoin'),W1(6.2,7.3,.9,2.7,1,'quoin','wframe',.4),DR(8.9,9.8,.3,2.6,'blackp','quoin'),W1(11.8,13.6,.8,2.7,2,'quoin','wframe',.4),do(tube,'black',(4.9,-.1,0),(4.9,-.1,6.2),.05),do(picket,0,5.4,3.6,1.15),do(rail,8,14.2,3.6,0,1.2,'cgreen'))
F(1011640932,96.7,'dark',*[W1(x,x+w,4.2,5.6,1,'lintel') for x,w in ((2.6,.9),(4.9,.7),(7.2,1.0),(9.4,.8))],DR(4.8,5.8,.7,3.0,'cgreen','cgreen'),DR(9.3,10.2,.7,3.0,'cgreen','cgreen'),W1(2.4,4.0,1.0,2.95,1,'lgrey','wframe',0,lit=True),W1(6.8,8.4,1.0,2.95,1,'white','wframe',0,lit=True),do(sign,6.6,8.6,3.3,4.0,'cgreen','CAKE',sub='The Cake Kitchen'),do(lowwall,.3,10.4,3.2,.7),do(rail,.3,10.4,3.3,.7,.75))
F(1011640932,107,'dark',W1(3.6,4.4,4.1,5.4),do(sign,.4,5.1,2.5,3.1,'paper'),do(words,'age UK',1.6,4.0,2.5,3.1,'navy','trebucbd.ttf',.85,-.16),do(box,'postred',.4,1.3,-.16,0,2.5,3.1),do(box,'sky',4.4,5.1,-.16,0,2.5,3.1),SH(.5,5.0,2.45,'dgrey',[('w',.5,2.4),('d',2.4,3.4),('w',3.4,5.0)],riser=.5,rm='dark'),do(picket,2.9,5.1,1.8,1.2),do(box,'yell',.8,1.6,-1.5,-1.4,0,.9))
F(949525418,119.5,'dark',W1(.3,1.1,4.0,5.5),W1(4.2,5.0,4.0,5.5),do(sign,.1,5.6,2.75,3.15,'paper'),do(proj,1.5,3.5,4.4,1.1,'paper','K','postred'),W1(.4,1.9,.7,2.5,2,'quoin','wframe',.3,lit=True),W1(3.2,4.9,.7,2.6,2,'quoin','wframe',0,lit=True),DR(2.2,2.95,.1,2.3,'dgrey','quoin'))
F(949525417,125.2,'buff',W1(1.4,2.3,4.0,5.4,1,'quoin'),W1(4.3,5.3,4.0,5.4,1,'quoin'),DR(1.9,2.7,.35,2.5,'wframe','quoin'),W1(3.8,6.0,.7,2.5,2,'white','wframe',.5,bars=1,lit=True),do(sign,3.6,6.1,2.65,3.25,'paper','LUCY COBB','mgrey'),do(hedge,3.0,6.1,.5,.0,.6),do(box,'dark',3.0,6.1,-.7,-.3,0,.35))
F(183865894,138.5,'dark',*[AW(x,x+.32,3.4,5.6,'quoin','bmetal',sw=.06) for x in (4.0,4.5,5.0)],('door',(6.7,8.1,.1,2.6),'brown','quoin',False,True),do(sign,4.4,6.1,1.5,2.25,'postred','SACRED HEART','paper',sub='and St William of York',d=.08),do(disc,'sky',3.6,1.9,0,.22,-.03),do(box,'quoin',0,8.4,-.1,0,.9,1.0))
# ---- pub side, north end to south
F(942855629,-224.5,'buff',*[W1(x,x+.6,z,z+2,1,'quoin','wframe',.3,sw=.08) for x in (2.6,7.4,9.0,11.2,18.4,20.6,24.6,29.8,32.0,36.6,41.2,43.4) for z in (1.0,3.9,6.8)],*[do(box,'wframe',x,x+4.2,-.95,0,6.5,6.75) for x in (1.0,13.2,37.8)],*[do(box,'wframe',x,x+4.2,-.95,0,8.8,9.1) for x in (1.0,13.2,37.8)],*[do(flat,x+.15+i*1.02,x+1.05+i*1.02,6.8,8.75,None,'wframe',-.9) for x in (1.0,13.2,37.8) for i in range(4)],*[do(box,'wframe',x+i*4.1,x+.1+i*4.1,-.95,0,6.7,8.9) for x in (1.0,13.2,37.8) for i in (0,1)],*[do(rail,27,28.6,.5,z,1.1,'wframe') for z in (3.6,6.5)],*[do(flat,27.2,28.4,z,z+2,'quoin','wframe') for z in (3.7,6.6)],do(lowwall,0,45,3.6,.55,'buff'),do(rail,0,45,3.75,.6,.95),do(hedge,.5,19,3.0,.2,1.4),*[do(tube,'black',(x,-.09,0),(x,-.09,9.8),.05) for x in (10.4,23.6,34.8)])
F(985813381,-165.2,'dark',*[W1(x,x+.75,6.0,7.9,1,'lintel','blackp',.4) for x in (2.6,5.1,7.4)],*[do(box,'quoin',x-.15,x+2.5,-.7,0,4.75,5.0) for x in (1.4,6.3)],*[do(box,'dark',x,x+2.35,-.6,0,1.5,2.6) for x in (1.4,6.3)],*[do(flat,x+.12+i*1.15,x+1.05+i*1.15,2.65,4.7,None,'blackp',-.6) for x in (1.4,6.3) for i in (0,1)],('door',(5.15,5.95,1.6,3.9),'blackp','quoin',False,True),do(lowwall,0,9.5,6.6,.4),do(rail,0,9.5,6.7,.45,.95),do(hedge,.3,9,5.6,.0,.7))
F(703312978,-149,'ashlar',W1(2.6,3.9,5.3,7.0,2,'quoin'),W1(6.1,7.6,5.3,7.0,3,'quoin'),W1(9.7,10.9,5.3,7.0,2,'quoin'),do(sign,4.6,9.4,4.2,4.9,'blackp','THE COMMIE','goldp','georgiab.ttf'),*[do(disc,m,x,4.55,0,.2,-.17) for x,m in ((4.95,'paper'),(9.05,'postred'))],DR(6.4,7.3,1.4,3.7,'wframe','white',True),*[do(box,'kerb',6.05,7.65,-1.15+.32*k,0,.4,1.02+.18*k) for k in range(3)],W1(2.4,4.0,2.0,3.5,2,'quoin','wframe',.3,lit=True),W1(8.6,9.7,2.0,3.5,2,'quoin','wframe',.3,lit=True),W1(10.4,11.5,2.0,3.5,2,'quoin','wframe',.3,lit=True),do(box,'quoin',0,LEN_:=13.4,-.3,0,7.75,8.05),*[do(hedge,x,x+.6,.3,3.6,.4) for x in (5.2,8.0)],do(lowwall,.2,13,6.2,.9,'buff'),do(rail,.2,13,6.3,.95,1.2,'bgreen'))
for x_ in (-123.8,-121.6): F(703312977,x_,'buff',AW(.9,1.7,5.4,8.0,'quoin','bmetal'),AW(.9,1.7,1.6,3.6,'quoin','bmetal'))
F(942801391,-99.9,'buff',W1(.9,1.9,4.3,5.8,2,'quoin'),W1(3.2,4.2,4.3,5.8,2,'quoin'),W1(1.0,2.4,1.0,2.6,2,'quoin'),do(box,'white',5.0,7.3,-1.4,0,-.3,3.2),do(quad,'slate',[(4.85,-1.55,3.2),(7.4,-1.55,3.2),(7.4,0,4.1),(4.85,0,4.1)]),do(quad,'white',[(5.0,-1.4,3.2),(5.0,0,3.2),(5.0,0,4.0)]))
F(942801390,-91.8,'dark',W1(.8,1.7,4.7,6.3,1,'lintel'),W1(1.85,2.75,4.7,6.3,1,'lintel'),W1(.9,2.6,7.2,8.6,2,'lintel'),SH(.2,4.0,3.0,'maroon',[('w',.3,2.9),('d',2.9,3.9)],stock='cards',riser=.7,rm='quoin'),do(sign,.1,4.2,3.05,3.75,'blackp'),do(quad,'paper',[(.1,-1.0,3.45),(4.2,-1.0,3.45),(4.2,-.16,3.9),(.1,-.16,3.9)]))
F(938869023,-87.5,'dark',W1(1.0,1.7,4.7,6.3,1,'lintel'),W1(1.85,2.55,4.7,6.3,1,'lintel'),W1(1.0,1.7,7.3,8.7,1,'lintel'),W1(1.85,2.55,7.3,8.7,1,'lintel'),do(sign,.6,4.4,3.15,3.75,'bgreen','PAULS QUALITY MEATS','paper','georgiab.ttf'),SH(.8,4.4,3.1,'bgreen',[('w',.9,3.2),('d',3.3,4.3)],riser=.75,rm='dark'))
F(942130308,-72.8,'brick',W1(.8,2.5,4.1,5.5,1,'quoin','wframe',.3),do(disc,'quoin',7.0,5.4,.72,.92,-.04),do(disc,'inner',7.0,5.4,0,.72,-.03),do(disc,'glass',7.0,5.4,0,.72,-.035),do(box,'quoin',6.85,7.15,-.12,0,6.05,6.4),*[do(box,'quoin',4.6 if i%2 else 4.75,5.4 if i%2 else 5.25,-.05,0,4.05+i*.3,4.33+i*.3) for i in range(8)],do(sign,.3,4.5,2.7,3.95,'dgrey','BLUSH BOUTIQUE','paper','trebuc.ttf',k=.35),do(sign,4.5,8.4,2.7,3.95,'dgrey'),*[do(disc,'paper',6.4+.42*math.cos(a*math.pi/4),3.32+.3*math.sin(a*math.pi/4),.17,.22,-.165) for a in range(8)],SH(.4,8.3,2.65,'dgrey',[('w',.5,2.6),('d',2.6,3.7),('p',3.7,4.3),('s',4.4,6.3),('w',6.3,8.2)],riser=.4,stock='dress'))
F(942130309,-63.8,'brick',W1(2.5,3.5,5.4,7.0,1,'lintel'),W1(5.5,6.5,5.4,7.0,1,'lintel'),W1(.4,1.3,5.4,7.0,1,'lintel'),do(sign,.1,8.2,3.3,4.6,'dgrey'),do(words,'BLUSH BOUTIQUE',2,5,3.3,3.9,'paper','trebuc.ttf',.6,-.16),*[do(disc,'paper',3.5+.3*math.cos(a*math.pi/4),4.2+.22*math.sin(a*math.pi/4),.11,.15,-.165) for a in range(8)],SH(.2,1.5,3.2,'bmetal',[('w',.2,1.5)],riser=.8,rm='brick',stock='dress'),SH(2.6,7.9,3.2,'bmetal',[('p',2.6,2.9),('w',2.9,7.6),('p',7.6,7.9)],riser=.8,rm='brick',stock='dress'),do(box,'ashlar',9.9,12.5,-.05,0,0,7.6),*[do(flat,10.6,11.8,z,z+1.4,'quoin','wframe',-.05) for z in (3.3,5.8)],DR(8.8,9.7,.05,2.3,'fence'))
F(316893047,-49.6,'dark',*[W1(x,x+w,5.0,7.0,n,'dgrey','wframe',.5) for x,w,n in ((1.4,1.9,2),(6.4,1.0,1),(9.4,1.9,2),(14.2,1.9,2))],*[W1(x,x+w,7.75,9.0,n,'dgrey','wframe',.5) for x,w,n in ((1.4,1.9,2),(6.4,1.0,1),(9.4,1.9,2),(14.2,1.9,2))],do(sign,1.0,5.2,3.95,4.65,'goldp','veloce','paper','trebucbd.ttf',k=.8),W1(1.6,4.0,1.3,3.7,1,'dgrey','wframe',.0,lit=True),do(hedge,1.6,4.2,.35,1.0,.35),do(box,'bmetal',1.5,4.3,-.5,-.1,.85,1.1),DR(6.2,7.3,.4,3.2,'navy','dgrey'),*[do(box,'dgrey',a,b,-.05,0,.5+i*.4,.78+i*.4) for i in range(7) for a,b in ((5.75 if i%2 else 5.9,6.02),(7.48,7.75 if i%2 else 7.6))],do(proj,8.1,4.0,4.6,1.4,'blackp','HOPE'),W1(9.2,11.4,1.2,3.4,1,'dgrey','wframe',.0,lit=True),do(sign,9.0,11.8,3.7,4.3,'lgrey'),W1(13.8,16.0,1.2,3.4,1,'dgrey','wframe',.3,lit=True),*[do(box,'quoin',0,.5 if i%2 else .32,-.03,0,i*.36,.34+i*.36) for i in range(24)],do(rail,5.4,9,1.3,0,1.0))
F(316893047,-31.5,'flaky',W1(1.5,2.5,4.5,5.4,2,'white','wframe',0,sw=.08),W1(5.6,6.5,4.5,5.4,2,'white','wframe',.5,sw=.08,bars=1),W1(5.7,6.4,1.9,3.1,1,'white','wframe',.5,sw=.08),DR(1.4,2.3,.5,2.7,'blackp',None),do(box,'navy',2.8,3.9,-.05,0,1.6,2.6),do(box,'orange',2.9,3.6,-.055,0,1.75,2.3),do(box,'blackp',6.75,7.2,-.12,0,1.0,1.9),do(box,'kerb',1.2,2.6,-.8,0,-.3,.4),*[do(tube,'iron',(x,-1.1,0),(x,-1.1,.75),.02,5) for x in (3.2,3.6,4.2,4.6)],do(box,'iron',3.7,4.4,-1.5,-.9,.7,.73))
F(1011640935,30.4,'buff',*[W1(x,x+.85,4.25,6.0,1,'quoin','wframe',.35,bars=1,sw=.2) for x in (2.1,4.3,6.4,8.5)],do(box,'quoin',1.6,9.8,-.1,0,3.8,4.0),do(sign,.5,9.9,2.85,3.5,'dgrey'),do(words,'the DIY centre',3.2,7.2,2.85,3.5,'paper','trebucbd.ttf',.75,-.16),do(words,'Queen Anne Gallery',.7,3.0,2.85,3.5,'paper','georgiai.ttf',.6,-.16),do(sign,1.6,9.9,6.4,6.95,'lgrey','THE SADDLEWORTH BOUTIQUE','dgrey','trebuc.ttf'),SH(.7,9.8,2.8,'sage',[('w',.8,5.6),('d',5.6,6.8),('w',6.8,9.7)],riser=.45),do(disc,'quoin',5.3,8.4,.45,.8,-.07),do(disc,'inner',5.3,8.4,0,.45,-.05),do(disc,'glass',5.3,8.4,0,.45,-.06),do(box,'quoin',5.1,5.5,-.12,0,9.1,9.7),*[do(box,'quoin',x,x+.5,-.1,0,0,7.2) for x in (0,9.9)],do(words,'1914',4.6,6.0,9.75,10.25,'quoin','georgiab.ttf',.9,-.05))
F(1011640934,46.4,'buff',W1(2.0,2.9,3.55,4.75),W1(4.8,5.6,3.55,4.75),W1(7.9,8.9,3.55,4.75),W1(7.9,8.9,.85,2.3),DR(9.5,10.3,.05,2.2,'maroon','lintel'),SH(.4,6.0,2.5,'mgrey',[('p',.4,.7),('w',.7,2.6),('d',2.6,3.7),('w',3.7,5.7),('p',5.7,6.0)],stock=None,riser=.5),do(sign,.3,6.1,2.55,3.25,'mgrey','WEALTH MANAGEMENT','blackp'),do(tube,'black',(6.6,-.1,0),(6.6,-.1,5),.055),W1(11.4,12.6,1.0,2.9,2,'lintel','bmetal',0),W1(11.6,12.4,3.6,4.7,1,'lintel','bmetal',0),dormer(12.0,1.5,7.2))
F(1011640933,60.8,'dark',W1(.9,1.9,3.8,5.4),W1(3.9,4.9,3.8,5.4),do(sign,.1,6.0,2.7,3.2,'sage','CONSERVATORY' if 0 else None),DR(1.0,1.9,.05,2.25,'blackp','lintel'),W1(3.5,5.2,.8,2.4,2,'lintel','bmetal',.3,lit=True),do(proj,1.4,3.4,4.0,.9,'blackp','R'),dormer(4.0,1.2,8.2))
F(941728046,80.5,'dark',W1(1.0,1.9,3.9,5.3),W1(3.1,4.1,3.9,5.3),do(sign,2.4,5.1,2.85,3.5,'sage','OUR PLACE','paper','trebuc.ttf'),DR(2.3,3.1,.1,2.3,'mgrey','lintel',True),W1(3.5,4.8,.8,2.5,2,'lintel','wframe',.3,lit=True),W1(.6,1.6,.8,2.4),do(rail,0,3.4,2.0,0,1.2,'lgrey'),do(box,'sky',4.0,4.7,-2.1,-2.0,0,1.1))
F(941728047,85.7,'dark',W1(.4,1.3,3.9,5.3),W1(3.3,4.2,3.9,5.3),do(sign,1.9,5.4,2.8,3.5,'navy'),do(words,'FREEDOM TRAVEL',2.4,5.35,2.8,3.5,'paper','trebuc.ttf'),do(disc,'sky',1.9,3.15,0,.42,-.2),DR(.7,1.6,.1,2.3,'sky','lgrey'),SH(2.6,5.2,2.7,'lgrey',[('w',2.6,5.2)],stock='cards',riser=.7,rm='dark'),do(tube,'postred',(.25,-1.9,0),(.25,-1.9,1.45),.24,14),do(tube,'postred',(.25,-1.9,1.45),(.25,-1.9,1.55),.28,14),do(box,'blackp',.1,.4,-2.16,-2.1,1.15,1.2))
F(941728049,92.7,'dark',W1(1.5,2.4,3.5,4.7,1,'lintel','maroon'),W1(3.4,4.3,3.5,4.7,1,'lintel','wframe'),W1(5.5,6.5,3.5,4.7,1,'lintel','maroon'),SH(1.3,3.0,2.4,'maroon',[('w',1.3,3.0)],riser=.6,rm='dark'),do(sign,1.4,2.8,2.55,3.05,'lgrey'),DR(3.3,4.2,.2,2.4,'dgrey','dgrey',True),do(disc,'paper',3.9,3.0,0,.33,-.05,asp=.65),W1(5.4,6.7,.7,2.4,2,'lintel','maroon',.3,lit=True),do(lowwall,0,3.9,3.0,.9),do(lowwall,4.9,7.8,3.0,.9))
F(941728050,100.5,'dark',W1(.6,1.5,3.6,4.9,1,'quoin'),W1(2.7,3.9,3.6,4.9,1,'quoin'),do(proj,.4,3.2,3.7,.9,'postred','Post Office'),DR(.7,1.5,.3,2.3,'wframe','quoin'),W1(2.5,4.4,.8,2.4,2,'quoin','wframe',.3,lit=True),do(sign,2.4,4.5,2.5,2.75,'lgrey'),*[do(box,'fence',2.9+i*.16,3.04+i*.16,-2.6,-2.56,0,1.3) for i in range(14)],do(rail,0,2.6,2.6,0,1.1))
F(941728051,105.6,'buff',W1(.9,2.0,3.75,4.9,2,'quoin','navy',.4),W1(3.2,4.3,3.75,4.9,2,'quoin','navy',.4),W1(5.3,6.5,3.75,4.9,2,'quoin','navy',.4),do(sign,.5,7.2,2.9,3.45,'blackp'),do(words,'O’DONNELL',1.2,3.4,2.9,3.45,'paper','trebuc.ttf',.7),do(words,'SOLICITORS',3.95,6.2,2.9,3.45,'paper','trebuc.ttf',.7),*[do(disc,'sky',3.62+o,3.18,.11,.16,-.17) for o in (0,.12)],DR(3.2,4.2,.15,2.6,'navy','quoin',True),SH(5.0,6.9,2.7,'navy',[('w',5.0,6.9)],stock=None,riser=.8,rm='buff'),do(box,'blackp',1.9,2.6,-.05,0,1.5,1.9),do(box,'blackp',.3,7.3,-1.3,-.9,0,.4),do(hedge,.4,7.2,1.1,.35,.3))
F(953460426,119.1,'dark',*[AW(x,x+.55,3.3,5.0,'quoin','bmetal',sw=.08) for x in (1.6,2.38,3.16)],do(box,'quoin',1.3,4.0,-.14,0,3.0,3.18),do(disc,'quoin',2.65,6.6,.75,.95,-.06,0,180),do(lowwall,2.2,5.2,1.0,1.1,'buff'),do(box,'quoin',1.0,2.0,-1.6,-.7,0,1.6),do(quad,'quoin',[(.8,-1.8,1.6),(2.2,-1.8,1.6),(1.5,-1.15,2.1)]),do(sign,1.1,1.9,.9,1.4,'blackp','42','paper','georgia.ttf',d=1.62),do(hedge,2.4,5.1,1.2,1.05,.35),do(quad,'dgrey',[(2.2,-2.4,2.3),(5.2,-2.4,2.3),(4.4,-.3,2.9),(3.0,-.3,2.9)]))
F(953460426,124.4,'dark',*[AW(x,x+.9,4.3,5.7,'quoin','wframe') for x in (1.0,3.3,5.6,7.9)],*[AW(x,x+.9,.9,2.5,'quoin','wframe') for x in (1.0,3.3,5.6,7.9)],do(box,'quoin',0,9.2,-.1,0,3.75,3.95),do(lowwall,2.4,9.0,.9,.9,'buff'))
F(953460425,133.6,'dark',*[AW(x,x+.75,4.3,5.6,'quoin','wframe') for x in (1.0,3.6)],AW(1.0,1.75,.9,2.5,'quoin','wframe'),('door',(3.6,4.4,.2,2.4),'blackp','quoin',False,True),do(box,'quoin',0,5.3,-.1,0,3.7,3.95),do(lowwall,0,5.3,.8,.6),do(hedge,.1,3.3,.55,.4,1.3))
F(953460424,138.9,'dark',*[AW(x,x+.7,4.3,5.6,'quoin','wframe') for x in (.8,2.9,5.0)],AW(4.9,5.7,.9,2.5,'quoin','wframe'),AW(.8,1.5,.9,2.5,'quoin','wframe'),DR(2.8,3.6,.2,2.4,'navy','quoin'),do(box,'quoin',0,6.4,-.1,0,3.7,3.95),do(hedge,.2,2.6,.6,.0,1.5))
F(953460423,145.3,'dark',W1(1.2,1.9,4.3,5.7),W1(3.4,4.1,4.3,5.7),do(sign,.3,5.6,2.95,3.6,'blackp','KOBE','paper','georgiab.ttf'),SH(.5,5.4,2.9,'blackp',[('w',.5,2.1),('d',2.1,3.2),('w',3.2,5.4)],stock=None,riser=.5))

exec(compile(open(D+'/fronts2.py',encoding='utf8').read(),'fronts2','exec'),globals())
def outline(b,m):   # is this point on the outside wall of the building?
    ps=[loc(*q) for q in b['p']]
    for p,q in zip(ps,ps[1:]+ps[:1]):
        d=(q[0]-p[0],q[1]-p[1]);L2=d[0]**2+d[1]**2 or 1;t=max(0,min(1,((m[0]-p[0])*d[0]+(m[1]-p[1])*d[1])/L2))
        if math.hypot(m[0]-p[0]-t*d[0],m[1]-p[1]-t*d[1])<.2: return True
    return False
EDGE={}
def grab(b,r,P0,P1,za,zb):   # is this bit of wall on a front that has been measured?
    for (i,x0),v in FR.items():
        if i!=b['id']: continue
        e=EDGE.get((i,x0))
        if not e: continue
        s=[((q[0]-e['o'][0])*e['ux'][0]+(q[1]-e['o'][1])*e['ux'][1],(q[0]-e['o'][0])*-e['ux'][1]+(q[1]-e['o'][1])*e['ux'][0]) for q in (P0,P1)]
        mx_,my_=(s[0][0]+s[1][0])/2,(s[0][1]+s[1][1])/2
        if .3<my_<7 and 0<mx_<e['L'] and not outline(b,((P0[0]+P1[0])/2,(P0[1]+P1[1])/2)): return e.get('base',gz(e['o'][0]+e['ux'][0]*e['L']/2))+3.4
        if all(abs(t[1])<.12 and -.15<t[0]<e['L']+.15 for t in s):
            a,c=(s[0][0],za),(s[1][0],zb);e['seg'].append((a,c) if a[0]<c[0] else (c,a));return True
    return False
SHOPS=[]
def LITROOM(q): dine(q[0],q[1],0,q[3],.35) if 0 else None
def build():
    global XF,XFM,LEN,TAG,LITTAG,SKEW,SHT
    miss=[];LITTAG=3
    for key,(m,el,k) in FR.items():
        e=EDGE.get(key)
        if not e or not e['seg']: miss.append(key);continue
        ox,oy=e['o'];ux,uy=e['ux'];LEN=e['L'];cx,cy=ox+ux*LEN/2,oy+uy*LEN/2;mid=e.get('mid');base=e['base'] if mid else gz(cx)+.12
        SHT=LITTAG=1 if key[0] in PUBS or key==(316893047,(-30.5,8.5)) else 3
        XF=lambda p,ox=ox,oy=oy,ux=ux,uy=uy,base=base:(ox+ux*p[0]-uy*p[1],oy+uy*p[0]+ux*p[1],base+p[2]);XFM=Matrix(((ux,-uy,0,ox),(uy,ux,0,oy),(0,0,1,base),(0,0,0,1)))
        sk=[0,0];ps=[loc(*q) for q in e['b']['p']]
        for w_,(X_,sg) in enumerate(((0,1),(LEN,-1))):
            for p_,q_ in zip(ps,ps[1:]+ps[:1]):
                lp=[((t[0]-ox)*ux+(t[1]-oy)*uy,-(t[0]-ox)*uy+(t[1]-oy)*ux) for t in (p_,q_)]
                for m1,m2 in (lp,lp[::-1]):
                    if abs(m1[0]-X_)<.1 and abs(m1[1])<.1 and m2[1]>.5: sk[w_]=max(0,min(1.6,(m2[0]-m1[0])*sg/m2[1]*1.5))
        SKEW=(sk[0]+.05,sk[1]+.05)
        segs=[((max(0,a[0]),a[1]-base),(min(LEN,c[0]),c[1]-base)) for a,c in e['seg']];best=max(segs,key=lambda s:sum(q[1][0]-q[0][0] for q in segs if abs(min(q[0][1],q[1][1])-min(s[0][1],s[1][1]))<.8));top=min(best[0][1],best[1][1]);holes=[];el=list(el)
        for i,q in enumerate(el):
            if q[0] in('win','awin'):
                x0,x1,z0,z1,n=q[1];lim=top-.22-((x1-x0)/2+.2 if q[0]=='awin' else 0)
                if z1>lim: s=z1-lim;z1-=s;z0-=min(s,max(0,z0-3.3)) if z0>3.3 else 0
                if x1>LEN-.15: s=x1-LEN+.15;x0-=s;x1-=s
                el[i]=(q[0],(x0,x1,z0,z1,n),*q[2:])
                if z1-z0>.4 and x0>.05: holes.append((x0,x1,z0,z1))
                else: el[i]=('no',)
            elif q[0]=='door': holes.append(q[1])
            elif q[0]=='shop': x0,x1,z0,z1=q[1];holes.append((max(.02,x0),min(LEN-.02,x1),z0,z1))
        hs=[]
        for h in holes:
            if not any(h[0]<g[1]-.01 and h[1]>g[0]+.01 and h[2]<g[3]-.01 and h[3]>g[2]+.01 for g in hs): hs.append(h)
        lo=-3 if mid else -2.2 if min(gz(ox),gz(ox+ux*LEN))<base-1.5 else -1.5
        TAG=4;wall(m,0,LEN,lo,top,hs,rm='quoin' if m in('ashlar',) else None)
        for a,c in segs:
            if max(a[1],c[1])>top+.05: g_=[(a[0],0,top),(c[0],0,top)]+([(c[0],0,c[1])] if c[1]>top+.01 else [])+([(a[0],0,a[1])] if a[1]>top+.01 else []);quad(m,g_,[(p[0],p[2]) for p in g_])
        off=-(cy+yc(cx));gap=0 if mid else (off-13.6) if off>8.2 else (-.2-off);hi=max(q[1][3] for q in el if q[0]=='win') if any(q[0]=='win' for q in el) else 0;print(key,m,'L',round(LEN,1),'top',round(top,1),'hiwin',round(hi,1),'lo-base',round(e['b']['lo']-Z0-base,1),'setback',round(gap,1))
        for q in el:
            if q[0]=='shop' or (q[0]=='win' and q[2].get('lit')): SHOPS.append((Vector(XF(((q[1][0]+q[1][1])/2,-.12,1.9))),Vector((uy,-ux,0)),1.1 if q[0]=='shop' else .5,SHT))
        if gap>.25:
            n=max(1,int(LEN/1.5))
            for a in range(n):
                xa,xb=LEN*a/n,LEN*(a+1)/n;P4=[]
                for xx,yy in ((xa,-gap-.3),(xb,-gap-.3),(xb,0),(xa,0)): w_=XF((xx,yy,0));P4.append((xx,yy,gz(w_[0])+.115-base))
                quad('flag',P4)
        e['gap']=gap;TAG=0
        flatEave=max(max(a[1],c[1]) for a,c in segs)<top+.5
        for q in el:
            if q[0]=='win' and q[1][:4] in hs: window(*q[1],**({**q[2],'curtains':False} if q[2].get('lit') else q[2]))
            if q[0]=='win' and q[2].get('lit') and q[1][:4] in hs and q[1][1]-q[1][0]>1: LITROOM(q[1])
            elif q[0]=='awin' and q[1][:4] in hs: window(*q[1],**{**q[2],'curtains':False});arch(q[1][0],q[1][1],q[1][3],q[2]['sur'],q[2]['sash'])
            elif q[0]=='door' and q[1] in hs:
                door(*q[1],q[2],q[3],q[4])
                if q[5]: arch(q[1][0],q[1][1],q[1][3],q[3] or 'quoin',q[2])
            elif q[0]=='shop': shop(q[1][0],q[1][1],q[1][3],q[2],q[3],**q[4])
            elif q[0]=='do': q[1](*q[2],**q[3])
            elif q[0]=='top': q[1](top,m)
        if flatEave: gutter(0,LEN,top-.03);e['b']['id']==947510729 or tube('black',(LEN-.12,-.09,top),(LEN-.12,-.09,.05),.045,8)
        XF=None
    LITTAG=1;SHT=3;print('fronts built',len(FR)-len(miss),'missed',miss)

# ---------- roofs squared up to the wall they sit on; eaves corrected where the photographs show them higher
OV={**OV_,1011640934:(6.9,9.3),941728046:(8.3,11.8),985813381:(7.6,10.2)}
for b in W['b']:
    es=[k for k in FR if k[0]==b['id'] and not isinstance(k[1],tuple)]
    if not es: continue
    ps=[loc(*q) for q in b['p']];a_=None
    for i,(p,q) in enumerate(zip(ps,ps[1:]+ps[:1])):
        if abs(min(p[0],q[0])-es[0][1])<.08 and math.hypot(q[0]-p[0],q[1]-p[1])>2.5 and abs(q[0]-p[0])/math.hypot(q[0]-p[0],q[1]-p[1])>=.55: P1,P2=b['p'][i],b['p'][(i+1)%len(ps)];a_=math.atan2(P2[1]-P1[1],P2[0]-P1[0])
    if a_ is None: continue
    for r in b['r']:
        if b['id'] in OV and not r.get('flat'): e_,g_=OV[b['id']];r['eave']=max(r['eave'],b['lo']+e_);r['ridge']=max(r['ridge'],b['lo']+g_)
        if r.get('flat'):
            if b['id'] in OV: r['eave']=max(r['eave'],b['lo']+OV[b['id']][0])
            continue
        d=(r['a']-a_)%math.pi;t=0 if b['id']==942885926 or d<.45 or d>math.pi-.45 else math.pi/2 if abs(d-math.pi/2)<.45 else None
        if t is None: continue
        a2=a_+t;v=[-math.sin(a2)*x+math.cos(a2)*y for x,y in r['p']];r.update(a=a2,m=(min(v)+max(v))/2,half=(max(v)-min(v))/2)
def under(q):   # ground hidden below a forecourt
    for e in EDGE.values():
        if not e or e.get('gap',0)<.25: continue
        dx,dy=q[0]-e['o'][0],q[1]-e['o'][1];lx=dx*e['ux'][0]+dy*e['ux'][1];ly=-dx*e['ux'][1]+dy*e['ux'][0]
        if -4<lx<e['L']+4 and -e['gap']-2<ly<4: return True
    return False
RAWB=json.load(open('D:/GitHub/AIbility/saddleworth-whats-on/data-raw/overpass-basemap.json',encoding='utf8'))['elements'];GREEN=[]
def enll(la,lo): return ((lo+2.0055)*111320*math.cos(math.radians(53.5488))*.9996,(la-53.5488)*111290*.9996)
for x in RAWB:
    t=x.get('tags',{})
    if x.get('geometry') and (t.get('leisure') or t.get('natural')=='wood' or t.get('landuse')):
        p=[loc(*enll(g['lat'],g['lon'])) for g in x['geometry']]
        if any(-260<q[0]<180 and abs(q[1]+8)<120 for q in p): GREEN.append(p)
def green(x,y):
    if abs(y+yc(x)+8)>46 or x<-245 or x>245: return True
    for P_ in GREEN:
        c=False
        for (x1,y1),(x2,y2) in zip(P_,P_[1:]+P_[:1]):
            if (y1>y)!=(y2>y) and x<(x2-x1)*(y-y1)/(y2-y1)+x1: c=not c
        if c: return True
    return False
def lanes():
    for sd_ in W['side']:
        p=[loc(q[0],q[1]) for q in sd_['p']];w=2.3 if sd_['k'] in('unclassified','residential','service','tertiary') else 1.0;m='lane' if w>2 else 'flag'
        for a,c in zip(p,p[1:]):
            if min(abs(a[1]+yc(a[0])+6.7),abs(c[1]+yc(c[0])+6.7))<7.5 or 16<(a[0]+c[0])/2<30: continue
            d=Vector((c[0]-a[0],c[1]-a[1]));L=d.length
            if L<.1: continue
            n=Vector((-d.y,d.x))/L
            for m_,o0,o1,h in ((m,-w,w,.10),)+((('flag',-w-1.3,-w,.2),('flag',w,w+1.3,.2)) if w>2 else ()):
                quad(m_,[(q[0]+n.x*o,q[1]+n.y*o,ground(q[0],q[1])+h) for q,o in ((a,o0),(c,o0),(c,o1),(a,o1))])
