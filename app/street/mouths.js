// Where a side road runs into the main street: the pavement and its kerb stop, the tarmac carries straight on,
// and the kerbs and yellow lines turn the corner. Each one is [far side?, x at the back of the pavement, x and z of the way
// the road points, left and right edges of its tarmac from that x, 1 for yellow lines round the corner, how its extra height fades, and
// fit: where the old kerbs and lines beyond it are, measured by scripts/street/check/fit-mouths.js. Its ease lays that one side road to an even slope for so many metres].
import * as T from './lib/three.street.js';
import { Build } from './build.js';

const SIZE = 4, BOX = [-340, -12, 598, 206], STEPS = 7; // the cut-out map: four dots to the metre

export function makeMouths({ list, yc, gz, kerbs, crown, ground, marks = () => [.22, .42], box, islands = [], ease: reach = 0, wall }) {
  const [X0, Z0, W, D] = box || BOX, all = list.map(([far, x, dx, dz, l, r, yellow, fade, last]) => { const fit = last && typeof last === 'object' ? last : {}, quiet = last === 1 || last === true; // the ninth thing is either how the old kerbs fit, or 1 for a quiet yard or drive
   
    const k = kerbs(x), at = far ? k[1] : k[0], back = far ? k[3] : k[2], deep = Math.abs(back - at), m = (yc(x + .5) - yc(x - .5)), s = dx / (dz - m * dx) * (far ? 1 : -1);
    // the map draws side roads at a standard width: where a wall stands inside that, the opening's edge comes in to clear it (rule 5)
    if (wall) { const edge = [l, r], cut = [0, 0]; for (const i of [0, 1]) for (let t = .8; t < deep + 1.3; t += .15) { const u = x + s * (t - deep) + edge[i], z = yc(u) + kerbs(u)[far ? 1 : 0] + (far ? t : -t); for (let o = 0; o <= 1.8; o += .05) if (!wall(u + (i ? -o : o), z) && !wall(u + (i ? -o - .15 : o + .15), z)) { if (o) cut[i] = Math.max(cut[i], o + .1); break; } }
      const most = Math.max(0, r - l - 1.6), all = cut[0] + cut[1], f = all > most ? most / all : 1; l += cut[0] * f; r -= cut[1] * f; }
    const Rs = fit.r || Array(2).fill(Math.min(deep - .2, r - l > 4.2 ? 2.4 : 1.1)), R = Math.max(...Rs); // fit.r: a tighter corner where a wall is close
    const lean = Math.abs(dx / (dz - (yc(x + .5) - yc(x - .5)) * dx)), ease = lean > 1.5 ? 0 : Math.min(fit.ease ?? reach, 60 / (r - l)); // a wide one, with several roads in it, is eased over less, as they part. One that comes in almost along the street is left alone
    // t is how far in from the main road's kerb line; the sides open out to meet it
    const flare = (t, i) => (t >= Rs[i] ? 0 : Rs[i] - Math.sqrt(Math.max(0, Rs[i] ** 2 - (Rs[i] - Math.max(0, t)) ** 2))), mid = (t) => x + s * (t - deep), ez = (t) => { const f = Math.min(1, Math.max(0, (t - R) / Math.max(.3, deep - R))); return f * f * (3 - 2 * f); }, sh = (i) => (fit.k && fit.k[i] ? fit.k[i][1] : 0), q = { far, x, at, deep, R, Rs, yellow, fade, quiet, more: Math.max(0, r - l - 8), fit, ez, left: (t) => mid(t) + l - flare(t, 0) + sh(0) * ez(t), right: (t) => mid(t) + r + flare(t, 1) + sh(1) * ez(t), z: (u, t) => yc(u) + kerbs(u)[far ? 1 : 0] + (far ? t : -t), t: (u, v) => (v - yc(u) - kerbs(u)[far ? 1 : 0]) * (far ? 1 : -1) };
    const raw = ground(x, q.z(x, deep + .7)); // levels.js brings the side road down to meet it
    // or, where the survey has humps and dips there, it is laid to one even slope this far in, each strip of its width on its own
    if (ease) { const n = Math.max(1, Math.ceil((r - l) * 2)), col = Array.from({ length: n + 1 }, (_, i) => { const c = l + (r - l) * i / n, u = mid(deep + ease) + c, z = q.z(u, deep + ease); return [gz(mid(deep) + c) - .01, (ground(u - 1, z) + ground(u, z) + ground(u + 1, z)) / 3]; });
      const from = fit.ease ? deep : 0; /* there the climb only begins behind the pavement, which has no slope of its own */ q.ease = { len: ease, clamp: (x, t) => Math.min(r, Math.max(l, x - mid(t))), at: (c, t) => { const i = (Math.min(r, Math.max(l, c)) - l) / (r - l) * n, j = Math.min(n - 1, Math.floor(i)), k = i - j, y0 = col[j][0] * (1 - k) + col[j + 1][0] * k, y1 = col[j][1] * (1 - k) + col[j + 1][1] * k, g = Math.min(1, Math.max(0, (t - from) / (deep + ease - from))); return y0 + (y1 - y0) * g * g * (2 - g); }, mid }; }
    const out = raw - Math.min(.22, Math.max(0, raw - gz(x) + .01));
    q.y = (u, t) => { const f = Math.min(1, Math.max(0, t / deep)), a = gz(u) - .02 + (t < 0 ? crown(kerbs(u)[far ? 1 : 0] + (far ? t : -t), kerbs(u)) : 0), b = ease ? q.ease.at(u - mid(t), deep) : gz(u) + (out - gz(x)); return a + (b - a) * f * f * (3 - 2 * f); };
    return q;
  });
  const find = (x, z, pad = 0) => { for (const q of all) { if (Math.abs(x - q.x) > 14 + q.more) continue; const t = q.t(x, z); if (t < -pad || t > q.deep + .15) continue; if (x > q.left(t) - pad && x < q.right(t) + pad) return [q, t]; } return null; };
  // how far inside an opening every dot is, so the paving can be cut to a clean curve
  const map = new Uint8Array(W * SIZE * D * SIZE), w = W * SIZE;
  for (const q of all) { const ts = [-1]; for (let i = 0; i <= 10; i++) ts.push(q.R * (1 - Math.cos(i / 10 * Math.PI / 2))); ts.push(q.deep + 1); const seg = []; for (const side of [q.left, q.right]) for (let i = 1; i < ts.length; i++) { const u = side(ts[i - 1]), v = side(ts[i]); seg.push([u, q.z(u, ts[i - 1]), v, q.z(v, ts[i])]); }
    const cx = q.x, cz = q.z(q.x, q.deep / 2), i0 = Math.max(0, Math.floor((cx - 13 - q.more - X0) * SIZE)), i1 = Math.min(w, Math.ceil((cx + 13 + q.more - X0) * SIZE)), j0 = Math.max(0, Math.floor((cz - 13 - Z0) * SIZE)), j1 = Math.min(D * SIZE, Math.ceil((cz + 13 - Z0) * SIZE));
    for (let j = j0; j < j1; j++) for (let i = i0; i < i1; i++) { const x = X0 + (i + .5) / SIZE, z = Z0 + (j + .5) / SIZE, t = q.t(x, z); if (t < -1.6 || t > q.deep + 1.2) continue; let e = 9; for (const [ax, az, bx, bz] of seg) { const dx = bx - ax, dz = bz - az, f = Math.min(1, Math.max(0, ((x - ax) * dx + (z - az) * dz) / (dx * dx + dz * dz || 1))); e = Math.min(e, Math.hypot(ax + dx * f - x, az + dz * f - z)); }
      const d = Math.min(x > q.left(t) && x < q.right(t) ? e : -e, t + .75, q.deep + .45 - t), k = j * w + i; map[k] = Math.max(map[k], Math.min(255, Math.max(0, 128 + d * 100))); } }
  // an island in an opening stays: the paving is not cut there, and no line is painted across it
  const onIsland = (x, z, pad = .12) => islands.some((q) => { let s = 0, n = 0; for (let i = 0; i < q.length; i += 2) { const j = (i + 2) % q.length, dx = q[j] - q[i], dz = q[j + 1] - q[i + 1], l = Math.hypot(dx, dz); if (l < .01) continue; const c = (dx * (z - q[i + 1]) - dz * (x - q[i])) / l; n++; if (c > -pad) s++; } return s === n; });
  for (const q of islands) { let [a, b, c, d] = [1e9, -1e9, 1e9, -1e9]; for (let i = 0; i < q.length; i += 2) { a = Math.min(a, q[i]); b = Math.max(b, q[i]); c = Math.min(c, q[i + 1]); d = Math.max(d, q[i + 1]); } for (let j = Math.max(0, Math.floor((c - .5 - Z0) * SIZE)); j < Math.min(D * SIZE, (d + .5 - Z0) * SIZE); j++) for (let i = Math.max(0, Math.floor((a - .5 - X0) * SIZE)); i < Math.min(w, (b + .5 - X0) * SIZE); i++) if (onIsland(X0 + (i + .5) / SIZE, Z0 + (j + .5) / SIZE, .3)) map[j * w + i] = 0; }
  const tex = new T.DataTexture(map, w, D * SIZE, T.RedFormat); tex.minFilter = tex.magFilter = T.LinearFilter; tex.unpackAlignment = 1; tex.needsUpdate = true;
  function draw({ tar, kerb, line }) {
    const A = new Build(), K = new Build(), L = new Build(), up = [0, 1, 0];
    for (const q of all) { const ts = [-.35, -.12]; for (let i = 0; i <= STEPS; i++) ts.push(q.R * (1 - Math.cos(i / STEPS * Math.PI / 2))); for (let t = q.R + .4; t < q.deep; t += .5) ts.push(t); ts.push(q.deep, q.deep + .5, q.deep + 1.3);
      const P = (u, t, h = .012) => [u, q.y(u, t) + h, q.z(u, t)], uv = (p) => [p[0], p[2]], N = 8;
      for (let i = 1; i < ts.length; i++) { const a = ts[i - 1], b = ts[i]; for (let n = 0; n < N; n++) { const f = n / N, g = (n + 1) / N, la = q.left(a), ra = q.right(a), lb = q.left(b), rb = q.right(b), C = [P(la + (ra - la) * f, a), P(la + (ra - la) * g, a), P(lb + (rb - lb) * g, b), P(lb + (rb - lb) * f, b)]; A.quad(...C, up, C.map(uv)); }
      }
      // the kerbs, mitred so they turn the corner without a gap (lines.js draws the yellow lines)
      const run0 = ts.filter((t) => t >= -1e-6 && t <= q.deep + .01); for (const [side, s, n] of [[q.left, -1, 0], [q.right, 1, 1]]) { const ke = q.fit.k && q.fit.k[n] ? q.deep + q.fit.k[n][0] : q.deep, run = ke > q.deep + .02 ? [...run0, ke] : run0; const pt = run.map((t) => { const u = side(t); return [u, q.z(u, t)]; }), dir = (i, j) => { const l = Math.hypot(pt[j][0] - pt[i][0], pt[j][1] - pt[i][1]) || 1; return [(pt[j][0] - pt[i][0]) / l, (pt[j][1] - pt[i][1]) / l]; }, turn = q.far ? s : -s;
        const nor = pt.map((_, i) => { if (!i) return [0, q.far ? 1 : -1]; const e = dir(i - 1, i), f = i < pt.length - 1 ? dir(i, i + 1) : e, x = -(e[1] + f[1]) * -turn, z = (e[0] + f[0]) * -turn, l = Math.hypot(x, z) || 1, c = Math.max(.5, (e[0] * f[0] + e[1] * f[1] + 1) / 2) ** .5; return [x / l / c, z / l / c]; });
        for (let i = 1; i < pt.length; i++) { const hi = (p) => Math.max(q.y(p[0], q.t(...p)) + .015, gz(p[0]) + .127), off = (j, d, y) => { const x = pt[j][0] + nor[j][0] * d, z = pt[j][1] + nor[j][1] * d; return [x, y ?? q.y(x, q.t(x, z)) + .026, z]; }, j = i - 1, ya = hi(pt[j]), yb = hi(pt[i]), la = run[j], lb = run[i];
          K.quad(off(j, 0, ya), off(i, 0, yb), off(i, .15, yb), off(j, .15, ya), up, [[la, 0], [lb, 0], [lb, .15], [la, .15]]); K.quad(off(j, 0, ya - .22), off(i, 0, yb - .22), off(i, 0, yb), off(j, 0, ya), [-nor[i][0], 0, -nor[i][1]], [[la, 0], [lb, 0], [lb, .22], [la, .22]], { ao: [.7, .7, 1, 1] });
          } }

      if (q.quiet) continue; // a yard or a drive has no give way lines
      // the give way lines
      const l = q.left(0) + q.Rs[0], r = q.right(0) - q.Rs[1]; if (r - l > 2.4) for (const t of [.12, .5]) for (let u = l + .65; u < r - .8; u += .9) { const e = Math.min(r - .65, u + .6); if (islands.length && [u, e].some((v) => onIsland(v, q.z(v, t + .1), .4))) continue; const C = [P(u, t, .024), P(e, t, .024), P(e, t + .18, .024), P(u, t + .18, .024)]; L.quad(...C, up, C.map(uv)); } }
    return [A.mesh(tar, false), K.mesh(kerb, false), L.mesh(line, false)];
  }
  return { all, find, onIsland, draw, height: (x, z) => { const f = find(x, z); return f ? f[0].y(x, f[1]) + .012 : null; }, tex, box: [X0, Z0, W, D] };
}
