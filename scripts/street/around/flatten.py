# Turns a photograph of a wall square on, with a grid of metres over it, so that windows, doors and signs can be read off it.
#   python flatten.py PHOTO OUT.png u0,u1,y0,y1 "u,y=px,py" "u,y=px,py" "u,y=px,py" "u,y=px,py" ... [dots=PIXELS_A_METRE]
# u is metres along the wall from its left end as you face it, y metres above the building's nought: the numbers describe.js uses. Give four spots or
# more whose u and y you know (the wall's ends from the map, its eaves from roofs.mjs) and where they are in the photograph. Bold lines are every 5 m.
# Needs numpy and OpenImageIO: Blender's own python has both. The photograph is for measuring from, and stays out of the repository.
import sys
import numpy as np, OpenImageIO as oiio
src, out, box, *rest = sys.argv[1:]
u0, u1, y0, y1 = map(float, box.split(','))
D = next((float(r[5:]) for r in rest if r.startswith('dots=')), 80.0)
pts = [tuple(map(float, r.replace('=', ',').split(','))) for r in rest if '=' in r and not r.startswith('dots=')]
A = []
for u, y, px, py in pts:
    A += [[u, y, 1, 0, 0, 0, -px * u, -px * y, -px], [0, 0, 0, u, y, 1, -py * u, -py * y, -py]]
A = np.array(A); H = np.linalg.svd(A / np.abs(A).max(axis=0))[2][-1] / np.abs(A).max(axis=0); H = H.reshape(3, 3)
for u, y, px, py in pts:
    q = H @ [u, y, 1]; print(f'{u},{y}: out by {np.hypot(q[0] / q[2] - px, q[1] / q[2] - py):.1f} dots of the photograph')
im = oiio.ImageBuf(src).get_pixels(oiio.FLOAT)[:, :, :3]
W, Hh = int((u1 - u0) * D), int((y1 - y0) * D)
U, Y = np.meshgrid(u0 + (np.arange(W) + .5) / D, y1 - (np.arange(Hh) + .5) / D)
q = np.einsum('ij,jkl->ikl', H, np.stack([U, Y, np.ones_like(U)])); X, V = q[0] / q[2], q[1] / q[2]
ok = (X >= 0) & (X < im.shape[1] - 1) & (V >= 0) & (V < im.shape[0] - 1)
xi, yi = np.clip(X, 0, im.shape[1] - 2).astype(int), np.clip(V, 0, im.shape[0] - 2).astype(int); fx, fy = (X - xi)[..., None], (V - yi)[..., None]
o = (im[yi, xi] * (1 - fx) + im[yi, xi + 1] * fx) * (1 - fy) + (im[yi + 1, xi] * (1 - fx) + im[yi + 1, xi + 1] * fx) * fy
o[~ok] = .5
for v in np.arange(np.ceil(u0), u1 + .01):
    k = int((v - u0) * D); w = 2 if round(v) % 5 == 0 else 1
    if 0 <= k < W: o[:, k:k + w] = [1, .1, .1] if w > 1 else [1, .85, 0]
for v in np.arange(np.ceil(y0), y1 + .01):
    k = int((y1 - v) * D); w = 2 if round(v) % 5 == 0 else 1
    if 0 <= k < Hh: o[k:k + w] = [1, .1, .1] if w > 1 else [0, .9, 1]
b = oiio.ImageBuf(oiio.ImageSpec(W, Hh, 3, oiio.UINT8)); b.set_pixels(oiio.ROI(0, W, 0, Hh), o.astype(np.float32)); b.write(out); print(out, W, Hh)
