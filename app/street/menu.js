// The Menu on a phone, and what may be on the screen with it. A phone has room for very little, so walking about there is only the way back to the site, one Menu, and the date and time; whatever you are playing has its own card and its own buttons, and the rest goes until it ends.
// The buttons that were along the top are still in the page, under their own names, and a desktop shows them as before. On a phone they are out of sight, and each line of the Menu presses the one it stands for. A new feature that says play.add() gets its line here by itself: nothing new goes on the screen.
const $ = (i) => document.getElementById(i), esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
export const PHONE = '(pointer: coarse), (max-width: 620px)';
const ORDER = ['races', 'jumps', 'ball', 'sport', 'games', 'sail', 'wing', 'fishing', 'chess']; // things to play first; the rest, which are things to find, after them
// what is being played, as the body's classes have it: a sport, a race, the dinghy, a round of a challenge, a ball
const GAME = 'body:is(.sport, .racing, .sailing, .dared, .balled)', L = (n = 12) => `max(${n}px, env(safe-area-inset-left))`, R = (n = 12) => `max(${n}px, env(safe-area-inset-right))`, TOP = (n = 0) => `calc(max(12px, env(safe-area-inset-top)) + ${n}px)`, FOOT = (n) => `calc(${n}px + env(safe-area-inset-bottom))`, SIDE = 'calc(22px + env(safe-area-inset-right))';
const LOOKS = `#menu-b, #menu { display: none; } ${GAME} #place { visibility: hidden; } #race-x .q { display: none; }
@media ${PHONE} {
  #whatson, #help, #wx, #sound, #walks-b, #goto-b, #play-b { display: none; }
  #head { width: 44px; padding: 0; justify-content: center; font-size: 24px; } #head span { display: none; } #clock { right: ${R()}; } #when { right: ${R()}; }
  #menu-b { display: flex; align-items: center; gap: 8px; left: calc(${L()} + 52px); top: ${TOP()}; height: 44px; padding: 0 16px 0 14px; font-weight: 700; touch-action: manipulation; } #menu-b svg { width: 18px; height: 18px; stroke: currentColor; stroke-width: 2.4; stroke-linecap: round; } #menu-b[aria-expanded=true] { background: #f6e3d8; } #menu-b i { position: absolute; right: -3px; top: -3px; width: 13px; height: 13px; border: 2px solid var(--paper); border-radius: 50%; background: var(--accent); }
  #menu { display: block; left: ${L()}; top: ${TOP(52)}; width: min(400px, calc(100vw - 24px)); max-height: calc(100vh - 76px); max-height: calc(100dvh - 76px - env(safe-area-inset-bottom)); overflow: auto; overscroll-behavior: contain; padding: 8px; z-index: 4; } #menu div { display: grid; grid-template-columns: 1fr 1fr; gap: 6px; } #menu h2 { margin: 10px 6px 5px; font-size: 13px; font-weight: 600; color: var(--soft); } #menu p { margin: 9px 6px 3px; font-size: 14px; color: var(--soft); }
  #menu button { display: flex; align-items: center; gap: 9px; min-width: 0; min-height: 50px; padding: 5px 10px; border: 0; border-radius: 11px; background: #f7f1e7; font-weight: 600; font-size: 15px; line-height: 1.2; text-align: left; touch-action: manipulation; } #menu button:active { background: #f6e3d8; } #menu button i { flex: none; width: 22px; font-style: normal; font-size: 18px; text-align: center; } #menu button b { margin-left: auto; min-width: 24px; padding: 0 6px; border-radius: 99px; background: var(--accent); color: #fff; font-size: 13px; line-height: 24px; text-align: center; }
  body:has(#menu:not([hidden])) :is(#ride, #rides, #run, #kick, #game, #sail-b, #speed, #stick, #way, #race-go, #cheer, #cry, #tips, #place) { visibility: hidden; }
  #way { top: ${TOP(52)}; } #tips, body.riding #tips { top: ${TOP(52)}; bottom: auto; max-width: calc(100vw - 32px); } body:has(#way:not([hidden])) #tips { top: ${TOP(110)}; } #cheer.on ~ #tips { visibility: hidden; }
  #place, body.riding #place { top: ${TOP(54)}; font-size: 19px; padding: 7px 18px; } body:has(#place.on) #tips { visibility: hidden; } /* a name, up out of the way of what you are looking at */
  /* one thing to do where you stand: over Ride */
  body.gamed:not(.sport) #game { left: auto; right: ${SIDE}; top: auto !important; bottom: ${FOOT(192)}; transform: none; min-height: 0; padding: 0; border-radius: 99px; } body.gamed:not(.sport) #game div { display: none; } body.gamed:not(.sport) #game button { min-width: 104px; height: 60px; padding: 0 20px; border-radius: 99px; background: none; font-size: 15px; font-weight: 700; white-space: pre; } body.gamed:not(.sport) #game button::after { content: attr(data-more); } body:not(.sport):has(#kick:not([hidden])) #game { visibility: hidden; }
  body:not(.sailing) #sail-b { left: auto; right: ${SIDE}; bottom: ${FOOT(192)}; transform: none; height: 60px; border-radius: 99px; font-size: 15px; }
  #pitch { visibility: hidden; } #pitch:has(button[hidden]) { padding-right: 14px; }
  /* driving or riding: the Menu, the speed, and one button to change or get off */
  body.riding :is(#head, #clock, #when) { display: none; } body.riding #menu-b { left: ${L()}; } 
  body #race-go { top: ${TOP(52)}; }
  /* playing: its own card at the top, and its own buttons */
  ${GAME} :is(#head, #menu-b, #menu, #clock, #when, #way, #tips, #ride, #rides, #race-go, .sign), body:is(.sport, .racing, .sailing, .balled) #stop-t, ${GAME}:not(.balled) :is(#kick, #drop), body:is(.sport, .dared, .balled) #sail-b, body:is(.sailing, .dared, .balled) :is(#game, #run) { display: none !important; }
  body:is(.sport, .dared, .balled) :is(#game, #dare, #pitch) { top: ${TOP()} !important; }
  body.balled #pitch { visibility: visible; } body.balled #kick { right: ${SIDE}; bottom: ${FOOT(52)}; } body.balled #drop { right: ${SIDE}; bottom: ${FOOT(138)}; min-width: 104px; }
  body.dared #dare button { width: auto; padding: 0 14px; border-radius: 12px; background: #f6e3d8; }
  body:has(#cheer.on) #cry, body.balled #cry { top: ${TOP(66)}; } /* two things said at once are one over the other, and nothing said lies over the hoop */
  body.sport.board #cry { top: ${TOP(70)}; }
  body #race-hud { left: ${L()}; transform: none; gap: 10px; padding-right: 14px; } body #race-x { top: ${TOP(11)}; } #race-x [data-a=again], #race-x .w { display: none; } #race-x .q { display: inline; }
  body.sailing #sail-w { left: ${L()}; top: ${TOP()}; transform: none; } body.sailing #sail-b { left: auto; right: ${R()}; top: ${TOP(6)}; bottom: auto; transform: none; padding: 0 16px; font-size: 15px; }
}
@media (max-height: 430px) and (pointer: coarse) { #menu { width: min(640px, calc(100vw - 24px)); } #menu div { grid-template-columns: repeat(4, 1fr); } #menu button { font-size: 14px; padding: 4px 8px; } #menu h2 { margin: 5px 6px 3px; } #tips, body.riding #tips, body:has(#way:not([hidden])) #tips { top: ${TOP()}; max-width: min(calc(100vw - 390px), 440px); } #place, body.riding #place { top: ${TOP(2)}; } body #race-go { top: ${TOP()}; max-width: calc(100vw - 380px); } body.gamed:not(.sport) #game, body:not(.sailing) #sail-b { right: calc(142px + env(safe-area-inset-right)); bottom: ${FOOT(56)}; } }`;

export function makeMenu({ canvas, play = () => null }) {
  const st = document.createElement('style'); st.textContent = LOOKS; document.head.append(st);
  const B = $('menu-b'), M = $('menu'), dot = B.querySelector('i'); let seen = null, looked = false, had = '';
  const kept = () => { const p = play(); return p ? p.get('got', []).length + p.get('won', []).length : null; };
  const shut = (back) => { if (M.hidden) return; M.hidden = true; B.setAttribute('aria-expanded', false); if (back) back.focus({ preventScroll: true }); };
  // the lines: [the button it presses, or what it does, a small picture, the words, a number]
  const press = (id) => () => $(id).click(), about = () => { const n = $('whatson').querySelector('b'), on = $('sound').getAttribute('aria-pressed') === 'true'; return [['whatson', press('whatson'), '📅', 'What’s on', n && n.textContent], ['goto-b', press('goto-b'), '📍', 'Go to'], ['walks-b', press('walks-b'), '🥾', 'Routes'], ['play-b', press('play-b'), '🏆', 'Finds'], ['sound', press('sound'), on ? '🔊' : '🔇', on ? 'Sound is on' : 'Sound is off'], ['help', press('help'), '❔', 'About and help']].filter(([id]) => !$(id) ? false : !$(id).hidden); };
  const games = () => { const p = play(); const at = (l) => (ORDER.indexOf(l.id) + 1) || 99; return p && p.lines ? p.lines.filter((l) => l.start && l.id !== 'routes').sort((a, b) => at(a) - at(b)).map((l) => [l.id, () => p.begin(l.id), l.icon, l.name]) : []; };
  function open() { looked = true; seen = kept(); dot.hidden = true; $('when').hidden = true; for (const c of document.querySelectorAll('.side')) if (!c.hidden) { const x = c.querySelector('.x'); if (x) x.click(); } had = ''; fill(); M.hidden = false; M.scrollTop = 0; B.setAttribute('aria-expanded', true); }
  // what is in it now. The map goes on arriving after the first picture, so an open Menu is filled again when a line has come since
  function fill() { const A = about(), G = games(), all = [...A, ...G], now = all.map(([id, , , name, n]) => [id, name, n || ''].join()).join('|') + $('wx').textContent; if (now === had) return; had = now; const at = M.contains(document.activeElement) ? document.activeElement.dataset.for : null, top = M.scrollTop, row = ([id, , icon, name, n], i) => `<button data-i="${i}" data-for="${esc(id)}"><i aria-hidden="true">${esc(icon)}</i><span>${esc(name)}</span>${n ? `<b>${esc(n)}</b>` : ''}</button>`, w = $('wx');
    M.innerHTML = `<div>${A.map(row).join('')}</div>${G.length ? `<h2>Things to do</h2><div>${G.map((r, i) => row(r, i + A.length)).join('')}</div>` : ''}${w.hidden || !w.textContent ? '' : `<p>Weather: ${esc(w.textContent)}</p>`}`; for (const b of M.querySelectorAll('button')) b.onclick = () => { shut(canvas); all[b.dataset.i][1](); }; M.scrollTop = top; if (at) { const b = M.querySelector(`[data-for="${at}"]`); if (b) b.focus({ preventScroll: true }); } }
  B.onclick = (e) => { if (!M.hidden) return shut(canvas); open(); if (e.detail === 0) M.querySelector('button').focus(); /* opened from a keyboard */ };
  addEventListener('pointerdown', (e) => { if (!M.hidden && !M.contains(e.target) && !B.contains(e.target)) shut(); }, true); addEventListener('keydown', (e) => { if (e.code === 'Escape') shut(B); });
  // a dot when there is something you have not looked at: what is on today, or a new find
  setInterval(() => { if (!M.hidden) fill(); }, 700);
  setInterval(() => { const n = kept(); if (seen === null) seen = n; if (M.hidden) dot.hidden = !((!looked && $('whatson').querySelector('b')) || (n !== null && n > seen)); }, 2500);
  return { open, shut, get lines() { return [...about(), ...games()].map((r) => r[0]); } };
}
