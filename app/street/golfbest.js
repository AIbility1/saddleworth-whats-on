// What is kept of golf: the best round on each course and the best at each hole, and the words the page has for them. No drawing and no page: golf.js adds to it, sports.js tells it, and the check reads it alone.
// rounds[course] = { s: shots, ground: firm, fair or wet, card: the shots hole by hole }, so that a round can be told, and one day sent to a mate. holes[course][hole's number] = shots.
// best is from before the ground had to be read (1 January 2027), when the bar showed the answer: '<course>' a round, '<course> <hole>' a hole. Those stay in the save as they are: told until there is a new round on that course, never written to, and never set against a new one. Only the driving range still keeps its longest there.
import { plain } from './bowlswins.js';
// the save, whatever state it is in, with the two lists golf.js writes to itself: best, for the range, and on, the cards half filled in
export const tidy = (saved) => { const d = plain(saved); return { ...d, best: { ...plain(d.best) }, on: { ...plain(d.on) } }; };
const shots = (v) => Number.isFinite(v) && v > 0;
// the best round there is on a course, or null
export const bestRound = (saved, course) => { const r = plain(plain(plain(saved).rounds)[course]); return shots(r.s) ? r : null; };
// the save with this hole, or this round, in it, if it is the fewest yet: the first of two alike stays
export const withHole = (saved, course, n, s) => { const d = plain(saved), holes = plain(d.holes), here = plain(holes[course]); return shots(here[n]) && here[n] <= s ? d : { ...d, holes: { ...holes, [course]: { ...here, [n]: s } } }; };
export const withRound = (saved, course, round) => { const d = plain(saved), was = bestRound(d, course); return was && was.s <= round.s ? d : { ...d, rounds: { ...plain(d.rounds), [course]: round } }; };
// whether a hole has been finished on this phone yet, in the game as it is now
export const begun = (saved) => Object.values(plain(plain(saved).holes)).some((c) => Object.values(plain(c)).some(shots));
// a best, and the ground it was made on
const withGround = (r) => `${r.s}${typeof r.ground === 'string' ? `, ${r.ground}` : ''}`;
// what is said of a course, or nothing
export const told = (saved, course) => { const r = bestRound(saved, course), old = plain(plain(saved).best)[course]; return r ? `best ${withGround(r)}` : shots(old) ? `old game: best ${old}` : ''; };
// so many shots against par
export const over = (n) => (n === 0 ? 'level par' : n > 0 ? `${n} over` : `${-n} under`);
// what the card at the end of a round says over its table, in two lines short enough for a phone: the round against par; the ground, and the round against the best there was before it (bestRound, or null)
export const ended = (was, { s, ground }, par) => [`${s} shots, ${over(s - par)}${s === par ? '' : ' par'}`, `${ground[0].toUpperCase()}${ground.slice(1)} ground · ${!was ? 'your best, the one to beat' : s < was.s ? `your best yet (was ${withGround(was)})` : s === was.s ? `equals your best (${withGround(was)})` : `your best is ${withGround(was)}`}`];
