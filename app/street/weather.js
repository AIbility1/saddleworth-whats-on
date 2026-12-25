// The real weather over the village, from the same forecast the main site uses (Open-Meteo): two days back, a week ahead.
import * as T from './lib/three.street.js';
const clamp = (v, a, b) => Math.min(b, Math.max(a, v)), F = 'weather_code,cloud_cover,precipitation,snowfall,visibility,wind_speed_10m,wind_direction_10m,temperature_2m';
const urlFor = ([la, lo]) => `https://api.open-meteo.com/v1/forecast?latitude=${la}&longitude=${lo}&current=${F}&hourly=${F},snow_depth&past_days=2&forecast_days=7&timeformat=unixtime&timezone=GMT`;
const NAME = (c, cloud) => (c >= 95 ? 'Thunder' : c >= 85 || (c >= 71 && c <= 77) ? 'Snow' : [65, 67, 82].includes(c) ? 'Heavy rain' : c >= 80 || c >= 61 ? 'Rain' : c >= 51 ? 'Drizzle' : c === 45 || c === 48 ? 'Fog' : cloud > 85 ? 'Overcast' : cloud > 45 ? 'Cloudy' : cloud > 15 ? 'Some cloud' : 'Clear');

export function makeWeather({ where, scene, cam, axis, onNews }) {
  let H = null, now = null, forced = null;
  const row = (o, i) => { const g = (k) => (i === undefined ? o[k] : o[k][i]); return { code: g('weather_code'), cloud: g('cloud_cover') ?? 50, rain: g('precipitation') || 0, snow: g('snowfall') || 0, vis: g('visibility'), wind: g('wind_speed_10m') || 0, dir: g('wind_direction_10m') || 0, temp: g('temperature_2m') }; };
  const load = () => fetch(urlFor(where)).then((r) => (r.ok ? r.json() : Promise.reject(r.status))).then((j) => { H = j.hourly; now = { t: j.current.time * 1000, ...row(j.current) }; onNews(); }).catch(() => { /* no forecast: the street keeps its usual sky */ });
  // null when the moment is outside the forecast
  function at(ms) {
    if (forced) return forced; if (!H) return null; const i = Math.round((ms / 1000 - H.time[0]) / 3600); if (i < 0 || i >= H.time.length || H.weather_code[i] === null) return null;
    const w = now && Math.abs(ms - now.t) < 30 * 6e4 ? { ...now } : row(H, i); let wet = 0; for (let k = 0; k < 9 && i - k >= 0; k++) wet += (H.precipitation[i - k] || 0) * Math.pow(.72, k); // rain of the last few hours dries slowly
    w.wet = clamp(.06 + wet * 1.3, 0, 1); w.lying = clamp((H.snow_depth[i] || 0) / .03, 0, 1); const c = w.code; w.snowing = (c >= 71 && c <= 77) || c === 85 || c === 86; w.raining = !w.snowing && c >= 51; w.fall = w.snowing ? clamp(.35 + w.snow * .5, 0, 1) : w.raining ? clamp(.18 + w.rain * .22, 0, 1) : 0; if (w.raining) w.wet = Math.max(w.wet, .8); w.name = NAME(c, w.cloud); return w; }

  // rain and snow: one cloud of streaks that travels with the camera
  const N = 2600, P = new Float32Array(N * 12), C = new Float32Array(N * 8), I = new Uint32Array(N * 6); for (let i = 0; i < N; i++) { const p = [Math.random(), Math.random(), Math.random()]; for (let k = 0; k < 4; k++) { P.set(p, i * 12 + k * 3); C.set([k & 1 ? 1 : -1, k > 1 ? 1 : 0], i * 8 + k * 2); } I.set([0, 1, 2, 1, 3, 2].map((v) => v + i * 4), i * 6); }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(P, 3)); g.setAttribute('uv', new T.BufferAttribute(C, 2)); g.setIndex(new T.BufferAttribute(I, 1));
  const U = { t: { value: 0 }, eye: { value: new T.Vector3() }, wind: { value: new T.Vector3() }, snow: { value: 0 }, lit: { value: new T.Color(1, 1, 1) } };
  const m = new T.Mesh(g, new T.ShaderMaterial({ uniforms: U, transparent: true, depthWrite: false, side: T.DoubleSide,
    vertexShader: `uniform float t,snow;uniform vec3 eye,wind;varying float a;varying vec2 c;void main(){vec3 B=vec3(26.,13.,26.);float sp=mix(8.5+position.x*2.,1.1+position.y*.5,snow);vec3 v=vec3(wind.x,-sp,wind.z);vec3 w=position*B+v*t;w.xz+=snow*.35*vec2(sin(t*1.3+position.x*40.),cos(t*1.1+position.z*40.));vec3 p=mod(w-eye,B)-B*.5+eye;p.y+=1.5;
      vec3 d=normalize(v),e=normalize(cameraPosition-p),s=normalize(cross(d,e));c=uv;float L=mix(.42,.03,snow),W=mix(.006,.02,snow);p+=s*uv.x*W+(snow>.5?normalize(cross(e,s)):d)*(uv.y-.5)*L;float r=length(p-cameraPosition);a=smoothstep(.5,1.4,r)*smoothstep(13.,7.,r);gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}`,
    fragmentShader: 'uniform vec3 lit;uniform float snow;varying float a;varying vec2 c;void main(){float k=snow>.5?.85*smoothstep(1.,.3,length(vec2(c.x,c.y*2.-1.))):.30*(1.-abs(c.x))*smoothstep(0.,.3,c.y)*1.7;gl_FragColor=vec4(lit,k*a);\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n}' }));
  m.frustumCulled = false; m.renderOrder = 5; m.visible = false; scene.add(m);
  function show(w, light) { m.visible = !!w && w.fall > 0; if (!m.visible) return; g.setDrawRange(0, Math.floor(N * w.fall) * 6); U.snow.value = w.snowing ? 1 : 0; const a = (w.dir + 180) * Math.PI / 180, k = w.wind / 3.6 * (w.snowing ? .35 : .3), e = Math.sin(a) * k, n = Math.cos(a) * k, [dv, nv] = axis; U.wind.value.set(e * dv[0] + n * dv[1], 0, e * nv[0] + n * nv[1]); U.lit.value.setRGB(...light); }
  load(); setInterval(load, 15 * 6e4);
  // which way the air is moving here, and how hard: a still day still stirs the leaves a little
  const breeze = (w) => { const s = w ? w.wind : 14, a = ((w ? w.dir : 236) + 180) * Math.PI / 180, e = Math.sin(a), n = Math.cos(a), [dv, nv] = axis; return [e * dv[0] + n * dv[1], e * nv[0] + n * nv[1], Math.min(1.7, .28 + s / 30)]; };
  return { breeze, at, show, frame: (t) => { U.t.value = t % 3600; U.eye.value.copy(cam.position); }, force: (code, o = {}) => { forced = code === null ? null : { code, cloud: code > 2 ? 100 : code * 30, rain: 0, snow: 0, vis: 20000, wind: 18, dir: 236, temp: 5, wet: 0, lying: 0, fall: 0, name: NAME(code, code > 2 ? 100 : code * 30), ...o }; onNews(); }, get loaded() { return !!H; } };
}
