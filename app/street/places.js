// Getting from one village to the next: the "Go to" list, the village's name as you arrive, its name on a sign where the road comes in, and finger
// posts at the junctions. The villages are in data/r/villages.json; where each sign stands is worked out by scripts/street/signs.mjs.
import * as T from './lib/three.street.js';
import { Build } from './build.js';
const $ = (i) => document.getElementById(i), esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c])), rest = (ms) => new Promise((ok) => setTimeout(ok, ms));
const get = (f) => fetch(f).then((r) => (r.ok ? r.json() : null)).catch(() => null), miles = (m) => (m < 320 ? 'You are here' : (m / 1609.34).toFixed(1) + ' miles away');
export const villages = (dir) => get(dir + 'r/villages.json').then((d) => (d ? d.villages : []));
// which village a link asks for (?village=lees, or ?v=lees as before), if the country it stands in is here
export async function wanted(dir, id) { if (!id) return null; const v = (await villages(dir)).find((q) => q.id === id.toLowerCase()); if (!v || v.id === 'uppermill') return null; if (v.tile === 'home') return v; const t = await fetch(dir + 'r/' + v.tile + '/around.json', { method: 'HEAD' }).catch(() => null); return t && t.ok ? v : null; }

export async function makePlaces({ dir, scene, me, U, AR, ride, touch, canvas, moved, life, centres }) {
  const V = (await villages(dir)).filter((v) => v.tile === 'home' || AR.pieces.some((p) => p.id === v.tile && p.state !== 'none')); if (!V.length) return null;

  // ---------- going there
  let CV = null; const wait = async (ms) => { await rest(ms); AR.frame(); if (CV) CV.frame(); };
  const cover = (on, name = '') => { const L = $('load'); if (on) { L.querySelector('b').textContent = name; $('load-t').textContent = 'On the way…'; } L.classList.toggle('off', !on); };
  let going = false; async function go(v, at) { if (going) return false; going = true; cover(true, v.n); ride.set('walk'); AR.hurry(true); try {
      const p = v.at || [v.x, v.z]; Object.assign(me, { x: p[0], z: p[1], vx: 0, vz: 0, pitch: .03 }); if (v.at) me.yaw = p[2]; for (let i = 0; i < 1200 && !AR.at(me.x, me.z); i++) { if (AR.pieces.some((q) => q.id === v.tile && q.state === 'none')) return false; await wait(50); }
      if (!AR.at(me.x, me.z)) return false; if (centres) { CV = await centres(); if (CV) { CV.frame(); await CV.settled(v.id); } }
      if (!v.at) { const s = AR.nearestRoad(p[0], p[1]); if (s) { me.x = s[0]; me.z = s[1]; const q = along(me.x, me.z); if (q !== null) me.yaw = q; } }
      me.y = AR.surf(me.x, me.z); if (at && life) life.visit(at); moved(); for (let i = 0; i < 300 && AR.waiting() < 60; i++) await wait(50); inside = v.id; hello(v.n); return true;
    } finally { AR.hurry(false); cover(false); going = false; } }
  // along the road, whichever way is the clearer view
  const along = (x, z) => { let b = null; for (let a = 0; a < 6.283; a += .131) { let n = 0; while (n < 60 && AR.car(x - Math.sin(a) * n, z - Math.cos(a) * n) > .9) n += 2; if (!b || n > b[0]) b = [n, a]; } return b && b[0] > 6 ? b[1] : null; };
  // ---------- the list
  const B = $('goto-b'), P = $('goto'), shut = () => { if (P.hidden) return; P.hidden = true; B.setAttribute('aria-expanded', false); if (['card', 'events', 'walks'].every((i) => $(i).hidden)) document.body.classList.remove('carded'); canvas.focus(); };
  const list = () => { const L = V.map((v) => [Math.hypot(me.x - v.x, me.z - v.z), v]); P.innerHTML = `<button class="x" aria-label="Close">✕</button><h2>Go to</h2><p class="kind">One map: you can also walk, ride or drive to any of them.</p>${L.map(([d, v]) => `<button class="town" data-v="${v.id}"><b>${esc(v.n)}</b><span>${miles(d)}</span></button>`).join('')}`; P.querySelector('.x').onclick = shut; for (const b of P.querySelectorAll('[data-v]')) b.onclick = () => { shut(); go(V.find((v) => v.id === b.dataset.v)); }; };
  B.hidden = false; B.onclick = () => { if (!P.hidden) return shut(); for (const i of ['card', 'events', 'walks']) $(i).hidden = true; $('walks-b').setAttribute('aria-expanded', false); list(); P.hidden = false; P.scrollTop = 0; B.setAttribute('aria-expanded', true); document.body.classList.add('carded'); };
  for (const i of ['whatson', 'walks-b']) $(i).addEventListener('click', () => { P.hidden = true; B.setAttribute('aria-expanded', false); }, true); addEventListener('keydown', (e) => { if (e.code === 'Escape') shut(); });
  // ---------- the name as you arrive
  let inside = null, begun = false, timer = 0; const hello = (n) => { const e = $('place'); e.textContent = n; e.hidden = false; requestAnimationFrame(() => e.classList.add('on')); clearTimeout(timer); timer = setTimeout(() => e.classList.remove('on'), 4200); };
  const arrive = () => { let b = null; for (const v of V) { const d = Math.hypot(me.x - v.x, me.z - v.z) / v.r; if (d < (inside === v.id ? 1.25 : 1) && (!b || d < b[0])) b = [d, v]; } const id = b ? b[1].id : null, first = !begun; begun = true; if (id === inside) return; inside = id; if (id && !first) hello(b[1].n); };

  // ---------- the signs. One picture holds all the lettering: names on the left, distances on the right
  const S = (await get(dir + 'r/signs.json')) || { gates: [], posts: [] }, names = [...new Set([...S.gates.map((g) => g[3]), ...S.posts.flatMap((p) => p.slice(2).map((a) => a[0]))])], far = [...new Set(S.posts.flatMap((p) => p.slice(2).map((a) => a[1])))], RH = 48, NW = 320, FW = 80, COL = 2, rows = Math.max(names.length, Math.ceil(far.length / COL), 1), cv = document.createElement('canvas'); cv.width = NW + FW * COL; cv.height = rows * RH;
  { const g = cv.getContext('2d'); g.fillStyle = '#eceae2'; g.fillRect(0, 0, cv.width, cv.height); g.fillStyle = '#16171a'; g.textBaseline = 'middle'; g.textAlign = 'center'; g.font = "700 33px 'Arial Narrow', Arial, sans-serif"; names.forEach((n, i) => g.fillText(n.toUpperCase(), NW / 2, i * RH + RH / 2 + 2, NW - 30)); g.font = '700 32px Arial, sans-serif'; far.forEach((n, i) => g.fillText(n, NW + FW * (i % COL) + FW / 2, Math.floor(i / COL) * RH + RH / 2 + 2, FW - 10)); }
  const tx = new T.CanvasTexture(cv); tx.colorSpace = T.SRGBColorSpace; tx.anisotropy = 4; const face = new T.MeshStandardMaterial({ map: tx, roughness: .5, side: T.DoubleSide, emissive: new T.Color(.9, .9, .86), emissiveMap: tx }), white = new T.MeshStandardMaterial({ color: 0xb9b7ae, roughness: .6 }), black = new T.MeshStandardMaterial({ color: 0x0c0d0e, roughness: .55 });
  // a name fills its board: only as much of the picture's row as the board is wide
  const uvN = (n, w, h) => { const i = names.indexOf(n), k = Math.min(1, w / h * RH / NW) * NW / 2 - 2; return [(NW / 2 - k) / cv.width, 1 - (i + 1) * RH / cv.height + .002, (NW / 2 + k) / cv.width, 1 - i * RH / cv.height - .002]; }, uvF = (n) => { const i = far.indexOf(n), c = i % COL, r = Math.floor(i / COL); return [(NW + c * FW + 2) / cv.width, 1 - (r + 1) * RH / cv.height + .002, (NW + (c + 1) * FW - 2) / cv.width, 1 - r * RH / cv.height - .002]; };
  // a lettered board: its middle, which way it faces, half its width and height, and how far proud of the wood
  const board = (F, x, y, z, yaw, w, h, uv, o) => { const nx = Math.sin(yaw), nz = Math.cos(yaw), at = (a, b) => [x + nz * a + nx * o, y + b, z - nx * a + nz * o]; F.quad(at(-w, -h), at(w, -h), at(w, h), at(-w, h), [nx, 0, nz], [[uv[0], uv[1]], [uv[2], uv[1]], [uv[2], uv[3]], [uv[0], uv[3]]]); };
  function gate([x, z, yaw, n]) { const W = new Build(), K = new Build(), F = new Build(), y = AR.surf(x, z), rx = Math.cos(yaw), rz = -Math.sin(yaw), w = .32 + n.length * .055; for (const s of [-1, 1]) { const u = x + rx * s * w * .7, v = z + rz * s * w * .7; W.box(u, Math.min(y, AR.surf(u, v)) - .3, y + 1.04, v, .06, .06, yaw); } K.box(x + Math.sin(yaw) * .045, y + .67, y + 1.07, z + Math.cos(yaw) * .045, w * 2 + .05, .02, yaw, { under: true }); board(F, x, y + .87, z, yaw, w, .175, uvN(n, w * 2, .35), .062); return [W, K, F]; }
  function post([x, z, ...arms]) { const W = new Build(), K = new Build(), F = new Build(), y = AR.surf(x, z); W.box(x, y - .3, y + 2.8, z, .1, .1, .4); K.box(x, y - .02, y + .5, z, .112, .112, .4); K.box(x, y + 2.8, y + 2.88, z, .13, .13, .4, { taper: .3 });
    arms.forEach(([n, d, dir_], i) => { const dx = Math.cos(dir_), dz = Math.sin(dir_), h = y + 2.55 - i * .25, w = .06 + n.length * .032, len = w * 2 + .3, mid = .06 + len / 2; W.box(x + dx * mid, h, h + .2, z + dz * mid, len, .03, Math.atan2(-dz, dx), { under: true });
      // the name comes first as you read, whichever side you read it from
      for (const s of [1, -1]) { const f = Math.atan2(-dz * s, dx * s), a = .06 + (s > 0 ? .03 + w : len - .03 - w), b = .06 + (s > 0 ? len - .13 : .13); board(F, x + dx * a, h + .1, z + dz * a, f, w, .092, uvN(n, w * 2, .184), .0165); board(F, x + dx * b, h + .1, z + dz * b, f, .115, .069, uvF(d), .0165); } }); return [W, K, F]; }
  const up = new Map(); let lx = 1e9, lz = 1e9, beat = 0; AR.on((t, on) => { lx = 1e9; if (!on) { for (const s of up.get(t.id) || []) { scene.remove(s.g); s.g.traverse((o) => { if (o.geometry) o.geometry.dispose(); }); } up.delete(t.id); return; }
    up.set(t.id, [...S.gates.map((q) => [q, gate]), ...S.posts.map((q) => [q, post])].filter(([[x, z]]) => AR.at(x, z) === t).map(([q, f]) => { const [W, K, F] = f(q), g = new T.Group(); g.add(W.mesh(white)); g.add(K.mesh(black, false)); g.add(F.mesh(face, false)); g.matrixAutoUpdate = false; g.visible = false; scene.add(g); AR.block(q[0], q[1], .12, .12, 0, t.id); return { x: q[0], z: q[1], g }; })); });
  return { list: V, go, signs: S, get inside() { return inside; }, frame() { face.emissiveIntensity = .012 + .05 * U.uLamp.value; if (Math.hypot(me.x - lx, me.z - lz) > 6) { lx = me.x; lz = me.z; for (const L of up.values()) for (const s of L) s.g.visible = Math.hypot(s.x - lx, s.z - lz) < (touch ? 90 : 170); } if (++beat % 20 === 0 && !going) arrive(); } };
}
