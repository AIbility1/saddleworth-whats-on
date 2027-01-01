// Getting tired, for the races you pedal and run (race.js). Flat out is quicker and uses up your breath; easing off gives it back. Use it all and you are slow until some has come back,
// so flat out all the way is never the best way. A hill slows everybody. Nothing here knows about the screen, so check/foot.mjs can run it too.
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
// top: flat out on the level, metres a second · easy: how much of that while your breath comes back · spent: how much with none left · hill: what a climb costs
export const LEGS = { bike: { top: 12.6, easy: .83, spent: .6, hill: 5.2 }, walk: { top: 6.9, easy: .8, spent: .56, hill: 1.9 } };
const LAST = 21, BACK = 26, AGAIN = .35; // seconds of going flat out on the level, seconds to get it all back, and how much there has to be before you can go flat out again

// how a slope changes your speed: rise over run, up or down
export const slope = (ride, g) => { const L = LEGS[ride]; if (!L) return 1; return g > 0 ? 1 / (1 + L.hill * g) : ride === 'bike' ? Math.min(1.3, 1 - 2.4 * g) : g > -.12 ? 1 - .6 * g : Math.max(.8, 1.07 + .5 * (g + .12)); };

export function makePuff(ride) { const L = LEGS[ride]; let left = 1, spent = false, hard = false;
  // a moment of it. all: going flat out · moving: 0 to 1 · g: the slope. Gives the share of `top` that can be done now
  return { top: L.top, step(dt, all, moving, g) { hard = all && moving > .5 && !spent; left = clamp(left + (hard ? -dt / LAST * (1 + 2 * clamp(g, 0, .3)) : dt / BACK * (moving > .1 ? 1 : 1.8)), 0, 1); if (left <= 0) spent = true; else if (left >= AGAIN) spent = false; return (spent ? L.spent : hard ? 1 : L.easy) * slope(ride, g); },
    get left() { return left; }, get spent() { return spent; }, get hard() { return hard; } }; }
