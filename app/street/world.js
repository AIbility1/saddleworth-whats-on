// One world made of pieces: home (../data) and every piece listed in data/r/tiles.json. The pieces near you are fetched and put up a
// little at a time; the ones well behind you are taken away again. To the rest of the street it answers as one piece of ground.
import * as T from './lib/three.street.js';
import { makeAround } from './around.js';
import { square, closeness } from './sheets.js';
import { Build, clamp, lerp, hash, board, ears, clip } from './build.js';

export const HOME = [-1440, 1250, -1800, 652];
const away = ([a, b, c, d], x, z) => Math.hypot(Math.max(0, a - x, x - b), Math.max(0, c - z, z - d));

// ---------- the ground's pictures round you, a metre a dot, on three sheets that wrap: only the squares you have not seen yet are painted in
function makeNear({ rd, touch, list }) {
  const size = touch ? 1024 : 2048, n = size / 32, held = new Int32Array(n * n * 2).fill(1e9), sq = new Uint32Array(1024), px = new Uint8Array(sq.buffer), gl = rd.getContext(), edge = size / 2 - 40, win = { value: new T.Vector4(0, 0, edge - 90, edge) }; let ci = 1e9, cj = 1e9, wait = [];
  const t = [0, 1, 2].map(() => { const q = new T.DataTexture(null, 1, 1); q.colorSpace = T.NoColorSpace; return { value: q }; });
  const make = () => { for (const { value: q } of t) { const g = gl.createTexture(); rd.state.bindTexture(gl.TEXTURE_2D, g); gl.texStorage2D(gl.TEXTURE_2D, 1, gl.RGBA8, size, size); for (const [k, v] of [[gl.TEXTURE_WRAP_S, gl.REPEAT], [gl.TEXTURE_WRAP_T, gl.REPEAT], [gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR]]) gl.texParameteri(gl.TEXTURE_2D, k, v); rd.properties.get(q).__webglTexture = g; } held.fill(1e9); ci = 1e9; };
  make(); rd.domElement.addEventListener('webglcontextrestored', make);
  const HOW = [[gl.UNPACK_FLIP_Y_WEBGL, false], [gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false], [gl.UNPACK_ALIGNMENT, 4], [gl.UNPACK_ROW_LENGTH, 0], [gl.UNPACK_SKIP_ROWS, 0], [gl.UNPACK_SKIP_PIXELS, 0]];
  const flush = (L) => { const was = HOW.map(([k]) => gl.getParameter(k)); /* put back below: three.js remembers what it last set */ for (const [k, v] of HOW) gl.pixelStorei(k, v); gl.bindBuffer(gl.PIXEL_UNPACK_BUFFER, null);
    for (let k = 0; k < 3; k++) { rd.state.bindTexture(gl.TEXTURE_2D, rd.properties.get(t[k].value).__webglTexture); for (const [, i, j] of L) { sq.fill(0); for (const q of list()) square(q.G[k], i, j, sq); if (!k) for (const q of list()) closeness(q.CL, i, j, sq); gl.texSubImage2D(gl.TEXTURE_2D, 0, ((i % n) + n) % n * 32, ((j % n) + n) % n * 32, 32, 32, gl.RGBA, gl.UNSIGNED_BYTE, px); } } rd.state.unbindTexture(); HOW.forEach(([k], i) => gl.pixelStorei(k, was[i])); for (const [, i, j] of L) { const s = (((j % n) + n) % n * n + ((i % n) + n) % n) * 2; held[s] = i; held[s + 1] = j; } };
  return { t, win, size, stale: ([a, b, c, d]) => { for (let s = 0; s < held.length; s += 2) if (held[s] * 32 + 32 >= a && held[s] * 32 <= b && held[s + 1] * 32 + 32 >= c && held[s + 1] * 32 <= d) held[s] = 1e9; ci = 1e9; },
    frame: (x, z, all) => { const i = Math.floor(x / 32), j = Math.floor(z / 32); if (i !== ci || j !== cj) { ci = i; cj = j; win.value.x = i * 32 + 16; win.value.y = j * 32 + 16; wait = []; for (let b = j - n / 2; b < j + n / 2; b++) for (let a = i - n / 2; a < i + n / 2; a++) { const s = (((b % n) + n) % n * n + ((a % n) + n) % n) * 2; if (held[s] !== a || held[s + 1] !== b) wait.push([Math.max(Math.abs(a - i), Math.abs(b - j)), a, b]); } wait.sort((p, q) => p[0] - q[0]); }
      if (!wait.length) return; let m = 0; while (m < wait.length && wait[m][0] < n / 4) m++; flush(wait.splice(0, all ? wait.length : Math.max(m, touch ? 24 : 64))); } };
}

export async function makeWorld({ dir, rd, scene, cam, me, U, M, skin, trees, noise, core, touch }) {
  const NEAR = touch ? 420 : 800, GONE = touch ? 850 : 1500, here = [], decks = new Map(), blocks = new Map(), ears_ = new Set(), empty = { b: [], lines: [], trees: [], lamps: [], roads: [], pitch: [], canal: [], stops: [], bits: [], gates: [], rocks: [], kerbs: [], decks: [], rails: [], cover: { s: 4, w: 1, h: 1, x0: 0, z0: 0 } };
  const world = { idx: new Map(), decks, heath: { value: 0 }, kit: null, boxes: { value: Array.from({ length: 10 }, () => new T.Vector4(1e9, 1e9, 1e9, 1e9)) } };
  // ---------- which piece is it?
  let last = null; const holds = (t, x, z) => x >= t.box[0] && x <= t.box[1] && z >= t.box[2] && z <= t.box[3];
  const at = world.at = (x, z) => { if (last && holds(last, x, z)) return last; for (const t of here) if (holds(t, x, z)) return (last = t); return null; };
  const near = (x, z) => { let t = at(x, z), d = 1e9; if (!t) for (const q of here) { const e = away(q.box, x, z); if (e < d) { d = e; t = q; } } return t; };
  const [CX0, CX1, CZ0, CZ1] = core.box, inCore = (x, z, e = 0) => x > CX0 + e && x < CX1 - e && z > CZ0 + e && z < CZ1 - e;
  const land = world.land = (x, z) => { const t = near(x, z); return t ? t.landIn(x, z) : core.surf(x, z); };
  const surf = world.surf = (x, z) => { const t = near(x, z); return t ? t.surf(x, z) : core.surf(x, z); }, car = (x, z) => { const t = at(x, z); return t ? t.car(x, z) : 0; }, room = (x, z) => { const t = at(x, z); return t ? t.room(x, z) : inCore(x, z, 2) ? core.room(x, z) : 0; };
  const inBox = (x, z, e = 0) => !!at(x, z) && (!e || (!!at(x - e, z - e) && !!at(x + e, z - e) && !!at(x - e, z + e) && !!at(x + e, z + e)));
  world.onDeck = (x, z) => { let best = null; for (const DK of decks.values()) for (const d of DK) { if (x < d.b[0] || x > d.b[1] || z < d.b[2] || z > d.b[3]) continue; for (let i = 1; i < d.p.length; i++) { const a = d.p[i - 1], b = d.p[i], ex = b[0] - a[0], ez = b[2] - a[2], L = ex * ex + ez * ez || 1, t = ((x - a[0]) * ex + (z - a[2]) * ez) / L; if (t < -.02 || t > 1.02) continue; const o = Math.abs((x - a[0]) * ez - (z - a[2]) * ex) / Math.sqrt(L); if (o > d.w) continue; const y = lerp(a[1], b[1], clamp(t, 0, 1)); if (!best || o < best.o) best = { d, y, o, in: d.w - o }; } } return best; };
  // things you walk round, each marked with the piece that put it there
  world.block = (x, z, w, d, yaw = 0, own = '') => { const q = { x, z, w: w / 2, d: d / 2, c: Math.cos(yaw), s: Math.sin(yaw), own }, r = Math.hypot(w, d) / 2 + 1.2; for (let i = (x - r) >> 3; i <= (x + r) >> 3; i++) for (let j = (z - r) >> 3; j <= (z + r) >> 3; j++) { const k = i + ',' + j; if (!blocks.has(k)) blocks.set(k, []); blocks.get(k).push(q); } };
  world.unblock = (own) => { for (const [k, L] of blocks) { const m = L.filter((q) => q.own !== own); if (m.length !== L.length) { if (m.length) blocks.set(k, m); else blocks.delete(k); } } };
  world.clear = (x, z) => { let c = 1; const L = blocks.get((Math.floor(x) >> 3) + ',' + (Math.floor(z) >> 3)); if (L) for (const b of L) { const dx = x - b.x, dz = z - b.z, a = Math.abs(dx * b.c - dz * b.s) - b.w, e = Math.abs(dx * b.s + dz * b.c) - b.d; c = Math.min(c, a < 0 && e < 0 ? 0 : Math.hypot(Math.max(0, a), Math.max(0, e))); } return c; };
  world.near = makeNear({ rd, touch, list: () => here });

  // is the ground clear here (not inside the next building), and how far is the road that way?
  const open = (x, z) => { if (inCore(x, z, 5)) return core.room(x, z) > .3; const t = at(x, z); return !!t && t.gridIn('CL', x, z) > 70; }, toRoad = (x, z, nx, nz) => { for (let d = 1; d < 22; d += 1) { const u = x + nx * d, v = z + nz * d, t = at(u, v); if (!t) break; if (t.gridIn('CR', u, v) > 20) return d; if (d > 2 && t.gridIn('CL', u, v) < 3) return 60 + d; } return 40; };
  // ---------- an area's own landmarks (r/<area>.js), asked for when you come near any of its pieces, for its neighbours have some in their boxes too
  const areas = new Map(), found = [], middle = (b) => { const p = b.q[0].p; let x = 0, z = 0; for (let i = 0; i < p.length; i += 2) { x += p[i]; z += p[i + 1]; } return [x / (p.length / 2), z / (p.length / 2)]; };
  world.finds = (L, b) => { const [x, z] = b.mid ||= middle(b); let best = null, bd = 1e9; for (const e of L) { if (e.free) continue; const d = Math.hypot(e.x - x, e.z - z); if (e.id !== undefined ? d < 40 && (b.id !== undefined ? b.id === e.id : b.i === e.id % 9973) : d < e.r && !(e.name && e.name !== b.n)) if (e.id !== undefined || d < bd) { best = e; bd = d; if (e.id !== undefined) break; } } return best; };
  world.drawn = (x, z, r) => found.some((e) => e.free && Math.hypot(e.x - x, e.z - z) < r);
  world.landmark = (b, G) => { const e = world.finds(found, b); if (!e) return false; try { e.put(b, G); } catch (x) { console.error('landmark at', e.x, e.z, x); return false; } if (e.rest) { b.q = b.q.slice(e.rest); return false; } return true; };
  world.area = (name) => { if (!areas.has(name)) areas.set(name, import(new URL('./r/' + name + '.js', import.meta.url).href).then((m) => { const { MAT, FAR, LM } = world.kit, V = m.weavers || [], L = (m.landmarks ? m.landmarks({ ...LM.tools, open, toRoad, T, Build, hash, board, ears, clip, M, MAT, FAR, land, surf, skin, solid: (x, z, w, d, yaw) => world.block(x, z, w, d, yaw, 'area-' + name) }) : null) || []; LM.weavers(V); found.push(...L); for (const t of here) t.adopt(L, V); return L; }).catch((e) => { if (!/Failed to fetch|error loading|Importing a module/i.test(String(e))) console.error('landmarks of', name, e); return []; })); return areas.get(name); };

  // ---------- fetching and dropping
  const pieces = [{ id: 'home', dir, home: true, box: HOME, tries: 0 }]; try { const l = await fetch(dir + 'r/tiles.json').then((r) => { if (!r.ok) throw new Error('tiles.json ' + r.status); return r.json(); }); for (const t of l.tiles) pieces.push({ id: t.id, area: t.area, box: t.box, dir: dir + 'r/' + t.id + '/', tries: 0 }); } catch (e) { console.error('the list of pieces', e); }
  const boxes = () => world.boxes.value.forEach((v, i) => { const t = here[i]; if (t) v.set(t.box[0], t.box[1], t.box[2], t.box[3]); else v.set(1e9, 1e9, 1e9, 1e9); });
  const tell = (t, on) => { for (const f of ears_) try { f(t, on); } catch (e) { console.error(t.id, e); } };
  const touching = (a, b) => a[0] <= b[1] && a[1] >= b[0] && a[2] <= b[3] && a[3] >= b[2];
  // the long jobs of putting a piece up are cut into slices with room for the street to be drawn in between
  const slices = (ms, gap) => { let t = performance.now(); return () => (performance.now() - t < ms || world.rush ? null : new Promise((ok) => setTimeout(() => { t = performance.now(); ok(); }, gap))); };
  // the graphics card has everything ready (gate.js), or has had long enough
  world.shown = (ms = 5000) => { const g = (window.STREET || {}).gate; return g && !world.rush ? Promise.race([g.idle(), new Promise((ok) => setTimeout(ok, ms))]) : null; };
  async function bring(p) { p.state = 'coming'; try { const t = await makeAround({ piece: p, world, rd, scene, me, U, M, skin, trees, noise, core, touch, rest: p.home ? slices(14, 0) : slices(touch ? 5 : 8, touch ? 12 : 6) }); await world.shown(); if (p.unwanted) { t.drop(); world.unblock(p.id); p.state = null; p.unwanted = false; return; }
      if (M.hill) M.hill.visible = false; /* the village's own rough hills are only for when there is no country */ p.t = t; here.push(t); last = null; if (found.length) t.adopt(found); world.near.stale(t.box); for (const q of here) if (q !== t && touching(q.box, t.box)) q.edges(); p.group.visible = true; p.state = 'here'; boxes(); tell(t, true); }
    catch (e) { p.state = null; if (p.group) scene.remove(p.group); decks.delete(p.id); world.unblock(p.id); p.tries++; if (e.status === 404 || p.tries > 3) p.state = 'none'; else p.after = performance.now() + 4000 * p.tries ** 2; if (e.status !== 404) console.error('piece ' + p.id, e); } }
  function leave(p) { const t = p.t; p.t = null; p.group = null; p.state = null; here.splice(here.indexOf(t), 1); last = null; tell(t, false); t.drop(); world.unblock(p.id); world.near.stale(t.box); for (const q of here) if (touching(q.box, t.box)) q.edges(); boxes(); }
  // at a car's or a bicycle's pace the ground ahead counts as well as the ground round you, for the next 45 seconds: what the road leads to is asked for first, and is there before you are.
  // One piece at a time, and a second only when it is wanted within 300 m and sooner than the one on its way.
  // [how far off it is now, how soon it is wanted (metres still to go), whether you are heading into it]
  const wanted = (p) => { const d = away(p.box, me.x, me.z), v = Math.hypot(me.vx, me.vz); if (v < 3) return [d, d, false, p]; let u = d * 3, on = false; for (let s = 50; s <= Math.min(600, v * 45); s += 50) { const e = away(p.box, me.x + me.vx / v * s, me.z + me.vz / v * s); if (e < 60) on = true; u = Math.min(u, s + e * 3); } return [d, u, on, p]; };
  const free = (u) => { const C = pieces.filter((q) => q.state === 'coming'); return !C.length || (C.length < 2 && u < 300 && C.every((q) => wanted(q)[1] > u)); };
  let sx = 1e9, sz = 1e9, st = 0; const look = () => { sx = me.x; sz = me.z; st = performance.now(); const L = pieces.map(wanted).sort((a, b) => a[1] - b[1]); for (const [d, u, on, p] of L) { if (p.state === 'here' && d > GONE) leave(p); else if (p.state === 'coming') p.unwanted = d > GONE; else if (!p.state && (d < NEAR || on) && !(p.after > st) && free(u)) bring(p); if (p.area && !areas.has(p.area) && d < NEAR && world.kit && here.length) world.area(p.area); } };

  // the streets of the hand-built centres (centres.js) have their own bins, boxes and lamps
  const made = await fetch(dir + 'r/centres.json').then((r) => (r.ok ? r.json() : {})).catch(() => ({})), handmade = (x, z) => Object.values(made).some(({ street: p = [] }) => { for (let i = 1; i < p.length; i++) { const [a, b] = p[i - 1], u = p[i][0] - a, v = p[i][1] - b, t = clamp(((x - a) * u + (z - b) * v) / (u * u + v * v || 1), 0, 1); if (Math.hypot(x - a - u * t, z - b - v * t) < 14) return true; } return false; });
  const lampAt = (x, z) => { let v = 0; for (const t of here) if (away(t.box, x, z) < 16) v = Math.max(v, t.lampAt(x, z)); return v; }, homeT = () => pieces[0].t, seen = { A: empty }; let last_ = -1;
  const api = { world, here, pieces, heath: world.heath, country: null, get A() { const t = homeT(); return t ? (seen.A = t.A) : seen.A; }, get MAT() { return world.kit && world.kit.MAT; }, get left() { return here.reduce((n, t) => n + t.left, 0) + pieces.filter((p) => p.state === 'coming').length; }, get walls() { return here.flatMap((t) => t.walls); }, get stacks() { const n = here.reduce((k, t) => k + t.stacks.length, 0); if (n !== seen.n || last_ !== here.length) { seen.n = n; last_ = here.length; seen.s = here.flatMap((t) => t.stacks); } return seen.s; }, get ways() { return here.flatMap((t) => t.ways); },
    // told of every piece here now, and of each that comes (true) or goes (false)
    on: (f) => { ears_.add(f); for (const t of here) f(t, true); }, handmade, at, land, surf, room, car, inBox, inCore, onDeck: world.onDeck, block: world.block, lampAt, clear: (x, z) => { const t = at(x, z); return t ? t.gridIn('CL', x, z) / 255 : 0; }, dots: (x, z, to) => { const t = at(x, z); return t ? t.dots(x, z, to) : to.fill(0); }, wild: (x, z) => { const t = near(x, z); return t ? t.wild(x, z) : [0, 0]; }, offHouse: (x, z, far) => { const t = at(x, z); return t ? t.offHouse(x, z, far) : far; }, rideable: (x, z) => { const t = at(x, z); return !!t && t.rideable(x, z); },
    // on a jump: build faster, as nobody is looking; and how far off the nearest thing still to be built is
    hurry: (on) => { world.rush = on; sx = 1e9; }, get rush() { return !!world.rush; }, shown: world.shown, waiting: () => here.reduce((d, t) => Math.min(d, t.next()), pieces.some((p) => p.state === 'coming' && away(p.box, me.x, me.z) < 60) ? 0 : 1e9),
    clock: (h) => { if (world.kit) world.kit.LM.clock(h); }, finish: () => { for (const t of [...here]) t.finish(); world.near.frame(me.x, me.z, true); for (const t of here) t.frame(); },
    // for tests and for jumps: everything near is here and built
    settled: async () => { const t0 = performance.now(); world.rush = true; do { look(); await new Promise((ok) => setTimeout(ok, 30)); } while (performance.now() - t0 < 60000 && pieces.some((p) => p.state === 'coming' || (!p.state && away(p.box, me.x, me.z) < NEAR && !(p.after > performance.now())))); await Promise.all([...areas.values()]); world.rush = false; api.finish(); return here.map((t) => t.id); },
    road: () => { if (core.onStreet(me.x, me.z)) return 'High Street'; let best = null; for (const t of here) if (away(t.box, me.x, me.z) < 9) { const q = t.named(me.x, me.z); if (q && (!best || q.d < best.d)) best = q; } return best ? best.n : ''; },
    nearestRoad: (x, z) => { for (let r = 1; r < 90; r += 1) for (let k = 0; k < 16 + r; k++) { const a = k / (16 + r) * Math.PI * 2, px = x + Math.cos(a) * r, pz = z + Math.sin(a) * r; if (car(px, pz) >= 1.4 && room(px, pz) > .9) return [px, pz]; } return null; },
    frame: () => { if (world.kit) world.kit.lampHead.color.setRGB(1, .9, .76).multiplyScalar(.08 + U.uLamp.value / 2.1 * 7); if (Math.hypot(me.x - sx, me.z - sz) > 12 || performance.now() - st > 1000) look(); world.near.frame(me.x, me.z); let b = null, d = 1e9; for (const t of here) { const e = t.next(); if (e < d) { d = e; b = t; } } if (b) b.work(world.rush ? 40 : touch ? 5 : 8); for (const t of here) t.frame(); } };
  // the street waits for the piece it stands in; the rest follow
  const first = pieces.slice().sort((a, b) => away(a.box, me.x, me.z) - away(b.box, me.x, me.z))[0]; await bring(first); if (!here.length) throw new Error('no ground to stand on'); return api;
}
