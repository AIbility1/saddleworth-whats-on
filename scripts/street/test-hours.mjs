// node scripts/street/test-hours.mjs : opening hours, usual and dated, read the way the street reads them. Fixed examples, so listings can change.
import fs from 'node:fs';
import { status, parseHours, parseDated } from '../../app/street/hours.js';
const H = 'Bar: Mo-Tu 16:00-23:00; We-Sa 12:00-24:00; Su 12:00-23:00; 26 Dec closed; 27-30 Dec from 12:00; 31 Dec 12:00-01:00 (food to 20:00); 1 Jan from 13:00; 4-6 Jan closed';
const W = 'Mo-Fr 16:00-23:30; Sa 13:00-23:30; 31 Dec & 1 Jan from 13:00', V = 'Mo-Th 14:00-23:00; Fr-Sa 12:00-01:00; 26 Dec, 31 Dec & 1 Jan 12:00-01:00', L = 'Mo-Th 09:00-19:00; Fr 09:00-17:00; Sa 09:30-13:00; Closed until Sa 2 Jan, 09:30';
const F = 'We-Th 12:00-17:30; Last food orders over New Year: 27 Dec 10:00-19:30; 28-30 Dec 12:00-16:30', M = 'Mo off (open bank holidays); Tu off; We-Th 12:00-22:30', S = 'Hours not published; 3 Jan closed';
const cases = [ // hours, weekday, hour, date, expected
  [H, 6, 14, '12-26', 'Closed, opens tomorrow at noon'], [H, 0, 14, '12-27', 'Open from noon'], [H, 4, 23, '12-31', 'Open until 1am'], [H, 5, .5, '01-01', 'Open until 1am'], [H, 5, 12, '01-01', 'Closed, opens at 1pm'],
  [H, 1, 17, '01-04', 'Closed, opens Thursday at noon'], [H, 1, 17, '01-11', 'Open until 11pm'], [H, 5, 14, '12-25', 'Christmas Day hours not listed'], [W, 5, 14, '01-01', 'Open from 1pm'], [W, 3, 14, '12-30', 'Closed, opens at 4pm'],
  [V, 0, .5, '12-27', 'Open until 1am'], [V, 4, 12.5, '12-31', 'Open until 1am'], [L, 3, 11, '12-30', 'Closed, opens Saturday at 9:30am'], [L, 6, 11, '01-02', 'Open until 1pm'], [F, 0, 18, '12-27', 'Open from 10am'],
  [M, 1, 13, '12-28', 'Open bank holidays, times not listed'], [M, 1, 13, '01-11', 'Closed, opens Wednesday at noon'], [S, 0, 13, '01-03', 'Closed'], [S, 1, 13, '01-04', 'Hours not listed'], ['Temporarily closed', 1, 13, '01-04', 'Closed for now'], [undefined, 1, 13, '01-04', 'Hours not listed'],
  ['Library: Tu-Th 14:00-17:00, closed until Tu 5 Jan', 4, 13, '12-31', 'Hours not listed'],
];
let bad = 0; for (const [h, d, t, md, want] of cases) { const got = status(h, d, t, md).text; if (got !== want) { bad++; console.log('WRONG', md, t, '| wanted:', want, '| got:', got); } }
// every venue's text: a date that is written but not understood is a mistake waiting to happen
const E = JSON.parse(fs.readFileSync(new URL('../../app/data/events.json', import.meta.url))), all = [...Object.entries(E.venueExtras), ...E.customVenues.map((v) => [v.id, v])]; let n = 0;
const dated = /\d{1,2}\s+(Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)\b/;
for (const [id, v] of all) { const h = v.openingHours || v.hours; if (!h) continue; n++; const known = Object.keys(parseDated(h)).length; for (const p of h.replace(/\([^)]*\)/g, '').split(';')) if (dated.test(p) && !Object.keys(parseDated(p)).length) { bad++; console.log('NOT UNDERSTOOD', id, '|', p.trim()); } if (process.env.SHOW && known) console.log(id.padEnd(26), ['12-26', '12-28', '12-31', '01-01', '01-04'].map((md, i) => md + ' 2pm: ' + status(h, [6, 1, 4, 5, 1][i], 14, md).text).join(' | ')); }
// dates come unpadded from the street, and every day of the year has to work
if (status(H, 5, 14, '1-1').text !== 'Open from 1pm' || status(H, 1, 17, '1-4').text !== 'Closed, opens Thursday at noon') { bad++; console.log('WRONG for unpadded dates'); }
for (let i = 0; i < 366; i++) { const d = new Date(Date.UTC(2028, 0, 1 + i)); for (const [, v] of all) for (const hr of [1, 14]) status(v.openingHours || v.hours, d.getUTCDay(), hr, `${d.getUTCMonth() + 1}-${d.getUTCDate()}`); }
console.log(bad ? bad + ' wrong' : `ALL CLEAR, ${cases.length} examples and ${n} venues`); process.exit(bad ? 1 : 0);
