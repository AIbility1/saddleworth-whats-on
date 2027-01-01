// A driver for the stunt ramps, without a browser: the real rides.js and jumps.js on the real ground (wholemap.mjs). Used by jumps.mjs here, and by ../jumps.mjs to set the medals.
// careful: dead straight up it with the stick full on: the longest there is, near enough. great, good, ordinary: a thumb. It starts a little off the line and askew, sees where it is a moment late, turns too far and wanders, each less than the next; the ordinary one lifts off once as well.
// half: a steady thumb half way up. slow: a third of the pedal, which must fall short. weave: a stick written down beforehand, the same seconds of it whatever the pictures a second. These are made-up thumbs (game-director's, 1 January 2027), not measured ones.
// The stick is the phone's: round, so that a thumb at its rim that steers is not full up as well. pace: how many seconds of a thumb go by in one of the game's: over 1 on a phone under 20 pictures a second, where the page lets the world run slow (street.js)
import { ground } from './wholemap.mjs'; import { makeJumps, medal } from '../../../app/street/jumps.js';
export { medal }; const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
// lag: seconds late; wander; up: how far up it is held; off: how far off the line and askew it starts; lifts: lets go once
const HANDS = { great: { lag: .15, wander: .05, up: 1, off: .5 }, good: { lag: .2, wander: .12, up: .97, off: 1 }, ordinary: { lag: .25, wander: .24, up: .9, off: 1.8, lifts: true }, half: { lag: .25, wander: .12, up: .5, off: 1 } };
export async function driver(list) {
  const g = await ground(), { me, AR, ride, scene, U } = g; AR.block ||= () => {}; AR.world.unblock ||= () => {}; { const e = console.error; console.error = (...a) => { if (a[0] !== 'supercar') e(...a); }; } let last = null;
  const put = ([x, z, yaw]) => { Object.assign(me, { x, z, yaw, vx: 0, vz: 0 }); AR.frame(1); AR.frame(1); me.y = AR.land(x, z); me.y = AR.surf(x, z); ride.stop(); };
  const J = makeJumps({ scene, AR, me, U, ride, touch: true, list, landed: (a) => { last = { ok: true, d: a.d, h: a.h, clear: a.clear }; }, back: (r, a) => { last = { ok: false, miss: a.miss, bump: a.bump, low: me.y, edge: !r }; if (r) put(r.back); } }); ride.game(J.g);
  async function go(id, hand = 'careful', { seed = 1, dt = 1 / 30, kind = 'car', from = null, pace = 1 } = {}) {
    const r = J.list.find((q) => q.id === id); J.drop(); ride.set('walk'); put(r.back); J.now(); ride.set(kind); put(r.back); J.now(); last = null; let s = 7 + seed * 7919; const F = () => (s = s * 16807 % 2147483647) / 2147483647; for (let i = 0; i < 5; i++) F();
    const S = Math.sin(r.yaw), C = Math.cos(r.yaw), thumb = HANDS[hand]; if (thumb) { const o = (F() - .5) * thumb.off; me.x += C * o; me.z -= S * o; me.yaw += (F() - .5) * .09 * thumb.off; } if (from) Object.assign(me, from);
    const seen = [], lift = 1 + F() * 2; let turn = 0, next = 0, lip = 0, foot = 0, t = 0, under = 0, path = [], slow = 0;
    for (; t < 30 && !last; t += dt) { const [u, v] = J.place(r, me.x, me.z); if (u < 0) foot = ride.speed; if (!J.g.up) lip = ride.speed; else path.push([u - r.len, me.y]);
      let f = hand === 'slow' ? .35 : 1; const T = t * pace; if (hand === 'weave') turn = [0, .7, .7, 0, -.7, -.7][Math.floor(t / .2 + 1e-6) % 6];
      if (thumb) { let e = Math.atan2(Math.sin(r.yaw - me.yaw), Math.cos(r.yaw - me.yaw)) + clamp(v / 14, -.3, .3); seen.push([T, e]); while (seen.length > 1 && seen[1][0] <= T - thumb.lag + 1e-6) seen.shift(); e = seen[0][1]; if (T >= next - 1e-6) { next += .2 + F() * .3; const w = (F() - .5) * thumb.wander; turn = Math.abs(e + w) < .05 ? 0 : -clamp((e + w) * 5, -.8, .8); } f = thumb.lifts && T > lift && T < lift + .3 ? .2 : thumb.up; }
      const rim = Math.max(1, Math.hypot(f, turn));
      ride.step(dt, f / rim, turn / rim); J.frame(); if (J.g.up && !(r.gap && u > r.len && u < r.len + r.gap[1]) && me.y < AR.surf(me.x, me.z) - .2) under++; if (Math.abs(ride.speed) < .3 && t > 3) { slow += dt; if (slow > 3) break; } else slow = 0; }
    // what it does next: on for two seconds, then stopped
    const end = { x: me.x, z: me.z, y: me.y }; if (last && last.ok) for (let k = 0; k < 2 / dt; k++) { ride.step(dt, ride.speed > .6 ? -.5 : 0, 0); J.frame(); }
    return { id, hand, seed, foot, lip, t, path, under, end, stuck: !last, ...last, room: AR.room(me.x, me.z), up: J.g.up, speed: ride.speed };
  }
  return { ...g, J, go, put };
}
