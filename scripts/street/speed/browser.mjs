// A browser of its own at phone size, started, talked to and ended by the kit. Never run on its own: speed.mjs starts it through the shared browser places.
// check/page.mjs opens a page for the checks; this one also has to listen to the downloads, put things in the page before it starts, and slow the processor.
import { spawn } from 'node:child_process'; import fs from 'node:fs'; import os from 'node:os'; import path from 'node:path';
const KNOWN = ['C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe', 'C:/Program Files/Google/Chrome/Application/chrome.exe', '/usr/bin/chromium', '/usr/bin/google-chrome'];
export const rest = (ms) => new Promise((ok) => setTimeout(ok, ms));

export async function openBrowser({ phone, most }) {
  const exe = process.env.BROWSER || KNOWN.find((f) => fs.existsSync(f)) || 'chromium', dir = fs.mkdtempSync(path.join(os.tmpdir(), 'street-speed-'));
  const kid = spawn(exe, ['--headless=new', '--disable-extensions', '--disable-sync', '--no-first-run', '--ignore-gpu-blocklist', '--mute-audio', '--remote-debugging-port=0', `--user-data-dir=${dir}`, `--window-size=${phone.width},${phone.height}`, '--screen-info={1920x1080}', 'about:blank'], { stdio: 'ignore' });
  const tidy = () => { try { fs.rmSync(dir, { recursive: true, force: true, maxRetries: 5, retryDelay: 200 }); } catch { /* still in use: the system clears it */ } };
  const late = setTimeout(() => { console.error(`TIMED OUT after ${most / 1000} s: this reading does not count`); kid.kill(); setTimeout(() => { tidy(); process.exit(2); }, 600); }, most);

  // the browser writes down which port it took, so two of them can never meet
  const note = path.join(dir, 'DevToolsActivePort'); let where; for (let i = 0; i < 150 && !where; i++) { await rest(200); try { const [port, tail] = fs.readFileSync(note, 'utf8').split('\n'); if (tail) where = `ws://127.0.0.1:${port}${tail}`; } catch { /* not up yet */ } }
  if (!where) { kid.kill(); throw new Error('the browser did not start'); }
  const ws = new WebSocket(where); await new Promise((ok, no) => { ws.addEventListener('open', ok); ws.addEventListener('error', no); });
  const waiting = new Map(), ears = []; let id = 0;
  ws.addEventListener('message', (e) => { const m = JSON.parse(e.data); if (waiting.has(m.id)) { waiting.get(m.id)(m); waiting.delete(m.id); } else for (const f of ears) f(m.method, m.params); });
  const ask = (method, params, sessionId) => new Promise((ok, no) => { waiting.set(++id, (m) => (m.error ? no(new Error(`${method}: ${m.error.message}`)) : ok(m.result))); ws.send(JSON.stringify({ id, method, params, sessionId })); });
  const { targetId } = await ask('Target.createTarget', { url: 'about:blank', width: phone.width, height: phone.height, newWindow: true }), { sessionId } = await ask('Target.attachToTarget', { targetId, flatten: true });
  const send = (method, params = {}) => ask(method, params, sessionId);

  for (const part of ['Runtime', 'Page', 'Network']) await send(part + '.enable');
  await send('Network.setCacheDisabled', { cacheDisabled: true });
  await send('Emulation.setDeviceMetricsOverride', { width: phone.width, height: phone.height, deviceScaleFactor: phone.sharpness, mobile: true });
  await send('Emulation.setTouchEmulationEnabled', { enabled: true, maxTouchPoints: 5 });
  return {
    send, hear: (f) => ears.push(f),
    before: (source) => send('Page.addScriptToEvaluateOnNewDocument', { source }),
    async ev(expression) { const r = await send('Runtime.evaluate', { expression, returnByValue: true, awaitPromise: true }); if (r.exceptionDetails) throw new Error(r.exceptionDetails.exception?.description || r.exceptionDetails.text); return r.result.value; },
    hold: (rate) => send('Emulation.setCPUThrottlingRate', { rate }),
    async close() { clearTimeout(late); await Promise.race([ask('Browser.close', {}).catch(() => {}), rest(2000)]); kid.kill(); await rest(500); tidy(); },
  };
}
