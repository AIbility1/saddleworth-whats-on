// Nothing new is shown until the graphics card is ready for it. The country, the traffic, the wild things and the routes all arrive after the
// first picture. Drawing something whose materials are not ready stops everything while they are made, which on a phone looks like a crash. So
// whatever is added is kept back, its materials are made ready a few at a time in the background, and then it is let in a little at a time.
export function makeGate({ rd, scene, cam, targets }) {
  // a piece of the country is a group that fills up over several seconds, so what is put into anything already standing in the scene counts too
  let base = Object.getPrototypeOf(scene); while (!Object.prototype.hasOwnProperty.call(base, 'add')) base = Object.getPrototypeOf(base);
  const add = base.add, shut = new Set(), kinds = new Map(); let fresh = [], todo = [], ready = [], busy = 0, calls = [], full = null;
  const half = new Set(); // on the screen already, but not yet in what the windows and the wet road mirror
  base.add = function (...L) { add.apply(this, L); let r = this; while (r.parent) r = r.parent; if (r === scene) for (const o of L) if (o && o.isLight) lights.add(o); else if (o && !o.isCamera) fresh.push(o); return this; };
  // things alike in all that a material's program depends on share one kind, and one of them is made ready for all
  const kind = (m) => [].concat(m.material).map((q) => q.uuid).join() + '|' + Object.keys(m.geometry ? m.geometry.attributes : {}).sort().join() + '|' + !!m.isInstancedMesh + !!m.instanceColor + !!m.receiveShadow;
  // making a program ready asks the scene for its lights; walking through everything in it for a handful of lights, twice for each kind, took seconds in all
  const lights = new Set(); scene.traverse((o) => { if (o.isLight) lights.add(o); }); const lit = (o) => { for (let q = o; q; q = q.parent) { if (!q.visible) return false; if (q === scene) return true; } return false; }, ready1 = (few, t) => { rd.setRenderTarget(t); scene.traverseVisible = (f) => { for (const o of lights) if (lit(o)) f(o); }; try { rd.compile(few, cam, scene); } finally { delete scene.traverseVisible; } };
  const show = (h) => { if (shut.delete(h)) h.m.layers.mask = h.k; };
  const hold = (o) => o.traverse((m) => { if (m.isLight) lights.add(m); if (!(m.isMesh || m.isPoints || m.isLine || m.isSprite) || !m.layers.mask) return; const n = kind(m), q = kinds.get(n); if (q && q.done) { if (q.half) half.add(m); return; } const h = { m, k: m.layers.mask }; m.layers.mask = 0; shut.add(h); if (q) q.L.push(h); else { const e = { m, L: [h], done: false }; kinds.set(n, e); todo.push(e); } });
  const bytes = (m) => { let n = 2e4; const g = m.geometry; if (g) { for (const a of Object.values(g.attributes)) n += (a.array || a.data.array).byteLength; if (g.index) n += g.index.array.byteLength; } return n + (m.instanceMatrix ? m.instanceMatrix.array.byteLength : 0); };
  const off = (m, x, z) => { let s = m.boundingSphere; if (!s && m.geometry) { if (!m.geometry.boundingSphere) m.geometry.computeBoundingSphere(); s = m.geometry.boundingSphere; } if (!s) return 1e9; const e = m.matrixWorld.elements, c = s.center; return Math.hypot(e[0] * c.x + e[4] * c.y + e[8] * c.z + e[12] - x, e[2] * c.x + e[6] * c.y + e[10] * c.z + e[14] - z) - s.radius; }; // how far off it is
  // the first use of a program asks the graphics card what is in it, which waits for the card each time: done here one by one, or twenty new ones in one picture stop everything for a second or two
  const met = new WeakSet(), meet = async (L, ms) => { let t = performance.now(); for (const p of L) { if (met.has(p)) continue; met.add(p); p.getUniforms(); p.getAttributes(); if (performance.now() - t > ms) { await new Promise((ok) => setTimeout(ok, 12)); t = performance.now(); } } };
  const made = async (L) => { while (!L.every((p) => p.isReady())) await new Promise((ok) => setTimeout(ok, 40)); await meet(L, 4); };
  const mine = (m) => { const L = []; for (const q of [].concat(m.material)) { const P = rd.properties.get(q).programs; if (!P) return [...rd.info.programs]; L.push(...P.values()); } return L; }; // the programs one thing is drawn with
  const under = (m, g) => { for (let q = m; q; q = q.parent) if (q === g) return true; return false; };
  return {
    // the first picture: only what is in it is made ready, and all else waits its turn, soonest first what shares its materials with something seen
    async first(seen, bold, then, tell) { const K = new Map(), was = rd.getRenderTarget(); for (const m of seen) if (!K.has(kind(m))) K.set(kind(m), m); const L = [...K.values()]; const plain = L.filter((m) => [].concat(m.material).every(bold)); for (const [t, S] of [[targets[0], plain], [targets[1], L]]) ready1({ traverse: (f) => S.forEach(f), traverseVisible() {} }, t); rd.setRenderTarget(was);
      const P = [...rd.info.programs], t0 = performance.now(); for (;;) { const n = P.filter((p) => p.isReady()).length; tell(n, P.length); if (n === P.length || performance.now() - t0 > 45000) break; await new Promise((ok) => setTimeout(ok, 40)); }
      await meet(P, 60); full = then; for (const [n, m] of K) { const e = { m, L: [], done: true, half: !plain.includes(m) }; kinds.set(n, e); if (e.half) todo.push(e); else e.m = null; } for (const o of [...scene.children]) if (!o.isLight && !o.isCamera) hold(o); },
    frame() { // before each picture
      if (fresh.length) { for (const o of fresh) hold(o); fresh = []; }
      for (const t0 = performance.now(); todo.length && (busy < 6 || todo[0].now) && performance.now() - t0 < 6;) { const E = todo.splice(0, 1), was = rd.getRenderTarget(), few = { traverse: (f) => E.forEach((e) => f(e.m)), traverseVisible() {} }; busy++; // the lights are the scene's own
        for (const t of targets) ready1(few, t); rd.setRenderTarget(was);
        const all = made(E.flatMap((e) => mine(e.m))); // three's own waiting looks only at the last program of a material, and there is one for each target. Its own and nobody else's: waiting for all there were kept what was near behind what was over the hill, 10 to 30 seconds on a busy computer
        Promise.race([all, new Promise((ok) => setTimeout(ok, 45000))]).catch((e) => console.error('gate', e)).then(() => { busy--; for (const e of E) { e.done = true; if (e.half) { e.half = false; const n = kind(e.m); for (const m of half) if (kind(m) === n) half.delete(m); if (!half.size && full) { full(); full = null; } } if (e.now) ready.unshift(...e.L); else ready.push(...e.L); e.L = []; e.m = null; } }); }
      for (let room = 3e6; ready.length && room > 0;) { const h = ready.shift(); room -= bytes(h.m); show(h); } // about 3 MB at once
      if (!busy && !todo.length && !ready.length && calls.length) { for (const f of calls) f(); calls = []; } },
    all() { fresh = []; todo = []; ready = []; for (const h of [...shut]) show(h); for (const e of kinds.values()) { e.done = true; e.half = false; e.L = []; } half.clear(); }, // for the tests and for jumps: everything, now
    // leave out what is not ready to be mirrored; gives back the way to put it back
    half() { if (!half.size) return null; const L = []; for (const m of half) if (m.visible) { m.visible = false; L.push(m); } return () => { for (const m of L) m.visible = true; }; },
    idle: () => new Promise((ok) => { calls.push(ok); setTimeout(ok, 20000); }),
    // is all of this let in, and known here at all?
    ready(g) { for (const o of fresh) for (let q = o; q; q = q.parent) if (q === g) return false; let ok = true; g.traverse((m) => { if ((m.isMesh || m.isPoints || m.isLine || m.isSprite) && !m.layers.mask) ok = false; }); return ok; },
    // somebody is waiting for this, or soon will be: it goes before everything else, and does not wait for a free place
    soon(g) { for (const o of fresh) hold(o); fresh = []; const A = todo.filter((e) => e.L.some((h) => under(h.m, g))); if (!A.length) return; for (const e of A) e.now = true; todo = [...A, ...todo.filter((e) => !A.includes(e))]; },
    // and has waited long enough: it is let in as it is
    let(g) { this.soon(g); for (const h of [...shut]) if (under(h.m, g)) show(h); },
    // how many things within r metres are still being got ready
    near(x, z, r) { let n = fresh.length; for (const h of shut) if (!h.m.userData.off && h.m.parent && off(h.m, x, z) < r) n++; return n; },
    // what is closest is got ready first
    from(x, z) { const d = new Map(todo.map((e) => [e, e.L.reduce((a, h) => Math.min(a, off(h.m, x, z)), 1e9)])); todo.sort((a, b) => d.get(a) - d.get(b)); },
    get shut() { return shut.size; },
  };
}
