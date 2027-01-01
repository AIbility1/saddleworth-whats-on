// Fishing: what lives in each water, when, how big, and how a bite and a fight go. Nothing here knows of the page or the map, so the game (fishing.js), the page of catches (sports.js) and check/fishing.mjs all use it.
// Which fish: the canal's are those given for Saddleworth Angling Society's stretch and, at the south end, old match reports from Mossley; Tanners Dam's are Diggle Angling Club's own list and its match reports. No trout anywhere:
// they are river fish here, and closed from October to mid March. Canals and lakes may be fished all year, so nothing else is out of season by law; carp and tench lie up in the cold and are left out of the winter.
const WARM = [4, 5, 6, 7, 8, 9, 10];
// name, ounces from and to, months (all year unless said), how long a fish of that weight is (a bigger number is a stouter fish)
export const FISH = { roach: { n: 'Roach', oz: [2, 22], k: 1.35 }, perch: { n: 'Perch', oz: [2, 30], k: 1.4 }, bream: { n: 'Bream', oz: [8, 72], k: 1.25 }, skimmer: { n: 'Skimmer', oz: [3, 15], k: 1.15, say: 'a small bream' }, tench: { n: 'Tench', oz: [14, 84], k: 1.6, m: WARM }, chub: { n: 'Chub', oz: [8, 64], k: 1.2 }, ide: { n: 'Ide', oz: [6, 48], k: 1.25 }, carp: { n: 'Carp', oz: [40, 256], k: 1.8, m: WARM }, pike: { n: 'Pike', oz: [32, 224], k: .72 } };
// how often each comes, by water
export const WATERS = { diggle: { roach: 40, perch: 32, bream: 12, carp: 9, pike: 7 }, canal: { roach: 42, perch: 34, bream: 14, carp: 10 }, friezland: { roach: 48, perch: 38, bream: 14 }, mossley: { roach: 48, perch: 38, bream: 8, tench: 6 }, tanners: { roach: 22, skimmer: 22, ide: 15, chub: 13, tench: 14, carp: 14 } };
export const open = (kind, month) => !FISH[kind].m || FISH[kind].m.includes(month), here = (water, month) => Object.entries(WATERS[water]).filter(([k]) => open(k, month));
export const weight = (oz) => { const o = Math.max(1, Math.round(oz)), lb = o >> 4; return [lb ? `${lb} lb` : '', o & 15 ? `${o & 15} oz` : ''].filter(Boolean).join(' '); };
export const long = (kind, oz) => Math.cbrt(oz * 28.35 * 100 / FISH[kind].k) / 100; // metres, nose to tail
// who has taken the bait. early: nothing landed yet on this visit, so something small
export function bite(water, month, rnd, early) { if (!early && rnd() < .05) return { kind: 'boot', oz: 24 }; const L = here(water, month).filter(([k]) => !early || FISH[k].oz[0] < 8); let r = rnd() * L.reduce((s, [, w]) => s + w, 0), kind = L[0][0]; for (const [k, w] of L) if ((r -= w) < 0) { kind = k; break; } const [a, b] = FISH[kind].oz; return { kind, oz: Math.round(a * (Math.min(b, early ? 9 : 1e9) / a) ** (rnd() ** 1.6)) }; }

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
