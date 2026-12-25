// What differs from one 3D village to the next. Everything else in this folder is shared.
// dir: where its model lives · name: used in headings · title: the page heading · lat, lon: for the sun and the weather
// start: where you begin · x: how far the model runs along the street · pub: whose hours light the pub lamps
// square, spots: where acts stand when it is not simply outside the door · mine: which events belong to it · top: how high a name sign floats
const UPPERMILL = {
  id: 'uppermill', around: true, cut: [{ of: ['flag', 'kerb', 'yellow'], at: (x, z, out, edge, up) => x > -122.5 && (out > edge + .1 || (out > edge - 1.45 && up > .135)) && z < 43 && x < -114.0 + (z - 32.7) * .47 },
    { of: ['flag', 'kerb'], at: (x, z) => x > 98.3 && x < 103.2 && z < 67 && z > 65.2 - .276 * (x - 96.6) }, { of: ['yellow'], at: (x, z) => x > 101.8 && x < 103.6 && z > 62.8 && z < 67 }, { of: ['yellow'], at: (x, z) => x > 98.3 && x < 103.6 && z < 67 && z > 65.62 - .276 * (x - 96.6) }], dir: 'data/', name: 'Uppermill', title: 'Uppermill High Street', lat: 53.548, lon: -2.006, wx: [53.55, -2.005], x: [-330, 250],
  start: { x: 25, z: 9.3, yaw: 1.02, pitch: .06 }, side: (x, o) => x > 18.6 && x < 26.8 && o < 4.7, pub: 'hare-and-hounds',
  // side roads that run into the High Street, measured from the map and the ground plan (see mouths.js)
  mouths: [[0, 42.5, .51, -.86, -.9, 2.35, 1, null, {r: [.6, 2.4], k: [0, [1, -.06]]}], [1, -115.1, -.52, -.85, -2, 2.35, 1, [16, 26], {k: [0, [0.6, 0.01]]}], [1, -153, .54, .84, -2.25, 2.35, 1, [16, 28], {k: [[1, 0], [1, -0.01]], y: [0, [1, 0.14, 0.37]]}], [1, 115, .05, 1, -2.75, 2.75, 1, null, {k: [[1, 0.06], [1.4, -0.03]], y: [0, [1.8, 0.15, 0.42]]}], [0, 198.3, .01, 1, -2.75, 1.95, 1, null, {r: [2.4, .4], k: [[.6, .04], 0]}], [0, 24.4, .02, -1, -4.25, .85, 1, null, {k: [[0.6, 0.04], [0.6, -0.11]], y: [[0.6, 0.26, 0.53], [0.6, 0.33, 0.6]]}], [1, 132.2, .1, .99, -.6, 1.2, 0, null, {r: [.5, .5]}], [0, 115.1, .05, -1, -1.5, 2.75, 1], [0, -104.4, -.51, -.86, -2.5, 2.4, 1, null, {k: [0, [1.4, 0.01]]}], [1, -277.2, -.34, -.94, -2.75, 2.75, 0], [0, -130.7, .59, .81, -2.2, 2.35, 1, null, {k: [[0.6, -0.02], [0.6, 0.02]], y: [0, [0.6, 0.1, 0.33]]}], [0, -301.2, .65, .76, -2.5, 2, 0], [0, -78.6, -.55, -.84, -2.65, 2.8, 1, null, {k: [0, [0.6, 0.02]]}], [1, -47.2, -.23, -.97, -1.6, 1.6, 0], [0, -171.7, .6, .8, -2.05, 2.3, 1, null, {k: [[0.6, -0.02], [0.6, -0.01]], y: [0, [0.6, 0.13, 0.35]]}], [0, -21.2, -.57, -.82, -3.25, 3.25, 1, null, {k: [0, [2.2, 0.03]]}], [1, -75.1, .13, .99, -1.45, 2.5, 0, null, {r: [1.1, 1.1], k: [0, [2.2, .21]]}]],
  // the cobbles past Dinnerstone: a road, so they lie a kerb below the pavements on both sides
  squares: [{ x0: -150.5, x1: -114.5, front: (x) => 43.5 + .66 * (-118 - x), from: 2, to: 1, wide: 3.9, shops: [-147, -113.4], clip: (z) => -149.8 + .643 * (z - 52.4), deep: 2.6 }], dash: -8,
  tippler: { x: 28.5, z: 42.5, yaw: .6 }, square: { x: -127, z: 44, yaw: Math.atan2(5, -14) }, top: { commie: 5.1, 'waggon-inn': 5.3, tyromancer: 4.9 },
  spots: (o, yc) => (o.p.id === 'caffe-grande-abaco' ? { x: -57, z: yc(-57) + 12.9, yaw: o.p.yaw } : o.act === 'market' && o.p.id === 'saddleworth-museum' ? { x: 203, z: 25, yaw: Math.PI } : null),
  mine: (ev, venues) => (ev.business ? (venues.get(ev.business) || {}).village === 'Uppermill' : /uppermill/i.test((ev.venue || {}).village + (ev.venue || {}).name)),
};
const LEES = {
  id: 'lees', openings: true, moves: [{ from: 41.3, to: 48.7, by: -4.5, of: ['black', 'blackp', 'white', 'green', 'goldp', 'postred', 'line'], posts: [43, 47] }], /* the crossing by Thomas Street, to where the map has it: it stood in the side road */ dir: 'data/lees/', name: 'Lees', title: 'Lees High Street', signals: true, lat: 53.5386, lon: -2.0722, wx: [53.54, -2.07], x: [-300, 300],
  start: { x: -8, z: 8, yaw: -1.78, pitch: .08 }, side: () => false, pub: 'red-lion', dash: null, square: null, top: { 'bozo-yard': 3.1, 'alora-coffee': 3.1, 'village-pantry': 3.1, 'milan-bar': 3.7, 'red-lion': 3.9 }, spots: () => null,
  // the listings file most of these places under Springhead, so go by the places in the model
  mine: (ev, venues, places) => (ev.business ? ev.business in places : (ev.venue || {}).village === 'Lees'),
  about: 'A 3D model, not a photograph. You can walk High Street from Apollo\'s to the Red Lion, Thomas Street past Greene Parade, and the side streets. Buildings, roads and lamps stand in their true places. The shop and pub fronts are drawn by hand from street photographs, most of them taken in 2026, so a sign or a colour may be out of date. Where Greene Parade stands is our best reading of the photographs, because it is too new for the map. Rooms behind the windows, the Christmas lights and the plain houses are our own guesses.',
};
const DELPH = {
  id: 'delph', openings: true, dir: 'data/delph/', name: 'Delph', title: 'Delph village', lat: 53.5679, lon: -2.0237, wx: [53.57, -2.02], x: [-200, 230],
  start: { x: -12, z: 9.6, yaw: -1.95, pitch: .06 }, side: () => false, pub: 'swan-inn', dash: null, square: null, top: { 'millgate-arts-centre': 5.6, 'bay-leaf': 5.95, 'bulls-head': 6.8, crumbles: 4.8 }, spots: () => null, tight: true, low: { 'millgate-arts-centre': [6, 1.6], 'bulls-head': [5.7, 1.9], 'white-lion': [-2.3, 2.5], 'swan-inn': [3.2, 1.1], crumbles: [1.9, 1], 'delph-fish-and-chip-shop': [2.3, 1.1] },
  mine: (ev, venues, places) => (ev.business ? ev.business in places : (ev.venue || {}).village === 'Delph'),
  about: 'A 3D model, not a photograph. You can walk Millgate, King Street, Delph Bridge and High Street as far as the White Lion, and the side streets off them. Buildings, roads, river and lamps stand in their true places. The shop and pub fronts are drawn by hand from street photographs taken in 2026, so a sign or a colour may be out of date. The arch under the bridge, rooms behind the windows, the Christmas lights and the plain houses are our own guesses.',
};
const ALL = { uppermill: UPPERMILL, lees: LEES, delph: DELPH };
export const village = (id) => (Object.hasOwn(ALL, id || '') ? ALL[id] : UPPERMILL);
