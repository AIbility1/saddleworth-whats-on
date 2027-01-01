// One row of the table, in one browser: opens, waits for all that follows the first picture, walks, then takes the first ride by car.
// Started by speed.mjs:  node row.mjs ROW SITE TREE OUT.json
import fs from 'node:fs'; import { openStreet } from './page.mjs'; import { SLOW, WALK, DRIVE } from './conditions.mjs';
const [, , row, site, tree, out] = process.argv, O = { row }, t0 = Date.now(), at = (w) => console.error(`  ${row}: ${w}, ${((Date.now() - t0) / 1000).toFixed(0)} s`), J = JSON.stringify;
const P = await openStreet({ site, tree, row, most: 222000 }), { ev, hold, rest } = P;
const save = () => fs.writeFileSync(out, J(O, null, 1)); // after each part, so that a run that is cut off still shows how far it got
try {
  O.first = P.first; O.card = await ev('KIT.card()'); O.sky = await ev('KIT.sky()'); at('first picture'); save();
  O.wait = await ev('KIT.arrived(45000)'); await P.quiet(4000, 30000); O.arriving = await ev('KIT.since(KIT.first)'); O.all = P.fetched(); O.memory = { arrived: await P.memory() }; O.held = await ev('KIT.held()'); at('all arrived'); save();

  await ev(`KIT.start(${J(WALK)}, 'walk')`); await rest(1200); O.yard = await ev('KIT.yard()'); O.walk = { full: await ev('KIT.go(10000)') }; O.small = await ev('KIT.map()');
  O.step = { walk: { full: await ev('KIT.step(600)') } }; await hold(SLOW); await rest(500); O.yardSlow = await ev('KIT.yard()'); O.walk.slow = await ev('KIT.go(10000)'); O.step.walk.slow = await ev('KIT.step(400)'); at('walked'); save();
  await hold(1); O.memory.walked = await P.memory(); save();

  await ev(`KIT.start(${J(DRIVE)}, 'car')`); const t1 = await ev('KIT.asked'); O.car = { seen: await ev('KIT.seen()') }; O.car.full = await ev('KIT.go(14000)'); O.car.freeze = (await ev(`KIT.since(${t1})`)).freeze; O.step.car = { full: await ev('KIT.step(600)') };
  await hold(SLOW); await rest(500); O.car.slow = await ev('KIT.go(8000)'); O.step.car.slow = await ev('KIT.step(400)'); at('driven'); save();
  O.reading = []; for (const f of ['around.json', 'r/greenfield-1/around.json']) O.reading.push(await ev(`KIT.reading('data/${f}')`)); await hold(1); await rest(1500);
  O.memory.driven = await P.memory(); O.end = P.fetched(); O.whole = true;
} catch (e) { O.fault = e.message; console.error(row, 'STOPPED:', e.message); process.exitCode = 1; }
O.faults = P.faults; O.took = Math.round((Date.now() - t0) / 1000); save(); at('done'); await P.close(); process.exit();
