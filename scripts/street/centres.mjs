// Where the hand-built village centres stand in the big map: node scripts/street/centres.mjs [folder that holds the pieces of country]
// Both were drawn from the same roads of the same map, each in its own measure, so the turn and the shift between them come from
// laying one set of roads on the other. The height is what puts the centre's ground on the country's. Out: app/street/data/r/centres.json
import fs from 'node:fs'; import zlib from 'node:zlib'; import path from 'node:path'; import { fileURLToPath } from 'node:url';
const HERE = path.dirname(fileURLToPath(import.meta.url)), DATA = path.join(HERE, '../../app/street/data'), R = process.argv[2] ? path.resolve(process.argv[2]) : path.join(DATA, 'r'), read = (f) => JSON.parse(fs.readFileSync(f, 'utf8')), OUT = path.join(DATA, 'r/centres.json');
const gz = (f) => { const b = fs.readFileSync(f); return b[0] === 31 ? zlib.gunzipSync(b) : b; }, med = (L) => L.sort((a, b) => a - b)[L.length >> 1], twos = (p) => { const o = []; for (let i = 0; i < p.length; i += 2) o.push([p[i], p[i + 1]]); return o; };
// what a centre has only as a plain block and an area's own module (app/street/r) draws properly: middle, which way it lies, half its length and breadth, in metres in the scene
const CUT = { lees: [[3361.9, 3134.1, .4374, .8993, 21.4, 11.4]] }; // St Thomas, Leesfield
const out = {};
for (const [id, tile] of [['lees', 'west-4'], ['delph', 'delph-1']]) {
  const dir = path.join(R.replace(/\{\}/, tile), R.includes('{}') ? '' : tile); if (!fs.existsSync(path.join(dir, 'around.json'))) { console.log(id, 'waits for', dir); continue; }
  const A = read(path.join(dir, 'around.json')), V = read(path.join(DATA, id, 'roads.json')), D = read(path.join(DATA, id, 'street.json')), segs = [];
  for (const r of A.roads) { const p = twos(r.p); for (let i = 1; i < p.length; i++) segs.push([...p[i - 1], ...p[i], r.n || '']); }
  // the turn is the street's bearing here less its bearing there; try it both ways, then settle by laying each point on the nearest road of the same name
  const pts = V.roads.filter((r) => r.n).flatMap((r) => { const p = twos(r.p), o = []; for (let i = 1; i < p.length; i++) { const L = Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1]), n = Math.ceil(L / 3); for (let k = 0; k < n; k++) o.push([p[i - 1][0] + (p[i][0] - p[i - 1][0]) * k / n, p[i - 1][1] + (p[i][1] - p[i - 1][1]) * k / n, r.n]); } return o; });
  const names = new Set(pts.map((p) => p[2])), use = segs.filter((s) => names.has(s[4])); let best = null;
  const cx = med(use.map((s) => s[0])), cz = med(use.map((s) => s[1]));
  for (let a0 = 0; a0 < 24; a0++) { let a = a0 * Math.PI / 12, tx = cx, tz = cz, e = 0, n = 0, worst = 0; for (let it = 0; it < 48; it++) { const c = Math.cos(a), s = Math.sin(a), P = [], cut = it < 15 ? 400 : it < 35 ? 30 : 4; for (let w = 0; w < pts.length; w += it < 35 ? 9 : 1) { const [x, z, nm] = pts[w]; const u = c * x + s * z + tx, v = -s * x + c * z + tz; let b = cut, q = null; for (const [ax, az, bx, bz, m] of use) { if (m !== nm) continue; const ex = bx - ax, ez = bz - az, t = Math.max(0, Math.min(1, ((u - ax) * ex + (v - az) * ez) / (ex * ex + ez * ez || 1))), d = Math.hypot(u - ax - ex * t, v - az - ez * t); if (d < b) { b = d; q = [ax + ex * t, az + ez * t]; } } if (q) P.push([x, z, ...q, b]); }
      n = P.length; if (n < 12 || (it === 35 && best && P.reduce((t, p) => t + p[4], 0) / n > 3)) { n = 0; break; } const m = [0, 1, 2, 3].map((k) => P.reduce((t, p) => t + p[k], 0) / n); let sc = 0, ss = 0; for (const p of P) { const x = p[0] - m[0], z = p[1] - m[1], u = p[2] - m[2], v = p[3] - m[3]; sc += x * u + z * v; ss += z * u - x * v; } a = Math.atan2(ss, sc); tx = m[2] - Math.cos(a) * m[0] - Math.sin(a) * m[1]; tz = m[3] + Math.sin(a) * m[0] - Math.cos(a) * m[1]; e = P.reduce((t, p) => t + p[4], 0) / n; worst = P.map((p) => p[4]).sort((x, y) => x - y)[Math.floor(n * .95)]; }
    const score = n / pts.length - e / 4; if (!best || score > best.score) best = { a, tx, tz, e, n, worst, score }; }
  const { a, tx, tz } = best, c = Math.cos(a), s = Math.sin(a), to = (x, z) => [c * x + s * z + tx, -s * x + c * z + tz];
  // heights: the centre's own ground against the country's, along its roads
  const K = D.walk, raw = gz(path.join(DATA, id, 'street.gz')), H = new Int16Array(raw.buffer.slice(raw.byteOffset + K.o, raw.byteOffset + K.o + K.nx * K.ny * 2)), G = gz(path.join(dir, 'around.gz'));
  const M = A.nx * A.nz, h = new Int32Array(M); for (let j = 0, k = 0; j < A.nz; j++) for (let i = 0; i < A.nx; i++, k++) { const d = (G[k] | G[k + M] << 8) << 16 >> 16; h[k] = d + (i ? h[k - 1] : 0) + (j ? h[k - A.nx] : 0) - (i && j ? h[k - A.nx - 1] : 0); } // as app/street/sheets.js reads them
  const near = pts.filter(([x, z]) => x > K.x0 + 4 && x < K.x0 + (K.nx - 1) * K.s - 4 && z > K.z0 + 4 && z < K.z0 + (K.ny - 1) * K.s - 4), dy = near.map(([x, z]) => { const [u, v] = to(x, z), i = Math.round((u - A.x0) / A.s), j = Math.round((v - A.z0) / A.s); if (i < 0 || j < 0 || i >= A.nx || j >= A.nz) return NaN; return h[j * A.nx + i] / A.hs - H[Math.round((z - K.z0) / K.s) * K.nx + Math.round((x - K.x0) / K.s)] / 100; }).filter(Number.isFinite), y = med([...dy]), off = dy.map((v) => Math.abs(v - y)).sort((p, q) => p - q);
  console.log(id, 'turn', (a * 180 / Math.PI).toFixed(3), 'to', tx.toFixed(2), tz.toFixed(2), 'roads', best.n + '/' + pts.length, 'mean', best.e.toFixed(3), '95%', best.worst.toFixed(3), 'height', y.toFixed(2), 'half within', off[off.length >> 1]?.toFixed(2), '95%', off[Math.floor(off.length * .95)]?.toFixed(2));
  const path_ = D.path.filter((p, i) => i % 12 === 0 && Math.abs(p[0]) < 235).map((p) => to(p[0], p[1] + 8.2).map((v) => +v.toFixed(1))); // the main street, along the middle of the road
  out[id] = { tile, turn: +a.toFixed(6), x: +tx.toFixed(3), z: +tz.toFixed(3), y: +y.toFixed(3), street: path_, ...(CUT[id] ? { cut: CUT[id] } : {}) };
}
if (Object.keys(out).length) fs.writeFileSync(OUT, JSON.stringify(out) + '\n');
