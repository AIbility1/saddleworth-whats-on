// Flight, landing and the stunt ramps. The ramps are in data/race.json: painted timber wedges on open ground, made up for the game and not claimed to be there in life.
// rides.js asks the object `g` made here how far the edge of the road is, what is in the way and how high the ground is, and hands over while a car or a bike is in the air.
import * as T from './lib/three.street.js';
const clamp = (v, a, b) => Math.min(b, Math.max(a, v)), lerp = (a, b, t) => a + (b - a) * t;
export const PULL = 10.5, BEND = 1.5; // metres a second, each second, downwards; how the slope of a ramp steepens towards its lip

// a ramp: x, z the middle of its foot, yaw the way you ride up it, len, w, h (its rise over the ground at the lip); run and land the open ground kept clear before and after it, wide the half width of that
const place = (r, x, z) => { const s = Math.sin(r.yaw), c = Math.cos(r.yaw), dx = x - r.x, dz = z - r.z; return [-(dx * s + dz * c), dx * c - dz * s]; };

export function makeJumps({ scene, AR, me, U, ride, touch, list, landed, back }) {
  const R = list.map((r) => ({ ...r })), REACH = touch ? 170 : 320; let near = [], act = null, on = null, up = null, scan = 0, lost = 0;
  const g = {
    held: false, sport: null, fence: null, wish: 0, scraped: 0, get up() { return !!up; }, get on() { return on; },
    // the foot of the ramp and the top of it, on the ground as it lies
    surf(x, z, y) { if (!act || !lane) return y; const [u, v] = place(act, x, z); if (u < 0 || u > act.len + 2.4 || Math.abs(v) > act.w / 2 + .6) return y; return Math.max(y, height(act, u)); },
    room(x, z, r) { if (act && lane) { const [u, v] = place(act, x, z); if (u > -3 && u < act.len + 4 && Math.abs(v) < act.w / 2 + .3) return 1; } return g.fence ? Math.min(r, g.fence(x, z)) : r; },
    road(x, z, d) { if (g.fence) return Math.min(d, g.fence(x, z)); if (!act || !(inside || Math.abs(g.wish) > .3)) return d; return Math.max(d, strip(act, x, z)); },
    ride: (x, z) => near.some((r) => strip(r, x, z) > .3),
    leaves, fly,
  };
  const free = (x, z) => AR.room(x, z);
  // how far inside the open ground round a ramp a place is; on the ramp itself, how far from its side
  function strip(r, x, z) { const [u, v] = place(r, x, z), e = Math.min(r.wide - Math.abs(v), u + r.run, r.len + r.land - u); if (e <= 0) return 0; if (lane && r === act && u > 0 && u < r.len + 1.5) return Math.max(0, Math.min(2.5, r.w / 2 - Math.abs(v) + .35)); const c = lane && r === act ? g.room(x, z, free(x, z)) : free(x, z); return Math.min(2.5, e, c > .97 ? 2.5 : c); }
  const height = (r, u) => { const t = u / r.len; return lerp(r.y0, r.y1, t) + r.h * (t <= 1 ? Math.max(0, t) ** BEND : 1 + BEND * (t - 1)); }, tilt = (r, u) => Math.atan2(r.y1 - r.y0 + r.h * BEND * clamp(u / r.len, 0, 1) ** (BEND - 1), r.len);
  let inside = false, lane = false; // in the open ground of the ramp in hand; lined up with it, so that it is a way up and not a thing in the way
  function look() { act = null; let b = 1e9; for (const r of near) { const [u, v] = place(r, me.x, me.z), d = Math.max(0, -u - r.run, u - r.len - r.land, Math.abs(v) - r.wide); if (d < b && d < 14) { b = d; act = r; } } if (!act) { inside = lane = false; on = null; return; }
    const [u, v] = place(act, me.x, me.z); inside = strip(act, me.x, me.z) > 0 && (!g.sport || !!on); lane = !!on || (!g.sport && u < act.len * .4 && u > -act.run - 14 && Math.cos(me.yaw - act.yaw) > .8 && Math.abs(v) < act.w / 2 + Math.max(0, -u) * .5); }
  // one step on the ground, from here to there: is this where it leaves it?
  function leaves(x0, z0, x1, z1, v, yaw, slope, dt) { look(); if (act && lane) { const [u] = place(act, x1, z1); if (u >= 0 && u <= act.len) on = act; else if (u < 0) on = null; else if (on) { const r = on, t = tilt(r, r.len); on = null; if (v > 1) { launch(x1, z1, height(r, r.len), v * Math.cos(t), v * Math.sin(t), yaw, t, r); return true; } } if (on) return false; } else on = null;
    // over an edge: only where the ground falls away by more than half a metre at once. A crest, a kerb or a bridge never does that, so everyday driving stays on the road
    if (Math.abs(v) < 3) return false; const a = AR.surf(x0, z0), b = AR.surf(x1, z1); if (a + v * Math.sin(slope) * dt - b < .5) return false; launch(x1, z1, a, v * Math.cos(slope), v * Math.sin(slope), yaw, slope, null); return true; }
  function launch(x, z, y, out, rise, yaw, pitch, r) { up = { x, z, y, vx: -Math.sin(yaw) * out, vz: -Math.cos(yaw) * out, vy: rise, v: out, pitch, roll: 0, r, x0: x, z0: z, y0: y, top: y, t: 0, down: false, hit: 0, bump: 0 }; lost = 0; }
  // what is not open ground is taken to be this high: a house far more than any jump, a wall or a hedge about two metres, water nothing
  const tall = (x, z) => { const r = up.r; if (r && r.over !== undefined) { const [u, v] = place(r, x, z); if (u > 0 && u < r.len + r.land && Math.abs(v) < r.wide) return r.over; } return AR.offHouse(x, z, 1) < .9 ? 14 : 2.4; };
  const fits = (x, z) => ride.kind !== 'car' ? free(x, z) >= .34 : ride.roadAt(x, z) >= .9 || R.some((r) => strip(r, x, z) >= .9);
  function fly(dt, turn) { const a = up; a.down = false; a.t += dt;
    if (lost > 0) { lost -= dt; a.v *= Math.exp(-6 * dt); a.vx = a.vz = 0; if (lost <= 0) { up = null; back(a.r, a); return { ...a, x: me.x, y: me.y, z: me.z, v: 0, down: true, hit: 0 }; } return a; }
    me.yaw -= turn * .35 * dt; a.vy -= PULL * dt; const n = Math.max(1, Math.ceil(Math.max(Math.hypot(a.vx, a.vz), Math.abs(a.vy)) * dt / .3)), q = dt / n;
    for (let i = 0; i < n; i++) { const x = a.x + a.vx * q, z = a.z + a.vz * q, c = AR.at(x, z) ? free(x, z) : 0; a.y += a.vy * q; const own = a.r && (() => { const [u, v] = place(a.r, x, z); return u > -1 && u < a.r.len + 3 && Math.abs(v) < a.r.w / 2 + 1.5; })();
      if (c < .3 && !own && a.y < AR.surf(x, z) + tall(x, z)) { a.vx *= -.12; a.vz *= -.12; a.bump = 1; } else { a.x = x; a.z = z; }
      const y = AR.surf(a.x, a.z); if (a.y <= y && a.vy <= 3) { a.y = y; a.hit = Math.max(0, -a.vy); a.v = Math.hypot(a.vx, a.vz) * (1 - Math.min(.3, a.hit * .018)); a.down = true; break; } a.top = Math.max(a.top, a.y); }
    if (!a.down) a.v = Math.hypot(a.vx, a.vz); const s = a.v > 1 ? Math.atan2(a.vy, a.v) : 0; a.pitch = clamp(s, -.45, .45); a.roll = -turn * .06;
    if (a.down) { const e = 1.3, S = Math.sin(me.yaw), C = Math.cos(me.yaw); a.pitch = clamp(Math.atan2(AR.surf(a.x - S * e, a.z - C * e) - AR.surf(a.x + S * e, a.z + C * e), e * 2), -.35, .35); a.d = Math.hypot(a.x - a.x0, a.z - a.z0); a.h = a.top - AR.surf(a.x0, a.z0); a.good = !a.bump && fits(a.x, a.z); if (a.good) { up = null; landed(a); } else { lost = .9; a.down = false; a.vy = 0; } }
    return a; }

  // ---------- what they look like: boards on a frame, orange with white arrows, and a skirt of planks. One paint for all of them
  let paint = null; const colours = () => { if (paint) return paint; const c = document.createElement('canvas'); c.width = 128; c.height = 256; const q = c.getContext('2d'); q.fillStyle = '#d8702a'; q.fillRect(0, 0, 128, 256); q.fillStyle = 'rgba(70,30,10,.22)'; for (let i = 1; i < 16; i++) q.fillRect(0, i * 16 - 1, 128, 2); q.strokeStyle = '#fff6e4'; q.lineWidth = 15; q.lineJoin = 'miter'; for (const y of [70, 150, 230]) { q.beginPath(); q.moveTo(22, y); q.lineTo(64, y - 42); q.lineTo(106, y); q.stroke(); } q.fillStyle = '#fff6e4'; q.fillRect(0, 0, 128, 7); const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 4;
    const s = document.createElement('canvas'); s.width = s.height = 64; const w = s.getContext('2d'); w.fillStyle = '#a9794a'; w.fillRect(0, 0, 64, 64); w.fillStyle = 'rgba(50,28,10,.45)'; for (let i = 0; i < 4; i++) w.fillRect(i * 16, 0, 2, 64); w.fillStyle = 'rgba(255,235,200,.10)'; w.fillRect(18, 0, 14, 64); const k = new T.CanvasTexture(s); k.wrapS = k.wrapT = T.RepeatWrapping; k.colorSpace = T.SRGBColorSpace;
    return (paint = [new T.MeshStandardMaterial({ map: t, roughness: .8, side: T.DoubleSide }), new T.MeshStandardMaterial({ map: k, roughness: .9, side: T.DoubleSide })]); };
  function model(r) { const s = Math.sin(r.yaw), c = Math.cos(r.yaw), at = (u, v) => [r.x - s * u + c * v, r.z - c * u - s * v], N = 8, top = [[], [], []], side = [[], [], []], quad = (B, P, U_) => { const k = B[0].length / 3; for (const p of P) B[0].push(...p); for (const q of U_) B[1].push(...q); B[2].push(k, k + 1, k + 2, k, k + 2, k + 3); }, h = r.w / 2, p = (u, v, y) => { const [x, z] = at(u, v); return [x, y, z]; }, low = (u, v) => { const [x, z] = at(u, v); return AR.surf(x, z) - .25; };
    for (let i = 0; i < N; i++) { const a = i / N * r.len, b = (i + 1) / N * r.len, ya = height(r, a) + .02, yb = height(r, b) + .02; quad(top, [p(a, -h, ya), p(a, h, ya), p(b, h, yb), p(b, -h, yb)], [[0, i / N], [1, i / N], [1, (i + 1) / N], [0, (i + 1) / N]]); for (const v of [-h, h]) quad(side, [p(a, v, low(a, v)), p(b, v, low(b, v)), p(b, v, yb - .01), p(a, v, ya - .01)], [[a, 0], [b, 0], [b, 1], [a, 1]]); }
    quad(side, [p(r.len, -h, low(r.len, -h)), p(r.len, h, low(r.len, h)), p(r.len, h, height(r, r.len)), p(r.len, -h, height(r, r.len))], [[0, 0], [r.w, 0], [r.w, 1], [0, 1]]);
    const G = new T.Group(); [top, side].forEach(([P, V, I], i) => { const q = new T.BufferGeometry(); q.setAttribute('position', new T.BufferAttribute(new Float32Array(P), 3)); q.setAttribute('uv', new T.BufferAttribute(new Float32Array(V), 2)); q.setIndex(I); q.computeVertexNormals(); const m = new T.Mesh(q, colours()[i]); m.castShadow = m.receiveShadow = true; m.matrixAutoUpdate = false; G.add(m); }); G.matrixAutoUpdate = false; return G; }
  // they stand when their piece of the map does, solid to walk round, and are drawn from near enough to matter
  AR.on((t, here) => { for (const r of R) { if (here) { if (r.t || AR.at(r.x, r.z) !== t) continue; r.t = t; const s = Math.sin(r.yaw), c = Math.cos(r.yaw); r.y0 = AR.surf(r.x, r.z); r.y1 = AR.surf(r.x - s * r.len, r.z - c * r.len); r.o = model(r); r.o.visible = false; scene.add(r.o); AR.block(r.x - s * r.len / 2, r.z - c * r.len / 2, r.w, r.len, r.yaw, 'ramp-' + r.id); } else if (r.t === t) { scene.remove(r.o); r.o.traverse((m) => { if (m.geometry) m.geometry.dispose(); }); r.o = r.t = null; AR.world.unblock('ramp-' + r.id); } } scan = 0; });
  return { g, list: R, place, approach: (x, z) => R.some((r) => { if (Math.abs(x - r.x) > 60 || Math.abs(z - r.z) > 60) return false; const [u, v] = place(r, x, z); return u < 2 && u > -r.run - 9 && Math.abs(v) < 4.4; }), get by() { return act && !up && (inside || on) ? act : null; }, frame() { if (--scan > 0) return; scan = 15; near = []; for (const r of R) { if (!r.o) continue; const d = Math.hypot(r.x - me.x, r.z - me.z); r.o.visible = d < REACH; if (d < 160) near.push(r); } if (!up) look(); }, now() { scan = 0; this.frame(); }, drop() { up = null; on = null; lost = 0; } };
}
