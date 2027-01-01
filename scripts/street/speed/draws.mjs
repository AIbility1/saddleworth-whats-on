// What the drawing costs and where its draws come from: the same picture with parts of the drawing left out in turn, then which file put each thing there.
// A browser of its own, because noting who added what slows the loading. Started by speed.mjs:  node draws.mjs ROW SITE TREE OUT.json
import fs from 'node:fs'; import { openStreet } from './page.mjs'; import { SLOW, STANDS, WALK } from './conditions.mjs';
const [, , row, site, tree, out] = process.argv, P = await openStreet({ site, tree, row, most: 222000, extra: "KIT.mark('/street/lib/three.street.js');" }), { ev, hold } = P, O = { row, views: [] }, J = JSON.stringify, save = () => fs.writeFileSync(out, J(O, null, 1));
try {
  O.marked = await ev('KIT.marked'); O.wait = await ev('KIT.arrived(45000)'); await P.quiet(4000, 20000); O.yard = await ev('KIT.yard()');
  const parts = `KIT.parts(${J(WALK[3])}, -1.5, 4, 600)`; O.parts = { full: await ev(parts) }; await hold(SLOW); O.parts.slow = await ev(parts); await hold(1); save();
  for (const p of STANDS) for (const yaw of [1.5, -1.5]) O.views.push({ at: p, yaw, ...await ev(`KIT.census(${J(p)}, ${yaw})`) });
  O.whole = true;
} catch (e) { O.fault = e.message; console.error(row, 'STOPPED:', e.message); process.exitCode = 1; }
O.faults = P.faults; save(); await P.close(); process.exit();
