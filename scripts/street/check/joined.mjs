// What is drawn together (street.js, build.js: alike, gather) must look as it did apart. No browser: the page's own lines on the real models. Two things can go wrong and neither shows in a count of draws:
//  1. something joined is taken away or given another shape later, and stays on the screen: what is drawn of every paint is counted against what the street still holds of it, before and after the country comes;
//  2. shapes that lie in one plane change places: the one drawn last is seen, so for every such pair the order must be the order of the paints, as it is when nothing is joined.
// node scripts/street/check/joined.mjs [village ...]     Without a name: uppermill, lees and delph, half a minute to a minute in all
import { streetless, countryComes, TAKES } from './streetless.mjs'; import { pairs } from './plane.mjs';
const LEAST = .05 /* square metres of one pair that may be out of order: a hair along an edge */, wrong = [], bad = (size, ...w) => wrong.push([size, w.join(' ')]);
const whole = (a, i) => a[i + 1] !== a[i] || a[i + 2] !== a[i], count = (a) => { let n = 0; for (let i = 0; i < a.length; i += 3) n += whole(a, i); return n; }, t0 = Date.now();

for (const id of process.argv[2] ? process.argv.slice(2) : ['uppermill', 'lees', 'delph']) {
  const S = await streetless(id), { M, JOIN, kinds, scene } = S, shapes = (n) => { const L = []; M[n].traverse((o) => { if (o.isMesh && o.geometry.index) L.push(o); }); return L; };
  const mats = new Map(); for (const [n, { mat, no }] of JOIN) { if (!mats.has(mat)) mats.set(mat, []); const L = mats.get(mat); if (L[no]) bad(1e9, id, n, 'and', L[no], 'have one number in one paint'); L[no] = n; }
  // what is on the screen, by paint: a joined draw says at each corner which paint it is
  const seen = () => { const N = new Map(); scene.traverse((o) => { if (!o.isMesh || !o.geometry.index) return; const L = mats.get(o.material), a = o.geometry.index.array, B = o.geometry.attributes.aB; if (!L) return N.set(o.userData.kind, (N.get(o.userData.kind) || 0) + count(a)); for (let i = 0; i < a.length; i += 3) if (whole(a, i)) { const n = L[B.array[a[i] * 4 + 3]]; N.set(n, (N.get(n) || 0) + 1); } }); return N; };
  const agree = (when) => { const N = seen(); for (const n of kinds) { const held = shapes(n).reduce((t, o) => t + count(o.geometry.index.array), 0), drawn = N.get(n) || 0; if (held !== drawn) bad(1e6 + Math.abs(held - drawn), id, `${n}, ${when}: ${drawn} triangles on the screen, ${held} left in the street`); } return [...N.values()].reduce((a, b) => a + b, 0); };
  const before = agree('as it opens');

  // the order the card is given things in (three.js: by the number of the paint, then how far off). A kind in two files is two lots: drawn by the same paint, the nearer first, whatever they are
  // Left out: what the country takes whole, and the windows, whose real paint is made after all of these (glass.js)
  const lot = new Map(), at = new Map(); scene.traverse((o) => { if (o.isMesh) at.set(o.material, [o.renderOrder, o.material.id]); });
  const L = kinds.filter((n) => !['hill', 'glass'].includes(n) && !TAKES.includes(n)).flatMap((n) => { const first = S.first.get(n); return shapes(n).map((o) => { const what = `${n}${first.has(o) ? '' : '*'}`; lot.set(what, { n, far: o.userData.far, mat: JOIN.has(n) ? JOIN.get(n).mat : o.material, late: !first.has(o) }); return [what, o.geometry.attributes.position.array, o.geometry.index.array]; }); });
  let same = 0, by = 0, kept = 0; for (const [k, r] of pairs(L)) { const [a, b] = k.split(' ').map((q) => lot.get(q)); if (a.n === b.n || a.mat === b.mat && !JOIN.has(a.n)) continue;
    const [x, y] = kinds.indexOf(a.n) < kinds.indexOf(b.n) ? [a, b] : [b, a], one = x.mat === y.mat, [p, q] = [at.get(x.mat), at.get(y.mat)];
    if (one && x.late === y.late && x.far === y.far) same++; else if (!one && (p[0] - q[0] || p[1] - q[1]) < 0) by++; else if (r.area > LEAST) bad(r.area, id, `${x.n} and ${y.n} lie in one plane (${r.area.toFixed(2)} square metres, most at ${r.at}) and ${y.n} is no longer sure to be drawn last`); else kept++; }

  countryComes(S); const after = agree('once the country is in');
  console.log(`${id}: ${JOIN.size} paints drawn as ${mats.size}, ${M.joined.children.length} draws in all; ${before} triangles, ${after} once the country has cut and taken everything it may; pairs in one plane: ${same} inside one draw, ${by} in the order of their paints, ${kept} too small to matter`);
  for (const P of mats.values()) if (P.length > 1) console.log('   together:', P.join(' '));
}
if (wrong.length) { console.log(`JOINED: ${wrong.length} wrong, the worst of them:`); for (const [, w] of wrong.sort((a, b) => b[0] - a[0]).slice(0, 12)) console.log('  ', w); } console.log(`${((Date.now() - t0) / 1000).toFixed(0)} s`); process.exitCode = wrong.length ? 1 : 0;
