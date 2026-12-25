// Who is open, worked out from the opening hours text in the site's own data.
// Usual hours: "Mo-Th 12:00-24:00; Fr-Sa 12:00-00:30; Su off". Dated hours beat them: "26 Dec closed; 27-30 Dec 12:00-23:00;
// 31 Dec & 1 Jan from 13:00", or "closed until Sa 2 Jan". After "Last food orders" or "Booking times" only the start of a day is known.
const DAYS = ['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'], LONG = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'], MON = '(?:' + MONTHS.join('|') + ')', D = `\\d{1,2}(?:\\s*[-–]\\s*\\d{1,2})?\\s+${MON}`, DATED = new RegExp(`^\\s*(?:[^;:]*:\\s*)?(${D}(?:\\s*(?:,|&)\\s*${D})*)\\s+(.*)$`);
const DAY = 864e5, day0 = (md) => Date.UTC(2026, +md.slice(0, 2) - 1, +md.slice(3)), mdOf = (t) => new Date(t).toISOString().slice(5, 10);
const hm = (t) => { const m = /^(\d{1,2})[:.](\d\d)$/.exec(t); return m ? +m[1] + +m[2] / 60 : null; };
export const clock = (h) => { h = ((h % 24) + 24) % 24; const m = Math.round(h % 1 * 60), H = Math.floor(h); if (!m && H === 0) return 'midnight'; if (!m && H === 12) return 'noon'; return `${H % 12 || 12}${m ? ':' + String(m).padStart(2, '0') : ''}${H < 12 ? 'am' : 'pm'}`; };

const spansOf = (s, startOnly) => {
  const out = [...s.matchAll(/(\d{1,2}[:.]\d\d)\s*[-–]\s*(\d{1,2}[:.]\d\d)/g)].map((x) => { const a = hm(x[1]); let b = hm(x[2]); if (b <= a) b += 24; return [a, startOnly ? null : b]; }), from = /from\s+(\d{1,2}[:.]\d\d)/.exec(s);
  if (from) out.push([hm(from[1]), null]); return out;
};
const parts = (s) => s.replace(/\([^)]*\)/g, '').split(';');

export function parseHours(s) {
  if (!s || /temporarily closed|^library:/i.test(s)) return null; /* a library's hours are not the theatre's */ const week = Array(7).fill(null); let any = false;
  for (const part of parts(s)) {
    const m = /^\s*(?:[A-Z][a-z]+:\s*)?((?:Mo|Tu|We|Th|Fr|Sa|Su)(?:\s*[-,]\s*(?:Mo|Tu|We|Th|Fr|Sa|Su))*)\s+(.*)$/.exec(part); if (!m) continue; const days = [];
    for (const r of m[1].split(',')) { const [a, b] = r.trim().split(/\s*-\s*/).map((d) => DAYS.indexOf(d)); for (let d = a, n = 0; n < 7; n++, d = (d + 1) % 7) { days.push(d); if (b === undefined || d === b) break; } }
    const spans = spansOf(m[2]); if (!spans.length && !/off|closed/i.test(m[2])) continue; any = true; for (const d of days) week[d] = spans;
  }
  return any ? week : null;
}
// the dated parts, as { 'MM-DD': spans }, an empty list meaning shut
export function parseDated(s) {
  const out = {}; if (!s || /^library:/i.test(s)) return out; let start = false;
  for (const part of parts(s)) {
    if (/last food orders|booking times/i.test(part)) start = true;
    const m = DATED.exec(part); if (!m) continue; const spans = spansOf(m[2], start || /\bfood\b/i.test(m[2])); if (!spans.length && !/closed/i.test(m[2])) continue;
    for (const r of m[1].split(/\s*(?:,|&)\s*/)) { const q = new RegExp(`(\\d{1,2})(?:\\s*[-–]\\s*(\\d{1,2}))?\\s+(${MON})`).exec(r), mo = String(MONTHS.indexOf(q[3]) + 1).padStart(2, '0'); for (let d = +q[1]; d <= +(q[2] || q[1]); d++) out[mo + '-' + String(d).padStart(2, '0')] = spans; }
  }
  // "closed until Sa 2 Jan": shut for the fortnight before it
  const u = new RegExp(`closed until\\s+(?:(?:${DAYS.join('|')})\\s+)?(\\d{1,2})\\s+(${MON})`, 'i').exec(s); if (u) { const t = Date.UTC(2026, MONTHS.indexOf(u[2]), +u[1]); for (let i = 1; i <= 14; i++) out[mdOf(t - i * DAY)] = []; }
  return out;
}

// state: open | closed | unknown. A place that only lists an opening time is taken to be open until 11pm.
export function status(hours, dow, hr, md) {
  md = md && md.split('-').map((n) => n.padStart(2, '0')).join('-'); // the street says 1-1 for New Year's Day
  if (/temporarily closed/i.test(hours || '')) return { state: 'closed', text: 'Closed for now' };
  const w = parseHours(hours), X = parseDated(hours), none = !w && !(md && X[md]); if (none) return { state: 'unknown', text: 'Hours not listed' };
  if (md === '12-25') return /closed christmas/i.test(hours) || X[md] && !X[md].length ? { state: 'closed', text: 'Closed for Christmas Day' } : { state: 'unknown', text: 'Christmas Day hours not listed' };
  if (md === '12-28' && !X[md] && /open bank holidays/i.test(hours)) return { state: 'unknown', text: 'Open bank holidays, times not listed' };
  const on = (i) => { const k = md && mdOf(day0(md) + i * DAY); return (k && X[k]) || (w && k !== '12-25' ? w[(dow + i + 7) % 7] : null) || []; };
  const y = on(-1).find(([, b]) => b && b > 24 && hr < b - 24); if (y) return { state: 'open', text: `Open until ${clock(y[1])}` };
  const now = on(0).find(([a, b]) => hr >= a && hr < (b ?? 23)); if (now) return { state: 'open', text: now[1] ? `Open until ${clock(now[1])}` : `Open from ${clock(now[0])}` };
  const later = on(0).find(([a]) => a > hr); if (later) return { state: 'closed', text: `Closed, opens at ${clock(later[0])}` };
  for (let i = 1; i < 8; i++) { const s = on(i); if (s.length) return { state: 'closed', text: `Closed, opens ${i === 1 ? 'tomorrow' : LONG[(dow + i) % 7]} at ${clock(s[0][0])}` }; }
  return { state: 'closed', text: 'Closed' };
}
