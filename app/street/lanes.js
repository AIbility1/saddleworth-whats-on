// The back lanes. A car may leave the road for a farm track that is open to it, slower and bumpier than a road; where a way is private, or too narrow, it says so, once each time you come up to it.
// The lanes are lines laid over the finished map (data/lanes.json, made by scripts/street/around/lanes.mjs), and only the car is told of them: traffic, buses, the tractor and everybody else keep to the roads they had, and so does a race.
import { RIDES } from './rides.js';
export const SAY = { r: "That's a private road", t: "That's a private track", d: "That's a private drive", f: "That track's for farm traffic only", p: 'Only a path from here', n: 'Too narrow for the car from here' };
const CELL = 16, ROAD = RIDES.car.top, LANE = 10.5, key = (i, j) => i * 8192 + j;
export function makeLanes({ AR, me, ride, g, say, data }) {
  const segs = new Map(), mouths = new Map(), put = (M, i, j, v) => { const k = key(i, j); (M.get(k) || M.set(k, []).get(k)).push(v); };
  for (const p of data.lanes) for (let i = 3; i < p.length; i += 3) { const a = p[i - 3], b = p[i - 2], c = p[i], d = p[i + 1], s = [a, b, c - a, d - b, p[i - 1] / 100, (p[i + 2] - p[i - 1]) / 100, (c - a) ** 2 + (d - b) ** 2 || 1]; for (let u = Math.floor((Math.min(a, c) - 2) / CELL); u <= (Math.max(a, c) + 2) / CELL; u++) for (let v = Math.floor((Math.min(b, d) - 2) / CELL); v <= (Math.max(b, d) + 2) / CELL; v++) put(segs, u, v, s); }
  for (const e of data.ends) put(mouths, Math.floor(e[0] / CELL), Math.floor(e[1] / CELL), e);
  // how far inside a lane a place is, in metres, as the roads say it
  const lane = (x, z) => { const L = segs.get(key(Math.floor(x / CELL), Math.floor(z / CELL))); let m = 0; if (L) for (const [a, b, u, v, w, dw, l] of L) { const t = Math.max(0, Math.min(1, ((x - a) * u + (z - b) * v) / l)), d = w + dw * t - Math.hypot(x - a - u * t, z - b - v * t); if (d > m) m = d; } return m; };
  const free = () => ride.kind === 'car' && !g.fence && !g.sport, road = g.road, surf = g.surf; let rough = 0, on = null, tick = 0; const told = new Map();
  g.road = (x, z, d) => { const r = road.call(g, x, z, d); if (r > 1.9 || !free()) return r; const q = lane(x, z); return q > r && AR.at(x, z) ? q : r; };
  // ruts and stones: a few centimetres, felt through the car
  g.surf = (x, z, y) => { const r = surf.call(g, x, z, y); return rough > .02 && ride.kind === 'car' ? r + rough * (.022 * Math.sin(x * 1.9 + z * .7) + .02 * Math.sin(z * 2.3 - x * .6) + .008 * Math.sin((x + z) * 5.1)) : r; };
  function frame(dt) {
    const f = free(), here = f && !g.up && road.call(g, me.x, me.z, AR.car(me.x, me.z)) < .9 && lane(me.x, me.z) > .3; on = here ? 1 : null; rough += ((here ? 1 : 0) - rough) * (1 - Math.exp(-4 * dt)); if (rough < .001) rough = 0;
    RIDES.car.top = f ? ROAD + (LANE - ROAD) * rough : ROAD;
    // a shut way: the nose is off the road, or about to be, and pointing up it
    if (!f || (tick += dt) < .1) return; tick = 0; for (const [e] of told) if (Math.hypot(e[0] - me.x, e[1] - me.z) > 32) told.delete(e);
    if (g.up || ride.speed < -.2) return; const S = -Math.sin(me.yaw), C = -Math.cos(me.yaw), i = Math.floor(me.x / CELL), j = Math.floor(me.z / CELL), nose = Math.min(4.5, 2.6 + ride.speed * .2); if (ride.roadAt(me.x + S * nose, me.z + C * nose) >= .9) return; let best = null, bd = 1.9;
    for (let u = i - 1; u <= i + 1; u++) for (let v = j - 1; v <= j + 1; v++) for (const e of mouths.get(key(u, v)) || []) { const ex = -Math.sin(e[2]), ez = -Math.cos(e[2]); if (S * ex + C * ez < .72) continue; const dx = me.x + S * nose - e[0], dz = me.z + C * nose - e[1], s = dx * ex + dz * ez, o = Math.abs(dx * ez - dz * ex); if (s > .8 && s < 11 && o < bd) { bd = o; best = e; } }
    if (best && !told.has(best)) { told.set(best, 1); say(SAY[best[3]]); } }
  return { frame, lane, get on() { return !!on; }, data };
}
