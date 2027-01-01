// A driver for the stunt ramps, without a browser: the real rides.js and jumps.js on the real ground (wholemap.mjs). Used by jumps.mjs here, and by ../jumps.mjs to set the medals.
// careful: straight up it with the pedal down. rough: a thumb. It starts a little off the line and askew, sees where it is a quarter of a second late, turns too far, wanders, and lifts off once. slow: a third of the pedal, which must fall short
import { ground } from './wholemap.mjs'; import { makeJumps, medal } from '../../../app/street/jumps.js';
export { medal }; const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
export async function driver(list) {
  const g = await ground(), { me, AR, ride, scene, U } = g; AR.block ||= () => {}; AR.world.unblock ||= () => {}; { const e = console.error; console.error = (...a) => { if (a[0] !== 'supercar') e(...a); }; } let last = null;
  const put = ([x, z, yaw]) => { Object.assign(me, { x, z, yaw, vx: 0, vz: 0 }); AR.frame(1); AR.frame(1); me.y = AR.land(x, z); me.y = AR.surf(x, z); ride.stop(); };
  const J = makeJumps({ scene, AR, me, U, ride, touch: true, list, landed: (a) => { last = { ok: true, d: a.d, h: a.h, clear: a.clear }; }, back: (r, a) => { last = { ok: false, miss: a.miss, bump: a.bump, low: me.y, edge: !r }; if (r) put(r.back); } }); ride.game(J.g);
  async function go(id, hand = 'careful', { seed = 1, dt = 1 / 30, kind = 'car', from = null } = {}) {
    const r = J.list.find((q) => q.id === id); J.drop(); ride.set('walk'); put(r.back); J.now(); ride.set(kind); put(r.back); J.now(); last = null; let s = 7 + seed * 7919; const F = () => (s = s * 16807 % 2147483647) / 2147483647; for (let i = 0; i < 5; i++) F();
    const S = Math.sin(r.yaw), C = Math.cos(r.yaw), rough = hand === 'rough'; if (rough) { const o = (F() - .5) * 1.8; me.x += C * o; me.z -= S * o; me.yaw += (F() - .5) * .16; } if (from) Object.assign(me, from);
    const seen = [], lift = 1 + F() * 2; let f = hand === 'slow' ? .35 : 1, turn = 0, wander = 0, held = 0, lip = 0, foot = 0, t = 0, under = 0, path = [], slow = 0;
    for (; t < 30 && !last; t += dt) { const [u, v] = J.place(r, me.x, me.z); if (u < 0) foot = ride.speed; if (!J.g.up) lip = ride.speed; else path.push([u - r.len, me.y]);
      if (rough) { let e = Math.atan2(Math.sin(r.yaw - me.yaw), Math.cos(r.yaw - me.yaw)) + clamp(v / 14, -.3, .3); seen.push([t, e]); while (seen.length > 1 && seen[1][0] <= t - .25) seen.shift(); e = seen[0][1]; if ((held -= dt) < 0) { held = .2 + F() * .3; wander = (F() - .5) * .24; turn = Math.abs(e + wander) < .05 ? 0 : -clamp((e + wander) * 5, -.8, .8); } f = t > lift && t < lift + .3 ? .2 : .92; }
      ride.step(dt, f, turn); J.frame(); if (J.g.up && !(r.gap && u > r.len && u < r.len + r.gap[1]) && me.y < AR.surf(me.x, me.z) - .2) under++; if (Math.abs(ride.speed) < .3 && t > 3) { slow += dt; if (slow > 3) break; } else slow = 0; }
    // what it does next: on for two seconds, then stopped
    const end = { x: me.x, z: me.z, y: me.y }; if (last && last.ok) for (let k = 0; k < 2 / dt; k++) { ride.step(dt, ride.speed > .6 ? -.5 : 0, 0); J.frame(); }
    return { id, hand, seed, foot, lip, t, path, under, end, stuck: !last, ...last, room: AR.room(me.x, me.z), up: J.g.up, speed: ride.speed };
  }
  return { ...g, J, go, put };
}
