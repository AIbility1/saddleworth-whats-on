// The northern lights, now and then. Made up, not a forecast: the evenings are drawn by lot from the date (northern() in climate.js), and street.js fetches this file on those evenings only.
// They come and go in spells between nine and one, when the sky is truly dark and the weather record has it clear. Nothing says they are there: look up, to the north.
// Drawn over the finished picture, on whatever is sky, in a few clean bands of colour: green at the foot, rose and wine above on the better nights.
import { ss, lerp } from './climate.js';
const DARK = [-11.5, -14]; // the sun this far below the skyline, in degrees: first sign, and full strength
const r = (seed, k) => { const v = Math.imul(seed + 1, 2654435761 + k * 7919) >>> 0; return ((v ^ (v >>> 13)) >>> 0) % 1000 / 1000; };

// three spells in an evening: [middle, half as long as it lasts, how good], in hours counted on past midnight
export const spells = (n) => [[21.45 + .5 * r(n.seed, 1), .28 + .12 * r(n.seed, 2), .6 + .3 * r(n.seed, 3)], [22.75 + .4 * r(n.seed, 4), .36 + .16 * r(n.seed, 5), 1], [24.05 + .45 * r(n.seed, 6), .26 + .14 * r(n.seed, 7), .55 + .4 * r(n.seed, 8)]];
// how strong they are, 0 to 1, for an evening that has them (or null), a UK time, the sun's height and the sky over the village
export function strength(n, { hour, minute = 0, second = 0 }, deg, { over = 0, fall = 0 } = {}) {
  if (!n || !(deg < DARK[0])) return 0; const h = hour + minute / 60 + second / 3600, t = h < 12 ? h + 24 : h; if (t < 21 || t > 25) return 0;
  let k = 0; for (const [at, half, good] of spells(n)) k = Math.max(k, good * ss(half, half * .45, Math.abs(t - at))); if (n.great) k = Math.max(k, .45 * ss(21.3, 21.8, t) * ss(24.9, 24.3, t)); // a great one never quite goes out between its spells
  return k * ss(DARK[0], DARK[1], deg) * ss(.55, .25, over) * (fall > 0 ? 0 : 1); }

export function makeAurora({ T, U, cam, axis, post, now, night, parts, info, lamp }) {
  const [dv, nv] = axis, calm = matchMedia('(prefers-reduced-motion: reduce)').matches, A = 48, B = 20, P = [], Q = [], I = [];
  // a dome of sky: how far round from north (east is positive) and how far up, both in radians, at every corner
  for (let j = 0; j <= B; j++) for (let i = 0; i <= A; i++) { const a = (i / A * 2 - 1) * Math.PI, h = -.02 + (Math.PI / 2 + .02) * j / B, e = Math.sin(a) * Math.cos(h), n = Math.cos(a) * Math.cos(h); P.push(e * dv[0] + n * dv[1], Math.sin(h), e * nv[0] + n * nv[1]); Q.push(a, h); if (i < A && j < B) { const o = j * (A + 1) + i; I.push(o, o + 1, o + A + 1, o + 1, o + A + 2, o + A + 1); } }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(new Float32Array(P), 3)); g.setAttribute('uv', new T.BufferAttribute(new Float32Array(Q), 2)); g.setIndex(I);
  const u = { tD: post.u.tD, uPx: post.u.uPx, uWx: post.u.uWx, uFog: post.u.uFog, uK: { value: 0 }, uGreat: { value: 0 }, uRed: { value: 0 }, uAt: { value: 0 }, uNow: { value: 0 } };
  const m = new T.ShaderMaterial({ uniforms: u, side: T.DoubleSide, depthTest: false, depthWrite: false, toneMapped: false, transparent: true, blending: 5, blendEquation: 100, blendSrc: 201, blendDst: 203, // three's own numbers for one + (1 - colour), which the cut-down library does not name: light laid over light: it can brighten the sky and the stars, and never burn out
    vertexShader: 'varying vec2 q;varying vec3 d;void main(){q=uv;d=position;gl_Position=projectionMatrix*vec4(mat3(viewMatrix)*position,1.);}',
    fragmentShader: `uniform sampler2D tD;uniform vec2 uPx;uniform vec4 uWx;uniform float uK,uGreat,uRed,uAt,uNow,uFog;varying vec2 q;varying vec3 d;
    float hs(float n){n=fract(n*.1031);n*=n+33.33;n*=n+n;return fract(n);}
    float n1(float x){float i=floor(x),f=x-i;f=f*f*(3.-2.*f);return mix(hs(i+100.),hs(i+101.),f);}
    float rn(float x,float p){float i=floor(x),f=x-i;f=f*f*(3.-2.*f);return mix(hs(mod(i,p)+7.),hs(mod(i+1.,p)+7.),f);}
    // the cloud that hangs in front of them: the same sums as the sky's own in styles.js (skyAt), which has to be followed here if it changes. That sky keeps a bank of cloud due north on the clearest night, so then it is thin and they shine through it
    float h2(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
    float ns(vec2 p){vec2 i=floor(p),f=p-i;f=f*f*(3.-2.*f);return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+vec2(1,1)),f.x),f.y);}
    float cloud(vec3 v){vec2 p=v.xz/(max(v.y,0.)+.16);p=mat2(.8,.6,-.6,.8)*(p*.9+.9*vec2(ns(p*.6+3.),ns(p*.6+11.)));float n=ns(p)*.5+ns(p*2.1+3.)*.28+ns(p*4.3+7.)*.14+ns(p*8.7+1.)*.08,th=mix(.60,.36,uWx.x);return max(smoothstep(.0025,.013,uFog),mix(.32,1.,smoothstep(.03,.35,uWx.x))*min(1.,1.1*smoothstep(th,th+.07,n)*smoothstep(.015,.10,v.y)));}
    // one curtain: where its foot is, how tall its rays stand, and what is seen of it here. x: along it, h: height in the sky. Gives light in rgb
    vec3 curtain(float x,float h,float foot,float tall,float s,float red){float y=uAt+s*13.;
      x+=.16*(n1(x*3.1+y+uNow*.020)-.5)+.05*(n1(x*8.3+y*2.-uNow*.031)-.5); /* folds: the rays bunch where the curtain turns */ foot+=.085*(n1(x*1.7+y+uNow*.016)-.5)+.020*sin(x*6.+y+uNow*.045);if(h<foot-.03)return vec3(0.);
      float ray=n1(x*11.+y+uNow*.050)*.30+n1(x*27.+y*3.-uNow*.080)*.29+n1(x*58.+y*5.+uNow*.110)*.24+n1(x*109.+y*7.-uNow*.150)*.17,lit=.35+.65*smoothstep(.25,.75,n1(x*2.1+y*2.-uNow*.035));
      float crest=n1(x*5.+y-uNow*.04),up=(h-foot)/(tall*(.46+.36*crest+.34*ray+.14*lit)),e=fwidth(h)*1.5;if(up>1.)return vec3(0.);
      vec3 c=mix(vec3(.47,.84,.58),vec3(.28,.68,.53),smoothstep(.08,.32,up));c=mix(c,mix(vec3(.24,.56,.54),vec3(.74,.40,.54),red),smoothstep(.32,.62,up));c=mix(c,mix(vec3(.16,.40,.48),vec3(.55,.20,.38),red),smoothstep(.60,.90,up));
      float a=mix(1.,.66,smoothstep(.06,.30,up));a=mix(a,.40,smoothstep(.30,.62,up));a=mix(a,.18,smoothstep(.58,.88,up));a*=1.-smoothstep(.72,1.,up);
      return c*a*lit*(.40+.60*smoothstep(.30,.70,ray))*smoothstep(-.016-e,.016,h-foot);}
    vec3 over(vec3 a,vec3 b){return a+b*(1.-a);}
    void main(){gl_FragColor=vec4(0.);if(texture2D(tD,gl_FragCoord.xy*uPx).r<=.999999)return;
      float a=q.x+.16,h=q.y;vec3 c=vec3(0.);float side=smoothstep(1.35,.45,abs(a));
      if(uGreat<.5){if(side<=0.||h>1.05)return;float foot=.185-.075*a*a;c=curtain(a,h,foot,.27+.13*uRed,1.,uRed)*side;c=over(c,curtain(a*1.15+.3,h,foot+.12,.24,2.,uRed)*.42*side);c=over(c,vec3(.22,.52,.42)*.20*side*smoothstep(-.10,.06,h-foot)*smoothstep(.36,.02,h-foot));}
      else{ // a great one: curtain over curtain, and overhead the rays draw together at a point a little south of straight up
        vec3 v=normalize(d);vec2 e=vec2(dot(v.xz,vec2(${dv[0].toFixed(5)},${nv[0].toFixed(5)})),dot(v.xz,vec2(${dv[1].toFixed(5)},${nv[1].toFixed(5)})));vec2 k=vec2(e.x,e.y*.927+v.y*.375);float rim=acos(clamp(v.y*.927-e.y*.375,-1.,1.)),ph=atan(k.x,k.y),wide=smoothstep(2.3,1.1,abs(a));
        c=curtain(a,h,.17-.05*a*a,.62,1.,1.)*wide;c=over(c,curtain(ph*1.1+.4,h,.40-.07*a*a,.72,2.,1.)*.80*wide);c=over(c,curtain(ph*1.3+2.,h,.74-.10*a*a,.70,3.,1.)*.62*wide);
        float x=ph/6.28319,ray=rn(x*22.+uNow*.03,22.)*.28+rn(x*57.-uNow*.05,57.)*.30+rn(x*131.+uNow*.07,131.)*.24+rn(x*277.-uNow*.09,277.)*.18,far=rim/(.30+.75*ray),crown=(1.-smoothstep(.35,1.05,far))*smoothstep(.02,.16,rim);vec3 w=mix(vec3(.46,.82,.62),vec3(.74,.38,.52),smoothstep(.16,.26,rim));w=mix(w,vec3(.52,.19,.38),smoothstep(.40,.80,far));
        c=over(c,w*crown*(.22+.58*smoothstep(.32,.68,ray)));c=over(c,vec3(.30,.16,.28)*.35*smoothstep(1.9,.5,rim));}
      if(c.r+c.g+c.b<.004)return;gl_FragColor=vec4(c*uK*smoothstep(.0,.10,h)*(1.-cloud(normalize(d))),1.);}` });
  const mesh = new T.Mesh(g, m), scene = new T.Scene(); mesh.frustumCulled = false; scene.add(mesh); scene.matrixWorldAutoUpdate = false;
  let clock = 0, was = 0, checked = -9, want = 0, k = 0, last = 0, lit = 0, n = null;
  // a street's lamps wash them out: how well lit it is round where you stand
  const lamps = () => { let v = 0; const { x, z } = cam.position; for (let i = 0; i < 9; i++) v = Math.max(v, lamp(x + (i % 3 - 1) * 11, z + (Math.floor(i / 3) - 1) * 11)); return Math.min(1, v * 1.6); };
  return { u, mesh, scene, get k() { return k; }, get want() { return want; }, get clock() { return clock; }, set clock(v) { clock = v; }, draw(rd) { const t = performance.now() / 1000, dt = Math.min(.1, Math.max(0, t - was)); was = t; clock += dt * (calm ? .25 : 1);
    if (t - checked > 1 || Math.abs(now() - last) > 6e4) { const ms = now(), jump = checked < 0 || Math.abs(ms - last) > 6e4, p = parts(ms); last = ms; checked = t; n = night(p); const i = info(); want = strength(n, { ...p, second: ms / 1000 % 60 }, i.deg, i) * lerp(1, .42, jump ? (lit = lamps()) : (lit = lerp(lit, lamps(), .35))); if (jump) k = want; if (n) { u.uGreat.value = n.great ? 1 : 0; u.uRed.value = .25 + .75 * r(n.seed, 9); u.uAt.value = n.seed % 997 / 10; } }
    k = lerp(k, want, 1 - Math.exp(-dt / 4)); if (U.uNorth) U.uNorth.value.set(dv[1], nv[1], k < .004 ? 0 : k, n && n.great ? 1 : .4 * u.uRed.value); /* water gives them back */ if (k < .004) return; u.uK.value = k; u.uNow.value = clock;
    const clear = rd.autoClear, auto = rd.info.autoReset, sh = rd.shadowMap.needsUpdate; rd.autoClear = rd.info.autoReset = rd.shadowMap.needsUpdate = false; rd.setRenderTarget(null); rd.render(scene, cam); rd.autoClear = clear; rd.info.autoReset = auto; rd.shadowMap.needsUpdate = sh; } };
}
