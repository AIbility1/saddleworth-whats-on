// Is every village on the "Go to" list where it really is, and are you put down on a real road there?  node villages.mjs [folder of the data]
// The middles in app/street/data/r/villages.json are typed in, and the arrival name, the road signs and every mile on a finger post hang on them.
// Run it after changing that file or building a tile again. From the files alone, a second or two. Exit code 1 if anything is wrong.
//  1. the middle is within 150 m of OpenStreetMap's own point (osm: latitude, longitude), or `why` gives the reason it is not
//  2. the tile named holds the middle and the place you are put down, which is within r of the middle, so that the name you see is the right one
//  3. you are put down on a road, a lane or a pavement that the map has, with 1 m free all round and no wall or tree within 3 m in front of you
//  4. signs.json was worked out from these middles: each name board stands where its village begins, and off the pavement, and a village with sign: false has none
import fs from 'node:fs'; import path from 'node:path'; import zlib from 'node:zlib';
// the same sum as in around/lib.mjs, which cannot be used here because it opens a whole tile
const c = Math.cos(53.5488 * Math.PI / 180); const scene = (lat, lon) => { const X = (lon + 2.0055) * 111320 * c * .99985 + .5, Y = (lat - 53.5488) * 111290 - .8; return [-(X + 17.71) * .5167 - (Y + 88.08) * .8562, -((X + 17.71) * .8562 - (Y + 88.08) * .5167)]; };
const NEAR = 150, D = path.resolve(process.argv[2] || path.join(import.meta.dirname, '../../../app/street/data')), read = (f) => JSON.parse(fs.readFileSync(path.join(D, f)));
const V = read('r/villages.json').villages, S = read('r/signs.json'), HOME = read('around.json'), bad = [], say = (v, t) => bad.push(v.n + ': ' + t);
const T = new Map([['home', { dir: '.', box: [HOME.x0, HOME.x0 + HOME.fx - 1, HOME.z0, HOME.z0 + HOME.fz - 1] }], ...read('r/tiles.json').tiles.map((t) => [t.id, { dir: 'r/' + t.id, box: t.box }])]);
const load = (t) => { if (t.A) return t; t.A = read(t.dir + '/around.json'); const b = zlib.gunzipSync(fs.readFileSync(path.join(D, t.dir, 'around.gz'))), n = t.A.nx * t.A.nz * 2, f = t.A.fx * t.A.fz; t.CL = b.subarray(n, n + f); t.CR = b.subarray(n + f, n + 2 * f); t.PV = b.subarray(n + 2 * f, n + 3 * f); return t; };
const inside = (b, x, z) => x >= b[0] && x <= b[1] && z >= b[2] && z <= b[3], seg = (x, z, a, b, c, d) => { const u = c - a, v = d - b, t = Math.max(0, Math.min(1, ((x - a) * u + (z - b) * v) / (u * u + v * v || 1))); return Math.hypot(x - a - u * t, z - b - v * t); };
for (const v of V) {
  const t = T.get(v.tile); if (!t) { say(v, 'no tile called ' + v.tile); continue; }
  if (v.osm) { const [x, z] = scene(...v.osm), d = Math.hypot(x - v.x, z - v.z); if (d > NEAR && !v.why) say(v, `its middle is ${d.toFixed(0)} m from OpenStreetMap's point (${x.toFixed(0)}, ${z.toFixed(0)}) and no reason is given`); } else if (!v.why) say(v, 'no OpenStreetMap point, and no reason is given');
  if (!inside(t.box, v.x, v.z)) say(v, `${v.tile} does not hold its middle`);
  if (!v.at) { say(v, 'nowhere to be put down'); continue; }
  const [x, z, yaw] = v.at; if (!inside(t.box, x, z)) { say(v, `${v.tile} does not hold the place you are put down`); continue; } if (Math.hypot(x - v.x, z - v.z) > v.r) say(v, `you are put down ${Math.hypot(x - v.x, z - v.z).toFixed(0)} m from the middle, beyond r`);
  // the hand-built middle of Uppermill is not in the tile's own grids
  if (v.id === 'uppermill' && Math.abs(x) < 240 && Math.abs(z) < 40) continue;
  const { A, CL, CR, PV } = load(t), cell = (G, a, b) => G[Math.min(A.fz - 1, Math.max(0, Math.round(b - A.z0))) * A.fx + Math.min(A.fx - 1, Math.max(0, Math.round(a - A.x0)))];
  let r = 99, name = ''; for (const q of A.roads) { if (/footway|path|steps|track|cycleway|bridleway/.test(q.k)) continue; for (let i = 2; i < q.p.length; i += 2) { const d = seg(x, z, q.p[i - 2], q.p[i - 1], q.p[i], q.p[i + 1]) - q.w; if (d < r) { r = d; name = q.n || q.k; } } }
  // a square is wider than the line of the road through it, but a car park or a yard is not where a visitor starts
  if (r > 12 || (r > .4 && cell(PV, x, z) < 100 && cell(CR, x, z) < 16)) say(v, `you are put down off the road (${r.toFixed(1)} m from the edge of ${name || 'any'})`);
  if ([[0, 0], [1, 0], [-1, 0], [0, 1], [0, -1]].some(([a, b]) => cell(CL, x + a, z + b) < 60)) say(v, 'something stands where you are put down');
  const fx = x - Math.sin(yaw) * 3, fz = z - Math.cos(yaw) * 3; for (let i = 0; i < A.trees.length; i += 3) if (seg(A.trees[i], A.trees[i + 1], x, z, fx, fz) < .6) say(v, 'a tree stands in front of you');
}
const by = new Map(V.map((v) => [v.n, v])), seen = new Set([...S.gates.map((g) => g[3]), ...S.posts.flatMap((p) => p.slice(2).map((a) => a[0]))]);
for (const n of seen) if (!by.has(n) || by.get(n).sign === false) bad.push(n + ': on a road sign but not one of the villages with signs. Run signs.mjs');
for (const [x, z, , n] of S.gates) { const v = by.get(n); if (v && Math.abs(Math.hypot(x - v.x, z - v.z) - v.r) > 75) say(v, `a name board at ${x}, ${z} is ${Math.hypot(x - v.x, z - v.z).toFixed(0)} m from the middle, not about ${v.r}. Run signs.mjs`); }
for (const [x, z, yaw, n] of S.gates) for (const t of T.values()) if (inside(t.box, x, z)) { const { A, PV } = load(t), w = .32 + n.length * .055; if ([-w, 0, w].some((o) => PV[Math.min(A.fz - 1, Math.max(0, Math.round(z - Math.sin(yaw) * o - A.z0))) * A.fx + Math.min(A.fx - 1, Math.max(0, Math.round(x + Math.cos(yaw) * o - A.x0)))] > 100)) bad.push(`${n}: a name board stands on the pavement at ${x}, ${z}`); break; }
for (const v of V) if (v.sign !== false && !seen.has(v.n)) say(v, 'on no road sign at all. Run signs.mjs');
for (const b of bad) console.log(b); console.log(V.length + ' villages, ' + (bad.length ? bad.length + ' to put right' : 'all right')); process.exit(bad.length ? 1 : 0);
