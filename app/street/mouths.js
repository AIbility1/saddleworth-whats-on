// Where a side road runs into the main street: the pavement and its kerb stop, the tarmac carries straight on,
// and the kerbs and yellow lines turn the corner. Each one is [far side?, x at the back of the pavement, x and z of the way
// the road points, left and right edges of its tarmac from that x, 1 for yellow lines round the corner].
import * as T from './lib/three.street.js';
import { Build } from './build.js';

const SIZE = 4, X0 = -340, Z0 = -12, W = 598, D = 206, STEPS = 7; // the cut-out map: four dots to the metre

export function makeMouths({ list, yc, gz, kerbs, crown, ground }) {
  const all = list.map(([far, x, dx, dz, l, r, yellow]) => {
    const k = kerbs(x), at = far ? k[1] : k[0], back = far ? k[3] : k[2], deep = Math.abs(back - at), m = (yc(x + .5) - yc(x - .5)), s = dx / (dz - m * dx) * (far ? 1 : -1), R = Math.min(deep - .2, r - l > 4.4 ? 2.4 : 1.1);
    // t is how far in from the main road's kerb line; the sides open out to meet it
    const flare = (t) => (t >= R ? 0 : R - Math.sqrt(Math.max(0, R * R - (R - Math.max(0, t)) ** 2))), mid = (t) => x + s * (t - deep), q = { far, x, at, deep, R, yellow, left: (t) => mid(t) + l - flare(t), right: (t) => mid(t) + r + flare(t), z: (u, t) => yc(u) + at + (far ? t : -t), t: (u, v) => (v - yc(u) - at) * (far ? 1 : -1) };
    const out = ground(x, q.z(x, deep + .7)); q.y = (u, t) => { const f = Math.min(1, Math.max(0, t / deep)), a = gz(u) - .02 + (t < 0 ? crown(yc(u) * 0 + at + (far ? t : -t), kerbs(u)) : 0), b = gz(u) + (out - gz(x)); return a + (b - a) * f * f * (3 - 2 * f); };
    return q;
  });
  const find = (x, z, pad = 0) => { for (const q of all) { if (Math.abs(x - q.x) > 14) continue; const t = q.t(x, z); if (t < -pad || t > q.deep + .15) continue; if (x > q.left(t) - pad && x < q.right(t) + pad) return [q, t]; } return null; };
  // how far inside an opening every dot is, so the paving can be cut to a clean curve
  const map = new Uint8Array(W * SIZE * D * SIZE), w = W * SIZE;
  for (const q of all) { const ts = [-1]; for (let i = 0; i <= 10; i++) ts.push(q.R * (1 - Math.cos(i / 10 * Math.PI / 2))); ts.push(q.deep + 1); const seg = []; for (const side of [q.left, q.right]) for (let i = 1; i < ts.length; i++) { const u = side(ts[i - 1]), v = side(ts[i]); seg.push([u, q.z(u, ts[i - 1]), v, q.z(v, ts[i])]); }
    const cx = q.x, cz = q.z(q.x, q.deep / 2), i0 = Math.max(0, Math.floor((cx - 13 - X0) * SIZE)), i1 = Math.min(w, Math.ceil((cx + 13 - X0) * SIZE)), j0 = Math.max(0, Math.floor((cz - 13 - Z0) * SIZE)), j1 = Math.min(D * SIZE, Math.ceil((cz + 13 - Z0) * SIZE));
    for (let j = j0; j < j1; j++) for (let i = i0; i < i1; i++) { const x = X0 + (i + .5) / SIZE, z = Z0 + (j + .5) / SIZE, t = q.t(x, z); if (t < -1.6 || t > q.deep + 1.2) continue; let e = 9; for (const [ax, az, bx, bz] of seg) { const dx = bx - ax, dz = bz - az, f = Math.min(1, Math.max(0, ((x - ax) * dx + (z - az) * dz) / (dx * dx + dz * dz || 1))); e = Math.min(e, Math.hypot(ax + dx * f - x, az + dz * f - z)); }
      const d = Math.min(x > q.left(t) && x < q.right(t) ? e : -e, t + .75, q.deep + .45 - t), k = j * w + i; map[k] = Math.max(map[k], Math.min(255, Math.max(0, 128 + d * 100))); } }
  const tex = new T.DataTexture(map, w, D * SIZE, T.RedFormat); tex.minFilter = tex.magFilter = T.LinearFilter; tex.unpackAlignment = 1; tex.needsUpdate = true;
  function draw({ tar, kerb, yellow, line }) {
    const A = new Build(), K = new Build(), Y = new Build(), L = new Build(), up = [0, 1, 0];
    for (const q of all) { const ts = [-.35, -.12]; for (let i = 0; i <= STEPS; i++) ts.push(q.R * (1 - Math.cos(i / STEPS * Math.PI / 2))); for (let t = q.R + .4; t < q.deep; t += .5) ts.push(t); ts.push(q.deep, q.deep + .5);
      const P = (u, t, h = .012) => [u, q.y(u, t) + h, q.z(u, t)], uv = (p) => [p[0], p[2]], N = 8;
      for (let i = 1; i < ts.length; i++) { const a = ts[i - 1], b = ts[i]; for (let n = 0; n < N; n++) { const f = n / N, g = (n + 1) / N, la = q.left(a), ra = q.right(a), lb = q.left(b), rb = q.right(b), C = [P(la + (ra - la) * f, a), P(la + (ra - la) * g, a), P(lb + (rb - lb) * g, b), P(lb + (rb - lb) * f, b)]; A.quad(...C, up, C.map(uv)); }
        if (a < 0 || b > q.deep + .01) continue; // the kerbs, dropping a little where people cross
        for (const [side, s] of [[q.left, -1], [q.right, 1]]) { const ua = side(a), ub = side(b), pa = P(ua, a, 0), pb = P(ub, b, 0), dx = pb[0] - pa[0], dz = pb[2] - pa[2], l = Math.hypot(dx, dz) || 1; let nx = -dz / l, nz = dx / l; if (nx * s < 0) { nx = -nx; nz = -nz; } const top = (u) => gz(u) + .127, ya = Math.max(pa[1] + .015, top(ua)), yb = Math.max(pb[1] + .015, top(ub)), v = (p, y, d) => [p[0] + nx * d, y, p[2] + nz * d]; K.quad(v(pa, ya, 0), v(pb, yb, 0), v(pb, yb, .15), v(pa, ya, .15), up, [[a, 0], [b, 0], [b, .15], [a, .15]]); K.quad(v(pa, pa[1] - .05, 0), v(pb, pb[1] - .05, 0), v(pb, yb, 0), v(pa, ya, 0), [-nx, 0, -nz], [[a, 0], [b, 0], [b, .15], [a, .15]], { ao: [.7, .7, 1, 1] });
          if (q.yellow) for (const o of [.22, .42]) { const e = (p, d, u, t) => { const x = p[0] - nx * d, z = p[2] - nz * d; return [x, q.y(x, q.t(x, z)) + .026, z]; }; const c = [e(pa, o), e(pb, o), e(pb, o + .075), e(pa, o + .075)]; Y.quad(...c, up, c.map(uv)); } } }
      // the give way lines
      const l = q.left(0) + q.R, r = q.right(0) - q.R; for (const t of [.12, .5]) for (let u = l + .1; u < r - .3; u += .9) { const e = Math.min(r - .1, u + .6), C = [P(u, t, .024), P(e, t, .024), P(e, t + .18, .024), P(u, t + .18, .024)]; L.quad(...C, up, C.map(uv)); } }
    return [A.mesh(tar, false), K.mesh(kerb, false), Y.mesh(yellow, false), L.mesh(line, false)];
  }
  return { all, find, draw, height: (x, z) => { const f = find(x, z); return f ? f[0].y(x, f[1]) + .012 : null; }, tex, box: [X0, Z0, W, D] };
}
