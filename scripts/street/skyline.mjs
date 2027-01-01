// The landmarks that stand up off the hills and the villages, for app/street/skyline.js: the masts, the memorial on Pots and Pans and the church spires whose height has a source.
//   node scripts/street/skyline.mjs      writes app/street/data/skyline.json. Run it again after a piece of the map is built again, or around/landmark-facts.json is changed;
//   CHECK=1 node scripts/street/skyline.mjs      writes nothing, and fails if the file no longer says what the map and the facts do.
// Where each stands is the map's own (the bits and the obelisk of each piece, the spires of r/greenfield.places.js); its shape here is the shape extras.js, country.js and r/greenfield.js build when you are near.
// A landmark nobody has found a height for is left out: a made-up one would be plain to see from across the valley. To put one in, give it a line in around/landmark-facts.json.
import fs from 'node:fs'; import path from 'node:path'; import { PIECES, load, land, DATA } from './around/ground.mjs';
const FACTS = JSON.parse(fs.readFileSync(new URL('./around/landmark-facts.json', import.meta.url))).landmarks, met = new Set(), left = {};
const r1 = (v) => Math.round(v * 10) / 10, out = [];
// parts(height), from the foot up: from, to (metres above the ground), how wide at each, and how much of it is metal or stone and not air (a guess for the mast; the page draws nothing fainter than its own FAINT)
const put = (kind, k, x, z, y, parts) => { const f = FACTS.find((q) => q.kind === kind && Math.hypot(x - q.at[0], z - q.at[1]) < 5); if (f) met.add(f); if (!f || f.height.src === 'guess' && !f.keep) { (left[kind] ||= []).push(`${f ? f.n : 'no name'} ${r1(x)}, ${r1(z)}`); return; } out.push({ n: f.n, k, at: [r1(x), r1(y), r1(z)], p: parts(f.height.m) }); };
for (const p of PIECES) { const A = load(p).A;
  for (const [k, x, z] of A.bits || []) if (k === 'mast') put('mast', 'steel', x, z, land(x, z), (m) => { const H = Math.floor(m / 2) * 2; /* built in lengths of 2 m, as in extras.js */ return [[0, H - 3, 1.6, .64, .5], [H - 3, H - .6, 1.5, 1.5, 1], [H - .6, H, .6, .56, .6]]; });
  if (A.obelisk) { const [x, z] = A.obelisk, y = Math.min(...[[-2, -2], [2, -2], [2, 2], [-2, 2]].map(([a, b]) => land(x + a, z + b))); put('memorial', 'grit', x, z, y, () => [[0, .84, 4.4, 3, 1], [.84, 2.78, 2, 2.1, 1], [2.78, 8.1, 1.42, .94, 1], [8.1, 8.9, .94, .1, 1]]); } }
const places = (await import('../../app/street/r/greenfield.places.js')).default;
for (const b of places.b) for (const [, x, z, y0, y1, half] of b.spire || []) { const y = land(x, z); put('spire', 'slate', x, z, y, () => [[y0 - y, y1 - y, half * 2, half * .1, 1]].map((p) => p.map(r1))); }
const lost = FACTS.filter((f) => !met.has(f)); if (lost.length) { console.log('in landmark-facts.json, and not on the map within 5 m:', lost.map((f) => f.n).join('; ')); process.exit(1); }
const text = '[\n' + out.map((o) => JSON.stringify(o)).join(',\n') + '\n]\n', file = path.join(DATA, 'skyline.json'), sum = `${out.length} landmarks, ${out.reduce((n, o) => n + o.p.length, 0)} parts`;
for (const [k, L] of Object.entries(left)) console.log(`left out, no sourced height: ${L.length} ${k}${L.length > 1 ? 's' : ''} (${L.join('; ')})`);
if (process.env.CHECK) { const was = fs.existsSync(file) ? fs.readFileSync(file, 'utf8').replace(/\r/g, '') : '', same = was === text; console.log(same ? sum + ', as the map has them' : 'skyline.json does not match the map and the facts: run scripts/street/skyline.mjs'); process.exit(same ? 0 : 1); }
fs.writeFileSync(file, text); console.log(sum);
