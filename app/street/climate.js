// What the weather record means for a street: how much sun gets through, how wet the ground still is, whether frost has settled, how far
// you can see, and where the sun and moon stand. Sums only, no drawing, so it can be checked from the command line:
// node scripts/street/test-climate.mjs
export const clamp = (v, a, b) => Math.min(b, Math.max(a, v)), lerp = (a, b, t) => a + (b - a) * t, ss = (a, b, v) => { const t = clamp((v - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
const RAD = Math.PI / 180, HOUR = 36e5;
// everything asked of the forecast. The two services (the forecast, and past days) use the same names
export const FIELDS = ['weather_code', 'cloud_cover', 'cloud_cover_low', 'cloud_cover_mid', 'cloud_cover_high', 'precipitation', 'showers', 'snowfall', 'visibility', 'wind_speed_10m', 'wind_direction_10m', 'wind_gusts_10m', 'temperature_2m', 'relative_humidity_2m', 'dew_point_2m', 'direct_normal_irradiance_instant', 'diffuse_radiation_instant', 'shortwave_radiation_instant', 'surface_temperature'];
export const SLOW = ['snow_depth', 'et0_fao_evapotranspiration']; // hourly only

// ---------- the sky's clockwork (standard almanac formulas; the moon is good to about a third of a degree)
const days = (ms) => ms / 864e5 + 2440587.5 - 2451545, sid = (d, lon) => ((((18.697374558 + 24.06570982441908 * d) % 24) + 24) % 24) * 15 + lon; // degrees
const tilt = (d) => (23.439 - 36e-8 * d) * RAD;
const stand = (ra, de, d, lat, lon) => { const H = sid(d, lon) * RAD - ra; return { el: Math.asin(Math.sin(lat) * Math.sin(de) + Math.cos(lat) * Math.cos(de) * Math.cos(H)), az: Math.atan2(-Math.sin(H), Math.tan(de) * Math.cos(lat) - Math.sin(lat) * Math.cos(H)) }; };
const sunLon = (d) => { const g = (357.529 + .98560028 * d) * RAD; return (280.459 + .98564736 * d + 1.915 * Math.sin(g) + .02 * Math.sin(2 * g)) * RAD; };
export const sunAt = (ms, lat, lon) => { const d = days(ms), L = sunLon(d), e = tilt(d); return stand(Math.atan2(Math.cos(e) * Math.sin(L), Math.cos(L)), Math.asin(Math.sin(e) * Math.sin(L)), d, lat, lon); };
export function moonAt(ms, lat, lon) { const d = days(ms), S = (v) => Math.sin(v * RAD), e = tilt(d), L0 = 218.316 + 13.176396 * d, M = 134.963 + 13.064993 * d, F = 93.272 + 13.22935 * d, Ms = 357.529 + .98560028 * d, D = 297.85 + 12.190749 * d;
  const l = (L0 + 6.289 * S(M) + 1.274 * S(2 * D - M) + .658 * S(2 * D) + .214 * S(2 * M) - .186 * S(Ms) - .114 * S(2 * F) + .059 * S(2 * D - 2 * M) + .057 * S(2 * D - Ms - M)) * RAD, b = (5.128 * S(F) + .281 * S(M + F) + .278 * S(M - F) + .173 * S(2 * D - F)) * RAD;
  const p = stand(Math.atan2(Math.sin(l) * Math.cos(e) - Math.tan(b) * Math.sin(e), Math.cos(l)), Math.asin(Math.sin(b) * Math.cos(e) + Math.cos(b) * Math.sin(e) * Math.sin(l)), d, lat, lon); p.el -= .95 * RAD * Math.cos(p.el); // seen from the ground, not the middle of the Earth
  p.lit = (1 - Math.cos(b) * Math.cos(l - sunLon(d))) / 2; return p; }
export const starTurn = (ms, lon) => sid(days(ms), lon) * RAD;

// ---------- sunshine: what a cloudless sky would give, so the record can be read as "how much of that arrived"
export const clearSun = (el) => { const s = Math.sin(Math.max(el, .5 * RAD)), am = 1 / (s + .50572 * Math.pow(el / RAD + 6.07995, -1.6364)); return 1353 * Math.pow(.7, Math.pow(am, .678)); };
const clearAll = (el) => clearSun(el) * Math.sin(el) * 1.13 + 12;
// with no reading (night, or no record) cloud alone says how bright the sky is
const dullness = (o, high, fall) => clamp(1 - .74 * Math.pow(o, 2.6) - .10 * high * (1 - o) - .10 * fall, .1, 1);

// ---------- one stretch of record, hour by hour, with what the ground remembers
export function makeRecord(h, { lat, lon }) {
  const T0 = h.time[0] * 1000, n = h.time.length, g = (k, i, d = 0) => (h[k] && h[k][i] !== null && h[k][i] !== undefined ? h[k][i] : d), film = new Float32Array(n), pud = new Float32Array(n), frost = new Float32Array(n), road = new Float32Array(n);
  // the depth of lying snow sometimes climbs while the hour is still called rain: near freezing, trust the ground
  const fell = (i) => Math.max(g('snowfall', i), i && g('temperature_2m', i, 9) < 2 && g('snow_depth', i) - g('snow_depth', i - 1) > .004 ? Math.min(3, (g('snow_depth', i) - g('snow_depth', i - 1)) * 60) : 0), flakes = Array.from({ length: n }, (_, i) => fell(i));
  let f = .1, p = .3, r = 0, c = 0; for (let i = 0; i < n; i++) {
    const snow = fell(i), t = g('temperature_2m', i, 6), sfc = g('surface_temperature', i, t), dew = g('dew_point_2m', i, t - 2), rh = g('relative_humidity_2m', i, 80), wind = g('wind_speed_10m', i, 10), sun = g('direct_normal_irradiance_instant', i), low = g('cloud_cover_low', i, 50), dp = i ? Math.max(0, g('snow_depth', i - 1) - g('snow_depth', i)) : 0;
    const rain = Math.max(0, g('precipitation', i) - snow * 1.4) + (dp && t > 0 ? .35 : 0); // 1 cm of snow is about 1.4 mm of water; melting snow wets the ground too
    // a skin of water that goes in hours, and hollows that take most of a day
    const dry = rh > 97 ? 0 : g('et0_fao_evapotranspiration', i) * 1.2 + sun / 1000 * .25 + .0012 * wind * (1 - rh / 100); f = Math.min(.6, f + rain) - dry - .03; p = Math.min(3, p + rain * .8) - dry * .6 - .05; if (rh > 96 && f < .1) f = .1; f = Math.max(0, f); p = Math.max(0, p); film[i] = f; pud[i] = p;
    // frost settles from still, clear, damp air on to ground below freezing, and goes once the ground is above it or the sun is on it
    if (sfc < -.3 && rain < .1) c = Math.min(1, c + (low < 50 ? .11 : .04) * (wind < 16 ? 1 : .4) * clamp(.4 + (dew - sfc) * .35, 0, 1.4)); if (sfc > .2) c -= .4 * sfc; if (sun > 60) c -= sun / 1000 * .5; if (rain > .1 && t > .5) c -= .5; c = clamp(c, 0, 1); frost[i] = c;
    r = clamp(r * (snow > .05 ? .95 : t < -3 ? .8 : t < 1 ? .6 : .35) + snow * .8, 0, 1); road[i] = r; } // traffic and grit clear a road well before the verges
  const mix = (a, x) => { const i = clamp(Math.floor(x), 0, n - 2), t = clamp(x - i, 0, 1), v = a[i], w = a[i + 1]; return v === null || v === undefined ? (w ?? 0) : w === null || w === undefined ? v : v + (w - v) * t; };
  const share = (k, clear) => { const a = new Array(n).fill(null); for (let i = 0; i < n; i++) { const e = sunAt(T0 + i * HOUR, lat, lon).el; if (e > 3 * RAD && h[k] && h[k][i] !== null) a[i] = clamp(h[k][i] / clear(e), 0, 1.15); } return a; };
  const kb = share('direct_normal_irradiance_instant', clearSun), kt = share('shortwave_radiation_instant', clearAll);
  return { from: T0, to: T0 + (n - 1) * HOUR, at(ms) { const x = (ms - T0) / HOUR; if (x < 0 || x > n - 1) return null; const i = Math.round(x), up = Math.min(n - 1, Math.ceil(x)); if (h.weather_code[i] === null || h.weather_code[i] === undefined) return null;
    const m = (k, d = 0) => (h[k] ? mix(h[k], x) : d), a = h.wind_direction_10m, i0 = Math.floor(x), t = x - i0, d0 = (a[i0] || 0) * RAD, d1 = (a[Math.min(n - 1, i0 + 1)] || 0) * RAD;
    // rain and snow are totals for the hour before each reading; ease from one hour's rate to the next
    const next = Math.min(n - 1, up + 1), e = ss(.82, 1, t), rate = (k) => lerp(g(k, up), g(k, next), e);
    const near = (q) => { const u = q[i0], v = q[Math.min(n - 1, i0 + 1)]; return u === null ? v : v === null ? u : lerp(u, v, t); };
    return { code: h.weather_code[i], cloud: m('cloud_cover', 50), low: m('cloud_cover_low', m('cloud_cover', 50)), mid: m('cloud_cover_mid'), high: m('cloud_cover_high'), rain: rate('precipitation'), showers: rate('showers'), snow: lerp(flakes[up], flakes[next], e), vis: Math.exp(lerp(Math.log(Math.max(40, g('visibility', i0, 20000))), Math.log(Math.max(40, g('visibility', Math.min(n - 1, i0 + 1), 20000))), t)),
      wind: m('wind_speed_10m'), gust: m('wind_gusts_10m'), dir: ((Math.atan2(lerp(Math.sin(d0), Math.sin(d1), t), lerp(Math.cos(d0), Math.cos(d1), t)) / RAD) + 360) % 360, temp: m('temperature_2m'), rh: m('relative_humidity_2m', 80), dew: m('dew_point_2m', 2), sfc: m('surface_temperature', m('temperature_2m')), depth: m('snow_depth'),
      kb: near(kb), kt: near(kt), film: mix(film, x), pud: mix(pud, x), frost: mix(frost, x), road: mix(road, x) }; } }; }

// the reading for this very minute, eased in and out of the hourly record on either side of it
export function blendNow(w, c, ms) { const gap = Math.abs(ms - c.t) / 6e4, k = Math.exp(-gap / 45); if (k < .05) return w; const o = { ...w }; for (const q of ['cloud', 'low', 'mid', 'high', 'rain', 'showers', 'snow', 'wind', 'gust', 'temp', 'rh', 'dew', 'sfc']) if (c[q] !== null && c[q] !== undefined) o[q] = lerp(w[q], c[q], k); if (c.vis) o.vis = Math.exp(lerp(Math.log(Math.max(40, w.vis)), Math.log(Math.max(40, c.vis)), k)); if (gap < 25) o.code = c.code; return o; }

// a slow wave between 0 and 1, the same for everyone at the same moment
const hash = (n) => { const s = Math.sin(n * 127.1) * 43758.5453; return s - Math.floor(s); }, wave = (x) => { const i = Math.floor(x), f = x - i; return lerp(hash(i), hash(i + 1), f * f * (3 - 2 * f)); };

// ---------- from a reading to what the street needs
export function read(w, ms) {
  const c = w.code, low = clamp(w.low / 100, 0, 1), mid = clamp(w.mid / 100, 0, 1), high = clamp(w.high / 100, 0, 1), over = 1 - (1 - low) * (1 - .85 * mid);
  const coded = (c >= 71 && c <= 77) || c === 85 || c === 86; w.snowing = coded || (w.snow > .05 && w.temp < 2.5); w.sleet = w.snowing && !coded && c >= 51 && w.temp > .5; w.raining = !w.snowing && c >= 51; w.wetRate = w.rain;
  // showers come and go inside the hour; the hour's total stays the same
  w.showery = (c >= 80 && c <= 82) || c === 85 || c === 86 || (w.showers > .1 && w.showers > .5 * w.rain && w.showers < w.rain + .2); const pass = w.showery ? ss(.42, .62, wave(ms / 54e4)) * 1.7 : 1;
  w.fall = w.snowing ? clamp(.35 + w.snow * .5, 0, 1) * Math.min(1, pass) : w.raining ? clamp((.14 + Math.sqrt(w.rain) * .34) * pass, 0, 1) : 0;
  w.low1 = low; w.mid1 = mid; w.high1 = high; w.over = over; w.bright = w.kt ?? dullness(over, high, w.fall); w.sunny = w.kb ?? clamp((1 - over) * (1 - .45 * high), 0, 1);
  w.wet = clamp(Math.max(w.film / .32, w.snowing ? 0 : .85 * ss(0, .25, w.rain)), 0, 1); w.pool = clamp(w.pud / 1.7, 0, 1); w.lying = clamp(w.depth / .03, 0, 1); w.tyres = clamp(Math.min(w.lying, w.road), 0, 1); w.frost = clamp(w.frost, 0, 1) * (1 - w.lying * .5);
  // mist lies in the valley on still, clear, damp nights and mornings, when the air is all but at its dew point
  w.mist = ss(1.6, .3, w.temp - w.dew) * ss(13, 5, w.wind) * ss(.85, .35, low) * (w.rain > .1 ? 0 : 1); w.name = nameOf(w); return w; }
export function nameOf(w) { const c = w.code, r = w.wetRate ?? w.rain; if (c >= 95) return 'Thunder'; if (w.snowing) return w.sleet ? 'Sleet' : w.showery ? 'Snow showers' : 'Snow'; if (c === 56 || c === 57 || c === 66 || c === 67) return 'Freezing rain';
  if (c >= 80) return r > 4 ? 'Heavy showers' : 'Showers'; if (c >= 51) return w.vis < 1000 && r < .3 ? 'Fog and drizzle' : c === 65 || r > 4 ? 'Heavy rain' : c >= 61 || r > 1 ? 'Rain' : 'Drizzle'; if (c === 45 || c === 48 || w.vis < 1000) return 'Fog'; if (w.vis < 2500 && w.rh > 92) return 'Misty';
  const day = w.kb !== null && w.kb !== undefined, sun = day ? w.kb : 0; // a white sky with the sun coming through it is not an overcast one
  if (w.over > .85) return sun > .35 ? 'Bright, cloudy' : 'Overcast'; if (w.over > .5) return sun > .3 ? 'Sun and cloud' : 'Cloudy'; if (w.high1 > .6) return sun > .3 ? 'Hazy sun' : 'High cloud'; if (w.over > .15) return sun > .4 ? 'Sunny spells' : 'Some cloud'; return sun > .4 ? 'Sunny' : 'Clear'; }

// with no record at all: an ordinary day for the time of year. Nothing is claimed about it on the page
export function usual(ms, win) { const day = Math.floor(ms / 864e5); return { usual: true, code: 1, cloud: 35, low: 14 + 24 * hash(day), mid: 14 * hash(day + 9), high: 40 * hash(day + 5), rain: 0, showers: 0, snow: 0, vis: 24000, wind: 14, gust: 24, dir: 236, temp: null, rh: 78, dew: 3, sfc: 8, depth: 0, kb: null, kt: null, film: .26 * ss(.2, .8, win), pud: .9 * ss(.25, .85, win), frost: 0, road: 0, snowing: false, sleet: false, raining: false, showery: false, fall: 0 }; }

// ---------- the northern lights. Made up, not a forecast: eight evenings a year, drawn by lot from the date alone, so that they are the same for everybody. aurora.js draws them, and is fetched on those evenings only.
// tickets in the draw for an evening in each half of each month: most near the equinoxes, a few in winter, none in the light nights. Whole numbers only, so that every browser draws the same
const TICKETS = [1, 1, 1, 2, 4, 5, 5, 2, 0, 0, 0, 0, 0, 0, 0, 1, 3, 5, 5, 3, 1, 1, 1, 1], drawn = new Map();
export function northern(year) { if (drawn.has(year)) return drawn.get(year); const hat = [], out = []; for (let i = 0; i < 366; i++) { const t = new Date(Date.UTC(year, 0, 1 + i)), m = t.getUTCMonth(), d = t.getUTCDate(); if (t.getUTCFullYear() === year) for (let k = TICKETS[m * 2 + (d > 15 ? 1 : 0)]; k > 0; k--) hat.push([i, m + 1, d]); }
  let s = Math.imul(year, 2654435761) >>> 0; const lot = (n) => { s = (Math.imul(s, 1664525) + 1013904223) >>> 0; return ((s ^ (s >>> 15)) >>> 3) % n; }; let great = 1 + lot(2); // one or two great ones, near an equinox
  while (out.length < 8) { const [i, month, day] = hat[lot(hat.length)]; if (out.some((o) => Math.abs(o.i - i) < 4)) continue; out.push({ i, month, day, seed: lot(1e6), great: [3, 4, 9, 10].includes(month) && great-- > 0 }); } out.sort((a, b) => a.i - b.i); drawn.set(year, out); return out; }
// the evening a UK date and time belongs to, if it has them: up to two in the morning counts as the night before
export function northernAt({ year, month, day, hour }) { if (hour >= 2 && hour < 20) return null; const e = new Date(Date.UTC(year, month - 1, day - (hour < 2 ? 1 : 0))), m = e.getUTCMonth() + 1, d = e.getUTCDate(); return northern(e.getUTCFullYear()).find((o) => o.month === m && o.day === d) || null; }
