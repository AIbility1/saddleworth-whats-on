// How fast the 3D street is, in one table:  node scripts/street/speed/speed.mjs --out FOLDER
// It serves the site, opens it at phone size once for each row, walks the High Street, takes the first ride by car, prints the table and ends by itself (about ten minutes).
//   --out FOLDER    where the readings are kept (wanted)
//   --port 8141     the port to serve on
//   --tree FOLDER   the copy of the site to measure, when it is not this one: another worktree, so that two versions are measured by one kit
//   --rows day,night,map,draws     only some of it
//   --look SCRIPT   the script that gives out a browser place (street-kit/looklong.sh beside the main folder is found by itself)
//   --quiet         nothing else is running on this computer: leaves "busy computer" off the timings
//   --again         print the table from the readings already in FOLDER
import fs from 'node:fs'; import os from 'node:os'; import path from 'node:path'; import { execFileSync, spawn } from 'node:child_process'; import { fileURLToPath } from 'node:url';
import { ROWS } from './conditions.mjs'; import { table, parts, groups } from './table.mjs';
const A = process.argv.slice(2), opt = (n, or) => (A.includes('--' + n) ? A[A.indexOf('--' + n) + 1] : or), on = (n) => A.includes('--' + n), HERE = path.dirname(fileURLToPath(import.meta.url)), HOME = path.resolve(HERE, '../../..');
const out = opt('out') && path.resolve(opt('out')), port = +opt('port', 8141), tree = path.resolve(opt('tree', HOME)), want = opt('rows', [...Object.keys(ROWS), 'draws'].join()).split(','), site = `http://localhost:${port}`, git = (...a) => execFileSync('git', ['-C', tree, ...a], { encoding: 'utf8' }).trim();
if (!out) { console.error('Say where the readings go: --out FOLDER'); process.exit(1); } fs.mkdirSync(out, { recursive: true });
const keep = (n) => path.join(out, n + '.json'), read = (n) => { try { return JSON.parse(fs.readFileSync(keep(n), 'utf8')); } catch { return null; } };

const print = () => { const about = read('about') || {}; console.log(table(Object.keys(ROWS).map(read).filter(Boolean), about)); const D = ['day', 'night'].map((n) => read('draws-' + n)).filter(Boolean); if (D.length) console.log(['', parts(D, about), ...D.map(groups)].join('\n\n')); };
if (on('again')) { print(); process.exit(); }

const look = opt('look') || path.join(path.dirname(path.resolve(HOME, git('rev-parse', '--git-common-dir'))), 'street-kit', 'looklong.sh'); if (!fs.existsSync(look)) { console.error('No script that gives out browser places: name it with --look'); process.exit(1); }
const up = () => fetch(site + '/street/index.html').then((r) => r.ok, () => false); if (await up()) { console.error(`Something is already being served on ${port}: choose another with --port`); process.exit(1); }
const server = spawn(process.execPath, [path.join(tree, 'scripts/dev-server.js')], { stdio: 'ignore', env: { ...process.env, PORT: port, LOCAL_DATA_DIR: path.join(out, 'data') } }), stop = () => server.kill(); process.on('exit', stop); for (const s of ['SIGINT', 'SIGTERM']) process.on(s, () => process.exit(1));
for (let i = 0; i < 60 && !(await up()); i++) await new Promise((ok) => setTimeout(ok, 250)); if (!(await up())) { console.error('the site did not start'); process.exit(1); }

const shell = process.platform === 'win32' ? [process.env.BASH_EXE, 'C:/Program Files/Git/bin/bash.exe'].find((f) => f && fs.existsSync(f)) || 'bash' : 'bash', slash = (f) => f.replace(/\\/g, '/');
const run = (script, row, file) => new Promise((ok) => { fs.rmSync(file, { force: true }); spawn(shell, [slash(look), slash(process.execPath), slash(path.join(HERE, script)), row, site, slash(tree), slash(file)], { stdio: ['ignore', 'inherit', 'inherit'] }).on('close', ok); });
fs.writeFileSync(keep('about'), JSON.stringify({ version: git('log', '-1', '--format=%h'), changed: git('status', '--porcelain', '--', 'app') !== '', when: new Date().toISOString().slice(0, 16).replace('T', ' ') + ' UTC', machine: `${os.cpus()[0].model.trim()}, ${os.cpus().length} threads, ${Math.round(os.totalmem() / 2 ** 30)} GB`, quiet: on('quiet') }, null, 1));
let bad = 0; for (const n of want) for (const [script, row, file] of n === 'draws' ? [['draws.mjs', 'day', 'draws-day'], ['draws.mjs', 'night', 'draws-night']] : [['row.mjs', n, n]]) if (await run(script, row, keep(file))) bad++;
print(); if (bad) console.error(`${bad} of the readings did not finish: they do not count`); process.exit(bad ? 1 : 0);
