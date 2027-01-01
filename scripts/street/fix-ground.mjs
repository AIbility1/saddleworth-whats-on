// Small corrections to the baked High Street ground plan (app/street/data/ground1.png and ground2.png), a quarter of a metre a dot.
// ground1: red tarmac, green flags, blue grass. ground2: red setts, green water. Safe to run again.
import fs from 'node:fs';
import zlib from 'node:zlib';
import { png } from './around/png.mjs';
import { village } from '../../app/street/villages.js';
const dir = new URL('../../app/street/data/', import.meta.url), D = JSON.parse(fs.readFileSync(new URL('street.json', dir)));
const f1 = new URL('ground1.png', dir), f2 = new URL('ground2.png', dir), A = png(f1), B = png(f2), { x0, z0 } = D.walk, P = D.path;
const yc = (x) => { const f = Math.min(Math.max(x - P[0][0], 0), P.length - 1.001), i = Math.floor(f); return P[i][1] + (P[i + 1][1] - P[i][1]) * (f - i); };
let n = 0;
const paint = ([xa, za, xb, zb], test, to) => { for (let j = 0; j < A.H; j++) for (let i = 0; i < A.W; i++) { const x = x0 + (i + .5) / 4, z = z0 + (j + .5) / 4; if (x < xa || x > xb || z < za || z > zb || !test(x, z, z - yc(x))) continue; const k = j * A.W + i; [A, B].forEach((I, q) => { for (let c = 0; c < I.ch; c++) I.out[k * I.ch + c] = c === 3 ? 255 : to[q][c] || 0; }); n++; } };
const TAR = [[255, 0, 0], [0, 0, 0]], SETTS = [[0, 0, 0], [255, 0, 0]];
// the setts in front of Dinnerstone run right up to the road beside Buckley's
paint([-152, 30, -100, 66], (x, z, o) => o > 13.5 && z < 43.5 + .66 * (-118 - x) && x < -115.1 + .61 * (z - 30.3) - 2.6 && x > -153 + .643 * (z - 52.4) + 2.8 && x < -114.4, SETTS);
// the trees and the bus shelter stand on a wide pavement, with the setts behind it
paint([-152, 28, -114, 58], (x, z, o) => o > 13.5 && o < 17.5 && x < -115.1 + .61 * (z - 30.3) - 2.5 && x > -153 + .643 * (z - 52.4) + 2.8, [[0, 255, 0], [0, 0, 0]]);
// that road, and the one beside the Commie, are tarmac from side to side
paint([-122, 26, -98, 44], (x, z, o) => { const m = -115.1 + .61 * (z - 30.3); return o > 13.2 && x > m - 2.6 && x < m + 3.1; }, TAR);
paint([-156, 48, -140, 66], (x, z, o) => { const m = -153 + .643 * (z - 52.4); return o > 13.2 && x > m - 1.6 && x < m + 2.8; }, TAR);
// the corner of the wide pavement by Buckley's is paved right to its kerb
paint([-122, 27, -112, 38], (x, z, o) => o > 12 && o < 17.5 && x < -117 + .448 * (o - 13.6), [[0, 255, 0], [0, 0, 0]]);
// no stray flags at the foot of the steps at the end of Chapel Street, no tarmac in the pavement of Court Street
paint([-157, -6, -145, 2], (x, z) => Math.abs(x + 130.7 - .728 * (z - 25)) < 2.3, TAR);
paint([-81, 86, -74.5, 91.6], (x, z) => x > -80 + (z - 86) * .9, TAR); // the fork of Hopkinson Close
paint([65, -30, 70, -26.5], () => true, TAR); // a hole in Spring Street
paint([25.2, -34, 32, 1.2], () => true, [[0, 255, 0], [0, 0, 0]]);
paint([-146, 10, -122, 34], (x, z, o) => { const m = -130.7 + .728 * (z - 25); return o < .4 && z > 12 && x > m - 2.6 && x < m + (o < -1.5 ? 2.9 : 1.7); }, TAR);
paint([-251.9, -48.5, -247.3, -46], (x, z) => x < -248.95 || z > -47.6, TAR); // a curl of painted flags out in the road at the end of Hawthorpe Grove
// where a pavement is laid over what was only painted (`runs` in villages.js), no painted flags are left showing in the road beside its kerb
for (const { p } of village('uppermill').runs) for (let i = 5; i < p.length; i += 5) { const [a, b, c, d] = [p[i - 5], p[i - 4], p[i], p[i + 1]], l = Math.hypot(c - a, d - b), u = (c - a) / l, v = (d - b) / l, s = (p[i - 3] + p[i + 2] - a - c) * -v + (p[i - 2] + p[i + 3] - b - d) * u > 0 ? -1 : 1; // s: the side the road is on
  paint([Math.min(a, c) - 2, Math.min(b, d) - 2, Math.max(a, c) + 2, Math.max(b, d) + 2], (x, z) => { const t = (x - a) * u + (z - b) * v, o = ((z - b) * u - (x - a) * v) * s; return t > -.15 && t < l + .15 && o > -.1 && o < 1.1; }, TAR); }
const crc = (b) => { let c = ~0; for (const v of b) { c ^= v; for (let k = 0; k < 8; k++) c = c & 1 ? (c >>> 1) ^ 0xedb88320 : c >>> 1; } return ~c >>> 0; }, chunk = (t, d) => { const b = Buffer.concat([Buffer.from(t), d]), l = Buffer.alloc(4), c = Buffer.alloc(4); l.writeUInt32BE(d.length); c.writeUInt32BE(crc(b)); return Buffer.concat([l, b, c]); };
const write = (f, I) => { const st = I.W * I.ch, raw = Buffer.alloc((st + 1) * I.H); for (let y = 0; y < I.H; y++) { raw[y * (st + 1)] = y ? 2 : 0; for (let i = 0; i < st; i++) raw[y * (st + 1) + 1 + i] = (I.out[y * st + i] - (y ? I.out[(y - 1) * st + i] : 0)) & 255; } const h = Buffer.alloc(13); h.writeUInt32BE(I.W, 0); h.writeUInt32BE(I.H, 4); h[8] = 8; h[9] = { 1: 0, 3: 2, 4: 6 }[I.ch]; fs.writeFileSync(f, Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), chunk('IHDR', h), chunk('IDAT', zlib.deflateSync(raw, { level: 9 })), chunk('IEND', Buffer.alloc(0))])); };
write(f1, A); write(f2, B); console.log(n + ' dots corrected');
