// A mown green as numbers: one smooth surface through the survey's heights, and how quick the grass is today. No drawing and no page: checks read this file without a browser.
// The survey gives a height every 2 m in steps of 4 cm, and a green only stands 1 to 32 cm above its rim: left as it is, a ball meets flats and little ramps that nobody could read.
const TERMS = (x, z) => [1, x, z, x * x, x * z, z * z, x ** 3, x * x * z, x * z * z, z ** 3, (x * x + z * z) ** 2], N = 11, INSET = 2; // INSET: so far in from the edge that no bank is taken for green

// least squares: A is square and its own mirror
function fit(A, b) { for (let i = 0; i < N; i++) { let p = i; for (let j = i; j < N; j++) if (Math.abs(A[j][i]) > Math.abs(A[p][i])) p = j; [A[i], A[p]] = [A[p], A[i]]; [b[i], b[p]] = [b[p], b[i]]; for (let j = i + 1; j < N; j++) { const k = A[j][i] / A[i][i]; for (let m = i; m < N; m++) A[j][m] -= k * A[i][m]; b[j] -= k * b[i]; } } const c = Array(N).fill(0); for (let i = N - 1; i >= 0; i--) { let s = b[i]; for (let m = i + 1; m < N; m++) s -= A[i][m] * c[m]; c[i] = s / A[i][i]; } return c; }

// inside an outline [x, z, x, z ...] or not, and how far from its nearest side
export function within(E, px, pz) { let c = false; for (let i = 0, j = E.length - 2; i < E.length; j = i, i += 2) if ((E[i + 1] > pz) !== (E[j + 1] > pz) && px < (E[j] - E[i]) * (pz - E[i + 1]) / (E[j + 1] - E[i + 1]) + E[i]) c = !c; return c; }
export function rim(E, px, pz) { let d = 1e9; for (let i = 0, j = E.length - 2; i < E.length; j = i, i += 2) { const ux = E[i] - E[j], uz = E[i + 1] - E[j + 1], k = Math.min(1, Math.max(0, ((px - E[j]) * ux + (pz - E[j + 1]) * uz) / (ux * ux + uz * uz))); d = Math.min(d, Math.hypot(px - E[j] - ux * k, pz - E[j + 1] - uz * k)); } return d; }

// the smooth surface: h its height, slope how it falls each way, left how far off it the survey lies (m), top and low the heights of its ends
export function smooth({ x, z, r, edge }, land) { const A = Array.from({ length: N }, () => Array(N).fill(0)), b = Array(N).fill(0), P = [], X = edge.filter((_, i) => !(i % 2)), Z = edge.filter((_, i) => i % 2);
  for (let px = Math.min(...X); px <= Math.max(...X); px++) for (let pz = Math.min(...Z); pz <= Math.max(...Z); pz++) { if (!within(edge, px, pz) || rim(edge, px, pz) < INSET) continue; const y = land(px, pz), q = TERMS((px - x) / r, (pz - z) / r); P.push([px, pz, y]); for (let i = 0; i < N; i++) { b[i] += q[i] * y; for (let j = 0; j < N; j++) A[i][j] += q[i] * q[j]; } }
  const c = fit(A, b), h = (px, pz) => TERMS((px - x) / r, (pz - z) / r).reduce((s, v, i) => s + v * c[i], 0), slope = (px, pz) => { const u = (px - x) / r, v = (pz - z) / r, w = 4 * c[10] * (u * u + v * v); return [(c[1] + 2 * c[3] * u + c[4] * v + 3 * c[6] * u * u + 2 * c[7] * u * v + c[8] * v * v + w * u) / r, (c[2] + c[4] * u + 2 * c[5] * v + c[7] * u * u + 2 * c[8] * u * v + 3 * c[9] * v * v + w * v) / r]; };
  let top = -1e9, low = 1e9, s = 0; for (const [px, pz, y] of P) { const q = h(px, pz); top = Math.max(top, q); low = Math.min(low, q); s += (y - q) ** 2; } return { h, slope, top, low, left: Math.sqrt(s / P.length) }; }
const known = new WeakMap(); export const lie = (green, land) => { if (!known.has(green)) known.set(green, smooth(green, land)); return known.get(green); }; // worked out once for each green: it is drawn and played on by the same one

// how quick it is: what the grass takes off a ball's speed each second (m/s). The quicker it is, the further a push goes and the more it bends
export const PACES = [{ id: 'heavy', n: 'Heavy, wet', slow: .62 }, { id: 'slow', n: 'Slow, wet', slow: .52 }, { id: 'fair', n: 'Fair', slow: .42 }, { id: 'quick', n: 'Quick, dry', slow: .34 }], pace = (id) => PACES.find((p) => p.id === id);
// by the time of year, and a step or two slower for what has fallen on it. doy: the day of the year; w: the weather (climate.js), or null when nothing is known of it
export function today(doy, w) { const k = doy >= 121 && doy <= 243 ? 3 : (doy >= 91 && doy < 121) || (doy > 243 && doy <= 304) ? 2 : 1, fell = !w ? 0 : w.pool > .6 || w.lying > .2 ? 2 : w.wet > .5 ? 1 : 0; return PACES[Math.max(0, k - fell)]; }
