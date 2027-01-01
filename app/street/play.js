// The map is also a game: things to find, and later races and records. This file owns the button and panel that list them, the short messages,
// and the progress, which is kept on this phone or computer only. There is no switch: it is all part of the one map. Fetched after the first picture.
//
// What the other parts use:
//   play.add({ id, icon, name, note(), start() })   a line in the panel; the same id again replaces it
//   play.drop(id)                               takes a line away again
//   play.toast(text, { label, go })                 a short message; they wait their turn, and wait while a card is open. With the second part it has one button, and here() says whether it still holds: an offer made at a place is dropped once you have left it
//   play.get(key, fallback), play.set(key, value)   progress, kept as one entry (swo-play)
//   play.unlock(id), play.has(id)                   something won for good; unlock says whether it is new
//   play.get('paint', null)                      the colour chosen for the car, { id, name, hex }, or null; the event swo-paint on window says when it changes (finds.js)
//   play.page(title, html, ready)                   a page of its own in the panel, with a way back to the list; ready(panel) is called once it is up
const $ = (i) => document.getElementById(i), KEY = 'swo-play';
export const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

const LOOKS = `#play-b { right: 12px; top: calc(116px + env(safe-area-inset-top)); height: 44px; min-width: 44px; padding: 0 12px; font-weight: 600; white-space: nowrap; touch-action: manipulation; } #play-b[aria-expanded=true] { background: #f6e3d8; }
@media (max-width: 384px) { #play-b { padding: 0; } #play-b span { display: none; } } @media (max-width: 340px) { #play-b { top: calc(224px + env(safe-area-inset-top)); } }
#cheer { left: 50%; top: max(36%, calc(176px + env(safe-area-inset-top))); transform: translateX(-50%); width: max-content; max-width: min(340px, calc(100vw - 32px)); padding: 11px 18px; font-size: 15px; font-weight: 600; text-align: center; text-wrap: balance; pointer-events: none; opacity: 0; transition: opacity .35s; z-index: 2; } #cheer.on { opacity: 1; } #signs { transition: opacity .3s, visibility .3s; } body.riding:has(#cheer.on) #signs { opacity: 0; visibility: hidden; } /* driving, the shop signs give way while something is said */ #cheer button { display: block; min-height: 44px; margin: 6px auto -4px; padding: 0 20px; border: 0; border-radius: 99px; background: var(--accent); color: #fff; font-weight: 600; } #cheer.on.ask { pointer-events: auto; } @media (prefers-reduced-motion: reduce) { #cheer { transition: none; } }
#play .town i { font-style: normal; margin-right: 9px; } #play .back { min-height: 44px; margin: -8px 0 2px -4px; padding: 0 12px 0 4px; border: 0; background: none; font-weight: 600; color: #a5431f; } #play .go { min-height: 44px; margin: 8px 0; padding: 0 20px; border: 0; border-radius: 99px; background: var(--accent); color: #fff; font-weight: 600; }
#play .bar { height: 8px; margin: 8px 0 12px; border-radius: 99px; background: #ece4d8; overflow: hidden; } #play .bar i { display: block; height: 100%; background: var(--accent); } #play .dab { display: inline-block; width: 16px; height: 16px; margin-right: 8px; border: 1px solid #b9ae98; border-radius: 50%; vertical-align: -2px; } #play .pots { display: flex; flex-wrap: wrap; gap: 8px; margin: 0 0 12px; } #play .pots button { min-height: 44px; padding: 0 14px 0 12px; border: 2px solid #ddd2c0; border-radius: 99px; background: #fff; font-weight: 600; } #play .pots [aria-pressed=true] { border-color: var(--accent); background: #f6e3d8; } #play .verse { margin: 14px 0; padding-left: 14px; border-left: 4px solid var(--accent); line-height: 1.4; } #play .verse span { display: block; margin: 5px 0; padding-left: 20px; text-indent: -20px; } #play details { border-top: 1px solid #ece4d8; } #play summary { min-height: 44px; line-height: 44px; cursor: pointer; } #play .row { padding: 9px 0; border-top: 1px solid #ece4d8; } #play .row b, #play .row small { display: block; } #play .row small { color: var(--soft); font-size: 13px; } #play .row.no b { font-weight: 500; color: var(--soft); }`;

export function makePlay({ canvas }) {
  // ---------- progress. Private browsing may refuse to keep it, or to read it: it then lasts as long as the page does
  let mem = {}, bad = false; const plain = (o) => (o && typeof o === 'object' && !Array.isArray(o) ? o : {});
  const read = () => { if (!bad) try { const s = localStorage.getItem(KEY); if (s !== null) mem = plain(JSON.parse(s)); } catch { bad = true; /* what is in memory stands */ } return mem; };
  const get = (k, or) => { const d = read(); return Object.hasOwn(d, k) ? d[k] : or; };
  const set = (k, v) => { const d = { ...read(), [k]: v }; mem = d; try { localStorage.setItem(KEY, JSON.stringify(d)); bad = false; } catch { bad = true; /* not kept, that is all */ } return v; };
  const won = () => { const l = get('won', []); return Array.isArray(l) ? l : []; }, has = (id) => won().includes(id);

  // ---------- the button, the panel and the message
  const st = document.createElement('style'); st.textContent = LOOKS; document.head.append(st);
  const make = (tag, id, o) => { const e = Object.assign(document.createElement(tag), o); e.id = id; $('goto-b').after(e); return e; };
  const P = make('section', 'play', { className: 'panel side', hidden: true }), C = make('div', 'cheer', { className: 'panel' }), B = make('button', 'play-b', { className: 'panel', innerHTML: '🏆<span> Finds</span>', hidden: true });
  P.setAttribute('aria-label', 'Finds and games'); C.setAttribute('role', 'status'); B.setAttribute('aria-label', 'Finds and games'); B.setAttribute('aria-expanded', false); B.setAttribute('aria-controls', 'play');
  const OTHERS = ['card', 'events', 'walks', 'goto'], hush = () => { P.hidden = true; B.setAttribute('aria-expanded', false); };
  const shut = () => { if (P.hidden) return; hush(); if (OTHERS.every((i) => $(i).hidden)) document.body.classList.remove('carded'); canvas.focus(); };
  const fill = (html) => { P.innerHTML = `<button class="x" aria-label="Close">✕</button>${html}`; P.querySelector('.x').onclick = shut; P.scrollTop = 0; };
  const open = () => { for (const i of OTHERS) $(i).hidden = true; for (const i of ['walks-b', 'goto-b']) $(i).setAttribute('aria-expanded', false); $('when').hidden = true; P.hidden = false; P.scrollTop = 0; B.setAttribute('aria-expanded', true); document.body.classList.add('carded'); };
  const lines = new Map(); let home = false;
  function menu() { home = true; fill(`<h2>Finds and games</h2><p class="kind">All over the map. What you find is kept on this device only.</p>${[...lines.values()].map((l) => `<button class="town" data-l="${esc(l.id)}"><b><i aria-hidden="true">${esc(l.icon)}</i>${esc(l.name)}</b><span>${esc(l.note ? l.note() : '')}</span></button>`).join('')}`);
    for (const b of P.querySelectorAll('[data-l]')) b.onclick = () => { const l = lines.get(b.dataset.l); if (!l || !l.start) return; l.start(); if (home) shut(); }; } // a line that opens no page is a game about to begin: get out of its way
  const page = (title, html, ready) => { home = false; fill(`<button class="back">‹ Back</button><h2>${esc(title)}</h2>${html}`); P.querySelector('.back').onclick = menu; if (P.hidden) open(); if (ready) ready(P); };
  B.onclick = () => { if (!P.hidden) return shut(); menu(); open(); };
  // another panel opening puts this one away
  for (const i of ['whatson', 'walks-b', 'goto-b', 'signs']) $(i).addEventListener('click', hush, true); addEventListener('keydown', (e) => { if (e.code === 'Escape') shut(); });

  // ---------- messages, one at a time, and none over a card somebody is reading, a picture being taken, a chess board or a float
  let queue = [], busy = false; const next = () => { if (!queue.length) { busy = false; return; } busy = true; if (document.body.matches('.carded, .shoot, .chess, .fish')) { setTimeout(next, 400); return; } const [t, act] = queue.shift(), stays = () => !act || !act.here || act.here(); if (!stays()) return next(); C.textContent = t; C.classList.toggle('ask', !!act); let over = false; const gone = setInterval(() => { if (!stays()) end(); }, 250), end = () => { if (over) return; over = true; clearInterval(gone); C.classList.remove('on', 'ask'); setTimeout(next, 420); }; if (act) { const b = document.createElement('button'); b.textContent = act.label; b.onclick = () => { end(); act.go(); }; C.append(b); } C.classList.add('on'); setTimeout(end, Math.min(9500, 2200 + t.length * 55 + (act ? 3500 : 0))); };
  const toast = (t, act) => { t = String(t); if (queue.some((q) => q[0] === t) || (C.classList.contains('on') && C.textContent.startsWith(t))) return; queue.push([t, act]); if (queue.length > 4) queue.splice(0, queue.length - 4); if (!busy) next(); };

  return { get lines() { return [...lines.values()]; }, begin(id) { const l = lines.get(id); if (!l || !l.start) return; home = false; l.start(); }, toast, get, set, has, unlock(id) { if (has(id)) return false; set('won', [...won(), id]); return true; }, page, shut, drop(id) { if (lines.delete(id) && !P.hidden && home) menu(); }, add(l) { lines.set(l.id, l); B.hidden = false; if (!P.hidden && home) menu(); } };
}
