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

// the whole tune (or its first bars) for these instruments, as one piece of sound
export async function tune(kinds, most = 20) {
  const rate = 22050, Off = window.OfflineAudioContext || window.webkitOfflineAudioContext, X = new Off(2, Math.ceil((most * 6 * Q + 2.2) * rate), rate), out = X.createGain(); out.gain.value = .8; out.connect(X.destination);
  const pan = (p) => { const g = X.createGain(); if (X.createStereoPanner) { const s = X.createStereoPanner(); s.pan.value = p; g.connect(s).connect(out); } else g.connect(out); return g; };
  const n = rate * 2, buf = X.createBuffer(1, n, rate), d = buf.getChannelData(0); let r = 11; for (let i = 0; i < n; i++) { r = (r * 16807) % 2147483647; d[i] = r / 1073741824 - 1; }
  const hit = (t, type, f, len, v, to) => { const s = X.createBufferSource(), b = X.createBiquadFilter(), g = X.createGain(); s.buffer = buf; b.type = type; b.frequency.value = f; g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(.0001, t + len); s.connect(b).connect(g).connect(to); s.start(t, (t * .37) % 1, len); };
  const ring = (t, f, len, v, to) => { for (const [k, a] of [[1, 1], [2.76, .5], [5.4, .22]]) { const o = X.createOscillator(), g = X.createGain(); o.frequency.value = f * k; g.gain.setValueAtTime(v * a, t); g.gain.exponentialRampToValueAtTime(.0001, t + len / k); o.connect(g).connect(to); o.start(t); o.stop(t + len); } };
  for (const k of kinds) { const p = PARTS[k]; if (p) { const [v, up, loud, bright, at] = p, to = pan(at); let t = .05; for (const bar of bars[v].slice(0, most)) for (const { m, l } of bar) { const len = l * Q; if (m !== null) { const f = 440 * 2 ** ((m + up * 12 - 69) / 12), o = X.createOscillator(), o2 = X.createOscillator(), b = X.createBiquadFilter(), g = X.createGain(), end = t + len * .92; o.type = o2.type = 'sawtooth'; o.frequency.value = f; o2.frequency.value = f * 1.003; b.type = 'lowpass'; b.Q.value = .8; b.frequency.setValueAtTime(f * 1.2, t); b.frequency.linearRampToValueAtTime(f * bright, t + .05); b.frequency.linearRampToValueAtTime(f * bright * .6, end); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(loud * .5, t + .028); g.gain.linearRampToValueAtTime(loud * .36, t + Math.max(.04, len * .5)); g.gain.linearRampToValueAtTime(0, end + .05); o.connect(b); o2.connect(b); b.connect(g).connect(to); o.start(t); o2.start(t); o.stop(end + .06); o2.stop(end + .06); } t += len; } continue; }
    const to = pan({ triangle: -.5, drum: .3, snare: -.1, cymbals: .45 }[k] || 0); for (let b = 0; b < most; b++) { const t = .05 + b * 6 * Q, last = b === most - 1;
      if (k === 'drum') for (const q of [0, 3]) { const o = X.createOscillator(), g = X.createGain(), u = t + q * Q; o.frequency.setValueAtTime(92, u); o.frequency.exponentialRampToValueAtTime(48, u + .16); g.gain.setValueAtTime(q ? .30 : .42, u); g.gain.exponentialRampToValueAtTime(.0001, u + .34); o.connect(g).connect(to); o.start(u); o.stop(u + .36); }
      if (k === 'snare') for (const q of last ? [0] : [0, 2, 3, 5]) { hit(t + q * Q, 'highpass', 1500, .11, q % 3 ? .06 : .10, to); if (q === 5) hit(t + 5.5 * Q, 'highpass', 1500, .08, .05, to); }
      if (k === 'cymbals' && (b % 4 === 0 || last)) hit(t, 'highpass', 3600, 1.1, .11, to);
      if (k === 'triangle') for (const q of b % 2 ? [0, 3] : [0]) ring(t + q * Q, 2093, .9, .05, to); } }
  return X.startRendering();
}
