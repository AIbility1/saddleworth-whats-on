// Ground levels where roads, setts and pavements meet. The rule: a carriageway, tarmac or setts, lies a kerb's
// drop (KERB) below the pavement beside it, and a side road arrives at the main road's own level.
// The survey is too coarse to show either, so the ground is let down here to match.
export const KERB = .13;
const clamp = (v, a, b) => Math.min(b, Math.max(a, v)), ss = (a, b, v) => { const t = clamp((v - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };

export function makeLevels({ MO, squares = [], yc, gz, kerbs, ground }) {
  // how far each side road's ground stands above the main road where they meet
  const all = MO.all.map((q) => { const t = q.deep + .3, u = (q.left(t) + q.right(t)) / 2; const [a, b] = q.fade || [.5, 9]; return { q, a, b, d: clamp(ground(u, q.z(u, t)) - (gz(u) - .01), 0, .22) }; });
  // a square of setts: behind the pavement (s.wide more than elsewhere, for trees and a shelter), and up to the line of paving along its shopfronts.
  // It runs from the side road s.from to the side road s.to, level with both
  const back = (s, x) => yc(x) + kerbs(x)[3] + (s.wide || 0), side = (s) => [MO.all[s.from], MO.all[s.to]], onWide = (s, x, z) => { const [f, e] = side(s), t = f.t(x, z) - f.deep; return t > 0 && t < s.wide && x > f.right(t + f.deep) && x < e.left(t + e.deep); };
  const inSquare = (s, x, z, pad = 0) => x > s.x0 - pad && x < s.x1 + pad && z > back(s, x) - pad && z < s.front(x) + pad;
  // paving is laid smooth, whatever lumps the survey has: the wide pavement never above the main one, the shopfront paving level from kerb to wall
  const mean = (f, x) => (f(x - 2) + f(x - 1) + f(x) + f(x + 1) + f(x + 2)) / 5, wideY = (x, z) => { const o = z - yc(x); return Math.min(mean((u) => ground(u, yc(u) + o), x), gz(x) + .14); }, frontY = (s, x) => mean((u) => { const v = Math.min(s.shops[1] - .5, Math.max(s.shops[0] + .5, u)); return ground(v, s.front(v) - .3); }, x) + .01, onFront = (s, x, z) => x > s.shops[0] && x < s.shops[1] && z >= s.front(x) && z < s.front(x) + s.deep;
  const drop = (x, z) => { let d = 0; for (const s of squares) if (s.wide && onWide(s, x, z)) return 0; for (const { q, a, b, d: k } of all) { if (Math.abs(x - q.x) > 34) continue; const t = q.t(x, z); if (t < q.deep - .02 || t > q.deep + b + 1) continue; const out = Math.max(q.left(t) - x, x - q.right(t), 0); d = Math.max(d, k * (1 - ss(a, b, t - q.deep)) * (1 - ss(2.6, 3.6, out))); } for (const s of squares) if (inSquare(s, x, z)) d = Math.max(d, KERB); return d; };
  const soft = new Set(['grd', 'tar', 'lane', 'yard', 'line']), laid = new Set(['flag', 'kerb', 'yellow']);
  function lower(n, P, N) { const A = P.array; let hit = 0; for (let i = 0; i < P.count; i++) { const x = A[i * 3], y = A[i * 3 + 1], z = A[i * 3 + 2]; let d = 0;
    const open = n === 'grd' && MO.all.find((q) => { if (Math.abs(x - q.x) > 16) return false; const t = q.t(x, z); return t > -1.2 && t < q.deep + 1.3 && x > q.left(t) - 1.8 && x < q.right(t) + 1.8; });
    if (open) d = Math.max(0, y - open.y(x, open.t(x, z)) + .05); // under an opening the old ground sits just below the new surface, no lower, so there is no dip where it ends
    else if (n === 'grd' && squares.some((s) => x > s.x0 && x < s.x1 && z > yc(x) + kerbs(x)[3] - 1.6 && z < s.front(x) + s.deep + 1.8)) { const s = squares.find((s) => onFront(s, x, z) || onFront(s, x, z - 1.8)); d = Math.max(KERB + Math.max(0, y - gz(x) - .14), s ? y - frontY(s, x) + .12 : 0); } // hidden under the paving, so the edge of the setts stays crisp
    else if (soft.has(n)) { d = drop(x, z); if (n === 'grd' && !d) d = Math.max(drop(x, z + 1.6), drop(x, z - 1.6)) * (Math.abs(z - yc(x) - 7) < 8 ? 1 : 0); } // the ground carries on level under the edge of the pavement
    else if (laid.has(n)) { d = drop(x, z); if (d) d = Math.min(d, Math.max(0, y - gz(x) - KERB + .02) + (MO.all.some((q) => Math.abs(x - q.x) < 12 && q.t(x, z) > q.deep + .4) || squares.some((s) => inSquare(s, x, z)) ? d : 0)); }
    else if (squares.some((s) => inSquare(s, x, z, -.12)) && y < gz(x) + 9) d = KERB; // whatever stands on the setts goes down with them
    if (d) { A[i * 3 + 1] = y - d; hit++; } } if (hit) P.needsUpdate = true; return hit; }
  // the shade baked into the ground dates from before the openings were cut, so near them and in the squares it is lifted
  function lift(n, P, a) { if (!a || !['flag', 'grd', 'tar', 'kerb'].includes(n)) return; const A = P.array; let hit = 0; for (let i = 0; i < P.count; i++) { const x = A[i * 3], z = A[i * 3 + 2], k = i * a.itemSize; if (a.array[k] >= 205) continue; if (MO.all.some((q) => { if (Math.abs(x - q.x) > 20) return false; const t = q.t(x, z); return t > -2 && t < q.deep + 5 && x > q.left(t) - 3.5 && x < q.right(t) + 3.5; }) || squares.some((s) => x > s.x0 - 1 && x < s.x1 + 1 && z > yc(x) + 11 && z < s.front(x) + 1)) { a.array[k] = 205; hit++; } } if (hit) a.needsUpdate = true; }
  // kerbs round a square: along the back of the pavement, and along the front of the shops with the paving behind it
  function draw(B, P) { for (const s of squares) { const K = B(), F = B(), up = [0, 1, 0], uv = (p) => [p[0], p[2]], step = (x0, x1, line, dir, Y) => { for (let x = x0; x < x1 - .01; x += 1) { const e = Math.min(x1, x + 1), a = [x, line(x)], b = [e, line(e)], l = Math.hypot(b[0] - a[0], b[1] - a[1]), nx = -(b[1] - a[1]) / l * dir, nz = (b[0] - a[0]) / l * dir, ya = Y(...a) + .012, yb = Y(...b) + .012, v = (p, y, k) => [p[0] + nx * k, y, p[1] + nz * k]; K.quad(v(a, ya, 0), v(b, yb, 0), v(b, yb, .15), v(a, ya, .15), up, [[x, 0], [x + l, 0], [x + l, .15], [x, .15]]); K.quad(v(a, ya - KERB - .1, 0), v(b, yb - KERB - .1, 0), v(b, yb, 0), v(a, ya, 0), [-nx, 0, -nz], [[x, 0], [x + l, 0], [x + l, .23], [x, .23]], { ao: [.6, .6, 1, 1] }); } };
      const [f, e] = side(s), xa = f.right(f.deep + s.wide), xb = e.left(e.deep + s.wide); step(xa, xb, (x) => back(s, x), -1, wideY);
      // the wide pavement, and its kerb round each end where the side roads come in
      for (let k = 0; k < 8; k++) { const ta = s.wide * k / 8, tb = s.wide * (k + 1) / 8, a0 = f.right(f.deep + ta), a1 = e.left(e.deep + ta), b0 = f.right(f.deep + tb), b1 = e.left(e.deep + tb), N = Math.ceil(a1 - a0), pt = (x, t) => { const z = yc(x) + kerbs(x)[3] + t; return [x, wideY(x, z) + .01, z]; }; for (let i = 0; i < N; i++) { const u = i / N, w = (i + 1) / N, C = [pt(a0 + (a1 - a0) * u, ta), pt(a0 + (a1 - a0) * w, ta), pt(b0 + (b1 - b0) * w, tb), pt(b0 + (b1 - b0) * u, tb)]; F.quad(...C, up, C.map(uv)); }
        for (const [p, q, d] of [[pt(a0, ta), pt(b0, tb), 1], [pt(a1, ta), pt(b1, tb), -1]]) { const h = (v, y, o) => [v[0] + d * o, v[1] + y, v[2]]; K.quad(h(p, .008, 0), h(q, .008, 0), h(q, .008, .15), h(p, .008, .15), up, [[ta, 0], [tb, 0], [tb, .15], [ta, .15]]); K.quad(h(p, -.25, 0), h(q, -.25, 0), h(q, .008, 0), h(p, .008, 0), [-d, 0, 0], [[ta, 0], [tb, 0], [tb, .25], [ta, .25]], { ao: [.6, .6, 1, 1] }); } }
      step(...s.shops, s.front, 1, (x) => frontY(s, x));
      for (let x = s.shops[0]; x < s.shops[1]; x += 1) for (let k = 0; k < s.deep; k += .5) { const e = Math.min(x + 1, s.shops[1]), C = [[x, s.front(x) + .14 + k], [e, s.front(e) + .14 + k], [e, s.front(e) + .64 + k], [x, s.front(x) + .64 + k]].map(([u, w]) => [u, frontY(s, u) + .01, w]); F.quad(...C, up, C.map(uv)); }
      for (const [x, d] of [[s.shops[0], -1], [s.shops[1], 1]]) { const z0 = s.front(x), z1 = z0 + s.deep + .1, y0 = frontY(s, x), y1 = y0; K.quad([x, y0 - .25, z0], [x, y1 - .25, z1], [x, y1 + .012, z1], [x, y0 + .012, z0], [d, 0, 0], [[0, 0], [z1 - z0, 0], [z1 - z0, .25], [0, .25]]); }
      P(K, F); } }
  // the paving along the shopfronts keeps its old height
  const height = (x, z) => { for (const s of squares) { if (onWide(s, x, z)) return wideY(x, z) + .01; if (onFront(s, x, z)) return frontY(s, x) + .01; if (inSquare(s, x, z)) return Math.min(ground(x, z), gz(x) + .14) - KERB; } return ground(x, z) - drop(x, z); };
  return { all, drop, lower, lift, draw, height, inSquare };
}
