// Scouthead, Austerlands, Springhead, Grotton and the edge of Lees: the buildings people here would know on sight.
// Plans are from the map, heights from the 1 m aerial survey, the rest from the listed building entries, news reports and open
// photographs (learnt from, never shown). Every source, and every guess, is written down in scripts/street/around/facts/west.json.
import { SHOPS, WEAVERS } from './west.shops.js';
export const weavers = WEAVERS;

export function landmarks(kit) {
  const { Build, MAT, FAR, M, land, skin, T, board, hash, plane, poly, rect, block, head, wallOf, tracery, plank, louvre, uvs, solid } = kit;
  const list = [], free = [];
  const G0 = (G) => (n) => (G[n] ||= new Build());

  // ---------- one sheet of signs: name, background, lettering, words, and a typeface
  const SERIF = 'Georgia, "Times New Roman", serif', SANS = '"Segoe UI", Arial, sans-serif';
  const SIGNS = { cotton: ['#23221f', '#e6dcc4', 'T H E   C O T T O N', SERIF], crowns: ['#efe9da', '#2a2420', 'The Three Crowns', SERIF], coop: ['#eceeea', '#1b6a86', 'co-op food', SANS], old: ['#8e1b1c', '#f0dfae', 'The Old Original', SERIF], grapes: ['#24202e', '#d8c690', 'THE GRAPES', SERIF], storage: ['#20427a', '#f1f1ec', 'SADDLEWORTH SELF STORAGE', SANS], leesbrook: ['#8f8672', '#2b2620', 'LEESBROOK MILL 1884', SERIF], spinners: ['#23392c', '#e0cf98', 'THE SPINNERS ARMS', SERIF], peels: ['#301d1c', '#dcc88e', 'PEELS ARMS', SERIF] };
  for (const s of SHOPS) SIGNS[s.k] ||= [s.bg, s.fg, s.t, s.serif ? SERIF : SANS];
  const keys = Object.keys(SIGNS), CW = 512, CH = Math.min(64, Math.floor(1024 / Math.ceil((keys.length + 1) / 2)));
  const cell = (k) => { const i = keys.indexOf(k); return [(i % 2) * CW, Math.floor(i / 2) * CH]; };
  const sheet = board(1024, 1024, (g) => {
    g.fillStyle = '#777'; g.fillRect(0, 0, 1024, 1024); g.textAlign = 'center'; g.textBaseline = 'middle';
    for (const k of keys) { const [x, y] = cell(k), [bg, fg, words, face] = SIGNS[k]; g.fillStyle = bg; g.fillRect(x, y, CW, CH); g.fillStyle = fg; g.font = `600 ${Math.round(CH * .62)}px ${face}`; g.fillText(words, x + CW / 2, y + CH * .53, CW - 34); }
  });
  MAT.west_sign = new T.MeshStandardMaterial({ side: T.DoubleSide, roughness: .55, map: sheet }); skin(MAT.west_sign, 'signs'); MAT.west_sign.customProgramCacheKey = () => 'west-sign'; FAR.west_sign = [.08, .08, .075];
  // white painted stone, worn a little, and the bronze of the soldier
  MAT.west_bronze = new T.MeshStandardMaterial({ side: T.DoubleSide, roughness: .5, metalness: .35, color: new T.Color(.052, .062, .05) }); skin(MAT.west_bronze, 'iron'); MAT.west_bronze.customProgramCacheKey = () => 'west-bronze'; FAR.west_bronze = [.05, .06, .05];
  MAT.west_red = new T.MeshStandardMaterial({ side: T.DoubleSide, roughness: .6, color: new T.Color(.15, .008, .01) }); skin(MAT.west_red, 'iron'); MAT.west_red.customProgramCacheKey = () => 'west-red'; FAR.west_red = [.16, .015, .017];
  const signUV = (k, turn, part = [0, 1]) => { const [x, y] = cell(k), a = (x + 3 + (CW - 6) * part[0]) / 1024, b = (x + 3 + (CW - 6) * part[1]) / 1024, t = 1 - (y + 1) / 1024, u = 1 - (y + CH - 1) / 1024, [l, r] = turn > 0 ? [a, b] : [b, a]; return [[l, u], [r, u], [r, t], [l, t]]; };
  const sign = (G, F, k, a, b, y0, y1, d = .1) => { const get = G0(G); block(get('black'), F, a - .04, b + .04, y0 - .04, y1 + .04, 0, d - .01); rect(get('west_sign'), F, a, b, y0, y1, d, signUV(k, F.turn)); };

  // ---------- a building in its own frame: u along al, v along n, metres from its corner; heights above its lowest ground, g
  const frame = (al, n, u0, v0, g) => ({ al, n, g, at: (u, v) => [al[0] * (u0 + u) + n[0] * (v0 + v), al[1] * (u0 + u) + n[1] * (v0 + v)] });
  const neg = (v) => [-v[0], -v[1]];
  // its four walls: 'v0' faces back along n, 'v1' forward, 'u0' back along al, 'u1' forward. Windows are measured along u or v
  const walls = (f, { a, b, c, d }) => ({ v0: [plane(f.at(a, c), f.al, neg(f.n)), b - a], v1: [plane(f.at(a, d), f.al, f.n), b - a], u0: [plane(f.at(a, c), f.n, neg(f.al)), d - c], u1: [plane(f.at(b, c), f.n, f.al), d - c] });
  const lowest = (F, L) => { let y = 1e9; for (let i = 0; i <= 4; i++) { const p = F.P(L * i / 4, 0, .3); y = Math.min(y, land(p[0], p[2])); } return y; };

  // what fills an opening. kind 0 sash with bars, 1 plain sash, 2 wide, 3 door, 5 arched light; lights = stone mullions between
  function fill(get, F, p, trim) {
    const l = p.c - p.w / 2, r = p.c + p.w / 2, d = -.145, n = p.lights || 1, S = get(trim), W = get('pane'), lit = p.lit ?? 40 + Math.floor(hash(p.c * 7.3 + F.n[0], p.sill) * 150), o = { ao: [.8, .8, .5, .5], tag: 1, lit }, K = (p.kind ?? (p.door ? 3 : 1)) * 2, V = (p.col ?? 0) * 2;
    if (p.rise) { if (p.door) plank(get, F, p, .16); else poly(W, F, [[l, p.sill], ...head(p), [r, p.sill]], d, (u, y) => [10.06 + (u - l) / p.w * .88, (y - p.sill) * .4], { ao: .75, tag: 1, lit }); const H = head({ ...p, w: p.w + .24, rise: p.rise + .14 }, 6); for (let k = 1; k < H.length; k++) S.bar(F.P(...H[k - 1], .01), F.P(...H[k], .01), .07); }
    else { for (let i = 0; i < n; i++) { const a = l + p.w * i / n, b = l + p.w * (i + 1) / n; rect(W, F, a, b, p.sill, p.spring, d, [[K, V], [K + 1, V], [K + 1, V + 1], [K, V + 1]], o); if (i) block(S, F, a - .06, a + .06, p.sill, p.spring, -.15, -.02, { under: false }); } if (p.head !== 0) block(S, F, l - .14, r + .14, p.spring, p.spring + .22, 0, .03); }
    if (p.door) block(S, F, l - .08, r + .08, p.sill - .5, p.sill, -.1, .26); else block(S, F, l - .1, r + .1, p.sill - .13, p.sill, 0, .07);
    if (p.jambs) for (const u of [l - .14, r]) rect(S, F, u, u + .14, p.sill, p.spring, .02);
  }
  const ready = (f, F, p) => { const q = { ...p }; if (p.door) { const g = F.P(p.c, 0, .3); q.sill = land(g[0], g[2]) + .12; } else q.sill = f.g + p.sill; q.spring = q.sill + p.h; return q; };

  // one block of a building under one roof
  function mass(G, f, o) {
    const { a, b, c, d, along = 'u', roof = 'gable', mat = 'dark', trim = 'trim', ops = {}, over = .12, stacks = [], cope = 0, dep = .16, sides = ['v0', 'v1', 'u0', 'u1'] } = o, get = G0(G), B = get(mat), E = f.g + o.eave, R = f.g + (o.ridge ?? o.eave), X = walls(f, o);
    const ends = along === 'u' ? ['u0', 'u1'] : ['v0', 'v1'], mid = along === 'u' ? (d - c) / 2 : (b - a) / 2, run = along === 'u' ? b - a : d - c;
    for (const k of sides) { const [F, L] = X[k], lo = Math.min(lowest(F, L) - .4, E - .5), P = (ops[k] || []).map((p) => ready(f, F, p)), up = P.filter((p) => p.sill > E - .2), low = P.filter((p) => p.sill <= E - .2);
      wallOf(B, F, 0, L, lo, E, low, { dep, lamp: o.lamp || 0 }); for (const p of low) p.church ? tracery(get, F, p, { lights: p.lights || 2, dep, stone: p.stone || 'lintel', transom: p.transom ? p.sill + p.transom : 0 }) : fill(get, F, p, trim);
      if (roof === 'gable' && ends.includes(k)) { poly(B, F, [[0, E], [L, E], [L / 2, R]]); for (const p of up) { const l = p.c - p.w / 2, r = p.c + p.w / 2; if (p.round) { ring(get, F, p.c, p.sill + p.w / 2, p.w / 2); continue; } rect(get('pane'), F, l, r, p.sill, p.spring, .02, [[2, 0], [3, 0], [3, 1], [2, 1]], { ao: [.8, .8, .6, .6], tag: 1, lit: 60 }); block(get(trim), F, l - .1, r + .1, p.sill - .12, p.sill, 0, .07); block(get(trim), F, l - .1, r + .1, p.spring, p.spring + .18, 0, .04); }
        if (cope) for (const [x, y] of [[0, E], [L, E]]) get(trim).bar(F.P(x, y + .06, -.1), F.P(L / 2, R + .12, -.1), .15); } }
    const S = get(o.cover || 'slate'), K = get('black');
    if (roof === 'flat') { const q = [[a, c], [b, c], [b, d], [a, d]].map((p) => f.at(...p)); get(o.cover || 'flag').quad(...q.map((p) => [p[0], E - (o.sunk || .05), p[1]]), [0, 1, 0], q); if (o.para !== 0) for (const k of sides) { const [F, L] = X[k]; block(get(trim), F, -.05, L + .05, E - .02, E + .12, -.3, .06); } }
    else { const h = R - E, sl = Math.hypot(mid, h), t = (f_, m) => [f_.n[0] * h, m, f_.n[2] * h], e = o.eaves ?? .2, ye = E - h / mid * e + .05, hip = roof === 'hip' ? Math.min(run / 2 - .01, o.hip ?? mid) : 0, cap = roof === 'hip' ? 0 : over, [h0, h1] = o.hips || [hip, hip];
      for (const k of along === 'u' ? ['v0', 'v1'] : ['u0', 'u1']) { const [F, L] = X[k]; S.quad(F.P(-cap - (h0 ? e : 0), ye, e), F.P(L + cap + (h1 ? e : 0), ye, e), F.P(L + cap - h1, R + .05, -mid), F.P(-cap + h0, R + .05, -mid), t(F, mid), [[0, 0], [L, 0], [L - h1, sl], [h0, sl]]); K.bar(F.P(-cap, ye - .05, e + .03), F.P(L + cap, ye - .05, e + .03), .06); if (!hip) for (const [u, s] of [[-cap, -1], [L + cap, 1]]) K.quad(F.P(u, ye - .12, e), F.P(u, ye, e), F.P(u, R + .05, -mid), F.P(u, R - .08, -mid), F.t.map((v) => v * s), [[0, 0], [0, .1], [sl, .1], [sl, 0]]); }
      if (hip) for (const k of ends) { const hip = k === ends[0] ? h0 : h1; if (!hip) continue; const [F, L] = X[k], s2 = Math.hypot(hip, h); S.quad(F.P(-e, ye, e), F.P(L + e, ye, e), F.P(L / 2, R + .05, -hip), F.P(L / 2, R + .05, -hip), t(F, hip), [[0, 0], [L, 0], [L / 2, s2], [L / 2, s2]]); K.bar(F.P(0, ye - .05, e + .03), F.P(L, ye - .05, e + .03), .06); }
      const m0 = along === 'u' ? f.at(a - cap + h0, (c + d) / 2) : f.at((a + b) / 2, c - cap + h0), m1 = along === 'u' ? f.at(b + cap - h1, (c + d) / 2) : f.at((a + b) / 2, d + cap - h1); get('trim').bar([m0[0], R + .06, m0[1]], [m1[0], R + .06, m1[1]], .085); }
    for (const s of stacks) stack(G, f, s, mat, R); return X;
  }
  const stack = (G, f, { u, v, w = .95, t = .55, h = 1.1, pots = 2, y }, mat, R) => { const get = G0(G), [x, z] = f.at(u, v), yw = Math.atan2(f.al[0], f.al[1]), top = (y !== undefined ? f.g + y : R) + h; get(mat).box(x, top - h - 1.4, top, z, w, t, yw); get('trim').box(x, top, top + .12, z, w + .14, t + .14, yw); for (let i = 0; i < pots; i++) { const q = ((i + .5) / pots - .5) * w * .8; get('pot').box(x + Math.cos(yw) * q, top + .12, top + .5, z - Math.sin(yw) * q, .21, .21, yw, { taper: .8 }); } };
  const ring = (get, F, c, y, r, n = 14) => { const at = (i, q = r) => [c + Math.cos(i / n * 6.2832) * q, y + Math.sin(i / n * 6.2832) * q]; poly(get('pane'), F, Array.from({ length: n }, (_, i) => at(i)), .03, (u, q) => [10.06 + ((u - c) / r + 1) * .44, (q - y) * .3 + .3], { ao: .7, tag: 1, lit: 60 }); for (let i = 0; i < n; i++) get('trim').bar(F.P(...at(i, r + .06), .04), F.P(...at(i + 1, r + .06), .04), .09); };
  // n windows in a row between u = a and b
  const f4 = (x, z, yw, r) => [[-r, -r], [r, -r], [r, r], [-r, r]].map(([a, d]) => [x + a * Math.cos(yw) + d * Math.sin(yw), z - a * Math.sin(yw) + d * Math.cos(yw)]);
  const row = (n, a, b, sill, w, h, o = {}) => Array.from({ length: n }, (_, i) => ({ c: a + (b - a) * (i + .5) / n, sill, w, h, ...o }));
  const crenel = (get, mat, F, L, y, o = {}) => { const { w = .75, gap = .55, h = .65, dep = .32 } = o, n = Math.max(1, Math.round((L + gap) / (w + gap))), s = (L + gap) / n; block(get(mat), F, -.12, L + .12, y - .22, y, -dep, .12); for (let i = 0; i < n; i++) block(get(mat), F, i * s, i * s + s - gap, y, y + h, -dep, .02); };
  const butt = (get, mat, F, u, lo, y, w = .6, out = .6) => { block(get(mat), F, u - w / 2, u + w / 2, lo, y * .55 + lo * .45, 0, out, { slope: .3, foot: .6 }); block(get(mat), F, u - w * .42, u + w * .42, y * .55 + lo * .45, y, 0, out * .55, { slope: .35 }); };
  const pinnacle = (get, mat, x, z, y, h, yw, w = .34) => { const S = get(mat); S.box(x, y - .4, y + h * .35, z, w, w, yw); S.box(x, y + h * .35, y + h, z, w * 1.05, w * 1.05, yw, { taper: .06 }); };
  // walls round any plan, under slopes that rise to one point or to a level top
  function tent(G, f, pts, eave, apex, top, { mat = 'dark', cover = 'slate', ops = {} } = {}) { const get = G0(G), q = pts.map((p) => f.at(...p)), cx = f.at(...apex), E = f.g + eave, R = f.g + top; q.forEach((p, i) => { const r = q[(i + 1) % q.length], L = Math.hypot(r[0] - p[0], r[1] - p[1]), t = [(r[0] - p[0]) / L, (r[1] - p[1]) / L]; let n = [t[1], -t[0]]; const m = [(p[0] + r[0]) / 2 - cx[0], (p[1] + r[1]) / 2 - cx[1]]; if (n[0] * m[0] + n[1] * m[1] < 0) n = neg(n); const F = plane(p, t, n), P = (ops[i] || []).map((e) => ready(f, F, e)), lo = Math.min(lowest(F, L) - .4, E - .5); wallOf(get(mat), F, 0, L, lo, E, P, { dep: .2 }); for (const e of P) e.church ? tracery(get, F, e, { lights: e.lights || 2, dep: .2, stone: 'lintel' }) : fill(get, F, e, 'trim'); const dist = Math.abs(n[0] * m[0] + n[1] * m[1]); get(cover).quad(F.P(-.1, E + .02, .15), F.P(L + .1, E + .02, .15), [cx[0], R, cx[1]], [cx[0], R, cx[1]], [n[0] * (R - E), dist, n[1] * (R - E)], [[0, 0], [L, 0], [L / 2, Math.hypot(dist, R - E)], [L / 2, Math.hypot(dist, R - E)]]); }); }
  const put = (x, z, r, fn) => list.push({ x, z, r, put: fn }), stand = (x, z, r, fn) => list.push({ x, z, r, free: 1, put: fn });

  // ---------- St Paul's, Scouthead, consecrated 1889: The Cotton, a restaurant and sky bar. Shown as on 17 December 2026: sign up,
  // not yet open. The west front, windows and tower openings are a guess from the plan and survey; the pool is left out, as nobody reports it built
  put(1237, 2301.8, 9, (b, G) => {
    const f = frame([-.4955, -.8686], [.8686, -.4955], -2625.4, -75.2, 135.7), get = G0(G), bays = (o = {}) => row(5, .6, 21.8, 3.2, 1.35, 2.1, { rise: 1.0, church: 1, lights: 2, ...o });
    const N = mass(G, f, { a: 0, b: 22.2, c: 1.4, d: 13.4, eave: 7.6, ridge: 16.4, cope: 1, dep: .3, over: .02, ops: { v0: bays(), v1: bays().slice(1), u0: [{ c: 6, sill: 4.3, w: 4, h: 3.1, rise: 0.01 + 2.9, church: 1, lights: 5 }] } });
    for (const k of ['v0', 'v1']) for (let i = 0; i <= 5; i++) { if (k === 'v1' && i < 2) continue; const F = N[k][0], u = .5 + i * 4.24; butt(get, 'dark', F, u, lowest(F, 22) - .4, f.g + 6.6); }
    { const [F] = N.u0; for (const u of [.35, 11.6]) butt(get, 'dark', F, u, f.g - .4, f.g + 9.4, .7, .7); block(get('trim'), F, .4, 11.6, f.g + 3.7, f.g + 3.95, 0, .12, { slope: .1 }); const [x, , z] = F.P(6, 0, -.1); get('trim').box(x, f.g + 16.5, f.g + 17.6, z, .18, .18, .5); get('trim').bar(F.P(5.65, f.g + 17.25, -.1), F.P(6.35, f.g + 17.25, -.1), .08); sign(G, F, 'cotton', 3.4, 8.6, f.g + 2.75, f.g + 3.35, .14); }
    mass(G, f, { a: 22.2, b: 27.4, c: 3, d: 11.9, eave: 6.8, ridge: 12.7, sides: ['v0', 'v1'], over: 0, dep: .25, ops: { v0: [{ c: 2.6, sill: 3, w: 1.2, h: 2, rise: .9, church: 1 }] } });
    tent(G, f, [[27.4, 3], [29.1, 3], [31.4, 5.4], [31.5, 9.1], [29.2, 11.8], [27.4, 11.9]], 6.8, [27.4, 7.45], 12.7, { ops: { 1: [{ c: 1.65, sill: 3.1, w: 1.2, h: 2, rise: .9, church: 1 }], 2: [{ c: 1.85, sill: 3.1, w: 1.5, h: 2.1, rise: 1, church: 1 }], 3: [{ c: 1.75, sill: 3.1, w: 1.2, h: 2, rise: .9, church: 1 }] } });
    mass(G, f, { a: 22, b: 26.1, c: 11, d: 15.1, along: 'v', eave: 6.2, ridge: 9.9, cope: 1, over: 0, dep: .2, ops: { v1: [{ c: 2.05, sill: 3, w: 1.5, h: 1.9, rise: 1, church: 1 }] } });
    mass(G, f, { a: 22.2, b: 26, c: 0, d: 3.4, eave: 3.4, ridge: 4.6, along: 'v', over: 0 });
    mass(G, f, { a: 5.2, b: 8.4, c: 13, d: 16.6, along: 'v', eave: 3.1, ridge: 5.2, cope: 1, over: 0, ops: { v1: [{ c: 1.6, door: 1, w: 1.5, h: 1.9, rise: .95 }] } });
    // the tower at the south-west corner, by the road
    const X = walls(f, { a: .1, b: 5.3, c: 13.2, d: 18.4 }), top = f.g + 21.2; for (const [k, [F, L]] of Object.entries(X)) { const lo = Math.min(f.g, lowest(F, L)) - .4, bell = { c: L / 2, w: 2.1, sill: f.g + 15.3, spring: f.g + 18, rise: 1.35 }, low = k === 'v1' ? { c: L / 2, w: 1.7, sill: lowest(F, L) + .15, spring: lowest(F, L) + 2.25, rise: 1.15, door: 1 } : { c: L / 2, w: .8, sill: f.g + 4, spring: f.g + 5.6, rise: .6 }, mid = { c: L / 2, w: .75, sill: f.g + 9.6, spring: f.g + 11.2, rise: .55 }, ops = [bell, mid, ...(k === 'v0' ? [] : [low])]; wallOf(get('dark'), F, 0, L, lo, top, ops, { dep: .35 }); louvre(get, F, bell, .35, 2); for (const p of ops.slice(1)) if (p.door) plank(get, F, p, .35); else tracery(get, F, p, { lights: 1, dep: .35, stone: 'lintel' }); for (const y of [8, 14.3]) block(get('trim'), F, -.06, L + .06, f.g + y, f.g + y + .22, 0, .1, { slope: .08 }); for (const u of [.42, L - .42]) butt(get, 'dark', F, u, lo, f.g + 14, .84, .75); crenel(get, 'trim', F, L, top + .15); if (k === 'v1') sign(G, F, 'cotton', .75, L - .75, lowest(F, L) + 3.75, lowest(F, L) + 4.25, .12); }
    { const q = [[.1, 13.2], [5.3, 13.2], [5.3, 18.4], [.1, 18.4]].map((p) => f.at(...p)); get('flag').quad(...q.map((p) => [p[0], top, p[1]]), [0, 1, 0], q); for (const [u, v] of [[.3, 13.4], [5.1, 13.4], [5.1, 18.2], [.3, 18.2]]) { const [x, z] = f.at(u, v); pinnacle(get, 'trim', x, z, top + .3, 1.9, .52); } }
  });

  // ---------- the Three Crowns, Scouthead: a low coaching inn at the end of its row
  put(1763.5, 2746.9, 6, (b, G) => {
    const f = frame([.3115, -.9502], [.9502, .3115], -2069.6, 2519.2, 119.3), get = G0(G), up = (c) => ({ c, sill: 3.55, w: 1.15, h: 1.1, kind: 1 }), dn = (c, w = 1.5) => ({ c, sill: 1.05, w, h: 1.35, kind: 1, lights: w > 1.4 ? 2 : 1 });
    const X = mass(G, f, { a: 5.1, b: 13.7, c: 0, d: 21.4, along: 'v', eave: 5.5, ridge: 7.4, ops: { u1: [up(2), up(5.2), up(8.4), up(11.4), up(15.2), up(18.6), dn(2.2), dn(5.6), dn(16.4), dn(19.2), { c: 9.2, door: 1, w: 1, h: 2, col: 3 }], v1: [{ c: 2.6, sill: 3.4, w: 1, h: 1.1 }, { c: 5.8, sill: 1, w: 1.2, h: 1.3 }] }, stacks: [{ u: 9.4, v: .6 }, { u: 9.4, v: 10.4 }, { u: 9.4, v: 20.8 }] });
    mass(G, f, { a: 0, b: 5.1, c: 10.6, d: 21.4, along: 'v', eave: 5, ridge: 6.5, ops: { u0: [...row(3, 0, 10.8, 3.3, 1.1, 1.1), ...row(3, 0, 10.8, .95, 1.2, 1.25)] } });
    mass(G, f, { a: 13.7, b: 15.2, c: 12.2, d: 14.4, eave: 2.5, ridge: 3.3, along: 'u', over: .06, ops: { u1: [{ c: 1.1, sill: .9, w: 1, h: 1.2 }], v0: [{ c: .8, door: 1, w: .9, h: 1.95, col: 3 }] } });
    mass(G, f, { a: 5.6, b: 8.4, c: 21.4, d: 23.1, eave: 2.4, ridge: 3.4, along: 'v', over: .06, ops: { v1: [{ c: 1.4, door: 1, w: .95, h: 1.95, col: 3 }] } });
    sign(G, X.u1[0], 'crowns', 5.6, 8.4, f.g + 3.75, f.g + 4.15); sign(G, X.v1[0], 'crowns', 2.9, 5.7, f.g + 5, f.g + 5.5);
  });

  // ---------- the war memorial at Austerlands: a tapering column 13 ft 4 in high under a capped bugle, on a two-part plinth and a platform
  stand(2011, 2959, 2.4, (b, G) => {
    let g = land(2011, 2959); const get = G0(G), S = get('ashlar'), [x, z] = [2011, 2959], yw = -.32, c = Math.cos(yw), s = Math.sin(yw), at = (a, y, d) => [x + a * c + d * s, g + y, z - a * s + d * c], tier = (w, y0, y1, t = 1) => S.box(x, g + y0, g + y1, z, w, w, yw, { taper: t });
    { let h = g; for (const a of [-2.8, 2.8]) for (const d of [-2.8, 2.8]) { const p = at(a, 0, d); h = Math.max(h, land(p[0], p[2])); } S.box(x, g - .9, h + .02, z, 5.7, 5.7, yw); const A = f4(x, z, yw, 2.62); get('flag').quad(...A.map((p) => [p[0], h + .035, p[1]]), [0, 1, 0], A); g = h; }
    tier(2.25, -.5, .17); tier(1.95, .17, .34); tier(1.62, .34, .86, .93); tier(1.34, .86, 1.42, .95); tier(1.08, 1.42, 2.72, .88); tier(1.14, 2.72, 2.8); tier(1.22, 2.8, 2.9); tier(.98, 2.9, 3.26, .97); tier(1.06, 3.26, 3.34); tier(.76, 3.34, 3.46); tier(.5, 3.46, 3.6);
    for (let q = 0; q < 4; q++) { const a = yw + q * Math.PI / 2, n = [Math.sin(a), Math.cos(a)], F = plane([x + n[0] * .52, z + n[1] * .52], [n[1], -n[0]], n), arc = Array.from({ length: 9 }, (_, i) => [Math.cos(Math.PI - i * Math.PI / 8) * .44, g + 2.86 + Math.sin(i * Math.PI / 8) * .3]); for (let i = 0; i < 8; i++) S.bar(F.P(...arc[i], .06), F.P(...arc[i + 1], .06), .055); const w = Array.from({ length: 13 }, (_, i) => [Math.cos(i / 6 * Math.PI) * .17, g + 1.14 + Math.sin(i / 6 * Math.PI) * .19]); for (let i = 0; i < 12; i++) S.bar(F.P(...w[i], .13), F.P(...w[i + 1], .13), .034); }
    // the shrouded bugle: a stack of coils and its mouthpiece
    for (const [y, r] of [[3.66, .17], [3.77, .145], [3.88, .12]]) for (let i = 0; i < 10; i++) { const p = i / 10 * 6.2832, q = (i + 1) / 10 * 6.2832; S.bar(at(Math.cos(p) * r, y, Math.sin(p) * r), at(Math.cos(q) * r, y + .02, Math.sin(q) * r), .055, { sides: 6 }); } S.bar(at(0, 3.55, 0), at(0, 4.06, 0), .075, { sides: 8 });
    for (let i = 0; i < 12; i++) { const e = Math.floor(i / 3), u = (i % 3 - 1) * 1.45, [a, d] = [[u, 2.2], [2.2, -u], [-u, -2.2], [-2.2, u]][e], [px, , pz] = at(a + [.72, 0, -.72, 0][e], 0, d + [0, -.72, 0, .72][e]), h = g; S.box(px, h - .3, h + .74, pz, .36, .36, yw, { taper: .74 }); S.box(px, h + .74, h + .8, pz, .265, .265, yw, { taper: .55 }); } solid(x, z, 2.2, 2.2, yw);
  });

  // ---------- Austerlands: the mill's chimney, over the turnpike from the mill: round, of dark stone, its crown gone and a bush growing in the top
  stand(2158.5, 3216.7, 3, (b, G) => { const get = G0(G), [x, z] = [2158.5, 3216.7], g = land(x, z), yw = .54, top = CHIM.austerlands - g - 1.1; chimney(get, x, z, g, { top, base: 3.9, r0: 1.72, r1: 1.3, yw, plinth: 1.3, sides: 20, mat: 'dark', plain: 1 }); const W = get('wood'); for (let i = 0; i < 9; i++) { const a = i * 2.4, r = .25 + hash(i, 3) * .7, y = g + top - .4, m = [x + Math.cos(a) * r * .6, y + .8, z + Math.sin(a) * r * .6]; W.bar([x + Math.cos(a) * r * .3, y, z + Math.sin(a) * r * .3], m, .03); for (const k of [-.5, .4]) W.bar(m, [x + Math.cos(a + k) * r * 1.3, y + 1.1 + hash(i, k) * .7, z + Math.sin(a + k) * r * 1.3], .016); } solid(x, z, 3.9, 3.9, yw); });
  const CHIM = { austerlands: 112.3, leesbrook: 44.3 };
  function chimney(get, x, z, g, { top, base, r0, r1, yw = 0, plinth = 4, sides = 8, mat = 'brick', plain = 0 }) { const B = get(mat), S = get(plain ? mat : 'trim'); if (plinth) { B.box(x, g - .6, g + plinth, z, base, base, yw, { foot: .6 }); S.box(x, g + plinth, g + plinth + .3, z, base + .3, base + .3, yw); }
    const shell = (a, y0, c, y1, m = B) => { for (let i = 0; i < sides; i++) { const p = yw + (i - .5) / sides * 6.2832, q = yw + (i + .5) / sides * 6.2832, k = (p + q) / 2, P = (r, y, t) => [x + Math.cos(t) * r, y, z + Math.sin(t) * r], w = 6.2832 * a / sides; m.quad(P(a, y0, p), P(a, y0, q), P(c, y1, q), P(c, y1, p), [Math.cos(k), (a - c) / Math.max(.1, y1 - y0), Math.sin(k)], [[i * w, y0], [i * w + w, y0], [i * w + w, y1], [i * w, y1]]); } };
    const y0 = plinth ? g + plinth + .3 : g - .6, T1 = g + top, n = 5; for (let i = 0; i < n; i++) shell(r0 + (r1 - r0) * i / n, y0 + (T1 - 1.6 - y0) * i / n, r0 + (r1 - r0) * (i + 1) / n, y0 + (T1 - 1.6 - y0) * (i + 1) / n); if (plain) shell(r1, T1 - 1.6, r1, T1); else { shell(r1, T1 - 1.6, r1 + .28, T1 - 1.2, S); shell(r1 + .28, T1 - 1.2, r1 + .28, T1 - .9, S); shell(r1 + .28, T1 - .9, r1 + .05, T1 - .7, S); shell(r1 + .05, T1 - .7, r1, T1); } shell(r1, T1, r1 - .3, T1, S); shell(r1 - .3, T1, r1 - .3, T1 - 1.5, get('black')); }

  // ---------- the mill itself is low sheds now, a storage firm's: its board on the wall by the road (what it says is known, how it looks is a guess)
  { const f = frame([.5428, .8399], [-.8399, .5428], 3818.8, -107.6, 88.9), [x, z] = f.at(14, 27); stand(x, z, 1, (b, G) => { const F = plane(f.at(9, 27.05), f.al, f.n); sign(G, F, 'storage', 0, 7.5, lowest(F, 7.5) + 2.5, lowest(F, 7.5) + 3.3, .1); }); }

  // ---------- St John the Baptist at Hey, 1742 and 1772, with the octagonal bell turret on its west gable
  put(2643.1, 3199.8, 7, (b, G) => {
    const f = frame([-.7095, -.7047], [.7047, -.7095], -4146.5, -418.3, 35.8), get = G0(G), tier = (sill, h, rise) => row(8, 1.2, 29.6, sill, 1.35, h, { rise, church: 1, lights: 2 });
    const X = mass(G, f, { a: 0, b: 30.7, c: 4.5, d: 16.9, eave: 7.8, ridge: 11.8, cope: 1, dep: .28, over: .02, ops: { v0: [...tier(1.5, 1.3, .55), ...tier(4.6, 1.5, .75)], v1: [...tier(1.5, 1.3, .55), ...tier(4.6, 1.5, .75)], u1: [{ c: 6.2, sill: 3.2, w: 3.6, h: 2.5, rise: 2, church: 1, lights: 5 }], u0: [{ c: 2.6, sill: 4.4, w: 1.2, h: 1.7, rise: .6 }, { c: 9.8, sill: 4.4, w: 1.2, h: 1.7, rise: .6 }] } });
    mass(G, f, { a: -2.2, b: 0, c: 7.4, d: 14, eave: 3.1, ridge: 3.3, roof: 'flat', cover: 'slate', sides: ['u0', 'v0', 'v1'], ops: { u0: [{ c: 3.3, door: 1, w: 1.5, h: 1.9, rise: .75 }] } });
    mass(G, f, { a: 23.6, b: 30.4, c: .2, d: 4.6, along: 'v', eave: 3.8, ridge: 5.4, over: 0, ops: { v0: [{ c: 3.4, sill: 1.2, w: 1.3, h: 1.4, rise: .6 }], u0: [{ c: 2, door: 1, w: 1, h: 2 }] } });
    for (const k of ['v0', 'v1']) block(get('trim'), X[k][0], 0, 30.7, f.g + 7.5, f.g + 7.75, 0, .16);
    // the turret: a square base, eight small columns, a dome and a finial. Its clock faces carry the restoration dates
    { const [x, z] = f.at(1.5, 10.7), g = f.g, yw = .789, S = get('ashlar'); S.box(x, g + 10, g + 13.3, z, 2.5, 2.5, yw); S.box(x, g + 13.3, g + 13.5, z, 2.8, 2.8, yw); for (const k of ['v0', 'v1', 'u0', 'u1']) { const n = { v0: neg(f.n), v1: f.n, u0: neg(f.al), u1: f.al }[k], t = [n[1], -n[0]], F = plane([x + n[0] * 1.25, z + n[1] * 1.25], t, n), r = .72, pts = Array.from({ length: 20 }, (_, i) => [Math.cos(i / 20 * 6.2832) * r, g + 12.35 + Math.sin(i / 20 * 6.2832) * r]); poly(get('signs'), F, pts, .05, (u, y) => [(256 + F.turn * u / r * 254) / 1024, 1 - (256 - (y - g - 12.35) / r * 254) / 1024]); }
      const P = (r, y, a) => [x + Math.cos(a) * r, y, z + Math.sin(a) * r], shell = (m, a, y0, c, y1) => { for (let i = 0; i < 8; i++) { const p = yw + (i - .5) / 8 * 6.2832, q = p + 6.2832 / 8, k = (p + q) / 2; m.quad(P(a, y0, p), P(a, y0, q), P(c, y1, q), P(c, y1, p), [Math.cos(k), (a - c) / Math.max(.05, y1 - y0), Math.sin(k)], [[0, y0], [.8, y0], [.8, y1], [0, y1]]); } };
      shell(S, 1.15, g + 13.5, 1.15, g + 13.75); shell(get('black'), .62, g + 13.75, .62, g + 15.7); for (let i = 0; i < 8; i++) { const a = yw + (i - .5) / 8 * 6.2832; S.bar(P(.98, g + 13.75, a), P(.94, g + 15.7, a), .1, { sides: 6 }); } shell(S, 1.18, g + 15.7, 1.18, g + 15.98); shell(S, 1.18, g + 15.98, 1.0, g + 16); const D = get('slate'); for (let i = 0; i < 5; i++) { const a = i * .3, c = (i + 1) * .3; shell(D, 1.02 * Math.cos(a), g + 16 + 1.35 * Math.sin(a), 1.02 * Math.cos(c), g + 16 + 1.35 * Math.sin(c)); } S.bar([x, g + 17.2, z], [x, g + 18.7, z], .05); }
  });

  // the Front House and its neighbours belong to the hand-built centre of Lees (data/lees), so they are not here. The centre had only a plain
  // block for St Thomas's, which is taken out of it ("cut" in data/r/centres.json)

  // ---------- St Thomas, Leesfield, 1848 by Shellard: battlements and a pinnacle on every bay; the tower of 1855 with its clock
  put(3363.4, 3137.4, 8, (b, G) => {
    const f = frame([.4374, .8993], [-.8993, .4374], 4268.1, -1662.9, 26), get = G0(G), A = 8, B_ = 35.3, bay = (B_ - A) / 6, win = (o = {}) => row(6, 0, B_ - A, 2.6, 1.7, 2.5, { rise: .95, church: 1, lights: 2, ...o });
    for (const [c, d, k] of [[2.6, 8.4, 'v0'], [15.4, 21.1, 'v1']]) { const X = mass(G, f, { a: A, b: B_, c, d, eave: 7.6, roof: 'flat', cover: 'slate', para: 0, sides: [k, 'u0', 'u1'], ops: { [k]: k === 'v0' ? win().filter((_, i) => i !== 4) : win(), u1: [{ c: 2.9, sill: 2.6, w: 1.7, h: 2.5, rise: .95, church: 1 }] }, dep: .3 }), [F, L] = X[k]; crenel(get, 'dark', F, L, f.g + 7.8); crenel(get, 'dark', X.u1[0], X.u1[1], f.g + 7.8); block(get('trim'), F, 0, L, f.g + 2.15, f.g + 2.4, 0, .12, { slope: .08 }); for (let i = 0; i <= 6; i++) { butt(get, 'dark', F, Math.min(L - .3, Math.max(.3, i * bay)), lowest(F, L) - .4, f.g + 7.4); const [x, , z] = F.P(Math.min(L - .3, Math.max(.3, i * bay)), 0, .1); pinnacle(get, 'trim', x, z, f.g + 7.9, 2.2, .45, .36); } }
    mass(G, f, { a: A, b: B_, c: 8.2, d: 15.6, eave: 8.3, ridge: 11.2, cope: 1, over: 0 });
    mass(G, f, { a: 0, b: A, c: 8.4, d: 15.4, eave: 6.6, ridge: 9.2, cope: 1, over: 0, dep: .3, ops: { u0: [{ c: 3.5, sill: 2.8, w: 3, h: 2.6, rise: 1.5, church: 1, lights: 4 }], v1: [{ c: 4, sill: 2.8, w: 1.4, h: 2, rise: .8, church: 1 }] } });
    mass(G, f, { a: .6, b: A, c: 3.6, d: 8.4, eave: 5.6, ridge: 8.4, along: 'v', cope: 1, over: 0, ops: { v0: [{ c: 3.6, sill: 2.4, w: 2, h: 2, rise: 1, church: 1, lights: 3 }] } });
    mass(G, f, { a: 3.7, b: A, c: 15.4, d: 20.6, eave: 4.4, ridge: 6.2, along: 'v', cope: 1, over: 0, ops: { v1: [{ c: 2.1, sill: 1.4, w: 1.2, h: 1.6, rise: .6 }] } });
    mass(G, f, { a: 25.7, b: 29.4, c: 0, d: 2.8, along: 'v', eave: 3.3, ridge: 5.4, cope: 1, over: 0, ops: { v0: [{ c: 1.85, door: 1, w: 1.8, h: 1.9, rise: 1.1 }] } });
    const X = walls(f, { a: B_, b: 41.3, c: 7.8, d: 14.2 }), top = f.g + 19.6; for (const [k, [F, L]] of Object.entries(X)) { const lo = lowest(F, L) - .4, ops = [{ c: L / 2, w: 2.5, sill: f.g + 14.2, spring: f.g + 16.6, rise: 1.4 }]; if (k === 'u1') ops.push({ c: L / 2, w: 1.9, sill: lowest(F, L) + .2, spring: lowest(F, L) + 2.3, rise: 1, door: 1 }, { c: L / 2, w: 2.5, sill: f.g + 5, spring: f.g + 7.7, rise: 1.4, big: 1 }); wallOf(get('dark'), F, 0, L, lo, top, ops, { dep: .4 }); louvre(get, F, ops[0], .4, 3); for (const p of ops.slice(1)) if (p.door) plank(get, F, p, .4); else tracery(get, F, p, { lights: 4, dep: .4, stone: 'lintel' }); for (const y of [4.3, 9.9, 13.6]) block(get('trim'), F, -.05, L + .05, f.g + y, f.g + y + .22, 0, .12, { slope: .08 }); for (const u of [.45, L - .45]) butt(get, 'dark', F, u, lo, f.g + 17.6, .9, .8); crenel(get, 'dark', F, L, top + .1, { h: .8 }); if (k !== 'u0') { const r = .95, c = [L / 2, f.g + 11.9], pts = Array.from({ length: 22 }, (_, i) => [c[0] + Math.cos(i / 22 * 6.2832) * r, c[1] + Math.sin(i / 22 * 6.2832) * r]); poly(get('signs'), F, pts, .08, (u, y) => [(256 + F.turn * (u - c[0]) / r * 254) / 1024, 1 - (256 - (y - c[1]) / r * 254) / 1024]); for (let i = 0; i < 22; i++) get('trim').bar(F.P(...pts[i], .05), F.P(...pts[(i + 1) % 22], .05), .1); } }
    const q = [[B_, 7.8], [41.3, 7.8], [41.3, 14.2], [B_, 14.2]].map((p) => f.at(...p)); get('flag').quad(...q.map((p) => [p[0], top, p[1]]), [0, 1, 0], q); for (const p of q) pinnacle(get, 'trim', p[0], p[1], top + .5, 3, .45, .6);
  });

  // ---------- Leesbrook Mill, 1884 by J. Stott: four storeys and a basement of brick, 25 bays, its tower and the offices on the road
  put(3529, 3419, 9, (b, G) => {
    const f = frame([-.8869, -.462], [.462, -.8869], -4771.3, -1429.3, 1.2), get = G0(G), a = 24.6, e = 123.4, c = 6.9, d = 47, H = 20.6, n = 25, fl = [2.0, 6.5, 11, 15.5], win = (N, L, o = {}) => fl.flatMap((y) => row(N, 0, L, y, 2.2, 3, { kind: 2, col: 0, head: 0, ...o }));
    const X = mass(G, f, { a, b: e, c, d, eave: H, roof: 'flat', cover: 'slate', para: 0, mat: 'brick', trim: 'trim', dep: .2, ops: { v0: win(n, e - a), v1: win(n, e - a), u0: win(9, d - c), u1: win(9, d - c) } });
    for (const [F, L] of Object.values(X)) { block(get('trim'), F, 0, L, f.g + H - .1, f.g + H + .2, -.3, .32); for (let u = .3; u < L; u += 1) block(get('brick'), F, u, u + .35, f.g + H - .55, f.g + H - .1, 0, .22); block(get('trim'), F, 0, L, f.g + 15.25, f.g + 15.48, 0, .08); block(get('brick'), F, 0, L, f.g + H + .2, f.g + H + .9, -.3, .05); }
    // the saw of ridges on the roof, lying along the mill
    { const R = get('slate'), w = (d - c) / 9; for (let i = 0; i < 9; i++) { const v0 = c + i * w, y0 = f.g + H + .35, y1 = y0 + 1.5, q = (u, v, y) => { const p = f.at(u, v); return [p[0], y, p[1]]; }; for (const [p, r, s] of [[v0, v0 + w / 2, -1], [v0 + w, v0 + w / 2, 1]]) R.quad(q(40.5, p, y0), q(e - .4, p, y0), q(e - .4, r, y1), q(40.5, r, y1), [f.n[0] * s * 1.5, w / 2, f.n[1] * s * 1.5], [[0, 0], [83, 0], [83, 2.7], [0, 2.7]]); for (const u of [40.5, e - .4]) { const F = plane(f.at(u, v0), f.n, u < 50 ? neg(f.al) : f.al); poly(get('brick'), F, [[0, y0], [w, y0], [w / 2, y1]]); } } }
    // the tower with the name and date, one storey above the roof
    { const T_ = mass(G, f, { a: 95.4, b: 102, c: 1.4, d: 8, eave: 28.6, roof: 'flat', mat: 'brick', dep: .25, ops: Object.fromEntries(['v0', 'u0', 'u1', 'v1'].map((k) => [k, [...(k === 'v1' ? [] : fl.flatMap((y) => row(2, .5, 6.1, y, 1.2, 2.6, { rise: .6 }))), ...row(2, .5, 6.1, 22.6, 1.6, 2.4, { rise: .8 })]])) }); T_.v0[0] && sign(G, T_.v0[0], 'leesbrook', .8, 5.8, f.g + 27.2, f.g + 28, .12); for (const [F, L] of Object.values(T_)) { block(get('trim'), F, -.1, L + .1, f.g + 21.6, f.g + 21.95, 0, .2); block(get('trim'), F, -.15, L + .15, f.g + 26.3, f.g + 26.7, 0, .3); } const [x, z] = f.at(98.7, 4.7); get('white').bar([x, f.g + 28.6, z], [x, f.g + 34, z], .05, { sides: 6 }); }
    const O = mass(G, f, { a: 102, b: 123, c: 1.9, d: 7, eave: 7.2, roof: 'flat', mat: 'brick', dep: .2, ops: { v0: row(7, 0, 21, 2.6, 1.7, 2.2, { rise: .85 }), u1: [{ c: 2.5, door: 1, w: 1.4, h: 2.4 }] } }); block(get('trim'), O.v0[0], 0, 21, f.g + 5.9, f.g + 6.15, 0, .15); poly(get('trim'), O.v0[0], [[8, f.g + 7.3], [13, f.g + 7.3], [12.2, f.g + 8.1], [10.5, f.g + 8.5], [8.8, f.g + 8.1]], .05); sign(G, O.v0[0], 'leesbrook', 8.8, 12.2, f.g + 7.35, f.g + 7.8, .1);
    // the lower sheds at the west end and the lean-to behind
    mass(G, f, { a: 8.1, b: 30.2, c: .1, d: 20, eave: 7.9, roof: 'flat', mat: 'brick', cover: 'slate', ops: { v0: row(5, 0, 22, 3.8, 2.4, 2), u0: row(4, 0, 19.9, 3.8, 2.4, 2) } }); mass(G, f, { a: .4, b: 25, c: 20, d: 36, eave: 9.6, roof: 'flat', mat: 'brick', cover: 'slate', ops: { u0: row(4, 0, 16, 4.6, 2.4, 2.2) } }); mass(G, f, { a: 40.3, b: 97.4, c: 47, d: 51.4, eave: 9.7, roof: 'flat', mat: 'brick', cover: 'slate', ops: { v1: row(14, 0, 57, 4.8, 2, 2.2) } });
  });
  stand(3474.4, 3375.9, 4, (b, G) => { const get = G0(G), g = land(3474.4, 3375.9); chimney(get, 3474.4, 3375.9, g, { top: CHIM.leesbrook - g, base: 5, r0: 2.35, r1: 1.6, plinth: 0, sides: 16 }); solid(3474.4, 3375.9, 4.6, 4.6, 0); });

  // ---------- the Grotton Hotel, begun in 1938 and the Co-op since 2012: white walls, a dark slate roof and a curved corner over tall gridded windows
  put(2687, 2158, 7, (b, G) => {
    const f = frame([.803, -.596], [.596, .803], 856.6, 3325.6, 39.7), get = G0(G), wh = { mat: 'render', trim: 'white' }, win = (n, a, b_) => [...row(n, a, b_, 6.6, 1.5, 1.3, { kind: 0, lights: 2 }), ...row(n, a, b_, 3.6, 1.5, 1.2, { kind: 0, lights: 2 })], big = (n, a, b_) => [...row(n, a, b_, 6.5, 1.35, 1.6, { kind: 0 }), ...row(n, a, b_, 1.1, 1.75, 2.9, { kind: 0, lights: 2 })];
    const A = mass(G, f, { ...wh, a: 6.4, b: 22.8, c: 0, d: 7.2, roof: 'hip', hips: [0, 3.4], eave: 8.9, ridge: 11.5, eaves: .55, sides: ['v0', 'u1'], ops: { v0: [...win(3, 5.4, 16), ...big(2, .4, 4.6), { c: 8.2, door: 1, w: 1.6, h: 2.3, kind: 3, col: 1 }], u1: win(1, 1, 6.2) } });
    const C = mass(G, f, { ...wh, a: .2, b: 7.4, c: 7, d: 18.3, along: 'v', roof: 'hip', hips: [0, 3.4], eave: 8.9, ridge: 11.5, eaves: .55, sides: ['u0', 'v1'], ops: { u0: [...win(2, 4.6, 11), ...big(2, .3, 4.4)], v1: win(1, 1, 6.2) } });
    { const E = [[6.5, 0], [4.4, .6], [2.6, 2], [1.2, 4.1], [.4, 6.3], [.2, 7.2]], C0 = [7, 7.2], top = [[6.4, 3.6], [5.7, 3.75], [4.9, 4.3], [4.25, 5.2], [3.9, 6.2], [3.8, 7]], Y = f.g + 8.9, R = f.g + 11.55; // the curve
      for (let i = 0; i < 5; i++) { const p = f.at(...E[i]), q = f.at(...E[i + 1]), L = Math.hypot(q[0] - p[0], q[1] - p[1]), t = [(q[0] - p[0]) / L, (q[1] - p[1]) / L], w = f.at(...C0), n = t[1] * ((p[0] + q[0]) / 2 - w[0]) - t[0] * ((p[1] + q[1]) / 2 - w[1]) > 0 ? [t[1], -t[0]] : [-t[1], t[0]], F = plane(p, t, n), O = [{ c: L / 2, sill: 6.5, w: 1.3, h: 1.6, kind: 0 }, { c: L / 2, sill: 1.1, w: 1.6, h: 2.9, kind: 0, lights: 2 }].map((o) => ready(f, F, o)); wallOf(get('render'), F, 0, L, lowest(F, L) - .4, Y, O, { dep: .16 }); for (const o of O) fill(get, F, o, 'white'); block(get('white'), F, 0, L, f.g + 5, f.g + 5.14, 0, .12);
        const a = F.P(-.12, Y - .05, .55), b = F.P(L + .12, Y - .05, .55), m = f.at(...top[i + 1]), o = f.at(...top[i]), up = [n[0] * 2.6, 3.6, n[1] * 2.6]; get('slate').quad(a, b, [m[0], R, m[1]], [o[0], R, o[1]], up, [[0, 0], [L, 0], [L * .8, 4.4], [.2 * L, 4.4]]); get('black').bar(F.P(-.1, Y - .1, .58), F.P(L + .1, Y - .1, .58), .07); get('trim').bar([m[0], R + .02, m[1]], [o[0], R + .02, o[1]], .085); } }
    mass(G, f, { ...wh, a: 7.2, b: 16, c: 7, d: 18.2, eave: 6.6, roof: 'flat', ops: { v1: [{ c: 4, door: 1, w: 2.2, h: 2.4, kind: 4, col: 1 }] } }); mass(G, f, { ...wh, a: 15.8, b: 25.4, c: 7, d: 18.3, eave: 9, roof: 'flat', ops: { u1: win(3, 0, 11.3), v1: win(2, 0, 9.6) } });
    for (const [F, L] of [A.v0, C.u0]) block(get('white'), F, 0, L, f.g + 5.0, f.g + 5.14, 0, .12); sign(G, A.v0[0], 'coop', .6, 5, f.g + 5.3, f.g + 5.9, .14); sign(G, C.u0[0], 'coop', .5, 4.6, f.g + 5.3, f.g + 5.9, .14);
  });

  // ---------- the old station house at Grotton, 1856, a private house now
  put(2849, 2050.7, 5, (b, G) => {
    const f = frame([.6591, .752], [-.752, .6591], 3408.1, -797.2, 37.7), tall = { rise: .35, w: 1, h: 1.7 };
    mass(G, f, { a: 0, b: 15.1, c: 0, d: 6, eave: 5.2, ridge: 8, cope: 1, ops: { v0: [...row(4, .4, 14.6, 3.3, 1, 1.3), ...row(4, .4, 14.6, .95, 1.1, 1.6)], v1: [...row(3, .4, 11, 3.3, 1, 1.3), ...row(3, .4, 11, .95, 1.1, 1.6)], u0: [{ c: 3, sill: 3.3, ...tall }, { c: 3, sill: .95, ...tall }] }, stacks: [{ u: .8, v: 3 }, { u: 9, v: 3 }] });
    mass(G, f, { a: 13, b: 20.4, c: 5, d: 11.5, eave: 4.6, ridge: 7.2, cope: 1, ops: { u1: [{ c: 3.2, sill: 3, w: 1, h: 1.2 }, { c: 3.2, sill: .9, w: 1.4, h: 1.5 }], v1: row(2, .4, 7, .9, 1.1, 1.5) }, stacks: [{ u: 14, v: 8.2 }] });
  });

  // ---------- the Grapes at Hey, 1741, with the barn that was put on its end: cart arch and round holes over
  put(2734.5, 3199.2, 6, (b, G) => {
    const f = frame([.8196, -.5729], [.5729, .8196], 396, 4179.4, 33.5), get = G0(G), mull = (c, sill, n, w) => ({ c, sill, w, h: 1.15, lights: n, jambs: 1, kind: 1 });
    const X = mass(G, f, { a: .7, b: 19, c: .1, d: 8.6, eave: 5.1, ridge: 8, ops: { v0: [{ c: 2, sill: 3.4, w: 1.05, h: 1.35, kind: 0 }, { c: 2, sill: .95, w: 1.05, h: 1.45, kind: 0 }, mull(6, 3.5, 3, 1.9), mull(6, 1.05, 2, 1.6), mull(11.6, 3.5, 3, 1.9), mull(11.6, 1.05, 2, 1.6), { c: 8.8, door: 1, w: 1, h: 2, jambs: 1, col: 2 }, mull(15.9, 3.5, 3, 1.9), mull(15.9, 1.05, 2, 1.6)], v1: row(3, 0, 18, 3.3, 1.1, 1.2) }, stacks: [{ u: 5.6, v: 4.4 }, { u: 18.6, v: 4.4 }] });
    const Y = mass(G, f, { a: 19, b: 28.8, c: .1, d: 12.8, eave: 5.6, ridge: 8.6, ops: { v0: [{ c: 5.4, door: 1, w: 2.7, h: 2.1, rise: .7 }, { c: 1.4, door: 1, w: 1, h: 2, col: 1 }] } }); for (const u of [2.9, 5.4, 7.9]) ring(get, Y.v0[0], u, f.g + 4.5, .36);
    mass(G, f, { a: 4.6, b: 19, c: 8.4, d: 15.2, eave: 3.6, ridge: 5.9, mat: 'brick', ops: { v1: row(4, 0, 14, 1.1, 1.1, 1.3) } }); sign(G, X.v0[0], 'grapes', 6.9, 11, f.g + 2.7, f.g + 3.2);
  });

  // ---------- the Old Original, up at Doctor Lane Head
  put(738.8, 2456, 6, (b, G) => {
    const f = frame([.4733, .8809], [-.8809, .4733], 2504.8, 505.7, 169), get = G0(G), R = { jambs: 1, kind: 2, lights: 1 }, red = { mat: 'render', trim: 'west_red' };
    const X = mass(G, f, { ...red, a: 0, b: 15.6, c: 0, d: 6.2, eave: 5.1, ridge: 6.9, ops: { v0: [{ c: 13.7, sill: 3.55, w: 1.5, h: 1, ...R }, { c: 7.7, sill: 3.55, w: 1.5, h: 1, ...R }, { c: 2, sill: 3.55, w: 1.5, h: 1, ...R }, { c: 13.7, sill: 1, w: 1.5, h: 1.2, ...R }, { c: 7.7, sill: 1, w: 2.2, h: 1.25, ...R }, { c: 2, sill: 1, w: 1.5, h: 1.2, ...R }, { c: 11.5, door: 1, w: 1, h: 2, col: 3, jambs: 1 }, { c: 4.9, door: 1, w: 1, h: 2.1, col: 3, jambs: 1 }] }, stacks: [{ u: 10.4, v: 2.4 }, { u: 1.2, v: 3.1 }, { u: 12.6, v: 4.6, pots: 1, w: .7 }] });
    mass(G, f, { ...red, a: 0, b: 11.8, c: 6, d: 12.7, eave: 5, ridge: 7.4, ops: { v1: [...row(3, 0, 11.6, 3, 1.5, 1.1, R), ...row(3, 0, 11.6, .9, 1.8, 1.3, R)] } }); mass(G, f, { ...red, a: 10.7, b: 15.3, c: 10.2, d: 15.4, eave: 3.2, ridge: 5, along: 'v' });
    sign(G, X.v0[0], 'old', 8.4, 13, f.g + 2.62, f.g + 3.14); block(get('west_red'), X.v0[0], 0, 15.6, f.g + 4.98, f.g + 5.12, .2, .3);
    // the white wall round the tables in front
    for (const [p, q] of [[[.2, -1.8], [4, -1.8]], [[5.8, -1.8], [15.4, -1.8]], [[.2, -1.8], [.2, -.2]], [[15.4, -1.8], [15.4, -.2]], [[4, -1.8], [4, -1]], [[5.8, -1.8], [5.8, -1]]]) { const [x0, z0] = f.at(...p), [x1, z1] = f.at(...q), L = Math.hypot(x1 - x0, z1 - z0), m = [(x0 + x1) / 2, (z0 + z1) / 2], h = Math.max(land(x0, z0), land(x1, z1)), yw = Math.atan2(-(z1 - z0), x1 - x0); get('render').box(m[0], h - .7, h + .85, m[1], L + .2, .22, yw); get('trim').box(m[0], h + .85, h + .92, m[1], L + .28, .3, yw); }
  });

  // ---------- the Congregational church at Springhead: a plain nave between two pedimented ends
  put(2706.4, 2337, 9, (b, G) => {
    const f = frame([.0199, .9998], [-.9998, .0199], 2369.4, -2670.1, 52.2), side = row(6, .5, 23, 3.4, 1.15, 1.9, { rise: .85 }), wing = { along: 'v', eave: 7.4, ridge: 10.8, cope: 1, over: .02 }, up = (n, L) => [...row(n, 1, L, 5.2, 1.05, 1.5, { kind: 1 }), ...row(n, 1, L, 1.9, 1.05, 1.6, { kind: 1 })];
    mass(G, f, { a: 4.4, b: 28, c: 3.9, d: 17.4, eave: 6.5, ridge: 10.4, over: 0, sides: ['v0', 'v1'], ops: { v0: side, v1: side } });
    mass(G, f, { ...wing, a: 0, b: 4.5, c: 3.5, d: 17.7, ops: { u0: [...up(4, 13.2), { c: 7.1, door: 1, w: 1.3, h: 2.2, col: 2 }], v0: [{ c: 2.25, sill: 5.2, w: 1.4, h: 1.5, kind: 0 }], v1: [{ c: 2.25, sill: 5.2, w: 1.4, h: 1.5, kind: 0 }] } });
    mass(G, f, { ...wing, a: 27.9, b: 32.3, c: 2.6, d: 17.7, ops: { v0: [{ c: 2.2, sill: 3.4, w: 1.5, h: 2, rise: 1.1 }], v1: [{ c: 2.2, sill: 3.4, w: 1.5, h: 2, rise: 1.1 }] } });
    mass(G, f, { a: 32.3, b: 41.8, c: .8, d: 17.4, eave: 6.4, roof: 'flat', cover: 'slate', ops: { u1: [...row(4, .5, 16, 4, 1.2, 1.4), ...row(4, .5, 16, 1.4, 1.2, 1.4)], v0: row(2, .5, 9, 3, 1.2, 1.6) } });
  });

  // ---------- Lees war memorial, 1921: a soldier in bronze holding his rifle, on a tall stone pedestal
  stand(3607.6, 3090.2, 2, (b, G) => {
    const get = G0(G), [x, z] = [3607.6, 3090.2], g = land(x, z), S = get('ashlar'), B = get('west_bronze'), yw = .4, c = Math.cos(yw), s = Math.sin(yw), P = (a, y, d) => [x + a * c + d * s, g + 3.3 + y, z - a * s + d * c]; for (const [w, y0, y1, t] of [[3.4, -.5, .2, 1], [2.6, .2, .42, 1], [1.9, .42, .72, 1], [1.5, .72, 2.85, .9], [1.65, 2.85, 3.08, 1], [1.2, 3.08, 3.3, 1]]) S.box(x, g + y0, g + y1, z, w, w, yw, { taper: t });
    for (const e of [-1, 1]) { B.bar(P(e * .15, 0, .06), P(e * .12, .48, .02), .085, { sides: 6 }); B.bar(P(e * .12, .48, .02), P(e * .09, .95, 0), .1, { sides: 6 }); B.bar(P(e * .24, 1.42, 0), P(e * .27, 1.12, .1), .062, { sides: 6 }); B.bar(P(e * .27, 1.12, .1), P(e * .05, 1.05 + e * .08, .26), .052, { sides: 6 }); } { const [px, , pz] = P(0, 0, 0); B.box(px, g + 4.12, g + 4.78, pz, .44, .27, yw, { taper: 1.12 }); B.box(px, g + 4.05, g + 4.3, pz, .5, .32, yw, { taper: .85 }); B.box(px, g + 4.8, g + 5.06, pz, .19, .22, yw); B.box(px, g + 5, g + 5.1, pz, .36, .38, yw, { taper: .55 }); } B.bar(P(.04, .06, .3), P(.04, 1.36, .28), .03); solid(x, z, 1.9, 1.9, yw);
  });

  // ---------- shop and pub fronts on ordinary houses: the names are from the site's own listings and the map, the colours a guess
  for (const s of SHOPS) stand(s.o[0] + s.t_[0] * s.w / 2, s.o[1] + s.t_[1] * s.w / 2, 1, (b, G) => {
    const get = G0(G), F = plane(s.o, s.t_, s.n), g = Math.max(land(s.o[0] + s.n[0], s.o[1] + s.n[1]), land(s.o[0] + s.t_[0] * s.w + s.n[0], s.o[1] + s.t_[1] * s.w + s.n[1])), w = s.w;
    if (s.kind === 'pub') { const m = Math.min(w * .28, 2.9); sign(G, F, s.k, w / 2 - m, w / 2 + m, g + 2.75, g + 3.3, .12); return; }
    const y0 = g + .45, y1 = g + 2.45, dw = .95, right = hash(s.o[0], s.o[1]) > .5, da = right ? w - .35 - dw : .35, wa = right ? .35 : .5 + dw, wb = right ? w - .5 - dw : w - .35, lit = s.shut ? 0 : 150, K = get('black');
    rect(get('west_sign'), F, .12, w - .12, g - .15, y1, .05, signUV(s.k, 1, [0, .02])); rect(get('pane'), F, wa, wb, y0, y1 - .08, .08, [[4, 2], [5, 2], [5, 3], [4, 3]], { tag: 1, lit, ao: [.8, .8, .6, .6] }); rect(get('pane'), F, da, da + dw, land(...(({ 0: x, 2: z }) => [x, z])(F.P(da + dw / 2, 0, .3))) + .1, y1 - .1, .08, [[2, 2], [3, 2], [3, 3], [2, 3]], { tag: 1, lit, ao: [.8, .8, .6, .6] });
    block(K, F, wa - .05, wb + .05, y0 - .08, y0, .05, .14); for (const u of [.12, w - .24]) block(get('lintel'), F, u, u + .12, g - .1, y1, .04, .12); sign(G, F, s.k, .12, w - .12, y1 + .04, y1 + .56, .16); block(K, F, .06, w - .06, y1 + .58, y1 + .66, 0, .24);
  });
  // ---------- open canopies on posts, which the map has as "roof": plans from the map, heights and posts a guess. The last is over the bakery's row
  for (const [h, ...p] of [
    [4.4, [3042.9, 3168.4], [3033.7, 3167.4], [3033.2, 3172.3], [3023.3, 3171.5], [3024.4, 3157.4], [3034.6, 3158.2], [3034.3, 3161.2], [3043.5, 3161.8]],
    [2.6, [2996.9, 2800.3], [3001.2, 2798.7], [2999.1, 2794.1], [2994.8, 2795.9], [2994.8, 2796.3], [2995.4, 2800.9]],
    [2.6, [135.5, 1691.5], [139.4, 1694], [137.8, 1696.6], [133.9, 1694.1]],
    [2.6, [29.4, 1604.6], [33.4, 1606.4], [34.5, 1604.2], [30.6, 1602.3]],
    [2.6, [24.2, 1605.8], [27.9, 1607.6], [29.4, 1604.6], [25.9, 1602.8]],
    [3.35, [2107.1, 3905.3], [2110.7, 3912.5], [2114, 3919.1], [2117.3, 3925.9], [2118.9, 3925.2], [2108.8, 3904.6]]]) { const c = [0, 1].map((k) => p.reduce((s, q) => s + q[k], 0) / p.length); stand(c[0], c[1], 1, (b, G) => {
    const get = G0(G), g = Math.max(...p.map((q) => land(...q))), y = g + h, flat = (n, t) => ({ P: (u, v, d) => [u, y + d, v], n: [0, n, 0], turn: t }); poly(get('dark'), flat(1, -1), p, .22); poly(get('white'), flat(-1, 1), p, 0);
    const side = p.reduce((s, q, i) => { const r = p[(i + 1) % p.length]; return s + q[0] * r[1] - r[0] * q[1]; }, 0) > 0 ? 1 : -1;
    p.forEach((q, i) => { const r = p[(i + 1) % p.length], o = p[(i + p.length - 1) % p.length], L = Math.hypot(r[0] - q[0], r[1] - q[1]), t = [(r[0] - q[0]) / L, (r[1] - q[1]) / L], n = [t[1] * side, -t[0] * side]; get('white').quad([q[0], y, q[1]], [r[0], y, r[1]], [r[0], y + .24, r[1]], [q[0], y + .24, q[1]], [n[0], 0, n[1]], [[0, 0], [L, 0], [L, .24], [0, .24]]);
      if (L < 2 || (h === 3.35 && L < 20)) return; const m = Math.max(1, Math.round(L / 4.8)); for (let j = 0; j <= m; j++) { const u = Math.min(L - .25, Math.max(.25, L * j / m)), x = q[0] + t[0] * u - n[0] * .2, z = q[1] + t[1] * u - n[1] * .2; if (j === m && h !== 3.35) continue; get('black').bar([x, land(x, z) - .1, z], [x, y, z], .05); solid(x, z, .12, .12, 0); } }); }); }
  return list.concat(free);
}
