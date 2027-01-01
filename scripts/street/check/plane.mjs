// Which shapes lie in one plane, one over the other: there the one drawn last is seen, so the order they are drawn in is part of the picture.
// L: [what it is, corners (x, y, z), list of corners] each. Gives for each two that do, as 'a b' in the order of L, over how many square metres, and where the biggest of them is.
// Shapes that face away from each other count as well: every surface here is drawn from both sides
const NEAR = .0006 /* this far apart still counts as one plane, metres */, CELL = 2, WIDE = 400, ROOM = 2 ** 21;
export function pairs(L) {
  const count = L.reduce((n, [, , I]) => n + I.length / 3, 0); if (count > ROOM) throw new Error('more triangles than plane.mjs has room for');
  // of each triangle: its corners, the way it faces (always up its longest axis, m), how far along that it lies
  const V = new Float64Array(count * 9), N = new Float64Array(count * 4), M = new Uint8Array(count), W = new Uint16Array(count), names = []; let n = 0, used = 0, at = new Float64Array(count * 4);
  const axes = [[1, 2], [0, 2], [0, 1]], put = (v) => { if (used === at.length) { const was = at; at = new Float64Array(was.length * 2); at.set(was); } at[used++] = v; }, lo = (t, k) => Math.min(V[t * 9 + k], V[t * 9 + 3 + k], V[t * 9 + 6 + k]), hi = (t, k) => Math.max(V[t * 9 + k], V[t * 9 + 3 + k], V[t * 9 + 6 + k]);
  for (const [what, P, I] of L) { let w = names.indexOf(what); if (w < 0) w = names.push(what) - 1;
    for (let i = 0; i < I.length; i += 3) { const v = n * 9; for (let j = 0; j < 3; j++) for (let k = 0; k < 3; k++) V[v + j * 3 + k] = P[I[i + j] * 3 + k];
      const ux = V[v + 3] - V[v], uy = V[v + 4] - V[v + 1], uz = V[v + 5] - V[v + 2], vx = V[v + 6] - V[v], vy = V[v + 7] - V[v + 1], vz = V[v + 8] - V[v + 2]; let x = uy * vz - uz * vy, y = uz * vx - ux * vz, z = ux * vy - uy * vx; const l = Math.sqrt(x * x + y * y + z * z); if (l < 2e-5) continue; /* cut away, or a hair */
      const m = Math.abs(x) > Math.abs(y) && Math.abs(x) > Math.abs(z) ? 0 : Math.abs(y) > Math.abs(z) ? 1 : 2, s = [x, y, z][m] < 0 ? -1 / l : 1 / l; x *= s; y *= s; z *= s; N.set([x, y, z, x * V[v] + y * V[v + 1] + z * V[v + 2]], n * 4); M[n] = m; W[n] = w;
      const [p, q] = axes[m]; for (let a = Math.floor(lo(n, p) / CELL); a <= Math.floor(hi(n, p) / CELL); a++) for (let b = Math.floor(lo(n, q) / CELL); b <= Math.floor(hi(n, q) / CELL); b++) put((((a + WIDE) * 2 * WIDE + b + WIDE) * 3 + m) * ROOM + n); n++; } }
  // the part of one triangle that lies over another, in the plane they are looked at in
  const over = (A, B, [k, l]) => { const C = (t) => [0, 3, 6].map((j) => [V[t * 9 + j + k], V[t * 9 + j + l]]), Q = C(B), [a, b, c] = Q, turn = (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]) < 0 ? -1 : 1; let p = C(A);
    for (let e = 0; e < 3 && p.length; e++) { const s = Q[e], t = Q[(e + 1) % 3], f = (v) => turn * ((t[0] - s[0]) * (v[1] - s[1]) - (t[1] - s[1]) * (v[0] - s[0])), r = []; p.forEach((u, i) => { const w = p[(i + 1) % p.length], fu = f(u), fw = f(w); if (fu >= 0) r.push(u); if (fu * fw < 0) { const g = fu / (fu - fw); r.push([u[0] + (w[0] - u[0]) * g, u[1] + (w[1] - u[1]) * g]); } }); p = r; }
    let s = 0; p.forEach((u, i) => { const w = p[(i + 1) % p.length]; s += u[0] * w[1] - u[1] * w[0]; }); return Math.abs(s) / 2; };
  const off = (A, B) => { let d = 0; for (let j = 0; j < 9; j += 3) d = Math.max(d, Math.abs(N[A * 4] * V[B * 9 + j] + N[A * 4 + 1] * V[B * 9 + j + 1] + N[A * 4 + 2] * V[B * 9 + j + 2] - N[A * 4 + 3])); return d; }, out = new Map(), all = at.subarray(0, used).sort();
  for (let i = 0; i < used;) { const cell = Math.floor(all[i] / ROOM); let g = []; for (; i < used && Math.floor(all[i] / ROOM) === cell; i++) g.push(all[i] - cell * ROOM); if (g.length < 2) continue; const m = cell % 3, c = (cell - m) / 3, y = c % (2 * WIDE) - WIDE, x = Math.floor(c / (2 * WIDE)) - WIDE, [p, q] = axes[m];
    // how high each stands at the middle of this cell: only those of one height can lie in one plane
    g = g.map((t) => [(N[t * 4 + 3] - N[t * 4 + p] * (x + .5) * CELL - N[t * 4 + q] * (y + .5) * CELL) / N[t * 4 + m], t]).sort((a, b) => a[0] - b[0]);
    for (let j = 0; j < g.length; j++) for (let k = j + 1; k < g.length && g[k][0] - g[j][0] < .01; k++) { const A = g[j][1], B = g[k][1]; if (W[A] === W[B]) continue;
      if (N[A * 4] * N[B * 4] + N[A * 4 + 1] * N[B * 4 + 1] + N[A * 4 + 2] * N[B * 4 + 2] < .9999) continue; const x0 = Math.max(lo(A, p), lo(B, p)), y0 = Math.max(lo(A, q), lo(B, q)); if (x0 >= Math.min(hi(A, p), hi(B, p)) || y0 >= Math.min(hi(A, q), hi(B, q)) || Math.floor(x0 / CELL) !== x || Math.floor(y0 / CELL) !== y /* met once, in the cell where they begin */) continue;
      if (Math.min(off(A, B), off(B, A)) > NEAR) continue; const s = over(A, B, axes[m]) / N[A * 4 + m]; if (s < 1e-4) continue;
      const id = names[Math.min(W[A], W[B])] + ' ' + names[Math.max(W[A], W[B])], r = out.get(id) || { area: 0, big: 0 }; r.area += s; if (s > r.big) { r.big = s; r.at = [0, 1, 2].map((a) => +V[A * 9 + a].toFixed(1)); } out.set(id, r); } }
  return out;
}
