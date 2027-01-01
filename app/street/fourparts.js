// One short tune in four parts, our own and nobody else's: a strummed guitar, a bass line, a bouncy offbeat and a cornet. Each is left in a different village (music.js), and they fit together.
// Eight bars of four beats in D major, 132 beats a minute, a chord to a bar. Made on the spot, sample by sample, like the band's tune (tune.js). No browser is needed for it: scripts/street/check/fourparts.mjs writes it to a file and measures it.
// A note is its name and its length in beats; - is a rest.
export const BPM = 132, BARS = 8, BEATS = 4, RATE = 22050, CHORDS = ['D', 'Bm', 'G', 'A', 'D', 'F#m', 'G A', 'D'];
export const CORNET = 'F#4:.5 A4:.5 D5:1 C#5:.5 D5:.5 A4:1|B4:1.5 D5:.5 F#5:1 E5:.5 D5:.5|B4:.5 D5:.5 G5:1 F#5:.5 E5:.5 D5:1|E5:1.5 C#5:.5 A4:1 -:1|F#4:.5 A4:.5 D5:1 E5:.5 F#5:.5 A5:1|F#5:1.5 C#5:.5 A4:1 C#5:1|B4:.5 D5:.5 G5:1 E5:.5 C#5:.5 E5:1|D5:3 -:1';
export const BASS = 'D2:1 F#2:1 A2:1 F#2:1|B2:1 A2:1 F#2:1 D2:1|G2:1 B2:1 D3:1 B2:1|A2:1 C#3:1 E3:1 C#3:1|D3:1 C#3:1 A2:1 F#2:1|F#2:1 A2:1 C#3:1 A2:1|G2:1 B2:1 A2:1 C#3:1|D3:1 A2:1 D2:1 -:1';
// how each chord lies under a guitarist's hand, from the lowest string, and how the offbeat plays it, high and short
const STRUM = { D: 'D3 A3 D4 F#4', Bm: 'B2 F#3 B3 D4 F#4', G: 'G2 B2 D3 G3 B3 G4', A: 'A2 E3 A3 C#4 E4', 'F#m': 'F#2 C#3 F#3 A3 C#4 F#4' }, CHOP = { D: 'F#4 A4 D5', Bm: 'F#4 B4 D5', G: 'G4 B4 D5', A: 'E4 A4 C#5', 'F#m': 'F#4 A4 C#5' }, HORN = { D: 'D4 F#4', Bm: 'D4 F#4', G: 'D4 G4', A: 'C#4 E4', 'F#m': 'C#4 F#4' };
const STEP = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 }, TAU = Math.PI * 2, B = 60 / BPM; export const midi = (n) => STEP[n[0]] + (n[1] === '#' ? 1 : 0) + 12 * (+n.at(-1) + 1), hz = (n) => 440 * 2 ** ((midi(n) - 69) / 12);
export const LONG = BARS * BEATS * B, chordAt = (bar, beat) => { const c = CHORDS[bar].split(' '); return c[Math.floor(beat / BEATS * c.length)]; };
// every note as [beat from the start, beats long, [names], how loud]
const line = (s) => { let t = 0; return s.split(/[| ]/).flatMap((n) => { const [p, l] = n.split(':'), at = t; t += +l; return p === '-' ? [] : [[at, +l, [p], 1]]; }); }, each = (f) => Array.from({ length: BARS }, (_, b) => f(b).map(([q, l, v, set]) => [b * BEATS + q, l, set[chordAt(b, q)].split(' '), v])).flat();
export const PARTS = {
  strum: () => each((b) => (b === BARS - 1 ? [[0, 2, 1, STRUM], [2, 1.9, .8, STRUM]] : [[0, 1, 1, STRUM], [1, .5, .62, STRUM], [1.5, 1, .5, STRUM], [2.5, .5, .55, STRUM], [3, .5, .72, STRUM], [3.5, .5, .42, STRUM]])),
  bass: () => line(BASS),
  offbeat: () => each((b) => (b === BARS - 1 ? [[.5, .28, 1, CHOP], [1.5, .28, 1, CHOP], [2, .5, 1, CHOP]] : [.5, 1.5, 2.5, 3.5].map((q) => [q, .28, q === 1.5 ? 1 : .86, CHOP]))),
  cornet: () => line(CORNET),
};
const LOUD = { strum: .30, bass: .40, offbeat: .17, cornet: .21 }, SIDE = { strum: -.45, bass: 0, offbeat: .5, cornet: .12 };

// the parts asked for, as two rows of samples. round: what rings on past the last bar is laid over the first, so that it can go round and round without a join
export async function mix(kinds, { bars = BARS, round = false, rest = async () => {} } = {}) {
  const len = bars * BEATS * B, M = Math.round(len * RATE), N = M + Math.round(1.6 * RATE), L = new Float32Array(N), R = new Float32Array(N); let r = 11; const dice = () => (r = (r * 16807) % 2147483647) / 1073741824 - 1;
  const put = (at, n, f, side, loud) => { const l = Math.cos((side + 1) * Math.PI / 4) * loud, q = Math.sin((side + 1) * Math.PI / 4) * loud; at = Math.round(at * RATE); for (let i = 0; i < n && at + i < N; i++) { const v = f(i); L[at + i] += v * l; R[at + i] += v * q; } };
  // a plucked string: a handful of noise going round a loop as long as the note, a little duller each time. soft: how much of its edge is taken off first. The loop is a fraction of a sample long at the end, or the high ones would be out of tune
  const pluck = (at, f, long, ring, soft, side, loud) => { const T = RATE / f - .5, n = Math.floor(T), a = (1 - (T - n)) / (1 + (T - n)), K = new Float32Array(n); let s = 0, mean = 0; for (let i = 0; i < n; i++) { s += (dice() - s) * soft; K[i] = s; mean += s / n; } let top = 0; for (let i = 0; i < n; i++) top = Math.max(top, Math.abs(K[i] -= mean)); let i = 0, was = 0, x1 = 0, y1 = 0; const keep = 10 ** (-3 / (f * ring)), end = Math.floor(long * RATE), fade = Math.floor(.05 * RATE);
    put(at, end + fade, (k) => { const v = K[i], x = (v + was) * .5 * keep; was = v; const y = a * x + x1 - a * y1; x1 = x; y1 = y; K[i] = y; i = (i + 1) % n; return v / top * (k > end ? 1 - (k - end) / fade : 1) * Math.min(1, k / 24); }, side, loud); };
  // brass: a wave rich in overtones whose edge opens as it is blown, with a little shake once it is held
  const blow = (at, f, long, bright, side, loud) => { const end = long * .93, n = Math.floor((end + .06) * RATE); let p = 0; put(at, n, (i) => { const t = i / RATE, e = Math.min(1, t / .028) * (t > end ? Math.max(0, 1 - (t - end) / .06) : 1) * (.80 + .20 * Math.exp(-t * 7)); p += f * (1 + .0045 * Math.min(1, Math.max(0, (t - .25) / .3)) * Math.sin(t * TAU * 5.4)) / RATE; const k = bright * (.55 + .45 * Math.min(1, t / .05)) * (.75 + .25 * Math.exp(-t * 4)); let v = 0, g = 1; for (let h = 1; h < 11 && f * h < RATE * .45; h++) { v += Math.sin(p * TAU * h) * g; g *= k; } return v * (1 - k) * 1.5 * e; }, side, loud); };
  // an old organ with a guitar on top of it, cut short
  const chop = (at, f, long, side, loud) => { const n = Math.floor((long + .03) * RATE); put(at, n, (i) => { const t = i / RATE, e = Math.min(1, t / .004) * (t > long ? Math.max(0, 1 - (t - long) / .03) : 1), w = TAU * f * t; return (Math.sin(w) + .5 * Math.sin(w * 2) + .28 * Math.sin(w * 3) + .16 * Math.sin(w * 4)) * .5 * e; }, side, loud); pluck(at, f, long * .8, .35, .8, side, loud * .9); };
  const knock = (at, f0, f1, long, side, loud) => { let p = 0; put(at, Math.floor(long * RATE), (i) => { const t = i / RATE; p += (f1 + (f0 - f1) * Math.exp(-t * 28)) / RATE; return Math.sin(p * TAU) * Math.exp(-t * 5 / long) * Math.min(1, i / 40); }, side, loud); }, hiss = (at, long, side, loud, high) => { let a = 0; put(at, Math.floor(long * RATE), (i) => { const v = dice(); a += (v - a) * high; return (v - a) * Math.exp(-i / RATE * 6 / long) * Math.min(1, i / 12); }, side, loud); };
  for (const k of kinds) { const S = SIDE[k], V = LOUD[k]; for (const [q, l, names, v] of PARTS[k]()) { if (q >= bars * BEATS) break; await rest(); const at = q * B, long = l * B;
    if (k === 'strum') { const up = q % 1 !== 0, O = up ? names.slice(-4).reverse() : names; O.forEach((n, i) => pluck(at + i * .011, hz(n), Math.min(long * 1.5, 1.3) - i * .011, 1.9, .55, S + i * .05, V * v * .62)); }
    else if (k === 'bass') pluck(at, hz(names[0]), long * .9, 2.6, .16, S, V); else if (k === 'offbeat') for (const n of names) chop(at, hz(n), long, S, V * v * .55); else blow(at, hz(names[0]), long, .70, S, V); }
    // the offbeat has the drums with it, and the cornet two soft horns beneath: each can stand alone
    if (k === 'offbeat') for (let b = 0; b < bars; b++) { await rest(); for (let q = 0; q < BEATS; q++) { const at = (b * BEATS + q) * B; if (b === BARS - 1 && q > 2) break; if (q % 2) { hiss(at, .13, 0, .13, .45); knock(at, 300, 190, .09, 0, .12); } else knock(at, 120, 52, .17, 0, .26); hiss(at, .035, -.3, .035, .8); hiss(at + B / 2, .055, -.3, .055, .8); } }
    if (k === 'cornet') for (let b = 0; b < bars; b++) { await rest(); const c = CHORDS[b].split(' '); c.forEach((n, i) => { for (const [j, h] of HORN[n].split(' ').entries()) blow((b * BEATS + i * BEATS / c.length) * B, hz(h), (b === BARS - 1 ? 3 : BEATS / c.length) * B, .42, j ? .45 : -.35, .055); }); } }
  if (round) { for (let i = M; i < N; i++) { L[i - M] += L[i]; R[i - M] += R[i]; } return { L: L.subarray(0, M), R: R.subarray(0, M), rate: RATE }; }
  return { L, R, rate: RATE };
}
