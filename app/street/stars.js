// The night sky as it really stands over the village at the date and time shown: 1,609 real stars with their own brightness and colour, the four planets the eye picks out, and the Milky Way on a dark moor.
// In a drawn look they are laid over that look's own sky, behind its clouds (finishAs in styles.js); in the plain one they work out the clouds for themselves.
// The stars come from data/stars.gz, fetched the first time it gets dark. Near street lamps, or with a bright moon up, only the brighter ones show.
import * as T from './lib/three.street.js';
import { LUMPS, lumps } from './air.js';
import { clamp, lerp, ss, starTurn } from './climate.js';
import { readStars, planets } from './heavens.js';
import { makeMoon, SIZE } from './moon.js';
const PL = 4, DARK = 5.4, LIT = 3.9, FULL = 3.9; // the faintest to be seen from a moor, under the lamps, and with a full moon high up
export function makeStars({ lat, lon, axis, SU, drawn = false, dir = 'data/' }) {
  const [dv, nv] = axis, f = (v) => v.toFixed(5), U = { turn: { value: 0 }, px: { value: 1 }, lim: { value: DARK }, way: { value: 0 }, uNse: { value: lumps } }; for (const k of ['uT', 'night', 'cut', 'full', 'drift', 'drift2', 'cover', 'haze', 'moonD', 'moonK', 'sunD']) U[k] = SU[k];
  const SKY = `uniform float turn,night,haze;uniform vec3 cut,full,cover,moonD;uniform vec4 drift;uniform vec2 drift2;${LUMPS}
    vec3 stand(vec2 p){float H=turn-p.x,sd=sin(p.y),cd=cos(p.y);vec2 q=vec2(-cd*sin(H),sd*${f(Math.cos(lat))}-cd*cos(H)*${f(Math.sin(lat))});return vec3(dot(q,vec2(${f(dv[0])},${f(dv[1])})),sd*${f(Math.sin(lat))}+cd*cos(H)*${f(Math.cos(lat))},dot(q,vec2(${f(nv[0])},${f(nv[1])})));}
    // what is left of the light after the cloud, the haze and the thick air low down
    float through(vec3 v){${drawn ? 'return 1.;' : ''}float h=max(v.y,0.),k=1.-max(smoothstep(cut.x-.05,cut.x+.05,heap(v.xz/(h+.13)*.62-drift.xy,4)),full.x);k*=1.-max(smoothstep(cut.y-.05,cut.y+.05,flock(v.xz/(h+.2)*1.5-drift.zw)),full.y);return k*(1.-.8*cover.z);}
    float clear(vec3 v){float h=max(v.y,0.);return night*through(v)*smoothstep(.01,.26,h)*exp(-haze/max(h,.06));}`;
  const END = '\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n}', add = (o) => new T.ShaderMaterial({ uniforms: U, depthTest: false, depthWrite: false, blending: T.AdditiveBlending, ...o }), lay = (m) => { m.frustumCulled = false; m.renderOrder = -9; m.raycast = () => {}; m.visible = false; return m; };
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(new Float32Array(3), 3)); g.setAttribute('uv', new T.BufferAttribute(new Float32Array(2), 2));
  const mesh = new T.Group(), dots = lay(new T.Points(g, add({
    vertexShader: `uniform float px,uT,lim;varying vec3 c;varying float big;${SKY}
    void main(){vec3 v=stand(position.xy);float m=position.z,h=max(v.y,0.),seen=clear(v)*smoothstep(lim+.15,lim-.75,m)*step(dot(v,moonD),${f(Math.cos(SIZE))});float tw=1.+.3*(1.-h)*sin(uT*(4.+uv.y*5.)+uv.y*90.);
      vec3 hue=uv.x<.4?mix(vec3(.62,.77,1.),vec3(1.,.97,.92),uv.x*2.5):mix(vec3(1.,.97,.92),vec3(1.,.58,.30),(uv.x-.4)*1.67);c=hue*min(.20*pow(1.9,5.-m),1.1)*seen*tw;big=smoothstep(2.2,-.5,m);
      gl_PointSize=px*(1.6+.43*pow(max(5.2-m,0.),1.45))*(1.+.8*big);gl_Position=(v.y<0.||seen<.01)?vec4(2.,2.,2.,1.):projectionMatrix*vec4(mat3(viewMatrix)*v,1.);}`,
    fragmentShader: 'varying vec3 c;varying float big;void main(){float r=length(gl_PointCoord-.5)*2.,R=r*(1.+.8*big);gl_FragColor=vec4(c*(smoothstep(1.,.45,R)+.14*big*(1.-r)*(1.-r)),1.);' + END })));
  // the Milky Way: a soft band along the plane of our galaxy, brightest from the Swan down to the south, split by its dark lane, thin in winter
  const way = lay(new T.Mesh(new T.BufferGeometry(), add({ side: T.DoubleSide, vertexShader: `uniform float way;attribute float glow;varying float a;${SKY}\nvoid main(){vec3 v=stand(position.xy);a=glow*way*clear(v);gl_Position=v.y<-.2?vec4(2.,2.,2.,1.):projectionMatrix*vec4(mat3(viewMatrix)*v,1.);}`,
    fragmentShader: 'varying float a;void main(){float n=fract(sin(dot(gl_FragCoord.xy,vec2(12.9898,78.233)))*43758.5453)-.5;gl_FragColor=vec4(max(vec3(0.),vec3(.42,.62,1.)*a*(1.+.10*n)),1.);' + END })));
  { const A = 180, B = 16, R = Math.PI / 180, P = [], G = [], I = [], gp = [192.86 * R, 27.13 * R], bump = (l, at, w) => { const d = ((l - at + 540) % 360) - 180; return Math.exp(-d * d / w / w); }; let s = 5; const rnd = Array.from({ length: 400 }, () => (s = (s * 16807) % 2147483647) / 2147483647), soft = (x, k, o) => { const i = Math.floor(x), t = x - i, q = t * t * (3 - 2 * t), at = (j) => rnd[(j % k) + o]; return at(i) * (1 - q) + at(i + 1) * q; };
    for (let i = 0; i <= A; i++) for (let j = 0; j <= B; j++) { const l = i * 2, b = (j / B * 2 - 1) * 16, sd = Math.sin(gp[1]) * Math.sin(b * R) + Math.cos(gp[1]) * Math.cos(b * R) * Math.cos((122.93 - l) * R), ra = gp[0] + Math.atan2(Math.cos(b * R) * Math.sin((122.93 - l) * R), Math.cos(gp[1]) * Math.sin(b * R) - Math.sin(gp[1]) * Math.cos(b * R) * Math.cos((122.93 - l) * R)); P.push(ra, Math.asin(sd), 0);
      const wide = 5.5 + 2.5 * bump(l, 20, 60), mid = 2 * (soft(l / 12, 30, 0) - .5), lane = .8 * Math.max(bump(l, 45, 32), 0) * Math.exp(-(((b - 1.5 - 3 * (soft(l / 8, 45, 40) - .5)) / 2) ** 2)); G.push((.34 + .55 * bump(l, 75, 24) + .6 * bump(l, 25, 35) + .18 * bump(l, 125, 25)) * (.75 + .5 * soft(l / 6, 60, 100)) * Math.exp(-(((b - mid) / wide) ** 2)) * (1 - lane) * ss(16, 12, Math.abs(b))); if (i < A && j < B) { const a = i * (B + 1) + j; I.push(a, a + 1, a + B + 1, a + 1, a + B + 2, a + B + 1); } }
    way.geometry.setAttribute('position', new T.BufferAttribute(new Float32Array(P), 3)); way.geometry.setAttribute('glow', new T.BufferAttribute(new Float32Array(G), 1)); way.geometry.setIndex(I); }
  const ball = lay(makeMoon({ pole: [Math.cos(lat) * dv[1], Math.sin(lat), Math.cos(lat) * nv[1]], U, sky: SKY, end: END })); mesh.add(way, dots, ball);
  let all = null, asked = -1e9, lamp = null, lit = 0, moon = 0, dark = false, next = 0, seen = 0; const at = { x: 0, z: 0 };
  const load = async () => { asked = performance.now(); try { const r = await fetch(dir + 'stars.gz'); if (!r.ok) throw r.status; const b = await r.arrayBuffer(), h = new Uint8Array(b, 0, 2); all = readStars(h[0] === 31 && h[1] === 139 ? await new Response(new Response(b).body.pipeThrough(new DecompressionStream('gzip'))).arrayBuffer() : b, PL); g.setAttribute('position', new T.BufferAttribute(all.P, 3)); g.setAttribute('uv', new T.BufferAttribute(all.C, 2)); wander(seen); show(); } catch (e) { all = null; /* no stars tonight: asked for again in a minute */ } };
  const wander = (ms) => { if (!all) return; planets(ms).forEach((p, i) => { all.P.set([p.ra, p.de, p.mag], i * 3); all.C.set([p.hue, 0], i * 2); }); g.attributes.position.needsUpdate = g.attributes.uv.needsUpdate = true; };
  const show = () => { dots.visible = dark && !!all; const l = U.lim.value = Math.min(lerp(DARK, LIT, lit), lerp(DARK, FULL, moon)); way.visible = dark && (U.way.value = .028 * ss(4.9, 5.35, l)) > .001; if (!all) return; let n = all.n; while (n > 50 && all.P[(n + PL) * 3 - 1] > l + .15) n -= 8; g.setDrawRange(0, n + PL); };
  // how lit the place is: lamps within about 40 metres of the eye
  const look = () => { if (!lamp) return lit; let v = 0; for (const [x, z] of [[0, 0], [14, 0], [-14, 0], [0, 14], [0, -14], [24, 24], [-24, 24], [24, -24], [-24, -24]]) v += lamp(at.x + x, at.z + z); return clamp(v / 9 * 3, 0, 1); };
  return { mesh, U, lamps: (fn) => { lamp = fn; lit = look(); show(); }, get lim() { return U.lim.value; },
    set(ms, night, moonlight, px, eye) { at.x = eye.x; at.z = eye.z; U.turn.value = starTurn(ms, lon); U.px.value = px; moon = Math.pow(moonlight, .7); dark = night > .005; if (dark && !all && performance.now() - asked > 6e4) load(); if (dark && Math.abs(ms - seen) > 6e5) { seen = ms; wander(ms); } lit = look(); ball.visible = SU.moonD.value.y > -.03; show(); },
    frame(t, eye) { at.x = eye.x; at.z = eye.z; if (!dark || (t < next && next - t < 1)) return; next = t + .25; const want = look(); if (Math.abs(want - lit) > .01) { lit = lerp(lit, want, .2); show(); } } }; }
