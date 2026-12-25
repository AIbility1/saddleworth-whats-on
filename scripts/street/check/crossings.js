// Runs in the page. Drives a car over each crossing in ROUTES (crossings.mjs), at the car's own speed, on the road's own line, with the pedal held and no help.
(async () => {
  const S = STREET, A = S.around, R = S.ride, me = S.me, out = [], DT = 1 / 30, rest = (ms) => new Promise((ok) => setTimeout(ok, ms));
  for (const q of ROUTES) {
    const P = q.p, near = (a, b, d) => Math.hypot(a[0] - b[0], a[1] - b[1]) < d; R.set('walk'); Object.assign(me, { x: P[0][0], z: P[0][1], vx: 0, vz: 0 });
    // both sides of the edge are here, as they are after a few seconds' drive towards it
    const ends = [P[0], P[P.length - 1]]; if (!ends.every((e) => A.at(...e))) await A.settled(); for (let i = 0; i < 400 && !ends.every((e) => A.at(...e)); i++) { A.frame(); await rest(50); }
    // a farm drive too narrow for a car is no fault of the edge: it is one all the way along
    if (P.filter((e) => R.roadAt(...e) < 1).length > P.length * .8) { out.push({ ...q, p: 0, thin: true, why: '' }); continue; }
    const yaw = Math.atan2(-(P[3][0] - P[0][0]), -(P[3][1] - P[0][1])); me.yaw = yaw; me.y = S.surf(me.x, me.z); let got = R.set('car'); for (const e of P) { if (got === 'car') break; Object.assign(me, { x: e[0], z: e[1] }); got = R.set('car'); } if (got !== 'car') { out.push({ ...q, p: 0, why: 'no room for a car at the start' }); continue; }
    Object.assign(me, { x: P[0][0], z: P[0][1], yaw }); me.y = S.surf(me.x, me.z);
    let i = 0, still = 0, t = 0, step = 0, where = null, stop = null, slow = 99, low = 9; const D0 = R.roadAt(me.x, me.z);
    for (; t < 60 && i < P.length - 1; t += DT) {
      while (i < P.length - 1 && near(P[i], [me.x, me.z], 4)) i++;
      const w = Math.atan2(-(P[i][0] - me.x), -(P[i][1] - me.z)) - me.yaw, turn = Math.atan2(Math.sin(w), Math.cos(w)), f = P[Math.min(P.length - 1, i + 6)], g = Math.atan2(-(f[0] - me.x), -(f[1] - me.z)) - me.yaw, bend = Math.max(Math.abs(turn), Math.abs(Math.atan2(Math.sin(g), Math.cos(g)))), top = bend > .5 ? 3 : bend > .2 ? 7 : 13.4;
      const x = me.x, z = me.z, y = S.surf(x, z); R.step(DT, Math.abs(R.speed) > top ? -.3 : 1, Math.max(-1, Math.min(1, -turn * 2.5)));
      const go = Math.hypot(me.x - x, me.z - z), up = Math.abs(S.surf(me.x, me.z) - y); if (up - go * .3 > step) { step = up - go * .3; where = [me.x, me.z]; }
      const off = Math.hypot(me.x - q.at[0], me.z - q.at[1]); if (off < 8) { slow = Math.min(slow, Math.abs(R.speed)); low = Math.min(low, R.roadAt(me.x, me.z)); }
      if (go < .01) { if (++still > 45) { stop = [me.x, me.z]; break; } } else still = 0;
    }
    const n = (v) => Math.round(v * 100) / 100; out.push({ ...q, p: 0, t: n(t), step: n(step), where: where && where.map(n), slow: n(slow), low: n(low), start: n(D0), why: stop ? 'stopped' : t >= 60 ? 'ran out of time' : '', stop: stop && [...stop.map(n), n(R.roadAt(...stop)), n(A.room(...stop)), n(Math.hypot(stop[0] - q.at[0], stop[1] - q.at[1])), (A.at(...stop) || {}).id] });
    if (out.length % 6 === 0) { A.frame(); await rest(5); }
  }
  R.set('walk'); return JSON.stringify(out);
})()
