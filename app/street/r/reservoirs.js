// The reservoirs in the hills: valve towers and their footbridges, the overflow channels, the stone-faced banks.
// Sizes and heights are read off the 1 m survey; what each looks like comes from open photographs, which are looked at and never shown.
// Sources and guesses: scripts/street/around/facts/zz-reservoirs.json.
export function landmarks(kit) {
  const { Build, land, solid } = kit, list = [], pen = (G) => (n) => (G[n] ||= new Build()), free = (x, z, r, put) => list.push({ x, z, r, free: 1, put: (_, G) => put(pen(G)) });

  // a square stone tower: x, z, which way it faces, how wide, the bottom, the top of its wall, the top of its roof. door: the side its bridge comes to
  function tower(K, x, z, yaw, w, y0, y1, y2, door = 0) { const S = K('dark'), T = K('kerb'), c = Math.cos, s = Math.sin; S.box(x, y0, y1, z, w, w, yaw); T.box(x, y0 + (y1 - y0) * .42, y0 + (y1 - y0) * .42 + .22, z, w + .24, w + .24, yaw); T.box(x, y1, y1 + .28, z, w + .5, w + .5, yaw); K('slate').box(x, y1 + .28, y2, z, w + .36, w + .36, yaw, { taper: .12 }); K('iron').bar([x, y2 - .1, z], [x, y2 + .9, z], .03, { sides: 4 });
    for (let i = 0; i < 4; i++) { const a = yaw + door + i * Math.PI / 2, nx = s(a), nz = c(a), h = y1 - (i ? 1.75 : 2.35), hw = i ? .32 : .5, o = w / 2 + .02; K('black').box(x + nx * o, h, y1 - .35, z + nz * o, hw * 2, .05, a, { under: true }); for (const e of [-1, 1]) T.box(x + nx * o + nz * e * (hw + .11), h, y1 - .35, z + nz * o - nx * e * (hw + .11), .22, .12, a); T.box(x + nx * o, y1 - .35, y1 - .1, z + nz * o, hw * 2 + .5, .12, a); } }
  // a footbridge of steel lattice, from the dam out to the tower. Nobody but the water company goes on it: a gate shuts it
  function lattice(K, a, b, y) { const I = K('iron'), L = Math.hypot(b[0] - a[0], b[1] - a[1]), ux = (b[0] - a[0]) / L, uz = (b[1] - a[1]) / L, yaw = Math.atan2(-uz, ux), P = (d, o, h) => [a[0] + ux * d - uz * o, y + h, a[1] + uz * d + ux * o], n = Math.max(3, Math.round(L / 1.15)); K('wood').box((a[0] + b[0]) / 2, y - .08, y, (a[1] + b[1]) / 2, L, 1.1, yaw, { under: true });
    for (const o of [-.62, .62]) { for (const h of [-.2, 1]) I.bar(P(0, o, h), P(L, o, h), .055, { sides: 4 }); for (let i = 0; i <= n; i++) { const d = L * i / n; I.bar(P(d, o, -.2), P(d, o, 1), .03, { sides: 4 }); if (i < n) { I.bar(P(d, o, -.2), P(d + L / n, o, 1), .022, { sides: 3 }); I.bar(P(d, o, 1), P(d + L / n, o, -.2), .022, { sides: 3 }); } } } for (let k = 0; k <= 5; k++) I.bar(P(.12, -.62 + .248 * k, 0), P(.12, -.62 + .248 * k, 1.5), .02, { sides: 4 }); I.bar(P(.12, -.62, 1.5), P(.12, .62, 1.5), .03, { sides: 4 }); }
  // a channel laid with stone, down the way the overflow runs, with a step every so often where it falls
  function channel(K, p, w, lift = .06) { const S = K('dark'), Q = []; for (let i = 1; i < p.length; i++) { const [a, b] = [p[i - 1], p[i]], L = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.max(1, Math.round(L / 3)); for (let k = i > 1 ? 1 : 0; k <= n; k++) Q.push([a[0] + (b[0] - a[0]) * k / n, a[1] + (b[1] - a[1]) * k / n]); } let run = 0; const E = Q.map((q, i) => { const a = Q[Math.max(0, i - 1)], b = Q[Math.min(Q.length - 1, i + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, nx = -(b[1] - a[1]) / l * w / 2, nz = (b[0] - a[0]) / l * w / 2; return [[q[0] + nx, q[1] + nz], [q[0] - nx, q[1] - nz]]; });
    for (let i = 1; i < Q.length; i++) { const L = Math.hypot(Q[i][0] - Q[i - 1][0], Q[i][1] - Q[i - 1][1]), at = ([x, z]) => [x, land(x, z) + lift, z]; S.quad(at(E[i - 1][1]), at(E[i][1]), at(E[i][0]), at(E[i - 1][0]), [0, 1, 0], [[0, run], [0, run + L], [w, run + L], [w, run]]); run += L; } }

  // a bank faced with stone, from under the water up to its shoulder: the ring of the water's edge, its level, and how far up the bank it goes
  function facing(K, p, y, w) { const S = K('dark'), n = p.length, R = [-.8, 0, w * .33, w * .67, w]; let a2 = 0; for (let i = 0, j = n - 1; i < n; j = i++) a2 += p[j][0] * p[i][1] - p[i][0] * p[j][1]; const E = []; let run = 0; p.forEach((a, i) => { const b = p[(i + 1) % n], L = Math.hypot(b[0] - a[0], b[1] - a[1]), k = Math.max(1, Math.round(L / 3)); for (let t = 0; t < k; t++) E.push([a[0] + (b[0] - a[0]) * t / k, a[1] + (b[1] - a[1]) * t / k, run + L * t / k]); run += L; });
    const m = E.length, sg = a2 > 0 ? 1 : -1, N = E.map((_, i) => { const a = E[(i + m - 1) % m], b = E[(i + 1) % m], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return [(b[1] - a[1]) / l * sg, -(b[0] - a[0]) / l * sg]; }), at = (i, d) => { const x = E[i][0] + N[i][0] * d, z = E[i][1] + N[i][1] * d; return [x, d < 0 ? y - .4 : Math.max(y - .1, land(x, z) + .06), z]; };
    for (let i = 0; i < m; i++) { const j = (i + 1) % m, u = E[i][2], v = j ? E[j][2] : run; for (let r = 1; r < R.length; r++) { const A = at(i, R[r - 1]), B = at(j, R[r - 1]), C = at(j, R[r]), D = at(i, R[r]); S.quad(A, B, C, D, [-N[i][0] * .4, 1, -N[i][1] * .4], [[u, R[r - 1]], [v, R[r - 1]], [v, R[r]], [u, R[r]]]); } } }

  // Yeoman Hey: the tower out in the water, its footbridge to the dam, and the overflow round the north end
  free(-281.8, -2600, 4, (K) => { tower(K, -281.8, -2600, .545, 3.9, 69, 76.3, 77.9, 2.05); lattice(K, [-264.6, -2612.6], [-279.9, -2601.6], 74.3); });
  free(-300, -2738, 4, (K) => channel(K, [[-331, -2729], [-322, -2741], [-305, -2747], [-285, -2745], [-262, -2738], [-236, -2729]], 3.4));
  // Greenfield: the tower near the far end of the dam
  free(-1239, -2815, 4, (K) => { tower(K, -1239, -2815, .67, 3.7, 106.5, 113.4, 114.9, 2.45); lattice(K, [-1229.6, -2805.4], [-1237.4, -2813.4], 111.7); });
  // green rails where the road meets the end of the dam
  free(-1363, -2704, 4, (K) => { const I = K('iron'); for (const [a, b] of [[[-1371, -2712], [-1366, -2706.6]], [[-1353.4, -2706], [-1357.6, -2701.6]]]) { const L = Math.hypot(b[0] - a[0], b[1] - a[1]), n = 3, P = (t, h) => { const x = a[0] + (b[0] - a[0]) * t, z = a[1] + (b[1] - a[1]) * t; return [x, land(x, z) + h, z]; }; for (const h of [.55, 1.05]) I.bar(P(0, h), P(1, h), .028, { sides: 5 }); for (let i = 0; i <= n; i++) I.bar(P(i / n, -.1), P(i / n, 1.05), .03, { sides: 5 }); solid((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, L, .1, Math.atan2(-(b[1] - a[1]) / L, (b[0] - a[0]) / L)); } });
  // Chew: a big square tower on the edge of the dam
  free(1341.5, -5286, 5, (K) => { const y = land(1341.5, -5286); tower(K, 1341.5, -5286, .616, 5.2, y - 3, 330.6, 332.1); solid(1341.5, -5286, 5.4, 5.4, .616); });
  // Brun Clough: the banks are faced with stone
  free(-4230, 110, 4, (K) => facing(K, [[-4283.9, 155.7], [-4262.1, 76.1], [-4242.8, 71.4], [-4231.4, 35.9], [-4235, 30.9], [-4233.4, 28.2], [-4165.1, 64.2], [-4205.3, 205.5], [-4279.3, 160.5], [-4282.6, 157.7]], 214.59, 2.6));
  // Castleshaw: the upper tower in the water, and a valve house below each dam
  free(-3540.6, 2144.6, 4, (K) => tower(K, -3540.6, 2144.6, .37, 4.4, 91, 98.8, 100.4));
  free(-3510, 2287, 4, (K) => { const y = land(-3510, 2287); tower(K, -3510, 2287, .37, 4.1, y - .5, y + 3.1, y + 4.4); solid(-3510, 2287, 4.3, 4.3, .37); });
  free(-2951, 2320.5, 3, (K) => { const y = land(-2951, 2320.5); tower(K, -2951, 2320.5, .1, 3, y - .5, y + 2.6, y + 3.6); solid(-2951, 2320.5, 3.2, 3.2, .1); });
  return list;
}
