// The slower ways of getting about, fetched after everything else: a tractor, a narrowboat and a paraglider. Each is a file of its own; this one gives them their buttons and their lines in the panel.
import * as TR from './tractor.js'; import * as BO from './boat.js'; import * as WI from './wing.js';
const $ = (i) => document.getElementById(i), rest = (ms) => new Promise((ok) => setTimeout(ok, ms));
export async function makeMachines(E) {
  const { AR, me, ride, life, places, play, canvas, moved } = E, out = {}; let busy = false;
  // to a place, wherever it is on the map, facing the right way
  E.go = async (n, x, z, yaw) => { if (busy) return false; busy = true; try { if (AR.at(x, z) && Math.hypot(me.x - x, me.z - z) < 300) { ride.set('walk'); Object.assign(me, { x, z, yaw, vx: 0, vz: 0, pitch: 0 }); me.y = AR.surf(x, z); moved(); return true; } const p = AR.pieces.find((q) => x >= q.box[0] && x <= q.box[1] && z >= q.box[2] && z <= q.box[3]); return !!places() && !!p && await places().go({ id: 'go', n, tile: p.id, at: [x, z, yaw] }); } finally { busy = false; } };
  E.page = (title, say, L, act) => play.page(title, `<p class="kind">${say}</p>${L.map((q) => `<button class="town" data-k="${q[0]}"><b>${q[1]}</b><span>${q[2]}</span></button>`).join('')}`, (p) => { for (const b of p.querySelectorAll('[data-k]')) b.onclick = () => { play.shut(); canvas.focus(); act(b.dataset.k); }; });
  E.data = await fetch(new URL('data/machines.json', import.meta.url)).then((r) => r.json()); E.moored = () => AR.here.filter((t) => t.A.boat).map((t) => ({ x: t.A.boat[0], z: t.A.boat[1], yaw: t.A.boat[2], half: 7.6 }));
  const add = (k, m, make) => { const t = make(E); ride.more(k, m.SPEC, t); out[k] = t; const b = document.createElement('button'); b.dataset.ride = k; b.setAttribute('aria-pressed', 'false'); b.textContent = `${m.SPEC.icon} ${m.SPEC.name}`; $('rides').append(b); return t; };
  add('tractor', TR, TR.makeTractor); add('boat', BO, BO.makeBoat); add('wing', WI, WI.makeWing);
  play.add({ id: 'boat', icon: '🛶', name: 'Narrowboat', note: () => 'On the canal, through the locks', start: () => out.boat.page() }); play.add({ id: 'wing', icon: '🪂', name: 'Paraglider', note: () => 'Off the tops and down to a field', start: () => out.wing.page() });
  (async () => { for (;;) { const T = life() && life().traffic; if (T) { for (const k in out) if (out[k].draw) T.more(out[k].draw); return; } await rest(250); } })(); // whoever is at the wheel is drawn with everybody else
  return Object.assign(out, { frame(dt) { for (const k in out) if (out[k].frame) out[k].frame(dt); }, go: E.go });
}
