// Double yellow lines round every side road corner, drawn as one unbroken run: along the main road, round the corner and on up the
// side road beside its kerb, until they meet the lines that are already there or the run ends. The old pieces in between are taken up.
import { Build } from './build.js';

const REACH = 9, W = .075;
export function makeLines({ MO, M, level, marks }) {
  const geos = (o) => (o.isMesh ? [o.geometry] : o.children.filter((c) => c.isMesh).map((c) => c.geometry));
  // every edge of a mesh near an opening, once
  const near = (o, q) => { const E = []; for (const g of geos(o)) { if (!g.index) continue; const P = g.attributes.position.array, I = g.index.array; for (let i = 0; i < I.length; i += 3) { const a = I[i] * 3; if (Math.abs(P[a] - q.x) > 16 + q.more || Math.abs(P[a + 2] - q.z(q.x, q.deep)) > 18) continue; for (let k = 0; k < 3; k++) { const b = I[i + k] * 3, c = I[i + (k + 1) % 3] * 3; E.push([P[b], P[b + 2], P[c], P[c + 2]]); } } } return E; };
  // where those edges cross the line a distance t in from the main road
  const cross = (E, q, t) => { const X = []; for (const [x0, z0, x1, z1] of E) { const a = q.t(x0, z0) - t, b = q.t(x1, z1) - t; if (a * b > 0 || a === b) continue; X.push(x0 + (x1 - x0) * a / (a - b)); } return X; };
  const runs = [];
  for (const q of MO.all) { if (!q.yellow) continue; const K = near(M.kerb, q), Y = near(M.yellow, q), c0 = 1 / Math.hypot(1, q.z(q.x + .5, 0) - q.z(q.x - .5, 0)), main = (q.far ? [.16, .43] : [.28, .58]).map((v) => v * c0); // measured straight across the road, drawn square to the kerb
    [[q.left, -1, 0], [q.right, 1, 1]].forEach(([side, s]) => { const pts = [[side(0) + s * .7, 0], [side(0) + s * .3, 0]]; for (let i = 0; i <= 8; i++) { const t = q.R * (1 - Math.cos(i / 8 * Math.PI / 2)); pts.push([side(t), t]); } for (let t = q.R + .4; t < q.deep - .15; t += .5) pts.push([side(t), t]);
      let e = 0, end = REACH, kerb = 0; const up = []; for (let b = 0; b <= REACH + .01; b += .5) { const T = q.deep + b, u = side(T), mid = (q.left(T) + q.right(T)) / 2, C = b < .5 ? [] : cross(K, q, T).map((x) => (x - u) * s).filter((v) => Math.abs(v - e) < .32 && (u + s * v - mid) * s > .6); if (C.length) { const v = Math.min(...C); e += (v - e) * .6; kerb = b; } up.push([u + s * e, T]); }
      if (!kerb) end = 5; // no kerb to follow: a short return, as painted at most corners
      // the old lines further up, to run into
      let old = null; { const T = q.deep + REACH + .3, last = up[up.length - 1], O = cross(Y, q, T).map((x) => (last[0] - x) * s).filter((v) => v > -.2 && v < 1); if (kerb && O.length > 1 && Math.max(...O) - Math.min(...O) < .6) { old = [Math.min(...O), Math.max(...O)]; } else if (kerb) end = Math.min(REACH, kerb + .5); }
      pts.push(...up.filter((p) => p[1] <= q.deep + end + .01)); runs.push({ q, s, pts, main, old, end }); }); }
  // take up the old pieces on the side roads, where the new run goes
  const done = new Set(); for (const g of geos(M.yellow)) { const p = g.attributes.position; if (done.has(p)) continue; done.add(p); for (let i = 0; i < p.count; i++) { const x = p.getX(i), z = p.getZ(i); for (const { q, s, end } of runs) { if (Math.abs(x - q.x) > 16 + q.more) continue; const t = q.t(x, z); if (t < .75 || t > q.deep + REACH + .05) continue; const side = s < 0 ? q.left : q.right, o = (x - side(t)) * s; if (o > -1.4 && o < 2.2) { p.setY(i, p.getY(i) - 30); break; } } } p.needsUpdate = true; }
  function draw(material) { const B = new Build(), up = [0, 1, 0];
    for (const { q, s, pts, main, old } of runs) { const P = pts.map(([u, t]) => [u, q.z(u, t), t]), turn = q.far ? s : -s, dir = (i, j) => { const x = P[j][0] - P[i][0], z = P[j][1] - P[i][1], l = Math.hypot(x, z) || 1; return [x / l, z / l]; };
      // sideways, away from the kerb and into the road, mitred so the two lines keep their distance round the bend
      const nor = P.map((_, i) => { const e = dir(Math.max(0, i - 1), Math.max(1, i)), f = i < P.length - 1 ? dir(i, i + 1) : e, x = (e[1] + f[1]) * -turn, z = -(e[0] + f[0]) * -turn, l = Math.hypot(x, z) || 1, c = Math.max(.5, (e[0] * f[0] + e[1] * f[1] + 1) / 2) ** .5; return [x / l / c, z / l / c]; });
      const y = (x, z) => { const t = q.t(x, z); return Math.max(t < q.deep + 1.3 ? q.y(x, t) + .012 : -99, t >= q.deep ? Math.max(level(x, z), (level(x, z - .6) + level(x, z + .6)) / 2, (level(x - .6, z) + level(x + .6, z)) / 2) : -99) + .018; }, at = (i, e) => { const t = P[i][2], g = marks ? marks(q, t)[e] : main[e], f = old ? Math.min(1, Math.max(0, (t - q.deep - REACH + 4) / 4)) : 0; return (g + ((old ? old[e] : 0) - g) * f) - e * W; };
      const pt = (i, d) => { const x = P[i][0] + nor[i][0] * d, z = P[i][1] + nor[i][1] * d; return [x, y(x, z), z]; };
      for (let i = 1; i < P.length; i++) for (const e of [0, 1]) { const a = at(i - 1, e), b = at(i, e), C = [pt(i - 1, a), pt(i, b), pt(i, b + W), pt(i - 1, a + W)]; B.quad(...C, up, C.map((p) => [p[0], p[2]])); } }
    return B.mesh(material, false); }
  return { runs, draw };
}
