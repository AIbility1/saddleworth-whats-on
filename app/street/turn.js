// One thing at a time. A race, a round of a challenge, a game, the challenge with a ball and the dinghy each say here how they are stopped, and say when they begin: beginning one stops the others.
//   turn.add(id, stop, foot)   stop() must do no harm when nothing is going on. foot: 1 for what cannot go on from the seat of a car or a bicycle
//   turn.take(id)              this one is beginning: stop all the others
//   turn.wheels()              you have got on, or into, something: stop what is played on foot
const all = new Map(), halt = (k, [f]) => { try { f(); } catch (e) { console.error('stopping ' + k, e); } };
export const turn = { add(id, stop, foot = 0) { all.set(id, [stop, foot]); }, take(id) { for (const [k, v] of all) if (k !== id) halt(k, v); }, wheels() { for (const [k, v] of all) if (v[1]) halt(k, v); } };
