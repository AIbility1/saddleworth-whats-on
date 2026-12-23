import numpy as np,OpenImageIO as oiio,sys
D=__file__.replace('\\','/').rsplit('/',1)[0]
def rd(f,s): b=oiio.ImageBuf(f'{D}/tex/{f}.png');b=oiio.ImageBufAlgo.resize(b,roi=oiio.ROI(0,s,0,s));return b.get_pixels(oiio.FLOAT)
def wr(f,a,q=84): a=(np.clip(a,0,1)*255+.5).astype(np.uint8);b=oiio.ImageBuf(oiio.ImageSpec(a.shape[1],a.shape[0],a.shape[2],oiio.UINT8));b.specmod().attribute('Compression',f'jpeg:{q}');b.set_pixels(oiio.ROI(),a.copy());b.write(f'{D}/web/{f}.jpg')
t=sys.argv[1];S=1024;meta=dict(dark=(4,.03),buff=(5,.025),slate=(4,.012),flag=(5,.012),tar=(3,.006),brick=(2.4,.008),ashlar=(6,.01))
c=rd(t+'_c',S)[...,:3];wr(t+'_c',c)
h=rd(t+'_h',S)[...,0];sc,b=meta[t];k=b*S/sc/2;dx=(np.roll(h,-1,1)-np.roll(h,1,1))*k;dy=(np.roll(h,1,0)-np.roll(h,-1,0))*k;n=np.stack([-dx,-dy,np.ones_like(h)],-1);n/=np.linalg.norm(n,axis=-1,keepdims=True);wr(t+'_n',n*.5+.5,88)
if t=='tar': wr('wet',np.repeat(rd('wet',512)[...,:1],3,2))
