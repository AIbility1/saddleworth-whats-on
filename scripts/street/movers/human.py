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

def settle(b, V, X, WX):
    # V: shaped base (for its joints). X: points to move (body or clothes), WX: their weights. Lowers the arms, then stretches the legs and trunk a little so hip, knee and shoulder stand where the walk expects them
    J = {k: V[i].mean(0) for k, i in b.J.items()}; X = X.copy(); info = {}
    for s, sg in (('l', 1), ('r', -1)):
        S = s.upper(); sh, el, ha = J[f'{s}-shoulder'], J[f'{s}-elbow'], J[f'{s}-hand']; a1, a2, h = WX['arm1' + S], WX['arm2' + S], WX['hand' + S]; low = a1 + a2 + h; d = el - sh; ang = np.arctan2(d[0] * sg, -d[1]); go = -(ang - .075) * sg; Y = turn(X, sh, go, 'z'); el2 = turn(el, sh, go, 'z'); ha2 = turn(ha, sh, go, 'z'); d2 = ha2 - el2; ang2 = np.arctan2(d2[0] * sg, -d2[1]); go2 = -(ang2 - .05) * sg; k2 = (a2 + h)[:, None] / np.maximum(low, 1e-6)[:, None]; Z = turn(Y, el2, go2, 'z'); fw = np.arctan2(turn(ha2, el2, go2, 'z')[2] - el2[2], el2[1] - turn(ha2, el2, go2, 'z')[1]); Z = turn(Z, el2, fw * .8, 'x'); Y = Y * (1 - k2) + Z * k2; X = X * (1 - low[:, None]) + Y * low[:, None]; info[s] = (sh, el2)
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
