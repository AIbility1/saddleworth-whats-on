// Where two roads were drawn over each other in the High Street model, one left its pavement, kerb and yellow lines lying across
// the other. The ground plan knows which is road: anything raised or painted that lies out in the middle of one is taken up again.
// The Square and Chapel Street are set out by hand (see mouths.js and villages.js), so they are left alone here.
const LEAVE = [-165, -106, -25, 62];
export function tidy({ M, ground, walk: W, H, C, yc, surf }) {
  const read = (t) => { const im = t.image, c = document.createElement('canvas'); c.width = im.width; c.height = im.height; const g = c.getContext('2d', { willReadFrequently: true }); g.drawImage(im, 0, 0); return { w: im.width, h: im.height, d: g.getImageData(0, 0, im.width, im.height).data }; }, [A, B] = ground.map(read), dots = A.w / ((W.nx - 1) * W.s);
  const road = (x, z) => { const i = Math.floor((x - W.x0) * dots), j = Math.floor((z - W.z0) * dots); if (i < 0 || j < 0 || i >= A.w || j >= A.h) return false; const k = (j * A.w + i) * 4; return A.d[k] > 150 || B.d[k] > 150; };
  const amid = (x, z, r) => road(x, z) && road(x + r, z) && road(x - r, z) && road(x, z + r) && road(x, z - r), down = new Set(); let n = 0;
  for (const [name, test] of [['flag', (x, z) => road(x, z)], ['kerb', (x, z) => amid(x, z, .55)], ['yellow', (x, z) => amid(x, z, .75)]]) if (M[name]) M[name].traverse((o) => { if (!o.isMesh || !o.geometry.index) return; const P = o.geometry.attributes.position, a = o.geometry.index.array; let cut = 0;
    for (let i = 0; i < a.length; i += 3) { const p = [0, 1, 2].map((k) => [P.getX(a[i + k]), P.getY(a[i + k]), P.getZ(a[i + k])]), x = (p[0][0] + p[1][0] + p[2][0]) / 3, y = (p[0][1] + p[1][1] + p[2][1]) / 3, z = (p[0][2] + p[1][2] + p[2][2]) / 3, off = z - yc(x); if (x < W.x0 || (x > LEAVE[0] && x < LEAVE[1] && z > LEAVE[2] && z < LEAVE[3]) || (off > -13.6 && off < 14.2) || !test(x, z) || y > surf(x, z) + .3) continue; if (name === 'flag' && !p.every((q) => road(q[0] * .8 + x * .2, q[2] * .8 + z * .2))) continue;
      if (name === 'flag') { const xs = p.map((q) => q[0]), zs = p.map((q) => q[2]); for (let u = Math.floor((Math.min(...xs) - W.x0) / W.s); u <= Math.ceil((Math.max(...xs) - W.x0) / W.s); u++) for (let v = Math.floor((Math.min(...zs) - W.z0) / W.s); v <= Math.ceil((Math.max(...zs) - W.z0) / W.s); v++) down.add(v * W.nx + u); }
      a[i + 1] = a[i + 2] = a[i]; cut++; } if (cut) o.geometry.index.needsUpdate = true; n += cut; });
  // and the step goes with it: no hump is left where the slabs were
  const was = new Map(); for (const k of down) { const j = Math.floor(k / W.nx), i = k - j * W.nx; let lo = H[k]; for (let u = -8; u <= 8; u++) for (let v = -2; v <= 2; v++) { const q = (j + v) * W.nx + i + u; if (q < 0 || q >= W.nx * W.ny || down.has(q)) continue; if (road(W.x0 + (i + u) * W.s, W.z0 + (j + v) * W.s) && H[q] > H[k] - 16 && H[q] < lo) lo = Math.max(H[q], H[k] - 11); } was.set(k, lo); } for (const [k, y] of was) H[k] = y;
  // the last ten metres before the edge of the model were shut: a road there carries on
  for (let j = 0; j < W.ny; j++) for (let i = 0; i < 24; i++) { const x = W.x0 + i * W.s, z = W.z0 + j * W.s; if (!C[j * W.nx + i] && amid(x, z, .5)) C[j * W.nx + i] = 255; }
  return n;
}
