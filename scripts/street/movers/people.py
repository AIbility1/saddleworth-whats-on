# Dresses, shades, lowers the detail of and packs the people. blender -b --factory-startup --python people.py -- MPFB_DATA PACKS OUT_FOLDER
import sys, os, numpy as np
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import human as H, pack
import bpy; from mathutils.bvhtree import BVHTree; from mathutils.kdtree import KDTree; from mathutils import Vector
import OpenImageIO as oiio
A = sys.argv[sys.argv.index('--') + 1:]; DATA, PACKS, OUT = A[:3]; b = H.Base(DATA); SYS = PACKS + '/makehuman_system_assets/'
FLAG = ['coat', 'longhair', 'beanie', 'hood', 'scarf', 'pack', 'bag', 'strapj', 'sleeves', 'strapt', 'cap', 'carrier', 'phone', 'beard', 'scarfend', 'skirt', 'jacket', 'bare', 'slingj', 'short2', 'bob', 'tail', 'jumper', 'slingt']  # app/street/folk.js has the same list
NOT = dict(m=('longhair', 'skirt'), f=('beard', 'short'))  # children are the first body, whatever their hair, so the bob and the tail stay on it
PART = {k: i + 1 for i, k in enumerate(FLAG)}; PART['short'] = PART['longhair'];  # one bit: never both on one body
HIDE = lambda k: 100 + PART[k]
PAL = dict(SKIN=0, HAIR=1, COAT=2, LEGS=3, SHOE=4, ACC=5, WHITE=6, DARK=7, EYE=8, SHIRT=9, SOCK=10); SKIN, HAIR, COAT, LEGS, SHOE, ACC, WHITE, DARK, EYE, SHIRT, SOCK = range(11)
sm = H.sm

# ---------- the one picture: detail only, so the page can dye it. A half means the colour as given
N = 1024; AT = np.zeros((N, N, 4), np.float32); AT[..., :3] = .5; AT[..., 3] = 1; TILE = {}
def pic(fn):
    a = oiio.ImageBuf(fn).get_pixels(oiio.FLOAT); a = a[:, :, None] if a.ndim == 2 else a
    if a.shape[2] == 1: a = np.repeat(a, 3, 2)
    return a[..., :4] if a.shape[2] > 3 else np.concatenate([a, np.ones_like(a[..., :1])], 2)
def fit(a, w, h): s = oiio.ImageBuf(oiio.ImageSpec(a.shape[1], a.shape[0], a.shape[2], oiio.FLOAT)); s.set_pixels(oiio.ROI(0, a.shape[1], 0, a.shape[0]), np.ascontiguousarray(a, np.float32)); return oiio.ImageBufAlgo.resize(s, roi=oiio.ROI(0, w, 0, h, 0, 1, 0, a.shape[2])).get_pixels(oiio.FLOAT)
def cover(uv, F, n=512):                                 # which spots of the picture a set of faces uses
    m = np.zeros((n, n), bool)
    for f in F:
        p = np.array([uv[t] for _, t in f]) * [n, -n] + [0, n]
        for i in range(1, len(p) - 1):
            t = p[[0, i, i + 1]]; lo = np.maximum(np.floor(t.min(0)).astype(int) - 1, 0); hi = np.minimum(np.ceil(t.max(0)).astype(int) + 2, n)
            if (hi <= lo).any(): continue
            X, Y = np.meshgrid(np.arange(lo[0], hi[0]) + .5, np.arange(lo[1], hi[1]) + .5); e = t[1] - t[0]; g = t[2] - t[0]; D = e[0] * g[1] - e[1] * g[0]
            if abs(D) < 1e-9: continue
            u = ((X - t[0, 0]) * g[1] - (Y - t[0, 1]) * g[0]) / D; v = (e[0] * (Y - t[0, 1]) - e[1] * (X - t[0, 0])) / D; m[lo[1]:hi[1], lo[0]:hi[0]] |= (u > -.15) & (v > -.15) & (u + v < 1.3)
    return m
def put(name, a, x, y, w, h, crop=(0, 0, 1, 1)): AT[y:y + h, x:x + w] = fit(a, w, h); TILE[name] = (x / N, y / N, w / N, h / N, *crop)
def tuv(name, uv): x, y, w, h, a, c, d, e = TILE[name]; px = .6 / N; return np.c_[np.clip(x + (uv[:, 0] - a) / (d - a) * w, x + px, x + w - px), np.clip(y + (1 - uv[:, 1] - c) / (e - c) * h, y + px, y + h - px)]
grey = lambda a: a[..., :3] @ np.array([.3, .59, .11], np.float32)
def detail(a, masks, lo=.35, hi=1.75):                   # each region divided by its own middle tone
    L = grey(a); O = np.full_like(L, .5); h = L.shape[0]
    for m in masks:
        k = h // m.shape[0]; m = np.repeat(np.repeat(m, k, 0), k, 1)
        if m.any(): O[m] = np.clip(L[m] / max(np.median(L[m]), 1e-3), lo, hi) / 2
    return np.dstack([O, O, O, np.ones_like(O)])

# ---------- one dressed person
Mesh = H.Mesh
def wear(V, d): fn = [f for f in os.listdir(d) if f.endswith('.mhclo')][0]; C = H.mhclo(d + '/' + fn); o, t, F, G = H.obj(d + '/' + C['obj']); P, W = H.wearit(b, V, C); P, _ = H.settle(b, V, P, W); return Mesh(P, F, t, W), C['delete']
def islands(M):                                          # faces that hang together
    p = list(range(len(M.P)))
    def r(i):
        while p[i] != i: p[i] = p[p[i]]; i = p[i]
        return i
    for f in M.F:
        for q, _ in f[1:]: p[r(q)] = r(f[0][0])
    return [r(f[0][0]) for f in M.F]
tris = lambda F: [(f[0], f[i], f[i + 1]) for f in F for i in range(1, len(f) - 1)]
C_ = SYS + 'clothes/'; H1 = PACKS + '/hair01/hair/'
HAIRS = dict(short=SYS + 'hair/short04', short2=SYS + 'hair/short02', bob=H1 + 'toigo_blunt_bob', tail=SYS + 'hair/ponytail01', longhair=SYS + 'hair/long01')

def build(sex):
    g = 'male' if sex == 'm' else 'female'; old = .30; mix = {}
    for age, w in (('young', 1 - old), ('old', old)): mix[f'macrodetails/caucasian-{g}-{age}'] = w; mix[f'macrodetails/universal-{g}-{age}-averagemuscle-averageweight'] = w
    V = H.person(b, mix); Q, info = H.settle(b, V, H.hands(b, V), b.W); parts = {}
    suit, gone = wear(V, C_ + 'male_casualsuit05'); tee, _ = wear(V, C_ + ('male_casualsuit04' if sex == 'm' else 'female_casualsuit01')); kn, _ = wear(V, PACKS + '/shirts01/clothes/toigo_fisherman_sweater')
    for M in (kn, tee): n = normals(M); M.P = M.P + n * (.003 + .027 * sm(1.14, 1.0, M.P[:, 1]) * (abs(M.P[:, 0]) < .19) * (M.P[:, 1] > .8))[:, None]
    # the suit is one mesh: sort it into jacket, shirt and jeans by the colour of its picture
    img = pic(C_ + 'male_casualsuit05/male_casualsuit05_diffuse.png'); hh = img.shape[0]; isl = islands(suit); vote = {}
    for f, i in zip(suit.F, isl): u = np.mean([suit.uv[t] for _, t in f], 0); vote.setdefault(i, []).append(img[min(hh - 1, int((1 - u[1]) * hh)), min(hh - 1, int(u[0] * hh)), :3])
    kind = {i: (lambda c: 'jeans' if c[2] > c[0] * 1.15 else 'shirt' if c[0] > c[1] * 1.08 else 'jacket')(np.median(np.array(v), 0)) for i, v in vote.items()}; S3 = {k: Mesh(suit.P, [f for f, i in zip(suit.F, isl) if kind[i] == k], suit.uv, suit.W) for k in ('jacket', 'shirt', 'jeans')}; print(sex, {k: len(v.F) for k, v in S3.items()}, info['scale'])
    shoe, _ = wear(V, C_ + 'shoes04'); hair = {k: wear(V, d)[0] for k, d in HAIRS.items()}; cap, _ = wear(V, PACKS + '/hats01/clothes/jujube_newsboy_cap'); up = cap.P.mean(0); cap.P = up + (cap.P - up) * [1.13, 1.10, 1.10] - [0, .010, 0]; beard, _ = wear(V, PACKS + '/bodyparts05/clothes/grinsegold_beard_sigmund_wip')
    if not TILE:
        ao = pic(C_ + 'male_casualsuit05/male_casualsuit05_ao.png'); im = img.copy(); im[..., :3] *= .62 + .38 * fit(ao, hh, hh)[..., :3]; put('suit', detail(im, [cover(suit.uv, S3[k].F) for k in S3]), 0, 0, 512, 512)
        for i, d in enumerate(('young_caucasian_male', 'old_caucasian_male', 'young_caucasian_female', 'old_caucasian_female')):
            a = pic([SYS + f'skins/{d}/' + f for f in os.listdir(SYS + 'skins/' + d) if f.endswith('.png')][0]); h = a.shape[0]; c = (.635, .165, 1., .87); a = a[int(c[1] * h):int(c[3] * h), int(c[0] * h):h]; n, w = a.shape[:2]; ey = V[b.J['l-eye']].mean(0); fr = {t for f, gn in zip(b.F, b.G) if gn == 'body' for i, t in f if abs(V[i, 1] - ey[1] + .02) < .07 and V[i, 2] > ey[2] - .03 and abs(V[i, 0]) < .055}; sp = b.T[list(fr)]; mid = np.median(a[np.clip(((1 - sp[:, 1] - c[1]) / (c[3] - c[1]) * n).astype(int), 0, n - 1), np.clip(((sp[:, 0] - c[0]) / (c[2] - c[0]) * w).astype(int), 0, w - 1), :3], 0); hm = cover(b.T, [f for f, gn in zip(b.F, b.G) if gn == 'body' and min(b.W['head'][i] + b.W['neck'][i] for i, _ in f) > .02], 1024); hm = np.repeat(np.repeat(hm, h // 1024, 0), h // 1024, 1)[int(c[1] * h):int(c[3] * h), int(c[0] * h):h]; a = np.where(hm[..., None], a, np.r_[mid, 1.]); r = np.clip(a[..., :3] / mid, .2, 1.8) / 2; put(f'face{i}', np.dstack([r, np.ones_like(r[..., 0])]).transpose(1, 0, 2), 512, i * 170, 320, 170, c)
        for i, nm in enumerate(('shoes04', 'shoes05')): put(nm, detail(pic(C_ + f'{nm}/{nm}_diffuse.png'), [cover(shoe.uv, shoe.F)], .3, 2.), 832, i * 192, 192, 192)
        for nm, fn, x, y, w, h in [(k, [d + '/' + f for f in os.listdir(d) if f.endswith('diffuse.png') or f == 'StrawberryBlondHair.png'][0], x, y, 256, 256) for (k, d), (x, y) in zip(HAIRS.items(), ((0, 512), (256, 512), (0, 768), (256, 768), (512, 768)))] + [('beard', PACKS + '/bodyparts05/clothes/grinsegold_beard_sigmund_wip/Material_Diffuse_Color1_d.png', 832, 384, 192, 192)]:
            a = pic(fn); L = grey(a); m = a[..., 3] > .5; mid = max(np.median(L[m]), 1e-3); O = np.clip(np.where(m, L, mid) / mid, .3, 1.9) / 2; put(nm, np.dstack([O, O, O, a[..., 3]]), x, y, w, h)
    W = b.W; arm = W['arm1L'] + W['arm1R'] + W['arm2L'] + W['arm2R']; hand = W['handL'] + W['handR']; hd = W['head'] + W['neck']; leg = W['leg1L'] + W['leg1R'] + W['leg2L'] + W['leg2R']; Y = Q[:, 1]
    sk = [f for f, gn in zip(b.F, b.G) if gn == 'body']; big = lambda w, f: max(w[i] for i, _ in f); low = lambda w, f: min(w[i] for i, _ in f); bodyof = lambda k: Mesh(Q, [f for f in sk if k(f)], b.T, W)
    P_ = parts.__setitem__
    P_('head', (SKIN, 0, 'face0', bodyof(lambda f: low(Y, f) > 1.30 and big(arm, f) < .05 and (low(hd, f) > .05 or (abs(Q[f[0][0], 0]) < .135 and low(Y, f) > (1.30 if Q[f[0][0], 2] > -.02 else 1.38)))), .55, .12))
    P_('hand', (SKIN, 0, None, bodyof(lambda f: big(hand, f) > .45), .20, .05)); P_('arm', (SKIN, PART['sleeves'], None, bodyof(lambda f: big(arm, f) > .5 and big(hand, f) <= .5 and low(Y, f) < 1.36), .7, .2)); P_('shin', (SKIN, PART['bare'], None, bodyof(lambda f: big(leg, f) > .5 and big(Y, f) < .74 and low(Y, f) > .05), .6, .2))
    P_('eye', (EYE, 0, None, Mesh(Q, [f for f, gn in zip(b.F, b.G) if gn in ('helper-l-eye', 'helper-r-eye')], b.T, W), .6, .2))
    P_('jacket', (COAT, PART['jacket'], 'suit', S3['jacket'], .85, .17)); P_('shirt', (SHIRT, PART['jacket'], 'suit', S3['shirt'], 1., .25))
    il = islands(tee); mid = {}; [mid.setdefault(i, []).append(np.mean([tee.P[p][1] for p, _ in f])) for f, i in zip(tee.F, il)]; P_('tee', (COAT, PART['sleeves'], None, Mesh(tee.P, [f for f, i in zip(tee.F, il) if np.median(mid[i]) > 1.02], tee.uv, tee.W), 1., .2)); P_('jumper', (COAT, PART['jumper'], None, kn, .6, .14))
    J = S3['jeans']; at = lambda M, f: np.mean([M.P[i][1] for i, _ in f]); P_('jeans', (LEGS, 0, 'suit', J.only(lambda f: at(J, f) > .52), 1., .2)); P_('jeans2', (LEGS, HIDE('bare'), 'suit', J.only(lambda f: at(J, f) <= .52), 1., .2))
    mu = lambda f: np.mean([shoe.uv[t] for _, t in f], 0); so = lambda f: mu(f)[0] > .83 and mu(f)[1] > .73; P_('shoe', (SHOE, 0, 'shoes04', shoe.only(lambda f: not so(f)), .5, .10)); P_('sock', (SOCK, 0, None, shoe.only(so), .4, .2))
    for k, r0, r1 in (('short', 1, .5), ('short2', .7, .22), ('bob', .6, .2), ('tail', .45, .15), ('longhair', .55, .2)): P_(k, (HAIR, PART[k], k, hair[k], r0, r1))
    P_('beard', (HAIR, PART['beard'], 'beard', beard, 1., .4)); P_('cap', (ACC, PART['cap'], None, cap, 1., .3)); parts.update(H.extras(b, Q, S3, kn, PART, PAL)); sole = min(parts['shoe'][3].P[[i for f in parts['shoe'][3].F for i, _ in f], 1]); done = set()
    for v in parts.values():                             # the sole of the shoe is the ground
        if id(v[3].P) not in done: done.add(id(v[3].P)); y = v[3].P[:, 1]; y[:] = np.where(y < H.ANK, (y - sole) / (H.ANK - sole) * H.ANK, y)
    return parts, info, Q

def bone(P, W, pal):                                     # which bone, three shares, and how much of the trunk's bending it takes
    y = P[:, 1]; L = P[:, 0] >= 0; c = lambda k: np.where(L, W[k + 'L'], W[k + 'R']); g = c('leg1') + c('leg2') + c('foot'); a = c('arm1') + c('arm2') + c('hand'); n = W['head'] + W['neck'] * .5; up = sm(.90, 1.22, y); fade = sm(1.02, .86, y); g = np.clip(g, 0, 1) * (1 if pal in (LEGS, SKIN, SHOE, SOCK) else fade)
    B = np.zeros((len(P), 5)); B[:, 4] = up; k = (g > .004) & (y < 1.1); B[k, 0] = np.where(L, 2, 3)[k]; B[k, 1] = g[k]; B[k, 2] = np.minimum(c('leg2') + c('foot'), g)[k]; B[k, 3] = c('foot')[k]
    k = (a > .01) & (a > g * (y < 1.1)); B[k, 0] = np.where(L, 4, 5)[k]; B[k, 1] = np.clip(a, 0, 1)[k]; B[k, 2] = np.clip(c('arm2') + c('hand'), 0, 1)[k]; B[k, 3] = np.clip(c('hand'), 0, 1)[k]; B[k, 4] = 1; k = n > .01; B[k, 0] = 1; B[k, 1] = np.clip(n[k], 0, 1); B[k, 4] = 1; return B
def flat(M):                                             # one point for each place on the picture; triangles
    key, P, U, S, I = {}, [], [], [], []
    for t in tris(M.F):
        for q in t:
            if q not in key: key[q] = len(P); P.append(M.P[q[0]]); U.append(M.uv[q[1]]); S.append(q[0])
            I.append(key[q])
    return np.array(P), np.array(U), np.array(S), np.array(I)
def normals(M):
    n = np.zeros_like(M.P); T = np.array([[q[0] for q in t] for t in tris(M.F)]); c = np.cross(M.P[T[:, 1]] - M.P[T[:, 0]], M.P[T[:, 2]] - M.P[T[:, 0]]); [np.add.at(n, T[:, k], c) for k in range(3)]; return n / np.maximum(np.linalg.norm(n, axis=1), 1e-12)[:, None]
def fewer(M, r):                                         # Blender takes detail away and keeps the places on the picture
    F = [f for f in M.F if len({i for i, _ in f}) == len(f)]; used = sorted({i for f in F for i, _ in f}); mp = {i: k for k, i in enumerate(used)}; seen, G = set(), []
    for f in F:
        k = frozenset(i for i, _ in f)
        if k not in seen: seen.add(k); G.append(f)
    me = bpy.data.meshes.new('q'); me.from_pydata([tuple(M.P[i]) for i in used], [], [tuple(mp[i] for i, _ in f) for f in G]); uv = me.uv_layers.new(name='u'); uv.data.foreach_set('uv', np.array([M.uv[t] for f in G for _, t in f], np.float32).ravel())
    o = bpy.data.objects.new('q', me); bpy.context.collection.objects.link(o); d = o.modifiers.new('d', 'DECIMATE'); d.ratio = r; d.use_collapse_triangulate = True; e = o.evaluated_get(bpy.context.evaluated_depsgraph_get()).to_mesh(); P = np.array([v.co[:] for v in e.vertices]); ul = e.uv_layers[0].data; F2, U2, key = [], [], {}
    for p in e.polygons:
        f = []
        for li in p.loop_indices:
            u = tuple(round(float(x), 4) for x in ul[li].uv)
            if u not in key: key[u] = len(U2); U2.append(u)
            f.append((e.loops[li].vertex_index, key[u]))
        F2.append(f)
    kd = KDTree(len(used)); [kd.insert(Vector(M.P[i]), i) for i in used]; kd.balance(); near = np.array([kd.find(Vector(p))[1] for p in P]); bpy.data.objects.remove(o); bpy.data.meshes.remove(me); m = Mesh(P, F2, np.array(U2), {k: v[near] for k, v in M.W.items()}); m.near = near; return m

def main():
    f = pack.File(); rng = np.random.default_rng(3); dirs = rng.normal(size=(40, 3)); dirs /= np.linalg.norm(dirs, axis=1)[:, None]; meta = {}
    for sex in ('m', 'f'):
        parts, info, Q = build(sex); tree = {}
        for nm, ks in (('coat', ('head', 'hand', 'jacket', 'shirt', 'jeans', 'jeans2', 'shoe')), ('tee', ('head', 'hand', 'arm', 'tee', 'jeans', 'shin', 'shoe')), ('jumper', ('hand', 'jumper', 'jeans', 'shoe'))):
            P, I, o = [], [], 0
            for k in ks: p, _, _, i = flat(parts[k][3]); P.append(p); I.append(i + o); o += len(p)
            tree[nm] = BVHTree.FromPolygons([tuple(p) for p in np.concatenate(P)], [tuple(int(x) for x in t) for t in np.concatenate(I).reshape(-1, 3)])
        parts = {k: v for k, v in parts.items() if k not in NOT[sex]}
        for lod in (0, 1, 2):
            for nm, (pal, pt, tile, M, r0, r1) in parts.items():
                n0 = normals(M); m = M; r = (r0, r1 * .8, max(r1 * .28, 24 / len(tris(M.F))))[lod]
                if r < 1: m = fewer(M, r); n0 = n0[m.near]
                p, uv, s, I = flat(m); nn = n0[s]; B = bone(p, {k: v[s] for k, v in m.W.items()}, pal); T = tree['tee' if nm in ('tee', 'arm', 'shin') else 'jumper' if nm == 'jumper' else 'coat']; ao = np.zeros(len(p)); w = np.full(len(p), 1e-6)
                for d in dirs:
                    c = nn @ d
                    for j in np.nonzero(c > .05)[0]: w[j] += c[j]; ao[j] += c[j] * (T.ray_cast(Vector(p[j] + nn[j] * .006), Vector(d), .30)[0] is None)
                ao = .25 + .75 * np.clip(ao / w, 0, 1); ao = np.full_like(ao, .8) if nm == 'eye' else np.maximum(ao, .62) if nm in ('hand', 'jeans', 'arm', 'jumper', 'tee', 'coat') else np.where((p[:, 1] < 1.52), np.maximum(ao, .6), ao) if nm == 'head' else ao
                if tile == 'face0': x, y, w_, h_, a, c, d, e = TILE[tile]; t = np.c_[x + np.clip((1 - uv[:, 1] - c) / (e - c), .002, .998) * w_, y + np.clip((uv[:, 0] - a) / (d - a), .004, .996) * h_]
                else: t = tuv(tile, uv) if tile else np.zeros((len(p), 2))
                I, inv = pack.order(I, len(p)); p, nn, B, t, ao = p[inv], nn[inv], B[inv], t[inv], ao[inv]; q = np.round(p * 8000); u = np.round(t * 65535); nq = np.round(nn * 127)
                f.add(f'{sex}{lod}{nm}', I, [q[:, 0], q[:, 1], q[:, 2], u[:, 0], u[:, 1]], [nq[:, 0], nq[:, 1], nq[:, 2], np.round(ao * 255), B[:, 0], *(np.round(B[:, k] * 255) for k in (1, 2, 3, 4))], pal=pal, pt=pt)
        print(sex, 'triangles', {l: sum(v['i'] // 3 for k, v in f.head.items() if k.startswith(sex + l)) for l in '012'}, {k: v['i'] // 3 for k, v in f.head.items() if k.startswith(sex)}); meta[sex] = dict(j=[round(float(x), 4) for x in info['lx']], top=round(float(Q[:13380, 1].max()), 4), **H.face(b, Q)); print(meta[sex])
    f.head['meta'] = meta; os.makedirs(OUT, exist_ok=True); f.save(OUT + '/folk.gz'); im = oiio.ImageBuf(oiio.ImageSpec(N, N, 4, oiio.UINT8)); im.set_pixels(oiio.ROI(0, N, 0, N), np.ascontiguousarray(np.clip(AT, 0, 1), np.float32)); im.specmod().attribute('Compression', 'webp:80'); im.write(OUT + '/folk.webp'); print(im.geterror())
    if os.environ.get('PNG'): im.write(os.environ['PNG'])
    print('bytes', os.path.getsize(OUT + '/folk.gz'), os.path.getsize(OUT + '/folk.webp'))
main()
