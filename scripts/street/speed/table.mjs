// The readings as tables that can be pasted into README.md.
import { ROWS, SLOW } from './conditions.mjs';
const line = (L) => `| ${L.join(' | ')} |`, grid = (head, rows) => [line(head), line(head.map(() => '---')), ...rows.map(line)].join('\n'), two = (a, b) => `${a ?? '-'} / ${b ?? '-'}`, sec = (ms) => (ms / 1000).toFixed(2);

export function table(rows, about) {
  const busy = about.quiet ? '' : ' (busy computer)', L = [];
  const add = (name, f) => L.push([name, ...rows.map((r) => { try { const v = f(r); return v === undefined || v === null || Number.isNaN(v) ? '-' : String(v); } catch { return '-'; } })]);
  add('Weather as the page shows it, and the wet on the road', (r) => `${r.sky.label}, ${r.sky.wet}`);
  add(`A fixed sum, ms: full speed / held to 1/${SLOW}, which should be ${SLOW} times as long`, (r) => two(r.yard, r.yardSlow));
  add('First picture, seconds' + busy, (r) => r.first.seconds);
  add('MB before the first picture: as served here / as the live site packs it', (r) => two(r.first.mb, r.first.liveMb) + ` in ${r.first.files} files`);
  add('MB once the downloads stop, before moving', (r) => two(r.all.mb, r.all.liveMb) + ` in ${r.all.files} files`);
  add('MB after the walk and the ride', (r) => two(r.end.mb, r.end.liveMb));
  add('Draws a picture, walking: usual / most', (r) => two(r.walk.full.draws, r.walk.full.mostDraws));
  add('Draws a picture, by car: usual / most', (r) => two(r.car.full.draws, r.car.full.mostDraws));
  add(`Pictures a second walking: full speed / held to 1/${SLOW}` + busy, (r) => two(r.walk.full.perSecond, r.walk.slow.perSecond));
  add(`Pictures a second by car: full speed / held to 1/${SLOW}` + busy, (r) => two(r.car.full.perSecond, r.car.slow.perSecond));
  add(`Work in each picture walking, ms: full speed / held to 1/${SLOW}` + busy, (r) => two(r.walk.full.work, r.walk.slow.work));
  add('Longest freeze, seconds: as the rest arrives / walking / first car ride' + busy, (r) => [r.arriving.freeze, r.walk.full.freeze, r.car.freeze].map(sec).join(' / '));
  add('Metres driven at full speed, and times set down past a hold-up', (r) => `${r.car.full.metres}, ${r.car.full.setDown}`);
  add('The car asked for until it is seen, seconds' + busy, (r) => sec(r.car.seen));
  add('Memory, MB, after a clean-up: all arrived / walked / driven', (r) => [r.memory.arrived, r.memory.walked, r.memory.driven].map((m) => m.mb).join(' / '));
  add('One step of walking, ms, at full speed' + busy, (r) => r.step.walk.full.ms); // the browser holds a page back in turns longer than a step, so a step held to a quarter cannot be read from one run
  add('One step of driving, ms, at full speed' + busy, (r) => r.step.car.full.ms);
  add('The small map: the share of the walk it was on the screen, and ms each time it is drawn' + busy, (r) => r.walk.full.mapUp === undefined ? null : `${Math.round(r.walk.full.mapUp * 100)}%${r.small.ms ? ', ' + r.small.ms : ''}`);
  const name = rows.map((r) => ROWS[r.row].name + (r.whole ? '' : ' (DID NOT FINISH)'));
  return [`Version ${about.version}${about.changed ? ' with changes of its own in app/' : ''}, ${about.when}, ${about.machine}; graphics: ${rows[0]?.card}.`, '', grid(['', ...name], L), '',
    'Reading a map file, held to 1/' + SLOW + busy + ': ' + rows.flatMap((r) => (r.reading || []).map((q) => `${q.url.replace('data/', '')} ${q.mb} MB ${q.ms} ms`)).slice(0, 2).join('; '), 'Still missing after the longest wait: ' + (rows.map((r) => (r.wait?.missing || ['did not get so far']).join(', ')).filter(Boolean).join(' / ') || 'nothing'), 'Faults in the page: ' + (rows.flatMap((r) => r.faults || []).join(' / ') || 'none')].join('\n');
}

// what each part of the drawing costs: the page's work in one picture with it left out, from one stand on the High Street
export function parts(list, about) {
  const P = (d, speed, k) => { const q = d.parts?.[speed]?.[k]; return q ? `${q.work} ms, ${q.draws} draws` : '-'; };
  return [`Work in one picture, standing on the High Street${about.quiet ? '' : ' (busy computer)'}: the quietest of four turns`, '', grid(['', ...list.flatMap((d) => [`${ROWS[d.row].name}, full speed`, `held to 1/${SLOW}`])], [['all', 'As it is'], ['small', 'The same draws on a sixteenth of the dots'], ['half', 'Every other thing left out'], ['none', 'Everything got ready, nothing drawn'], ['off', 'The drawing not begun']].map(([k, n]) => [n, ...list.flatMap((d) => [P(d, 'full', k), P(d, 'slow', k)])]))].join('\n');
}

// the draws by the file that put the thing there, over all the stands; the shadows are drawn once in the pictures looked at, so they are shown for that one
export function groups(d) {
  const G = new Map(), n = d.views.length, kinds = ['picture', 'mirror', 'shadow']; for (const v of d.views) for (const g of v.groups) { const e = G.get(g.who) || G.set(g.who, { picture: 0, mirror: 0, shadow: 0, things: 0, looks: 0, triangles: 0, parts: {} }).get(g.who); e[g.pass] += g.draws / n * (g.pass === 'shadow' ? v.pictures : 1); if (g.pass === 'picture') { e.things += g.things / n; e.looks += g.looks / n; e.triangles += g.triangles / n; for (const k in g.parts) e.parts[k] = (e.parts[k] || 0) + g.parts[k] / n; } }
  const all = [...G].map(([who, e]) => ({ who, ...e })).sort((a, b) => b.picture + b.mirror - a.picture - a.mirror), sum = (k) => Math.round(all.reduce((t, e) => t + e[k], 0)), R = Math.round;
  return [`Who the draws belong to, ${ROWS[d.row].name.toLowerCase()}, the mean of ${n} views on the High Street (marks: ${d.marked}${d.whole ? '' : ', DID NOT FINISH'})`, '', grid(['Put there by', 'Draws in the picture', 'in the mirrors', 'in the one picture that renews the shadows', 'Separate things', 'Different materials', 'Triangles'], [...all.slice(0, 14).map((e) => [e.who, ...kinds.map((k) => R(e[k] * 10) / 10), R(e.things), R(e.looks), R(e.triangles)]), ['All', ...kinds.map(sum), sum('things'), sum('looks'), sum('triangles')]]), '', 'The modelled street, by its own parts: ' + Object.entries(G.get('the modelled street')?.parts || {}).sort((a, b) => b[1] - a[1]).slice(0, 16).map(([k, v]) => `${k} ${v.toFixed(0)}`).join(', ')].join('\n');
}
