/* audit-food.js — proves every dish in app/data/food.json can be found and rated.
   Run after any edit to it:  node scripts/audit-food.js
   Checks: the venue exists, a source and check date are recorded, every type is
   known to both the app and the API, and no two dishes at a venue share a rating
   id. Warns when a menu was last checked over six months ago. Exits 1 on problems. */

'use strict';
const fs = require('fs');
const path = require('path');
const root = path.join(__dirname, '..');
const read = (f) => JSON.parse(fs.readFileSync(path.join(root, f), 'utf8'));
const food = read('app/data/food.json'), ed = read('app/data/events.json');
const ids = new Set([...read('app/data/venues.json').venues, ...ed.customVenues].map((v) => v.id));

const problems = [];
const core = fs.readFileSync(path.join(root, 'api/_lib/core.js'), 'utf8');
const apiTypes = core.match(/const DISH_TYPES = \[([\s\S]*?)\]/)[1].match(/'[^']+'/g).map((t) => t.slice(1, -1));
if ([...apiTypes].sort().join() !== Object.keys(food.types).sort().join()) {
  problems.push('dish types differ between app/data/food.json and api/_lib/core.js');
}
// same rule as dishSlug() in app/js/app.js
const slug = (n) => n.toLowerCase().replace(/&/g, 'and').replace(/['’]/g, '')
  .replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 60);

let dishes = 0;
const old = [];
for (const [id, v] of Object.entries(food.venues)) {
  if (!ids.has(id)) problems.push(`${id}: no such venue`);
  if (!/^https?:\/\//.test(v.source || '')) problems.push(`${id}: no source link`);
  if (!/^\d{4}-\d{2}-\d{2}$/.test(v.checked || '')) problems.push(`${id}: no check date`);
  else if (Date.now() - new Date(v.checked) > 183 * 864e5) old.push(id);
  if (v.drinks) {
    if (!/^https?:\/\//.test(v.drinks.source || '')) problems.push(`${id}: drinks have no source link`);
    if (!/^\d{4}-\d{2}-\d{2}$/.test(v.drinks.checked || '')) problems.push(`${id}: drinks have no check date`);
  }
  const seen = new Set();
  for (const d of [...v.dishes, ...((v.drinks || {}).list || [])]) {
    for (const s of d.sizes || []) {
      if (!Array.isArray(s) || s.length !== 2 || !s[0] || !(s[1] > 0 && s[1] < 500)) problems.push(`${id}: "${d.name}" has a bad size or price`);
    }
    for (const [t, ks] of Object.entries(d.kinds || {})) {
      const known = ((food.types[t] || {}).kinds || { list: [] }).list.map((k) => k.k);
      if (!(d.types || []).includes(t) || ks.some((k) => !known.includes(k))) problems.push(`${id}: "${d.name}" has an unknown kind`);
    }
    dishes++;
    if (v.sections && v.dishes.includes(d)) {
      const known = (x) => v.sections.some((s) => s.name === x.section && (s.when || '') === (x.when || ''));
      if (!known(d) || (d.also || []).some((a) => !known(a))) problems.push(`${id}: "${d.name}" is in a part of the menu that isn't listed`);
    }
    if ((d.desc || '').split(/\s+/).length > 10) problems.push(`${id}: "${d.name}" has a long description: ours are short`);
    const s = slug(d.name || '');
    if (!s) problems.push(`${id}: a dish has no name`);
    if (seen.has(s)) problems.push(`${id}: "${d.name}" is listed twice`);
    seen.add(s);
    if (!d.types || (!d.types.length && !d.section) || d.types.length > 3) problems.push(`${id}: "${d.name}" needs one to three types`);
    for (const t of d.types || []) if (!food.types[t]) problems.push(`${id}: "${d.name}" has unknown type ${t}`);
  }
}
console.log(`dishes: ${dishes} at ${Object.keys(food.venues).length} venues`);
if (old.length) console.log(`menus due a re-check (over six months): ${old.join(', ')}`);
if (problems.length) { console.log('PROBLEMS:\n  ' + problems.join('\n  ')); process.exit(1); }
console.log('ALL CLEAR — every dish has a home, a source and a type.');
