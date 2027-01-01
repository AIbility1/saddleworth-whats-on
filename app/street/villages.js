// What differs from one 3D village to the next. Everything else in this folder is shared.
// dir: where its model lives · name: used in headings · title: the page heading · lat, lon: for the sun and the weather
// start: where you begin · x: how far the model runs along the street · pub: whose hours light the pub lamps
// square, spots: where acts stand when it is not simply outside the door · mine: which events belong to it · top: how high a name sign floats
const UPPERMILL = {
  id: 'uppermill', around: true, cut: [{ of: ['dark'], at: (x, z) => x > 116 && x < 131 && z > 74 && z < 98 && Math.abs(Math.abs((x - 121.2) * .9637 - (z - 76.5) * .2669) - 3.38) < .22 }, /* the walls of the Moorgate Street bridge, built again with an arch for the canal (canal.js, vault) */ { of: ['flag', 'kerb', 'yellow'], at: (x, z, out, edge, up) => x > -122.5 && (out > edge + .1 || (out > edge - 1.45 && up > .135)) && z < 43 && x < -114.0 + (z - 32.7) * .47 },
    { of: ['flag', 'kerb'], at: (x, z) => x > 98.3 && x < 103.2 && z < 67 && z > 65.2 - .276 * (x - 96.6) }, { of: ['yellow'], at: (x, z) => x > 101.8 && x < 103.6 && z > 62.8 && z < 67 }, { of: ['yellow'], at: (x, z) => x > 98.3 && x < 103.6 && z < 67 && z > 65.62 - .276 * (x - 96.6) },
    { of: ['flag', 'kerb'], at: (x, z, out) => x > 252 && out > -1 && out < 4.8 }, { of: ['yellow'], at: (x, z, out) => x > 252.3 && out > 0 && out < 6 }], dir: 'data/', name: 'Uppermill', title: 'Uppermill High Street', lat: 53.548, lon: -2.006, wx: [53.55, -2.005], x: [-330, 250],
  start: { x: 25, z: 9.3, yaw: 1.02, pitch: .06 }, side: (x, o) => x > 18.6 && x < 26.8 && o < 4.7, pub: 'hare-and-hounds',
  // side roads that run into the High Street, measured from the map and the ground plan (see mouths.js)
  mouths: [[0, 43.4, .1, -.995, -1.7, 2.05, 1, null, {r: [1.6, 2.4], k: [0, [1, -.07]]}], [1, -115.1, -.52, -.85, -2, 2.35, 1, [16, 26], {k: [0, [0.6, 0.01]]}], [1, -153, .54, .84, -2.25, 2.35, 1, [16, 28], {k: [[1, 0], [1, -0.01]], y: [0, [1, 0.14, 0.37]]}], [1, 115, .05, 1, -2.75, 2.75, 1, null, {k: [[1, 0.06], [1.4, -0.03]], y: [0, [1.8, 0.15, 0.42]]}], [0, 198.3, .01, 1, -2.75, 1.95, 1, null, {r: [2.4, .4], k: [[.6, .04], 0]}], [0, 24.4, .02, -1, -3.4, 4.7, 1, null, {k: [[0.6, 0.02], [0.6, 0.02]], y: [[0.6, 0.24, 0.52], [0.6, 0.2, 0.47]]}], [1, 132.2, .1, .99, -.6, 1.2, 0, null, {r: [.5, .5]}], [0, 115.1, .05, -1, -1.5, 2.75, 1], [0, -104.4, -.51, -.86, -2.5, 2.4, 1, null, {k: [0, [1.4, 0.01]], ease: 5}], [1, -277.2, -.34, -.94, -2.75, 2.75, 0], [0, -130.7, .59, .81, -2.2, 2.35, 1, null, {k: [[0.6, -0.02], [0.6, 0.02]], y: [0, [0.6, 0.1, 0.33]]}], [0, -301.2, .65, .76, -2.5, 2, 0], [0, -78.6, -.55, -.84, -2.65, 2.8, 1, null, {k: [0, [0.6, 0.02]]}], [1, -47.2, -.23, -.97, -1.6, 1.6, 0], [0, -171.7, .6, .8, -2.05, 2.3, 1, null, {k: [[0.6, -0.02], [0.6, -0.01]], y: [0, [0.6, 0.13, 0.35]]}], [0, -21.2, -.57, -.82, -3.25, 3.25, 1, null, {k: [0, [2.2, 0.03]]}], [1, -75.1, .13, .99, -1.45, 2.5, 0, null, {r: [1.1, 1.1], k: [0, [2.2, .21]]}]],
  // pavement carried on where the model only painted it, and the corner of Bridge Street with the tarmac across its mouth (see runon.js)
  runs: [
    { p: [95.42,148.86,96.14,150.57,12.35,94.53,149.22,95.24,150.89,12.37,93.65,149.59,94.34,151.2,12.38,92.76,149.95,93.44,151.52,12.4,91.88,150.31,92.54,151.83,12.41,90.99,150.68,91.64,152.15,12.43,90.11,151.04,90.74,152.46,12.44,89.22,151.4,89.84,152.78,12.45,88.34,151.77,88.94,153.09,12.47,87.45,152.13,88.04,153.41,12.48] },
    { p: [-103.08,-29.1,-104.62,-28.08,7.48,-103.62,-29.88,-105.15,-28.84,7.52,-104.17,-30.65,-105.68,-29.59,7.55,-104.71,-31.43,-106.21,-30.35,7.58], yellow: 1 },
    { p: [-119.82,-61.18,-118.56,-62.53,8.34,-120.62,-61.77,-119.44,-63.07,8.38,-121.42,-62.35,-120.32,-63.61,8.39,-122.21,-62.94,-121.2,-64.16,8.41,-123.01,-63.52,-122.08,-64.7,8.43,-123.81,-64.11,-122.96,-65.24,8.44] },
    { p: [-131.11,79.74,-129.62,78.65,1.91,-131.5,79.21,-130.01,78.12,1.94,-131.9,78.67,-130.41,77.58,1.86] },
    { p: [-119.3,105.66,-120.86,106.66,1.12,-119.81,104.91,-121.34,105.94,1.17,-120.32,104.15,-121.83,105.22,1.2] },
    { p: [-49.51,-41.05,-48.11,-42.26,6.13,-50.09,-41.73,-48.69,-42.94,6.09,-50.68,-42.42,-49.28,-43.63,6.01] },
    { p: [70.06,-61.24,71.9,-61.14,0.96,70.07,-62.16,71.77,-62.06,1.02,70.09,-63.07,71.64,-62.99,1.08,70.1,-63.99,71.51,-63.91,1.11] },
    { p: [64.37,-61.57,62.52,-61.67,0.96,64.5,-62.79,63.04,-62.87,1.03,64.62,-64.01,63.55,-64.07,1.09] },
    { p: [113.12,-22.37,111.28,-22.44,-1.62,113.31,-23.31,111.49,-23.51,-1.58,113.5,-24.24,111.7,-24.57,-1.56,113.69,-25.18,111.91,-25.63,-1.55,113.88,-26.12,112.12,-26.7,-1.56], yellow: 1 },
    { p: [118.82,-22.16,120.67,-22.09,-1.62,119.06,-23.24,120.86,-22.92,-1.57,119.29,-24.33,121.04,-23.75,-1.56] },
    { p: [118.34,74.28,116.51,74.51,1.94,118.46,75.27,116.63,75.5,2.03,118.59,76.25,116.76,76.48,2.12,118.71,77.24,116.88,77.47,2.21,118.84,78.22,117.01,78.45,2.3,118.96,79.21,117.13,79.44,2.36] },
    { p: [124.12,74.55,125.96,74.32,2.02,124.25,75.54,126.08,75.31,2.08,124.37,76.53,126.21,76.29,2.2,124.5,77.51,126.33,77.28,2.34,124.62,78.5,126.45,78.27,2.35] },
    // from the last built kerb of each side road to the edge of the model, where the country's kerb goes on (measured against it: check/joins.mjs)
    { p: [-89.52,-63.88,-90.34,-62.75,5.85,-88.78,-63.32,-89.67,-62.14,5.86,-88.05,-62.75,-89.05,-61.43,5.89,-87.33,-62.18,-88.42,-60.72,5.91,-86.15,-61.35,-87,-59.66,5.9] },
    { p: [-215.94,-63.88,-215.13,-62.73,11.41,-216.74,-63.29,-215.89,-62.09,11.42,-217.52,-62.69,-216.58,-61.37,11.44,-218.31,-62.09,-217.28,-60.64,11.47,-219.1,-61.51,-218.03,-60,11.46] },
    { p: [-197.75,-63.91,-198.69,-63.2,10.84,-197.17,-62.44,-198.6,-61.43,10.79,-196.63,-61.55,-198.14,-60.48,10.77] },
    { p: [-193.05,-64.09,-193.04,-64.09,10.78,-191.91,-62.93,-191.23,-63.52,10.77,-191.12,-62.35,-189.98,-63.33,10.75,-190.33,-61.78,-188.97,-62.96,10.73,-189.63,-61.13,-188.38,-62.21,10.71] },
    { p: [-147.8,-63.91,-146.65,-63.1,9.47,-148.35,-62.85,-146.75,-62.5,9.47,-148.6,-61.35,-146.75,-61.35,9.44] },
    { p: [-134.99,-63.86,-135.52,-62.57,8.66,-134.01,-63.37,-134.56,-62,8.64,-133.08,-62.77,-133.69,-61.26,8.61,-132.15,-62.17,-132.81,-60.52,8.57,-131.17,-61.68,-131.86,-59.97,8.54] },
    { p: [-18.95,-64.08,-20.12,-64.84,4.5,-19.48,-63.28,-20.72,-64.07,4.5,-20.04,-62.5,-21.41,-63.37,4.5,-20.6,-61.71,-22.1,-62.66,4.5,-21.14,-60.91,-22.7,-61.9,4.48] },
    { p: [-12.53,-63.92,-11.63,-63.33,4.51,-13.09,-62.94,-11.86,-62.16,4.51,-13.6,-62.05,-12.04,-61.06,4.48] },
    { p: [23.24,-63.99,21.84,-63.94,3.56,23.36,-62.99,21.73,-62.94,3.5,23.57,-61.99,21.61,-61.93,3.45] },
    { p: [28.75,-64.01,30.15,-64.06,3.48,29.04,-62.99,30.69,-63.05,3.42,29.32,-61.97,31.22,-62.04,3.36] },
    { p: [-252.04,-48.55,-251.76,-49.92,12.37,-250.96,-48.71,-250.58,-50.06,12.38,-249.94,-48.75,-249.56,-50.09,12.38,-248.96,-48.62,-248.58,-49.96,12.36] },
    { p: [-251.92,-37.7,-251.26,-36.57,12.5,-251.12,-38.25,-250.26,-37.18,12.49,-250.31,-38.72,-249.37,-37.57,12.48,-249.53,-39.25,-248.56,-38.05,12.46] },
    { p: [75.12,151.86,74.51,150.6,12.15,75.98,151.44,75.36,150.14,12.25,76.84,151.01,76.17,149.6,12.33,77.69,150.57,76.96,149.04,12.4,78.55,150.14,77.77,148.51,12.46,79.41,149.72,78.62,148.04,12.48] },
    { p: [-154,-63.95,-155.4,-63.95,9.37,-154.25,-63,-155.9,-63,9.45,-154.45,-62.05,-156.35,-62.05,9.45] },
    { p: [252,8,252,6.2,-1.52,252.3,8,252.3,6.2,-1.52,252.89,7.91,252.6,6.2,-1.52,253.42,7.64,252.9,6.2,-1.52,253.84,7.22,253.15,6.2,-1.525,254.11,6.69,253.33,6.15,-1.53,254.2,6.1,253.35,6,-1.535,254.2,5.1,253.35,5.05,-1.545,254.2,4.1,253.35,4.1,-1.555,254.2,3.2,253.35,3.2,-1.56] }],
  aprons: [{ rows: [[3.2,254.25,-1.69,257,-1.722],[4,254.25,-1.685,257,-1.71],[5,254.25,-1.675,257,-1.64],[6.1,254.25,-1.665,257,-1.575],[6.7,254.16,-1.66,257,-1.57],[7.2,253.93,-1.655,257,-1.57],[7.6,253.6,-1.65,257,-1.57],[7.9,253.18,-1.645,257,-1.568],[8.05,252.82,-1.64,257,-1.566],[8.15,252.3,-1.64,257,-1.565]] }],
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
