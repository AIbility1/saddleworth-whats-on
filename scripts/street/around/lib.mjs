// The map (OpenStreetMap) as the scripts see it: N nodes, W ways, R relations, with the corrections in facts/*.json already made.
import fs from 'node:fs'; import path from 'node:path'; import { DL, BOX } from './tile.mjs';
export const N = new Map(), W = new Map(), R = new Map();
const c = Math.cos(53.5488 * Math.PI / 180); export const scene = (lat, lon) => { const X = (lon + 2.0055) * 111320 * c * .99985 + .5, Y = (lat - 53.5488) * 111290 - .8; return [-(X + 17.71) * .5167 - (Y + 88.08) * .8562, -((X + 17.71) * .8562 - (Y + 88.08) * .5167)]; };
// a width on the map in metres: "3.5", "12ft" or 12'
export const metres = (s) => (parseFloat(s) || 0) * (/ft|'/.test(s || '') ? .3048 : 1);
export const pts = (w) => w.nodes.map((i) => N.get(i)).filter(Boolean).map((n) => n.s || scene(n.lat, n.lon));
export const osmFiles = () => { const o = []; for (const d of DL) if (fs.existsSync(d)) for (const f of fs.readdirSync(d).sort()) if (/^(up-|osm_).*\.json$/.test(f)) o.push(path.join(d, f)); return o; };
// where a file's square lies, from its first lines, without reading all of it
export const bounds = (f) => { const h = fs.openSync(f), b = Buffer.alloc(600); fs.readSync(h, b, 0, 600, 0); fs.closeSync(h); const m = b.toString('latin1').match(/"minlat":\s*([-\d.]+),\s*"minlon":\s*([-\d.]+),\s*"maxlat":\s*([-\d.]+),\s*"maxlon":\s*([-\d.]+)/); return m ? m.slice(1).map(Number) : null; };
const near = (b) => { let a = [1e9, -1e9, 1e9, -1e9]; for (const [la, lo] of [[b[0], b[1]], [b[0], b[3]], [b[2], b[1]], [b[2], b[3]]]) { const [x, z] = scene(la, lo); a = [Math.min(a[0], x), Math.max(a[1], x), Math.min(a[2], z), Math.max(a[3], z)]; } return a[0] < BOX.x1 + 150 && a[1] > BOX.x0 - 150 && a[2] < BOX.z1 + 150 && a[3] > BOX.z0 - 150; };
for (const f of osmFiles()) { const b = bounds(f); if (b && !near(b)) continue; for (const e of JSON.parse(fs.readFileSync(f)).elements) { const M = { node: N, way: W, relation: R }[e.type], old = M.get(e.id); if (!old || (e.version || 0) > (old.version || 0)) M.set(e.id, e); } }
// ---- what we know better than the map (see README): the files of every area are read, so two tiles that touch are told the same
export const FACTS = { buildings: new Map(), zones: [], roads: new Map(), poles: {} };
const dir = new URL('./facts/', import.meta.url), list = fs.existsSync(dir) ? fs.readdirSync(dir).filter((f) => /^[a-z][\w-]*\.json$/.test(f) && f !== 'homes.json' && f !== 'history.json')/* the cards: no facts for the map, and a file more here renumbers the houses added after it */.sort() : [], drop = (id) => { W.delete(+id); if (N.has(+id)) N.get(+id).tags = {}; };
list.forEach((f, a) => { const F = JSON.parse(fs.readFileSync(new URL(f, dir)));
  for (const [id, t] of Object.entries(F.tags || {})) { const w = W.get(+id) || N.get(+id); if (!w) continue; w.tags = { ...(w.tags || {}) }; for (const [k, v] of Object.entries(t)) if (k !== 'src' && k !== 'note') { if (v === null) delete w.tags[k]; else w.tags[k] = String(v); } }
  for (const id of F.skip || []) drop(id);
  (F.add || []).forEach((q, k) => { const id = -(a + 1) * 1e9 - (k + 1) * 1000; if (q.p.length === 1) { N.set(id, { type: 'node', id, s: q.p[0], tags: q.tags || {} }); return; } const nodes = q.p.map((s, i) => { N.set(id - i - 1, { type: 'node', id: id - i - 1, s }); return id - i - 1; }); if (q.closed) nodes.push(nodes[0]); W.set(id, { type: 'way', id, nodes, tags: q.tags || {} }); if (q.tags && q.tags.building) FACTS.buildings.set(id, q); });
  for (const [id, b] of Object.entries(F.buildings || {})) { if (b.gone) drop(id); else FACTS.buildings.set(+id, b); } for (const [id, r] of Object.entries(F.roads || {})) { if (r.skip) drop(id); else FACTS.roads.set(+id, r); }
  FACTS.zones.push(...(F.zones || [])); Object.assign(FACTS.poles, F.poles || {}); });
// woods, water and the like drawn as several joined lines: each closed ring becomes a shape of its own (holes: `hole`)
const JOIN = /^(wood|water)$/, USE = /^(forest|reservoir)$/; // moor drawn this way is left out: the map calls all of it heath, and most is rough grass (country.mjs works out which)
for (const r of R.values()) { const g = r.tags || {}; if (g.type !== 'multipolygon' || !(JOIN.test(g.natural || '') || USE.test(g.landuse || ''))) continue;
  for (const role of ['outer', 'inner']) { const L = r.members.filter((m) => m.type === 'way' && (m.role || 'outer') === role).map((m) => W.get(m.ref)).filter(Boolean).map((w) => [...w.nodes]); let k = 0; while (L.length) { const q = L.shift(); for (let hit = true; hit && q[0] !== q[q.length - 1];) { hit = false; for (let i = 0; i < L.length; i++) { const p = L[i], e = q[q.length - 1]; if (p[0] === e) q.push(...p.slice(1)); else if (p[p.length - 1] === e) q.push(...p.reverse().slice(1)); else continue; L.splice(i, 1); hit = true; break; } } if (q[0] !== q[q.length - 1] || q.length < 4) continue; const id = r.id * 100 + (k++) + (role === 'inner' ? 50 : 0) + 1e13; W.set(id, { type: 'way', id, nodes: q, tags: { ...g, type: undefined }, hole: role === 'inner' }); } } }
// always in the same order, whatever was downloaded first, so that two tiles that touch come out the same where they meet
{ const s = [...W.values()].sort((a, b) => a.id - b.id); W.clear(); for (const w of s) W.set(w.id, w); const n = [...N.values()].sort((a, b) => a.id - b.id); N.clear(); for (const w of n) N.set(w.id, w); }
