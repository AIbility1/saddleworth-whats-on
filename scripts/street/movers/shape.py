# The body of a car as a stack of rings: each ring is one line drawn right round the car at one level, from the middle of the back, along the side, to the middle of the front.
# A smooth skin is laid over the rings. Nothing here is measured from, or named after, a real model: only the ordinary sizes of each class of car are used.
import numpy as np

def pchip(X, Y, x):
    # smooth through the points, never swinging past them. X: knots (n), Y: (n, ...), x: where to read
    X = np.asarray(X, float); Y = np.asarray(Y, float); h = np.diff(X); sh = (-1,) + (1,) * (Y.ndim - 1); H = h.reshape(sh); d = np.diff(Y, axis=0) / H
    m = np.zeros_like(Y); a = 2 * H[1:] + H[:-1]; b = H[1:] + 2 * H[:-1]
    with np.errstate(divide='ignore', invalid='ignore'):
        q = (a + b) / (a / d[:-1] + b / d[1:])
    m[1:-1] = np.where(d[:-1] * d[1:] > 0, np.nan_to_num(q), 0); m[0] = d[0]; m[-1] = d[-1]
    x = np.asarray(x, float); i = np.clip(np.searchsorted(X, x, side='right') - 1, 0, len(X) - 2); t = ((x - X[i]) / h[i]).reshape((-1,) + (1,) * (Y.ndim - 1)); hh = h[i].reshape(t.shape)
    return (2*t**3 - 3*t**2 + 1) * Y[i] + (t**3 - 2*t**2 + t) * hh * m[i] + (-2*t**3 + 3*t**2) * Y[i+1] + (t**3 - t**2) * hh * m[i+1]

# places along a ring, as a share of its length: back middle, back corner starts, ends, front corner starts, ends, front middle
RC0, RC1, FC0, FC1 = .125, .185, .80, .865

def ring(r, s):
    # r: zr, zf, w, y (5: back middle, back corner, side middle, front corner, front middle), back corner (x, z), front corner (x, z), bow of the back, bow of the front, how much the side swells
    zr, zf, w, y, (rx, rz), (fx, fz), br, bf, bar = r[:9]; s = np.asarray(s, float); x = np.zeros_like(s); z = np.zeros_like(s); P = 2.35
    zs0, zs1 = zr + br + rz, zf - bf - fz; swell = lambda q: bar * (2 * q - 1) ** 2
    k = s <= RC0; t = s[k] / RC0; x[k] = (w - rx) * t; z[k] = zr + br * t ** 2.0
    def corner(t):                                       # from flat across to flat along
        a = t * np.pi / 2; return np.sin(a) ** (2 / P), 1 - np.cos(a) ** (2 / P)
    k = (s > RC0) & (s < RC1); t = (s[k] - RC0) / (RC1 - RC0); u, v = corner(t); x[k] = w - rx + (rx - bar) * u; z[k] = zr + br + rz * v
    k = (s >= RC1) & (s <= FC0); t = (s[k] - RC1) / (FC0 - RC1); x[k] = w - swell(t); z[k] = zs0 + (zs1 - zs0) * t
    k = (s > FC0) & (s < FC1); t = 1 - (s[k] - FC0) / (FC1 - FC0); u, v = corner(t); x[k] = w - fx + (fx - bar) * u; z[k] = zf - bf - fz * v
    k = s >= FC1; t = (1 - s[k]) / (1 - FC1); x[k] = (w - fx) * t; z[k] = zf - bf * t ** 2.0
    S = [0, (RC0 + RC1) / 2, .49, (FC0 + FC1) / 2, 1]; Y = pchip(S, np.array(y, float), s.ravel()).reshape(s.shape)
    return np.stack([x, Y, z], -1)

class Body:
    def __init__(b, R, arches=(), flare=.012, arch=.36, r=.318):
        b.R, b.arches, b.flare, b.arch, b.r = R, arches, flare, arch, r; s = np.linspace(0, 1, 241); C = np.stack([ring(q, s) for q in R]); d = np.linalg.norm(np.diff(C, axis=0), axis=-1); w = .45 * d.mean(1) + .55 * d.max(1); w = np.maximum(w, .02); b.T = np.concatenate([[0], np.cumsum(w)]); b.T /= b.T[-1]
    def at(b, s, t):                                     # s: (n), t: (m) -> (m, n, 3)
        K = np.stack([ring(q, s) for q in b.R]); P = pchip(b.T, K, t)
        for a in b.arches:                               # the wing swells a little round the wheel
            d = np.hypot(P[..., 2] - a, P[..., 1] - b.r); side = np.clip((P[..., 0] / P[..., 0].max() - .55) / .3, 0, 1); P[..., 0] += b.flare * side * np.exp(-np.maximum(0, d - b.arch) ** 2 / .0045) * (P[..., 1] < b.R[0][3][2] + .75)
        return P
    def full(b, s, t):                                   # points, and which way each faces
        e = 1e-3; s = np.asarray(s, float); t = np.asarray(t, float); P = b.at(s, t); s0, s1 = np.clip(s - e, 0, 1), np.clip(s + e, 0, 1); t0, t1 = np.clip(t - e, 0, 1), np.clip(t + e, 0, 1); ds = b.at(s1, t) - b.at(s0, t); dt = b.at(s, t1) - b.at(s, t0); n = np.cross(dt, ds); l = np.linalg.norm(n, axis=-1, keepdims=True); bad = l[..., 0] < 1e-9; n = n / np.maximum(l, 1e-9); n[bad] = [0, 1, 0]; return P, n

# ---- shapes on the skin, as distances in metres, plus inside
def poly(px, py, V):
    V = np.asarray(V, float); d = np.full(px.shape, 9.); ins = np.zeros(px.shape, bool); n = len(V)
    for i in range(n):
        ax, ay = V[i]; bx, by = V[(i + 1) % n]; ex, ey = bx - ax, by - ay; wx, wy = px - ax, py - ay; t = np.clip((wx * ex + wy * ey) / (ex * ex + ey * ey + 1e-12), 0, 1); d = np.minimum(d, np.hypot(wx - ex * t, wy - ey * t)); c = (ay > py) != (by > py)
        with np.errstate(divide='ignore', invalid='ignore'): ins ^= c & (px < (bx - ax) * (py - ay) / (by - ay + 1e-15) + ax)
    return np.where(ins, d, -d)
def rpoly(px, py, V, r):                                 # the same with its corners rounded off
    V = np.asarray(V, float); c = V.mean(0); lo = 9.
    for i in range(len(V)):
        a, b = V[i], V[(i + 1) % len(V)]; e = b - a; n = np.array([-e[1], e[0]]) / (np.hypot(*e) + 1e-12); lo = min(lo, abs(np.dot(c - a, n)))
    r = min(r, lo * .9); I = []
    for i in range(len(V)):                              # pull every edge in by r, then grow back
        a, b, e_ = V[i - 1], V[i], V[(i + 1) % len(V)]; u = (b - a) / np.hypot(*(b - a)); v = (e_ - b) / np.hypot(*(e_ - b)); nu, nv = np.array([-u[1], u[0]]), np.array([-v[1], v[0]]); sg = 1 if np.dot(c - b, nu + nv) > 0 else -1; m = (nu + nv) * sg; m /= np.hypot(*m); k = r / max(.35, abs(np.dot(m, nu))); I.append(b + m * k)
    return poly(px, py, I) + r
def stroke(px, py, V, smooth=0):                         # distance to a line
    V = np.asarray(V, float)
    if smooth: V = pchip(np.arange(len(V)), V, np.linspace(0, len(V) - 1, (len(V) - 1) * smooth + 1))
    d = np.full(px.shape, 9.)
    for (ax, ay), (bx, by) in zip(V[:-1], V[1:]):
        ex, ey = bx - ax, by - ay; wx, wy = px - ax, py - ay; t = np.clip((wx * ex + wy * ey) / (ex * ex + ey * ey + 1e-12), 0, 1); d = np.minimum(d, np.hypot(wx - ex * t, wy - ey * t))
    return d
def box_in(a, b, c, d, r):                               # inside a shape bounded by four distances, corners rounded
    qx = r - np.minimum(a, b); qy = r - np.minimum(c, d); return -(np.hypot(np.maximum(qx, 0), np.maximum(qy, 0)) + np.minimum(np.maximum(qx, qy), 0) - r)
