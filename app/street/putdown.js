// Is there room here for you, and for what you are on? One rule for the places a race or a jump puts you down by itself: back on the course, and back to the road.
// All of you stands on open ground. Nothing is within half a metre: no car in a place where one may be parked, at this hour or another; nothing that moves, nor the road it will have covered in two seconds; no bus and nobody on foot. In a car there is room before its nose as well, to pull out.
const SIZE = { car: [1, 2.25, 2.5], bike: [.35, .9, 0], scooter: [.3, .7, 0], walk: [.3, .3, 0] }; // half as wide and half as long as you are, and the room before you
const WALL = .15, GAP = .6, SOON = 2;

export function makeRoomFor({ AR, life, riders = () => [] }) {
  // how far a place is from a box: 0 within it
  const off = (x, z, [bx, bz, yaw, w, l]) => { const s = Math.sin(yaw), c = Math.cos(yaw), dx = x - bx, dz = z - bz; return Math.hypot(Math.max(0, Math.abs(dx * c - dz * s) - w), Math.max(0, Math.abs(dx * s + dz * c) - l)); };
  // what is on the move, as long as the road it is about to cover
  const moving = (x, z, yaw, w, l, v) => { const on = Math.max(0, v || 0) * SOON / 2; return [x + Math.sin(yaw) * on, z + Math.cos(yaw) * on, yaw, w, l + on]; };
  function about(x, z) { const L = life(), t = L && L.traffic, p = L && L.people, by = (q) => q.x !== undefined && Math.hypot(q.x - x, q.z - z) < 45, B = []; if (t) { for (const c of t.all) if (!c.own && by(c)) B.push(moving(c.x, c.z, c.yaw, 1, c.len / 2, c.v)); for (const b of t.buses.live.values()) if (by(b)) B.push(moving(b.x, b.z, b.yaw, 1.3, 5.4, b.v)); } for (const a of [...(p ? p.all : []), ...riders()]) if (by(a)) B.push([a.x, a.z, 0, .3, .3]); return B; }
  return function roomFor(x, z, yaw, kind) { const [w, l, nose] = SIZE[kind] || SIZE.car, s = Math.sin(yaw), c = Math.cos(yaw), at = (u, v) => [x + c * u - s * v, z - s * u - c * v] /* u to the right, v ahead */, rim = (ahead, step, f) => { const n = Math.ceil((l + ahead) / step), m = Math.ceil(2 * w / step); for (let i = 0; i <= n; i++) { const v = -l + (2 * l + ahead) * i / n; for (let j = 0; j <= m; j++) if ((i === 0 || i === n || j === 0 || j === m) && !f(...at(-w + 2 * w * j / m, v))) return false; } return true; };
    if (!rim(0, .8, (px, pz) => AR.room(px, pz) > WALL)) return false; const t = life() && life().traffic, shut = t && t.shutTo /* a road closed for a race has nothing parked on it */, B = about(x, z);
    return rim(nose, .4, (px, pz) => (!t || (shut && shut(px, pz, 1.7)) || t.clear(px, pz) > GAP) && B.every((b) => off(px, pz, b) > GAP)); };
}
