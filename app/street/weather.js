// The real weather over the village, from the same forecast the main site uses (Open-Meteo, CC BY 4.0): three days back, a week ahead, and any earlier day from their record of past forecasts.
// climate.js turns it into wet roads, frost and sunshine; this file fetches it and draws the rain and snow.
import * as T from './lib/three.street.js';
import { OVER } from './look.js';
import { FIELDS, SLOW, makeRecord, blendNow, read, usual, nameOf } from './climate.js';
const clamp = (v, a, b) => Math.min(b, Math.max(a, v)), lerp = (a, b, t) => a + (b - a) * t, DAY = 864e5, iso = (ms) => new Date(ms).toISOString().slice(0, 10);
const ASK = ([la, lo]) => `latitude=${la}&longitude=${lo}&hourly=${[...FIELDS, ...SLOW]}&timeformat=unixtime&timezone=GMT`;
const RAIN = { 51: .2, 53: .5, 55: 1, 61: 1, 63: 2.5, 65: 6, 80: 1.5, 81: 3, 82: 7, 95: 5 }, SNOW = { 71: .4, 73: 1, 75: 2, 77: .3, 85: .8, 86: 2 };

export function makeWeather({ where, lat, lon, scene, cam, axis, U, onNews }) {
  let R = null, now = null, forced = null, timer = 0, asked = 0; const past = new Map(), get = (u) => fetch(u).then((r) => (r.ok ? r.json() : Promise.reject(r.status)));
  const load = () => get(`https://api.open-meteo.com/v1/forecast?${ASK(where)}&current=${FIELDS}&past_days=3&forecast_days=7`).then((j) => { R = makeRecord(j.hourly, { lat, lon }); const c = j.current || {}, k = 3600 / (c.interval || 3600); now = c.weather_code === undefined || c.weather_code === null ? null : { t: c.time * 1000, code: c.weather_code, cloud: c.cloud_cover, low: c.cloud_cover_low, mid: c.cloud_cover_mid, high: c.cloud_cover_high, rain: (c.precipitation || 0) * k, showers: (c.showers || 0) * k, snow: (c.snowfall || 0) * k, vis: c.visibility, wind: c.wind_speed_10m, gust: c.wind_gusts_10m, temp: c.temperature_2m, rh: c.relative_humidity_2m, dew: c.dew_point_2m, sfc: c.surface_temperature }; onNews(); }).catch(() => { /* no forecast: the street keeps its usual sky */ });
  // an earlier day this year: ask once the slider has come to rest, and remember the answer
  const recall = (ms) => { const day = Math.floor(ms / DAY); if (past.has(day)) return past.get(day); if (ms > Date.now() - 2 * DAY || ms < Date.UTC(2022, 0, 5) || asked > 40) return null; clearTimeout(timer); timer = setTimeout(() => { asked++; past.set(day, null); get(`https://historical-forecast-api.open-meteo.com/v1/forecast?${ASK(where)}&start_date=${iso((day - 3) * DAY)}&end_date=${iso((day + 1) * DAY)}`).then((j) => { past.set(day, makeRecord(j.hourly, { lat, lon })); onNews(); }).catch(() => { /* the usual sky */ }); }, 450); return null; };
  // null when nothing is known about the moment
  function at(ms) { if (forced) return forced; const w = R && R.at(ms); if (w) return read(now ? blendNow(w, now, ms) : w, ms); const r = recall(ms), v = r && r.at(ms); return v ? read(v, ms) : null; }
  const sky = (ms, win) => at(ms) || read(usual(ms, win), ms);

  // rain and snow: one cloud of streaks that travels with the camera
  const N = 2600, P = new Float32Array(N * 12), C = new Float32Array(N * 8), I = new Uint32Array(N * 6); for (let i = 0; i < N; i++) { const p = [Math.random(), Math.random(), Math.random()]; for (let k = 0; k < 4; k++) { P.set(p, i * 12 + k * 3); C.set([k & 1 ? 1 : -1, k > 1 ? 1 : 0], i * 8 + k * 2); } I.set([0, 1, 2, 1, 3, 2].map((v) => v + i * 4), i * 6); }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(P, 3)); g.setAttribute('uv', new T.BufferAttribute(C, 2)); g.setIndex(new T.BufferAttribute(I, 1));
  const V = { t: { value: 0 }, eye: { value: new T.Vector3() }, vel: { value: new T.Vector3(0, -8, 0) }, gone: { value: new T.Vector3() }, snow: { value: 0 }, size: { value: 1 }, lit: { value: new T.Color(1, 1, 1) } };
  const m = new T.Mesh(g, new T.ShaderMaterial({ uniforms: V, ...OVER, side: T.DoubleSide,
    vertexShader: `uniform float t,snow,size;uniform vec3 eye,vel,gone;varying float a;varying vec2 c;void main(){vec3 B=vec3(26.,13.,26.);float sp=1.+.25*position.x;vec3 v=vec3(vel.x,vel.y*sp,vel.z);vec3 w=position*B+vec3(gone.x,gone.y*sp,gone.z);w.xz+=snow*.35*vec2(sin(t*1.3+position.x*40.),cos(t*1.1+position.z*40.));vec3 p=mod(w-eye,B)-B*.5+eye;p.y+=1.5;
      vec3 d=normalize(v),e=normalize(cameraPosition-p),s=normalize(cross(d,e));c=uv;float L=mix(.10+.36*size,.03,snow),W=mix(.0035+.003*size,.016+.015*position.z,snow);p+=s*uv.x*W+(snow>.5?normalize(cross(e,s)):d)*(uv.y-.5)*L;float r=length(p-cameraPosition);a=smoothstep(.5,1.4,r)*smoothstep(13.,7.,r);gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}`,
    fragmentShader: 'uniform vec3 lit;uniform float snow;varying float a;varying vec2 c;void main(){float k=snow>.5?.85*smoothstep(1.,.3,length(vec2(c.x,c.y*2.-1.))):.30*(1.-abs(c.x))*smoothstep(0.,.3,c.y)*1.7;gl_FragColor=vec4(lit,k*a);\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n}' }));
  m.frustumCulled = false; m.renderOrder = 5; m.visible = false; scene.add(m);
  let want = 0, amount = 0, W = null, last = 0, blow = 0; const heading = (dir) => { const a = (dir + 180) * Math.PI / 180, e = Math.sin(a), n = Math.cos(a), [dv, nv] = axis; return [e * dv[0] + n * dv[1], e * nv[0] + n * nv[1]]; };
  const drops = () => { m.visible = amount > .01; g.setDrawRange(0, Math.floor(N * amount) * 6); U.uRain.value = W && !W.snowing ? amount : 0; };
  // jump: straight there, for a new time or the first picture; otherwise a shower builds up and dies away
  function show(w, light, jump) { W = w; want = w ? w.fall : 0; if (jump) { amount = want; } if (w && w.fall > 0) { V.snow.value = w.snowing ? 1 : 0; V.size.value = clamp(.15 + Math.sqrt(w.rain) * .42, .15, 1.2); } V.lit.value.setRGB(...light); push(0); drops(); }
  // the wind in the falling rain, gusts and all
  function push(dt) { if (!W) return; const k = (W.wind + (Math.max(W.gust || 0, W.wind) - W.wind) * blow) / 3.6 * (W.snowing ? .45 : .34), [x, z] = heading(W.dir), v = V.vel.value.set(x * k, W.snowing ? -1.3 : -(3.2 + 5.2 * Math.min(1, V.size.value)), z * k), o = V.gone.value; o.addScaledVector(v, dt); if (o.length() > 3e4) o.set(0, 0, 0); }
  // gusts: mostly quiet, now and then a push. 0 to 1, the same number for the rain, the trees and anyone who asks
  const lull = (t) => clamp(.5 + .42 * Math.sin(t * .23) * Math.sin(t * .071 + 2) + .3 * Math.sin(t * .61 + 1) * Math.sin(t * .17) + .16 * Math.sin(t * 1.9), 0, 1) ** 2;
  load(); setInterval(load, 15 * 6e4);
  // which way the air is moving here, and how hard: a still day still stirs the leaves a little
  const breeze = (w) => { const s = w ? w.wind : 14; return [...heading(w ? w.dir : 236), Math.min(1.7, .28 + s / 30)]; };
  return { breeze, at, sky, show, get gust() { return blow; }, frame: (t) => { const dt = clamp(t - last, 0, .1); last = t; V.t.value = t % 3600; V.eye.value.copy(cam.position); blow = lull(t % 3600); U.uWind.value.w = W ? blow * clamp((W.gust - W.wind) / 40, 0, 1) : 0; push(dt); if (amount !== want) { amount = Math.abs(want - amount) < .004 ? want : lerp(amount, want, 1 - Math.exp(-dt / 6)); drops(); } },
    force: (code, o = {}) => { if (code === null) forced = null; else { const cloud = o.cloud ?? (code > 2 ? 100 : code * 30), r = o.rain ?? RAIN[code] ?? 0, w = read({ code, cloud, low: o.low ?? (code > 2 ? cloud : cloud * .8), mid: o.mid ?? cloud * .5, high: o.high ?? 20, rain: r, showers: 0, snow: o.snow ?? SNOW[code] ?? 0, vis: 20000, wind: 18, gust: 30, dir: 236, temp: 5, rh: 80, dew: 2, sfc: 5, depth: o.lying ? o.lying * .03 : 0, kb: null, kt: null, film: r ? .4 : (o.wet || 0) * .32, pud: r ? 2 : o.wet > .5 ? 1.2 : 0, frost: o.frost || 0, road: o.lying || 0, ...o }, 27e4); forced = { ...w, ...o }; if (!o.name) forced.name = nameOf(forced); } onNews(); }, get loaded() { return !!R; } };
}
