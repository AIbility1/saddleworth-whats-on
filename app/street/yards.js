// Car parks a car may drive about in, and the small road in. The map's own drawing has the tarmac but lets a car on to nothing except a ribbon a metre wide along the middle of the mapped way.
// p: the tarmac · way: the road in, [x, z, half its width] from point to point · rows: where the bays are, [from x, z, which way the row runs, which way a car comes out, how many].
// Used by the page (around.js), by the checks that drive without a browser (check/wholemap.mjs), and by alive.mjs, which puts the parked cars in the bays.
export const WIDE = 2.5, DEEP = 4.9;
export const YARDS = [{
  // Behind the Civic Hall, Uppermill. The outline and the way in from Lee Street, between the hall and a wooden fence, are the map's (ways 941137385 and 941138006: open to all, no charge, two-way, no pavement);
  // the slope is the survey's. How the bays lie is a guess, but for the three against the wall behind the hall: the survey caught cars standing there.
  id: 'civic-hall', osm: 941137385, name: 'Civic Hall car park',
  p: [24.9, -119.6, 40.9, -125.4, 5.9, -165, 3.8, -164.4, -4.2, -161.7, -6.1, -161.1, 4.7, -130.9, 6.3, -130.3, 20.2, -134.8, 21.5, -131.8, 20.6, -126.6, 21.6, -119.7],
  way: [31.6, -84.9, 2.6, 31.6, -88.5, 2.2, 31.8, -91.4, 1.6, 31.45, -93.1, 1.6, 30.8, -95.6, 1.75, 27.9, -104.2, 1.7, 23.9, -116.7, 1.8, 22.9, -119.6, 1.9, 23.2, -124, 2.2, 23.9, -130, 2.4, 18, -140, 3],
  rows: [[6.6, -163.6, .662, .749, -.749, .662, 19], [-2.4, -150.7, .335, .942, .942, -.335, 5], [9.55, -132.3, .951, -.308, -.308, -.951, 3]],
  // along these sides a bank or a wall rises at the edge, and the survey's two-metre squares carry its foot into the bays: there the slope of the middle runs on to the edge. [from, to, how far past the edge]
  flat: [[40.9, -125.4, 5.9, -165, 1], [5.5, -130.6, 20.2, -134.8, .2]],
  // the fence is mapped to the nearest half metre or so: its first post stands back far enough for the gateway to be as wide as the road
  fence: [[32.8, -89.6, 33.7, -89.6], [32.5, -95.6, 32.7, -95.6]],
}];
const inside = (p, x, z) => { let o = false; for (let i = 0, j = p.length - 2; i < p.length; j = i, i += 2) if ((p[i + 1] > z) !== (p[j + 1] > z) && x < (p[j] - p[i]) * (z - p[i + 1]) / (p[j + 1] - p[i + 1]) + p[i]) o = !o; return o; };
const near = (x, z, a, b, c, d) => { const u = c - a, v = d - b, t = Math.max(0, Math.min(1, ((x - a) * u + (z - b) * v) / (u * u + v * v || 1))); return [Math.hypot(x - a - u * t, z - b - v * t), t]; };
for (const y of YARDS) { const X = [], Z = []; for (let i = 0; i < y.p.length; i += 2) { X.push(y.p[i]); Z.push(y.p[i + 1]); } for (let i = 0; i < y.way.length; i += 3) for (const s of [-1, 1]) { X.push(y.way[i] + s * y.way[i + 2]); Z.push(y.way[i + 1] + s * y.way[i + 2]); } y.box = [Math.min(...X), Math.max(...X), Math.min(...Z), Math.max(...Z)]; }
// how far inside the road in a place is, in metres, and inside the car park; 0 outside
const lane = (y, x, z) => { let m = 0; const w = y.way; for (let i = 3; i < w.length; i += 3) { const [d, t] = near(x, z, w[i - 3], w[i - 2], w[i], w[i + 1]); m = Math.max(m, w[i - 1] + (w[i + 2] - w[i - 1]) * t - d); } return m; };
const lot = (y, x, z) => { if (!inside(y.p, x, z)) return 0; let m = 9; const p = y.p; for (let i = 0, j = p.length - 2; i < p.length; j = i, i += 2) m = Math.min(m, near(x, z, p[j], p[j + 1], p[i], p[i + 1])[0]); return m; };
// metres of tarmac round a place, as the roads say it
export const yard = (x, z) => { for (const y of YARDS) if (x > y.box[0] && x < y.box[1] && z > y.box[2] && z < y.box[3]) return Math.max(lane(y, x, z), lot(y, x, z)); return 0; };
// room to stand on the road in, where the fence has been set back
export const wayRoom = (x, z) => { for (const y of YARDS) if (x > y.box[0] && x < y.box[1] && z > y.box[2] && z < y.box[3]) return Math.min(1, lane(y, x, z)); return 0; };
// every bay: its middle, and which way a car faces driving out of it
export const bays = (y) => y.rows.flatMap(([x, z, ax, az, ox, oz, n]) => Array.from({ length: n }, (_, i) => { const u = (i + .5) * WIDE, o = DEEP / 2; return [x + ax * u + ox * o, z + az * u + oz * o, Math.atan2(ox, oz)]; }));
// the white lines between them: [from x, z, to x, z]
export const marks = (y) => y.rows.flatMap(([x, z, ax, az, ox, oz, n]) => Array.from({ length: n + 1 }, (_, i) => [x + ax * i * WIDE + ox * .15, z + az * i * WIDE + oz * .15, x + ax * i * WIDE + ox * DEEP, z + az * i * WIDE + oz * DEEP]));
// the ground under the bays by a bank or a wall made even with the rest (H: the heights of one piece, as around.js has them)
export function level(A, H) { const s = A.s, was = new Map(); for (const y of YARDS) for (const [a, b, c, d, past] of y.flat) { const L = Math.hypot(c - a, d - b), ux = (c - a) / L, uz = (d - b) / L, k = inside(y.p, a + ux * L / 2 - uz * .5, b + uz * L / 2 + ux * .5) ? 1 : -1, nx = -uz * k, nz = ux * k, h0 = (x, z) => { const u = (x - A.x0) / s, v = (z - A.z0) / s, i = Math.floor(u), j = Math.floor(v), e = u - i, f = v - j, q = (m, n) => was.get(n * A.nx + m) ?? H[n * A.nx + m]; return (q(i, j) * (1 - e) + q(i + 1, j) * e) * (1 - f) + (q(i, j + 1) * (1 - e) + q(i + 1, j + 1) * e) * f; }, put = [];
  for (let j = Math.floor((Math.min(b, d) - 5 - A.z0) / s); j <= (Math.max(b, d) + 5 - A.z0) / s; j++) for (let i = Math.floor((Math.min(a, c) - 5 - A.x0) / s); i <= (Math.max(a, c) + 5 - A.x0) / s; i++) { const x = A.x0 + i * s, z = A.z0 + j * s, t = (x - a) * ux + (z - b) * uz, o = (x - a) * nx + (z - b) * nz; if (t < 1 || t > L - 1 || o < -past || o > 5) continue; const m = h0(x + nx * (5 - o), z + nz * (5 - o)), e = (h0(x + nx * (7.5 - o), z + nz * (7.5 - o)) - m) / 2.5; put.push([j * A.nx + i, Math.round(m - Math.max(-.06 * A.hs, Math.min(.06 * A.hs, e)) * (5 - o))]); }
  for (const [n, h] of put) { if (!was.has(n)) was.set(n, H[n]); H[n] = h; } } }
// what the map has standing on the tarmac: trees go back over the edge they lean across (moved, not taken out: a tree's kind goes by its place in the list), and the fence to its line
export function tidy(A) { for (const y of YARDS) { const p = y.p; for (let i = 0; i < A.trees.length; i += 3) { const x = A.trees[i], z = A.trees[i + 1]; if (x < y.box[0] - 2 || x > y.box[1] + 2 || z < y.box[2] - 2 || z > y.box[3] + 2) continue; const way = lane(y, x, z), l = lot(y, x, z); if (!l && way <= 0) continue; if (!l) { const w = y.way; let c = null; for (let k = 3; k < w.length; k += 3) { const [d, t] = near(x, z, w[k - 3], w[k - 2], w[k], w[k + 1]); if (!c || d < c.d) c = { d, x: w[k - 3] + (w[k] - w[k - 3]) * t, z: w[k - 2] + (w[k + 1] - w[k - 2]) * t, w: w[k - 1] + (w[k + 2] - w[k - 1]) * t }; } const o = (c.w + 1) / (c.d || 1); A.trees[i] = c.x + (x - c.x) * o; A.trees[i + 1] = c.z + (z - c.z) * o; continue; } let b = null; for (let k = 0, j = p.length - 2; k < p.length; j = k, k += 2) { const [d, t] = near(x, z, p[j], p[j + 1], p[k], p[k + 1]); if (!b || d < b.d) { const u = p[k] - p[j], v = p[k + 1] - p[j + 1], L = Math.hypot(u, v), s = inside(p, p[j] + u / 2 + v / L * .2, p[j + 1] + v / 2 - u / L * .2) ? -1 : 1; b = { d, x: p[j] + u * t + v / L * s * 1.1, z: p[j + 1] + v * t - u / L * s * 1.1 }; } } A.trees[i] = b.x; A.trees[i + 1] = b.z; }
  for (const l of A.lines) for (let i = 1; i < l.length; i += 2) for (const [a, b, c, d] of y.fence) if (l[0] === 'f' && Math.hypot(l[i] - a, l[i + 1] - b) < .15) { l[i] = c; l[i + 1] = d; } } }
