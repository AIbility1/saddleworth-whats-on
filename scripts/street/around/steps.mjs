// Every flight of steps the map knows, as [points x,z.., handrail 0/1, number of steps or 0]. Run where get.mjs left its files:
// node steps.mjs OUT writes OUT/steps.json, which goes in app/street/data.
import fs from 'node:fs';
import { W, pts } from './lib.mjs';
const o = [];
for (const w of W.values()) { const t = w.tags || {}; if (t.highway !== 'steps') continue; const p = pts(w); if (p.length < 2) continue; const f = p.flat().map((v) => +v.toFixed(2)); if (t.incline === 'down') { const q = []; for (let i = f.length - 2; i >= 0; i -= 2) q.push(f[i], f[i + 1]); o.push([q, t.handrail === 'yes' ? 1 : 0, +t.step_count || 0]); } else o.push([f, t.handrail === 'yes' ? 1 : 0, +t.step_count || 0]); }
fs.writeFileSync((process.argv[2] || '.') + '/steps.json', JSON.stringify(o)); console.log(o.length + ' flights');
