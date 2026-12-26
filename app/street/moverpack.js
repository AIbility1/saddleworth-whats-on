// Opens the small files made by scripts/street/movers/pack.py: triangles, then columns of numbers, each kept as steps from the one before.
export async function fetchPack(url) { const r = await fetch(url); if (!r.ok) throw new Error(url + ' ' + r.status); let b = await r.arrayBuffer(); const u = new Uint8Array(b, 0, 2); if (u[0] === 31 && u[1] === 139) b = await new Response(new Response(b).body.pipeThrough(new DecompressionStream('gzip'))).arrayBuffer();
  const B = new Uint8Array(b), n = new DataView(b).getUint32(0, true), head = JSON.parse(new TextDecoder().decode(new Uint8Array(b, 4, n))), at = 4 + n;
  return { head, get(name) { const h = head[name]; if (!h || h.n === undefined) return null; let o = at + h.o; const I = new Uint16Array(h.i), c16 = [], c8 = []; let top = 0; for (let i = 0; i < h.i; i++) { const v = top - (B[o + i] | B[o + h.i + i] << 8); I[i] = v; if (v >= top) top = v + 1; } o += h.i * 2;
    for (let k = 0; k < h.a; k++) { const a = new Int16Array(h.n); let v = 0; for (let i = 0; i < h.n; i++) { const z = B[o + i] | B[o + h.n + i] << 8; v += (z & 1) ? -((z + 1) >> 1) : z >> 1; a[i] = v; } c16.push(a); o += h.n * 2; }
    for (let k = 0; k < h.b; k++) { const a = new Uint8Array(h.n); let v = 0; for (let i = 0; i < h.n; i++) { v = (v + B[o + i]) & 255; a[i] = v; } c8.push(a); o += h.n; } return { n: h.n, I, c16, c8, head: h }; } }; }
// pictures that hold measurements or see-through edges must reach the graphics card exactly as they are
export const fetchPicture = async (url) => { const i = new Image(); i.src = url; await i.decode(); return i; };
