// Put in the page before anything of its own runs. It counts and times from outside: nothing in app/ knows it is there.
// speedKit(options) gives the page `window.KIT`, which row.mjs and draws.mjs talk to.
function speedKit({ at, weather, map }) {
  const K = window.KIT = { rows: [], draws: 0 }, now = () => performance.now(), nap = (ms) => new Promise((ok) => setTimeout(ok, ms));
  const round = (v, n = 1) => +v.toFixed(n), mean = (a) => a.reduce((t, v) => t + v, 0) / (a.length || 1);
  const middle = (a) => [...a].sort((p, q) => p - q)[a.length >> 1] || 0; // one long stop, or another program having its turn, does not move it

  // ---------- the weather: the same answer to every question, and no call to the weather service
  const real = window.fetch; window.fetch = (u, o) => { const q = String(u && u.url || u); if (!/open-meteo\.com/.test(q)) return real.call(window, u, o); const H = 36e5, t0 = Math.floor(Date.parse(at) / H) - 72, time = Array.from({ length: 240 }, (_, i) => (t0 + i) * 3600), hourly = { time }; for (const k in weather) hourly[k] = time.map(() => weather[k]); return Promise.resolve(new Response(JSON.stringify({ hourly }), { headers: { 'Content-Type': 'application/json' } })); };
  if (!map) document.addEventListener('DOMContentLoaded', () => { const s = document.createElement('style'); s.textContent = '#mini { visibility: hidden !important; }'; document.head.append(s); });

  // ---------- each picture: when it began, how long the page worked on it, how many draws it took
  const gl = WebGL2RenderingContext.prototype; for (const n of ['drawElements', 'drawArrays', 'drawElementsInstanced', 'drawArraysInstanced']) { const was = gl[n]; gl[n] = function (...a) { K.draws++; return was.apply(this, a); }; }
  const raf = window.requestAnimationFrame.bind(window); let cur = null;
  window.requestAnimationFrame = (f) => raf((t) => { const a = now(), d = K.draws; if (!cur || cur.t !== t) { cur = { t, a, work: 0, draws: 0 }; K.rows.push(cur); } try { f(t); } finally { cur.work += now() - a; cur.draws += K.draws - d; } });
  const beat = () => requestAnimationFrame(beat); requestAnimationFrame(beat); // so that a stop is seen before the page's own loop starts

  // what happened since a moment: pictures a second, work and draws in each, the longest time between two of them
  K.since = (t0, t1 = now()) => { const L = K.rows.filter((r) => r.a >= t0 && r.a <= t1), drawn = L.filter((r) => r.draws), gaps = L.slice(1).map((r, i) => r.a - L[i].a); gaps.push(t1 - (L.length ? L.at(-1).a : t0)); // a stop that is still going on counts
    return { pictures: drawn.length, perSecond: round(drawn.length / (t1 - t0) * 1000), work: round(middle(drawn.map((r) => r.work))), draws: Math.round(mean(drawn.map((r) => r.draws))), mostDraws: Math.max(0, ...drawn.map((r) => r.draws)), freeze: Math.round(Math.max(0, ...gaps)) }; };
  const during = async (f) => { const t0 = now(), r = await f(); return { ...K.since(t0), ...r }; };

  // ---------- standing and going somewhere
  const S = () => window.STREET, turn = (a) => Math.atan2(Math.sin(a), Math.cos(a)), key = (code, on) => window.dispatchEvent(new KeyboardEvent(on ? 'keydown' : 'keyup', { code })), held = new Set();
  const press = (code, on) => { if (held.has(code) !== !!on) { held[on ? 'add' : 'delete'](code); key(code, on); } }, letGo = () => { for (const c of [...held]) press(c, false); };
  const face = (a, b) => Math.atan2(a[0] - b[0], a[1] - b[1]), stand = (p, yaw, pitch = 0) => { const s = S(); Object.assign(s.me, { x: p[0], z: p[1], yaw, pitch, vx: 0, vz: 0 }); s.me.y = s.surf(p[0], p[1]); };
  // a line to follow: how far along it you are, and the point so many metres on
  const line = (P) => { const L = [0]; for (let i = 1; i < P.length; i++) L.push(L[i - 1] + Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1])); return { length: L.at(-1), s: 0, mark: 0, idle: 0, moved: 0,
    at(s) { let i = 1; while (i < P.length - 1 && L[i] < s) i++; const t = Math.min(1, Math.max(0, (s - L[i - 1]) / (L[i] - L[i - 1]))); return [P[i - 1][0] + (P[i][0] - P[i - 1][0]) * t, P[i - 1][1] + (P[i][1] - P[i - 1][1]) * t]; },
    see(x, z) { let best = this.s, bd = 1e9; for (let s = Math.max(0, this.s - 2); s < this.s + 20; s += .5) { const p = this.at(s), d = Math.hypot(p[0] - x, p[1] - z); if (d < bd) { bd = d; best = s; } } this.s = best; return bd; } }; };
  // a car that is held up (the traffic stops in front of it, and no driver here pulls out) is set down 12 m further on, and that is counted
  const steer = (way, car, dt) => { const s = S(), me = s.me, v = car ? s.ride.speed : 0; way.see(me.x, me.z); if (way.s > way.mark + 1) { way.mark = way.s; way.idle = 0; } else if (car && (way.idle += dt) > 1.5 && way.s < way.length - 20) { way.mark = way.s += 12; way.idle = 0; way.moved++; stand(way.at(way.s), face(way.at(way.s), way.at(way.s + 5)), me.pitch); } const to = way.at(way.s + (car ? 5 + v * .45 : 2.5)), e = turn(face([me.x, me.z], to) - me.yaw);
    if (!car) { me.yaw += e; press('KeyW', true); return; }
    const bend = Math.abs(turn(face(way.at(way.s + 8 + v), way.at(way.s + 14 + v)) - me.yaw)), want = bend > .6 ? 6 : bend > .35 ? 9 : 14; press('KeyA', e > .05); press('KeyD', e < -.05); press('KeyW', v < want); press('KeyS', v > want + 2); };

  // everything that arrives after the first picture is in, and nothing near is waiting for the graphics card. Says what was still missing when it gave up
  const missing = () => { const s = S(); if (!s) return ['the street']; const L = ['around', 'race', 'routes', 'pitches', 'map', 'play'].filter((n) => !s[n]); if (!L.length && s.around.waiting() < 150) /* metres to the nearest piece that is not here */ L.push('pieces of the map'); if (!L.length && s.gate && s.gate.near(s.me.x, s.me.z, 60)) L.push('the graphics card'); return L; };
  K.arrived = async (most) => { const t0 = now(); let L; while ((L = missing()).length && now() - t0 < most) await nap(200); return { seconds: round((now() - t0) / 1000), missing: L, gate: S().gate ? S().gate.near(S().me.x, S().me.z, 60) : 0 }; };
  K.start = async (P, kind) => { S().ride.set('walk'); stand(P[0], face(P[0], P[1])); K.way = line(P); K.car = kind === 'car'; K.asked = now(); if (K.car) S().ride.set('car'); await nap(0); return S().ride.kind || kind; };
  K.seen = async () => { while (!S().ride.there && now() - K.asked < 30000) await nap(30); return Math.round(now() - K.asked); };
  // along the way in real time, as the page runs it
  K.go = (ms) => during(async () => { const t0 = now(), from = K.way.s, sets = K.way.moved; let was = t0, turns = 0, up = 0; const by = {}; while (now() - t0 < ms && K.way.s < K.way.length - 3) { const t = now(); steer(K.way, K.car, (t - was) / 1000); was = t; turns++; const m = S().map; if (m && m.by === null && m.box) up++; else if (m) by[m.by] = (by[m.by] || 0) + 1; await new Promise((ok) => raf(ok)); } letGo(); return { metres: Math.round(K.way.s - from), setDown: K.way.moved - sets, mapUp: round(up / turns, 2), mapHiddenBy: by, seconds: round((now() - t0) / 1000) }; });
  // one step alone, drawing nothing: taken twenty at a time because the clock is coarse, and the middle one given
  K.step = async (n) => { const took = []; for (let i = 0; i < n / 20 && K.way.s < K.way.length - 20; i++) { steer(K.way, K.car, 1 / 3); const t = now(); for (let j = 0; j < 20; j++) S().step(1 / 60); took.push((now() - t) / 20); if (i % 5 === 4) await nap(0); } letGo(); return { ms: round(middle(took), 3), worst: round(Math.max(...took), 2), steps: took.length * 20 }; };

  // ---------- where a picture's time goes: the same stand, with parts of the drawing left out in turn
  // Each is taken several times, turn about, and the quietest turn is the one given: a busy computer can only make it slower.
  // all: as it is. half: every other thing left out. none: everything is got ready for drawing and nothing is drawn. off: the drawing is not even begun. small: all the draws, on a sixteenth of the dots
  K.parts = async (P, yaw, turns, ms) => { const rd = S().rd, one = rd.renderBufferDirect, whole = rd.render, ratio = rd.getPixelRatio(), size = (r) => { rd.setPixelRatio(r); rd.setSize(innerWidth, innerHeight, false); }, got = { all: [], small: [], half: [], none: [], off: [] };
    stand(P, yaw); await nap(1500);
    try { for (let n = 0; n < turns; n++) for (const k of n % 2 ? Object.keys(got).reverse() : Object.keys(got)) { rd.renderBufferDirect = k === 'none' ? () => {} : k === 'half' ? function (cam, scene, g, mat, o, part) { if (o.id % 2) one.call(this, cam, scene, g, mat, o, part); } : one; rd.render = k === 'off' ? () => {} : whole; if (k === 'small') size(ratio / 4); await nap(350); const t0 = now(), from = K.rows.length; await nap(ms); const L = K.rows.slice(from), t = now() - t0; got[k].push([middle(L.map((r) => r.work)), L.length / t * 1000, mean(L.map((r) => r.draws))]); if (k === 'small') size(ratio); } } finally { rd.renderBufferDirect = one; rd.render = whole; size(ratio); }
    return Object.fromEntries(Object.entries(got).map(([k, L]) => [k, { work: round(Math.min(...L.map((v) => v[0]))), perSecond: round(Math.max(...L.map((v) => v[1]))), draws: Math.round(mean(L.map((v) => v[2]))), each: L.map((v) => round(v[0])) }])); };

  // how long the page stops to read a file of the map, without the download
  K.reading = async (url) => { const text = await (await real.call(window, url)).text(), T = []; for (let i = 0; i < 5; i++) { const t = now(); JSON.parse(text); T.push(now() - t); } return { url, mb: round(text.length / 1e6, 2), ms: round(Math.min(...T)) }; };
  K.map = () => ({ ms: round(S().map.cost, 2) });
  // a fixed sum, so that a busy computer shows: the same work on the same computer should always take the same time
  K.yard = () => { const T = []; for (let n = 0; n < 9; n++) { const t = now(); let v = 1; for (let i = 0; i < 3e6; i++) v = Math.sqrt(v + i); T.push(now() - t + (v < 0 ? 1 : 0)); } return round(middle(T)); };
  K.sky = () => ({ label: document.getElementById('wx').textContent, wet: round(S().U.uWet.value, 2), sun: S().info.deg });
  K.card = () => { const g = S().rd.getContext(), x = g.getExtension('WEBGL_debug_renderer_info'); return x ? g.getParameter(x.UNMASKED_RENDERER_WEBGL) : 'not said'; };
  K.held = () => { const m = S().rd.info.memory; return { shapes: m.geometries, textures: m.textures, programs: S().rd.info.programs.length, dots: S().rd.domElement.width + 'x' + S().rd.domElement.height }; };

  // ---------- who put it there: the file whose code added each thing to the scene. Only for draws.mjs, since it slows the loading
  K.mark = async (lib) => { const T = await import(lib); let base = T.Mesh.prototype; while (!Object.prototype.hasOwnProperty.call(base, 'add')) base = Object.getPrototypeOf(base); const was = base.add, WHO = K.who = new WeakMap(); K.marked = S() ? 'too late' : 'in time';
    base.add = function (...L) { const own = (new Error().stack || '').split('\n').map((l) => (l.match(/\/street\/([a-z]+\.js)[^:]*:/i) || [])[1]).filter((f) => f && !/^(gate|build|pack)\.js$/.test(f))[0]; for (const o of L) if (o && !WHO.has(o)) WHO.set(o, own || 'street.js'); return was.apply(this, L); }; };
  K.census = async (P, yaw) => { const s = S(), rd = s.rd, one = rd.renderBufferDirect, got = new Map(), model = new Map(Object.entries(s.M || {}).map(([n, o]) => [o, n])); stand(P, yaw); await nap(1800); let pictures = 0, each = 0;
    rd.renderBufferDirect = function (cam, scene, g, mat, o, range) { const d = K.draws, r = one.call(this, cam, scene, g, mat, o, range), n = K.draws - d; if (!n) return r; const pass = scene === null ? 'shadow' : cam === s.cam ? 'picture' : 'mirror'; let who = null, part = null; for (let q = o; q; q = q.parent) { if (model.has(q)) { who = 'the modelled street'; part = model.get(q); break; } who ||= K.who.get(q); }
      const k = pass + '|' + (who || '?'), e = got.get(k) || got.set(k, { pass, who: who || '?', draws: 0, things: new Set(), parts: {}, looks: new Set(), triangles: 0 }).get(k); e.draws += n; if (part) e.parts[part] = (e.parts[part] || 0) + n; e.things.add(o); e.looks.add(mat); e.triangles += (g.index ? g.index.count : g.attributes.position ? g.attributes.position.count : 0) / 3 * (o.isInstancedMesh ? o.count : 1); return r; };
    try { const from = K.rows.length; rd.shadowMap.needsUpdate = true; while (K.rows.filter((r, i) => i >= from && r.draws).length < 20) await nap(30); pictures = K.rows.filter((r, i) => i >= from && r.draws).length; each = Math.round(mean(K.rows.slice(from).filter((r) => r.draws).map((r) => r.draws))); } finally { rd.renderBufferDirect = one; }
    return { pictures, each, groups: [...got.values()].map((e) => ({ pass: e.pass, who: e.who, draws: round(e.draws / pictures), things: e.things.size, looks: e.looks.size, parts: Object.fromEntries(Object.entries(e.parts).map(([k, v]) => [k, round(v / pictures)])), triangles: Math.round(e.triangles / pictures) })) }; };
}
