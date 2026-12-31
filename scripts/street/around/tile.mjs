// Which tile is being built, and from where. Every script here is run as
//   node <script>.mjs TILE [DOWNLOADS] [OUT]
// TILE is a name in tiles.json, or a test box "x0,x1,z0,z1". DOWNLOADS is the folder get.mjs fills (more than one, with commas, to share);
// OUT is where the finished files go. Left out, they are ./dl and ./out/TILE.
import fs from 'node:fs'; import path from 'node:path';
export const TILES = JSON.parse(fs.readFileSync(new URL('./tiles.json', import.meta.url)));
// ALL in place of a tile is the box round every tile: for the scripts that look at the whole map at once (routes.mjs).
const A = process.argv.slice(2).filter((a) => !a.startsWith('--')), ALL = Object.values(TILES.tiles).map((t) => t.box), name = A[0] === 'all' ? [Math.min(...ALL.map((b) => b[0])), Math.max(...ALL.map((b) => b[1])), Math.min(...ALL.map((b) => b[2])), Math.max(...ALL.map((b) => b[3]))].join() : A[0];
if (!name || (!TILES.tiles[name] && !/^-?\d+(,-?\d+){3}$/.test(name))) { console.log('which tile? ' + Object.keys(TILES.tiles).join(', ') + ', or a box x0,x1,z0,z1'); process.exit(2); }
export const TILE = name, DEF = TILES.tiles[name] || { area: 'test', dir: '', box: name.split(',').map(Number) }, AREA = DEF.area, HOME = name === 'home';
export const DL = (A[1] || 'dl').split(',').map((d) => path.resolve(d)), OUT = path.resolve(A[2] || path.join('out', name.replace(/,/g, '_')));
export const M = TILES.margin, [OX0, OX1, OZ0, OZ1] = DEF.box; // the tile itself: everything is worked out M metres past it, then cut
if (DEF.box.some((v) => v % 2)) throw new Error('a box is on even metres');
export const BOX = { x0: OX0 - M, x1: OX1 + M, z0: OZ0 - M, z1: OZ1 + M };
const others = (TILES.tiles[name] ? Object.entries(TILES.tiles) : []).filter(([k]) => k !== name).map(([, t]) => t.box), all = [...others, DEF.box];
// a thing belongs to one tile: the one its middle is in
export const own = (x, z) => x >= OX0 && x < OX1 && z >= OZ0 && z < OZ1, inside = (b, x, z, m = 0) => x >= b[0] - m && x <= b[1] + m && z >= b[2] - m && z <= b[3] + m;
// the outline of all the tiles together, and the lines where this one meets another: [x0, z0, x1, z1]
const sides = (b) => [[b[0], b[2], b[0], b[3]], [b[1], b[2], b[1], b[3]], [b[0], b[2], b[1], b[2]], [b[0], b[3], b[1], b[3]]];
const split = (box) => { const out = [], seam = []; sides(box).forEach((s, k) => { const v = k < 2, at = v ? s[0] : s[1], lo = v ? s[1] : s[0], hi = v ? s[3] : s[2], cut = []; for (const o of all) { if (o === box) continue; if (at < o[v ? 0 : 2] || at > o[v ? 1 : 3]) continue; const a = Math.max(lo, o[v ? 2 : 0]), b = Math.min(hi, o[v ? 3 : 1]); if (b > a) cut.push([a, b]); } cut.sort((p, q) => p[0] - q[0]); let t = lo; const seg = (a, b) => (v ? [at, a, at, b] : [a, at, b, at]); for (const [a, b] of cut) { if (a > t) out.push(seg(t, a)); seam.push(seg(a, b)); t = Math.max(t, b); } if (t < hi) out.push(seg(t, hi)); }); return [out, seam]; };
export const RIM = all.flatMap((b) => split(b)[0]), SEAMS = split(DEF.box)[1], NEXT = others.filter((o) => o[0] <= OX1 && o[1] >= OX0 && o[2] <= OZ1 && o[3] >= OZ0);
export const world = (x, z) => all.some((b) => inside(b, x, z));
export const toSeg = ([a, b, c, d], x, z) => Math.hypot(x - Math.min(c, Math.max(a, x)), z - Math.min(d, Math.max(b, z)));
// a line of points [x, z, ...more], cut exactly on the edge of this tile: the pieces that lie in it
export function cut(p, box = DEF.box) {
  const [x0, x1, z0, z1] = box, out = []; let run = [];
  const push = (q) => { const l = run[run.length - 1]; if (!l || Math.hypot(l[0] - q[0], l[1] - q[1]) > 1e-6) run.push(q); }, flush = () => { if (run.length > 1) out.push(run); run = []; };
  for (let i = 1; i < p.length; i++) { const a = p[i - 1], b = p[i], dx = b[0] - a[0], dz = b[1] - a[1]; let t0 = 0, t1 = 1, ok = true;
    for (const [d, n] of [[-dx, a[0] - x0], [dx, x1 - a[0]], [-dz, a[1] - z0], [dz, z1 - a[1]]]) { if (d === 0) { if (n < 0) ok = false; continue; } const t = n / d; if (d < 0) t0 = Math.max(t0, t); else t1 = Math.min(t1, t); }
    if (!ok || t0 > t1 || (t0 === t1 && t0 !== 0)) { flush(); continue; }
    const at = (t) => { if (t <= 0) return a; if (t >= 1) return b; const q = a.map((v, k) => (typeof v === 'number' ? v + (b[k] - v) * t : v)); for (const [k, e] of [[0, x0], [0, x1], [1, z0], [1, z1]]) if (Math.abs(q[k] - e) < 1e-6) q[k] = e; return q; };
    if (t0 > 0) flush(); push(at(t0)); push(at(t1)); if (t1 < 1) flush(); }
  flush(); return out; }
// a shape cut to this tile
export function trim(P, box = DEF.box) { let o = P; for (const [k, s, e] of [[0, 1, box[0]], [0, -1, box[1]], [1, 1, box[2]], [1, -1, box[3]]]) { const q = []; for (let i = 0; i < o.length; i++) { const a = o[i], b = o[(i + 1) % o.length], da = (a[k] - e) * s, db = (b[k] - e) * s; if (da >= 0) q.push(a); if ((da > 0 && db < 0) || (da < 0 && db > 0)) { const t = da / (da - db), c = [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]; c[k] = e; q.push(c); } } o = q; if (!o.length) break; } return o; }
