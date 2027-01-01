// How the map in the corner and the whole map are drawn: data/map.gz (made by scripts/street/around/map.mjs) opened out, and painted flat, north up, into squares that are kept and only moved about after that.
// Nothing here touches the page, so scripts/street/check/map.mjs can ask it the same questions.
// The 3D map's x and z are turned: x runs along Uppermill High Street. Here everything is e, metres east, and n, metres north.
const S = .5167, C = .8562;
export const en = (x, z) => [-S * x - C * z, -C * x + S * z], xz = (e, n) => [-S * e - C * n, -C * e + S * n];
// which way you face, as a turn to the right from north. yaw 0 looks along -z
export const bearing = (yaw) => { const [e, n] = en(-Math.sin(yaw), -Math.cos(yaw)); return Math.atan2(e, n); };
// the colours of a railway poster: a few, flat, and far enough apart to be read at a glance
export const INK = '#2f2a26', PAPER = '#fffdf8', HUE = { beyond: '#c3c6b0', land: '#cbd49a', hills: ['#c3cb8f', '#b9bd84', '#b2ad7b', '#aa9c74', '#a28d70', '#98806d'], moor: '#a98a86', wood: '#6f9a62', town: '#ead9b6', home: '#b27d62', water: '#4f9fc4', edge: '#34789b', canal: '#2f7fb0', path: '#8a6a48', rail: '#3b3531', main: '#f4a73c', road: '#fffdf2', lane: '#f3ead2', side: '#6d5c4a' };
const open = (L, from = 0) => { const n = L.length - from, o = new Float32Array(n + 4); let a = 0, b = 0, w = 1e9, e = -1e9, s = 1e9, t = -1e9; for (let i = 0; i < n; i += 2) { a += L[i + from] / 2; b += L[i + from + 1] / 2; o[i] = a; o[i + 1] = b; if (a < w) w = a; if (a > e) e = a; if (b < s) s = b; if (b > t) t = b; } o.set([w, e, s, t], n); return o; }; // the last four numbers are the box it lies in
export function unpackMap(d) {
  const R = (L) => L.map((l) => ({ k: l[0], name: d.names[l[1]], p: open(l, 2) })), A = (L) => L.map((l) => open(l)), homes = A(d.homes.rest), F = d.homes.four; let a = 0, b = 0; for (let i = 0; i < F.length; i += 6) { a += F[i]; b += F[i + 1]; homes.push(open([a, b, F[i + 2], F[i + 3], F[i + 4], F[i + 5], -F[i + 2], -F[i + 3]])); }
  return { boxes: d.boxes, land: d.boxes.map(([a, b, c, e]) => { const P = [[a, c], [b, c], [b, e], [a, e]].map(([x, z]) => en(x, z).map((v) => v * 2)), o = [...P[0]]; for (let i = 1; i < 4; i++) o.push(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1]); return open(o); }), hills: d.hills.map(A), moor: A(d.moor), wood: [...A(d.wood), ...A(d.beyond.wood)], town: A(d.town), homes, roads: [...R(d.beyond.roads), ...R(d.roads)], paths: A(d.paths), rails: [...A(d.rails), ...A(d.beyond.rails)], water: [...A(d.water), ...A(d.beyond.water)], canal: A(d.canal), cut: A(d.beyond.canal), labels: d.labels.map(([k, n, e, v]) => ({ k, n, e: e / 2, v: v / 2 })), villages: d.villages.map(([id, n, e, v]) => ({ id, n, e: e / 2, v: v / 2 })), marks: d.marks, doors: d.doors };
}
// what has been found, and nothing else: what is still to be found is never put on a map. got: the ids kept by finds.js. refs: the local nods met
export const foundMarks = (lists, got, met) => { const o = []; for (const [i, L] of Object.entries(lists)) for (const q of L || []) if ((i === 'refs' ? met : got).has(q.id)) o.push({ k: 'found', id: q.id, n: q.title || (q.name ? q.name[0].toUpperCase() + q.name.slice(1) : q.spot || 'Found'), say: 'You have found this', x: q.at[0], z: q.at[1], i: { sheep: '🐑', band: '🎺', cards: '📜', refs: '🫖' }[i] }); return o; };

// one square of the map: its west and north edges in metres, its size in metres and in dots
export function paint(g, M, w, t, m, px) {
  const s = px / m, e = w + m, b = t - m, hit = (p, r = 0) => { const k = p.length - 4; return p[k] <= e + r && p[k + 1] >= w - r && p[k + 2] <= t + r && p[k + 3] >= b - r; }, trace = (L, shut, r) => { let any = false; g.beginPath(); for (const p of L) { if (!hit(p, r)) continue; any = true; const n = p.length - 4; g.moveTo((p[0] - w) * s, (t - p[1]) * s); for (let i = 2; i < n; i += 2) g.lineTo((p[i] - w) * s, (t - p[i + 1]) * s); if (shut) g.closePath(); } return any; };
  const fill = (L, c) => { if (trace(L, true)) { g.fillStyle = c; g.fill('evenodd'); } }, draw = (L, c, wide, dash) => { if (!trace(L, false, 30 + wide / s)) return; g.strokeStyle = c; g.lineWidth = wide; if (dash) g.setLineDash(dash); g.stroke(); if (dash) g.setLineDash([]); };
  g.fillStyle = HUE.land; g.fillRect(0, 0, px, px); g.lineJoin = g.lineCap = 'round'; M.hills.forEach((L, i) => fill(L, HUE.hills[i])); { g.globalAlpha = .75; fill(M.moor, HUE.moor); g.globalAlpha = 1; } fill(M.town, HUE.town); fill(M.wood, HUE.wood);
  if (s > .2) fill(M.homes, HUE.home); fill(M.water, HUE.water); draw(M.water, HUE.edge, Math.max(.8, s)); fill(M.canal, HUE.canal); draw(M.canal, HUE.canal, Math.max(2.2, s * 2)); draw(M.cut, HUE.canal, Math.max(2.2, s * 8));
  if (s > .16) draw(M.paths, HUE.path, Math.max(1, Math.min(2.6, s * 1.6)), s > .3 ? [Math.max(4, s * 5), Math.max(3, s * 3.5)] : [3, 2.5]);
  // widths in metres, drawn wider than life so that they can be followed; each kind first as a dark line and then a little narrower in its own colour
  const real = [11, 9, 7, 4], least = [3.4, 2.6, 1.7, 1], K = [3, 2, 1, 0].filter((k) => k < 3 || s > .16).map((k) => [k, M.roads.filter((r) => r.k === k && hit(r.p, 40)).map((r) => r.p), Math.max(least[k], real[k] * s)]), rim = Math.max(.9, Math.min(2.2, s * 1.6)); for (const [, L, wide] of K) draw(L, HUE.side, wide + rim * 2); for (const [k, L, wide] of K) draw(L, [HUE.main, '#fbd489', HUE.road, HUE.lane][k], wide);
  draw(M.rails, HUE.rail, Math.max(1.6, s * 3)); if (s > .3) draw(M.rails, '#f4efe4', Math.max(.8, s * 1.4), [s * 8, s * 8]);
  // a pale wash over what lies beyond the 3D map: you cannot go there. The pieces are holes in it
  trace(M.land, true); g.moveTo(-9, -9); g.lineTo(-9, px + 9); g.lineTo(px + 9, px + 9); g.lineTo(px + 9, -9); /* the other way round from theirs */ g.closePath(); g.fillStyle = HUE.beyond; g.globalAlpha = .8; g.fill('nonzero'); g.globalAlpha = 1;
}

// the squares, kept: size dots a side, at so many metres a dot. The ones nearest the middle are painted first and the longest unused let go
// It always finishes, on any screen: a picture uses at most one square kept for each place in it (the square itself or a coarser one standing in), the limit is always SPARE more than those places, the coarse squares of the whole parish (16) are never let go, and no more than BURST are painted between two pictures. So what is let go is never in the picture.
// 256 x 256 dots of 4 bytes is a quarter of a megabyte: QUIET is what is held with the whole map shut (18 MB), MOST the most while it is open (touch 60 MB, a computer 103 MB). A screen that would need more has squares of twice the metres
const SIZE = 256, QUIET = 70, SPARE = 32, BURST = 16; export const MOST = { touch: 240, computer: 410 };
export function makeSheets(M, top, make) { const kept = new Map(); let want = [], blank = 0, most = QUIET; const always = new Set(); const key = (q, i, j) => q + '/' + i + '/' + j;
  const oldest = () => { for (const [k, c] of kept) if (!always.has(k)) { kept.delete(k); return c; } return null; };
  const sheet = (q, i, j) => { const m = SIZE * q, c = (kept.size >= most && oldest()) || make(SIZE); paint(c.getContext('2d'), M, i * m, (j + 1) * m, m, SIZE); kept.set(key(q, i, j), c); return c; }, get = (q, i, j) => { const k = key(q, i, j), c = kept.get(k); if (c) { kept.delete(k); kept.set(k, c); } return c; };
  return { kept, get waiting() { return want.length; }, get blank() { return blank; },
    // draw what lies round (e, n), `per` metres to a dot, in a picture w by h. Squares not painted yet are left to work(), and a coarser one stands in
    draw(g, e, n, per, w, h) { let q = 32; while (q > .5 && q > per * 1.25) q /= 2; const need = (q) => (Math.ceil(w * per / SIZE / q) + 1) * (Math.ceil(h * per / SIZE / q) + 1); while (need(q) + SPARE > top) q *= 2; most = Math.max(most, need(q) + SPARE); const m = SIZE * q, a = e - w / 2 * per, t = n + h / 2 * per, i0 = Math.floor(a / m), i1 = Math.floor((a + w * per) / m), j0 = Math.floor((t - h * per) / m), j1 = Math.floor(t / m), z = m / per; want = []; blank = 0; g.imageSmoothingEnabled = true; g.imageSmoothingQuality = 'medium';
      for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) { const x = (i * m - a) / per, y = (t - (j + 1) * m) / per; let c = get(q, i, j); if (c) { g.drawImage(c, x, y, z + .6, z + .6); continue; } want.push([q, i, j, Math.hypot(x + z / 2 - w / 2, y + z / 2 - h / 2)]); blank++; for (let p = q * 2, d = 2; p <= 32; p *= 2, d *= 2) { const u = Math.floor(i / d), v = Math.floor(j / d); c = get(p, u, v); if (!c) continue; const k = SIZE / d; g.drawImage(c, (i - u * d) * k, (d - 1 - (j - v * d)) * k, k, k, x, y, z + .6, z + .6); blank--; break; } } want.sort((p, r) => p[3] - r[3]); return want.length; },
    // paint some of what is wanted, for so many milliseconds; says how many it did
    work(ms) { const t0 = performance.now(); let n = 0; while (want.length && n < BURST && (!n || performance.now() - t0 < ms)) { const [q, i, j] = want.shift(); if (!kept.has(key(q, i, j))) { sheet(q, i, j); n++; } } return n; },
    // the whole map is shut: let the extra go, and its memory now, not when the browser gets round to it
    rest() { most = QUIET; while (kept.size > most) { const c = oldest(); c.width = c.height = 0; } },
    // the whole parish once, coarse, and kept for good, so that there is always something to show
    ready(q, [w, e, s, t], ms, then) { const L = [], m = SIZE * q; for (let j = Math.floor(s / m); j <= Math.floor(t / m); j++) for (let i = Math.floor(w / m); i <= Math.floor(e / m); i++) { L.push([i, j]); always.add(key(q, i, j)); } const go = () => { const t0 = performance.now(); while (L.length && performance.now() - t0 < ms) { const [i, j] = L.shift(); if (!kept.has(key(q, i, j))) sheet(q, i, j); } if (L.length) setTimeout(go, 30); else if (then) then(); }; go(); } };
}

// what is still to come of a line of [x, z] points, from the place on it nearest to you: { i, L }. i only goes on, within `far` metres of line, so that a line which crosses itself or comes back is not cut short; lost from it, all of what is left is looked at
export function ahead(P, x, z, i = 0, far = 250) {
  const at = (a, b, k, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t], look = (most) => { let best = null, s = 0; for (let k = i; k < P.length - 1 && s < most; k++) { const a = P[k], b = P[k + 1], u = b[0] - a[0], v = b[1] - a[1], q = u * u + v * v || 1, t = Math.min(1, Math.max(0, ((x - a[0]) * u + (z - a[1]) * v) / q)), d = Math.hypot(x - a[0] - u * t, z - a[1] - v * t); if (!best || d < best.d - .01) best = { d, k, p: at(a, b, k, t) }; s += Math.sqrt(q); } return best; };
  if (P.length < 2) return { i: 0, d: 0, L: P.slice() }; let b = look(far); if (!b || b.d > 60) { const c = look(1e9); if (c && (!b || c.d < b.d * .5)) b = c; } return b ? { i: b.k, d: b.d, L: [b.p, ...P.slice(b.k + 1)] } : { i, d: 0, L: P.slice(i) };
}
