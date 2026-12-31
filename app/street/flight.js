// How a ball flies, bounces and rolls on a pitch, and what stops it: the ground, posts, bar, net, hoop, walls and hedges. Numbers only, no drawing, so check/kick.mjs can kick a
// thousand balls without a browser. A pitch's own directions are used (pitches.js): u along it, v across, y up, all in metres.
const clamp = (v, a, b) => Math.min(b, Math.max(a, v)), G = 9.81, STEP = 1 / 120, FASTEST = 34;
// how big, how much the air slows it, how much of a bounce it keeps, what rolling costs it on grass (m/s each second)
export const KINDS = { foot: { r: .11, air: .0125, keep: .56, roll: 1.3 }, basket: { r: .12, air: .019, keep: .76, roll: .9 }, rugby: { r: .13, air: .011, keep: .46, roll: 2.4 } };

// walls, hedges, fences and houses: never through one, and over it only above its top. Each is { au, av, bu, bv, top, half, keep }
export function walls(b, u0, v0, segs, out) {
  for (const g of segs) { if (b.y - b.r > g.top) continue; const eu = g.bu - g.au, ev = g.bv - g.av, q = eu * eu + ev * ev || 1, t = clamp(((b.u - g.au) * eu + (b.v - g.av) * ev) / q, 0, 1), cu = g.au + eu * t, cv = g.av + ev * t, d = Math.hypot(b.u - cu, b.v - cv), l = Math.sqrt(q), nu = -ev / l, nv = eu / l, a0 = (u0 - g.au) * nu + (v0 - g.av) * nv, a1 = (b.u - g.au) * nu + (b.v - g.av) * nv, R = b.r + g.half; let cut = false; if (a0 * a1 < 0) { const f = a0 / (a0 - a1), w = ((u0 + (b.u - u0) * f - g.au) * eu + (v0 + (b.v - v0) * f - g.av) * ev) / q; cut = w >= 0 && w <= 1; } if (d >= R && !cut) continue;
    const side = Math.sign(a0) || 1; let mu, mv; if (t > 0 && t < 1 || cut) { mu = nu * side; mv = nv * side; const m = cut ? clamp(((b.u - g.au) * eu + (b.v - g.av) * ev) / q, 0, 1) : t; b.u = g.au + eu * m + mu * (R + .002); b.v = g.av + ev * m + mv * (R + .002); } else { mu = (b.u - cu) / (d || 1); mv = (b.v - cv) / (d || 1); b.u = cu + mu * (R + .002); b.v = cv + mv * (R + .002); } const w = b.du * mu + b.dv * mv; if (w < 0) { b.du -= (1 + g.keep) * w * mu; b.dv -= (1 + g.keep) * w * mv; if (w < -1) out.push('wall'); } } }
// those within reach of a ball in the next moment
export const close = (b, segs, dt) => { const m = 2.5 + Math.hypot(b.du, b.dv) * dt; return segs.filter((g) => Math.min(g.au, g.bu) < b.u + m && Math.max(g.au, g.bu) > b.u - m && Math.min(g.av, g.bv) < b.v + m && Math.max(g.av, g.bv) > b.v - m); };

export function makeField(p, ground, segs = [], hard = p.k === 'court') {
  const E = []; for (const s of [-1, 1]) { // the two ends
    if (p.G) { const L = p.G.line, h = p.G.w / 2, y0 = (ground(s * L, -h) + ground(s * L, h)) / 2; E.push({ s, L, h, y0, Y: y0 + p.G.h, foot: p.G.foot, top: p.G.top, net: true, posts: [[0, -h, .06, 1e9], [0, h, .06, 1e9]] }); }
    if (p.R) { const L = p.R.line, h = p.R.gap / 2, y0 = (ground(s * L, -h) + ground(s * L, h)) / 2; E.push({ s, L, h, y0, Y: y0 + p.R.bar, tall: y0 + p.R.top, posts: [[0, -h, .06, 1e9], [0, h, .06, 1e9], [0, -h, .23, y0 + 1.8], [0, h, .23, y0 + 1.8]] }); } }
  const O = p.O ? [-1, 1].map((s) => { const y0 = ground(s * p.O.out, 0); return { s, u: s * p.O.out, y: y0 + p.O.y, y0, r: p.O.r, board: p.O.board + .05, pole: p.l / 2 + (p.G ? p.G.foot + .35 : .6) }; }) : [];
  // a post: a round upright thing at (pu, pv) up to a height
  const post = (b, u0, v0, pu, pv, rad, top) => { if (b.y - b.r > top) return false; const eu = b.u - u0, ev = b.v - v0, t = clamp(((pu - u0) * eu + (pv - v0) * ev) / (eu * eu + ev * ev || 1), 0, 1), qu = u0 + eu * t, qv = v0 + ev * t; let nu = qu - pu, nv = qv - pv, d = Math.hypot(nu, nv); const R = b.r + rad; if (d >= R) return false; if (d < 1e-4) { nu = -eu || 1; nv = -ev; d = Math.hypot(nu, nv); } nu /= d; nv /= d;
    const s = b.du * nu + b.dv * nv; b.u = pu + nu * (R + .002); b.v = pv + nv * (R + .002); if (s < 0) { b.du -= 1.6 * s * nu; b.dv -= 1.6 * s * nv; } return -s > .5; };
  function step1(b, dt, out) { const u0 = b.u, y0 = b.y, v0 = b.v, sp = Math.hypot(b.du, b.dy, b.dv), k = 1 - Math.min(.5, b.air * sp * dt); b.dy -= G * dt; b.du *= k; b.dy *= k; b.dv *= k; if (b.bend && b.fly) { const h = b.bend * dt; [b.du, b.dv] = [b.du - b.dv * h, b.dv + b.du * h]; } if (sp > FASTEST) { const q = FASTEST / sp; b.du *= q; b.dy *= q; b.dv *= q; } b.u += b.du * dt; b.y += b.dy * dt; b.v += b.dv * dt;
    // the ends
    for (const e of E) { const s = e.s, d0 = s * u0 - e.L, d1 = s * b.u - e.L; if (Math.min(d0, d1) > 4 || Math.max(d0, d1) < -3) continue; const over = d0 < d1 ? clamp((b.r - d0) / (d1 - d0 || 1), 0, 1) : 0, va = v0 + (b.v - v0) * over, ya = y0 + (b.y - y0) * over;
      for (const [pd, pv, rad, top] of e.posts) if (post(b, u0, v0, s * (e.L + pd), pv, rad, Math.min(top, e.tall || e.Y))) out.push('post');
      // the bar
      { const dn = s * b.u - e.L, eu = dn - d0, ey = b.y - y0, t = clamp((-d0 * eu + (e.Y - y0) * ey) / (eu * eu + ey * ey || 1), 0, 1); let nu = d0 + eu * t, ny = y0 + ey * t - e.Y; const d = Math.hypot(nu, ny), R = b.r + .06; if (Math.abs(b.v) < e.h && d < R) { if (d < 1e-4) { nu = -1; ny = 0; } else { nu /= d; ny /= d; } const q = b.du * s * nu + b.dy * ny; b.u = s * (e.L + nu * (R + .002)); b.y = e.Y + ny * (R + .002); if (q < 0) { b.du -= 1.6 * q * nu * s; b.dy -= 1.6 * q * ny; } if (-q > .5) out.push('bar'); } }
      if (e.net) { const deep = (y) => e.foot + (e.top - e.foot) * clamp((y - e.y0) / (e.Y - e.y0), 0, 1), d = s * b.u - e.L;
        if (d0 < b.r && d >= b.r && Math.abs(va) < e.h && ya < e.Y) { if (!b.in) out.push('goal'); b.in = e; }
        const f0 = d0 - deep(y0), f1 = d - deep(b.y), R = b.r * .8, inY = Math.min(b.y, y0) < e.Y + .02, inV = Math.abs(b.v) < e.h + R && Math.abs(v0) < e.h + R; const soft = (q) => { b.du *= q; b.dv *= q; b.dy *= q; b.bend = 0; out.push('net'); };
        if (inV && inY && d0 > -.02 && f0 <= 0 && f1 > -R) { b.u = s * (e.L + deep(b.y) - R); if (b.du * s > 0) { b.du *= -.1; soft(.45); } }
        else if (inV && inY && f0 > 0 && f1 < R && d > -.3) { b.u = s * (e.L + deep(b.y) + R); if (b.du * s < 0) { b.du *= -.2; soft(.5); } }
        const dd = s * b.u - e.L, room = deep(b.y); if (dd > 0 && dd < room && b.y < e.Y) { const a0 = Math.abs(v0), a = Math.abs(b.v), q = Math.sign(v0) || 1; if (a0 <= e.h && a > e.h - R) { b.v = q * (e.h - R); if (b.dv * q > 0) { b.dv *= -.1; soft(.5); } } else if (a0 > e.h && (a < e.h + R || Math.sign(b.v) !== q)) { b.v = q * (e.h + R); if (b.dv * q < 0) { b.dv *= -.2; soft(.5); } } }
        if (dd > 0 && dd < e.top + b.r && Math.abs(b.v) < e.h) { if (y0 <= e.Y && b.y > e.Y - R && y0 < e.Y) { b.y = e.Y - R; if (b.dy > 0) { b.dy *= -.1; soft(.6); } } else if (y0 > e.Y && b.y < e.Y + R) { b.y = e.Y + R; if (b.dy < 0) b.dy *= -.25; b.du += s * 3 * dt; } } /* what lands on top of a net rolls off the back */ }
      else if (d0 < 0 && s * b.u - e.L >= 0) { const t = -d0 / (d1 - d0 || 1), vb = v0 + (b.v - v0) * t, yb = y0 + (b.y - y0) * t; if (Math.abs(vb) < e.h && yb > e.Y && !b.in) { out.push('over'); b.in = e; } } }
    // the hoops
    for (const o of O) { if (Math.abs(b.u - o.u) > 3 || Math.abs(b.v) > 2) continue; if (post(b, u0, v0, o.s * o.pole, 0, .075, o.y0 + 3.35)) out.push('post');
      { const c = o.s * o.board, a0 = u0 - c, a1 = b.u - c, R = b.r + .025; if (Math.abs(b.v) < .9 + b.r * .5 && b.y > o.y0 + 2.9 - b.r * .5 && b.y < o.y0 + 3.95 + b.r * .5 && (Math.abs(a1) < R || a0 * a1 < 0)) { const q = Math.sign(a0) || -o.s; b.u = c + q * (R + .001); if (b.du * q < 0) { if (Math.abs(b.du) > .5) out.push('board'); b.du *= -.62; } } }
      const du = b.u - o.u, h = Math.hypot(du, b.v), y1 = b.y; if (y0 > o.y && y1 <= o.y && h < o.r - .03) { if (!b.in) out.push('basket'); b.in = o; } let nu = h > 1e-4 ? du / h : 1, nv = h > 1e-4 ? b.v / h : 0; const a = h - o.r, c = b.y - o.y, d = Math.hypot(a, c), R = b.r + .012; if (d < R && d > 1e-4) { const x = a / d * nu, z = a / d * nv, y = c / d, q = b.du * x + b.dy * y + b.dv * z; b.u += x * (R - d); b.y += y * (R - d); b.v += z * (R - d); if (q < 0) { b.du -= 1.5 * q * x; b.dy -= 1.5 * q * y; b.dv -= 1.5 * q * z; if (q < -1) out.push('rim'); } } if (h < o.r && b.y < o.y && b.y > o.y - .45 && b.dy < 0) { b.du *= 1 - 6 * dt; b.dv *= 1 - 6 * dt; } }
    walls(b, u0, v0, b.near || segs, out);
    // the ground
    const g = ground(b.u, b.v), e = .4; b.fly = b.y - b.r > g + .02; if (b.y - b.r <= g) { let nu = -(ground(b.u + e, b.v) - ground(b.u - e, b.v)) / (2 * e), nv = -(ground(b.u, b.v + e) - ground(b.u, b.v - e)) / (2 * e), l = Math.hypot(nu, 1, nv); nu /= l; nv /= l; const ny = 1 / l; b.y = g + b.r; const q = b.du * nu + b.dy * ny + b.dv * nv, keep = q < -1.1 ? b.keep * (hard ? 1.08 : 1) : 0; if (q < 0) { b.du -= (1 + keep) * q * nu; b.dy -= (1 + keep) * q * ny; b.dv -= (1 + keep) * q * nv; }
      if (keep) { out.push('bounce'); const f = hard ? .9 : .78; b.du *= f; b.dv *= f; b.bend = 0; if (b.k === 'rugby') { b.toss = (b.toss * 9301 + 49297) % 233280; const a = (b.toss / 233280 - .5) * 1.5, c = Math.cos(a), s = Math.sin(a); [b.du, b.dv] = [b.du * c - b.dv * s, b.du * s + b.dv * c]; b.dy *= .7 + b.toss / 233280 * .8; } } // it never bounces true
      else { const sp1 = Math.hypot(b.du, b.dv), cost = b.roll * (hard ? .55 : 1) * dt, slope = G * Math.hypot(nu, nv); if (sp1 <= cost * 1.5 && slope < b.roll * (hard ? .8 : 1.5)) b.du = b.dv = b.dy = 0; else { const m = Math.max(0, 1 - cost / sp1); b.du *= m; b.dv *= m; } } } }
  return { E, O, segs, ground,
    ball: (k, u, v) => ({ k, ...KINDS[k], u, v, y: ground(u, v) + KINDS[k].r, du: 0, dy: 0, dv: 0, in: null, fly: false, bend: 0, toss: 4711 }),
    move(b, dt) { const out = [], n = Math.max(1, Math.ceil(dt / STEP - 1e-6)); b.near = close(b, segs, dt); for (let i = 0; i < n; i++) step1(b, dt / n, out); if (b.in && b.in.net === undefined && !b.fly) b.in = null;
      // a ball that has gone nowhere for half a second, up against a wall or in the bottom of a net, has stopped
      if (b.fly || !(Math.hypot(b.u - b.au, b.v - b.av) < .05)) { b.au = b.u; b.av = b.v; b.idle = 0; } else if ((b.idle += dt) > .5) { b.du = b.dv = b.dy = 0; } return out; },
    still: (b) => !b.fly && b.du === 0 && b.dv === 0 && b.dy === 0,
    // away it goes: which way (u, v), how fast, how steeply
    kick(b, a, speed, lift, bend = 0) { const h = Math.cos(lift) * speed; b.du = Math.cos(a) * h; b.dv = Math.sin(a) * h; b.dy = Math.sin(lift) * speed; b.bend = bend; b.in = null; b.fly = true; b.y += .02; } }; }

// a shot at a hoop that is nearly right is put right: how fast it has to leave at this steepness to drop through
export const drop = (dist, rise, lift, air = 0) => { const q = dist * Math.tan(lift) - rise; return q > .05 ? Math.sqrt(G * dist * dist / (2 * Math.cos(lift) ** 2 * q)) * (1 + air * dist * .55) : 0; };
