// Are the small files the page fetches still the ones made from street.gz? Says which to make again; ends with an error if any is old.
//   node scripts/street/check/pack.mjs
import fs from 'node:fs'; import { createHash } from 'node:crypto';
const at = new URL('../../../app/street/data/', import.meta.url); let bad = 0;
for (const [id, dir] of [['uppermill', ''], ['lees', 'lees/'], ['delph', 'delph/']]) { const f = (n) => new URL(dir + n, at), k = JSON.parse(fs.readFileSync(f('pack.json'))), of = createHash('sha1').update(fs.readFileSync(f('street.gz'))).digest('hex').slice(0, 12), same = k.of === of && fs.statSync(f('near.gz')).size === k.first.near && fs.existsSync(f('rest.gz')); if (!same) bad++; console.log(id, same ? 'ok' : `is old: node scripts/street/pack.mjs ${id}`); }
for (const n of fs.readdirSync(at).filter((n) => /_[cn]\.jpg$/.test(n))) if (!fs.existsSync(new URL('small/' + n, at)) || fs.statSync(new URL('small/' + n, at)).mtimeMs + 6e4 < fs.statSync(new URL(n, at)).mtimeMs) { bad++; console.log(n, 'has no small copy, or an old one: scripts/street/small.py'); }
process.exit(bad ? 1 : 0);
