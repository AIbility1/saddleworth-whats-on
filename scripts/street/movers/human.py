# Reads the MakeHuman base body, its shape targets and its clothes (all CC0), makes a person, lowers the arms and fits the joints to the ones the street's walk uses.
import os, gzip, json, re, numpy as np
HIP, KNEE, ANK, SHO, ELB, NECK = .905, .475, .08, 1.39, 1.11, 1.49      # as in app/street/folk.js

def obj(fn):
    V, T, F, G, g = [], [], [], [], ''
    for l in open(fn, encoding='utf8', errors='replace'):
        p = l.split()
        if not p: continue
        if p[0] == 'v': V.append([float(q) for q in p[1:4]])
        elif p[0] == 'vt': T.append([float(q) for q in p[1:3]])
        elif p[0] == 'g': g = p[1] if len(p) > 1 else ''
        elif p[0] == 'f': c = [q.split('/') for q in p[1:]]; F.append([(int(q[0]) - 1, int(q[1]) - 1 if len(q) > 1 and q[1] else -1) for q in c]); G.append(g)
    return np.array(V), np.array(T) if T else np.zeros((1, 2)), F, G

class Base:
    def __init__(b, root):                               # root: the mpfb data folder
        b.root = root; b.V, b.T, b.F, b.G = obj(os.path.join(root, '3dobjs', 'base.obj')); b.J = {}
        for f, g in zip(b.F, b.G):
            if g.startswith('joint-'): b.J.setdefault(g[6:], set()).update(i for i, _ in f)
        b.J = {k: np.array(sorted(v)) for k, v in b.J.items()}; b.W = b.weights()
    def weights(b):                                      # the share of each vertex that each limb carries
        w = json.load(open(os.path.join(b.root, 'rigs', 'standard', 'weights.default.json')))['weights']; n = len(b.V); out = {k: np.zeros(n) for k in ('arm1L', 'arm2L', 'handL', 'arm1R', 'arm2R', 'handR', 'leg1L', 'leg2L', 'footL', 'leg1R', 'leg2R', 'footR', 'head', 'neck', 'chest', 'pelvis')}; tot = np.zeros(n)
        def part(bn):
            s = 'L' if bn.endswith('.L') else 'R' if bn.endswith('.R') else ''; q = bn.split('.')[0]
            if s:
                if q.startswith('upperarm'): return 'arm1' + s
                if q.startswith('lowerarm'): return 'arm2' + s
                if re.match('wrist|finger|metacarpal', q): return 'hand' + s
                if q.startswith('upperleg'): return 'leg1' + s
                if q.startswith('lowerleg'): return 'leg2' + s
                if re.match('foot|toe', q): return 'foot' + s
                if re.match('clavicle|shoulder|breast', q): return 'chest'
                if q.startswith('pelvis'): return 'pelvis'
                return 'head'
            if q.startswith('neck'): return 'neck'
            if q in ('root', 'spine05', 'spine04'): return 'pelvis'
            if q.startswith('spine'): return 'chest'
            return 'head'
        for bn, L in w.items():
            k = part(bn)
            for i, v in L:
                if i < n: out[k][i] += v; tot[i] += v
        for k in out: out[k] /= np.maximum(tot, 1e-9)
        return out
    def target(b, rel):
        fn = os.path.join(b.root, 'targets', rel); D = np.zeros_like(b.V)
        for ext, op in (('.target.gz', gzip.open), ('.target', open)):
            if os.path.exists(fn + ext):
                for l in op(fn + ext, 'rt', encoding='utf8'):
                    p = l.split()
                    if len(p) == 4 and p[0][0] != '#': D[int(p[0])] = [float(q) for q in p[1:]]
                return D
        raise FileNotFoundError(fn)

def turn(P, c, a, ax):                                   # turn points about c
    C, S = np.cos(a), np.sin(a); Q = P - c; R = {'x': [[1, 0, 0], [0, C, -S], [0, S, C]], 'y': [[C, 0, S], [0, 1, 0], [-S, 0, C]], 'z': [[C, -S, 0], [S, C, 0], [0, 0, 1]]}[ax]; return Q @ np.array(R).T + c

def person(b, mix):                                      # mix: {target: share}. Returns the base mesh in metres, feet on the ground
    V = b.V.copy()
    for k, w in mix.items(): V = V + b.target(k) * w
    return V * .1

TWIST = -.6                                              # how far the hands turn in, so the thumbs lead
def settle(b, V, X, WX):
    # V: shaped base (for its joints). X: points to move (body or clothes), WX: their weights. Lowers the arms, then stretches the legs and trunk a little so hip, knee and shoulder stand where the walk expects them
    J = {k: V[i].mean(0) for k, i in b.J.items()}; X = X.copy(); info = {}
    for s, sg in (('l', 1), ('r', -1)):
        S = s.upper(); sh, el, ha = J[f'{s}-shoulder'], J[f'{s}-elbow'], J[f'{s}-hand']; a1, a2, h = WX['arm1' + S], WX['arm2' + S], WX['hand' + S]; low = a1 + a2 + h; d = el - sh; ang = np.arctan2(d[0] * sg, -d[1]); go = -(ang - .075) * sg; Y = turn(X, sh, go, 'z'); el2 = turn(el, sh, go, 'z'); ha2 = turn(ha, sh, go, 'z'); d2 = ha2 - el2; ang2 = np.arctan2(d2[0] * sg, -d2[1]); go2 = -(ang2 - .05) * sg; k2 = (a2 + h)[:, None] / np.maximum(low, 1e-6)[:, None]; Z = turn(Y, el2, go2, 'z'); fw = np.arctan2(turn(ha2, el2, go2, 'z')[2] - el2[2], el2[1] - turn(ha2, el2, go2, 'z')[1]); Z = turn(Z, el2, fw * .8, 'x'); Y = Y * (1 - k2) + Z * k2; ha3 = turn(turn(ha2, el2, go2, 'z'), el2, fw * .8, 'x'); ax = el2 - ha3; ln = np.linalg.norm(ax); along = np.clip(((el2 - Y) @ ax) / ln / ln, 0, 1); tw = np.clip((h + a2 * along) / np.maximum(low, 1e-6), 0, 1); T = np.zeros_like(Y); nb = 12
        for q in range(nb + 1): m = np.round(tw * nb) == q; T[m] = about(Y[m], ha3, ax, -sg * TWIST * q / nb)
        T = T * (1 - h[:, None]) + turn(T, ha3, -sg * .20, 'z') * h[:, None]
        Y = T; X = X * (1 - low[:, None]) + Y * low[:, None]; info[s] = (sh, el2)
    for s, sg in (('l', 1), ('r', -1)):                  # feet together, and hip, knee and ankle one above the other
        S = s.upper(); hp, kn_, an_ = J[f'{s}-upper-leg'], J[f'{s}-knee'], J[f'{s}-ankle']; f = WX['foot' + S]; lg = np.clip(WX['leg1' + S] + WX['leg2' + S] + f, 0, 1); a = -sg * (np.arctan2(abs(an_[0]) - abs(hp[0]), hp[1] - an_[1]) - np.arctan2(.084 - abs(hp[0]), hp[1] - an_[1])); Y = turn(X, hp, a, 'z'); an2, kn2 = turn(an_, hp, a, 'z'), turn(kn_, hp, a, 'z'); Y = Y * (1 - f[:, None]) + turn(Y, an2, -a, 'z') * f[:, None]; Y[:, 2] -= np.interp(Y[:, 1], [an2[1], kn2[1], hp[1]], [an2[2] - hp[2], kn2[2] - hp[2], 0]); X = X * (1 - lg[:, None]) + Y * lg[:, None]; J[f'{s}-knee'], J[f'{s}-ankle'] = kn2, an2
    g = min(V[J_][:, 1].min() for J_ in [np.arange(13380)]); hip = (J['l-upper-leg'][1] + J['r-upper-leg'][1]) / 2 - g; kn = J['l-knee'][1] - g; an = J['l-ankle'][1] - g; sho = J['l-shoulder'][1] - g; y = X[:, 1] - g; top = V[:13380, 1].max() - g; info['top'] = top; info['joint'] = (hip, kn, an, sho)
    # the same stretch for everything up the body, so it stays smooth
    ks = [0, an, kn, hip, sho, top]; kd = [0, ANK, KNEE, HIP, SHO, SHO + (top - sho) * (SHO - HIP) / (sho - hip)]; y2 = np.interp(y, ks, kd); y2 = np.where(y > top, kd[-1] + (y - top) * (SHO - HIP) / (sho - hip), y2); y2 = np.where(y < 0, y, y2); k = (SHO - HIP) / (sho - hip); X[:, 1] = y2; X[:, 0] *= k; X[:, 2] = (X[:, 2] - J['l-upper-leg'][2]) * k
    # arms: slide them so the elbow comes to the height the walk bends it at
    for s, sg in (('l', 1), ('r', -1)):
        S = s.upper(); sh, el = info[s]; e = np.interp(el[1] - g, ks, kd); low = (WX['arm1' + S] + WX['arm2' + S] + WX['hand' + S]); X[:, 1] = np.where(low > .02, np.where(X[:, 1] < SHO, SHO - (SHO - X[:, 1]) * (1 + ((SHO - ELB) / (SHO - e) - 1) * np.clip(low, 0, 1)), X[:, 1]), X[:, 1]); info[s + 'x'] = (abs(sh[0]) * k, abs(el[0]) * k, (el[2] - J['l-upper-leg'][2]) * k)
    info['scale'] = k; return X, info

def mhclo(fn):                                           # a piece of clothing: which three points of the body each of its own hangs from
    d = dict(obj=None, map=[], scale={}, delete=set(), material=None); mode = None
    for l in open(fn, encoding='utf8', errors='replace'):
        p = l.split()
        if not p or p[0].startswith('#'): continue
        if p[0] in ('obj_file', 'material'): d['obj' if p[0] == 'obj_file' else 'material'] = p[1]
        elif p[0] in ('x_scale', 'y_scale', 'z_scale'): d['scale'][p[0][0]] = (int(p[1]), int(p[2]), float(p[3]))
        elif p[0] == 'verts': mode = 'v'
        elif p[0] == 'delete_verts': mode = 'd'
        elif mode == 'v' and re.match(r'^-?\d', p[0]): q = [float(x) for x in p]; d['map'].append(([int(q[0])] * 3, [1, 0, 0], [0, 0, 0]) if len(q) == 1 else ([int(x) for x in q[:3]], q[3:6], q[6:9] if len(q) >= 9 else [0, 0, 0]))
        elif mode == 'd':
            q = l.replace('-', ' - ').split(); i = 0
            while i < len(q):
                if i + 2 < len(q) and q[i + 1] == '-': d['delete'].update(range(int(q[i]), int(q[i + 2]) + 1)); i += 3
                else: d['delete'].add(int(q[i])); i += 1
        elif not re.match(r'^-?\d', p[0]): mode = None
    d['I'] = np.array([m[0] for m in d['map']]); d['w'] = np.array([m[1] for m in d['map']], float); d['o'] = np.array([m[2] for m in d['map']], float); return d
def wearit(b, V, c):                                     # where its points come on this body, and how they are carried
    sc = np.array([abs(V[c['scale'][k][0]][i] - V[c['scale'][k][1]][i]) / c['scale'][k][2] if k in c['scale'] else .1 for i, k in enumerate('xyz')]); P = (V[c['I']] * c['w'][..., None]).sum(1) + c['o'] * sc; W = {k: np.clip((v[c['I']] * c['w']).sum(1), 0, 1) for k, v in b.W.items()}; return P, W

sm = lambda a, c, v: (lambda t: t * t * (3 - 2 * t))(np.clip((v - a) / (c - a), 0, 1))
class Mesh:                                              # P points, F faces of (point, place on the picture), W weights by limb
    def __init__(s, P, F, uv, W): s.P, s.F, s.uv, s.W = P, F, uv, W
    def only(s, keep): return Mesh(s.P, [f for f in s.F if keep(f)], s.uv, s.W)

def about(P, c, ax, a): ax = ax / np.linalg.norm(ax); Q = P - c; return c + Q * np.cos(a) + np.cross(ax, Q) * np.sin(a) + ax * (Q @ ax)[:, None] * (1 - np.cos(a))
def hands(b, V):                                         # fingers a little curled, as they hang
    V = V.copy(); raw = json.load(open(os.path.join(b.root, 'rigs', 'standard', 'weights.default.json')))['weights']; J = {k: V[i].mean(0) for k, i in b.J.items()}
    for s in 'lr':
        S = s.upper(); a, c, d = J[f'{s}-hand'], J[f'{s}-finger-2-1'], J[f'{s}-finger-5-1']; ax = d - c; ax = ax / np.linalg.norm(ax); palm = np.cross((c + d) / 2 - a, ax) * (1 if s == 'l' else -1)
        mid3 = J[f'{s}-finger-3-4'] - J[f'{s}-finger-3-1']; mid3 = mid3 / np.linalg.norm(mid3); nrm = np.cross(ax, mid3)
        w = np.zeros(len(V)); p0 = J[f'{s}-finger-1-1']; d0 = J[f'{s}-finger-1-4'] - p0; d0 = d0 / np.linalg.norm(d0)  # the thumb lies in
        for q in (1, 2, 3):
            for i, v in raw.get(f'finger1-{q}.{S}', []): w[i] += v
        T = about(V, p0, np.cross(d0, mid3), .60 * np.arccos(np.clip(d0 @ mid3, -1, 1))); w = np.clip(w, 0, 1)[:, None]; V = V * (1 - w) + T * w
        for fi in (2, 4, 5):                             # and closer together
            w = np.zeros(len(V))
            for q in (1, 2, 3):
                for i, v in raw.get(f'finger{fi}-{q}.{S}', []): w[i] += v
            p0 = J[f'{s}-finger-{fi}-1']; d0 = J[f'{s}-finger-{fi}-4'] - p0; d0 = d0 / np.linalg.norm(d0); an = np.arctan2(np.cross(d0, mid3) @ nrm, d0 @ mid3) * 1.0; T = about(V, p0, nrm, an); V = V * (1 - w[:, None]) + T * w[:, None]
        for fi in (2, 3, 4, 5):
            for k in (3, 2, 1):
                w = np.zeros(len(V))
                for q in range(k, 4):
                    for i, v in raw.get(f'finger{fi}-{q}.{S}', []): w[i] += v
                p = V[b.J[f'{s}-finger-{fi}-{k}']].mean(0); ang = (.28 + .05 * fi, .46, .34)[k - 1]; T = about(V, p, ax, ang if (np.cross(ax, V[b.J[f'{s}-finger-{fi}-4']].mean(0) - p) @ palm) > 0 else -ang); V = V * (1 - w[:, None]) + T * w[:, None]
    return V

def tube(R, n, W=None, sq=1., shut=False):               # rings: y, half width, front, back, middle x, middle z
    P, F, uv = [], [], []
    for i, r in enumerate(R):
        y, w, f, k, x, z = (*r, 0, 0, 0, 0)[:6]
        for j in range(n + 1): a = j / n * 2 * np.pi; s, c = np.sin(a), np.cos(a); e = lambda q: np.sign(q) * abs(q) ** sq; P.append((x + e(s) * w, y, z + e(c) * (f if c > 0 else k))); uv.append((j / n, i / (len(R) - 1)))
    for i in range(len(R) - 1):
        for j in range(n): a = i * (n + 1) + j; q = (a, a + n + 1, a + n + 2, a + 1); F.append([(v, v) for v in q])
    return np.array(P, float), F, np.array(uv)
def sheet(nu, nv, fn): P = [fn(i / nu, j / nv) for i in range(nu + 1) for j in range(nv + 1)]; F = [[(v, v) for v in (i * (nv + 1) + j, (i + 1) * (nv + 1) + j, (i + 1) * (nv + 1) + j + 1, i * (nv + 1) + j + 1)] for i in range(nu) for j in range(nv)]; return np.array(P, float), F, np.array([(i / nu, j / nv) for i in range(nu + 1) for j in range(nv + 1)], float)
def near(b, Q, P, ok=None):                              # carried as the nearest bit of the body is
    I = np.nonzero(ok if ok is not None else np.arange(len(Q)) < 13380)[0]; o = [I[np.argmin(((Q[I] - p) ** 2).sum(1))] for p in P]; return {k: v[o] for k, v in b.W.items()}
def strap(A, p, q, w, g, n=30):                         # a band pulled tight round a garment, in the upright plane through two points seen from the front
    d = np.array(q, float) - p; d /= np.linalg.norm(d); o = np.array([-d[1], d[0]]); r = A[:, :2] - p; L = np.linalg.norm(np.array(q, float) - p); k = (abs(r @ o) < .022) & (r @ d > -.012) & (r @ d < L); T = np.c_[(r @ d)[k], A[k, 2]]; T = T[np.lexsort((T[:, 1], T[:, 0]))]
    def half(T):
        H = []
        for t in T:
            while len(H) > 1 and (H[-1][0] - H[-2][0]) * (t[1] - H[-1][1]) - (H[-1][1] - H[-2][1]) * (t[0] - H[-1][0]) <= 0: H.pop()
            H.append(t)
        return H
    H = np.array(half(T)[:-1] + half(T[::-1])[:-1]); c = H.mean(0); H = H + (H - c) / np.linalg.norm(H - c, axis=1)[:, None] * g; H = np.r_[H, H[:1]]; s = np.r_[0, np.cumsum(np.linalg.norm(np.diff(H, axis=0), axis=1))]; at = lambda t: np.array([np.interp(t * s[-1], s, H[:, k]) for k in (0, 1)])
    def fn(a, t): u = (at(a) * 2 + at((a + .012) % 1) + at((a - .012) % 1)) / 4; x = np.array(p) + d * u[0] + o * (t - .5) * w; return (x[0], x[1], u[1])
    return sheet(n, 1, fn)
def shell(Q, F, W, off, keep, lift=None):                # a skin's faces pushed outwards: hats, hoods
    n = np.zeros_like(Q)
    for f in F:
        i = [q for q, _ in f]; c = np.cross(Q[i[1]] - Q[i[0]], Q[i[2]] - Q[i[0]]); n[i] += c
    n /= np.maximum(np.linalg.norm(n, axis=1), 1e-12)[:, None]; nb = {}
    for f in F:
        for a, c in zip(f, f[1:] + f[:1]): nb.setdefault(a[0], set()).add(c[0]); nb.setdefault(c[0], set()).add(a[0])
    for _ in range(6): n = np.array([n[i] if i not in nb else n[[i, *nb[i]]].mean(0) for i in range(len(n))])
    n /= np.maximum(np.linalg.norm(n, axis=1), 1e-12)[:, None]; P = Q + n * (off(Q)[:, None] if callable(off) else off); return P

def extras(b, Q, S3, kn, PART, C):                           # what is made here rather than fetched: hats, hood, scarf, bags, skirts
    out = {}; W = b.W; body = [f for f, g in zip(b.F, b.G) if g == 'body']; top = Q[:13380, 1].max(); hz = lambda k: {q: np.full(k, float(q == 'head')) for q in W}; ch = lambda k: {q: np.full(k, float(q == 'chest')) for q in W}
    J = {k: Q[i].mean(0) for k, i in b.J.items()}; ey = J['l-eye'][1]; chin = Q[(np.arange(len(Q)) < 13380) & (abs(Q[:, 0]) < .012) & (Q[:, 2] > J['l-eye'][2] - .02) & (Q[:, 1] < ey - .085) & (W['head'] > .5)]; H_ = top - ey
    # ears and hair pressed flat first, then pushed out: a knitted hat with a turned-up edge
    skull = Q.copy(); wd = np.interp(Q[:, 1], [ey - .06, ey, ey + .05, top], [.072, .076, .074, .03]); skull[:, 0] = np.sign(Q[:, 0]) * np.minimum(abs(Q[:, 0]), wd); line = lambda f: np.mean([Q[i, 1] for i, _ in f]) > ey + .052 - .055 * np.clip((J['l-eye'][2] - np.mean([Q[i, 2] for i, _ in f])) / .15, 0, 1)
    F = [f for f in body if min(W['head'][i] for i, _ in f) > .8 and line(f)]; P = shell(skull, F, W, lambda q: .017 + .020 * np.clip((q[:, 1] - ey - .06) / (top - ey - .06), 0, 1) + .005 * (q[:, 1] < ey + .075), None); out['beanie'] = (C['ACC'], PART['beanie'], None, Mesh(P, F, b.T, W), 1., .3)
    ring = [i for f in F for i, _ in f if Q[i, 1] < ey + .078]; ce = P[ring].mean(0); hy = lambda a: ey + .058 - .052 * (1 - np.cos(a)) / 2; rx = max(abs(P[ring, 0])) + .003; zf, zb = P[ring, 2].max() + .002, P[ring, 2].min() - .002; mz = (zf + zb) / 2; rz = (zf - zb) / 2
    p, F2, u = sheet(6, 30, lambda s, t: (lambda a, k: (np.sin(a) * (rx + k), hy(a) - .012 + .050 * s, mz + np.cos(a) * (rz + k)))(t * 2 * np.pi, .0065 * np.sin(np.pi * min(1, s * 1.0)) ** .5)); out['rim'] = (C['ACC'], PART['beanie'], None, Mesh(p, F2, u, hz(len(p))), 1., .3)
    # a hood that is up: round the head and down to the shoulders, open at the face
    def hood(s, t): a = np.pi + (t - .5) * 2 * (2.42 - .15 * np.sin(s * 3.1)); y = top + .030 - s * (top + .03 - 1.47); k = np.sin(min(1., s * 1.9 + .02) * np.pi / 2); w = (.100 * k + .055 * max(0, s - .72) / .28); d = .118 * k + .02 * max(0, s - .72) / .28; return (np.sin(a) * w, y, mz + .012 + np.cos(a) * d + .012 * k * max(0, np.cos(a)))
    p, F2, u = sheet(16, 24, hood); out['hood'] = (C['COAT'], PART['hood'], None, Mesh(p, F2, u, near(b, Q, p)), 1., .3)
    # a scarf round the neck with one end hanging
    p, F2, u = tube([[1.565, .055, .060, .058, 0, .0], [1.572, .082, .092, .078, 0, .004], [1.548, .096, .108, .090, 0, .004], [1.52, .094, .104, .092, 0, .002], [1.500, .104, .116, .100, 0, 0], [1.478, .098, .106, .094, 0, 0], [1.470, .06, .07, .06]], 22); p[:, 1] += .008 * np.sin(np.arctan2(p[:, 0], p[:, 2]) * 2 + 1); p[:, 2] += J['neck'][2] if 'neck' in J else 0; out['scarf'] = (C['ACC'], PART['scarf'], None, Mesh(p, F2, u, near(b, Q, p)), 1., .4)
    jk = S3['jacket']; ji = sorted({i for f in jk.F for i, _ in f}); JP = jk.P[ji]; aw = sum(jk.W[k][ji] for k in ('arm1L', 'arm1R', 'arm2L', 'arm2R', 'handL', 'handR')); JP = JP[aw < .35]; KP = kn.P[sum(kn.W[k] for k in ('arm1L', 'arm1R', 'arm2L', 'arm2R', 'handL', 'handR')) < .35]; shz = J['l-shoulder'][2]
    def face(x, y, s=1, A=None): A = JP if A is None else A; k = (abs(A[:, 0] - x) < .035) & (abs(A[:, 1] - y) < .035) & (A[:, 2] * s > shz * s); return (A[k, 2] * s).max() * s if k.any() else shz + .08 * s
    p, F2, u = sheet(9, 4, lambda s, t: (.045 + (t - .5) * .075, 1.50 - .34 * s, face(.045, 1.50 - .34 * max(s, .25)) + .012 + .008 * np.cos((t - .5) * 3))); out['scarf2'] = (C['ACC'], PART['scarfend'], None, Mesh(p, F2, u, ch(len(p))), 1., .5)
    # rucksack with a lid, a front pocket and straps that lie on the shoulders
    bk = face(0, 1.25, -1); box = lambda x, y0, y1, z0, z1, w, n=18: tube([[y1 - .004, w * .45, (z1 - z0) * .22, (z1 - z0) * .22, x, (z0 + z1) / 2], [y1, w * .86, (z1 - z0) * .42, (z1 - z0) * .42, x, (z0 + z1) / 2], [y1 - .03, w, (z1 - z0) / 2, (z1 - z0) / 2, x, (z0 + z1) / 2], [(y0 + y1) / 2, w * 1.03, (z1 - z0) / 2, (z1 - z0) * .53, x, (z0 + z1) / 2], [y0 + .03, w, (z1 - z0) / 2, (z1 - z0) / 2, x, (z0 + z1) / 2], [y0, w * .84, (z1 - z0) * .40, (z1 - z0) * .40, x, (z0 + z1) / 2], [y0 + .004, w * .3, .02, .02, x, (z0 + z1) / 2]], n, sq=.55)
    for k, q, col in (('pack', box(0, 1.00, 1.44, bk - .185, bk + .035, .145), 'ACC'), ('packlid', box(0, 1.365, 1.475, bk - .20, bk + .030, .150), 'DARK'), ('packpoc', box(0, 1.03, 1.23, bk - .235, bk - .17, .105), 'ACC'), ('packL', box(.150, 1.03, 1.16, bk - .15, bk - .04, .030, 10), 'DARK'), ('packR', box(-.150, 1.03, 1.16, bk - .15, bk - .04, .030, 10), 'DARK')): out[k] = (C[col], PART['pack'], None, Mesh(q[0], q[1], q[2], ch(len(q[0]))), 1., .35)
    for A, fl, g in ((JP, 'strapj', .010), (KP, 'strapt', .012)):
        for sg, k in ((1, 'L'), (-1, 'R')):
            p, F2, u = strap(A, (sg * .118, 1.47), (sg * .112, 1.10), .044, g); out[fl + k] = (C['DARK'], PART[fl], None, Mesh(p, F2, u, ch(len(p))), 1., 1.)
    # a shoulder bag, a carrier bag held in the right hand, a telephone
    hx = max(abs(JP[(JP[:, 1] < 1.0) & (JP[:, 1] > .85), 0])); q = box(hx + .016, .80, 1.02, shz - .15, shz + .10, .036); out['bag'] = (C['ACC'], PART['bag'], None, Mesh(q[0], q[1], q[2], ch(len(q[0]))), 1., .4)
    for A, fl, g in ((JP, 'slingj', .008), (KP, 'slingt', .010)): p, F2, u = strap(A, (-.10, 1.45), (hx + .012, .96), .026, g, 36); out[fl] = (C['DARK'], PART[fl], None, Mesh(p, F2, u, ch(len(p))), 1., 1.)
    hc = Q[(W['handR'] > .9)]; hx2, hy2, hz2 = hc[:, 0].mean(), hc[:, 1].min() + .05, hc[:, 2].mean(); hw = lambda k: {q: np.full(k, float(q == 'handR')) for q in W}
    q = tube([[hy2 - .055, .012, .10, .10, hx2, hz2], [hy2 - .10, .055, .135, .135, hx2, hz2], [hy2 - .22, .075, .145, .145, hx2, hz2], [hy2 - .36, .080, .135, .135, hx2, hz2], [hy2 - .385, .06, .11, .11, hx2, hz2], [hy2 - .387, .0, .0, .0, hx2, hz2]], 16, sq=.6); q[0][:, 0] += .006 * np.sin(q[0][:, 1] * 60 + q[0][:, 2] * 40); out['carrier'] = (C['WHITE'], PART['carrier'], None, Mesh(q[0], q[1], q[2], hw(len(q[0]))), 1., .5)
    q = tube([[hy2 + .075, .0, .0, .0, hx2 + .022, hz2 + .015], [hy2 + .075, .0045, .036, .036, hx2 + .022, hz2 + .015], [hy2 - .070, .0045, .036, .036, hx2 + .022, hz2 + .015], [hy2 - .070, .0, .0, .0, hx2 + .022, hz2 + .015]], 8, sq=.3); out['phone'] = (C['DARK'], PART['phone'], None, Mesh(q[0], q[1], q[2], hw(len(q[0]))), 1., 1.)
    # the long part of a coat, and a skirt: hung from the hem above, with folds that open downwards
    low = JP[(JP[:, 1] < JP[:, 1].min() + .09)]; hw_, zf, zb = abs(low[:, 0]).max(), low[:, 2].max(), low[:, 2].min(); y0 = JP[:, 1].min() + .06
    def skirt(y1, grow, n, k, w0, f0, b0, top_):
        def fn(s, t): a = (t * 2 + 1) * np.pi; fold = k * s * (np.sin(a * n) * .6 + np.sin(a * (n * 2 - 1) + 1) * .4); g = 1 + grow * s; return (np.sin(a) * (w0 * g + fold), top_ + (y1 - top_) * s + .006 * np.sin(a * n) * s, (f0 + b0) / 2 + np.cos(a) * ((f0 - b0) / 2 * g + fold))
        return sheet(12, 44, fn)
    legw = lambda p: (lambda v: {q: (v * (.5 if q in ('leg1L', 'leg1R') else 0)) for q in W})(sm(1.0, .62, p[:, 1]))
    q = skirt(.58, .05, 5, .007, hw_ - .001, zf + .002, zb - .002, y0); out['coat'] = (C['COAT'], PART['coat'], None, Mesh(q[0], q[1], q[2], legw(q[0])), 1., .25); jn = S3['jeans']; jp = jn.P[sorted({i for f in jn.F for i, _ in f})]; jt = jp[(jp[:, 1] > .84) & (jp[:, 1] < .93)]; q = skirt(.50, .22, 8, .016, abs(jt[:, 0]).max() + .008, jt[:, 2].max() + .008, jt[:, 2].min() - .008, .98); q[0][:, 0] *= 1 - .12 * sm(.86, .98, q[0][:, 1]); out['skirt'] = (C['LEGS'], PART['skirt'], None, Mesh(q[0], q[1], q[2], legw(q[0])), 1., .25)
    return out
def face(b, Q):                                          # where the eyes, brows, nose and mouth are, so the page can paint them
    J = {k: Q[i].mean(0) for k, i in b.J.items()}; I = np.arange(len(Q)) < 13380; f = Q[I & (abs(Q[:, 0]) < .006) & (Q[:, 1] < J['l-eye'][1] - .01) & (Q[:, 1] > J['l-eye'][1] - .06)]; tip = f[f[:, 2].argmax()]; e = [round(float(x), 4) for x in J['l-eye']]; q = [round(float(x), 4) for x in J['mouth']] if 'mouth' in J else [0, 0, 0]; return dict(eye=e, tip=[round(float(x), 4) for x in tip], mouth=q, lids=[round(float(J[k][1]), 4) for k in ('l-upperlid', 'l-lowerlid')])
