// The timetable: which buses and trains run on a date, and where each of them is at any second of it. Sums only: nothing here draws, fetches or knows about the screen, so node can check it
// (scripts/street/check/buses.mjs). transport.js puts what it says on the road; stopboard.js puts it on the board at the stop.
//
// data/buses.json, made by scripts/street/buses.mjs:
//   days    sets of dates: [which weekdays, Monday first, [[first, last], ...], extra dates]. A thing runs if its weekday is in the first and the date in the second, or it is one of the third
//   stops   [TfGM's code, name, x, z, 1 if the map has a pole there, else 0 and which way it faces]; only code and name for the ones just outside the map
//   roads   bits of road: [half width, x, z, then steps], all in tenths of a metre
//   ways    one string of stops: n number, to, st the stops, p its pieces on the map (r bits of road, minus: the other way; k its first stop; s how far along each stop is, as steps;
//           a, b metres of it off the map before and after, in tenths), pre and post the road a bus comes and goes by when it starts or finishes there, runs [days, gaps, times it sets out, as steps]
//   gaps    seconds from each stop to the next · links  [from way, to way, where the first one stands, the road round to the second]
//   rail    none: when the line is shut and why; line: [x, metres from Greenfield]; trains: [days, minutes after midnight at Greenfield, E or W, to, coaches]
//
// Times are the map's own clock, in seconds after midnight. A bus that sets out after midnight belongs to the day before, so both days are always looked at.
const clamp = (v, a, b) => Math.min(b, Math.max(a, v)), lerp = (a, b, t) => a + (b - a) * t, DAY = 86400;
export const dayOn = (date, n) => new Date(Date.parse(date + 'T12:00Z') + n * 864e5).toISOString().slice(0, 10);
export const clock = (s) => { s = ((Math.floor(s) % DAY) + DAY) % DAY; return String(s / 3600 | 0).padStart(2, '0') + ':' + String((s / 60 | 0) % 60).padStart(2, '0'); };
const back = (L) => { let a = 0; return L.map((v) => (a += v)); };
// how a bus drives: metres a second and metres a second each second. It keeps below 30 miles an hour unless the timetable wants more of it, and never passes 40
export const FAST = 13.4, MOST = 17.8, PULL = 1.15, SLOW = 1.25, SIDEWAYS = 1.7, LEAST = 4, LONG = 14, BEHIND = 25;

export function makeTimetable(D, { fix = null } = {}) {
  const runsOn = (id, date) => { const [dow, L, also] = D.days[id], w = (new Date(date + 'T12:00Z').getUTCDay() + 6) % 7; return (dow[w] !== '-' && L.some((r) => date >= r[0] && date <= r[1])) || !!(also && also.includes(date)); };
  const stops = D.stops.map(([code, name, x, z, pole, face], i) => ({ i, code, name, x, z, pole, face, inside: x !== undefined })), byCode = new Map(stops.map((s) => [s.code, s]));
  const roads = D.roads.map(([w, ...p]) => { const L = []; let x = 0, z = 0; for (let i = 0; i < p.length; i += 2) { x += p[i]; z += p[i + 1]; L.push([x / 10, z / 10, w / 10]); } return L; }), strung = (r) => { const o = []; for (const k of r) { const L = k > 0 ? roads[k - 1] : roads[-k - 1].slice().reverse(); for (const p of L) { const l = o[o.length - 1]; if (l && l[0] === p[0] && l[1] === p[1]) { l[2] = Math.min(l[2], p[2]); continue; } o.push(p.slice()); } } return o; };
  const ways = D.ways.map((w, i) => ({ i, n: w.n, to: w.to.split(' via ')[0].replace('Ashton-under-Lyne', 'Ashton'), full: w.to, via: w.to.split(' via ')[1] || '', st: w.st, pre: w.pre, post: w.post, parts: w.p.map((p) => ({ r: p.r, k: p.k, s: back(p.s).map((v) => v / 10), a: (p.a || 0) / 10, b: (p.b || 0) / 10 })), runs: w.runs.map(([days, g, at]) => ({ days, gap: D.gaps[g], sum: [0, ...back(D.gaps[g])], at: back(at) })), ends: !!w.post, begins: !!w.pre }));

  // ---------- a road to drive: a point every two metres down the middle, corners eased, and what each point was before that, to find the stops again
  const lines = new Map(); function line(key, bits) { if (lines.has(key)) return lines.get(key); const raw = strung(bits); let P = [raw[0]], R = [0], r = 0; for (let i = 1; i < raw.length; i++) { const a = raw[i - 1], b = raw[i], l = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.max(1, Math.round(l / 2)); for (let j = 1; j <= n; j++) { P.push([lerp(a[0], b[0], j / n), lerp(a[1], b[1], j / n), j < n ? b[2] : Math.min(b[2], (raw[i + 1] || b)[2])]); R.push(r + l * j / n); } r += l; } if (fix) P = P.map(fix);
    for (let k = 0; k < 8; k++) P = P.map((p, i) => (i && i < P.length - 1 ? [(P[i - 1][0] + p[0] * 2 + P[i + 1][0]) / 4, (P[i - 1][1] + p[1] * 2 + P[i + 1][1]) / 4, Math.min(p[2], (P[i - 1][2] + p[2] * 2 + P[i + 1][2]) / 4)] : p)); const S = [0]; for (let i = 1; i < P.length; i++) S.push(S[i - 1] + Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1])); const N = P.length, LEN = S[N - 1];
    const find = (L, v) => { let a = 0, b = N - 1; while (b - a > 1) { const m = (a + b) >> 1; if (L[m] <= v) a = m; else b = m; } return a; }, was = (v) => { const i = find(R, clamp(v, 0, r)); return lerp(S[i], S[i + 1], clamp((v - R[i]) / (R[i + 1] - R[i] || 1), 0, 1)); };
    // the fastest a bus takes each bit of it, from how sharply it turns
    const V = P.map((p, i) => { const a = P[Math.max(0, i - 3)], b = P[Math.min(N - 1, i + 3)], t = Math.atan2(b[0] - p[0], b[1] - p[1]) - Math.atan2(p[0] - a[0], p[1] - a[1]), k = Math.abs(Math.atan2(Math.sin(t), Math.cos(t))) / 6; return i < 3 || i > N - 4 ? MOST : clamp(Math.sqrt(SIDEWAYS / Math.max(k, 1e-4)), 2.6, MOST); });
    const q = { P, S, V, LEN, was, find: (s) => find(S, s), at(s, off = 0) { const c = clamp(s, 0, LEN - .01), i = find(S, c), t = (s - S[i]) / (S[i + 1] - S[i] || 1), a = P[i], b = P[i + 1], u = P[Math.max(0, i - 1)], v = P[Math.min(N - 1, i + 2)], k = clamp(t, 0, 1), dx = lerp(b[0] - u[0], v[0] - a[0], k), dz = lerp(b[1] - u[1], v[1] - a[1], k), l = Math.hypot(dx, dz) || 1; return { x: lerp(a[0], b[0], t) - dz / l * off, z: lerp(a[1], b[1], t) + dx / l * off, dx: dx / l, dz: dz / l, w: lerp(a[2], b[2], k) }; } }; lines.set(key, q); return q; }
  // how far to the left of the middle a bus keeps: halfway across its own side, or as near the edge as leaves it on the road
  const lane = (w, near = 0) => -Math.max(.12, Math.min(w * .5 + near * .35, w - 1.36));

  // ---------- one journey: the times at its stops, and the road for each piece of it. `after` and `before` join it to the bus it was before, or will be next
  const plans = new Map(); // the way a run is driven depends only on its road and its gaps, so buses that are alike share one plan
  const linkOf = new Map((D.links || []).map(([a, b, from, r], i) => [a + '>' + b, { i, from: from / 10, r }]));
  function plan(w, run, part, how) { const key = [w.i, run, part, how].join('|'); if (plans.has(key)) return plans.get(key); const q = w.parts[part], R = w.runs[run], first = part === 0, last = part === w.parts.length - 1, K = q.s.length, L = first && /^link/.test(how) ? linkOf.get(how.slice(5).split('/')[0]) : null, pre = first && w.begins ? (L ? L.r : w.pre) : null, post = last && w.ends && !/\/stay$/.test(how) ? w.post : null;
    const len = (r) => { const P = strung(r); let l = 0; for (let i = 1; i < P.length; i++) l += Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1]); return l; }, bits = [...(pre || []), ...q.r, ...(post || [])], G = line(bits.join(), bits), off = pre && pre.length ? len(pre) : 0;
    // where it stops, and when it is due to leave: seconds after it sets out from its first stop
    const at = q.s.map((s, j) => ({ k: q.k + j, s: G.was(off + s), t: R.sum[q.k + j], real: stops[w.st[q.k + j]].inside })); if (q.a) at[0].s = -q.a; if (q.b) at[K - 1].s = G.LEN + q.b;
    const legs = []; let t = 0; const add = (a, b, t0, t1, v0 = 0, v1 = 0) => { const p = drive(G, a, b, Math.max(1, t1 - t0), v0, v1); legs.push({ t0, t1: t0 + p.len, ...p }); return t0 + p.len; };
    if (pre) { const s0 = L ? G.was(L.from) : 0, far = at[0].s - s0, need = far / 8 + 8, wait = L ? 20 : 150; t = at[0].t - wait - need; const e = add(s0, at[0].s, t, t + need); at[0].in = e; at[0].out = at[0].t; t = at[0].t; } else { t = at[0].t; at[0].in = at[0].out = t; }
    // TfGM times only the main stops and spreads the rest evenly between them, so some gaps are too short for a bus that stops everywhere. One that would fall more than BEHIND seconds late
    // goes by a stop nobody is waiting at, as a real one does (pass: 1). transport.js stops it all the same if you are standing there
    let v0 = !at[0].real ? 11 : 0; for (let j = 1; j < K; j++) { const a = at[j - 1], b = at[j], stand = b.real ? clamp((b.t - a.t) * .28, LEAST, LONG) : 0, end = j === K - 1, v1 = b.real ? 0 : 11; const was = v0; let e = add(a.s, b.s, t, b.t - stand, was, v1); if (b.real && !end && e > b.t + BEHIND) { legs.pop(); e = add(a.s, b.s, t, b.t, was, 10); b.pass = 1; } v0 = legs[legs.length - 1].v[legs[legs.length - 1].n]; if (!b.pass && b.real) v0 = 0; b.in = e; b.out = b.real && !b.pass ? Math.max(b.t, e + LEAST) : e; t = b.out; }
    const z = at[K - 1]; if (last && w.ends) { z.out = Math.max(z.t, z.in + LEAST) + 45; t = z.out; if (post) add(z.s, G.LEN, t, t + (G.LEN - z.s) / 9); }
    const o = { key, w, part, G, at, legs, t0: legs[0].t0, t1: Math.max(legs[legs.length - 1].t1, z.out), late: Math.max(0, ...at.filter((p) => p.real).map((p) => p.in - p.t)) }; plans.set(key, o); return o; }
  // from a to b in a given time, slowing for the bends: the lowest top speed that gets it there, or the best it can do. Off the ends of the road (before 0, past the end) it is taken as straight
  function drive(G, a, b, want, v0, v1) { const n = clamp(Math.ceil((b - a) / 5), 2, 1200), h = (b - a) / n, lim = new Float64Array(n + 1), v = new Float64Array(n + 1), T = new Float32Array(n + 1); for (let i = 0; i <= n; i++) { const s = a + h * i; lim[i] = s < 0 || s > G.LEN ? MOST : Math.min(G.V[G.find(s)], G.V[Math.min(G.V.length - 1, G.find(s) + 1)]); }
    const go = (cap) => { for (let i = 0; i <= n; i++) v[i] = Math.min(cap, lim[i]); v[0] = Math.min(v[0], v0); v[n] = Math.min(v[n], v1); for (let i = 1; i <= n; i++) v[i] = Math.min(v[i], Math.sqrt(v[i - 1] ** 2 + 2 * PULL * h)); for (let i = n - 1; i >= 0; i--) v[i] = Math.min(v[i], Math.sqrt(v[i + 1] ** 2 + 2 * SLOW * h)); T[0] = 0; for (let i = 1; i <= n; i++) T[i] = T[i - 1] + 2 * h / Math.max(.4, v[i] + v[i - 1]); return T[n]; };
    let lo = 1.5, hi = MOST; if (go(MOST) < want) { for (let k = 0; k < 9; k++) { const m = (lo + hi) / 2; if (go(m) > want) lo = m; else hi = m; } go(hi); } return { a, h, n, v: Float32Array.from(v), T, len: T[n], end: b }; }
  // where a journey is, t seconds after it set out from its first stop: how far along, how fast, and the stop it stands at, if it does
  function where(p, t) { const L = p.legs; if (t <= L[0].t0) return { s: L[0].a, v: 0, stop: null }; for (let i = 0; i < L.length; i++) { const l = L[i]; if (t < l.t1) { const u = t - l.t0; let a = 0, b = l.n; while (b - a > 1) { const m = (a + b) >> 1; if (l.T[m] <= u) a = m; else b = m; } const k = clamp((u - l.T[a]) / (l.T[b] - l.T[a] || 1), 0, 1); return { s: l.a + l.h * (a + (k * (l.v[a] + k * (l.v[b] - l.v[a]) / 2)) / ((l.v[a] + l.v[b]) / 2 || 1)), v: lerp(l.v[a], l.v[b], k), stop: null }; } const n = L[i + 1]; if (!n || t < n.t0) { const q = p.at.find((c) => !c.pass && Math.abs(c.s - l.end) < .01 && t < c.out + 1e-6); return { s: l.end, v: 0, stop: q && q.real ? q : null }; } } return { s: L[L.length - 1].end, v: 0, stop: null }; }

  // ---------- a day: every journey that sets out on it, and which bus becomes which when it turns round
  const days = new Map(); function day(date) { if (days.has(date)) return days.get(date); const L = []; for (const w of ways) w.runs.forEach((r, ri) => { if (date < D.from || date > D.to || !runsOn(r.days, date)) return; for (const at of r.at) L.push({ id: date + '/' + w.i + '/' + at, date, w, ri, r, at, end: at + r.sum[r.sum.length - 1], next: null, was: null }); }); L.sort((a, b) => a.at - b.at);
    for (const a of L.filter((q) => q.w.ends).sort((x, y) => x.end - y.end)) { const b = L.find((q) => q.w.begins && !q.was && linkOf.has(a.w.i + '>' + q.w.i) && q.at - a.end > 75 && q.at - a.end < 2100); if (b) { a.next = b; b.was = a; } }
    for (const j of L) j.how = (j.was ? 'link ' + j.was.w.i + '>' + j.w.i : 'own') + (j.next ? '/stay' : ''); if (days.size > 6) days.clear(); days.set(date, L); return L; }
  // every piece of a journey, with the time of the day it is on the map; a bus that waits to turn round stands until its next journey takes over
  const pieces = (j) => j.pieces || (j.pieces = j.w.parts.map((_, part) => { const p = plan(j.w, j.ri, part, j.how); return { id: j.id + '/' + part, j, p, t0: j.at + p.t0, t1: j.at + p.t1 }; }));
  const until = (q) => (q.j.next && q.p.part === q.j.w.parts.length - 1 ? pieces(q.j.next)[0].t0 : q.t1);
  // what is on the map now: [{ id, j, p, t }], t to be given to where()
  function active(date, sec) { const o = []; for (const back of [0, 1]) { const t = sec + back * DAY; for (const j of day(dayOn(date, -back))) { if (t < j.at - 1200 || t > j.end + 2500) continue; for (const q of pieces(j)) if (t >= q.t0 && t < until(q)) o.push({ id: q.id, j, p: q.p, t: t - j.at }); } } return o; }

  // ---------- what comes next at some stops (their numbers in the list), from a time on: [{ n, to, via, date, t, stop }]
  const passing = new Map(); // which ways stop where
  for (const w of ways) w.st.forEach((s, k) => { if (!stops[s].inside || (k === w.st.length - 1 && w.ends)) return; if (!passing.has(s)) passing.set(s, []); passing.get(s).push([w, k]); });
  function calls(ids, date) { const o = []; for (const back of [0, 1]) { const on = dayOn(date, -back); if (on < D.from || on > D.to) continue; for (const s of ids) for (const [w, k] of passing.get(s) || []) for (const r of w.runs) { if (!runsOn(r.days, on)) continue; for (const a of r.at) { const t = a + r.sum[k] - back * DAY; if (t >= 0 && t < DAY) o.push({ n: w.n, to: w.to, via: w.via, date, t, stop: s }); } } } return o.sort((a, b) => a.t - b.t); }
  const memo = new Map(), callsOn = (ids, date) => { const k = ids.join() + date; if (!memo.has(k)) { if (memo.size > 60) memo.clear(); memo.set(k, calls(ids, date)); } return memo.get(k); };
  function next(ids, date, sec, n = 3, days = 4) { const o = []; for (let i = 0; i < days && o.length < n; i++) { const on = dayOn(date, i); if (on > D.to) break; for (const c of callsOn(ids, on)) if ((i || c.t >= sec) && o.length < n) o.push(i ? { ...c, wait: c.t - sec + i * DAY } : { ...c, wait: c.t - sec }); } return o; }

  // ---------- trains: only those that stop at Greenfield, and none while the line is shut
  const R = D.rail, shut = (date, sec) => { const k = date + 'T' + clock(sec); return R.none.find((c) => k >= c[0] && k < c[1]) || null; }, unsure = (date) => R.unsure.find((c) => date >= c[0] && date <= c[1]) || null;
  const rails = new Map(); function trainsOn(date) { if (rails.has(date)) return rails.get(date); const L = date < R.from || date > R.to ? [] : R.trains.filter(([d, at]) => runsOn(d, date) && !shut(date, at * 60)).map(([, at, way, to, cars]) => ({ t: at * 60, way, to, cars })); if (rails.size > 60) rails.clear(); rails.set(date, L); return L; }
  // metres from Greenfield for a place on the line, by its x
  const along = (x) => { const L = R.line; let i = 0; while (i < L.length - 2 && L[i + 1][0] < x) i++; return lerp(L[i][1], L[i + 1][1], (x - L[i][0]) / (L[i + 1][0] - L[i][0])); };
  // how far past Greenfield the middle of a stopping train is, u seconds after it is due to leave: it brakes, stands forty seconds, and draws away. RUN and PICK are guesses
  const RUN = 27, PICK = .42, STAND = 40, gone = (u) => (u < RUN / PICK ? PICK * u * u / 2 : RUN * RUN / PICK / 2 + (u - RUN / PICK) * RUN), run = (u) => (u > 0 ? gone(u) : u < -STAND ? -gone(-STAND - u) : 0), pace = (u) => { const a = u > 0 ? u : u < -STAND ? -STAND - u : 0; return Math.min(RUN, a * PICK); };
  const trainsNear = (date, sec) => { const o = []; for (const i of [-1, 0, 1]) for (const q of trainsOn(dayOn(date, i))) { const u = sec - q.t - i * DAY; if (Math.abs(u) < 260) o.push({ ...q, u, m: run(u), v: pace(u) }); } return o; };
  const nextTrains = (date, sec, n = 3) => { const o = []; for (let i = 0; i < 9 && o.length < n; i++) for (const q of trainsOn(dayOn(date, i))) if ((i || q.t >= sec) && o.length < n) o.push({ ...q, date: dayOn(date, i), wait: q.t - sec + i * DAY }); return o; };

  return { from: D.from, to: D.to, railFrom: R.from, railTo: R.to, stops, byCode, ways, runsOn, day, active, pieces, where, plan, line, lane, calls: callsOn, next, serves: (s) => passing.get(s) || [], shut, unsure, trainsOn, trainsNear, nextTrains, along, run };
}
