# Makes app/street/data/movers/cars.gz and cars.webp. Run in Blender, which works out how much sky each spot can see:
#   blender -b --factory-startup --python bake.py -- OUT_FOLDER            (add the word super to make super.gz and super.webp, the car you drive yourself)
import sys, os, numpy as np, OpenImageIO as oiio
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import cars, sets; from cars import CARS, field; from shape import *; import pack
try: from mathutils.bvhtree import BVHTree; from mathutils import Vector
except ImportError: BVHTree = None
DRAFT = os.environ.get("DRAFT")
SKIN, TYRE, RIM, DARK, PLF, PLR, PAINTED, GLASSY, TRIM, DISC, FACE, BUS = range(12); TAU = 2 * np.pi
SPOKES = dict(small=(8, .020, 0), hatch=(5, .017, .16), estate=(10, .013, 0), suv=(5, .021, .20), van=(6, .034, 0), pickup=(6, .026, 0), super=(5, .020, .17), busL=(10, .03, 0), busR=(10, .03, 0))

class Mesh:
    def __init__(m): m.P, m.N, m.UV, m.M, m.I, m.n = [], [], [], [], [], 0
    def add(m, P, N, I, mat, uv=None, wheel=(0, 0, 0)):      # wheel: 0 none, 1 back, 2 front; where along the car; how far out
        P = np.asarray(P, float).reshape(-1, 3); N = np.asarray(N, float).reshape(-1, 3); N = N / np.maximum(np.linalg.norm(N, axis=1, keepdims=True), 1e-9); k = len(P); m.P.append(P); m.N.append(N); m.UV.append(np.zeros((k, 2)) if uv is None else np.asarray(uv, float).reshape(-1, 2)); q = np.zeros((k, 4)); q[:, 0] = mat; q[:, 1] = wheel[0]; q[:, 2] = wheel[1]; q[:, 3] = wheel[2]; m.M.append(q); m.I.append(np.asarray(I, int).reshape(-1, 3) + m.n); m.n += k
    def grid(m, P, mat, uv=None, wheel=(0, 0, 0), N=None, flip=False):
        a, b = P.shape[:2]; i, j = np.meshgrid(np.arange(a - 1), np.arange(b - 1), indexing='ij'); k = (i * b + j).ravel(); I = np.concatenate([np.stack([k, k + b, k + 1], 1), np.stack([k + 1, k + b, k + b + 1], 1)])
        if N is None: N = np.cross(np.gradient(P, axis=0), np.gradient(P, axis=1))
        if flip: I = I[:, ::-1]; N = -N
        m.add(P, N, I, mat, uv, wheel)
    def box(m, c, h, mat, wheel=(0, 0, 0), faces=(0, 1, 2, 3, 4, 5)):
        c, h = np.asarray(c, float), np.asarray(h, float)
        for f in faces: ax, sg = f // 2, 1 if f % 2 else -1; u, v = [i for i in range(3) if i != ax]; q = np.tile(c, (4, 1)); q[:, ax] += sg * h[ax]; q[:, u] += np.array([-1, 1, 1, -1]) * h[u]; q[:, v] += np.array([-1, -1, 1, 1]) * h[v]; n = np.zeros(3); n[ax] = sg; I = [(0, 1, 2), (0, 2, 3)] if (np.cross(q[1] - q[0], q[2] - q[0])[ax] * sg > 0) else [(0, 2, 1), (0, 3, 2)]; m.add(q, np.tile(n, (4, 1)), I, mat, None, wheel)
    def done(m): return [np.concatenate(q) for q in (m.P, m.N, m.UV, m.M, m.I)]

def cols(q): a, b, c, d, e = q; return np.unique(np.round(np.concatenate([np.linspace(0, RC0, a + 1), np.linspace(RC0, RC1, b + 1), np.linspace(RC1, FC0, c + 1), np.linspace(FC0, FC1, d + 1), np.linspace(FC1, 1, e + 1)]), 6))
def clip(P, N, UV, I, keep):                                  # cut a mesh along keep = 0 and drop what is below it
    P, N, UV, keep = list(P), list(N), list(UV), list(keep); out = []; made = {}
    def mid(a, b):
        k = (min(a, b), max(a, b))
        if k not in made: t = keep[a] / (keep[a] - keep[b]); made[k] = len(P); P.append(P[a] + (P[b] - P[a]) * t); N.append(N[a] + (N[b] - N[a]) * t); UV.append(UV[a] + (UV[b] - UV[a]) * t); keep.append(0)
        return made[k]
    for t in I:
        s = [keep[i] >= 0 for i in t]
        if all(s): out.append(tuple(t)); continue
        if not any(s): continue
        q = []
        for j in range(3):
            a, b = t[j], t[(j + 1) % 3]
            if s[j]: q.append(a)
            if s[j] != s[(j + 1) % 3]: q.append(mid(a, b))
        for j in range(1, len(q) - 1): out.append((q[0], q[j], q[j + 1]))
    used = sorted({i for t in out for i in t}); at = {k: i for i, k in enumerate(used)}; return np.array([P[i] for i in used]), np.array([N[i] for i in used]), np.array([UV[i] for i in used]), np.array([[at[i] for i in t] for t in out])

def wheel(m, name, a, front, lod):
    c = CARS[name]; r = c['r']; bus = c.get('bus'); W = .28 if bus or name == 'super' else .245 if name == 'pickup' else .215; xo = c['W'] / 2 - (.03 if bus else .035); w = (2 if front else 1, a, xo - W / 2); seg = (30, 16, 10)[lod]; rr = r * (.60 if bus else .665 if name in ('hatch', 'estate', 'suv') else .735 if name == 'super' else .62)
    h = np.linspace(0, TAU, seg + 1); C, Sn = np.cos(h), np.sin(h); at = lambda x, q: np.stack([np.full_like(h, x), r + C * q, a + Sn * q], -1); uvw = lambda G: np.stack([(G[..., 2] - a) * 1.0 + .5, (G[..., 1] - r) * 1.0 + .5], -1)
    prof = [(xo - .012, rr), (xo + .002, rr * 1.06), (xo + .004, (r + rr) / 2 + .01), (xo - .006, r * .955), (xo - .026, r * .994), (xo - W * .5, r), (xo - W + .02, r * .99), (xo - W, r * .90)] if lod == 0 else [(xo - .008, rr), (xo, (r + rr) / 2 + .01), (xo - .02, r * .995), (xo - W, r * .97)] if lod == 1 else [(xo - .004, rr), (xo - .012, r), (xo - W, r)]
    G = np.stack([at(x, q) for x, q in prof]); m.grid(G, TYRE, uvw(G), w, flip=True)
    if lod: G = np.stack([at(xo - .010, rr), at(xo - .022, rr * .02)]); m.grid(G, FACE, uvw(G), w, N=np.tile([1., 0, 0], G.shape[:2] + (1,)), flip=False); m.I[-1] = m.I[-1][:, ::-1] if np.cross(G[1, 0] - G[0, 0], G[0, 1] - G[0, 0])[0] < 0 else m.I[-1]; return
    lip = [(xo - .010, rr * 1.0), (xo - .004, rr * .985), (xo - .010, rr * .955), (xo - .055, rr * .93), (xo - .13, rr * .90)]; G = np.stack([at(x, q) for x, q in lip]); m.grid(G, RIM, uvw(G), w, flip=True)
    G = np.stack([at(xo - .125, rr * .93), at(xo - .125, .02)]); m.grid(G, DARK, uvw(G), w, N=np.tile([1., 0, 0], G.shape[:2] + (1,)))
    k = np.arange(0, seg + 1, 2); G = np.stack([at(xo - .095, rr * .74), at(xo - .095, .05)])[:, k]; m.grid(G, DISC, uvw(G), w, N=np.tile([1., 0, 0], G.shape[:2] + (1,)))
    n, half, pair = SPOKES[name]
    for i in range(n):
        for off in ((-pair, pair) if pair else (0,)):
            t0 = i / n * TAU; rs = np.array([rr * .16, rr * .38, rr * .70, rr * .965]); ang = t0 + off * np.linspace(.55, 1, 4) * (1 if pair else 0); hw = half * np.array([1.5, 1.0, .95, 1.35]); x = xo - np.array([.030, .024, .020, .014]); ca, sa = np.cos(ang), np.sin(ang); pt = lambda d, dx: np.stack([x + dx, r + ca * rs - sa * hw * d, a + sa * rs + ca * hw * d], -1); G = np.stack([pt(-1.12, -.045), pt(-.86, -.004), pt(0, .001), pt(.86, -.004), pt(1.12, -.045)]); m.grid(G, RIM, uvw(G), w); nn = m.N[-1]; 
            if nn[len(nn) // 2, 0] < 0: m.N[-1] = -nn; m.I[-1] = m.I[-1][:, ::-1]
    h2 = np.linspace(0, TAU, 13); hub = lambda x, q: np.stack([np.full_like(h2, x), r + np.cos(h2) * q, a + np.sin(h2) * q], -1); G = np.stack([hub(xo - .040, rr * .26), hub(xo - .022, rr * .235), hub(xo - .016, rr * .13), hub(xo - .015, .001)]); m.grid(G, RIM, uvw(G), w, flip=True)

def blob(m, c, h, mat, nu, nv, p=2.6, back=None):             # a rounded block: the housing of a mirror, a handle
    u = np.linspace(0, np.pi, nu + 1); v = np.linspace(0, TAU, nv + 1); e = lambda q: np.sign(q) * np.abs(q) ** (2 / p); U, V = np.meshgrid(u, v, indexing='ij'); D = np.stack([e(np.sin(U)) * e(np.cos(V)), e(np.sin(U)) * e(np.sin(V)), e(np.cos(U))], -1); G = np.asarray(c) + D * np.asarray(h); N = np.sign(D) * np.abs(D) ** (p - 1) / np.asarray(h); a, b = G.shape[:2]; m.grid(G, mat, N=N)
    t = m.I[-1] - (m.n - a * b); q = G.reshape(-1, 3); f = np.cross(q[t[:, 1]] - q[t[:, 0]], q[t[:, 2]] - q[t[:, 0]]); nn = N.reshape(-1, 3)[t].sum(1)
    if (f * nn).sum() < 0: m.I[-1] = m.I[-1][:, ::-1]

def build(name, lod, D, cell):
    c = CARS[name]; bus = c.get('bus'); b = Body(c['rings'], arches=c['axle'], arch=c['arch'], r=c['r'], flare=c.get('flare', .012)); m, one = Mesh(), Mesh(); T = b.T; H = c['belt']
    s = cols([(6, 5, 30, 6, 7), (3, 3, 16, 3, 4), (2, 1, 9, 2, 2)][lod]); sub = [2, 1, 1][lod]; t = np.unique(np.concatenate([np.linspace(T[i], T[i + 1], sub + 1) for i in range(len(T) - 1)]))
    if lod == 2: t = T[[0, 2, 4, 6, 7, 8, 9, 10, 12]] if not bus else T[[0, 2, 5, 8, 9, 10, 12]]
    P, N = b.full(s, t); uv = np.stack(np.broadcast_arrays(s[None, :], t[:, None]), -1); uv = np.stack([.002 + uv[..., 0] * .996, .008 + uv[..., 1] * .984], -1); a, k = P.shape[:2]; i, j = np.meshgrid(np.arange(a - 1), np.arange(k - 1), indexing='ij'); q = (i * k + j).ravel(); I = np.concatenate([np.stack([q, q + k, q + 1], 1), np.stack([q + 1, q + k, q + k + 1], 1)]); p, n, w = P.reshape(-1, 3), N.reshape(-1, 3), uv.reshape(-1, 2)
    f = np.cross(p[I[:, 1]] - p[I[:, 0]], p[I[:, 2]] - p[I[:, 0]]); I = I[np.linalg.norm(f, axis=1) > 1e-9]; f = np.cross(p[I[:, 1]] - p[I[:, 0]], p[I[:, 2]] - p[I[:, 0]])
    if (f * n[I[:, 0]]).sum() < 0: I = I[:, ::-1]
    d = np.min([np.hypot(p[:, 2] - z, p[:, 1] - c['r']) - c['arch'] for z in c['axle']], 0); p, n, w, I = clip(p, n, w, I, d); m.add(p, n, I, BUS if bus else SKIN, (w + [0, cell]) * [.5, 1 if name == 'super' else .125])
    Q, dense = D['P'], ~D['cut']; sx = Q[..., 0].ravel()[dense.ravel()]; sy, sz = Q[..., 1].ravel()[dense.ravel()], Q[..., 2].ravel()[dense.ravel()]; low = sy < c['rings'][H][3][2] + .1; sx, sy, sz = sx[low], sy[low], sz[low]
    skin = lambda y, z: np.array([sx[np.argmin((sy - v) ** 2 + (sz - u) ** 2 - .02 * (sx > .5))] for v, u in zip(np.atleast_1d(y), np.atleast_1d(z))])
    bot = c['rings'][1][3][2]
    for ax in c['axle']:                                      # the wheel's housing: the turned-in lip, then the dark
        e = np.arcsin(np.clip((bot - .02 - c['r']) / c['arch'], -1, 1)); h = np.linspace(e, np.pi - e, (17, 9, 6)[lod]); y, z = c['r'] + np.sin(h) * c['arch'], ax + np.cos(h) * c['arch']; x = skin(y + np.sin(h) * .012, z + np.cos(h) * .012) - .001; row = lambda dx, g=1.0: np.stack([x + dx, c['r'] + (y - c['r']) * g, ax + (z - ax) * g], -1); nn = np.stack([x * 0, -np.sin(h), -np.cos(h)], -1); hold = np.stack([np.full_like(x, .30), y, z], -1)
        if lod < 2: G = np.stack([row(0), row(-.028)]); m.grid(G, TRIM if c.get('clad') and c['clad'][1] else PAINTED, N=np.stack([nn, nn]))
        G = np.stack([row(-.028 if lod < 2 else 0), row(-.30, 1.02)]); m.grid(G, DARK, N=np.stack([nn, nn])); inner = row(-.30, 1.02); mid = inner.mean(0); G = np.stack([inner, np.tile([inner[:, 0].min(), .12, ax], (len(h), 1))]); m.grid(G, DARK, N=np.tile([1., 0, 0], G.shape[:2] + (1,)))
        wheel(m, name, ax, ax > 0, lod)
    zz = np.array([c['rings'][0][0] + .06, c['rings'][0][1] - .08]); y0 = c['rings'][0][3][2] + .03; m.add([[0, y0, zz[0]], [.60 * c['W'] / 1.8, y0, zz[0]], [.60 * c['W'] / 1.8, y0, zz[1]], [0, y0, zz[1]]], [[0, -1, 0]] * 4, [(0, 1, 2), (0, 2, 3)], DARK)
    if name == 'busR': return m, one
    # mirrors, handles, rails, wipers, plates
    mz, my = c['mirror']; mx = skin([my - .06], [mz])[0]
    if bus: m.box((1.30, 2.10, 5.28), (.06, .19, .05), TRIM); m.box((1.22, 2.36, 5.25), (.10, .02, .02), TRIM)
    else:
        big = 1.35 if name in ('van', 'pickup') else 1; tall = 1.5 if name == 'van' else 1; hx, hy, hz = .098 * big ** .5, .066 * big * tall, .062; X = mx + hx + .035
        if lod < 2: blob(m, (X, my, mz), (hx, hy, hz), PAINTED if name not in ('van',) else TRIM, *((8, 14) if lod == 0 else (4, 8)), p=3.0)
        else: m.box((X, my, mz), (hx * .9, hy * .9, hz * .8), PAINTED if name != 'van' else TRIM)
        if lod == 0: m.add([[X - hx * .86, my - hy * .8, mz - hz * 1.002], [X + hx * .86, my - hy * .8, mz - hz * 1.002], [X + hx * .86, my + hy * .8, mz - hz * 1.002], [X - hx * .86, my + hy * .8, mz - hz * 1.002]], [[0, 0, -1]] * 4, [(0, 2, 1), (0, 3, 2)], GLASSY)
        if lod < 2: m.box((mx + .03, my - hy * .7, mz + .01), (.06, .018, .028), TRIM)
    if lod == 0:
        for z, y in c['handle']: x = skin([y], [z - .08])[0]; blob(m, (x + .010, y, z - .085), (.013, .013, .098), PAINTED if name not in ('van', 'pickup') else TRIM, 6, 8, p=3.2)
    if name in ('estate', 'suv') and lod < 2:
        u = np.linspace(.27, .70, (14, 6)[lod]); K = b.at(u, [T[c['top'] + 1] + .004])[0]; K[:, 0] -= .015; lift = .034 * np.minimum(1, np.minimum(np.linspace(0, 9, len(u)), np.linspace(9, 0, len(u)))); q = [(-.012, -.02), (-.012, .012), (.012, .012), (.012, -.02)]; G = np.stack([K + np.stack([np.full(len(u), dx), lift + dy, np.zeros(len(u))], -1) for dx, dy in q]); m.grid(G, RIM if name == 'estate' else TRIM)
        if m.N[-1].reshape(G.shape)[1:3, :, 1].sum() < 0: m.N[-1] = -m.N[-1]; m.I[-1] = m.I[-1][:, ::-1]
    if name == 'super':
        x = np.linspace(0, .86, (12, 5)[lod]); k = np.linspace(0, TAU, (15, 9)[lod]); lift = -.05 * (x / .86) ** 4; G = np.stack([np.stack([x, 1.085 + lift + .017 * np.sin(q) + .020 * np.cos(q) * -1, -2.03 + .135 * np.cos(q) + .02 * (x / .86) ** 2], -1) for q in k]); N = np.stack([np.stack([x * 0, np.full_like(x, np.sin(q)), np.full_like(x, .25 * np.cos(q))], -1) for q in k]); m.grid(G, TRIM, N=N, flip=True)
        m.box((.875, 1.05, -2.02), (.008, .065, .15), PAINTED); m.box((.52, .955, -1.97), (.010, .115, .055), TRIM)
        for x0 in (.20, .33): h = np.linspace(0, TAU, (17, 9)[lod]); at = lambda q, z: np.stack([x0 + np.cos(h) * q, .565 + np.sin(h) * q, np.full_like(h, z)], -1); G = np.stack([at(.040, -2.06), at(.052, -2.20), at(.044, -2.20), at(.042, -2.08)]); m.grid(G, RIM, flip=True); G = np.stack([at(.043, -2.10), at(.001, -2.10)]); m.grid(G, DARK, N=np.tile([0., 0, -1], G.shape[:2] + (1,)))
        for x0 in (.12, .32, .52): m.box((x0, .33, -1.98), (.007, .075, .16), TRIM)
        m.box((.45, .118, 2.10), (.45, .010, .11), TRIM); m.box((.975, .165, .02), (.022, .020, .86), TRIM)
    X_, Y_, Z_ = D['P'][..., 0], D['P'][..., 1], D['P'][..., 2]
    for y, mat, sg in ((c['plate'][0], PLF, 1), (c['plate'][1], PLR, -1)):
        col = -1 if sg > 0 else 0; o = np.argsort(np.abs(Y_[:, col] - y) + (Y_[:, col] > c['rings'][H][3][2]) * 9)[0]; z = Z_[o, col]; n = D['N'][o, col]; n = np.array([0, np.clip(n[1], -.35, .35), n[2]]); n /= np.linalg.norm(n); up = np.array([0, abs(n[2]), -n[1] * np.sign(n[2])]); cc = np.array([0, y, z]) + n * .012; q = [cc + np.array([ex * .26, 0, 0]) + up * ey * .0555 for ex, ey in ((-1, -1), (1, -1), (1, 1), (-1, 1))]; one.add(q, [n] * 4, [(0, 1, 2), (0, 2, 3)] if sg > 0 else [(0, 2, 1), (0, 3, 2)], mat, [(0, 0), (1, 0), (1, 1), (0, 1)] if sg > 0 else [(1, 0), (0, 0), (0, 1), (1, 1)])
        if lod == 0: q = [cc - n * .006 + np.array([ex * .272, 0, 0]) + up * ey * .066 for ex, ey in ((-1, -1), (1, -1), (1, 1), (-1, 1))]; one.add(q, [n] * 4, [(0, 1, 2), (0, 2, 3)] if sg > 0 else [(0, 2, 1), (0, 3, 2)], TRIM)
    if lod == 0 and not bus:
        fr = D['P'][:, -1]; to, ti = T[H], T[c['top']]
        def arm(u0, u1, t0, t1, sgn0, sgn1, w=.007):          # a wiper: from one spot on the glass to another
            g = np.linspace(0, 1, 7); A = b.at(np.array([u0]), [t0])[0, 0] * [sgn0, 1, 1]; B = b.at(np.array([u1]), [t1])[0, 0] * [sgn1, 1, 1]; L = A + (B - A) * g[:, None]; sx_ = np.linspace(.86, 1, 50); K, KN = b.full(sx_, np.linspace(to, to + (ti - to) * .35, 24)); K, KN = K.reshape(-1, 3), KN.reshape(-1, 3); K = np.concatenate([K, K * [-1, 1, 1]]); KN = np.concatenate([KN, KN * [-1, 1, 1]]); o = [np.argmin(((K - v) ** 2).sum(1)) for v in L]; n = KN[o]; L = L + n * .014; d = np.gradient(L, axis=0); sd = np.cross(n, d); sd /= np.linalg.norm(sd, axis=1, keepdims=True); one.grid(np.stack([L - sd * w, L + n * .006, L + sd * w]), TRIM)
            if (one.N[-1] * np.tile(n, (3, 1))).sum() < 0: one.N[-1] = -one.N[-1]; one.I[-1] = one.I[-1][:, ::-1]
        g = (ti - to) * .10; arm(.915, .975, to + g * .5, to + g * 1.05, 1, -1); arm(.985, .90, to + g * .6, to + g * 1.3, -1, -1)
        zc = -.55 * c['L'] / 4.3 if name != 'pickup' else -.3; q = ring(c['rings'][-1], np.linspace(0, 1, 80)); zc = max(zc, q[0, 2] + .06); y1 = np.interp(zc, q[:, 2], q[:, 1]) - .004
        if name not in ('van',): one.add([[-.018, y1 - .012, zc + .10], [.018, y1 - .012, zc + .10], [0, y1 + .045, zc - .06], [.016, y1 - .012, zc - .09], [-.016, y1 - .012, zc - .09]], [[-1, .5, .6], [1, .5, .6], [0, .8, 0], [1, .3, -.6], [-1, .3, -.6]], [(0, 1, 2), (1, 3, 2), (3, 4, 2), (4, 0, 2)], PAINTED)
    return m, one

def shade(P, N, tri, wheelish):                               # how much sky each point sees, ground below at nothing
    if BVHTree is None: return np.ones(len(P))
    V = [Vector(p) for p in tri[0]]; g = len(V); V += [Vector(q) for q in ((-8, 0, -8), (8, 0, -8), (8, 0, 8), (-8, 0, 8))]; bv = BVHTree.FromPolygons(V, [tuple(map(int, t)) for t in tri[1]] + [(g, g + 1, g + 2), (g, g + 2, g + 3)]); rng = np.random.default_rng(4); n = 72; i = np.arange(n) + .5; ph = i * 2.399963; ct = np.sqrt(1 - i / n); L = np.stack([np.cos(ph) * np.sqrt(1 - ct ** 2), np.sin(ph) * np.sqrt(1 - ct ** 2), ct], 1); out = np.zeros(len(P))
    for k, (p, m) in enumerate(zip(P, N)):
        a = np.cross(m, [0, 1, 0] if abs(m[1]) < .9 else [1, 0, 0]); a /= np.linalg.norm(a); d = L[:, :1] * a + L[:, 1:2] * np.cross(m, a) + L[:, 2:] * m; o = Vector(p + m * .012); f = 0
        for v in d: hit = bv.ray_cast(o, Vector(v), 2.2); f += 1 if hit[0] is None else (min(1, hit[3] / 2.2) ** 1.5 * .55 + (.32 if hit[2] >= len(tri[1]) else 0))
        out[k] = min(1, f / n * 1.12)
    return out

if __name__ == '__main__':
    out = sys.argv[sys.argv.index('--') + 1] if '--' in sys.argv else '.'; os.makedirs(out, exist_ok=True); own = 'super' in sys.argv; names = ['super'] if own else ['small', 'hatch', 'estate', 'suv', 'van', 'pickup', 'busL', 'busR']; file, tall = ('super', 256) if own else ('cars', 2048); A = np.zeros((tall, 2048, 3), np.uint8); F, out_ = {}, pack.File()
    enc = lambda v, r: np.clip(np.round((.5 + v / (2 * r)) * 255), 0, 255).astype(np.uint8)
    for i, nm in enumerate(names): D = F[nm] = field(nm)[1] if not DRAFT else {k: (np.repeat(np.repeat(v, 4, 0), 4, 1) if getattr(v, "ndim", 0) >= 2 else v) for k, v in field(nm, 256, 64)[1].items()}; y = i * 256; A[y:y + 256, :1024] = np.stack([enc(D['L'] - .03, .03), enc(D['G'], .06), enc(D['K'], .06)], -1); A[y:y + 256, 1024:] = np.stack([enc(D['H'], .06), enc(D['D'], .06), np.zeros_like(D['L'], np.uint8)], -1); print('skin', nm, flush=True)
    im = oiio.ImageBuf(oiio.ImageSpec(2048, tall, 3, oiio.UINT8)); im.set_pixels(oiio.ROI(0, 2048, 0, tall), np.ascontiguousarray(A / 255., np.float32)); im.specmod().attribute('Compression', 'lossless'); im.write(os.path.join(out, file + '.webp'))
    for i, nm in enumerate(names):
        for lod in range(2 if own else 3):
            m, one = build(nm, lod, F[nm], i); parts = {}
            if lod == 0: H0 = m.done(); tri = (np.concatenate([H0[0], H0[0] * [-1, 1, 1]]), np.concatenate([H0[4], H0[4] + len(H0[0])]))
            for key, q in (('h', m), ('w', one)):
                if not q.n: continue
                P, N, UV, M, I = q.done(); ao = shade(P, N, tri, M[:, 1] > 0); I, inv = pack.order(I.ravel(), len(P)); P, N, UV, M, ao = P[inv], N[inv], UV[inv], M[inv], ao[inv]; q = np.round(np.concatenate([P, M[:, 2:3]], 1) * 5000); u = np.round(np.clip(UV, 0, 1) * 65535); parts[key] = [len(P), len(I)]; out_.add(f'{nm}{lod}{key}', I, [*q.T, *u.T], [*np.round(N * 127).T, np.round(ao * 127), M[:, 0], M[:, 1], np.round(M[:, 3] * 100)])
            print(nm, lod, parts, flush=True)
    out_.save(os.path.join(out, file + '.gz')); print('bytes', *(os.path.getsize(os.path.join(out, file + e)) for e in ('.gz', '.webp')))
