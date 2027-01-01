// Side pavements that the village model left out between two raised stretches, where the ground was only painted, and the corner of a road that
// comes in at the very end of the model. Each one is a line of data in villages.js:
// runs: {p: [x, z behind the kerb, x, z at the back of the pavement, height] at about every metre, yellow: 1 for lines in the gutter}. The first and last meet the pavement already there, or are let down to the road.
// aprons: {rows: [z, x and height at the left, x and height at the right]} tarmac laid where the model had pavement across a road.
import { Build } from './build.js';

const KERB = .15, up = [0, 1, 0];
// how far along and across a four-sided patch a spot is, or null outside it. a and b are one side, c and d the other
function within([ax, az], [bx, bz], [cx, cz], [dx, dz], x, z) { let u = .5, v = .5; for (let n = 0; n < 6; n++) { const px = ax + (bx - ax) * u, pz = az + (bz - az) * u, qx = cx + (dx - cx) * u, qz = cz + (dz - cz) * u, ex = px + (qx - px) * v - x, ez = pz + (qz - pz) * v - z, ux = (bx - ax) * (1 - v) + (dx - cx) * v, uz = (bz - az) * (1 - v) + (dz - cz) * v, vx = qx - px, vz = qz - pz, d = ux * vz - uz * vx; if (Math.abs(d) < 1e-9) return null; u -= (ex * vz - ez * vx) / d; v -= (ux * ez - uz * ex) / d; } return u > -.001 && u < 1.001 && v > -.001 && v < 1.001 ? [u, v] : null; }

export function makeRunOn({ runs = [], aprons = [] }) {
  const quads = []; // [corner, corner, corner, corner, their heights, is it road?]
  const lines = runs.map(({ p: r, yellow }) => { const P = []; for (let i = 0; i < r.length; i += 5) P.push(r.slice(i, i + 5)); return Object.assign(P.map(([x, z, bx, bz, y], i) => { // out is towards the road, square to the kerb
    const a = P[Math.max(0, i - 1)], b = P[Math.min(P.length - 1, i + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; let nx = -(b[1] - a[1]) / l, nz = (b[0] - a[0]) / l; if (nx * (bx - x) + nz * (bz - z) > 0) { nx = -nx; nz = -nz; } return { f: [x, z], b: [bx, bz], k: [x + nx * KERB, z + nz * KERB], n: [nx, nz], y }; }), { yellow }); });
  for (const P of lines) for (let i = 1; i < P.length; i++) quads.push([P[i - 1].k, P[i].k, P[i - 1].b, P[i].b, P[i - 1].y, P[i].y, P[i - 1].y, P[i].y, 0]);
  for (const { rows } of aprons) for (let i = 1; i < rows.length; i++) { const [z, x0, y0, x1, y1] = rows[i - 1], [w, u0, v0, u1, v1] = rows[i]; quads.push([[x0, z], [u0, w], [x1, z], [u1, w], y0, v0, y1, v1, 1]); }
  for (const q of quads) { const X = q.slice(0, 4).map((p) => p[0]), Z = q.slice(0, 4).map((p) => p[1]); q.box = [Math.min(...X), Math.max(...X), Math.min(...Z), Math.max(...Z)]; }
  const cells = new Map(); for (const q of quads) for (let i = Math.floor(q.box[0] / 4); i <= q.box[1] / 4; i++) for (let j = Math.floor(q.box[2] / 4); j <= q.box[3] / 4; j++) { const k = i * 4096 + j; if (!cells.has(k)) cells.set(k, []); cells.get(k).push(q); }
  const height = (x, z, road = false) => { let best = null; for (const q of cells.get(Math.floor(x / 4) * 4096 + Math.floor(z / 4)) || []) { if (road && !q[8]) continue; if (x < q.box[0] || x > q.box[1] || z < q.box[2] || z > q.box[3]) continue; const f = within(q[0], q[1], q[2], q[3], x, z); if (!f) continue; const [u, v] = f, y = (q[4] * (1 - u) + q[5] * u) * (1 - v) + (q[6] * (1 - u) + q[7] * u) * v; if (best === null || y > best) best = y; } return best; };
  // the ground beneath is let down, so that it does not come up through the new paving
  const under = (M) => { const seen = new Set(); M.traverse((o) => { const P = o.geometry && o.geometry.attributes.position; if (!P || seen.has(P)) return; seen.add(P); const A = P.array; let hit = 0; for (let i = 0; i < A.length; i += 3) { const y = height(A[i], A[i + 2]); if (y !== null && A[i + 1] > y - .05 && A[i + 1] < y + .5) { A[i + 1] = y - .05; hit++; } } if (hit) P.needsUpdate = true; }); };
  function draw({ flag, kerb, tar, yellow }) { const F = new Build(), K = new Build(), R = new Build(), Y = new Build(), uv = (c) => c.map((p) => [p[0], p[2]]), ao = { ao: [.7, .7, 1, 1] };
    const face = (p, q, yp, yq, n, l) => K.quad([p[0], yp - .3, p[1]], [q[0], yq - .3, q[1]], [q[0], yq, q[1]], [p[0], yp, p[1]], n, [[0, 0], [l, 0], [l, .3], [0, .3]], ao);
    for (const P of lines) { for (let i = 1; i < P.length; i++) { const a = P[i - 1], b = P[i], l = Math.hypot(b.f[0] - a.f[0], b.f[1] - a.f[1]), at = (p, y) => [p[0], y, p[1]], mix = (p, t) => [p.f[0] + (p.b[0] - p.f[0]) * t, p.f[1] + (p.b[1] - p.f[1]) * t];
      K.quad(at(a.k, a.y + .006), at(b.k, b.y + .006), at(b.f, b.y + .006), at(a.f, a.y + .006), up, [[0, 0], [l, 0], [l, KERB], [0, KERB]]); face(a.k, b.k, a.y + .006, b.y + .006, [a.n[0], 0, a.n[1]], l); face(a.b, b.b, a.y, b.y, [-a.n[0], 0, -a.n[1]], l);
      for (const [t, w] of [[0, .5], [.5, 1]]) { const c = [at(mix(a, t), a.y), at(mix(b, t), b.y), at(mix(b, w), b.y), at(mix(a, w), a.y)]; F.quad(...c, up, uv(c)); }
      if (P.yellow) for (const o of [.15, .35]) { const g = (p, d) => [p.k[0] + p.n[0] * d, p.y - .11, p.k[1] + p.n[1] * d], c = [g(a, o), g(b, o), g(b, o + .07), g(a, o + .07)]; Y.quad(...c, up, uv(c)); } }
      for (const [p, q] of [[P[0], P[1]], [P.at(-1), P.at(-2)]]) face(p.k, p.b, p.y, p.y, [p.f[0] - q.f[0], 0, p.f[1] - q.f[1]], 2); }
    for (const q of quads) if (q[8]) for (let n = 0; n < 4; n++) { const t = (v) => [[q[0][0] + (q[2][0] - q[0][0]) * v, q[4] + (q[6] - q[4]) * v, q[0][1] + (q[2][1] - q[0][1]) * v], [q[1][0] + (q[3][0] - q[1][0]) * v, q[5] + (q[7] - q[5]) * v, q[1][1] + (q[3][1] - q[1][1]) * v]], [a, b] = t(n / 4), [d, c] = t((n + 1) / 4), C = [a, b, c, d]; R.quad(...C, up, uv(C)); }
    return [[F, flag], [K, kerb], [R, tar], [Y, yellow]].filter(([b]) => !b.empty).map(([b, m]) => b.mesh(m, false)); }
  return { height, under, draw, road: (x, z) => height(x, z, true) };
}
