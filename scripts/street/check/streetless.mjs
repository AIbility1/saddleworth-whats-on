// The village model put together by the page's own lines of street.js, without a browser: the paints, the stretches, what is drawn together, and then what the country cuts away and takes.
// The lines are read out of the files as they stand, so a check that uses this tests what the page does and not a copy of it. If a line it looks for is gone it stops and says which.
import fs from 'node:fs'; import * as T from '../../../app/street/lib/three.street.js'; import { lookOf } from '../../../app/street/styles.js'; import { village } from '../../../app/street/villages.js';
const APP = new URL('../../../app/street/', import.meta.url), read = (f) => fs.readFileSync(new URL(f, APP), 'utf8').replaceAll('\r', '');
const between = (file, from, to, past = 0) => { const s = read(file), a = s.indexOf(from), b = a < 0 ? -1 : s.indexOf(to, a + from.length); if (b < 0) throw new Error(`${file} no longer has: ${a < 0 ? from : to}`); return s.slice(a, b + (past ? to.length : 0)); };
// what the page gets over the line comes off the disk here
globalThis.fetch = async (f) => (fs.existsSync(new URL(f, APP)) ? new Response(fs.readFileSync(new URL(f, APP))) : new Response('', { status: 404 }));

// what street.js brings in by name, as it does
const brought = async () => { const all = {}; for (const [, names, from] of read('street.js').matchAll(/^import \{([^}]+)\} from '(\.\/(?:styles|build|pack|damp|air|look|houses|levels|villages)\.js)';/gm)) { const m = await import(new URL(from, APP)); for (const n of names.split(',')) { const [was, as] = n.trim().split(' as '); all[as || was] = m[was]; } } return all; };

export async function streetless(id) {
  const VG = { ...village(id) }, scene = new T.Scene(), flat = new T.DataTexture(new Uint8Array(4), 1, 1), none = () => {}, here = await brought(), { D, bin, kinds, rest: bringRest } = await here.model(VG.dir, none);
  // a phone, in the look every visitor gets; what comes later in the page, or settles the ground, does nothing here
  const env = { ...here, T, VG, scene, D, bin, kinds, bringRest, touch: true, LOOK: lookOf(null, 3), TX: new Proxy({}, { get: () => flat }), clamp: (v, a, b) => Math.min(b, Math.max(a, v)), lerp: (a, b, t) => a + (b - a) * t, settle: none, cutOut: none, camber: none, moveThings: none, pane: none, yc: none, gz: none, kerbs: none, WK: null, mirror: {}, me: { x: 0, z: 0 }, shadowAt: null };
  const made = new Function('env', `with (env) { let addRest = null, RUNON = null;
    ${between('street.js', '  const U = {', '  const PT = D.path')}
    ${between('street.js', '  const PAINTS = new Map()', "  if (VG.moves) moveThings({ list: VG.moves, M, yc, gz").replace('let addRest = null; ', '')}
    ${between('street.js', '  const sorted = [], reachOf', '  const thin = ')}
    return { M, JOIN, xmas, parts, addRest }; }`)(env), first = new Map(kinds.map((n) => [n, new Set([...made.M[n].children, made.M[n]])])); await made.addRest();
  return { ...made, first /* of each kind, the pieces that come with the first file */, D, VG, kinds, scene, LAID: here.LAID };
}

// the kinds the country gives a new shape once it is in, as around.js names them
const strips = read('around.js').match(/for \(const n of \[([^\]]*)\]\) if \(M\[n\]\) strip\(/); if (!strips) throw new Error('around.js no longer says which kinds it strips');
export const TAKES = strips[1].match(/\w+/g);
// what the country does once it is in: cuts the houses it builds again (around.js) and those that are landmarks (landmarks.js), and takes the grass. Everywhere, not only where the map says, so that nothing is missed
export function countryComes({ M }) {
  new Function('env', `with (env) { ${between('around.js', '  const swap = () => {', '  // ---------- houses')} swap(); }`)({ M, A: { take: [[-400, -400, 400, -400, 400, 400, -400, 400]] }, clamp: (v, a, b) => Math.min(b, Math.max(a, v)), inCore: () => false, land: () => -99 });
  new Function('env', `with (env) { ${between('landmarks.js', 'const skip = [', '\n')} }`)({ M, village: [{ round: [25, 40, 40] }] });
  new Function('env', `with (env) { ${between('around.js', '  const strip = ', '\n')} ${between('around.js', 'world.stripped = true;', 'M.hill.updateMatrixWorld();')} }`)({ M, T, world: {}, inBox: () => true });
}
