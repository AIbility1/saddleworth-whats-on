// Ways to get about that are quicker than running: a bike, a stand-on electric scooter and a car.
// On the bike and the scooter you see the handlebars. The car is a supercar seen from behind, made to be fun and easy: see drive(). It keeps to the roads; the other two go wherever you can walk.
import * as T from './lib/three.street.js';
import { makeHero } from './cars.js';
const $ = (i) => document.getElementById(i), clamp = (v, a, b) => Math.min(b, Math.max(a, v)), lerp = (a, b, t) => a + (b - a) * t, smooth = (a, b, v) => { const t = clamp((v - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); }, V = (x, y, z) => new T.Vector3(x, y, z);
// top: fastest, metres a second · acc: how briskly it gets there · back: fastest in reverse · turn: sharpest turn, radians a second · grip: sideways pull before it runs wide
// eye: how high you sit or stand · side: how far right of the middle · tilt: how far it leans · clear: how close people may come before they step out of view
export const RIDES = {
  walk: { icon: '🚶', name: 'Walk' },
  bike: { icon: '🚲', name: 'Bike', top: 9.4, acc: 3.2, back: 1.2, turn: 1.7, grip: 6.5, eye: 1.66, side: 0, tilt: .16, rad: .42, clear: 1.3 },
  scooter: { icon: '🛴', name: 'Scooter', top: 8, acc: 3.6, back: 1.2, turn: 1.9, grip: 6, eye: 1.8, side: 0, tilt: .1, rad: .4, clear: 1.3 },
  car: { icon: '🏎️', name: 'Supercar', top: 27, acc: 11, back: 6, turn: 2, grip: 17, rad: 1, clear: 3 },
};

// ---------- shapes: everything is a sheet bent into place, u along it and v around it
function sheet(nu, nv, f) {
  const p = [], ix = []; for (let i = 0; i <= nu; i++) for (let j = 0; j <= nv; j++) { const q = f(i / nu, j / nv); p.push(q.x, q.y, q.z); }
  for (let i = 0; i < nu; i++) for (let j = 0; j < nv; j++) { const a = i * (nv + 1) + j, b = a + nv + 1; ix.push(a, b, a + 1, b, b + 1, a + 1); }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(new Float32Array(p), 3)); g.setIndex(ix); g.computeVertexNormals(); return g;
}
function curve(P) { const n = P.length - 1; return (t) => { const f = clamp(t, 0, 1) * n, i = Math.min(n - 1, Math.floor(f)), u = f - i, a = P[Math.max(0, i - 1)], b = P[i], c = P[i + 1], d = P[Math.min(n, i + 2)], k = (q) => .5 * (2 * b[q] + (c[q] - a[q]) * u + (2 * a[q] - 5 * b[q] + 4 * c[q] - d[q]) * u * u + (3 * b[q] - a[q] - 3 * c[q] + d[q]) * u * u * u); return V(k('x'), k('y'), k('z')); }; }
// a round bar along the points; r may change along it, and the ends are closed off
function bar(P, r, n = 10, seg = 8) {
  const at = curve(P.map((q) => V(...q))), rad = typeof r === 'function' ? r : () => r, N = (P.length - 1) * seg + 2, t = V(0, 0, 0), a = V(0, 0, 0), b = V(0, 0, 0), up = V(0, 0, 0);
  return sheet(N, n, (u, v) => { const w = clamp((u * N - 1) / (N - 2), 0, 1), end = u === 0 || u === 1; t.copy(at(Math.min(1, w + .01))).sub(at(Math.max(0, w - .01))).normalize(); up.set(0, 1, 0); if (Math.abs(t.y) > .9) up.set(0, 0, 1); a.crossVectors(t, up).normalize(); b.crossVectors(a, t); const h = v * Math.PI * 2, R = end ? 0 : rad(w); return at(w).addScaledVector(a, Math.cos(h) * R).addScaledVector(b, Math.sin(h) * R); });
}
const ring = (R, r, n = 40, m = 10, sq = 1) => sheet(n, m, (u, v) => { const a = u * Math.PI * 2, b = -v * Math.PI * 2, q = R + Math.cos(b) * r; return V(Math.sin(b) * r * sq, Math.sin(a) * q, Math.cos(a) * q); }); // stands upright, rolling along z

function paint(U) {
  const all = [], m = (c, rough, metal = 0, o = {}) => { const k = new T.MeshStandardMaterial({ color: c, roughness: rough, metalness: metal, side: T.DoubleSide, ...o }); if (!o.emissive) { k.emissive = new T.Color(c); all.push(k); } return k; };
  // the street lamps are baked into the street, so what you ride picks up a little of their light here
  m.U = U; return { m, light: (k = 1) => { for (const q of all) q.emissiveIntensity = .015 + .16 * k * U.uLamp.value; } };
}
const add = (g, geo, mat, x = 0, y = 0, z = 0) => { const o = new T.Mesh(geo, mat); o.position.set(x, y, z); o.frustumCulled = false; g.add(o); return o; };

function hands(front, half, y, z, m) { // gloves round the grips, and sleeves coming back towards you
  const glove = m(0x111317, .88), sleeve = m(0x16273a, .95);
  for (const s of [-1, 1]) {
    add(front, bar([[s * (half - .115), y + .004, z + .012], [s * (half - .06), y + .012, z + .016], [s * (half - .012), y + .004, z + .014]], (w) => .034 + .012 * Math.sin(w * Math.PI), 12), glove);
    for (let i = 0; i < 4; i++) { const x = s * (half - .1 + i * .026); add(front, bar([[x, y + .032, z + .012], [x, y + .026, z - .026], [x, y - .012, z - .036], [x, y - .03, z - .012]], .0125, 8, 5), glove); }
    add(front, bar([[s * (half - .112), y + .02, z + .02], [s * (half - .13), y - .006, z - .016], [s * (half - .118), y - .026, z - .026]], .0125, 8, 5), glove);
    add(front, bar([[s * (half - .06), y + .005, z + .045], [s * (half - .035), y - .03, z + .2], [s * (half - .02), y - .1, z + .52]], (w) => .034 + .022 * w, 12), sleeve);
  }
}
function wheel(R, tyre, m, spokes) {
  const g = new T.Group(), rubber = m(0x17181a, .92), rim = m(0xaeb4ba, .35, .8); add(g, ring(R - tyre, tyre, 48, 10), rubber); add(g, ring(R - tyre * 2.1, tyre * .42, 48, 8, 1.5), rim);
  if (spokes) { const st = m(0xc9ced3, .3, .85); for (let i = 0; i < 24; i++) { const a = i / 24 * Math.PI * 2, b = a + (i % 2 ? .28 : -.28), s = i % 4 < 2 ? .025 : -.025, q = R - tyre * 2.2; add(g, bar([[s, Math.sin(b) * .025, Math.cos(b) * .025], [0, Math.sin(a) * q, Math.cos(a) * q]], .0016, 4, 1), st); } add(g, bar([[-.045, 0, 0], [.045, 0, 0]], .02, 10, 2), rim); }
  else { const hub = m(0x33373c, .5, .5); add(g, bar([[-.03, 0, 0], [.03, 0, 0]], R - tyre * 2, 24, 2), hub); }
  return g;
}
function bike(m) {
  const g = new T.Group(), front = new T.Group(), y = 1.17, z = -.93, frame = m(0x0b3b30, .35, .2), black = m(0x1d1f22, .55, .2), rubber = m(0x141517, .95), alloy = m(0xb9bfc4, .3, .85), cable = m(0x101113, .6);
  const H = .345; add(front, bar([[-H, y, z + .035], [-.2, y - .002, z + .01], [-.06, y - .02, z - .012], [.06, y - .02, z - .012], [.2, y - .002, z + .01], [H, y, z + .035]], .0135, 12), black);
  for (const s of [-1, 1]) {
    add(front, bar([[s * (H - .125), y, z + .028], [s * (H + .006), y, z + .036]], (w) => .0178 + .0016 * Math.sin(w * 60), 12, 30), rubber);
    add(front, bar([[s * (H - .15), y - .008, z + .012], [s * (H - .135), y - .012, z - .04], [s * (H - .07), y - .018, z - .062], [s * (H - .015), y - .02, z - .05]], .0062, 8), alloy);
    add(front, bar([[s * (H - .165), y - .004, z + .02], [s * (H - .14), y - .006, z + .02]], .023, 12, 2), black);
    add(front, bar([[s * (H - .16), y - .012, z - .01], [s * .13, y + .01, z - .13], [s * .05, y - .12, z - .17], [s * .03, y - .34, z - .12]], .0034, 6), cable);
  }
  add(front, bar([[0, y - .02, z - .012], [0, y - .03, z + .06], [0, y - .06, z + .085]], .021, 12), black); add(front, bar([[0, y - .035, z + .088], [0, y - .3, z + .02]], .024, 12), frame); add(front, bar([[0, y - .022, z + .09], [0, y - .036, z + .088]], .026, 14, 2), alloy);
  const bell = sheet(10, 16, (u, v) => { const a = u * 1.45, b = v * Math.PI * 2; return V(-.105 + Math.sin(a) * Math.cos(b) * .024, y + .018 + Math.cos(a) * .02, z + .002 + Math.sin(a) * Math.sin(b) * .024); }); add(front, bell, alloy);
  for (const s of [-1, 1]) add(front, bar([[s * .02, y - .3, z + .015], [s * .055, y - .37, z - .02], [s * .055, .36, z - .12]], .0145, 10), frame);
  const w = wheel(.345, .021, m, true); w.position.set(0, .345, z - .13); front.add(w); hands(front, H, y, z + .034, m);
  const gd = add(front, sheet(26, 6, (u, v) => { const a = 1.0 + u * 1.75, b = (v - .5) * 2, R = .385 - b * b * .012; return V(b * .028, .345 + Math.sin(a) * R, z - .13 - Math.cos(a) * -R); }), black); gd.renderOrder = 0;
  g.add(front); add(g, bar([[0, y - .16, z + .05], [0, y - .34, z + .5], [0, y - .4, z + .85]], .02, 12), frame); add(g, bar([[0, y - .3, z + .03], [0, .34, z + .62]], .023, 12), frame);
  return { g, front, wheels: [[w, .345]], pivot: V(0, 0, z), max: .5 };
}
function scooter(m) {
  const g = new T.Group(), front = new T.Group(), y = 1.27, z = -.9, dark = m(0x22252a, .42, .45), rubber = m(0x131416, .95), red = m(0xc2452b, .5), alloy = m(0x9ba1a7, .35, .8), H = .285;
  add(front, bar([[-H, y - .004, z + .03], [-.12, y, z + .004], [.12, y, z + .004], [H, y - .004, z + .03]], .0165, 12), dark);
  for (const s of [-1, 1]) { add(front, bar([[s * (H - .115), y - .002, z + .022], [s * (H + .008), y - .004, z + .031]], (w) => .0205 + .0014 * Math.sin(w * 70), 12, 34), rubber); }
  add(front, bar([[-(H - .13), y - .006, z + .01], [-(H - .115), y - .012, z - .038], [-(H - .03), y - .02, z - .048]], .0066, 8), alloy); add(front, bar([[H - .132, y - .012, z + .034], [H - .1, y - .022, z + .046]], .011, 10), red);
  add(front, bar([[0, y - .004, z], [0, y - .1, z + .004], [0, .3, z - .085]], (w) => .027 + .005 * w, 14), dark); add(front, bar([[0, .335, z - .083], [0, .305, z - .086]], .041, 14, 2), red);
  // the little screen between the grips shows your real speed here
  const cv = document.createElement('canvas'); cv.width = 128; cv.height = 96; const cx = cv.getContext('2d'), tx = new T.CanvasTexture(cv); tx.colorSpace = T.SRGBColorSpace;
  add(front, sheet(8, 24, (u, v) => { const a = v * Math.PI * 2, sq = (q) => Math.sign(q) * Math.pow(Math.abs(q), .5), e = Math.min(1, u * 3) * (u > .85 ? (1 - u) / .15 : 1); return V(sq(Math.cos(a)) * .05 * e, y + .012 + u * .026 + sq(Math.sin(a)) * .012 * e * .6, z + .012 - sq(Math.sin(a)) * .034 * e); }), dark);
  const scr = add(front, new T.PlaneGeometry(.082, .056), new T.MeshBasicMaterial({ map: tx, toneMapped: false }), 0, y + .043, z + .014); scr.rotation.x = -.95;
  const lamp = add(front, new T.SphereGeometry(.024, 14, 10), m(0xf4f1e6, .25, 0, { emissive: new T.Color(0xfff2d0), emissiveIntensity: .8 }), 0, y - .075, z - .026); lamp.scale.z = .7;
  const w = wheel(.125, .03, m, false); w.position.set(0, .125, z - .1); front.add(w); for (const s of [-1, 1]) add(front, bar([[s * .03, .3, z - .088], [s * .052, .24, z - .094], [s * .052, .125, z - .1]], .012, 8), dark);
  add(front, sheet(16, 6, (u, v) => { const a = .5 + u * 1.9, b = (v - .5) * 2; return V(b * .036, .125 + Math.sin(a) * .15, z - .1 + Math.cos(a) * .15); }), dark); hands(front, H, y, z + .03, m); g.add(front);
  add(g, sheet(20, 16, (u, v) => { const a = v * Math.PI * 2, sq = (q) => Math.sign(q) * Math.pow(Math.abs(q), .35), e = Math.min(1, u * 8, (1 - u) * 8); return V(sq(Math.cos(a)) * .085 * e, .155 + sq(Math.sin(a)) * .022, z + .04 + u * .72); }), rubber);
  let last = -1; const show = (mph) => { if (mph === last) return; last = mph; cx.fillStyle = '#0b0e12'; cx.fillRect(0, 0, 128, 96); cx.fillStyle = '#eaf6ff'; cx.textAlign = 'center'; cx.font = '700 62px system-ui, sans-serif'; cx.fillText(mph, 64, 60); cx.font = '600 20px system-ui, sans-serif'; cx.fillStyle = '#8fd0b0'; cx.fillText('mph', 64, 84); tx.needsUpdate = true; }; show(0);
  return { g, front, wheels: [[w, .125]], pivot: V(0, 0, z), max: .45, show };
}
// The car wears the colour chosen in the finds panel. finds.js says so with the event swo-paint, once when it is ready and at each choice; the car may be fetched before or after
let coat = '#b50d14'; const dress = (h) => { h.o.setColorAt(0, new T.Color(coat)); h.o.instanceColor.needsUpdate = true; return h; }, hero = (U) => (car.file ||= makeHero(U, matchMedia('(pointer: coarse)').matches).then(dress));
if (typeof addEventListener !== 'undefined') addEventListener('swo-paint', (e) => { coat = e.detail ? e.detail.hex : '#b50d14'; if (car.file) car.file.then((h) => h && dress(h)); });
// the supercar, and the soft dark patch under it. It is fetched the first time it is wanted
function car(m) {
  const g = new T.Group(), cv = document.createElement('canvas'); cv.width = 32; cv.height = 64; const q = cv.getContext('2d'); for (let i = 0; i < 15; i++) { q.fillStyle = 'rgba(0,0,0,.13)'; q.beginPath(); q.roundRect(i * .62 + .5, i * .72 + .5, 31 - i * 1.24, 63 - i * 1.44, 9); q.fill(); }
  const under = new T.Mesh(new T.PlaneGeometry(2.5, 5), new T.MeshBasicMaterial({ map: new T.CanvasTexture(cv), transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -20 })); under.rotation.order = 'YXZ'; under.renderOrder = 1; g.add(under);
  // the pool of light its headlamps throw on the road
  const bc = document.createElement('canvas'); bc.width = 64; bc.height = 128; const b2 = bc.getContext('2d'), im = b2.createImageData(64, 128); for (let j = 0; j < 128; j++) for (let i = 0; i < 64; i++) { const t = 1 - j / 127, w = .22 + .75 * t, e = (o) => Math.max(0, 1 - (((i - 31.5) / 32 - o * (.18 + .12 * t)) / (w * .62)) ** 2), p = Math.max(e(-1), e(1)) ** 1.4 * Math.min(1, t * 9) * (1 - t) ** 1.25, k = (j * 64 + i) * 4; im.data[k] = 255 * p; im.data[k + 1] = 238 * p; im.data[k + 2] = 200 * p; im.data[k + 3] = 255; } b2.putImageData(im, 0, 0);
  const beam = new T.Mesh(new T.PlaneGeometry(1, 1, 1, 10), new T.MeshBasicMaterial({ map: new T.CanvasTexture(bc), transparent: true, depthWrite: false, side: T.DoubleSide, blending: T.AdditiveBlending, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -30, toneMapped: false })); beam.frustumCulled = false; beam.renderOrder = 2; beam.visible = false; g.add(beam);
  const M = { g, wheels: [], hero: null, under, beam }; hero(m.U).then((h) => { M.hero = h; g.add(h.o); }).catch((e) => { car.file = null; M.failed = true; console.error('supercar', e); }); return M;
}
const BUILD = { bike, scooter, car };

export function makeRides({ scene, cam, me, U, room: room0, surf: surf0, yc, kerbs, onStreet, walk: WK, ground, noCar, mouth, beyond, onChange, shown = () => true }) {
  let kind = 'walk', now = RIDES.walk, model = null, v = 0, steer = 0, lean = 0, slope = 0, look = 0, held = false, shut = false; const made = {}, P = paint(U);
  // ramps, flight, closed roads and races come after the first picture (jumps.js, race.js) and are asked here: how far the edge of the road is, what is in the way, how high the ground is.
  // Until they come, and wherever they have nothing to say, everything is as it was
  let G = null; const X = {}; const room = (x, z) => (G ? G.room(x, z, room0(x, z)) : room0(x, z)), surf = (x, z) => (G ? G.surf(x, z, surf0(x, z)) : surf0(x, z)), road = (x, z) => (G ? G.road(x, z, road0(x, z)) : road0(x, z));

  // ---------- where a car may go: road wide enough for it, joined to the main street
  let DF = null, knew = false; const NX = WK.nx, NZ = WK.ny, S = WK.s, cell = (x, z) => [Math.round((x - WK.x0) / S), Math.round((z - WK.z0) / S)];
  const cross = new Uint8Array(NX * NZ); /* pavement a car may drive over but is never parked on */
  function roads() {
    const im = ground.map((g) => { const c = document.createElement('canvas'); c.width = NX; c.height = NZ; const x = c.getContext('2d', { willReadFrequently: true }); x.drawImage(g.image, 0, 0, NX, NZ); return x.getImageData(0, 0, NX, NZ).data; });
    const X = (i) => WK.x0 + i * S, Z = (j) => WK.z0 + j * S, tar = new Uint8Array(NX * NZ), main = new Uint8Array(NX * NZ), far = 4;
    for (let j = 0; j < NZ; j++) for (let i = 0; i < NX; i++) { const x = X(i), z = Z(j), k = j * NX + i; if (onStreet(x, z)) { const o = z - yc(x), q = kerbs(x); main[k] = tar[k] = o > q[0] && o < q[1] ? 1 : 0; } else tar[k] = im[0][k * 4] + im[1][k * 4] > 128 ? 1 : 0; }
    // where a side road meets the pavement of the main street, the kerb is dropped and a car may cross
    for (let i = 1; i < NX - 1; i++) { const x = X(i), q = kerbs(x), m = yc(x); for (const [from, to, dir] of [[q[0], q[2] - 4, -1], [q[1], q[3] + 4, 1]]) { const run = []; for (let o = from; dir < 0 ? o > to : o < to; o += dir * S) { const j = Math.round((m + o - WK.z0) / S), k = j * NX + i; if (j < 1 || j >= NZ - 1) break; if (!onStreet(x, Z(j)) && tar[k]) { for (const n of run) tar[n] = cross[n] = 1; break; } run.push(k); } } }
    if (mouth) for (let j = 1; j < NZ - 1; j++) for (let i = 1; i < NX - 1; i++) { const k = j * NX + i; if (!tar[k] && mouth(X(i), Z(j))) tar[k] = cross[k] = 1; } // side roads run straight in
    // a side street that the country drives and the village's own ground does not show as tarmac (setts, a patch): the map's line of it is a road here too
    const out = beyond && beyond(), net = out && out.A && out.A.roads || [], cells = (r, w, f) => { for (let n = 2; n < r.p.length; n += 2) { const a = r.p[n - 2], b = r.p[n - 1], u = r.p[n] - a, e = r.p[n + 1] - b, L = u * u + e * e || 1, i0 = Math.max(1, Math.floor((Math.min(a, a + u) - w - WK.x0) / S)), i1 = Math.min(NX - 2, Math.ceil((Math.max(a, a + u) + w - WK.x0) / S)), j0 = Math.max(1, Math.floor((Math.min(b, b + e) - w - WK.z0) / S)), j1 = Math.min(NZ - 2, Math.ceil((Math.max(b, b + e) + w - WK.z0) / S)); for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) { const x = X(i), z = Z(j), t = clamp(((x - a) * u + (z - b) * e) / L, 0, 1); if (Math.hypot(x - a - u * t, z - b - e * t) <= w) f(j * NX + i, x, z); } } };
    knew = !!net.length; for (const r of net) { if (r.w < 2 || /foot|path|steps|track|cycle|bridle|pedes/.test(r.k)) continue; let all = 0, gap = 0; cells(r, .3, (k, x, z) => { if (!onStreet(x, z)) { all++; if (!tar[k]) gap++; } }); if (gap > 12 && gap > all * .15) cells(r, r.w - .3, (k, x, z) => { if (!onStreet(x, z)) tar[k] = 1; }); }
    const ok = (k, i, j) => tar[k] && room0(X(i), Z(j)) > .5 && i && j && i < NX - 1 && j < NZ - 1 && (main[k] || !noCar.some(([a, b, c, e]) => X(i) > a && X(i) < b && Z(j) > c && Z(j) < e));
    const spread = (d) => { const D1 = S, D2 = S * Math.SQRT2; for (let j = 1; j < NZ; j++) for (let i = 1; i < NX - 1; i++) { const k = j * NX + i; d[k] = Math.min(d[k], d[k - 1] + D1, d[k - NX] + D1, d[k - NX - 1] + D2, d[k - NX + 1] + D2); } for (let j = NZ - 2; j >= 0; j--) for (let i = NX - 2; i > 0; i--) { const k = j * NX + i; d[k] = Math.min(d[k], d[k + 1] + D1, d[k + NX] + D1, d[k + NX + 1] + D2, d[k + NX - 1] + D2); } return d; };
    const d = new Float32Array(NX * NZ); for (let j = 0; j < NZ; j++) for (let i = 0; i < NX; i++) { const k = j * NX + i; d[k] = ok(k, i, j) ? far : 0; } spread(d);
    // footpaths are tarmac too: leave out anything too narrow for a road, except the main street itself
    const wide = new Float32Array(NX * NZ).fill(9); for (let k = 0; k < d.length; k++) if (d[k] >= 1.5 || (main[k] && d[k] >= 1)) wide[k] = 0; spread(wide); for (let k = 0; k < d.length; k++) d[k] = wide[k] < 1.6 && d[k] ? far : 0; spread(d);
    const seen = new Uint8Array(NX * NZ), q = []; for (let k = 0; k < d.length; k++) if (main[k] && d[k] >= 1.2) { seen[k] = 1; q.push(k); }
    // a street may also be joined to the rest only from outside
    if (out) for (let j = 0; j < NZ; j++) for (let i = 0; i < NX; i++) { const l = Math.min(i, j, NX - 1 - i, NZ - 1 - j) * S; if (l < 5 || l > 6) { if (l > 6 && i < NX / 2) i = NX - 1 - i; continue; } const k = j * NX + i; if (!seen[k] && d[k] >= 1 && out.car(X(i) + (i * S <= 6 ? -1.5 : i > NX - 1 - 6 / S ? 1.5 : 0), Z(j) + (j * S <= 6 ? -1.5 : j > NZ - 1 - 6 / S ? 1.5 : 0)) >= 1) { seen[k] = 1; q.push(k); } }
    while (q.length) { const k = q.pop(); for (const n of [k - 1, k + 1, k - NX, k + NX]) if (!seen[n] && d[n] >= 1) { seen[n] = 1; q.push(n); } }
    for (let k = 0; k < d.length; k++) if (d[k] >= 1 && !seen[k]) d[k] = 0; DF = d;
  }
  const inner = (x, z) => x > WK.x0 + 5 && x < WK.x0 + (NX - 1) * S - 5 && z > WK.z0 + 5 && z < WK.z0 + (NZ - 1) * S - 5;
  const road0 = (x, z) => { const o = beyond && beyond(); if (o && !inner(x, z)) return o.car(x, z); if (!knew && o && o.A && o.A.roads.length) roads(); /* the country has come since */ const u = clamp((x - WK.x0) / S, 0, NX - 1.001), w = clamp((z - WK.z0) / S, 0, NZ - 1.001), i = Math.floor(u), j = Math.floor(w), a = u - i, b = w - j, k = j * NX + i; return (DF[k] * (1 - a) + DF[k + 1] * a) * (1 - b) + (DF[k + NX] * (1 - a) + DF[k + NX + 1] * a) * b; };
  function nearest(x, z) { const o = beyond && beyond(); if (o && !inner(x, z)) return o.nearestRoad(x, z); let best = null, bd = 1e9; const [a, b] = cell(x, z), R = 90; for (let j = Math.max(1, b - R); j < Math.min(NZ - 1, b + R); j++) for (let i = Math.max(1, a - R); i < Math.min(NX - 1, a + R); i++) { if (DF[j * NX + i] < 1.5 || cross[j * NX + i]) continue; const d = (i - a) ** 2 + (j - b) ** 2; if (d < bd) { bd = d; best = [WK.x0 + i * S, WK.z0 + j * S]; } } return best; }
  const clearRun = (x, z, yaw, F, r) => { let n = 0; for (; n < 40; n++) if (F(x - Math.sin(yaw) * n, z - Math.cos(yaw) * n) < r) break; return n; };

  // glide along an edge instead of stopping dead at it
  function ease(F, r, x, z) { for (let n = 0; n < 4; n++) { const c = F(x, z); if (c >= r) return [x, z]; const e = .4, gx = F(x + e, z) - F(x - e, z), gz = F(x, z + e) - F(x, z - e), l = Math.hypot(gx, gz); if (l < .02) break; x += gx / l * (r - c + .01); z += gz / l * (r - c + .01); } return F(x, z) >= r - .07 ? [x, z] : null; }

  function set(k) { U.uHeadK.value = 0; if (cam.userData.fov && cam.fov !== cam.userData.fov) { cam.fov = cam.userData.fov; cam.updateProjectionMatrix(); }
    if (!RIDES[k] || k === kind) return kind; if (X[k] && !X[k].enter()) return kind; if (X[kind]) X[kind].leave(k); if (model) model.g.visible = false; kind = k; now = RIDES[k]; line = null; v = steer = lean = look = 0; me.vx = me.vz = 0; me.clear = now.clear || .75; model = null;
    if (made[k] && made[k].failed) delete made[k]; /* it would not load last time: ask again */
    if (k !== 'walk') { model = made[k] ||= X[k] ? X[k].model(P.m) : BUILD[k](P.m); if (!model.g.parent) scene.add(model.g); model.g.visible = true; me.pitch = k === 'car' || X[k] ? -.03 : -.1; }
    if (k === 'car') { if (!DF) roads(); const [ci, cj] = cell(me.x, me.z); if (road(me.x, me.z) < 1.2 || (inner(me.x, me.z) && cross[Math.round(cj) * NX + Math.round(ci)])) { const p = nearest(me.x, me.z); if (p) [me.x, me.z] = p; else { onChange(kind = 'walk', now = RIDES.walk); model.g.visible = false; model = null; me.clear = .75; return kind; } }
      // point it along the road: the way you were already facing if the road goes there, otherwise the nearest way that does
      let best = me.yaw, most = -1e9; for (let i = -18; i <= 18; i++) { const h = me.yaw + i * Math.PI / 18; let d = 0; while (d < 30 && road(me.x - Math.sin(h) * d, me.z - Math.cos(h) * d) >= 1) d += .5; const n = d - Math.abs(i) * (d < 10 ? .2 : .55) - (d < 10 ? 20 : 0); if (n > most) { most = n; best = h; } } me.yaw = best;
      // and on the left
      const lx = -Math.cos(best), lz = Math.sin(best), to = (g) => { let d = 0; while (d < 12 && road(me.x + lx * g * d, me.z + lz * g * d) >= 1) d += .25; return d; }, L = to(1), W = L + to(-1); if (W > 3 && W < 12) { for (const share of [.2, .3, .4, .5]) { const m = L - W * share, x = me.x + lx * m, z = me.z + lz * m; if (clearRun(x, z, best, road, 1.3) >= Math.min(20, clearRun(me.x, me.z, best, road, 1))) { me.x = x; me.z = z; break; } } } }
    me.y = surf(me.x, me.z); fresh = true; slip = squat = 0; onChange(kind, now); return kind;
  }
  // on a footpath or open ground a cyclist gets off and pushes
  const pushing = () => { const o = beyond && beyond(); return kind !== 'car' && !!o && !!o.rideable && !o.rideable(me.x, me.z); };
  // ---------- the car: quick, and hard to get wrong. It looks up the road for the way that goes furthest, leans gently towards it when you are not steering, lifts off
  // by itself before a bend that is too sharp for its speed, and glances off a wall and keeps going. The camera follows behind
  let cy = 0, cd = 6, ch = 2, slip = 0, spin = 0, squat = 0, fresh = true, tip_ = 0; const turnBy = (a) => Math.atan2(Math.sin(a), Math.cos(a));
  const runs = (h, most) => { const s = Math.sin(h), c = Math.cos(h); let d = 2; while (d < most && road(me.x - s * d, me.z - c * d) >= .9) d += 1.5; return d; };
  // that light lies along the road ahead, up hill and down, a row of points at a time
  function beam(x, z, S, C, on) { const o = model.beam; o.visible = !!on; if (!on) return; const P = o.geometry.attributes.position, L = 21; for (let j = 0; j < 11; j++) { const u = 2.0 + (j / 10) ** 1.3 * L, w = 1.3 + u * .2, cx = x - S * u, cz = z - C * u, y = surf(cx, cz) + .05 + u * .002; for (const i of [0, 1]) { const q = (i ? 1 : -1) * w; P.setXYZ((10 - j) * 2 + i, cx + C * q, y, cz - S * q); } } P.needsUpdate = true; o.material.opacity = Math.min(1, U.uLamp.value / 2) * .5; }
  // ---------- a side road you steer towards. With the stick held over, look along the road you are on for the first way out on that side that a car can take, and keep the line into it:
  // the car slows for the corner by itself, waits for the mouth, goes round and is given back to you pointing down the road. Let go before the corner, or steer the other way, and nothing happens
  let line = null, asked_ = 0, rest = 0, soft = 0, atX = 0, atZ = 0, jam = 0, free = null, tried = []; const EDGE = 1.04, ARC = [11, 8, 6, 4.5, 3.4, 2.6], HAIRPIN = [2, 1.5, 1.1]; // the last three only for a road that folds back on this one, at a crawl
  // a point put back where the car fits, if that is near by
  const fit = (x, z) => { const q = ease(road, EDGE, x, z); return q && Math.hypot(q[0] - x, q[1] - z) < .9 ? q : null; };
  // straight on from there, following the road as it bends, a point a metre
  function along(x, z, h, n, out) { for (let i = 0; i < n; i++) { let best = -1, to = h; for (let k = 0; k < 5; k++) { const o = (k & 1 ? 1 : -1) * ((k + 1) >> 1) * .12, s = Math.sin(h + o), c = Math.cos(h + o); let d = 1; while (d < 13 && road(x - s * d, z - c * d) >= .95) d += 2; d -= Math.abs(o) * 4; if (d > best) { best = d; to = h + o; } } h = to; const q = fit(x - Math.sin(h), z - Math.cos(h)); if (!q || Math.hypot(q[0] - x, q[1] - z) < .3) break; [x, z] = q; out.push([x, z, h]); } return out; }
  function way(side, firm, hard) { const av = Math.abs(v), main = along(me.x, me.z, me.yaw, Math.round(9 + av * 1.15), [[me.x, me.z, me.yaw]]), wide = [], mild = [], keen = []; let first = -1, far = null, slight = null; const off = (x, z) => { let m = 99; for (const p of far) m = Math.min(m, Math.hypot(p[0] - x, p[1] - z)); return m; };
    // where the road is open to that side for further than its own width, and which way
    for (let j = 0; j < main.length; j++) { const [x, z, h] = main[j]; let most = 0; for (let a = .5; a < 2.7; a += .24) { const s = Math.sin(h + side * a), c = Math.cos(h + side * a), need = 5.5 / Math.sin(a); if (need > 14) continue; let d = 1; while (d < 14 && road(x - s * d, z - c * d) >= .9) d += 1; if (d >= Math.min(14, need) && d + .5 * Math.sin(a) > most) { most = d + .5 * Math.sin(a); wide[j] = a; mild[j] ||= a; } if (d >= Math.min(14, need)) keen[j] = a; } if (most && first < 0) first = j; }
    if (first < 0) return null; far = along(...main[main.length - 1], 26, main.slice());
    // the first place to begin a corner that fits, as wide a corner as will go; a car too fast for it takes the next
    const turn = (L) => side * turnBy(L.end - me.yaw), tryAt = (j, to) => { if (!to || (!firm && Math.abs(turnBy(to)) > 1.75)) return null; /* back the way you came only when it is plainly meant */ const [x, z, h] = main[j], reach = 2 * 32 * j; let best = null, most = 0;
      for (const R of [...ARC, ...HAIRPIN]) { if (R < 2.5 && (best || Math.abs(to) < 1.7)) break; if (av > Math.sqrt(corner(R) ** 2 + reach) + 3) continue; for (const u of [0, .22, -.22, .44, -.44]) { const a = side * turnBy(to) + u; if (a < .45 || a > 2.7) continue; const P = []; let px = x, pz = z, ok = true; const n = Math.max(2, Math.ceil(R * a)); for (let i = 1; i <= n && ok; i++) { const g = h + side * a * (i - .5) / n; px -= Math.sin(g) * R * a / n; pz -= Math.cos(g) * R * a / n; const q = fit(px, pz); if (q) P.push([q[0], q[1], h + side * a * i / n, R]); else ok = false; } if (!ok) continue;
          const e = P[P.length - 1], q = h + side * a; let d = 0; while (d < 14 && road(e[0] - Math.sin(q) * d, e[1] - Math.cos(q) * d) >= .95) d += 1; const w = d + R * .5; if (d < 7 || w <= most || off(e[0] - Math.sin(q) * (d - 1), e[1] - Math.cos(q) * (d - 1)) < (a > 2 ? 3.6 : 5)) continue; const T = along(e[0], e[1], q, 14, []), z1 = T[T.length - 1]; if (T.length < 7 || off(z1[0], z1[1]) < (a > 2 ? 4.4 : 6)) continue; /* it comes back to the road you are on: only a wide mouth, cut across */ most = w; best = { P, q, T }; } if (best && most > 14) break; }
      if (!best) return null; const T = best.T.slice(0, 11).map((q) => q.slice(0, 3)); return { P: [...main.slice(0, j + 1), ...best.P, ...T], i: 0, at: j, in: j + best.P.length, end: T[T.length - 1][2], from: me.yaw, side, t: 0, full: best.T.length >= 13 }; };
    let got = null, stub = null; for (const open of [wide, mild]) for (let j = Math.max(0, first - 10); j < main.length && !got; j++) { let to = 0; for (let k = j; k < Math.min(main.length, j + 11) && !to; k++) if (open[k]) to = main[k][2] - main[j][2] + side * open[k]; const L = tryAt(j, to); if (!L) continue; if (!L.full) stub ||= L; else if (turn(L) > .6) got = L; else slight ||= L; }
    got ||= slight || stub; if (!got || !hard) return got;
    // two roads close together on that side: the stick right over means the sharper. Let it go before the car has come all the way round and the gentler is yours
    const t0 = turn(got); for (let k = 1; k < 9; k++) far.push([me.x + Math.sin(me.yaw) * k, me.z + Math.cos(me.yaw) * k]); for (let j = Math.max(0, first - 10, got.at - 12); j < Math.min(main.length, got.at + 14); j++) { for (let k = j, n = 0; k < Math.min(main.length, j + 11) && n < 2; k++) { if (!keen[k]) continue; const to = main[k][2] - main[j][2] + side * keen[k]; if (side * turnBy(main[k][2] - me.yaw) + keen[k] < t0 + .45) continue; n++; const L = tryAt(j, to); if (L && L.full && turn(L) > t0 + .45) { L.two = true; return L; } } }
    return got; } // a yard or a lay-by across the mouth only if no road goes on; the road that only bears off that way is meant if there is nothing sharper
  const corner = (R) => Math.min(2.5 * R, Math.sqrt(22 * R)); // how fast the car goes round a corner that tight
  // is the stick held over, and is there a way that side? Says how fast to go, and steers
  function lead(dt, f, r) { const over = Math.abs(r) > .2 && Math.abs(r) > .42 * Math.hypot(f, r) && f > -.2, side = r > 0 ? -1 : 1, hard = Math.abs(r) > .77 * Math.hypot(f, r); rest = Math.max(0, rest - dt); if (!over) rest = Math.min(rest, .15); /* the stick has been let go since: what it does next is meant */ soft = Math.max(0, soft - dt);
    if (!line) { asked_ = over && v > 1.2 ? asked_ + dt : 0; if (asked_ < .04 || rest) return -1; line = way(side, Math.abs(r) > .54 * Math.hypot(f, r), hard); if (!line) { rest = .1; return -1; } line.hard = hard; }
    else if (hard && !line.hard && side === line.side) { line.hard = true; if (side * turnBy(me.yaw - line.from) < .5) { const L = way(side, true, true); if (L) { L.hard = true; line = L; } } } // pushed further over before the corner has begun: asked again
    const L = line, turned = L.side * turnBy(me.yaw - L.from), left = L.side * turnBy(L.end - me.yaw); L.t += dt; if ((over && side !== L.side) || (Math.abs(r) < .12 && turned < .3) || f < -.2 || L.t > 5 || (L.two && !over && left > .6)) { line = null; rest = .3; return -1; }
    let bd = 1e9; for (let i = L.i; i < Math.min(L.P.length, L.i + 6); i++) { const d = Math.hypot(L.P[i][0] - me.x, L.P[i][1] - me.z); if (d < bd) { bd = d; L.i = i; } } if ((left < .16 && L.i >= L.in) || L.i >= L.P.length - 3 || bd > 3.5) { line = null; rest = .9; soft = .7; return -1; }
    let go = now.top, s = 0; for (let i = L.i; i < L.P.length; i++) { if (i > L.i) s += Math.hypot(L.P[i][0] - L.P[i - 1][0], L.P[i][1] - L.P[i - 1][1]); if (L.P[i][3]) go = Math.min(go, Math.sqrt(corner(L.P[i][3]) ** 2 + 2 * 20 * s)); }
    const to = L.P[Math.min(L.P.length - 1, L.i + Math.round(2 + Math.abs(v) * .16))], e = turnBy(Math.atan2(-(to[0] - me.x), -(to[1] - me.z)) - me.yaw), w = clamp(e * 7, -3.1, 3.1) * Math.min(1, Math.abs(v) / 2.5); me.yaw += w * dt; return go; }
  function drive(dt, f, r) {
    if (G) { if (G.held) { f = r = 0; v = 0; } G.wish = r; if (G.up) return soar(dt, f, r); }
    if (G && G.sport && G.sport.full) { const n = Math.round(dt * 60); if (n > 1) { for (let i = 0; i < n; i++) drive(dt / n, f, r); return; } if (f > .5 && Math.hypot(f, r) >= G.sport.full) f = 1; } // the run-up of a jump, never a race: driven in sixtieths of a second, so that a length means the same on every phone; and the stick nearly out to its rim is flat out, which is round, so that steering is not braking as well (jumps.js)
    const sport = G && G.sport, R = sport ? { ...now, ...sport } : now, led = sport ? (line = null, -1) : lead(dt, f, r); if (led >= 0) f = Math.max(f, .3); else if (soft && !sport) r *= .3; if (!sport && led < 0 && v > .8 && f > -.15) f = Math.max(f, Math.abs(r) * .3); /* a thumb right out to the side still means go */ const most = 14 + Math.abs(v) * 1.7, g0 = v < -.1 ? -1 : 1; steer = lerp(steer, r, 1 - Math.exp(-(Math.abs(r) > Math.abs(steer) ? 8 : 12) * dt));
    let aim = 0, open = 0, best = -1e9; if (v >= 0) for (let i = -6; i <= 6; i++) { const o = i * .11, d = runs(me.yaw + o, most), n = d - Math.abs(o) * 9 - Math.abs(o + steer * .45) * 16 * Math.abs(steer); if (n > best) { best = n; aim = o; open = d; } }
    // in a race the brakes and the wheel are yours: no lifting off before a bend, only a nudge to keep straight; a tyre at its limit and a scrape along the edge both cost speed
    const cap = led >= 0 ? led : sport || open >= most ? R.top : Math.min(R.top, 6.5 + open * .62), want = f > 0 ? Math.min(f * R.top, cap) : f < 0 ? (v > .3 ? 0 : f * R.back) : 0, k0 = Math.abs(v) / R.top, was = v;
    const rate = f < 0 && v > .3 ? 19 : f > 0 ? (v > want ? (led >= 0 ? 36 : 15) : R.acc * (1.15 - .85 * k0)) : f < 0 ? 7 : 3.2; v += clamp(want - v, -rate * dt, rate * dt); if (!f && Math.abs(v) < .08) v = 0;
    const av = Math.abs(v), k = clamp(av / R.top, 0, 1), w = Math.min(R.turn, R.grip / Math.max(av, .1), av * .34); if (led < 0 && !free) me.yaw -= steer * w * dt * g0; if (v > 2 && led < 0) me.yaw += clamp(aim, -.4, .4) * Math.min(1, av / 9) * (sport ? R.help * (1 - Math.abs(steer)) ** 2 : 3.4 - 2.6 * Math.abs(steer)) * dt; if (sport) v *= Math.exp(-R.scrub * Math.abs(steer) * k * dt);
    const s = Math.sin(me.yaw), c = Math.cos(me.yaw), dx = -s * v * dt, dz = -c * v * dt, n = Math.max(1, Math.ceil(Math.hypot(dx, dz) / .12)); let x = me.x, z = me.z, stop = false; const rad = free ? .84 : sport ? R.rad : clamp(road(x, z), .84, R.rad);
    for (let i = 0; i < n; i++) { const nx = x + dx / n, nz = z + dz / n, tip = room(nx - s * 1.8 * g0, nz - c * 1.8 * g0), q = v && tip < .5 && tip <= room(x - s * 1.8 * g0, z - c * 1.8 * g0) + .001 ? null : ease(road, rad, nx, nz) || (road(nx, nz) > road(x, z) + .0005 ? [nx, nz] : null); if (!q) { stop = true; break; } [x, z] = q; }
    const went = Math.hypot(x - me.x, z - me.z), asked = Math.hypot(dx, dz); if (!sport && v > 1 && asked > .001 && went < asked * .25) stop = true; /* square on to an edge, or in the crook between two roads: it would sit there with the wheels turning */ shut = stop;
    if (stop) { const L = runs(me.yaw + .7, 16), Q = runs(me.yaw - .7, 16); if (v > 0 && !free) me.yaw += (Math.abs(r) > .2 ? -Math.sign(r) : L >= Q ? 1 : -1) * 2.4 * dt; v *= Math.exp(-(av > 4 ? 5 : 2) * dt); } else if (asked > .001 && went < asked * .8) v *= Math.exp(-.9 * dt); if (sport && av > 6 && road(x, z) < R.rad + .03) { v *= Math.exp(-R.scrape * dt); G.scraped = 1; }
    // half a second against an edge and no further on: whatever the stick says, turn to where the road is open and squeeze through, a hand's width nearer the edge than usual
    if (Math.hypot(x - atX, z - atZ) > .8) { atX = x; atZ = z; jam = 0; tried.length = 0; } else if (stop && f > .1 && !sport) jam += dt; if (jam > .4) { jam = 0; let far = 5; free = null; for (let o = -1.4; o < 1.5; o += .2) { const d = runs(me.yaw + o, 14) - Math.abs(o); if (d > far && !tried.some((h) => Math.abs(turnBy(h - me.yaw - o)) < .35)) { far = d; free = { h: me.yaw + o, t: .6 }; } } if (free) tried.push(free.h); else tried.length = 0; } if (free) { me.yaw += clamp(turnBy(free.h - me.yaw) * 8, -3.5, 3.5) * dt; if ((free.t -= dt) < 0 || f < 0) free = null; }
    if (went > .001 && v > 1) { const d = turnBy(Math.atan2(-(x - me.x), -(z - me.z)) - me.yaw); if (Math.abs(d) < 1.2) me.yaw += d * Math.min(1, 5 * dt); }
    if (G && G.leaves(me.x, me.z, x, z, v, me.yaw, slope, dt)) { me.x = x; me.z = z; return soar(dt, f, r); }
    me.x = x; me.z = z; me.vx = dx / dt; me.vz = dz / dt; const S = Math.sin(me.yaw), C = Math.cos(me.yaw), fy = surf(x - S * 1.35, z - C * 1.35), by = surf(x + S * 1.35, z + C * 1.35); me.y = fresh ? (fy + by) / 2 : lerp(me.y, (fy + by) / 2, 1 - Math.exp(-14 * dt)); slope = lerp(slope, clamp(Math.atan2(fy - by, 2.7), -.35, .35), 1 - Math.exp(-9 * dt));
    // the tail steps out a little in a fast bend, the body rolls, and the nose lifts and dips
    slip = lerp(slip, clamp(-steer * w * av * .024 * smooth(6, 14, av), -.32, .32), 1 - Math.exp(-5 * dt)); lean = lerp(lean, clamp(steer * w * v * .0032, -.05, .05), 1 - Math.exp(-7 * dt)); squat = lerp(squat, clamp((v - was) / Math.max(dt, .001) * .0022, -.03, .025), 1 - Math.exp(-6 * dt)); follow(dt, f, k, f < 0 && v > .3 ? 1 : v > want + 1 ? .6 : 0);
  }
  // in the air: jumps.js says where, and the same car or bike is drawn there
  function soar(dt, f, r) { const a = G.fly(dt, r); me.x = a.x; me.z = a.z; me.y = a.y; me.vx = a.vx; me.vz = a.vz; v = a.v; slope = lerp(slope, a.pitch, 1 - Math.exp(-(a.down ? 20 : 7) * dt)); steer = lerp(steer, r, 1 - Math.exp(-8 * dt)); lean = lerp(lean, a.roll || 0, 1 - Math.exp(-4 * dt)); slip = lerp(slip, 0, 1 - Math.exp(-5 * dt)); if (a.down) squat = -clamp(a.hit * .008, 0, .07); if (kind === 'car') follow(dt, f, clamp(Math.abs(v) / now.top, 0, 1), 0); else ridden(dt, me.x, me.z, now); }
  // looking about while you ride: a drag turns the view, and once it is let go and you are moving the view comes back by itself, up and down as well as round
  const settle = (dt, rest_, low, high, going = Math.abs(v) >= 1) => { me.pitch = clamp(me.pitch, rest_ + low, rest_ + high); if (held || !going) return; const q = Math.exp(-1.6 * dt); look *= q; me.pitch = rest_ + (me.pitch - rest_) * q; };
  // the same camera for the tractor, the boat and the wing. o: x, y, z, yaw of the thing itself · far: how far behind · up: how high over y · roof: what it must always stay clear of · aim: the height looked at · ahead: how far in front
  function behind(dt, o) { const tall = cam.aspect < 1, to = o.yaw + look; if (fresh) { cy = to; cd = o.far; } cy += turnBy(to - cy) * (1 - Math.exp(-(held ? 12 : o.lag || 3) * dt)); settle(dt, -.03, -.6, .3, o.moving); const tip = me.pitch + .03, far = o.far * (tall ? 1.28 : 1), S = Math.sin(cy), C = Math.cos(cy); let free = Math.min(far, o.near || far * .45); if (o.clear) while (free < far && o.clear(o.x + S * (free + .5), o.z + C * (free + .5))) free += .4; else free = far; free = Math.min(free, far); cd = fresh ? free : lerp(cd, free, 1 - Math.exp(-(free < cd ? 10 : 2) * dt));
    const low = o.roof + .45, up = clamp(o.up * (tall ? 1.25 : 1) - tip * o.up * 1.7, low, o.up * 2.4) + (far - cd) * .3; ch = fresh ? up : lerp(ch, up, 1 - Math.exp(-7 * dt)); const px = o.x + S * cd, pz = o.z + C * cd, py = Math.min(Math.max(o.y + Math.max(ch, low), surf(px, pz) + .9), o.ceiling ?? 1e9), a = o.ahead || 2; cam.position.set(px, py, pz); const ax = o.x - Math.sin(o.yaw) * a - px, az = o.z - Math.cos(o.yaw) * a - pz; cam.rotation.set(Math.atan2(o.y + o.aim - py, Math.hypot(ax, az)) + Math.max(0, tip) * .7, Math.atan2(-ax, -az), 0, 'YXZ'); }
  // can the whole car be seen from there? Lines from its four corners to the camera must miss every wall that stands up near it. In the village's own street, which has no such list, the plan of where you can walk says it
  let near = [], inside = false, swing = 0; const crosses = (ax, az, bx, bz) => { const ux = bx - ax, uz = bz - az; for (const s of near) { const vx = s[2] - s[0], vz = s[3] - s[1], d = ux * vz - uz * vx; if (Math.abs(d) < 1e-6) continue; const wx = s[0] - ax, wz = s[1] - az, t = (wx * vz - wz * vx) / d, q = (wx * uz - wz * ux) / d; if (t > .04 && t < 1 && q >= 0 && q <= 1) return true; } if (inside) { const n = Math.ceil(Math.hypot(ux, uz) / .4); let run = 0; for (let i = 2; i <= n; i++) if (room0(ax + ux * i / n, az + uz * i / n) < .05) { if (++run > 1) return true; } else run = 0; } return false; };
  // how far back the camera can go that way, up to `far`, with a hand's breadth to spare on either side of it
  const ends = [0, 0, 0, 0].map(() => [0, 0]), corners = (x, z, S, C) => { for (let i = 0; i < 4; i++) { const u = i < 2 ? 2.1 : -1.9, w = i & 1 ? -.92 : .92, q = ends[i]; q[0] = x + S * u + C * w; q[1] = z + C * u - S * w; if (crosses(x, z, q[0], q[1])) { q[0] = x + S * u * .5; q[1] = z + C * u * .5; } } }; /* a corner that has scraped into a wall cannot be seen from anywhere */
  const back = (x, z, a, far) => { const sa = Math.sin(a), ca = Math.cos(a); for (let d = far; d > 2.7; d -= .45) { const px = x + sa * d, pz = z + ca * d; let ok = true; for (let i = 0; ok && i < 4; i++) { const e = i & 1 ? -.4 : .4; ok = !crosses(ends[i][0], ends[i][1], px + ca * e, pz - sa * e); } if (ok) return d; } return 2.6; };
  // under a bridge the camera stays under it too
  const lid = (x, z, y) => { const o = beyond && beyond(), h = o && o.world && o.world.onDeck && o.world.onDeck(x, z); return h && h.y > y + 2.2 ? h.y - 1.1 : 1e9; };
  // the speed that is shown is how fast you are really getting along the ground: against a wall that is nothing, however hard the engine pushes
  let px_ = 0, pz_ = 0, pace = 0; const shows = (dt, av) => { const d = Math.hypot(me.x - px_, me.z - pz_) / Math.max(dt, .001); px_ = me.x; pz_ = me.z; pace = lerp(pace, Math.min(d, av), 1 - Math.exp(-9 * dt)); return Math.round(pace * 2.237); };
  // the car where it is now, and the camera behind it
  function follow(dt, f, k, brake) { const x = me.x, z = me.z, S = Math.sin(me.yaw), C = Math.cos(me.yaw), av = Math.abs(v), air = G && G.up ? 1 : 0; if (air || Math.abs(tip_) > .001) tip_ = lerp(tip_, air ? -slope * .8 : 0, 1 - Math.exp(-(air ? 3 : 5) * dt)); else tip_ = 0; const tilt = slope + tip_; spin = (spin + v * dt / .34) % 6.28318;
    const lamps = U.uLamp.value > .25 ? 1 : 0, yaw = me.yaw + slip; if (model.hero) model.hero.pose(x, me.y, z, yaw + Math.PI, slope + squat, lean, spin, brake, lamps, -steer * (.42 - .26 * k) - slip * .6);
    model.under.position.set(x, (air ? surf(x, z) : me.y) + .025, z); model.under.rotation.set((air ? 0 : slope) - Math.PI / 2, yaw, 0); beam(x, z, S, C, lamps);
    // behind and above, a beat late in the turns, further back the faster it goes; drawn in where a wall is in the way
    const tall = cam.aspect < 1, base = cam.userData.fov || cam.fov, to = me.yaw + look; if (fresh) { cy = to; cd = 5; } cy += turnBy(to - cy) * (1 - Math.exp(-(held ? 12 : 3.6 + 3 * k) * dt)); settle(dt, -.03, -.6, .3); const tip = me.pitch + .03;
    // a wall between the two: the view swings round to the side it can see from, and comes in and up as far as that is not enough
    const far = (tall ? 7.4 : 5.6) + 1.5 * k, o = beyond && beyond(); near = o && o.sides ? o.sides(x, z, far + 2) : []; inside = inner(x, z) && !(o && o.inCore && !o.inCore(x, z)); if (!air) corners(x, z, S, C); let turn = 0, seen = air ? far : back(x, z, cy, far); if (seen < far && !held) { let most = seen - 1.2; for (let i = 1; i <= 6; i++) for (const g of swing < 0 ? [-1, 1] : [1, -1]) { const a = g * i * .14, d = back(x, z, cy + a, far), n = d - i * .42 + (g * swing > .05 ? .5 : 0); if (n > most) { most = n; turn = a; } } }
    swing = fresh ? turn : swing + clamp((turn - swing) * (1 - Math.exp(-(Math.abs(turn) > Math.abs(swing) ? 6 : 1.6) * dt)), -1.5 * dt, 1.5 * dt); if (Math.abs(swing) < .001) swing = 0; const ca = cy + swing; if (swing) seen = back(x, z, ca, far); const sy = Math.sin(ca), cz = Math.cos(ca); let free = air ? far /* water or a lane below is no wall behind you */ : 1.8; while (free < far && room(x + sy * (free + .4), z + cz * (free + .4)) > .12) free += .3; const shy = free < cd; /* inside a wall: no time to lose */ free = Math.min(free, far, seen); cd = fresh ? free : cd + Math.max((free - cd) * (1 - Math.exp(-(free < cd ? 12 : 2) * dt)), -(shy ? 18 : 9) * dt);
    // how high: the nearer it is the higher, so that the whole car stays in the picture; over the slope the car is on, and never lower than well clear of its roof (1.2 m), whatever the drag, the hill, a dip or a flight does
    const px = x + sy * cd, pz = z + cz * cd, up = clamp((tall ? 2.75 : 2.1) + .25 * k - tip * 4, 1.75, 5) + (far - cd) * (tall ? .62 : .42) - Math.sin(tilt) * cd * .8 * Math.cos(cy - me.yaw); ch = fresh ? up : lerp(ch, up, 1 - Math.exp(-9 * dt)); const py = Math.max(me.y + 1.6, Math.min(Math.max(me.y + Math.max(ch, 1.6), surf(px, pz) + .9), lid(px, pz, me.y))), shake = Math.sin(U.uT.value * 47) * .006 * k * k; cam.position.set(px, py + shake, pz);
    const close = clamp((far - cd) / far, 0, 1), fore = (1.4 + 2.6 * k) * (1 - Math.min(1, .8 * Math.min(1, Math.max(0, Math.abs(turnBy(ca - me.yaw)) - .12) * 1.3) + close * 2.2)), /* from the side or from close by, it is the car that is looked at, not the road ahead of it */ ax = x - S * fore - px, az = z - C * fore - pz, ay = me.y + (tall ? .75 : 1) * (1 - close) + Math.sin(tilt) * 2 - py; cam.rotation.set(Math.atan2(ay, Math.hypot(ax, az)) + Math.max(0, tip) * .7, Math.atan2(-ax, -az), clamp(-lean * .35, -.02, .02), 'YXZ'); const fov = base + 11 * k * k; if (Math.abs(fov - cam.fov) > .05) { cam.fov = fov; cam.updateProjectionMatrix(); } fresh = false;
    U.uHeadK.value = Math.min(1, U.uLamp.value / 2) * 30; U.uHead.value.set(x - S * 2.1, me.y + .6, z - C * 2.1); U.uHeadD.value.set(-S, -.075, -C).normalize(); const mph = shows(dt, av); if ($('mph').textContent !== String(mph)) $('mph').textContent = mph;
  }
  function step(dt, f, r) {
    if (X[kind]) { if (G && G.held) f = r = 0; v = X[kind].step(dt, f, r, model, behind); fresh = false; P.light(1); const mph = Math.round(Math.abs(v) * 2.237); if ($('mph').textContent !== String(mph)) $('mph').textContent = mph; return; }
    if (kind === 'car') return drive(dt, f, r); if (G) { if (G.held) { f = r = 0; v = 0; } G.wish = r; if (G.up) return soar(dt, f, r); if (G.sport && G.sport.legs) f = G.sport.legs(dt, f); /* pedalling tires you in a race: race.js */ }
    const push = pushing() && !(G && G.ride(me.x, me.z)); step.p = push;
    const R = push ? { ...now, top: 1.5, back: Math.min(1, now.back) } : G && G.sport ? { ...now, ...G.sport } : now, want = f > 0 ? f * R.top : f < 0 ? (v > .3 ? 0 : f * R.back) : 0, rate = f < 0 && v > .3 ? 9 : f ? R.acc * (1.25 - .7 * Math.abs(v) / R.top) : 1.6; v += clamp(want - v, -rate * dt, rate * dt); if (!f && Math.abs(v) < .05) v = 0;
    steer = lerp(steer, r, 1 - Math.exp(-7 * dt)); const av = Math.abs(v); let w = av < .7 && (!f || shut) ? .9 * Math.min(1, 1 - av) : Math.min(R.turn, R.grip / Math.max(av, .1), av * .75 + (av > .1 ? .25 : 0)); me.yaw -= steer * w * dt * (v < -.1 ? -1 : 1);
    const F = room, s = Math.sin(me.yaw), c = Math.cos(me.yaw), dx = -s * v * dt, dz = -c * v * dt; let x = me.x, z = me.z; const n = Math.max(1, Math.ceil(Math.hypot(dx, dz) / .12)); let stop = false;
    for (let i = 0; i < n; i++) { const g = v >= 0 ? 1 : -1, nose = .75; const nx = x + dx / n, nz = z + dz / n, tip = room(nx - s * nose * g, nz - c * nose * g), q = (v && tip < .2 && tip <= room(x - s * nose * g, z - c * nose * g) + .001) ? null : ease(F, R.rad, nx, nz) || (F(nx, nz) > F(x, z) + .0005 ? [nx, nz] : null); /* the front stops at a wall, but may always back out of one */ if (!q) { stop = true; break; } [x, z] = q; }
    const went = Math.hypot(x - me.x, z - me.z), asked = Math.hypot(dx, dz); shut = stop || (Math.abs(f) > .1 && went < .002); if (stop) v *= Math.exp(-14 * dt); else if (asked > .001 && went < asked * .8) v *= Math.exp(-2.5 * dt);
    if (G && G.leaves(me.x, me.z, x, z, v, me.yaw, slope, dt)) { me.x = x; me.z = z; return soar(dt, f, r); }
    me.x = x; me.z = z; me.vx = dx / dt; me.vz = dz / dt; const L = .55, fy = surf(x - s * L, z - c * L), by = surf(x + s * L, z + c * L); me.y = lerp(me.y, (fy + by) / 2, 1 - Math.exp(-12 * dt)); slope = lerp(slope, clamp(Math.atan2(fy - by, 2 * L), -.35, .35), 1 - Math.exp(-6 * dt));
    lean = lerp(lean, -steer * w * v * .12 * R.tilt * 4, 1 - Math.exp(-6 * dt));
    me.bob += went * 1.1; ridden(dt, x, z, R); }
  function ridden(dt, x, z, R) { settle(dt, -.1, -.9, .8); const s = Math.sin(me.yaw), c = Math.cos(me.yaw), av = Math.abs(v); const jig = Math.sin(me.bob * 5.1) * .0025 * Math.min(1, av / 4);
    model.g.position.set(x, me.y + jig, z); model.g.rotation.set(slope, me.yaw, clamp(lean, -.3, .3), 'YXZ'); if (model.front) { model.front.position.copy(model.pivot).multiplyScalar(1); model.front.rotation.y = -steer * model.max * (1 - .72 * av / R.top); const q = -model.front.rotation.y, pz = model.pivot.z; model.front.position.set(Math.sin(q) * pz, 0, pz - Math.cos(q) * pz); } if (model.turnWheel) model.turnWheel.rotation.z = -steer * 1.5; for (const [o, rr] of model.wheels) o.rotation.x -= v * dt / rr;
    cam.position.set(x + c * R.side, me.y + R.eye + jig, z - s * R.side); cam.rotation.set(clamp(me.pitch + slope * .85, -1.2, 1.2), me.yaw + look, clamp(lean, -.3, .3) * .45, 'YXZ');
    // lamps come on with the street lights
    U.uHeadK.value = Math.min(1, U.uLamp.value / 2) * { scooter: 9, bike: 6 }[kind]; U.uHead.value.set(me.x - s * 1.1, me.y + .72, me.z - c * 1.1); U.uHeadD.value.set(-s, -.075, -c).normalize();
    P.light(1); const mph = shows(dt, av); if (model.show) model.show(mph); if ($('mph').textContent !== String(mph)) $('mph').textContent = mph;
  }
  return { set, step, game: (g) => { G = g; }, more: (k, spec, impl) => { RIDES[k] = spec; X[k] = impl; }, /* the tractor, the boat and the wing bring their own way of moving */
    nudge: (dx, dz, to) => { const x = me.x + dx, z = me.z + dz; if (kind !== 'car' ? room(x, z) > .5 : road(x, z) >= .9) { me.x = x; me.z = z; } if (to !== undefined) v = to; }, // a bump from the side, or from behind
    stop: (to = 0) => { v = to; steer = lean = look = 0; fresh = true; if (kind !== 'walk') me.pitch = kind === 'car' || X[kind] ? -.03 : -.1; }, /* is what you ride on the screen yet? Its shape may still be on the way, or the graphics card not ready for it (gate.js) */ get there() { return !model || !!model.seen || !!model.failed || (model.hero !== null && shown(model.g) && (model.seen = true)); }, get failed() { return !!model && !!model.failed; }, get name() { return now.name; }, get body() { return model && model.hero ? model.hero.o.geometry : null; }, warm: () => { if (!car.file) hero(P.m.U).catch(() => { car.file = null; }); }, hide: () => { const m = model; if (m) m.g.visible = false; return () => { if (m && m === model) m.g.visible = true; }; }, get kind() { return kind; }, get pushing() { return kind !== 'walk' && !!step.p; }, get riding() { return kind !== 'walk'; }, get speed() { return v; }, turnHead: (d) => { look = clamp(look + d, -2.6, 2.6); }, hold: (on) => { held = on; }, roadAt: (x, z) => { if (!DF) roads(); return road(x, z); }, map: () => { if (!DF) roads(); return DF; } };
}
