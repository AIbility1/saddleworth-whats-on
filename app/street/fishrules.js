// Fishing: what lives in each water, when, how big, and how a bite and a fight go. Nothing here knows of the page or the map, so the game (fishing.js), the page of catches (sports.js) and check/fishing.mjs all use it.
// The one table of fish. Every row says where it comes from:
//   sourced  club news, a guide of 2026 or the Environment Agency's surveys of the river    old  match reports of about 2008 to 2014    local  known by somebody who lives here, in no survey    guess  ours
// Sources give kinds and some sizes and never how often, so every number out of 100 is a guess.
// Sizes are [smallest, small ends, usual ends, good ends, biggest], in ounces, or for trout in centimetres from nose to tail, as the surveys and anglers measure them. sure: where they come from, one word for all five or a word for each
export const TIERS = [50, 40, 9, 1]; // out of 100: small, usual, good, a specimen
export const FISH = {
  trout: { n: 'Brown trout', k: .95, cm: [14, 18, 25, 33, 36], sure: 'sourced', say: 'Wild, with red and black spots.' }, // the surveys' own, its biggest between 34 cm on this water and 37 in Chew Brook
  rainbow: { n: 'Rainbow trout', k: .95, cm: [26, 31, 36, 41, 49], sure: 'guess', say: 'A pink stripe and small dark spots.' },
  roach: { n: 'Roach', k: 1.35, oz: [2, 4, 9, 15, 24], sure: 'guess', say: 'Silver sides and a red eye.' },
  perch: { n: 'Perch', k: 1.4, oz: [2, 4, 10, 18, 32], sure: 'guess', say: 'Mind that spiky fin.' },
  carp: { n: 'Carp', k: 1.8, oz: [16, 48, 80, 128, 160], sure: ['guess', 'guess', 'guess', 'guess', 'old'], slow: 1, say: 'Four whiskers, and it pulls like a train.' }, // the canal's: 10 lb in a report of 2008
  bream: { n: 'Bream', k: 1.25, oz: [8, 16, 36, 56, 74], sure: 'guess', say: 'Bronze, and as deep as a plate.' },
  skimmer: { n: 'Skimmer', k: 1.15, oz: [3, 5, 9, 13, 16], sure: 'guess', say: 'A young bream, still silver.' },
  tench: { n: 'Tench', k: 1.6, oz: [14, 28, 48, 68, 86], sure: 'guess', slow: 1, say: 'Olive green, with a tiny red eye.' },
  chub: { n: 'Chub', k: 1.2, oz: [4, 12, 32, 48, 66], sure: ['guess', 'guess', 'guess', 'old', 'guess'], say: 'All mouth and shoulders.' }, // one of 3 lb from the canal at Diggle
  ide: { n: 'Ide', k: 1.25, oz: [6, 12, 24, 36, 50], sure: 'guess', say: 'Like a chub, but slimmer.' },
  pike: { n: 'Pike', k: .72, oz: [32, 64, 128, 256, 432], sure: ['guess', 'guess', 'guess', 'guess', 'sourced'], say: 'All teeth. Mind your fingers.' }, // 27 lb at Diggle
};
// Carp and tench (slow) feed less in the cold. How much less is the builder's own view, in no source, and waits for a local's word: until then half as often, and never not at all
export const WINTER = { months: [11, 12, 1, 2, 3], part: .5, sure: 'guess' };
// Each water: what it is, whose, when it is shut in life, and its fish as [how often, out of 100, where that comes from, its own sizes if they are not those above, and where those come from]
export const WATERS = {
  diggle: { on: 'canal', fish: { roach: [34, 'sourced'], perch: [20, 'sourced'], carp: [14, 'sourced'], bream: [11, 'sourced'], tench: [10, 'old'], pike: [6, 'sourced'], chub: [5, 'old'] } },
  canal: { on: 'canal', fish: { roach: [38, 'sourced'], perch: [22, 'sourced'], carp: [16, 'sourced'], bream: [12, 'sourced'], tench: [7, 'old'], chub: [5, 'old'] } },
  tanners: { on: 'lake', club: 'Diggle Angling Club, members only', fish: { carp: [30, 'sourced', [32, 64, 128, 192, 272], ['guess', 'old', 'old', 'guess', 'old']], roach: [26, 'local'], skimmer: [18, 'old'], tench: [10, 'sourced'], chub: [8, 'sourced'], ide: [8, 'sourced'] } }, // match reports: carp mostly of 3 to 10 lb, worked out from the weight of whole catches, and one of 17 lb in about 2013
  river: { on: 'river', club: 'Saddleworth Angling Society', season: [315, 930], fish: { trout: [93, 'sourced'], rainbow: [7, 'local'] } }, // Delph to Uppermill. The surveys find nothing else there that would take a hook; rainbows are in the river but rare, by local word. Seven in 100 is ours: about one to every 13 browns, so whoever lands ten fish is as likely as not to have had one. Trout are shut on rivers from 1 October to 14 March; here they all go back, so it may be fished all year and the card gives the real season
};
// the day, from the page's own clock: [month, month and day as one number]
export const today = (info) => { const d = new Date((info && info.ms) || Date.now()); return [d.getMonth() + 1, (d.getMonth() + 1) * 100 + d.getDate()]; };
const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'], day = (md) => `${md % 100} ${MONTHS[Math.floor(md / 100) - 1]}`;
export const season = (water) => (WATERS[water].season || []).map(day).join(' to '); // in words, or nothing
export const shut = (water, md) => { const s = WATERS[water].season; return !!s && (md < s[0] || md > s[1]); };
export const slow = (kind, month) => !!FISH[kind].slow && WINTER.months.includes(month); // the page of catches says so too
const often = (kind, w, month) => (slow(kind, month) ? w * WINTER.part : w);
const ounces = (kind, cm) => FISH[kind].k * cm ** 3 / 100 / 28.35; // weight from length, by how stout the kind is (k)
export const long = (kind, oz) => Math.cbrt(oz * 28.35 * 100 / FISH[kind].k) / 100; // metres, nose to tail
export const sizes = (water, kind) => { const f = FISH[kind], own = WATERS[water].fish[kind][2]; return own || f.oz || f.cm.map((c) => ounces(kind, c)); }; // in ounces
export const basis = (water, kind) => { const own = WATERS[water].fish[kind], s = own[2] ? own[3] : FISH[kind].sure; return Array.isArray(s) ? s : Array(5).fill(s); }; // where each of the five comes from
export const tier = (water, kind, oz) => { const s = sizes(water, kind); return s[3] <= oz ? 3 : s[2] <= oz ? 2 : s[1] <= oz ? 1 : 0; };
export const weight = (oz) => { const o = Math.max(1, Math.round(oz)), lb = o >> 4; return [lb ? `${lb} lb` : '', o & 15 ? `${o & 15} oz` : ''].filter(Boolean).join(' '); };
const inches = (kind, oz) => { const h = Math.round(long(kind, oz) * 100 / 2.54 * 2); return `${h >> 1}${h & 1 ? '½' : ''} inches`; };
export const size = (kind, oz) => (FISH[kind].cm ? inches(kind, oz) : weight(oz)); // as its anglers say it
export const about = (kind, oz) => (FISH[kind].cm ? `About ${weight(oz)}. ` : '');
// who has taken the bait: the boot, the kind, how big a one and its size, each from one throw. early: nothing landed yet on this visit, so something small
export function bite(water, month, rnd, early) { if (!early && rnd() < .05) return { kind: 'boot', oz: 24 };
  const L = Object.entries(WATERS[water].fish).map(([k, [w]]) => [k, often(k, w, month)]).filter(([k]) => !early || sizes(water, k)[0] < 8); let r = rnd() * L.reduce((s, [, w]) => s + w, 0), kind = L[0][0]; for (const [k, w] of L) if ((r -= w) < 0) { kind = k; break; }
  const S = sizes(water, kind); let t = 0, q = rnd() * 100; while (t < 3 && (q -= TIERS[t]) >= 0) t++; const u = rnd(), from = (a, b) => a * (b / a) ** u; let oz = from(S[t], S[t + 1]); if (early && oz > 9) oz = from(S[0], 9); return { kind, oz: FISH[kind].cm ? Math.round(oz * 10) / 10 : Math.round(oz) }; }

const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
// one visit to a peg. s: 'ready' (to cast), 'cast', 'wait', 'dip' (strike now), 'fight', 'up' (a catch in the air), 'lost'. step(dt, held) moves it on, tap() is the thumb coming down
export function makeVisit({ water, month, rnd = Math.random }) {
  const V = { s: 'ready', t: 0, tries: 0, landed: 0, hook: null, pull: 0, far: 1, run: 0, why: '', soon: 0, nib: 0 }; let due = 0, tease = 0, turn = 0, strong = 0, slack = 0, fright = 0;
  const to = (s) => { V.s = s; V.t = 0; }, wait = (a, b) => { due = V.t + a + rnd() * b; tease = rnd() < .6 ? due - 1.3 - rnd() : -1; };
  V.cast = () => { if (!['ready', 'up', 'lost'].includes(V.s)) return false; V.tries++; V.hook = null; V.why = ''; V.soon = V.nib = 0; fright = 3; to('cast'); return true; };
  V.tap = () => { if (V.s === 'dip') { V.hook = bite(water, month, rnd, !V.landed); strong = V.hook.kind === 'boot' ? .3 : clamp(.15 + .135 * Math.log2(V.hook.oz / 4), .1, .95); V.pull = .35; V.far = 1; V.run = slack = 0; turn = .8 + rnd(); to('fight'); } else if (V.s === 'wait' && V.t > .3 && fright > 0 && !V.soon) { fright--; V.soon = 1.8; wait(2.5, 3.5); } else return false; return true; }; // a tap too soon only frightens it off for a few seconds: nothing has to be cast again, and after three times it takes no notice, so a small child who taps all the time has a bite too
  V.step = (dt, held) => { V.t += dt; V.soon = Math.max(0, V.soon - dt); const first = !V.landed;
    if (V.s === 'cast') { if (V.t > .95) { to('wait'); wait(first ? 3.5 : 4.5, first ? 3.5 : 7); } }
    else if (V.s === 'wait') { V.nib = tease > 0 && V.t > tease && V.t < tease + .5 ? 1 : 0; if (V.t > due) { V.nib = 0; to('dip'); } }
    else if (V.s === 'dip') { if (V.t > (first ? 2 : 1.3)) { to('wait'); V.why = 'missed'; wait(3, 4); } }
    else if (V.s === 'fight') { if ((turn -= dt) < 0) { V.run = V.run || V.hook.kind === 'boot' ? 0 : 1; turn = V.run ? .7 + rnd() * .9 : 1.1 + rnd() * 1.6; }
      /* while it is quiet no fish can break the line; when it runs there is about a second to let go, and only a big one breaks it if nobody does */ const want = held ? .46 + .05 * strong + V.run * (.39 + .24 * strong) : .05 + V.run * .4 * strong; V.pull += (want - V.pull) * Math.min(1, dt * (held ? 1.6 : 2.4)); V.far = clamp(V.far + dt * (held ? -(.27 - .11 * strong) * (V.run ? .4 : 1) : V.run ? .12 * strong : .015), 0, 1.15);
      slack = V.pull < .14 ? slack + dt : 0; if (V.pull >= 1) { V.why = 'broke'; to('lost'); } else if (slack > 3.5) { V.why = 'off'; to('lost'); } else if (V.far <= 0) { V.landed++; to('up'); } }
    else if (V.s === 'up') { if (V.t > 5.5) to('ready'); } else if (V.s === 'lost') { if (V.t > 2.6) to('ready'); } };
  return V; }

// what is kept on the device: how many, and the best of each kind in ounces. Says whether this one is a best
export const kept = (d) => ({ n: 0, boots: 0, best: {}, ...(d && typeof d === 'object' ? d : {}) });
export function keep(play, h) { const d = kept(play.get('fish', null)); d.best = { ...d.best }; if (h.kind === 'boot') d.boots++; else { d.n++; } const was = d.best[h.kind] || 0, best = h.kind !== 'boot' && h.oz > was; if (best) d.best[h.kind] = h.oz; play.set('fish', d); return { best, first: !was }; }
