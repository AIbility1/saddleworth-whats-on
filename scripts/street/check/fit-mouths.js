// Runs in the page. For every side road opening (villages.js `mouths`): where the old kerbs and yellow lines beyond it really are,
// so the new ones can run into them without a step. Prints the `fit` for each side, [left, right]: k [metres beyond the opening where the old kerb
// starts, sideways shift to it], y [where the old yellow lines start, nearest edge and farthest edge from the kerb]. null where there is none to meet.
(() => {
  const S = STREET, r2 = (v) => Math.round(v * 100) / 100, out = [];
  const edges = (n, f) => { const G = S.M[n]; const go = (m) => { if (!m.isMesh || !m.geometry.index) return; const P = m.geometry.attributes.position.array, I = m.geometry.index.array; for (let i = 0; i < I.length; i += 3) for (let k = 0; k < 3; k++) { const a = I[i + k] * 3, b = I[i + (k + 1) % 3] * 3; f(P[a], P[a + 1], P[a + 2], P[b], P[b + 1], P[b + 2]); } }; G.isMesh ? go(G) : G.children.forEach(go); };
  for (const q of S.mouths.all) {
    const cross = (n, val, at, near) => { const L = []; edges(n, (x0, y0, z0, x1, y1, z1) => { if (Math.abs(x0 - q.x) > 14 || Math.abs(z0 - q.z(q.x, q.deep)) > 14) return; const a = val(x0, z0) - at, b = val(x1, z1) - at; if (a * b > 0 || a === b) return; const f = a / (a - b); L.push(near(x0 + (x1 - x0) * f, z0 + (z1 - z0) * f)); }); return L; };
    const fit = { k: [], y: [] };
    [[q.left, -1], [q.right, 1]].forEach(([side, s]) => { let k = null, y = null;
      for (let b = .6; b < 6.2 && !(k && y); b += .4) { const T = q.deep + b, mid = (q.left(T) + q.right(T)) / 2, e = side(T), E = e + s * (k ? k[1] * s : 0);
        if (!k) { const K = cross('kerb', (x, z) => q.t(x, z), T, (x) => (x - e) * s).filter((v) => v > -1.3 && v < 1.3 && (e + s * v - mid) * s > .6); if (K.length) k = [r2(b), r2(Math.min(...K) * s)]; }
        if (!y) { const Y = cross('yellow', (x, z) => q.t(x, z), T, (x) => (E - x) * s).filter((v) => v > -.3 && v < 1.3); if (Y.length > 1 && Math.max(...Y) - Math.min(...Y) < .6) y = [r2(b), r2(Math.min(...Y)), r2(Math.max(...Y))]; } }
      fit.k.push(k); fit.y.push(y); });
    out.push(q.x + ' ' + (q.far ? 'far ' : 'near ') + JSON.stringify(fit)); }
  return out.join('\n');
})()
