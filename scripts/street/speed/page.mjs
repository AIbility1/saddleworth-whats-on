// Opens the 3D street under one row's conditions and waits for the first picture; gives back the page and what it took to get there.
import fs from 'node:fs'; import path from 'node:path'; import zlib from 'node:zlib'; import { fileURLToPath } from 'node:url';
import { openBrowser, rest } from './browser.mjs'; import { PHONE, ROWS } from './conditions.mjs';
const INPAGE = fs.readFileSync(fileURLToPath(new URL('./inpage.js', import.meta.url)), 'utf8'), MB = (n) => +(n / 1e6).toFixed(2);

// a street that does not open leaves no browser behind
export async function openStreet({ most, ...what }) { const B = await openBrowser({ phone: PHONE, most }); try { return await arrive(B, what); } catch (e) { await B.close(); throw e; } }

async function arrive(B, { site, tree, row, extra = '' }) {
  const R = ROWS[row], files = new Map(), faults = [];
  B.hear((method, p) => {
    if (method === 'Network.requestWillBeSent' && /^https?:/.test(p.request.url)) files.set(p.requestId, { url: p.request.url, bytes: 0 });
    if (method === 'Network.loadingFinished' && files.has(p.requestId)) Object.assign(files.get(p.requestId), { bytes: p.encodedDataLength, done: Date.now() });
    if (method === 'Runtime.exceptionThrown') faults.push((p.exceptionDetails.exception?.description || p.exceptionDetails.text).slice(0, 300));
    if (method === 'Runtime.consoleAPICalled' && p.type === 'error') faults.push(p.args.map((a) => a.value || a.description).join(' ').slice(0, 300));
  });
  await B.before(`${INPAGE}\nspeedKit(${JSON.stringify({ at: R.at, weather: R.weather, map: R.map })});${extra}`);

  // as it comes from the local server, and about what it is on the live site, which packs text with Brotli (looked at on 1 January 2027; .gz files go as they are)
  const packed = new Map(), small = (f) => { const p = decodeURIComponent(new URL(f.url).pathname); if (!/\.(js|json|html|css|svg)$/.test(p)) return f.bytes; if (!packed.has(p)) { try { packed.set(p, zlib.brotliCompressSync(fs.readFileSync(path.join(tree, 'app', p)), { params: { [zlib.constants.BROTLI_PARAM_QUALITY]: 5 } }).length); } catch { packed.set(p, f.bytes); } } return packed.get(p); };
  const fetched = (until = Date.now()) => { const L = [...files.values()].filter((f) => f.done && f.done <= until); return { files: L.length, mb: MB(L.reduce((t, f) => t + f.bytes, 0)), liveMb: MB(L.reduce((t, f) => t + small(f), 0)) }; };
  // until nothing has been asked for or come in for a while
  let last = Date.now(); B.hear((method) => { if (/^Network\.(requestWillBeSent|loadingFinished|dataReceived)$/.test(method)) last = Date.now(); }); const quiet = async (still, most) => { const t0 = Date.now(); while (Date.now() - last < still && Date.now() - t0 < most) await rest(200); };
  const memory = async () => { await B.send('HeapProfiler.collectGarbage'); const u = await B.send('Runtime.getHeapUsage'); return { mb: Math.round((u.usedSize + (u.backingStorageSize || 0)) / 1e6), objects: Math.round(u.usedSize / 1e6), arrays: u.backingStorageSize === undefined ? null : Math.round(u.backingStorageSize / 1e6) }; };

  const t0 = Date.now(); await B.send('Page.navigate', { url: `${site}/street/index.html?t=${R.at}` });
  for (;;) { const s = await B.ev("window.READY === 'failed' ? 'failed' : !!window.READY && document.getElementById('load').classList.contains('off')").catch(() => false); if (s === 'failed') throw new Error('the street did not open: ' + faults.join(' / ')); if (s) break; await rest(50); }
  const first = { seconds: +((Date.now() - t0) / 1000).toFixed(1), ...fetched() };
  await B.ev('KIT.first = performance.now()');
  return { ...B, rest, fetched, quiet, memory, faults, first, R };
}
