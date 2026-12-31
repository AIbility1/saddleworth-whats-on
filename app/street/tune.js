// The band's tune, made on the spot: "Hail Smiling Morn" by Reginald Spofforth, written in 1810 (he died in 1827, so it is long out of copyright) and played in the
// Saddleworth villages on Whit Friday morning. The four voices are its first twenty bars, copied by eye from an edition printed in Boston in 1835 (Library of Congress:
// archive.org/details/loc-american-sheet-mus-2023797383-hail-smiling-morn). Which instrument plays which voice, and the drums, are our own.
// Each bar is six quavers. A note is its name and its length; - is a rest.
const V = [
  'G5:4 B5 G5|D5:4 E5 F#5|G5:3 F#5 G5 A5|G5:5 D5|E5:2 G5 G5 F#5 E5|D5:5 B4|C5:2 E5 E5 D5 C5|B4:5 A4|B4:3 C#5:3|D5:2 F#5 E5:2 G5|F#5:3 E5:3|F#5 E5 F#5 A5 G#5 A5|E5:4 F#5 G5|F#5 E5 F#5 A5 G#5 A5|E5:4 F#5 G5|F#5:3 G5:2 B5|A5:2 G5 F#5:2 E5|F#5:3 B5:3|A5:6|A5:6',
  'D5:3 -:3|B4:3 A4:2 D5|D5:3 D5:2 D5|D5:5 B4|C5:2 E5 E5 D5 C5|B4:5 D5|C5:2 C5 A4:2 A4|G4:5 -|-:2 G5 G5:2 G5|F#5:2 D5 E5:2 E5|D5:3 C#5:3|D5 E5 D5:4|C#5:4 D5 C#5|D5 E5 D5:4|C#5:4 D5 C#5|D5:3 D5:2 D5|D5:2 E5 D5:2 C#5|D5:3 G5:3|F#5:3 E5:3|F#5:6',
  'B4:3 -:3|G4:3 F#4 G4 A4|G4:3 A4 B4 C5|B4:5 G4|G4:2 G4 G4:2 G4|G4:5 G4|G4:2 G4 A4:2 A4|B4:5 -|-:2 G4 G4:2 G4|A4:2 A4 B4:2 B4|A4:3 A4:3|A4:6|A4:6|A4:3 A4:2 A4|A4:5 A4|A4:3 B4:2 G4|F#4:2 G4 A4:2 A4|D5:3 D5:3|D5:3 C#5:3|D5:6',
  'G3:3 -:3|G3:3 D3:2 D3|B2:3 D3:2 D3|G3:6|G3:6|G3:5 G3|E3:2 E3 F#3:2 F#3|G3:5 F#3|G3:3 E3:3|F#3:2 F#3 G3:2 G3|A3:3 A3:3|D3 C#3 D3 F#3 E3 F#3|A3 B3 A3 G3 F#3 E3|D3 C#3 D3 F#3 E3 F#3|A3 B3 A3 G3 F#3 E3|D3:3 B2:2 G3|F#3:2 G3 A3:2 A3|D4:3 G3:3|A3:3 A2:3|D3:6'];
const Q = .2, STEP = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };
export const bars = V.map((v) => v.split('|').map((b) => b.split(' ').map((n) => { const [p, l] = n.split(':'); return { m: p === '-' ? null : STEP[p[0]] + (p[1] === '#' ? 1 : 0) + 12 * (+p[p.length - 1] + 1), l: +(l || 1) }; })));
// which voice, how many octaves up, how loud, how bright, where they sit
export const PARTS = { cornet: [0, 0, .16, 5.5, -.35], soprano: [0, 1, .045, 5, -.6], second: [1, 0, .10, 4.6, -.2], flugel: [2, 0, .10, 3, 0], horn: [1, -1, .10, 3.4, .1], baritone: [2, -1, .11, 3.2, .3], trombone: [0, -1, .10, 5.2, .55], 'bass-trombone': [3, 0, .11, 5.4, .65], euphonium: [3, 1, .07, 2.8, .4], eflat: [3, 0, .16, 2.6, .2], bflat: [3, -1, .20, 2.4, .1] };

// the whole tune (or its first bars) for these instruments, as one piece of sound. Worked out here, sample by sample: the browser's own way of doing it took fifty seconds for twenty bars, for it works on
// every note from beginning to end of the piece. It rests between instruments, so that the picture goes on moving
export async function tune(kinds, most = 20) {
  const rate = 22050, N = Math.ceil((most * 6 * Q + 2.2) * rate), L = new Float32Array(N), R = new Float32Array(N), TAU = Math.PI * 2, rest = async () => { if (performance.now() - busy > 9) { await new Promise((ok) => setTimeout(ok, 0)); busy = performance.now(); } }; let busy = performance.now();
  const noise = new Float32Array(rate * 2); { let r = 11; for (let i = 0; i < noise.length; i++) { r = (r * 16807) % 2147483647; noise[i] = r / 1073741824 - 1; } }
  const sides = (p) => [Math.cos((p + 1) * Math.PI / 4) * .58, Math.sin((p + 1) * Math.PI / 4) * .58], line = (t, P) => { let i = 0; while (i < P.length - 2 && t > P[i + 1][0]) i++; const [t0, v0] = P[i], [t1, v1] = P[i + 1]; return v0 + (v1 - v0) * Math.min(1, Math.max(0, (t - t0) / (t1 - t0 || 1))); };
  // a filter of two poles, low or high, its numbers worked out afresh every 64 samples
  const pass = (high) => { let x1 = 0, x2 = 0, y1 = 0, y2 = 0, b0 = 0, b1 = 0, a1 = 0, a2 = 0; return { set(f, q) { const w = TAU * Math.min(f, rate * .47) / rate, c = Math.cos(w), al = Math.sin(w) / (2 * q), n = 1 + al; b0 = (high ? 1 + c : 1 - c) / 2 / n; b1 = (high ? -(1 + c) : 1 - c) / n; a1 = -2 * c / n; a2 = (1 - al) / n; }, run(x) { const y = b0 * x + b1 * x1 + b0 * x2 - a1 * y1 - a2 * y2; x2 = x1; x1 = x; y2 = y1; y1 = y; return y; } }; };
  // two reeds a hair apart in pitch; the corner of each wave is rounded off, or it would whistle
  const saw = (p, d) => { let v = 2 * p - 1; if (p < d) { const k = p / d; v -= 2 * k - k * k - 1; } else if (p > 1 - d) { const k = (p - 1) / d; v -= k * k + 2 * k + 1; } return v; };
  const blow = (t, len, f, loud, bright, [l, r]) => { const end = len * .92, G = [[0, 0], [.028, loud * .5], [Math.max(.04, len * .5), loud * .36], [end + .05, 0]], B = [[0, f * 1.2], [.05, f * bright], [Math.max(.06, end), f * bright * .6]], n = Math.floor((end + .05) * rate), at = Math.floor(t * rate), lp = pass(false), d = f / rate, e = d * 1.003; let p = 0, q = 0, g = 0, step = 0;
    for (let i = 0; i < n && at + i < N; i++) { if (i % 64 === 0) { const u = i / rate; lp.set(line(u, B), 1.1); step = (line(u + 64 / rate, G) - g) / 64; } g += step; p += d; if (p >= 1) p--; q += e; if (q >= 1) q--; const v = lp.run(saw(p, d) + saw(q, e)) * g; L[at + i] += v * l; R[at + i] += v * r; } };
  const hit = (t, f, len, loud, [l, r]) => { const hp = pass(true), at = Math.floor(t * rate), n = Math.floor(len * rate), off = Math.floor((t * .37) % 1 * rate); hp.set(f, 1.12); for (let i = 0; i < n && at + i < N; i++) { const v = hp.run(noise[(off + i) % noise.length]) * loud * (1e-4 / loud) ** (i / n); L[at + i] += v * l; R[at + i] += v * r; } };
  const tone = (t, f, to, slide, len, loud, [l, r]) => { const at = Math.floor(t * rate), n = Math.floor(len * rate); let p = 0; for (let i = 0; i < n && at + i < N; i++) { p += f * (to / f) ** Math.min(1, i / rate / slide) / rate; const v = Math.sin(p * TAU) * loud * (1e-4 / loud) ** (i / n); L[at + i] += v * l; R[at + i] += v * r; } };
  for (const k of kinds) { await rest(); const p = PARTS[k]; if (p) { const [v, up, loud, bright, at] = p, S = sides(at); let t = .05; for (const bar of bars[v].slice(0, most)) { await rest(); for (const { m, l } of bar) { const len = l * Q; if (m !== null) blow(t, len, 440 * 2 ** ((m + up * 12 - 69) / 12), loud, bright, S); t += len; } } continue; }
    const S = sides({ triangle: -.5, drum: .3, snare: -.1, cymbals: .45 }[k] || 0); for (let b = 0; b < most; b++) { await rest(); const t = .05 + b * 6 * Q, last = b === most - 1;
      if (k === 'drum') for (const q of [0, 3]) tone(t + q * Q, 92, 48, .16, .34, q ? .30 : .42, S);
      if (k === 'snare') for (const q of last ? [0] : [0, 2, 3, 5]) { hit(t + q * Q, 1500, .11, q % 3 ? .06 : .10, S); if (q === 5) hit(t + 5.5 * Q, 1500, .08, .05, S); }
      if (k === 'cymbals' && (b % 4 === 0 || last)) hit(t, 3600, 1.1, .11, S);
      if (k === 'triangle') for (const q of b % 2 ? [0, 3] : [0]) for (const [n, a] of [[1, 1], [2.76, .5], [5.4, .22]]) if (2093 * n < rate / 2) tone(t + q * Q, 2093 * n, 2093 * n, 1, .9 / n, .05 * a, S); } }
  const Off = window.OfflineAudioContext || window.webkitOfflineAudioContext, B = new Off(2, 1, rate).createBuffer(2, N, rate); B.getChannelData(0).set(L); B.getChannelData(1).set(R); return B;
}
