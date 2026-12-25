// Shop and pub fronts outside the hand-built centre of Lees: o is the left end of the front as you face it, t_ along it, n out of it, w its width.
// Names are from the site's listings and OpenStreetMap; every colour and typeface is a guess.
export const SHOPS = [
  { k: 'sweet', t: 'SWEET & SMOOTH', bg: '#2b2430', fg: '#f0c7d8', o: [2104.39, 3904.65], t_: [-0.4404, -0.8978], n: [0.8978, -0.4404], w: 6.2 },
  { k: 'manor', t: 'VILLAGE MANOR BAKERY', bg: '#f0e8d6', fg: '#4a2f1e', serif: 1, o: [2109.98, 3911.1], t_: [-0.4431, -0.8965], n: [0.8965, -0.4431], w: 6.2 },
  { k: 'manorin', t: 'VILLAGE MANOR  EAT-IN', bg: '#f0e8d6', fg: '#4a2f1e', serif: 1, o: [2113.5, 3918.13], t_: [-0.449, -0.8936], n: [0.8936, -0.449], w: 6.2 },
  { k: 'zigzag', t: 'ZIG ZAG HAIR DESIGN', bg: '#20242c', fg: '#e8e6df', o: [2116.95, 3925.14], t_: [-0.4403, -0.8979], n: [0.8979, -0.4403], w: 6.2 },
  { k: 'block', t: 'THE BUTCHERS BLOCK', bg: '#6d1f1c', fg: '#f3ead6', serif: 1, o: [2119.16, 3932.85], t_: [-0.4084, -0.9128], n: [0.9128, -0.4084], w: 6.2 },
  { k: 'whtan', t: 'WATERHEAD TANDOORI', bg: '#3b1420', fg: '#e8c36a', o: [2170.09, 3970.98], t_: [-0.4506, -0.8927], n: [0.8927, -0.4506], w: 5.6 },
  { k: 'newtaste', t: 'NEW TASTE', bg: '#b2221f', fg: '#f6e9b8', o: [2172.69, 3975.66], t_: [-0.4861, -0.8739], n: [0.8739, -0.4861], w: 5.35 },
  { k: 'bryn', t: 'BRYN DANIEL HAIR COMPANY', bg: '#2a2a2c', fg: '#e4dfd2', o: [2126.8, 3557.56], t_: [-0.2624, 0.965], n: [-0.965, -0.2624], w: 6.2 },
  { k: 'mucky', t: 'MUCKY PUPS', bg: '#2d5a78', fg: '#f4f1e6', o: [2128.2, 3551.92], t_: [-0.2407, 0.9706], n: [-0.9706, -0.2407], w: 5.57 },
  { k: 'ogden', t: 'STANLEY OGDEN  BUTCHER', bg: '#25412f', fg: '#efe6cc', serif: 1, o: [2617.69, 2162.7], t_: [-0.9932, 0.1163], n: [-0.1163, -0.9932], w: 5.01 },
  { k: 'auger', t: 'AUGER', bg: '#2c2f33', fg: '#e6e2d8', o: [3039.21, 3376.83], t_: [0.3612, 0.9325], n: [-0.9325, 0.3612], w: 3.42 },
  { k: 'frydays', t: 'FRYDAYS', bg: '#1f4b8c', fg: '#f7f2dc', o: [3020.26, 2816.51], t_: [-0.6349, -0.7726], n: [0.7726, -0.6349], w: 6.2 },
  { k: 'raja', t: 'RAJA BROS  NEWS & GROCERS', bg: '#1f5b3a', fg: '#f4efdc', o: [3028.43, 2826.97], t_: [-0.6298, -0.7768], n: [0.7768, -0.6298], w: 4.52 },
  { k: 'harrison', t: 'HARRISON JAMES HAIR CO', bg: '#1e1f22', fg: '#d8d2c2', o: [3102.21, 2920.65], t_: [-0.6318, -0.7751], n: [0.7751, -0.6318], w: 4.68 },
  { k: 'amigos', t: 'AMIGOS BARBERS', bg: '#1d2b44', fg: '#efe9da', o: [3104.66, 2923.78], t_: [-0.616, -0.7878], n: [0.7878, -0.616], w: 3.98 },
  { k: 'front', t: 'THE FRONT HOUSE', bg: '#2a2d2f', fg: '#ddd0a8', serif: 1, kind: 'pub', o: [3099.26, 2917.03], t_: [-0.6345, -0.7729], n: [0.7729, -0.6345], w: 15.24 },
  { k: 'carpet', t: 'CARPET WORLD NORTH WEST', bg: '#a32a22', fg: '#f5f0e2', o: [2888.56, 2523.46], t_: [0.2993, 0.9542], n: [-0.9542, 0.2993], w: 9 },
  { k: 'diy', t: 'LEES DIY CENTRE', bg: '#214f8f', fg: '#f4f0dc', o: [3494.82, 3446.55], t_: [0.7434, 0.6689], n: [-0.6689, 0.7434], w: 9 },
  { k: 'grot1', t: '', bg: '#3a3d40', fg: '#e8e4d8', o: [2622.67, 2162.12], t_: [-0.9932, 0.1163], n: [-0.1163, -0.9932], w: 5.01 },
  { k: 'grot2', t: '', bg: '#4a4038', fg: '#e8e4d8', o: [2627.65, 2161.54], t_: [-0.9932, 0.1163], n: [-0.1163, -0.9932], w: 5.01 },
  { k: 'grot3', t: '', bg: '#2f4450', fg: '#e8e4d8', o: [2632.63, 2160.96], t_: [-0.9932, 0.1163], n: [-0.1163, -0.9932], w: 5.01 },
  { k: 'light', t: 'LIGHTHOUSE', bg: '#22384f', fg: '#e6dcb8', serif: 1, kind: 'pub', o: [3551.83, 3678.7], t_: [-0.9758, 0.2186], n: [-0.2186, -0.9758], w: 11.61 },
  { k: 'friend', t: 'FRIENDSHIP INN', bg: '#2e2620', fg: '#dcc78c', serif: 1, kind: 'pub', o: [3560.59, 3724.63], t_: [-0.2619, -0.9651], n: [0.9651, -0.2619], w: 13.65 },
  { k: 'peels', t: 'PEELS ARMS', bg: '#301d1c', fg: '#dcc88e', serif: 1, kind: 'pub', o: [2349.66, 2885.95], t_: [0.0582, -0.9983], n: [0.9983, 0.0582], w: 19.66 },
  { k: 'spinners', t: 'THE SPINNERS ARMS', bg: '#23392c', fg: '#e0cf98', serif: 1, kind: 'pub', o: [1936.62, 2526.87], t_: [-0.0239, -0.9997], n: [0.9997, -0.0239], w: 31.01 },
  { k: 'roebuck', t: 'THE ROEBUCK INN', bg: '#26302a', fg: '#dbcb98', serif: 1, kind: 'pub', o: [751.86, 3441.49], t_: [-0.8268, 0.5624], n: [-0.5624, -0.8268], w: 15.09 },
  { k: 'albion', t: 'ALBION FARM SHOP', bg: '#2f4a33', fg: '#f0ead2', serif: 1, o: [-76.46, 2157.1], t_: [-0.9396, 0.3423], n: [-0.3423, -0.9396], w: 9 },
  { k: 'liberal', t: 'SPRINGHEAD LIBERAL CLUB', bg: '#23313f', fg: '#e8dfc0', serif: 1, kind: 'pub', o: [2863.05, 2454.39], t_: [0.2894, 0.9572], n: [-0.9572, 0.2894], w: 21.82 },
  { k: 'classic', t: 'SADDLEWORTH CLASSIC MOTORCYCLES', bg: '#23262a', fg: '#e2ddd0', o: [-157.02, 2013.18], t_: [-0.498, 0.8672], n: [-0.8672, -0.498], w: 9 },
  { k: 'tele', t: 'TELEAERIALS', bg: '#24508a', fg: '#f2efe4', o: [3099.45, 3194.03], t_: [-0.1113, 0.9938], n: [-0.9938, -0.1113], w: 6.2 },
  { k: 'asa', t: 'ASA AESTHETICS', bg: '#e9e2dc', fg: '#5a4a48', o: [2110.94, 3684.25], t_: [0.0216, 0.9998], n: [-0.9998, 0.0216], w: 4.78 }
];
// Listed houses of the weaving days: middle of each, and 3 where it has a third floor. They get long rows of windows.
export const WEAVERS = [[1100.6, 2192], [2869.7, 1689.9], [2938.4, 1679.1], [2925.3, 1711], [8.3, 2308.4], [292.5, 1841.5], [1751.3, 2313.6, 3], [2021.8, 2452.9], [2524.8, 1889.9], [476.1, 1900.2], [1241.2, 2125.1], [1086.2, 2187.6], [-243.2, 2436.7], [-28.7, 2125], [531.3, 1923.7], [2047.7, 2468.8], [-91, 2344.4], [421.2, 1804.6], [807.3, 2999.4], [1377.4, 3335.2], [-168.9, 2505.1, 3], [2059.9, 1675.9], [-233, 2101.2], [413.3, 2076.7], [400.3, 1818, 3], [1502.1, 3303.1], [1092.5, 2152.4]];
