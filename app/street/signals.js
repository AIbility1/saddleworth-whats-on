// Pedestrian crossing lights that take turns: green, amber, red, then red with amber. The model has the three lenses; this lights the right one.
import * as T from './lib/three.street.js';
const STEPS = [[24, [0, 0, 1]], [3, [0, 1, 0]], [9, [1, 0, 0]], [2, [1, 1, 0]]], ALL = STEPS.reduce((n, s) => n + s[0], 0);
export function makeSignals({ scene, green }) {
  const P = green.attributes.position, I = green.index, at = [], groups = [];
  for (let i = 0; i + 30 <= I.count; i += 30) { const lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9]; for (let k = i; k < i + 30; k++) [P.getX(I.getX(k)), P.getY(I.getX(k)), P.getZ(I.getX(k))].forEach((v, a) => { lo[a] = Math.min(lo[a], v); hi[a] = Math.max(hi[a], v); }); at.push(lo.map((v, a) => (v + hi[a]) / 2)); }
  for (const p of at) { const g = groups.find((q) => Math.abs(q[0][0] - p[0]) < 6); if (g) g.push(p); else groups.push([p]); }
  const disc = new T.BufferGeometry(), dp = [0, 0, 0], di = []; for (let i = 0; i < 20; i++) { const q = i / 20 * Math.PI * 2; dp.push(Math.cos(q) * .108, Math.sin(q) * .108, 0); di.push(0, i + 1, (i + 1) % 20 + 1); } disc.setAttribute('position', new T.BufferAttribute(new Float32Array(dp), 3)); disc.setIndex(di); const on = ['#ff2a1c', '#ffa51e', '#2dff8a'], off = ['#2a0503', '#2a1803', '#04230f'], sets = [];
  groups.forEach((g, j) => { const mid = g.reduce((n, p) => n + p[0], 0) / g.length, mats = [0, 1, 2].map(() => new T.MeshBasicMaterial({ side: T.DoubleSide, toneMapped: false })); for (const p of g) for (let l = 0; l < 3; l++) { const m = new T.Mesh(disc, mats[l]), s = p[0] < mid ? -1 : 1; m.position.set(p[0] + s * .008, p[1] + .6 - l * .3, p[2]); m.rotation.y = s * Math.PI / 2; m.layers.enable(1); scene.add(m); } sets.push({ mats, j, key: -1 }); });
  return { count: at.length, sets, frame: (t) => { for (const s of sets) { let u = (t + s.j * 17) % ALL, k = 0; while (u >= STEPS[k][0]) u -= STEPS[k++][0]; if (k === s.key) continue; s.key = k; s.mats.forEach((m, l) => { const lit = STEPS[k][1][l]; m.color.set(lit ? on[l] : off[l]); }); } } };
}
