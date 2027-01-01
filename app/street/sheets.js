// The ground of one piece of country, a metre at a time, kept small: every sheet is cut into squares of 32 metres that line up
// across the whole map, and a square that is all one value costs one number. Runs in a worker (tilework.js), or here if there is none.
const N = 1024, got = (r) => { if (!r.ok) throw new Error(r.url + ' ' + r.status); return r.arrayBuffer(); };
const open = (b) => { const h = new Uint8Array(b, 0, 2); return h[0] === 0x1f && h[1] === 0x8b ? new Response(new Blob([b]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer() : b; };

// a frame of squares laid over the box; the first sample may fall part way into the first square
const frame = (x0, z0, w, h) => { const ox = ((x0 % 32) + 32) % 32, oz = ((z0 % 32) + 32) % 32, nx = Math.ceil((ox + w) / 32), nz = Math.ceil((oz + h) / 32); return { bx: Math.floor(x0 / 32), bz: Math.floor(z0 / 32), ox, oz, nx, nz, w, h, at: new Int32Array(nx * nz) }; };
const store = () => { let d = new Uint8Array(N * 64), n = 0; return { put(a) { if ((n + 1) * N > d.length) { const e = new Uint8Array(Math.ceil(d.length * 1.6 / N) * N); e.set(d); d = e; } d.set(a, n * N); return n++; }, end: () => d.slice(0, n * N) }; };
export const byteAt = (s, i, j) => { i += s.ox; j += s.oz; const k = s.at[(j >> 5) * s.nx + (i >> 5)]; return k < 0 ? ~k : s.d[(k << 10) + ((j & 31) << 5) + (i & 31)]; };
export const colourAt = (s, i, j) => { i += s.ox; j += s.oz; const n = (j >> 5) * s.nx + (i >> 5), k = s.at[n]; return k < 0 ? ~k : s.pal[s.po[k] + s.d[(k << 10) + ((j & 31) << 5) + (i & 31)]]; };
// a few metres of a painted sheet given another colour. L: [i, j, colour] each; the squares they fall in are written out again at the end of the store
export function repaint(s, L) { const by = new Map(); for (const [i, j, c] of L) { const a = i + s.ox, b = j + s.oz, n = (b >> 5) * s.nx + (a >> 5); if (!by.has(n)) by.set(n, []); by.get(n).push([((b & 31) << 5) + (a & 31), c]); } let k0 = s.po.length; const d = new Uint8Array((k0 + by.size) * N), pal = [...s.pal], po = [...s.po]; d.set(s.d.subarray(0, k0 * N));
  for (const [n, Q] of by) { const k = s.at[n], p0 = pal.length, ix = d.subarray(k0 * N, (k0 + 1) * N), seen = new Map(), put = (c) => { let t = seen.get(c); if (t === undefined) { t = pal.length - p0; if (t > 255) return 255; pal.push(c); seen.set(c, t); } return t; }; for (let q = 0; q < N; q++) ix[q] = put(k < 0 ? (~k | 0xff000000) >>> 0 : s.pal[s.po[k] + s.d[(k << 10) + q]]); for (const [q, c] of Q) ix[q] = put(c); po.push(p0); s.at[n] = k0++; }
  s.d = d; s.pal = new Uint32Array(pal); s.po = new Uint32Array(po); }
// the same for a sheet of plain bytes. L: [i, j, value] each
export function rewrite(s, L) { for (const [i, j, c] of L) { const a = i + s.ox, b = j + s.oz, n = (b >> 5) * s.nx + (a >> 5); let k = s.at[n]; if (k < 0) { const d = new Uint8Array(s.d.length + N); d.set(s.d); d.fill(~k, s.d.length); k = s.at[n] = s.d.length / N; s.d = d; } s.d[(k << 10) + ((b & 31) << 5) + (a & 31)] = c; } }
// one square of a painted sheet, 32 x 32 colours, laid over what is in `to`: a colour with nothing in its top byte is not ours
export function square(s, bx, bz, to) { const i = bx - s.bx, j = bz - s.bz; if (i < 0 || j < 0 || i >= s.nx || j >= s.nz) return; const k = s.at[j * s.nx + i]; if (k < 0) { to.fill(~k | 0xff000000); return; } const o = s.po[k], a = k << 10; for (let q = 0; q < N; q++) { const c = s.pal[o + s.d[a + q]]; if (c >>> 24) to[q] = c; } }

// how near a wall, house or fence is (0 against it, 255 a metre off or more), put in the unused fourth part of the same square: the ground is darker at the foot of things
export function closeness(s, bx, bz, to) { const i = bx - s.bx, j = bz - s.bz; if (i < 0 || j < 0 || i >= s.nx || j >= s.nz) return; const k = s.at[j * s.nx + i], a = k << 10; for (let q = 0; q < N; q++) if (to[q] >>> 24) to[q] = to[q] & 0xffffff | Math.max(1, k < 0 ? ~k : s.d[a + q]) << 24; }

function bytes(x0, z0, w, h, src) { const s = frame(x0, z0, w, h), S = store(), sq = new Uint8Array(N);
  for (let b = 0; b < s.nz; b++) for (let a = 0; a < s.nx; a++) { const i0 = Math.max(0, a * 32 - s.ox), i1 = Math.min(w, a * 32 + 32 - s.ox), j0 = Math.max(0, b * 32 - s.oz), j1 = Math.min(h, b * 32 + 32 - s.oz), v = src[j0 * w + i0]; let one = true; for (let j = j0; one && j < j1; j++) for (let i = i0, k = j * w + i0; i < i1; i++, k++) if (src[k] !== v) { one = false; break; } if (one) { s.at[b * s.nx + a] = ~v; continue; } sq.fill(0); for (let j = j0; j < j1; j++) sq.set(src.subarray(j * w + i0, j * w + i1), ((j + s.oz) & 31) * 32 + ((i0 + s.ox) & 31)); s.at[b * s.nx + a] = S.put(sq); }
  s.d = S.end(); return s; }

// a picture, read a strip of 32 rows at a time; `far` gathers it again at one dot to four metres
async function paint(im, x0, z0, far, band, rest) { const w = im.width, h = im.height, s = frame(x0, z0, w, h), S = store(), pal = [], po = [], sq = new Uint32Array(N), ix = new Uint8Array(N), cv = typeof OffscreenCanvas === 'undefined' ? Object.assign(document.createElement('canvas'), { width: w, height: 32 }) : new OffscreenCanvas(w, 32), g = cv.getContext('2d', { willReadFrequently: true }), F = far.w, sum = new Float32Array(F * 4);
  const seen = new Map(), row = (y) => { for (let i = 0; i < F; i++) { const n = sum[i * 4 + 3] || 1, o = ((band * far.h + y) * F + i) * 4; for (let c = 0; c < 3; c++) far.d[o + c] = Math.min(255, sum[i * 4 + c] / n * (band === 1 && c === 2 ? 1.7 : 1)); far.d[o + 3] = 255; } sum.fill(0); };
  for (let b = 0; b < s.nz; b++) { const j0 = Math.max(0, b * 32 - s.oz), j1 = Math.min(h, b * 32 + 32 - s.oz), n = j1 - j0; g.globalCompositeOperation = 'copy'; g.drawImage(im, 0, -j0); const D = new Uint32Array(g.getImageData(0, 0, w, n).data.buffer);
    for (let j = 0; j < n; j++) { for (let i = 0, k = j * w; i < w; i++, k++) { const c = D[k], o = (i >> 2) * 4; sum[o] += c & 255; sum[o + 1] += c >> 8 & 255; sum[o + 2] += c >> 16 & 255; sum[o + 3]++; } if ((j0 + j & 3) === 3 || j0 + j === h - 1) row(j0 + j >> 2); }
    for (let a = 0; a < s.nx; a++) { const i0 = Math.max(0, a * 32 - s.ox), i1 = Math.min(w, a * 32 + 32 - s.ox), v = D[i0] | 0xff000000, whole = n === 32 && i1 - i0 === 32; let one = whole; for (let j = 0; one && j < n; j++) for (let k = j * w + i0, e = j * w + i1; k < e; k++) if ((D[k] | 0xff000000) !== v) { one = false; break; } if (one) { s.at[b * s.nx + a] = ~(v & 0xffffff); continue; }
      let mask = -1; const fill = () => { seen.clear(); const p0 = pal.length; if (!whole) { ix.fill(0); pal.push(0); seen.set(0, 0); } let lc = -1, li = 0; for (let j = 0; j < n; j++) { let q = ((j0 + j + s.oz) & 31) * 32 + ((i0 + s.ox) & 31); for (let k = j * w + i0, e = j * w + i1; k < e; k++, q++) { const c = ((D[k] & mask) | 0xff000000) >>> 0; if (c !== lc) { let t = seen.get(c); if (t === undefined) { t = pal.length - p0; if (t > 255) { pal.length = p0; return false; } pal.push(c); seen.set(c, t); } lc = c; li = t; } ix[q] = li; } } po.push(p0); return true; }; for (const m of [-1, 0xfefefefe, 0xf8f8f8f8, 0xc0c0c0c0]) { mask = m; if (fill()) break; } s.at[b * s.nx + a] = S.put(ix); }
    if (rest) await rest(); }
  void sq; cv.width = 0; s.d = S.end(); s.pal = new Uint32Array(pal); s.po = new Uint32Array(po); return s; }

const picture = async (url) => { const b = await new Response(await fetch(url).then(got)).blob(); if (typeof createImageBitmap === 'function') { try { return await createImageBitmap(b, { premultiplyAlpha: 'none', colorSpaceConversion: 'none' }); } catch { /* the old way, below */ } } const im = new Image(), u = URL.createObjectURL(b); try { im.src = u; await im.decode(); } finally { URL.revokeObjectURL(u); } return im; };

// everything of one piece that is a grid. q: { dir, x0, z0, nx, nz, fx, fz }
export async function readSheets(q, rest) { const { dir, x0, z0, nx, nz, fx, fz } = q, M = nx * nz, F = fx * fz, b = new Uint8Array(await fetch(dir + 'around.gz').then(got).then(open));
  const H = new Int16Array(M), up = new Int32Array(nx); for (let j = 0, k = 0; j < nz; j++) { let left = 0, corner = 0; for (let i = 0; i < nx; i++, k++) { const d = (b[k] | b[k + M] << 8) << 16 >> 16, above = up[i], v = d + (i && j ? left + above - corner : i ? left : j ? above : 0); corner = above; up[i] = left = v; H[k] = v; } if (rest && !(j & 63)) await rest(); }
  const out = { H }; for (const [n, i] of [['CL', 0], ['CR', 1], ['PV', 2]]) { out[n] = bytes(x0, z0, fx, fz, b.subarray(M * 2 + F * i, M * 2 + F * (i + 1))); if (rest) await rest(); }
  const far = { w: Math.ceil(fx / 4), h: Math.ceil(fz / 4) }; far.d = new Uint8Array(far.w * far.h * 12); out.G = []; for (let i = 0; i < 3; i++) { const im = await picture(dir + 'around' + (i + 1) + '.png'); if (im.width !== fx || im.height !== fz) throw new Error('around' + (i + 1) + '.png is ' + im.width + ' x ' + im.height + ', not ' + fx + ' x ' + fz); out.G.push(await paint(im, x0, z0, far, i, rest)); if (im.close) im.close(); }
  out.far = far; return out; }
export const buffers = (o) => { const L = new Set(), go = (v) => { if (!v || typeof v !== 'object') return; if (ArrayBuffer.isView(v)) L.add(v.buffer); else for (const k of Object.values(v)) go(k); }; go(o); return [...L]; };

// the same, away from the main thread, so nothing on screen waits for it
let hand = null, dead = false, count = 0; const jobs = new Map();
export function fetchSheets(q, rest) { const here = () => readSheets(q, rest); if (dead || typeof Worker === 'undefined' || typeof OffscreenCanvas === 'undefined') return here();
  try { if (!hand) { hand = new Worker(new URL('./tilework.js', import.meta.url), { type: 'module' }); hand.onmessage = ({ data: { id, ok, no } }) => { const j = jobs.get(id); if (!j) return; jobs.delete(id); if (ok) j.ok(ok); else j.no(new Error(no)); }; hand.onerror = (e) => { if (e.preventDefault) e.preventDefault(); dead = true; const L = [...jobs.values()]; jobs.clear(); for (const j of L) j.here().then(j.ok, j.no); }; } } catch { dead = true; return here(); }
  return new Promise((ok, no) => { const id = ++count; jobs.set(id, { ok, no, here }); hand.postMessage({ id, q: { ...q, dir: new URL(q.dir, document.baseURI).href } }); }); }
