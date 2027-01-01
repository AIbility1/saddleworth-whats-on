// The landmarks that stand up off the hills and the villages, for app/street/skyline.js: every mast, the memorial on Pots and Pans, and the two church spires.
//   node scripts/street/skyline.mjs      writes app/street/data/skyline.json. Run it again after a piece of the map is built again;
//   CHECK=1 node scripts/street/skyline.mjs      writes nothing, and fails if the file no longer says what the map does.
// Where each stands is the map's own (the bits and the obelisk of each piece, the spires of r/greenfield.places.js); its shape here is the shape extras.js, country.js and r/greenfield.js build when you are near.
import fs from 'node:fs'; import path from 'node:path'; import { PIECES, load, land, DATA } from './around/ground.mjs';
const r1 = (v) => Math.round(v * 10) / 10, out = [], put = (n, k, x, z, y, parts) => out.push({ n, k, at: [r1(x), r1(y), r1(z)], p: parts });
// parts, from the foot up: from, to (metres above the ground), how wide at each, and how much of it is metal or stone and not air
const WHARMTON = [1115, 470]; // the one whose height is known, as in extras.js
for (const p of PIECES) { const A = load(p).A;
  for (const [k, x, z] of A.bits || []) if (k === 'mast') { const tall = Math.hypot(x - WHARMTON[0], z - WHARMTON[1]) < 5, H = tall ? 40 : 26; put(tall ? 'Wharmton mast' : 'mast', 'steel', x, z, land(x, z), [[0, H - 3, 1.6, .64, .5], [H - 3, H - .6, 1.5, 1.5, 1], [H - .6, H, .6, .56, .6]]); }
  if (A.obelisk) { const [x, z] = A.obelisk, y = Math.min(...[[-2, -2], [2, -2], [2, 2], [-2, 2]].map(([a, b]) => land(x + a, z + b))); put('Pots and Pans', 'grit', x, z, y, [[0, .84, 4.4, 3, 1], [.84, 2.78, 2, 2.1, 1], [2.78, 8.1, 1.42, .94, 1], [8.1, 8.9, .94, .1, 1]]); } }
const places = (await import('../../app/street/r/greenfield.places.js')).default;
for (const b of places.b) for (const [, x, z, y0, y1, half] of b.spire || []) { const y = land(x, z); put('spire', 'slate', x, z, y, [[y0 - y, y1 - y, half * 2, half * .1, 1]].map((p) => p.map(r1))); }
const text = '[\n' + out.map((o) => JSON.stringify(o)).join(',\n') + '\n]\n', file = path.join(DATA, 'skyline.json'), sum = `${out.length} landmarks, ${out.reduce((n, o) => n + o.p.length, 0)} parts`;
if (process.env.CHECK) { const was = fs.existsSync(file) ? fs.readFileSync(file, 'utf8').replace(/\r/g, '') : ''; console.log(was === text ? sum + ', as the map has them' : 'skyline.json does not match the map: run scripts/street/skyline.mjs'); process.exit(was === text ? 0 : 1); }
fs.writeFileSync(file, text); console.log(sum);
