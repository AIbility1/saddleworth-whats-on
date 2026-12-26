# A quick look without a browser: python look.py OUT.png car [car ...]. Dots of the skin, thrown at a page, with a sky and ground to reflect.
import sys, zlib, struct, numpy as np
import cars, sets; from cars import field, CARS
def png(fn, A): h, w = A.shape[:2]; c = A.shape[2] if A.ndim == 3 else 1; raw = b''.join(b'\0' + A[i].tobytes() for i in range(h)); ch = lambda k, d: struct.pack('>I', len(d)) + k + d + struct.pack('>I', zlib.crc32(k + d)); open(fn, 'wb').write(b'\x89PNG\r\n\x1a\n' + ch(b'IHDR', struct.pack('>IIBBBBB', w, h, 8, {1: 0, 3: 2, 4: 6}[c], 0, 0, 0)) + ch(b'IDAT', zlib.compress(raw, 9)) + ch(b'IEND', b''))
def shot(F, name, yaw, W=620, H=380, dist=6.2, eye=1.45, paint=(.10, .16, .30), aim=.72, f=2.75):
    P = F['P'].reshape(-1, 3); N = F['N'].reshape(-1, 3); P = np.concatenate([P, P * [-1, 1, 1]]); N = np.concatenate([N, N * [-1, 1, 1]]); g = lambda k: np.tile(F[k].reshape(-1), 2)
    cut = g('cut'); G, K, L, Hh, D = [g(k) for k in 'GKLHD']; c = np.array([np.sin(yaw) * dist, eye, np.cos(yaw) * dist]); fwd = np.array([0, aim, 0]) - c; fwd /= np.linalg.norm(fwd); rt = np.cross(fwd, [0, 1, 0]); rt /= np.linalg.norm(rt); up = np.cross(rt, fwd); q = P - c; zz = q @ fwd; x = q @ rt / zz * f * H / 2 * 1.6 + W / 2; y = H / 2 - q @ up / zz * f * H / 2 * 1.6
    v = -q / np.linalg.norm(q, axis=1, keepdims=True); nv = (N * v).sum(1); ok = (nv > 0) & ~cut; R = 2 * nv[:, None] * N - v
    sky = np.where(R[:, 1:2] > .02, np.array([.55, .68, .85]) + (1 - np.clip(R[:, 1:2], 0, 1)) * .35, [.16, .16, .155]); bld = (R[:, 1] > .02) & (R[:, 1] < .22 + .06 * np.sign(np.sin(np.arctan2(R[:, 0], R[:, 2]) * 9))); sky[bld] = [.30, .25, .20]; fr = (.04 + .96 * (1 - nv) ** 5)[:, None]; sun = np.array([.5, .75, .43]); ld = np.clip(N @ sun, 0, 1)[:, None] * .9 + .35 + .25 * N[:, 1:2]
    col = np.array(paint)[None] * ld; col = np.where((L < .0035)[:, None], .01, col); col = np.where((K > 0)[:, None], .018 * ld, col); front = P[:, 2:3] > 0; col = np.where((Hh > 0)[:, None], np.where(front, np.where((D < 0)[:, None], .75, .10), np.where((D < .012)[:, None], [.75, .08, .05], [.28, .01, .01])), col); col = np.where((G > 0)[:, None], .015, col)
    col = col * (1 - fr) + sky * fr * np.where((K > 0) & (G < 0), .25, 1)[:, None] + (np.clip((R @ sun), 0, 1) ** 900)[:, None] * 2; A = np.full((H, W, 3), .32); B = np.full((H, W), 1e9); 
    for a, e in ((0, 0), (1, 0), (0, 1), (1, 1), (2, 1), (1, 2)):
        xi, yi = (x + a * .5).astype(int), (y + e * .5).astype(int); k = ok & (xi >= 0) & (xi < W) & (yi >= 0) & (yi < H); i = np.nonzero(k)[0]; i = i[np.argsort(-zz[i])]; m = zz[i] < B[yi[i], xi[i]] + .0; i = i[m]; B[yi[i], xi[i]] = zz[i]; A[yi[i], xi[i]] = col[i]
    return (np.clip(A, 0, 1) ** (1 / 2.2) * 255).astype(np.uint8)
if __name__ == '__main__':
    out = []
    for n in sys.argv[2:]: b, F = field(n, 1100, 330); out.append(np.concatenate([shot(F, n, a) for a in (.62, 1.571, 2.55)], 1))
    png(sys.argv[1], np.concatenate(out, 0))
