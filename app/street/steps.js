// Flights of steps, from the map: stone treads, a stone edge each side, and a handrail where the map says there is one.
import { Build } from './build.js';

export function makeSteps({ list, ground, mats }) {
  const S = new Build(), I = new Build(), up = [0, 1, 0], runs = [], W = .95;
  for (const [f, rail, count] of list) { const p = []; for (let i = 0; i < f.length; i += 2) p.push([f[i], f[i + 1]]); const seg = p.slice(1).map((b, i) => Math.hypot(b[0] - p[i][0], b[1] - p[i][1])), L = seg.reduce((a, b) => a + b, 0); if (L < .8) continue;
    const at = (d) => { d = Math.min(L, Math.max(0, d)); let i = 0; while (i < seg.length - 1 && d > seg[i]) d -= seg[i++]; const k = d / (seg[i] || 1), a = p[i], b = p[i + 1]; return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, (b[0] - a[0]) / (seg[i] || 1), (b[1] - a[1]) / (seg[i] || 1)]; };
    // a yard clear of each end, the ground is where the flight starts and stops
    const e0 = at(0), e1 = at(L), y0 = ground(e0[0] - e0[2] * .6, e0[1] - e0[3] * .6), y1 = ground(e1[0] + e1[2] * .6, e1[1] + e1[3] * .6), H = y1 - y0; if (Math.abs(H) < .3 || Math.abs(H) > L * 1.1) continue;
    let n = count || Math.max(2, Math.round(Math.abs(H) / .165)); if (Math.abs(H) / n > .21 || Math.abs(H) / n < .08) n = Math.max(2, Math.round(Math.abs(H) / .165)); const T = L / n, r = { L, y0, H, n, T, p, seg, box: [1e9, -1e9, 1e9, -1e9] }; for (const [x, z] of p) { r.box[0] = Math.min(r.box[0], x - 2); r.box[1] = Math.max(r.box[1], x + 2); r.box[2] = Math.min(r.box[2], z - 2); r.box[3] = Math.max(r.box[3], z + 2); } runs.push(r);
    const P = (d, s, y) => { const [x, z, ux, uz] = at(d); return [x - uz * s, y, z + ux * s]; };
    for (let i = 0; i < n; i++) { const a = i * T, b = (i + 1) * T, q = H > 0 ? i + 1 : i, y = y0 + H * q / n, under = Math.min(y0, y1) - .4 + Math.max(0, Math.abs(H) * (H > 0 ? i : n - i) / n - .3), c = [P(a, -W, y), P(b, -W, y), P(b, W, y), P(a, W, y)]; S.quad(...c, up, [[a, 0], [b, 0], [b, 2 * W], [a, 2 * W]], { ao: [.92, .92, .92, .92] });
      const d = H > 0 ? a : b, yl = y - Math.abs(H) / n - .02, [, , ux, uz] = at(d), s = H > 0 ? -1 : 1; S.quad(P(d, -W, yl), P(d, W, yl), P(d, W, y), P(d, -W, y), [ux * s, 0, uz * s], [[0, 0], [2 * W, 0], [2 * W, .17], [0, .17]], { ao: [.6, .6, .9, .9] });
      for (const e of [-1, 1]) { const o = W + .16, [, , vx, vz] = at((a + b) / 2), top = y + .12; S.quad(P(a, e * o, under), P(b, e * o, under), P(b, e * o, top), P(a, e * o, top), [-vz * e, 0, vx * e], [[a, under], [b, under], [b, top], [a, top]], { ao: [.6, .6, 1, 1] }); S.quad(P(a, e * W, y - .05), P(b, e * W, y - .05), P(b, e * W, top), P(a, e * W, top), [vz * e, 0, -vx * e], [[a, 0], [b, 0], [b, .17], [a, .17]]); S.quad(P(a, e * W, top), P(b, e * W, top), P(b, e * o, top), P(a, e * o, top), up, [[a, 0], [b, 0], [b, .16], [a, .16]]); } }
    if (rail) { const N = Math.max(1, Math.round(L / 1.6)), y = (d) => y0 + H * d / L + .95; for (let i = 0; i <= N; i++) { const d = L * i / N, a = P(d, W + .08, y(d) - .95), b = P(d, W + .08, y(d)); I.bar(a, b, .022, { sides: 6 }); if (i) { const c = L * (i - 1) / N; I.bar(P(c, W + .08, y(c)), b, .024, { sides: 6 }); I.bar(P(c, W + .08, y(c) - .45), P(d, W + .08, y(d) - .45), .016, { sides: 6 }); } } } }
  const out = []; if (!S.empty) out.push(S.mesh(mats.stone)); if (!I.empty) out.push(I.mesh(mats.iron));
  // underfoot it is a slope, so nobody jolts up it
  const height = (x, z) => { for (const r of runs) { if (x < r.box[0] || x > r.box[1] || z < r.box[2] || z > r.box[3]) continue; let d = 0; for (let i = 0; i < r.seg.length; i++) { const a = r.p[i], b = r.p[i + 1], l = r.seg[i], ux = (b[0] - a[0]) / l, uz = (b[1] - a[1]) / l, t = (x - a[0]) * ux + (z - a[1]) * uz, s = Math.abs(-(x - a[0]) * uz + (z - a[1]) * ux); if (s < W + .1 && t > -.35 && t < l + .35) return r.y0 + r.H * Math.min(1, Math.max(0, (d + t + r.T * .4) / r.L)); d += l; } } return null; };
  return { runs, meshes: out, height };
}
