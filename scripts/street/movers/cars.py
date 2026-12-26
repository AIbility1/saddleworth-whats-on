# The set of cars, as rings (see shape.py) and as shapes drawn on the skin: windows, shut lines, lamps, grilles. Sizes are the ordinary ones for each class. No make is copied.
import numpy as np
from shape import *

def R(zr, zf, w, y, rc=(.22, .20), fc=(.32, .34), br=.06, bf=.12, bar=.015): return (zr, zf, w, y, rc, fc, br, bf, bar)
# rings from the bottom up. BELT and TOP say which two rings the side windows lie between
CARS = {}
CARS['hatch'] = dict(L=4.28, W=1.79, H=1.47, axle=(-1.35, 1.27), r=.318, arch=.358, belt=8, top=9, rings=[
  R(-1.98, 2.02, .78, (.22, .20, .18, .18, .19), bf=.10), R(-2.06, 2.09, .855, (.27, .24, .215, .21, .21)), R(-2.11, 2.125, .882, (.38, .36, .34, .34, .33)), R(-2.135, 2.14, .890, (.54, .52, .50, .50, .49)),
  R(-2.128, 2.13, .895, (.68, .68, .67, .645, .62)), R(-2.085, 2.095, .893, (.80, .80, .775, .735, .69)), R(-2.06, 2.03, .880, (.92, .905, .875, .82, .757)),
  R(-2.02, 1.50, .855, (1.00, .955, .915, .895, .925), fc=(.24, .30), bf=.16), R(-1.95, 1.04, .826, (1.045, .97, .938, .938, 1.0), rc=(.16, .16), fc=(.15, .12), br=.10, bf=.19),
  R(-1.64, .24, .668, (1.355, 1.355, 1.385, 1.375, 1.388), rc=(.15, .16), fc=(.12, .12), br=.09, bf=.10), R(-1.70, .15, .615, (1.40, 1.403, 1.434, 1.418, 1.420), rc=(.14, .16), fc=(.14, .14), br=.07, bf=.09),
  R(-1.52, -.02, .38, (1.43, 1.435, 1.464, 1.452, 1.448), rc=(.14, .16), fc=(.14, .14), br=.04, bf=.05), R(-1.35, -.20, 0, (1.438, 1.438, 1.47, 1.456, 1.456), rc=(0, .1), fc=(0, .1), br=0, bf=0, bar=0)],
  glass=[((.80, .30), (-.02, -.05), .035), ((-.10, -.12), (-1.22, -1.02), .045)], dlo=((.86, .335), (-1.30, -1.06)), screen=.870, back=.118,
  doors=[[(.93, .24), (.95, .50), (.90, .80), (.84, .93)], [(-.055, .24), (-.075, .60), (-.07, .95)], [(-1.31, .97), (-1.20, .86), (-1.02, .72), (-.93, .50), (-.88, .26)]], sill=(-.88, .93, .262),
  head=[(.50, .655), (.60, .735), (.84, .815), (1.10, .862), (1.13, .835), (1.0, .745), (.78, .668)], beams=[(.66, .706, .040), (.82, .742, .036)], drl=[(.55, .672), (.78, .69), (1.0, .762)],
  tail=[(.50, .80), (.50, .895), (.66, .945), (.92, .955), (1.02, .925), (.95, .845), (.74, .80)], tdet=[(.54, .875), (.72, .90), (.96, .915)],
  grille=[[(-1, .625), (.43, .640), (.47, .705), (-1, .690)], [(-1, .275), (.50, .275), (.60, .345), (.47, .455), (-1, .455)], [(.74, .30), (.90, .31), (.90, .43), (.80, .45), (.72, .38)]],
  bumper=[[(-1, .15), (.80, .15), (.90, .30), (.70, .36), (-1, .37)]], hatch=[(0, .615), (.44, .615), (.50, .66), (.50, .79)], handle=[(.10, .80), (-1.02, .82)], plate=(.385, .565), mirror=(.70, .985))

def field(name, nu=1024, nv=256):
    c = CARS[name]; b = Body(c['rings'], arches=c['axle'], arch=c['arch'], r=c['r'], flare=c.get('flare', .012)); s = (np.arange(nu) + .5) / nu; t = (np.arange(nv) + .5) / nv; P, N = b.full(s, t); X, Y, Z = P[..., 0], P[..., 1], P[..., 2]; Sx = np.broadcast_to(s, X.shape)
    def arc(t_): K = b.at(s, np.asarray([t_])); return K[0]
    dt = np.linalg.norm(np.diff(P, axis=0), axis=-1); up = np.concatenate([np.zeros((1, nu)), np.cumsum(dt, 0)]); row = lambda i: np.array([np.interp(b.T[i], t, up[:, k]) for k in range(nu)]); lo, hi = row(c['belt']), row(c['top']); dlow, dup = up - lo, hi - up
    ds = np.linalg.norm(np.diff(P, axis=1), axis=-1); cs = np.concatenate([np.zeros((nv, 1)), np.cumsum(ds, 1)], 1); aR = cs; aF = cs[:, -1:] - cs; NO = -9.
    side = (Sx > (RC0 + .03)) & (Sx < FC1 - .02); front = Sx > .66; rear = Sx < .33; yb, yt = P[np.argmin(abs(t - b.T[c['belt']])), nu // 2, 1], P[np.argmin(abs(t - b.T[c['top']])), nu // 2, 1]
    def edge(q, sg): z0, z1 = q; k = (z1 - z0) / (yt - yb); return sg * (z0 + k * (Y - yb) - Z) / np.sqrt(1 + k * k)
    G = np.full(X.shape, NO); K = np.full(X.shape, NO); H = np.full(X.shape, NO); D = np.full(X.shape, 9.); L = np.full(X.shape, 9.)
    for f, r_, rad in c['glass']: G = np.where(side, np.maximum(G, box_in(edge(f, 1), edge(r_, -1), dlow - .020, dup - .022, rad)), G)
    if c.get('dlo'): K = np.where(side, np.maximum(K, box_in(edge(c['dlo'][0], 1), edge(c['dlo'][1], -1), dlow - .004, dup - .006, .05)), K)
    iF = lambda q: np.stack([np.interp(q, s, aF[j]) for j in range(nv)])[:, None]; iR = lambda q: np.stack([np.interp(q, s, aR[j]) for j in range(nv)])[:, None]
    if c.get('screen'): e = iF(c['screen']) - aF; G = np.where(front, np.maximum(G, box_in(e, e, dlow - .05, dup - .012, .05)), G); K = np.where(front, np.maximum(K, box_in(e + .02, e + .02, dlow + .015, dup + .004, .06)), K)
    if c.get('back'): e = iR(c['back']) - aR; G = np.where(rear, np.maximum(G, box_in(e, e, dlow - c.get('backlow', .03), dup - .035, .07)), G); K = np.where(rear, np.maximum(K, box_in(e + .035, e + .035, dlow - c.get('backlow', .03) + .03, dup - .01, .08)), K)
    for V in c.get('panes', []): G = np.where(rear, np.maximum(G, rpoly(aR, Y, V, .04)), G); K = np.where(rear, np.maximum(K, rpoly(aR, Y, V, .05) + .018), K)
    for a0, a1, y0, y1 in c.get('rects', []): G = np.where(side, np.maximum(G, box_in(Z - a0, a1 - Z, Y - y0, y1 - Y, .06)), G)
    for a0, a1, y0, y1 in c.get('black', []): K = np.where(side, np.maximum(K, box_in(Z - a0, a1 - Z, Y - y0, y1 - Y, .08)), K)
    for V in c.get('fpanes', []): G = np.where(Sx > .80, np.maximum(G, rpoly(aF, Y, V, .12)), G)
    for V in c.get('fblack', []): K = np.where(Sx > .80, np.maximum(K, rpoly(aF, Y, V, .15)), K)
    under = Y < yb - .02
    for V in c['grille']: K = np.where(front & under, np.maximum(K, rpoly(aF, Y, V, .035)), K)
    for V in c['bumper']: K = np.where(rear & under, np.maximum(K, rpoly(aR, Y, V, .035)), K)
    if c.get('clad'):                                    # unpainted plastic along the bottom and round the arches
        K = np.maximum(K, c['clad'][0] - Y)
        for a in c['axle']: K = np.where(side, np.maximum(K, c['arch'] + c['clad'][1] - np.hypot(Z - a, Y - c['r'])), K)
    if c.get('deck'): w_ = up - row(c['belt'] - 2); K = np.where((Sx < .16), np.maximum(K, np.minimum(np.minimum(w_ - .05, lo - up - .06), iR(.150) - aR)), K)
    lampF = rpoly(aF, Y, c['head'], .03); lampR = rpoly(aR, Y, c['tail'], .03); H = np.where(front & (dlow < .0), lampF, H); H = np.where(rear & (dlow < c.get('tailup', .02)), np.maximum(H, lampR), H)
    for a, y, r_ in c['beams']: D = np.where(front, np.minimum(D, np.abs(np.hypot(aF - a, Y - y) - r_ * .5) - r_ * .5), D)
    D = np.where(front, np.minimum(D, stroke(aF, Y, c['drl'], 4) + .012), D); D = np.where(rear, stroke(aR, Y, c['tdet'], 4), D)
    for V in c['doors']: L = np.where(side & (dlow < .02), np.minimum(L, stroke(Z, Y, V, 6)), L)
    if c.get('sill'): z0, z1, y = c['sill']; L = np.where(side, np.minimum(L, stroke(Z, Y, [(z0, y), (z1, y)])), L)
    for V in c.get('seams', []): L = np.where(side, np.minimum(L, stroke(Z, Y, V)), L)
    # the bonnet: its front edge just above the grille, its sides running back to the foot of the screen
    sh = c['belt'] - 2; q = c.get('bonnet', (.012, .872)); e = iF(q[1]) - aF; bon = box_in(e, e, up - row(sh) - q[0], lo - up + .5, .10); L = np.where((Sx > .74) & (dlow < 0), np.minimum(L, np.abs(bon)), L)
    if c.get('hatch'): L = np.where(rear & (dlow < 0), np.minimum(L, stroke(aR, Y, c['hatch'])), L)
    if c.get('back') and not c.get('boot'): e = iR(c['back']) - aR; L = np.where(rear & (dlow > -.10), np.minimum(L, np.abs(box_in(e + .075, e + .075, dlow + .5, dup + .03, .09))), L)
    # bumper joins, from the wheels to the lamps
    for z0, z1, y0, y1 in c.get('joins', [(c['axle'][1] + c['arch'] * .86, c['axle'][1] + c['arch'] * .86 + .16, c['r'] + c['arch'] * .56, .755), (c['axle'][0] - c['arch'] * .86, c['axle'][0] - c['arch'] * .86 - .22, c['r'] + c['arch'] * .56, .70)]): L = np.where((Sx > .13) & (Sx < .86), np.minimum(L, stroke(Z, Y, [(z0, y0), (z1, y1)])), L)
    L = np.minimum(L, np.where(H > -8, np.abs(H), 9)); L = np.where(K > .004, 9, L); L = np.where(G > -.02, 9, L)
    cut = np.zeros(X.shape, bool)
    for a in c['axle']: cut |= np.hypot(Z - a, Y - c['r']) < c['arch']
    return b, dict(P=P, N=N, L=L, G=G, K=K, H=H, D=D, aF=aF, aR=aR, dlow=dlow, dup=dup, s=s, t=t, cut=cut)

# The car you drive yourself (rides.js): a low mid-engined supercar of our own drawing, no make copied and no badge. It has files of its own, super.gz and super.webp, fetched only when somebody picks it.
CARS['super'] = dict(L=4.50, W=1.99, H=1.16, axle=(-1.33, 1.37), r=.340, arch=.372, flare=.030, belt=8, top=9, rings=[
  R(-1.98, 2.08, .84, (.36, .29, .13, .13, .13), bf=.16), R(-2.07, 2.19, .930, (.39, .32, .16, .155, .15), bf=.18), R(-2.12, 2.235, .962, (.43, .38, .27, .225, .21), bf=.20), R(-2.155, 2.24, .966, (.50, .47, .41, .33, .30), bf=.22),
  R(-2.165, 2.20, .972, (.60, .60, .57, .53, .425), bf=.24), R(-2.15, 2.10, .972, (.72, .735, .705, .680, .530), bf=.26), R(-2.13, 1.92, .955, (.805, .81, .775, .755, .610), bf=.26),
  R(-2.09, 1.50, .915, (.865, .85, .803, .790, .715), fc=(.24, .30), bf=.22), R(-1.98, 1.12, .850, (.90, .870, .825, .812, .825), rc=(.22, .20), fc=(.16, .12), br=.10, bf=.24),
  R(-1.02, .10, .595, (1.095, 1.095, 1.112, 1.102, 1.110), rc=(.16, .16), fc=(.12, .12), br=.08, bf=.14), R(-.96, .02, .545, (1.125, 1.127, 1.138, 1.130, 1.132), rc=(.14, .16), fc=(.14, .14), br=.07, bf=.10),
  R(-.84, -.12, .34, (1.143, 1.145, 1.155, 1.150, 1.148), rc=(.14, .16), fc=(.14, .14), br=.04, bf=.05), R(-.70, -.25, 0, (1.148, 1.148, 1.160, 1.153, 1.153), rc=(0, .1), fc=(0, .1), br=0, bf=0, bar=0)],
  glass=[((.84, .11), (-.40, -.50), .05)], dlo=((.90, .145), (-.50, -.57)), screen=.870, back=.112,
  doors=[[(.80, .21), (.85, .42), (.83, .64), (.88, .79)], [(-.50, .21), (-.58, .52), (-.50, .79)]], sill=(-.92, .95, .195), black=[(-.93, -.60, .34, .63)],
  head=[(.55, .485), (.70, .555), (.95, .665), (1.09, .705), (1.07, .640), (.88, .540), (.66, .455)], beams=[(.80, .562, .030), (.93, .615, .030)], drl=[(.60, .478), (.82, .545), (1.05, .655)],
  tail=[(-1, .665), (.80, .665), (.93, .690), (.95, .735), (.82, .742), (-1, .742)], tdet=[(0, .704), (.60, .704), (.90, .714)],
  grille=[[(-1, .165), (.27, .165), (.33, .245), (-1, .275)], [(.40, .175), (.86, .180), (.90, .345), (.50, .300)]],
  bumper=[[(-1, .25), (.84, .25), (.88, .40), (.62, .45), (-1, .45)], [(-1, .52), (.76, .50), (.80, .625), (-1, .625)]], handle=[(-.38, .70)], plate=(.33, .45), mirror=(.62, .895), joins=[])
