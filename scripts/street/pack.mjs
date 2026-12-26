// The village models as the page fetches them. street.gz, as village.sh makes it, is every shape in full, one after another: 9 MB, and nothing
// can be shown until all of it is in. This writes the same shapes as two smaller files: near.gz, what can be seen from where the walk starts,
// and rest.gz, everything else, which comes in after the first picture. app/street/pack.js puts them back together.
//   node scripts/street/pack.mjs            Uppermill
//   node scripts/street/pack.mjs uppermill lees delph
// Run it again whenever street.gz or street.json is made again (check/pack.mjs says so when it has been forgotten).
import fs from 'node:fs'; import zlib from 'node:zlib'; import { createHash } from 'node:crypto';
import { GROUND, FINE, MID, reach } from '../../app/street/pack.js'; import { village } from '../../app/street/villages.js';
const at = (id) => new URL(`../../app/street/data/${id ? id + '/' : ''}`, import.meta.url);
// numbers next to each other are nearly alike: only the difference is kept, and the big, middle and small parts of it are stored apart, where they squeeze well
class Out { constructor() { this.L = []; this.n = 0; } put(u8) { this.L.push(u8); this.n += u8.length; } ints(A, planes) { const n = A.length, B = Array.from({ length: planes }, () => new Uint8Array(n)); let was = 0; for (let i = 0; i < n; i++) { const d = A[i] - was | 0, z = (d << 1) ^ (d >> 31); was = A[i]; if (planes < 4 && z >>> 0 >= 2 ** (8 * planes)) throw new Error('too big a step for ' + planes); for (let b = 0; b < planes; b++) B[b][i] = z >>> (8 * b); } B.forEach((b) => this.put(b)); } }
export const P = 2048, UV = 2048; // half a millimetre
for (const id of process.argv[2] ? process.argv.slice(2).map((v) => (v === 'uppermill' ? '' : v)) : ['']) {
  const dir = at(id), VG = village(id || 'uppermill'), gz = fs.readFileSync(new URL('street.gz', dir)), D = JSON.parse(fs.readFileSync(new URL('street.json', dir))), b = zlib.gunzipSync(gz), bin = b.buffer.slice(b.byteOffset, b.byteOffset + b.length), x0 = VG.start.x;
  const files = { near: new Out(), rest: new Out() }, head = { near: {}, rest: {} }; let worst = 0;
  const by = [];
  for (const [n, h] of Object.entries(D.meshes)) { if (/^(tree|leaf)\d/.test(n)) continue; // old trees, no longer drawn: trees.js has better ones
    const from0 = files.near.L.length; let o = h.o; const take = (A, k) => { const a = new A(bin, o, h.n * k); o += a.byteLength; return a; }, pos = take(Float32Array, 3), nor = take(Int8Array, 4), uv = take(Float32Array, 2), aA = take(Uint8Array, 4), aB = take(Uint8Array, 4), ix = new Uint32Array(bin, o, h.i);
    // a stretch of street goes whole, as the page cuts it, so the two files never share a shape's edge inside a stretch
    const side = { near: [], rest: [] }; for (let i = 0; i < ix.length; i += 3) { const x = (pos[ix[i] * 3] + pos[ix[i + 1] * 3] + pos[ix[i + 2] * 3]) / 3, k = Math.floor(Math.min(VG.x[1], Math.max(VG.x[0], x)) / 30) * 30, d = Math.max(0, k - x0, x0 - k - 30); (d < reach(n) ? side.near : side.rest).push(ix[i], ix[i + 1], ix[i + 2]); }
    for (const s of ['near', 'rest']) { const I = side[s]; if (!I.length) continue; const to = new Int32Array(h.n).fill(-1), from = [], J = new Int32Array(I.length); I.forEach((v, j) => { if (to[v] < 0) { to[v] = from.length; from.push(v); } J[j] = to[v]; }); const N = from.length, F = files[s];
      // an index is stored as how far back from the newest point it is
      let top = 0; const K = new Int32Array(J.length); J.forEach((v, j) => { K[j] = top - v; if (v === top) top++; }); { const B = [0, 1, 2].map(() => new Uint8Array(K.length)); K.forEach((v, j) => { for (let q = 0; q < 3; q++) B[q][j] = v >>> (8 * q); }); if (Math.max(...[...K].reduce((a, v) => [Math.max(a[0], v)], [0])) >= 2 ** 24) throw new Error('index'); B.forEach((q) => F.put(q)); }
      for (let c = 0; c < 3; c++) F.ints(Int32Array.from(from, (v) => { const q = Math.round(pos[v * 3 + c] * P); worst = Math.max(worst, Math.abs(q / P - pos[v * 3 + c])); return q; }), 4);
      for (let c = 0; c < 2; c++) F.ints(Int32Array.from(from, (v) => Math.round(uv[v * 2 + c] * UV)), 4);
      for (let c = 0; c < 3; c++) F.ints(Int32Array.from(from, (v) => nor[v * 4 + c]), 2);
      for (const A of [aA, aB]) for (let c = 0; c < 4; c++) F.ints(Int32Array.from(from, (v) => A[v * 4 + c]), 2);
      head[s][n] = [N, I.length]; }
    if (process.env.BY) by.push([n, zlib.gzipSync(Buffer.concat(files.near.L.slice(from0))).length, head.near[n]?.[1], h.i]);
  }
  if (process.env.BY) console.log(by.sort((a, b) => b[1] - a[1]).slice(0, 26).map((v) => v.join(' ')).join('\n'));
  { const F = files.near, w = D.walk; F.ints(Int32Array.from(new Int16Array(bin.slice(w.o, w.o + w.nx * w.ny * 2))), 3); F.ints(Int32Array.from(new Uint8Array(bin, w.o + w.nx * w.ny * 2, w.nx * w.ny)), 2); }
  if (!id) { const A = JSON.parse(fs.readFileSync(new URL('around.json', dir))), o = {}; for (const k of ['far', 'gates', 'lines', 'obelisk', 'od', 'rocks']) if (A[k] !== undefined) o[k] = A[k]; fs.writeFileSync(new URL('far.json', dir), JSON.stringify(o)); } // all that somebody who starts in another village needs of Uppermill's surroundings (country.js)
  const of = createHash('sha1').update(gz).digest('hex').slice(0, 12), sizes = {};
  for (const s of ['near', 'rest']) { const g = zlib.gzipSync(Buffer.concat(files[s].L), { level: 9 }); fs.writeFileSync(new URL(s + '.gz', dir), g); sizes[s] = g.length; }
  const weigh = (f) => [f, fs.statSync(new URL(f, at(''))).size], first = [...fs.readdirSync(at('small')).map((f) => 'small/' + f), 'wet.jpg', 'trees.gz'].map(weigh), all = first.reduce((a, [, n]) => a + n, 0) + sizes.near;
  fs.writeFileSync(new URL('pack.json', dir), JSON.stringify({ of, first: { all, near: sizes.near, raw: files.near.n, files: Object.fromEntries(first) }, p: P, uv: UV, near: head.near, rest: head.rest }));
  console.log(id || 'uppermill', 'street.gz', gz.length, '-> near', sizes.near, 'rest', sizes.rest, '| furthest a point moved', (worst * 1000).toFixed(2), 'mm');
}
