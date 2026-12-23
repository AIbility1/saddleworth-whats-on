/* build-walk.mjs: bakes the 3D street data for app/walk/.
   node scripts/build-walk.mjs [cacheDir]
   In:  OSM footprints and roads (data-raw/), our venues (app/data/), and the
        Environment Agency 1 m LIDAR surface and terrain models (downloaded once
        to cacheDir, Open Government Licence v3.0).
   Out: scripts/street/uppermill.json
   Heights, roof direction, ground and tree positions are measured. What the
   fronts look like is not in any of these: see LOOKS in app/walk/walk.js. */
import fs from 'node:fs'; import path from 'node:path'; import os from 'node:os'; import zlib from 'node:zlib'; import { fileURLToPath } from 'node:url';
const ROOT = 'D:/GitHub/AIbility/saddleworth-whats-on', CACHE = process.argv[2] || path.join(os.tmpdir(), 'saddleworth-lidar');
fs.mkdirSync(CACHE, { recursive: true });
const read = (f) => JSON.parse(fs.readFileSync(path.join(ROOT, f), 'utf8')), r2 = (v) => Math.round(v * 100) / 100;

// --- WGS84 to British National Grid: Helmert to Airy 1830, then transverse Mercator (OS guide)
function toGrid(lat, lon) {
  const rad = Math.PI / 180, cart = (a, b, la, lo, h) => { const e2 = 1 - b * b / (a * a), n = a / Math.sqrt(1 - e2 * Math.sin(la) ** 2); return [(n + h) * Math.cos(la) * Math.cos(lo), (n + h) * Math.cos(la) * Math.sin(lo), ((1 - e2) * n + h) * Math.sin(la)]; };
  const [x, y, z] = cart(6378137, 6356752.3142, lat * rad, lon * rad, 230), s = 1 + 20.4894e-6, sec = rad / 3600, rx = -0.1502 * sec, ry = -0.2470 * sec, rz = -0.8421 * sec;
  const X = -446.448 + s * x - rz * y + ry * z, Y = 125.157 + rz * x + s * y - rx * z, Z = -542.060 - ry * x + rx * y + s * z;
  const a = 6377563.396, b = 6356256.909, e2 = 1 - b * b / (a * a), p = Math.hypot(X, Y); let la = Math.atan2(Z, p * (1 - e2));
  for (let i = 0; i < 8; i++) { const v = a / Math.sqrt(1 - e2 * Math.sin(la) ** 2); la = Math.atan2(Z + e2 * v * Math.sin(la), p); }
  const lo = Math.atan2(Y, X), F0 = 0.9996012717, la0 = 49 * rad, lo0 = -2 * rad, n = (a - b) / (a + b), S = Math.sin(la), C = Math.cos(la), T = Math.tan(la);
  const nu = a * F0 / Math.sqrt(1 - e2 * S * S), rho = a * F0 * (1 - e2) / (1 - e2 * S * S) ** 1.5, eta = nu / rho - 1, d = la - la0, q = la + la0;
  const M = b * F0 * ((1 + n + 1.25 * n * n + 1.25 * n ** 3) * d - (3 * n + 3 * n * n + 21 / 8 * n ** 3) * Math.sin(d) * Math.cos(q) + (15 / 8 * n * n + 15 / 8 * n ** 3) * Math.sin(2 * d) * Math.cos(2 * q) - 35 / 24 * n ** 3 * Math.sin(3 * d) * Math.cos(3 * q));
  const L = lo - lo0, I = M - 100000, II = nu / 2 * S * C, III = nu / 24 * S * C ** 3 * (5 - T * T + 9 * eta), IV = nu * C, V = nu / 6 * C ** 3 * (nu / rho - T * T);
  return [400000 + IV * L + V * L ** 3, I + II * L * L + III * L ** 4];
}
const O = toGrid(53.5488, -2.0055).map(Math.round), HALF = 330, N = HALF * 2;

// --- the two height models
function tiff(b) {
  const le = b.toString('latin1', 0, 2) === 'II', u16 = (o) => le ? b.readUInt16LE(o) : b.readUInt16BE(o), u32 = (o) => le ? b.readUInt32LE(o) : b.readUInt32BE(o), T = {}, p = u32(4);
  for (let i = 0; i < u16(p); i++) { const e = p + 2 + i * 12, sz = { 3: 2, 4: 4 }[u16(e + 2)], c = u32(e + 4); if (!sz) continue; const base = sz * c <= 4 ? e + 8 : u32(e + 8); T[u16(e)] = Array.from({ length: c }, (_, j) => sz === 2 ? u16(base + j * 2) : u32(base + j * 4)); }
  const W = T[256][0], H = T[257][0], tiled = !!T[324], off = T[324] || T[273], cnt = T[325] || T[279], tw = tiled ? T[322][0] : W, th = tiled ? T[323][0] : (T[278]?.[0] || H), ac = Math.ceil(W / tw), out = new Float32Array(W * H);
  off.forEach((o, i) => { let d = b.subarray(o, o + cnt[i]); if ((T[259]?.[0] || 1) !== 1) d = zlib.inflateSync(d); const x0 = (i % ac) * tw, y0 = Math.floor(i / ac) * th;
    for (let y = 0; y < th && y0 + y < H; y++) for (let x = 0; x < tw && x0 + x < W; x++) { const k = (y * tw + x) * 4; if (k + 4 <= d.length) out[(y0 + y) * W + x0 + x] = le ? d.readFloatLE(k) : d.readFloatBE(k); } });
  return { W, H, out };
}
async function model(name, svc, id) {
  const f = path.join(CACHE, `uppermill-${name}-${HALF}-${O.join('-')}.tif`);
  if (!fs.existsSync(f)) {
    const u = `https://environment.data.gov.uk/spatialdata/${svc}/wcs?service=WCS&version=2.0.1&request=GetCoverage&CoverageId=${id}&format=image/tiff&subset=E(${O[0] - HALF},${O[0] + HALF})&subset=N(${O[1] - HALF},${O[1] + HALF})`;
    const b = Buffer.from(await (await fetch(u, { signal: AbortSignal.timeout(50000) })).arrayBuffer()); if (b[0] !== 73 && b[0] !== 77) throw Error(name + ': ' + b.toString().slice(0, 200)); fs.writeFileSync(f, b);
  }
  return tiff(fs.readFileSync(f));
}
const [dsm, dtm] = await Promise.all([model('dsm', 'lidar-composite-digital-surface-model-first-return-dsm-1m', 'df4e3ec3-315e-48aa-aaaf-b5ae74d7b2bb__Lidar_Composite_Elevation_FZ_DSM_1m'),
  model('dtm', 'lidar-composite-digital-terrain-model-dtm-1m', '13787b9a-26a4-4775-8523-806d13af58fc__Lidar_Composite_Elevation_DTM_1m')]);
if (dsm.W !== N || dsm.H !== N) console.log('grid', dsm.W, dsm.H);
// x = metres east of the origin, y = metres north
const cell = (m, x, y) => m.out[Math.min(m.H - 1, Math.max(0, Math.floor(HALF - y))) * m.W + Math.min(m.W - 1, Math.max(0, Math.floor(x + HALF)))];
const ground = (x, y) => { const fx = x - .5, fy = y - .5, ix = Math.floor(fx), iy = Math.floor(fy), u = fx - ix, v = fy - iy, g = (a, b) => cell(dtm, a + .5, b + .5); return g(ix, iy) * (1 - u) * (1 - v) + g(ix + 1, iy) * u * (1 - v) + g(ix, iy + 1) * (1 - u) * v + g(ix + 1, iy + 1) * u * v; };

// --- footprints
const inside = (P, x, y) => { let c = false; for (let i = 0, j = P.length - 1; i < P.length; j = i++) if ((P[i][1] > y) !== (P[j][1] > y) && x < (P[j][0] - P[i][0]) * (y - P[i][1]) / (P[j][1] - P[i][1]) + P[i][0]) c = !c; return c; };
const area = (P) => { let s = 0; for (let i = 0, j = P.length - 1; i < P.length; j = i++) s += P[j][0] * P[i][1] - P[i][0] * P[j][1]; return s / 2; };
const segDist = (a, b, x, y) => { const dx = b[0] - a[0], dy = b[1] - a[1], t = Math.max(0, Math.min(1, ((x - a[0]) * dx + (y - a[1]) * dy) / (dx * dx + dy * dy || 1))); return Math.hypot(x - a[0] - t * dx, y - a[1] - t * dy); };
const loc = (la, lo) => { const [e, n] = toGrid(la, lo); return [e - O[0], n - O[1]]; };
let B = read('data-raw/overpass-buildings.json').elements.filter((e) => e.tags?.building && e.geometry?.length > 3).map((e) => {
  let P = e.geometry.slice(0, -1).map((p) => loc(p.lat, p.lon)); if (area(P) < 0) P.reverse(); return { id: e.id, t: e.tags, P };
}).filter((b) => b.P.every(([x, y]) => Math.abs(x) < HALF - 12 && Math.abs(y) < HALF - 12) && area(b.P) > 9);
// the plain conversion is good to about 5 m: slide the footprints until they sit best on the survey's raised cells
let best = [-1e9, 0, 0];
for (let sx = -6; sx <= 6; sx += .5) for (let sy = -6; sy <= 6; sy += .5) { let s = 0; for (const b of B) for (const [x, y] of b.S || (b.S = samples(b.P))) s += Math.min(4, Math.max(0, cell(dsm, x + sx, y + sy) - cell(dtm, x + sx, y + sy))); if (s > best[0]) best = [s, sx, sy]; }
function samples(P) { const xs = P.map((p) => p[0]), ys = P.map((p) => p[1]), o = []; for (let x = Math.min(...xs) + .5; x < Math.max(...xs); x++) for (let y = Math.min(...ys) + .5; y < Math.max(...ys); y++) if (inside(P, x, y)) o.push([x, y]); return o; }
const old = JSON.parse(fs.readFileSync(ROOT + '/scripts/street/uppermill.json')).b.find((b) => b.id === 316893048).p, raw = B.find((b) => b.id === 316893048).P; console.log('best fit now', best.slice(1)); const SX = r2(old[0][0] - raw[0][0]), SY = r2(old[0][1] - raw[0][1]), shift = ([x, y]) => [x + SX, y + SY]; console.log('footprints', B.length, 'aligned by', SX, SY, 'm');
for (const b of B) { b.P = b.P.map(shift); b.S = b.S.map(shift); }

// --- the street
const roads = read('data-raw/overpass-basemap.json').elements.filter((e) => e.tags?.highway && e.geometry), near = (e) => e.geometry.some((p) => { const [x, y] = loc(p.lat, p.lon); return Math.abs(x) < 170 && Math.abs(y) < 300; });
const hs = roads.filter((e) => e.tags.name === 'High Street' && near(e)).map((e) => e.geometry.map((p) => shift(loc(p.lat, p.lon)))).sort((a, b) => a[0][1] - b[0][1]);
let line = []; for (const w of hs) for (const p of w) if (!line.length || Math.hypot(p[0] - line.at(-1)[0], p[1] - line.at(-1)[1]) > .8) line.push(p);
line = line.filter((p, i) => !i || p[1] > line[i - 1][1] - .5);
const resample = (L, step) => { const o = [L[0]]; let need = step; for (let i = 1; i < L.length; i++) { let [ax, ay] = L[i - 1]; const [bx, by] = L[i]; let d = Math.hypot(bx - ax, by - ay); while (d >= need) { ax += (bx - ax) / d * need; ay += (by - ay) / d * need; o.push([ax, ay]); d = Math.hypot(bx - ax, by - ay); need = step; } need -= d; } return o; };
const smooth = (A, n) => { for (let k = 0; k < n; k++) A = A.map((v, i) => i && i < A.length - 1 ? (Array.isArray(v) ? v.map((q, j) => (A[i - 1][j] + 2 * q + A[i + 1][j]) / 4) : (A[i - 1] + 2 * v + A[i + 1]) / 4) : v); return A; };
const Y0 = -318, Y1 = 300;                              // the whole drawn street; the walkable part is narrower
let C = smooth(resample(line, 2), 6).filter((p) => p[1] > Y0 && p[1] < Y1);
const nrm = C.map((p, i) => { const a = C[Math.max(0, i - 1)], b = C[Math.min(C.length - 1, i + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]); return [(b[1] - a[1]) / l, -(b[0] - a[0]) / l]; }); // points east (right when heading north)
const RW = 3.3;
const reach = (i, s) => { for (let d = RW; d < 14; d += .2) { const x = C[i][0] + nrm[i][0] * s * d, y = C[i][1] + nrm[i][1] * s * d; if (B.some((b) => Math.abs(b.P[0][0] - x) < 60 && inside(b.P, x, y))) return d; } return 14; };
const free = [-1, 1].map((s) => C.map((_, i) => reach(i, s))), gz = smooth(C.map(([x, y]) => ground(x, y)), 5);
const street = C.map((p, i) => [r2(p[0]), r2(p[1]), r2(gz[i]), r2(free[0][i]), r2(free[1][i])]);

// --- roofs: fit a ridge each way, and flat, to the survey; keep the best
const sdAll = (x, y) => { let d = 1e9; for (let i = 1; i < C.length; i++) d = Math.min(d, segDist(C[i - 1], C[i], x, y)); return d; };
function roof(b) {
  const pts = b.S.filter(([x, y]) => b.P.every((p, i) => segDist(p, b.P[(i + 1) % b.P.length], x, y) > .6)), use = pts.length > 5 ? pts : b.S, z = use.map(([x, y]) => cell(dsm, x, y)), zs = [...z].sort((a, c) => a - c), med = zs[zs.length >> 1];
  const good = use.map((p, i) => [p, z[i]]).filter(([, h]) => h < med + 4.5 && h > med - 4.5);   // chimneys, trees and gaps
  let bestR = null; const dirs = new Set(b.P.map((p, i) => { const q = b.P[(i + 1) % b.P.length], l = Math.hypot(q[0] - p[0], q[1] - p[1]); return l > 2.5 ? ((Math.atan2(q[1] - p[1], q[0] - p[0]) + Math.PI * 2) % (Math.PI / 2)).toFixed(2) : null; }).filter(Boolean));
  for (const d0 of dirs) for (const add of [0, Math.PI / 2]) {
    const a = +d0 + add, vx = -Math.sin(a), vy = Math.cos(a), vs = b.P.map((p) => p[0] * vx + p[1] * vy), lo = Math.min(...vs), hi = Math.max(...vs), w = (hi - lo) / 2, mid = (hi + lo) / 2; if (w < 1.2) continue;
    for (const off of [0, -.15, .15]) { const m = mid + off * w, half = w * (1 + Math.abs(off)); let n = 0, st = 0, sz = 0, stt = 0, stz = 0; for (const [p, h] of good) { const t = Math.abs(p[0] * vx + p[1] * vy - m) / half; n++; st += t; sz += h; stt += t * t; stz += t * h; }
      const k = (n * stz - st * sz) / (n * stt - st * st || 1), c = (sz - k * st) / n; let e = 0; for (const [p, h] of good) e += (h - c - k * Math.abs(p[0] * vx + p[1] * vy - m) / half) ** 2; e = Math.sqrt(e / n) + Math.abs(off) * .3;
      if (!bestR || e < bestR.e) bestR = { e, a, m, half, ridge: c, eave: c + k }; }
  }
  const mean = good.reduce((s, g) => s + g[1], 0) / good.length, flatE = Math.sqrt(good.reduce((s, g) => s + (g[1] - mean) ** 2, 0) / good.length);
  if (!bestR || bestR.ridge - bestR.eave < .9 || flatE < .35) return { flat: 1, eave: mean, ridge: mean, e: flatE };
  return bestR;
}
// a building of several ranges gets a roof for each: cut it where that explains the survey much better
const clip = (P, nx, ny, c) => { const o = []; for (let i = 0; i < P.length; i++) { const a = P[i], b = P[(i + 1) % P.length], da = a[0] * nx + a[1] * ny - c, db = b[0] * nx + b[1] * ny - c; if (da >= 0) o.push(a); if ((da > 0 && db < 0) || (da < 0 && db > 0)) { const t = da / (da - db); o.push([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]); } } return o; };
function ranges(P, depth) {
  const b = { P, S: samples(P) }, R = roof(b), sse = (R.e ** 2) * b.S.length, ar = area(P); let bestC = null;
  if (depth && ar > 45) {
    const axes = new Set(P.map((p, i) => { const q = P[(i + 1) % P.length]; return Math.hypot(q[0] - p[0], q[1] - p[1]) > 5 ? (((Math.atan2(q[1] - p[1], q[0] - p[0]) % (Math.PI / 2)) + Math.PI / 2) % (Math.PI / 2)).toFixed(1) : null; }).filter(Boolean));
    for (const t of [...axes].flatMap((a) => [+a, +a + Math.PI / 2])) { const nx = Math.cos(t), ny = Math.sin(t), vs = P.map((p) => p[0] * nx + p[1] * ny), lo = Math.min(...vs), hi = Math.max(...vs), cuts = new Set(vs.map((v) => +v.toFixed(1))); for (let c = lo + 4; c < hi - 4; c += 1) cuts.add(+c.toFixed(1));
      for (const c of cuts) { if (c < lo + 3.4 || c > hi - 3.4) continue; const A = clip(P, nx, ny, c), Z = clip(P, -nx, -ny, -c); if (A.length < 3 || Z.length < 3 || area(A) < 16 || area(Z) < 16) continue; const sa = samples(A), sz = samples(Z); if (sa.length < 12 || sz.length < 12) continue;
        const e = roof({ P: A, S: sa }).e ** 2 * sa.length + roof({ P: Z, S: sz }).e ** 2 * sz.length; if (!bestC || e < bestC.e) bestC = { e, A, Z }; } }
  }
  return bestC && R.e > .7 && bestC.e < sse * .62 ? [...ranges(bestC.A, depth - 1), ...ranges(bestC.Z, depth - 1)] : [{ P, R }];
}
const V = [...read('app/data/venues.json').venues, ...read('app/data/events.json').customVenues], out = []; let errs = [];
for (const b of B) {
  const d = Math.min(...b.P.map((p) => sdAll(...p))); if (d > 175) continue;
  const base = b.P.map((p) => ground(...p)), lo = Math.min(...base), parts = ranges(b.P, d < 45 ? 3 : 1).filter((q) => q.R.ridge - lo > 1.6); if (!parts.length) continue; if (d < 14) for (const q of parts) errs.push(q.R.e);
  let top = [-1]; for (const [x, y] of b.S) { const h = cell(dsm, x, y); if (h > top[0]) top = [h, x, y]; }
  out.push({ id: b.id, d: r2(d), p: b.P.map((p) => p.map(r2)), lo: r2(lo), top: top.map(r2), r: parts.map(({ P, R }) => ({ p: P.map((p) => p.map(r2)), eave: r2(Math.max(R.eave, lo + 1.9)), ridge: r2(R.ridge), ...(R.flat ? { flat: 1 } : { a: +R.a.toFixed(3), m: r2(R.m), half: r2(R.half) }) })), n: b.t.name, no: b.t['addr:housenumber'], st: b.t['addr:street'], lv: +b.t['building:levels'] || undefined, k: b.t.building });
}
errs.sort((a, b) => a - b); console.log('drawn', out.length, '| street front roofs fit to', errs[errs.length >> 1].toFixed(2), 'm (middle),', errs[Math.floor(errs.length * .9)].toFixed(2), 'm (worst tenth)');

// --- trees: raised cells that are not buildings, one per local peak
const trees = [], inB = (x, y) => B.some((b) => Math.abs(b.P[0][0] - x) < 60 && Math.abs(b.P[0][1] - y) < 60 && (inside(b.P, x, y) || b.P.some((p, i) => segDist(p, b.P[(i + 1) % b.P.length], x, y) < 1.6)));
const peak = []; for (let x = -HALF + 6; x < HALF - 6; x++) for (let y = -HALF + 6; y < HALF - 6; y++) { const h = cell(dsm, x + .5, y + .5) - cell(dtm, x + .5, y + .5); if (h > 3.2 && h < 32 && [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [-1, -1], [1, -1], [-1, 1]].filter(([a, c]) => cell(dsm, x + a + .5, y + c + .5) - cell(dtm, x + a + .5, y + c + .5) > h * .5).length > 4) peak.push([h, x + .5, y + .5]); }
peak.sort((a, b) => b[0] - a[0]); for (const [h, x, y] of peak) { const d = sdAll(x, y); if (d > 210 || d < 4.4) continue; const gap = d < 45 ? 4 : d < 100 ? 6.5 : 10; if (trees.some((t) => Math.hypot(t[0] - x, t[1] - y) < Math.max(gap, h * .3)) || inB(x, y)) continue; trees.push([r2(x), r2(y), r2(ground(x, y)), Math.round(h * 10) / 10]); }
console.log('trees', trees.length);

// --- ground: 5 m squares over the survey area, then the wide map grid for the hills
const wide = JSON.parse(fs.readFileSync((process.env.STREET_WORK || '.') + '/osm/a.json')).elements, wb = read('data-raw/overpass-basemap.json').elements; fs.writeFileSync('C:/Users/ryanc/AppData/Local/Temp/claude/s/597028880917/scratchpad/mly/dtm.bin', Buffer.from(dtm.out.buffer)); fs.writeFileSync('C:/Users/ryanc/AppData/Local/Temp/claude/s/597028880917/scratchpad/mly/dsm.bin', Buffer.from(dsm.out.buffer));
const L_ = (e) => e.geometry.map((p) => shift(loc(p.lat, p.lon)).map(r2)), hit = (P) => P.some((p) => Math.abs(p[0]) < HALF && Math.abs(p[1]) < HALF);
const ways = wide.filter((e) => e.tags?.highway && e.geometry && e.tags.name !== 'High Street').map((e) => ({ id: e.id, k: e.tags.highway, n: e.tags.name, s: e.tags.surface, v: e.tags.service, br: e.tags.bridge ? 1 : undefined, p: L_(e) })).filter((e) => hit(e.p));
const areas = wb.filter((e) => e.geometry && (e.tags?.leisure || e.tags?.natural || e.tags?.waterway)).map((e) => ({ id: e.id, k: e.tags.leisure || e.tags.natural || e.tags.waterway, n: e.tags.name, p: L_(e) })).filter((e) => hit(e.p));
const G = 5, gn = N / G + 1, gridZ = []; for (let j = 0; j < gn; j++) for (let i = 0; i < gn; i++) gridZ.push(Math.round(ground(Math.max(-HALF + 1, Math.min(HALF - 1, -HALF + i * G)), Math.max(-HALF + 1, Math.min(HALF - 1, -HALF + j * G))) * 10));
const E9 = read('data-raw/elevation-grid.json'), LA = [53.503,53.615], LO = [-2.14,-1.905], hills = { p: [], z: [], w: 0 };   // same corners as build-contours.js
{ const cs = [], rs = []; for (let c = 0; c < E9.cols; c += 2) cs.push(c); for (let r = 0; r < E9.rows; r += 2) rs.push(r); hills.w = cs.length; const zz = E9.z.flat();
  for (const r of rs) for (const c of cs) { const q = loc(LA[0] + (LA[1] - LA[0]) * r / (E9.rows - 1), LO[0] + (LO[1] - LO[0]) * c / (E9.cols - 1)); hills.p.push(Math.round(q[0]), Math.round(q[1])); hills.z.push(Math.round(zz[r * E9.cols + c])); } }
const side = roads.filter((e) => e.tags.name !== 'High Street' && /unclassified|residential|service|tertiary|living|footway|pedestrian|path/.test(e.tags.highway) && near(e)).map((e) => ({ k: e.tags.highway, n: e.tags.name, p: smooth(resample(e.geometry.map((p) => shift(loc(p.lat, p.lon))), 4), 1).filter((p) => Math.abs(p[0]) < 160 && Math.abs(p[1]) < 200).map((p) => [r2(p[0]), r2(p[1]), r2(ground(...p))]) })).filter((e) => e.p.length > 1);
const venues = V.map((v) => ({ v, q: shift(loc(v.lat, v.lng)) })).filter(({ v, q }) => Math.abs(q[1]) < 175 && sdAll(...q) < 60 && !['walk', 'sight', 'spot'].includes(v.kind)).map(({ v, q }) => ({ id: v.id, name: v.name, x: r2(q[0]), y: r2(q[1]), no: (v.address || '').match(/^(?:Basement, )?(\d+)/)?.[1] }));
const obelisk = V.find((v) => /pots.*pans|obelisk/i.test(v.name) && v.kind === 'sight');
fs.writeFileSync((process.env.STREET_WORK || '.') + '/mly/wide.json', JSON.stringify({ ways, areas, N,  note: 'Baked by scripts/build-walk.mjs. Metres east and north of the origin, heights above sea level.', origin: O, latlng: [53.5488, -2.0055], road: RW, street, b: out, trees, g: { step: G, n: gn, half: HALF, z: gridZ }, side, hills, venues, obelisk: obelisk && shift(loc(obelisk.lat, obelisk.lng)).map(Math.round) }));
console.log('street points', street.length, 'venues', venues.map((v) => v.id).join(' '), 'bytes', 0);
