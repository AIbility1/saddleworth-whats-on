// Ways to get about that are quicker than running: a bike, a stand-on electric scooter and a car.
// You see the handlebars or the bonnet in front of you. The bike and the scooter go wherever you can walk; the car keeps to the roads.
import * as T from './lib/three.street.js';
import { gloss } from './cars.js';
const $ = (i) => document.getElementById(i), clamp = (v, a, b) => Math.min(b, Math.max(a, v)), lerp = (a, b, t) => a + (b - a) * t, V = (x, y, z) => new T.Vector3(x, y, z);
// top: fastest, metres a second · acc: how briskly it gets there · back: fastest in reverse · turn: sharpest turn, radians a second · grip: sideways pull before it runs wide
// eye: how high you sit or stand · side: how far right of the middle · tilt: how far it leans · clear: how close people may come before they step out of view
export const RIDES = {
  walk: { icon: '🚶', name: 'Walk' },
  bike: { icon: '🚲', name: 'Bike', top: 9.4, acc: 3.2, back: 1.2, turn: 1.7, grip: 6.5, eye: 1.66, side: 0, tilt: .16, rad: .42, clear: 1.3 },
  scooter: { icon: '🛴', name: 'Scooter', top: 8, acc: 3.6, back: 1.2, turn: 1.9, grip: 6, eye: 1.8, side: 0, tilt: .1, rad: .4, clear: 1.3 },
  car: { icon: '🚗', name: 'Car', top: 13.4, acc: 4.2, back: 3.5, turn: 1.15, grip: 6, eye: 1.3, side: .36, tilt: -.012, rad: 1, clear: 2.4 },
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
function car(m) {
  const g = new T.Group(), body = m(0x1f4a7c, .10), trim = m(0x0b0c0e, .88), soft = m(0x08090a, .9), chrome = m(0xb7bcc1, .3, .8), felt = m(0x3b3a38, .95);
  gloss(body, m.U); // the same paint as every other car
  // bonnet: crowned, with a crease down each side
  add(g, sheet(22, 36, (u, v) => { const x = (v - .5) * 2, nose = Math.pow(u, 3), w = .80 - .07 * u * u; return V(x * w, .985 - .075 * u - .13 * nose - .07 * Math.pow(Math.abs(x), 3.2) + .016 * Math.exp(-Math.pow((Math.abs(x) - .62) / .07, 2)) * (1 - nose), -1.2 - u * (1.02 - .10 * x * x)); }), body);
  add(g, sheet(4, 24, (u, v) => { const x = (v - .5) * 1.5; const X = x * 1.08, e = .974 - .07 * Math.pow(Math.abs(X / .8), 3.2); return V(X, lerp(.90, e, Math.min(1, u * 1.5)), -1.06 - u * .16); }), soft);
  // dashboard, a cowl over the dials, and the screen in the middle
  add(g, sheet(22, 40, (u, v) => { const x = (v - .5) * 1.56, a = u * 1.7, c = .035 * Math.exp(-Math.pow((x - .36) / .2, 2) * 1.2); return V(x, (u < .5 ? lerp(.56, .86, Math.sin(u * Math.PI)) : .86 + .07 * (u - .5) * 2) + c * Math.sin(Math.min(1, u * 1.6) * Math.PI), (u < .5 ? -.62 - .16 * (1 - Math.cos(u * Math.PI)) : -.78 - (u - .5) * .76)); }), trim);
  const cv = document.createElement('canvas'); cv.width = 256; cv.height = 128; const cx = cv.getContext('2d'), tx = new T.CanvasTexture(cv); tx.colorSpace = T.SRGBColorSpace;
  for (const x of [-.62, -.12, .04, .68]) for (let i = 0; i < 4; i++) add(g, bar([[x - .055, .775 + i * .014, -.672 - i * .012], [x + .055, .775 + i * .014, -.672 - i * .012]], .0042, 6, 2), chrome);
  add(g, bar([[-.76, .742, -.647], [0, .742, -.65], [.76, .742, -.647]], .0075, 8), chrome); add(g, sheet(8, 20, (u, v) => { const a = v * Math.PI * 2, sq = (q) => Math.sign(q) * Math.pow(Math.abs(q), .3); return V(-.04 + sq(Math.cos(a)) * .125 * Math.min(1, u * 5), .885 + sq(Math.sin(a)) * .062 * Math.min(1, u * 5), -.735 + .012 * u); }), m(0x0c1016, .18));
  const dial = add(g, new T.PlaneGeometry(.23, .115), new T.MeshBasicMaterial({ map: tx, toneMapped: false }), .36, .965, -.80); dial.rotation.x = -.3;
  add(g, sheet(10, 24, (u, v) => { const x = (v - .5) * .34, h = .085 * Math.pow(Math.max(0, 1 - Math.pow(Math.abs(x / .17), 3)), .5); return V(.36 + x, .895 + h * Math.sin(Math.min(1, u * 1.2) * Math.PI / 2) + .045, -.92 + u * .15); }), soft);
  const mv = document.createElement('canvas'); mv.width = 8; mv.height = 64; const mq = mv.getContext('2d'), mg = mq.createLinearGradient(0, 0, 0, 64); for (const [p, q] of [[0, '#a9b4bd'], [.44, '#c3c8c9'], [.5, '#5d5a4e'], [.6, '#4a4a47'], [1, '#6a6a68']]) mg.addColorStop(p, q); mq.fillStyle = mg; mq.fillRect(0, 0, 8, 64); const mirror = m(0xffffff, .5); mirror.map = new T.CanvasTexture(mv); mirror.map.colorSpace = T.SRGBColorSpace;
  for (const s of [-1, 1]) add(g, sheet(6, 20, (u, v) => { const a = v * Math.PI * 2; return V(s * .93 + Math.cos(a) * .092 * u, 1.0 + Math.sin(a) * .054 * u, -.776); }), mirror);
  // pillars, roof edge, door tops, mirror
  for (const s of [-1, 1]) { add(g, bar([[s * .80, .93, -1.16], [s * .75, 1.26, -.80], [s * .67, 1.53, -.40], [s * .64, 1.57, .1]], .024, 10), felt); add(g, bar([[s * .77, .93, -1.0], [s * .79, .93, -.4], [s * .79, .92, .4]], .045, 10), trim); add(g, sheet(12, 14, (u, v) => { const a = u * Math.PI / 2, b = v * Math.PI * 2; return V(s * .93 + Math.cos(a) * Math.cos(b) * .102, 1.0 + Math.cos(a) * Math.sin(b) * .064, -.768 - Math.sin(a) * .09); }), body); add(g, bar([[s * .78, .96, -.8], [s * .86, .98, -.81]], .017, 8), soft); }
  add(g, bar([[-.67, 1.53, -.40], [0, 1.56, -.46], [.67, 1.53, -.40]], .024, 10), felt);
  add(g, sheet(12, 20, (u, v) => { const a = u * Math.PI, b = v * Math.PI * 2, sq = (q) => Math.sign(q) * Math.pow(Math.abs(q), .6); return V(sq(Math.cos(b)) * Math.sin(a) * .105, 1.485 + sq(Math.sin(b)) * Math.sin(a) * .028, -.55 - Math.cos(a) * .018); }), soft); add(g, bar([[0, 1.5, -.55], [0, 1.55, -.48]], .008, 8), soft);
  for (const s of [-1, 1]) add(g, bar([[s * .3 - .1, .985, -1.17], [s * .3 + .12, .99, -1.13], [s * .3 + .34, .992, -1.1]], .006, 6), soft); // wipers at rest
  // steering wheel, right-hand drive, with your hands on it
  const col = new T.Group(), sw = new T.Group(); col.position.set(.36, .925, -.62); col.rotation.x = .38; const rim = add(sw, ring(.182, .0155, 48, 12), soft); rim.rotation.y = Math.PI / 2;
  add(sw, sheet(10, 24, (u, v) => { const a = v * Math.PI * 2, r = .062 * Math.sin(Math.min(1, u * 1.2) * Math.PI / 2); return V(Math.cos(a) * r * 1.15, Math.sin(a) * r, .012 * (1 - u) - .012); }), trim); for (const a of [0, Math.PI, -Math.PI / 2]) add(sw, bar([[Math.cos(a) * .05, Math.sin(a) * .05, -.004], [Math.cos(a) * .174, Math.sin(a) * .174, 0]], (w) => .015 - .003 * w, 10), trim);
  const skin = m(0xb98468, .62), sleeve = m(0x16273a, .95), cuff = m(0x101a28, .95), tip = (r) => (w) => r * Math.pow(Math.max(.0004, Math.sin(Math.PI * clamp(w, .02, .98))), .28);
  for (const s of [-1, 1]) { const a = s > 0 ? .5 : Math.PI - .5, c = Math.cos(a) * .182, q = Math.sin(a) * .182;
    add(sw, bar([[c + s * .034, q - .058, .034], [c + s * .026, q - .02, .034], [c + s * .022, q + .018, .028], [c + s * .014, q + .044, .018]], (w) => tip(.0245)(w) * (1 + .22 * Math.sin(w * 3)), 16, 7), skin); // the back of the hand
    for (let i = 0; i < 4; i++) { const f = -.026 + i * .0205, l = i === 0 ? .85 : 1; add(sw, bar([[c + s * .026, q + f, .032], [c + s * .034 * l, q + f + .002, .006], [c + s * .018, q + f + .002, -.021], [c - s * .010 * l, q + f, -.019]], tip(.0102 - (i === 0 ? .0012 : 0)), 12, 6), skin); }
    add(sw, bar([[c + s * .020, q - .030, .040], [c - s * .002, q + .004, .034], [c - s * .010, q + .034, .024]], tip(.0118), 12, 7), skin); // thumb along the rim
    add(sw, bar([[c + s * .036, q - .046, .040], [c + s * .044, q - .078, .070]], (w) => .0215 + .003 * w, 16), skin); add(sw, bar([[c + s * .043, q - .074, .064], [c + s * .046, q - .086, .078]], .030, 16), cuff);
    add(sw, bar([[c + s * .044, q - .078, .070], [c + s * .055, q - .14, .15], [c + s * .035, q - .27, .36]], (w) => .029 + .018 * w + .0014 * Math.sin(w * 46), 16, 14), sleeve); }
  col.add(sw); g.add(col);
  let last = -1; const show = (mph) => { if (mph === last) return; last = mph; cx.fillStyle = '#0a0c0f'; cx.fillRect(0, 0, 256, 128); cx.lineWidth = 7; cx.strokeStyle = '#39424c'; cx.beginPath(); cx.arc(128, 84, 66, Math.PI * .95, Math.PI * 2.05); cx.stroke(); cx.strokeStyle = '#e07a4f'; cx.beginPath(); cx.arc(128, 84, 66, Math.PI * .95, Math.PI * (.95 + 1.1 * Math.min(1, mph / 40))); cx.stroke(); cx.fillStyle = '#f3f6f8'; cx.textAlign = 'center'; cx.font = '700 50px system-ui, sans-serif'; cx.fillText(mph, 128, 92); cx.font = '600 18px system-ui, sans-serif'; cx.fillStyle = '#9aa7b2'; cx.fillText('mph', 128, 116); tx.needsUpdate = true; }; show(0);
  return { g, wheels: [], turnWheel: sw, max: .5, show };
}
const BUILD = { bike, scooter, car };

export function makeRides({ scene, cam, me, U, room, surf, yc, kerbs, onStreet, walk: WK, ground, noCar, mouth, beyond, onChange }) {
  let kind = 'walk', now = RIDES.walk, model = null, v = 0, steer = 0, lean = 0, slope = 0, look = 0, held = false, shut = false; const made = {}, P = paint(U);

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
    const ok = (k, i, j) => tar[k] && room(X(i), Z(j)) > .5 && i && j && i < NX - 1 && j < NZ - 1 && (main[k] || !noCar.some(([a, b, c, e]) => X(i) > a && X(i) < b && Z(j) > c && Z(j) < e));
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
  const road = (x, z) => { const o = beyond && beyond(); if (o && !inner(x, z)) return o.car(x, z); if (!knew && o && o.A && o.A.roads.length) roads(); /* the country has come since */ const u = clamp((x - WK.x0) / S, 0, NX - 1.001), w = clamp((z - WK.z0) / S, 0, NZ - 1.001), i = Math.floor(u), j = Math.floor(w), a = u - i, b = w - j, k = j * NX + i; return (DF[k] * (1 - a) + DF[k + 1] * a) * (1 - b) + (DF[k + NX] * (1 - a) + DF[k + NX + 1] * a) * b; };
  function nearest(x, z) { const o = beyond && beyond(); if (o && !inner(x, z)) return o.nearestRoad(x, z); let best = null, bd = 1e9; const [a, b] = cell(x, z), R = 90; for (let j = Math.max(1, b - R); j < Math.min(NZ - 1, b + R); j++) for (let i = Math.max(1, a - R); i < Math.min(NX - 1, a + R); i++) { if (DF[j * NX + i] < 1.5 || cross[j * NX + i]) continue; const d = (i - a) ** 2 + (j - b) ** 2; if (d < bd) { bd = d; best = [WK.x0 + i * S, WK.z0 + j * S]; } } return best; }
  const clearRun = (x, z, yaw, F, r) => { let n = 0; for (; n < 40; n++) if (F(x - Math.sin(yaw) * n, z - Math.cos(yaw) * n) < r) break; return n; };

  // glide along an edge instead of stopping dead at it
  function ease(F, r, x, z) { for (let n = 0; n < 4; n++) { const c = F(x, z); if (c >= r) return [x, z]; const e = .4, gx = F(x + e, z) - F(x - e, z), gz = F(x, z + e) - F(x, z - e), l = Math.hypot(gx, gz); if (l < .02) break; x += gx / l * (r - c + .01); z += gz / l * (r - c + .01); } return F(x, z) >= r - .07 ? [x, z] : null; }

  function set(k) { U.uHeadK.value = 0;
    if (!RIDES[k] || k === kind) return kind; if (model) model.g.visible = false; kind = k; now = RIDES[k]; v = steer = lean = look = 0; me.vx = me.vz = 0; me.clear = now.clear || .75; model = null;
    if (k !== 'walk') { model = made[k] ||= BUILD[k](P.m); if (!model.g.parent) scene.add(model.g); model.g.visible = true; me.pitch = k === 'car' ? -.03 : -.1; }
    if (k === 'car') { if (!DF) roads(); const [ci, cj] = cell(me.x, me.z); if (road(me.x, me.z) < 1.2 || (inner(me.x, me.z) && cross[Math.round(cj) * NX + Math.round(ci)])) { const p = nearest(me.x, me.z); if (p) [me.x, me.z] = p; else { onChange(kind = 'walk', now = RIDES.walk); model.g.visible = false; model = null; me.clear = .75; return kind; } }
      // point it along the road: the way you were already facing if the road goes there, otherwise the nearest way that does
      let best = me.yaw, most = -1e9; for (let i = -18; i <= 18; i++) { const h = me.yaw + i * Math.PI / 18; let d = 0; while (d < 30 && road(me.x - Math.sin(h) * d, me.z - Math.cos(h) * d) >= 1) d += .5; const n = d - Math.abs(i) * (d < 10 ? .2 : .55) - (d < 10 ? 20 : 0); if (n > most) { most = n; best = h; } } me.yaw = best;
      // and on the left
      const lx = -Math.cos(best), lz = Math.sin(best), to = (g) => { let d = 0; while (d < 12 && road(me.x + lx * g * d, me.z + lz * g * d) >= 1) d += .25; return d; }, L = to(1), W = L + to(-1); if (W > 3 && W < 12) { for (const share of [.2, .3, .4, .5]) { const m = L - W * share, x = me.x + lx * m, z = me.z + lz * m; if (clearRun(x, z, best, road, 1.3) >= Math.min(20, clearRun(me.x, me.z, best, road, 1))) { me.x = x; me.z = z; break; } } } }
    me.y = surf(me.x, me.z); onChange(kind, now); return kind;
  }
  // on a footpath or open ground a cyclist gets off and pushes
  const pushing = () => { const o = beyond && beyond(); return kind !== 'car' && !!o && !!o.rideable && !o.rideable(me.x, me.z); };
  function step(dt, f, r) {
    const push = pushing(); step.p = push;
    const R = push ? { ...now, top: 1.5, back: Math.min(1, now.back) } : now, isCar = kind === 'car'; const want = f > 0 ? f * R.top : f < 0 ? (v > .3 ? 0 : f * R.back) : 0, rate = f < 0 && v > .3 ? 9 : f ? R.acc * (1.25 - .7 * Math.abs(v) / R.top) : 1.6; v += clamp(want - v, -rate * dt, rate * dt); if (!f && Math.abs(v) < .05) v = 0;
    steer = lerp(steer, r, 1 - Math.exp(-(isCar ? 5 : 7) * dt)); const av = Math.abs(v); let w = av < .7 && (!f || shut) ? .9 * Math.min(1, 1 - av) : Math.min(R.turn, R.grip / Math.max(av, .1), av * (isCar ? .2 : .75) + (av > .1 ? .25 : 0)); me.yaw -= steer * w * dt * (v < -.1 ? -1 : 1);
    const F = isCar ? road : room, s = Math.sin(me.yaw), c = Math.cos(me.yaw), dx = -s * v * dt, dz = -c * v * dt; let x = me.x, z = me.z; const n = Math.max(1, Math.ceil(Math.hypot(dx, dz) / .12)); let stop = false;
    for (let i = 0; i < n; i++) { const g = v >= 0 ? 1 : -1, nose = isCar ? 1.7 : .75; const nx = x + dx / n, nz = z + dz / n, tip = room(nx - s * nose * g, nz - c * nose * g), q = (v && tip < (isCar ? .5 : .2) && tip <= room(x - s * nose * g, z - c * nose * g) + .001) ? null : ease(F, R.rad, nx, nz) || (F(nx, nz) > F(x, z) + .0005 ? [nx, nz] : null); /* the front stops at a wall, but may always back out of one */ if (!q) { stop = true; break; } [x, z] = q; }
    const went = Math.hypot(x - me.x, z - me.z), asked = Math.hypot(dx, dz); shut = stop || (Math.abs(f) > .1 && went < .002); if (stop) v *= Math.exp(-14 * dt); else if (asked > .001 && went < asked * .8) v *= Math.exp(-2.5 * dt);
    if (isCar && went > .001 && v > 1) { const h = Math.atan2(-(x - me.x), -(z - me.z)); let d = h - me.yaw; d = Math.atan2(Math.sin(d), Math.cos(d)); if (Math.abs(d) < 1.2) me.yaw += d * Math.min(1, 3 * dt); } // brushing a kerb turns the car along it
    me.x = x; me.z = z; me.vx = dx / dt; me.vz = dz / dt; const L = isCar ? 1.3 : .55, fy = surf(x - s * L, z - c * L), by = surf(x + s * L, z + c * L); me.y = lerp(me.y, (fy + by) / 2, 1 - Math.exp(-(isCar ? 9 : 12) * dt)); slope = lerp(slope, clamp(Math.atan2(fy - by, 2 * L), -.35, .35), 1 - Math.exp(-6 * dt));
    lean = lerp(lean, -steer * w * v * .12 * R.tilt * 4, 1 - Math.exp(-6 * dt)); if (!held && av > 1) look *= Math.exp(-1.6 * dt);
    me.bob += went * 1.1; const jig = isCar ? 0 : Math.sin(me.bob * 5.1) * .0025 * Math.min(1, av / 4);
    model.g.position.set(x, me.y + jig, z); model.g.rotation.set(slope, me.yaw, clamp(lean, -.3, .3), 'YXZ'); if (model.front) { model.front.position.copy(model.pivot).multiplyScalar(1); model.front.rotation.y = -steer * model.max * (1 - .72 * av / R.top); const q = -model.front.rotation.y, pz = model.pivot.z; model.front.position.set(Math.sin(q) * pz, 0, pz - Math.cos(q) * pz); } if (model.turnWheel) model.turnWheel.rotation.z = -steer * 1.5; for (const [o, rr] of model.wheels) o.rotation.x -= v * dt / rr;
    cam.position.set(x + c * R.side, me.y + R.eye + jig, z - s * R.side); cam.rotation.set(clamp(me.pitch + slope * .85, -1.2, 1.2), me.yaw + look, clamp(lean, -.3, .3) * .45, 'YXZ');
    // lamps come on with the street lights
    U.uHeadK.value = Math.min(1, U.uLamp.value / 2) * { car: 24, scooter: 9, bike: 6 }[kind]; U.uHead.value.set(me.x - s * 1.1, me.y + .72, me.z - c * 1.1); U.uHeadD.value.set(-s, -.075, -c).normalize();
    P.light(kind === 'car' ? .18 : 1); const mph = Math.round(av * 2.237); if (model.show) model.show(mph); if ($('mph').textContent !== String(mph)) $('mph').textContent = mph;
  }
  return { set, step, hide: () => { const m = model; if (m) m.g.visible = false; return () => { if (m && m === model) m.g.visible = true; }; }, get kind() { return kind; }, get pushing() { return kind !== 'walk' && !!step.p; }, get riding() { return kind !== 'walk'; }, get speed() { return v; }, turnHead: (d) => { look = clamp(look + d, -2.6, 2.6); }, hold: (on) => { held = on; }, roadAt: (x, z) => { if (!DF) roads(); return road(x, z); }, map: () => { if (!DF) roads(); return DF; } };
}
