# The stone, brick, paving and tarmac, made from numbers: colour in <name>_c.jpg; slope (red, green) and height (blue) in <name>_n.jpg.
#   python surfaces.py <out folder> <name> [folder of the current pictures, whose average colour is kept]
import numpy as np,sys,OpenImageIO as oi
OUT,W=sys.argv[1],sys.argv[2];OLD=sys.argv[3] if len(sys.argv)>3 else None;rng=np.random.default_rng(sum(map(ord,W))+3);N=2048
def fbm(p,lo=1,hi=1e9,n=N):
    k=np.hypot(np.fft.fftfreq(n)[:,None],np.fft.rfftfreq(n)[None])*n;k[0,0]=1;F=(rng.normal(size=k.shape)+1j*rng.normal(size=k.shape))*k**-p*((k>=lo)&(k<=hi));x=np.fft.irfft2(F,(n,n));return ((x-x.mean())/x.std()).astype(np.float32)
def blur(a,s):
    k=np.hypot(np.fft.fftfreq(N)[:,None],np.fft.rfftfreq(N)[None]);return np.fft.irfft2(np.fft.rfft2(a)*np.exp(-2*(np.pi*s*k)**2),(N,N)).astype(np.float32)
sm=lambda a,b,x:(lambda t:t*t*(3-2*t))(np.clip((x-a)/(b-a),0,1))
def out(col,h,m,name):   # col linear, h in metres
    px=N/m;gx=(np.roll(h,-1,1)-np.roll(h,1,1))*px/2;gy=(np.roll(h,1,0)-np.roll(h,-1,0))*px/2;l=np.sqrt(gx*gx+gy*gy+1);lo,hi=np.percentile(h,.2),np.percentile(h,99.8);n=np.stack([-gx/l*.5+.5,gy/l*.5+.5,np.clip((h-lo)/(hi-lo),0,1)],-1)
    half=lambda a:(a[0::2,0::2]+a[1::2,0::2]+a[0::2,1::2]+a[1::2,1::2])/4
    c=half(np.clip(col,0,1))
    if OLD:
        o=oi.ImageBuf(OLD+'/'+name+'_c.jpg').get_pixels()[...,:3]**2.2;c=c*(o.mean((0,1))/c.mean((0,1)))
    for a,f,q in((np.clip(c,0,1)**(1/2.2),'_c',86),(half(n),'_n',74)):
        b=oi.ImageBuf(oi.ImageSpec(N//2,N//2,3,'uint8'));b.specmod().attribute('Compression','jpeg:%d'%q);b.specmod().attribute('jpeg:subsampling','4:4:4' if f=='_n' else '4:2:0');b.set_pixels(oi.ROI(),a.astype(np.float32));b.write(OUT+'/'+name+f+'.jpg')
    print(name,'relief %.0f mm'%((hi-lo)*1000))
def wall(name,m,hs,ls,gap,pal,wob,rough,out_,edge,tone=.2,stagger=False,soot=.4,mortar=(.20,.18,.15),chip=.4,ink=.26,point=0.):
    px=N/m;Y,X=np.mgrid[0:N,0:N].astype(np.float32);wx=(fbm(1.5,3,90)*wob+fbm(1.0,60,400)*wob*.22)*px;wy=(fbm(1.5,3,90)*wob*.8+fbm(1.0,60,400)*wob*.22)*px;Y=(Y+wy)%N;X=(X+wx)%N
    e=[0.]
    while e[-1]<m-hs[0]*.6: e.append(e[-1]+rng.uniform(*hs))
    e=np.array(e)/e[-1]*N;r=np.clip(np.searchsorted(e,Y,'right')-1,0,len(e)-2);dy=np.minimum(Y-e[r],e[r+1]-Y);dx=np.zeros_like(X);sid=np.zeros(X.shape,int);cx=np.zeros_like(X);base=0
    for i in range(len(e)-1):
        c=[0.]
        while c[-1]<m-ls[0]*.6: c.append(c[-1]+rng.uniform(*ls))
        c=np.array(c)/c[-1]*N;M=r==i;x=(X[M]+(rng.uniform(0,N) if not stagger else (i%2)*c[1]/2))%N;j=np.clip(np.searchsorted(c,x,'right')-1,0,len(c)-2);dx[M]=np.minimum(x-c[j],c[j+1]-x);cx[M]=(x-c[j])/(c[j+1]-c[j])-.5;sid[M]=base+j;base+=len(c)
    cy=(Y-e[r])/(e[r+1]-e[r])-.5;a=dx/px-gap;b=dy/px-gap;d=np.where((a>0)&(b>0),a*b/np.sqrt(a*a+b*b+1e-9),np.minimum(a,b))   # distance in from the joint, corners rounded
    fine=fbm(.7,90,900);mid=fbm(1.2,12,260);big=fbm(1.8,1,9);pit=fbm(.9,40,500)
    t=sm(0,edge,d);u=lambda lo,hi:rng.uniform(lo,hi,base+1)[sid].astype(np.float32)
    # each face stands out by its own amount, leans its own way, and is rough where it was split
    face=out_*(u(.55,1.15)+cx*u(-.35,.35)+cy*u(-.45,.45))+rough*(.75*mid+.32*fine)*u(.5,1.4)-rough*1.6*sm(1.1,2.3,pit)
    bed=rough*.35*fbm(.6,120,1000)+rough*.25*mid+out_*point*np.clip(.5+.55*fbm(1.5,2,30),0,1);h=bed*(1-t)+face*t
    ring=np.sin(cy*u(14,34)+mid*.9+cx*u(-4,4))*u(0,1)   # the beds in the stone
    pal=np.array(pal,np.float32);k=rng.integers(0,len(pal),base+1);col=pal[k][sid]*(u(1-tone*1.3,1+tone*1.3))[...,None];col=col*(1+.10*fine+.12*mid+.05*ring)[...,None];col*=np.stack([1+.025*u(-1,1),np.ones_like(X),1-.045*u(-1,1)],-1)
    cav=np.clip((h-blur(h,px*.012))/(rough*1.6+1e-6),-1.6,1.6);col*=(1+.17*cav)[...,None]          # dirt sits in the hollows
    rim=np.exp(-((d-edge*.8)/(edge*.6))**2)*sm(.0,1.4,mid+chip);col*=(1+.20*rim)[...,None]             # worn, paler edges
    s=(np.clip(.42+.30*big+.14*mid,0,1)*soot)[...,None];col=col*(1-s)+np.array([.060,.054,.047])*s
    mw=fbm(1.6,1,14);mc=np.array(mortar)*(1+.13*fbm(.6,150,1000)+.10*mid+.22*mw)[...,None]*(1-(.28 if point else .45)*sm(.004,-.001,-d)[...,None]);col=col*t[...,None]+mc*(1-t[...,None])
    under=np.clip(.55+1.5*cy,0,1);occ=1-ink*(1+.9*under)*np.exp(-np.maximum(d,0)/(edge*.55))*sm(-gap,gap*.3,d)*np.clip(.75+.5*mid,.2,1.5)-(.05 if point else .18)*(1-t);col*=np.clip(occ,.25,1)[...,None]      # shadow where face meets joint
    out(col,h,m,name)
grit=[[.21,.155,.10],[.17,.125,.085],[.25,.19,.125],[.13,.105,.08],[.19,.145,.105],[.30,.225,.145]]
if W=='dark': wall('dark',3.4,(.085,.16),(.16,.52),.006,grit,.006,.0032,.020,.020,soot=.42,tone=.26,mortar=(.165,.146,.118),point=.45,ink=.40)
if W=='buff': wall('buff',3.6,(.12,.2),(.2,.58),.005,[[.36,.28,.185],[.31,.24,.16],[.40,.32,.22],[.27,.21,.15],[.33,.27,.2]],.005,.0028,.016,.017,soot=.26,tone=.22,mortar=(.285,.245,.185),point=.42,ink=.40)
if W=='brick': wall('brick',2.25,(.075,.075),(.225,.225),.005,[[.30,.095,.05],[.26,.08,.045],[.35,.12,.065],[.20,.065,.045],[.29,.105,.06]],.0013,.0009,.0085,.0055,tone=.16,stagger=True,soot=.18,chip=.1)
if W=='ashlar': wall('ashlar',4.2,(.33,.39),(.55,.95),.0025,[[.36,.30,.23],[.33,.275,.21],[.39,.33,.26],[.30,.25,.195]],.0008,.0011,.004,.009,tone=.12,soot=.28,mortar=(.24,.205,.16),point=.4,ink=.3)
if W=='flag': wall('flag',5,(.5,.7),(.55,.95),.004,[[.22,.20,.17],[.19,.175,.155],[.25,.22,.185]],.0012,.0011,.005,.010,tone=.13,soot=.3,mortar=(.085,.080,.068),ink=.30)
if W=='tar':   # stone chippings, 6 to 14 mm, rolled into black binder
    m=1.6;px=N/m;Y,X=np.mgrid[0:N,0:N].astype(np.float32);h=np.zeros((N,N),np.float32);col=np.ones((N,N,3),np.float32)*np.array([.020,.020,.021]);w1=fbm(.8,60,700)*1.5;w2=fbm(.8,60,700)*1.5;X2,Y2=X+w1,Y+w2
    for size,cover,top in((.0062,.55,.0016),(.0105,.72,.0032)):
        g=int(round(m/size));q=N/g;J=rng.uniform(.14,.86,(g,g,2));shade=rng.uniform(0,1,(g,g));tilt=rng.uniform(-1,1,(g,g,2));lift=rng.uniform(.55,1,(g,g));asp=rng.uniform(.75,1.35,(g,g));gx=np.floor(X2/q).astype(int);gy=np.floor(Y2/q).astype(int);f1=np.full((N,N),9,np.float32);f2=f1.copy();ia=np.zeros((N,N),int);ib=ia.copy();ox=np.zeros((N,N),np.float32);oy=ox.copy()
        for dj in(-1,0,1):
            for di in(-1,0,1):
                a,b=(gy+dj)%g,(gx+di)%g;vx=X2/q-(gx+di+J[a,b,0]);vy=Y2/q-(gy+dj+J[a,b,1]);d=np.sqrt((vx*asp[a,b])**2+(vy/asp[a,b])**2).astype(np.float32);n=d<f1;f2=np.where(n,f1,np.minimum(f2,d));ia[n]=a[n];ib[n]=b[n];ox[n]=vx[n];oy[n]=vy[n];f1=np.where(n,d,f1)
        dens=np.clip(cover+.10*fbm(1.2,2,14),0,1);on=(rng.uniform(0,1,(g,g))[ia,ib]<dens);e=sm(.05,.24,f2-f1)*on;s=shade[ia,ib];tone=np.where(s<.6,.055+.10*s,np.where(s<.93,.13+.12*(s-.6)/.33,.32));warm=rng.uniform(-1,1,(g,g))[ia,ib];hc=top*lift[ia,ib]*(1+.35*(tilt[ia,ib,0]*ox+tilt[ia,ib,1]*oy))
        h=np.where(e>.02,np.maximum(h,hc*e),h);cc=tone[...,None]*np.stack([1+.09*warm,1+.02*warm,1-.08*warm],-1);col=col*(1-e[...,None])+cc*e[...,None]
    h+=.00012*fbm(.4,200,1000);col*=(1+.10*fbm(.5,150,1000)+.07*fbm(1.4,2,20))[...,None];col*=np.clip(.55+h/.0032*.6,.5,1.12)[...,None];out(col,h,m,'tar')
if W=='grass':   # blades, laid down from the darkest underneath to the brightest on top; one picture is 1.5 m
    m=1.5;im=np.ones((N,N,3),np.float32)*np.array([.030,.036,.014]);K=70000
    for layer in range(5):
        x=rng.uniform(0,N,K);y=rng.uniform(0,N,K);a=rng.uniform(0,2*np.pi,K);L=rng.uniform(28,75,K);bend=rng.normal(0,.6,K);b=(.30+.17*layer)*rng.uniform(.7,1.3,K);dry=rng.random(K)<.07;c=np.where(dry[:,None],np.array([.30,.25,.12]),np.array([.115,.165,.045])*np.c_[rng.uniform(.8,1.25,K),np.ones(K),rng.uniform(.6,1.4,K)])*b[:,None]
        for t in np.linspace(0,1,56):
            q=a+bend*t;px=x+np.cos(q)*L*t;py=y+np.sin(q)*L*t
            for w in range(-2 if t<.5 else -1,2):
                im[(py+np.cos(q)*w).astype(int)%N,(px-np.sin(q)*w).astype(int)%N]=c*(.55+.6*t)*(1 if w else 1.18)
    im*=(1+.10*fbm(1.5,2,20))[...,None];h=blur(im.sum(-1),1.2)*.02;OLD=None;out(im/im.mean()*.10,h,m,'grass')
