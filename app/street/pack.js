// The village model comes in two files: near.gz, what is seen from where the walk starts, and rest.gz, all the rest (scripts/street/pack.mjs
// makes them from street.gz). Numbers are kept as the step from the one before, big and small parts apart, because that squeezes well.
// The ground is in the first file whole: roads, kerbs and paving are put right against each other as they are laid.
export const GROUND = new Set(['grd', 'tar', 'flag', 'kerb', 'yellow', 'line', 'lane', 'yard', 'sett', 'step', 'hill']);
// small things on the fronts, and middling ones: too far away to see from here (touch screens) and from here (computers)
export const FINE = new Set(['paper', 'gold', 'goldp', 'pot', 'curt', 'inner', 'iron', 'bmetal', 'leafy', 'grey', 'mgrey', 'lgrey', 'dgrey', 'orange', 'yell', 'postred', 'red', 'xred', 'sky', 'bluesign', 'blue', 'pale', 'purple', 'cgreen', 'wood', 'fence', 'led', 'warm', 'shop', 'line', 'yellow', 'maroon', 'navy', 'royal', 'bgreen', 'sage', 'teald', 'brown', 'blackp', 'white', 'teal', 'green', 'dgreen', 'kerb']), MID = new Set(['wframe', 'lintel', 'quoin', 'black', 'glass', 'pole']);
// how far from the start a thing of this kind is still in the first file
export const reach = (n) => (GROUND.has(n) ? 1e9 : FINE.has(n) ? 60 : MID.has(n) ? 100 : n === 'fir' || n === 'bulb' ? 130 : 1e9);

// fetch a file, telling how many bytes have come as they come
export async function bytes(url, tell) { const r = await fetch(url); if (!r.ok) throw Object.assign(new Error(url + ' ' + r.status), { status: r.status }); if (!tell || !r.body) { const b = await r.arrayBuffer(); if (tell) tell(b.byteLength); return b; } const rd = r.body.getReader(), L = []; let n = 0; for (;;) { const { done, value } = await rd.read(); if (done) break; L.push(value); n += value.length; tell(value.length, value); } const o = new Uint8Array(n); n = 0; for (const p of L) { o.set(p, n); n += p.length; } return o.buffer; }
const plain = (b) => { const h = new Uint8Array(b, 0, 2); return h[0] === 0x1f && h[1] === 0x8b ? new Response(new Blob([b]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer() : b; };
// the unpacking is done beside the page, in a worker, where there is one
let W = null, n = 0; const jobs = new Map(), here = async (b, ...q) => open(await plain(b), ...q);
async function away(b, ...q) { if (W === null) { try { W = new Worker(new URL('./packwork.js', import.meta.url), { type: 'module' }); W.onmessage = ({ data: d }) => { const j = jobs.get(d.n); jobs.delete(d.n); d.e ? j.no(new Error(d.e)) : j.ok(d.r); }; W.onerror = () => { W = false; for (const j of jobs.values()) j.no(new Error('no worker')); jobs.clear(); }; } catch { W = false; } } if (!W) return here(b, ...q); return new Promise((ok, no) => { jobs.set(++n, { ok, no }); W.postMessage({ n, b, q }); }).catch(() => here(b, ...q)); }

// the model of a village: what the page needs to begin with, and rest(), which brings the remainder
export async function model(dir, tell) { const get = (f) => fetch(dir + f).then((r) => { if (!r.ok) throw new Error(f + ' ' + r.status); return r.json(); }), D = get('street.json'), K = get('pack.json'); K.then((k) => tell && tell(0, k.first)).catch(() => {}); let as = 0; const near = bytes(dir + 'near.gz', tell && ((m, c) => { as ||= c && c[0] === 0x1f && c[1] === 0x8b ? 1 : .11; tell(m * as); })), [d, k, b] = await Promise.all([D, K, near]), { p, uv } = k, N = await away(b, k.near, { p, uv }, d.walk);
  return { D: { ...d, meshes: N.meshes, walk: N.walk }, bin: N.bin, kinds: Object.keys({ ...k.near, ...k.rest }), rest: async () => away(await bytes(dir + 'rest.gz'), k.rest, { p, uv }) }; }
// and all of it in one, for a centre that stands in the open country
export async function whole(dir) { const M = await model(dir), R = await M.rest(), meshes = {}; let size = 0; for (const n of M.kinds) { const a = M.D.meshes[n], b = R.meshes[n]; meshes[n] = { n: (a ? a.n : 0) + (b ? b.n : 0), i: (a ? a.i : 0) + (b ? b.i : 0), o: size }; size += meshes[n].n * 32 + meshes[n].i * 4; }
  const w = M.D.walk, W2 = w.nx * w.ny * 3, out = new ArrayBuffer(size + W2 + (W2 & 1)), O = new Uint8Array(out); for (const [n, h] of Object.entries(meshes)) { let v = 0, c = 0; for (const [m, bin] of [[M.D.meshes[n], M.bin], [R.meshes[n], R.bin]]) { if (!m) continue; let to = h.o, from = m.o; for (const k of [12, 4, 8, 4, 4]) { O.set(new Uint8Array(bin, from, m.n * k), to + v * k); from += m.n * k; to += h.n * k; } const I = new Uint32Array(bin, from, m.i), J = new Uint32Array(out, to, h.i); for (let i = 0; i < m.i; i++) J[c + i] = I[i] + v; v += m.n; c += m.i; } }
  O.set(new Uint8Array(M.bin, w.o, W2), size); return [{ ...M.D, meshes, walk: { ...w, o: size } }, out]; }

// gives back what the page always had: one long run of bytes, and for each shape how many points, how many corners and where it begins
export function open(buf, head, { p, uv }, walk) {
  const B = new Uint8Array(buf); let at = 0, size = 0; const meshes = {}; for (const [n, [v, i]] of Object.entries(head)) { meshes[n] = { n: v, i, o: size }; size += v * 32 + i * 4; }
  const w = walk && walk.nx * walk.ny, out = new ArrayBuffer(size + (w ? w * 3 + (w & 1) : 0));
  const ints = (n, planes, to, k = 0, step = 1, one = 1) => { let was = 0; const a = at, b = at + n, c = b + n, d = c + n; for (let i = 0; i < n; i++, k += step) { let z = B[a + i] | B[b + i] << 8; if (planes > 2) { z |= B[c + i] << 16; if (planes > 3) z |= B[d + i] << 24; } was += (z >>> 1) ^ -(z & 1); to[k] = was / one; } at += n * planes; };
  for (const h of Object.values(meshes)) { const n = h.n; let o = h.o; const F = new Float32Array(out, o, n * 3), N = new Int8Array(out, o += n * 12, n * 4), T = new Float32Array(out, o += n * 4, n * 2), A = new Uint8Array(out, o += n * 8, n * 4), C = new Uint8Array(out, o += n * 4, n * 4), I = new Uint32Array(out, o += n * 4, h.i);
    let top = 0; const a = at, b = a + h.i, c = b + h.i; for (let i = 0; i < h.i; i++) { const v = top - (B[a + i] | B[b + i] << 8 | B[c + i] << 16); I[i] = v; if (v === top) top++; } at += h.i * 3;
    for (let k = 0; k < 3; k++) ints(n, 4, F, k, 3, p); for (let k = 0; k < 2; k++) ints(n, 4, T, k, 2, uv); for (let k = 0; k < 3; k++) ints(n, 2, N, k, 4); for (const Q of [A, C]) for (let k = 0; k < 4; k++) ints(n, 2, Q, k, 4); }
  if (!w) return { bin: out, meshes }; const H = new Int16Array(out, size, w), K = new Uint8Array(out, size + w * 2, w); ints(w, 3, H); ints(w, 2, K);
  return { bin: out, meshes, walk: { ...walk, o: size } };
}
