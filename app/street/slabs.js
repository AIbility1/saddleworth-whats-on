// Where paving slabs, setts and steps really lie, read from the model itself, so that nothing is planted through them (rule 13).
// The ground plan is painted by hand and misses some; the slabs you can see cannot be missed.
const D = 4; // four squares to the metre
export function makeSlabs(meshes, [x0, z0, w, d]) {
  const W = Math.ceil(w * D), H = Math.ceil(d * D), on = new Uint8Array(W * H);
  const tri = (ax, az, bx, bz, cx, cz) => {
    const area = (bx - ax) * (cz - az) - (bz - az) * (cx - ax); if (Math.abs(area) < 1e-4) return; const e = .08 * Math.sign(area); // upright faces have no floor area; a hand's width of margin
    const i0 = Math.max(0, Math.floor((Math.min(ax, bx, cx) - .1 - x0) * D)), i1 = Math.min(W - 1, Math.floor((Math.max(ax, bx, cx) + .1 - x0) * D)), j0 = Math.max(0, Math.floor((Math.min(az, bz, cz) - .1 - z0) * D)), j1 = Math.min(H - 1, Math.floor((Math.max(az, bz, cz) + .1 - z0) * D));
    const s = Math.sign(area), l = (px, pz, qx, qz) => 1 / (Math.hypot(qx - px, qz - pz) || 1), la = l(ax, az, bx, bz), lb = l(bx, bz, cx, cz), lc = l(cx, cz, ax, az), m = Math.abs(e) + .125;
    for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) { const x = x0 + (i + .5) / D, z = z0 + (j + .5) / D;
      if (s * ((bx - ax) * (z - az) - (bz - az) * (x - ax)) * la > -m && s * ((cx - bx) * (z - bz) - (cz - bz) * (x - bx)) * lb > -m && s * ((ax - cx) * (z - cz) - (az - cz) * (x - cx)) * lc > -m) on[j * W + i] = 1; } };
  for (const o of meshes) if (o) o.traverse((g) => { if (!g.isMesh || !g.geometry.index) return; const P = g.geometry.attributes.position, I = g.geometry.index.array; for (let k = 0; k < I.length; k += 3) { const a = I[k], b = I[k + 1], c = I[k + 2]; if (a === b) continue; if (P.getY(a) < -900) continue; tri(P.getX(a), P.getZ(a), P.getX(b), P.getZ(b), P.getX(c), P.getZ(c)); } });
  return (x, z) => { const i = Math.floor((x - x0) * D), j = Math.floor((z - z0) * D); return i >= 0 && j >= 0 && i < W && j < H && on[j * W + i] === 1; };
}
