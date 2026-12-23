import numpy as np,os,OpenImageIO as oiio
import sys
W=sys.argv[1]
D=os.path.dirname(os.path.abspath(__file__)).replace('\\','/')+'/tex/';rng=np.random.default_rng(len(W)+7)
def save(a,f):
    a=np.clip(a*255,0,255).astype(np.uint8);a=a[...,None] if a.ndim==2 else a;b=oiio.ImageBuf(oiio.ImageSpec(a.shape[1],a.shape[0],a.shape[2],oiio.UINT8));b.set_pixels(oiio.ROI(),a.copy());b.write(D+f)
def fbm(n,p,lo=1,hi=1e9):
    k=np.hypot(np.fft.fftfreq(n)[:,None],np.fft.rfftfreq(n)[None])*n;k[0,0]=1;F=(rng.normal(size=k.shape)+1j*rng.normal(size=k.shape))*k**-p*((k>=lo)&(k<=hi));x=np.fft.irfft2(F,(n,n));return (x-x.mean())/x.std()
def courses(n,m,hs,ls,gap,pal,warp,name,rough=.3,soot=.5,stagger=False,round_=.02):
    px=n/m;wx=fbm(n,1.6,2,60)*warp*px;wy=fbm(n,1.6,2,60)*warp*px;Y,X=np.mgrid[0:n,0:n].astype(np.float32);Y=(Y+wy)%n;X=(X+wx)%n
    e=[0.];
    while e[-1]<m: e.append(e[-1]+rng.uniform(*hs))
    e=np.array(e)/e[-1]*n;r=np.clip(np.searchsorted(e,Y,'right')-1,0,len(e)-2);dy=np.minimum(Y-e[r],e[r+1]-Y);dx=np.zeros_like(X);sid=np.zeros(X.shape,int);base=0
    for i in range(len(e)-1):
        c=[0.]
        while c[-1]<m: c.append(c[-1]+rng.uniform(*ls))
        c=np.array(c)/c[-1]*n;M=r==i;x=(X[M]+rng.uniform(0,n) if not stagger else X[M]+(i%2)*(c[1]/2))%n;j=np.clip(np.searchsorted(c,x,'right')-1,0,len(c)-2);dx[M]=np.minimum(x-c[j],c[j+1]-x);sid[M]=base+j;base+=len(c)
    d=np.minimum(dx,dy)/px;fine=fbm(n,1.0,20,900);mid=fbm(n,1.3,6,200);big=fbm(n,1.8,1,12)
    t=np.clip((d-gap)/round_,0,1);t=t*t*(3-2*t);pal=np.array(pal);k=rng.integers(0,len(pal),base);col=pal[k]*rng.uniform(.78,1.2,(base,1));bump=rng.uniform(-.25,.25,base)
    a=col[sid]*(1+.10*fine+.10*mid)[...,None];s=np.clip(.5+.35*big+.18*mid,0,1)[...,None]*soot;a=a*(1-s)+np.array([.075,.07,.062])*s
    mort=np.array([.17,.155,.13])*(1+.12*fine)[...,None];a=a*t[...,None]+mort*(1-t[...,None]);h=.45+t*(.32+bump[sid]*.5)*1.0+(.035*fine+.05*mid)*rough/.3
    save(np.clip(a,0,1)**(1/2.2),name+'_c.png');save(np.clip(h,0,1),name+'_h.png')
grit=[[.21,.155,.10],[.17,.125,.085],[.25,.19,.125],[.13,.105,.08],[.19,.145,.105],[.28,.21,.14]]
if W=='dark': courses(2560,5,(.085,.15),(.16,.55),.006,grit,.006,'dark',soot=.62)
buff=[[.36,.28,.185],[.31,.24,.16],[.40,.32,.22],[.27,.21,.15],[.33,.27,.2]]
if W=='buff': courses(2560,5,(.12,.2),(.2,.6),.006,buff,.005,'buff',soot=.38)
if W=='brick': courses(2048,2.4,(.075,.075),(.225,.225),.005,[[.30,.095,.05],[.26,.08,.045],[.34,.115,.06],[.22,.07,.045]],.0012,'brick',soot=.22,stagger=True,round_=.006)
if W=='ashlar': courses(2048,6,(.36,.42),(.55,1.0),.003,[[.36,.30,.23],[.33,.275,.21],[.39,.33,.26],[.30,.25,.195]],.0008,'ashlar',rough=.15,soot=.32,round_=.012)
if W=='slate': courses(2048,4,(.2,.2),(.3,.3),.002,[[.085,.09,.1],[.10,.10,.105],[.075,.08,.095],[.11,.1,.095]],.001,'slate',soot=.2,stagger=True,round_=.008)
if W=='flag': courses(2048,5,(.5,.7),(.55,.95),.004,[[.22,.20,.17],[.19,.175,.155],[.25,.22,.185]],.001,'flag',soot=.35,round_=.01)
if W=='tar': n=2048;f=fbm(n,.35,60,1024);b=fbm(n,1.8,1,14);m=fbm(n,1.0,8,200);g=np.clip(.052+.012*f+.008*b+.004*m,.01,.2);save(np.stack([g,g*.98,g*.95],-1)**(1/2.2),'tar_c.png');save(np.clip(.5+.16*f+.04*m,0,1),'tar_h.png');save(np.clip(.5+.28*b+.06*m,0,1),'wet.png')
print('textures',os.listdir(D))
