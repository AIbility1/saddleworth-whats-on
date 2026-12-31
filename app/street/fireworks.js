// Fireworks over the villages, by the map's own clock: New Year's Eve, and Bonfire Night. Fetched only near those dates (one line in street.js).
//
// DATES is the whole timetable. `day` gives the evenings it falls on in a year, as [month, day]. `plan` is how busy the sky is through the evening:
// [hour, launches a second], hours counted from that evening's midnight, so 24.5 is half past twelve the next morning. In between it goes evenly from one to the next.
// Nothing is ever let off before dark, whatever the plan says. A new date also has to be let in by the line in street.js; scripts/street/check/fireworks.mjs says so if it is not.
const saturdays = (y) => { const d = new Date(Date.UTC(y, 10, 5)).getUTCDay(), back = (d + 1) % 7 || 7, on = (6 - d + 7) % 7 || 7; return [5 - back, 5 + on].map((n) => { const q = new Date(Date.UTC(y, 10, n)); return [q.getUTCMonth() + 1, q.getUTCDate()]; }); };
export const DATES = [
  { id: 'new-year', day: () => [[12, 31]], big: [24, 24 + 1 / 6], plan: [[15, .12], [23, .12], [23.02, .30], [23.9, .50], [23.98, .25], [23.9999, .25], [24, 9], [24 + 1 / 6, 9], [24.2, 1.2], [24.5, .45], [25, .08], [25.001, 0]] },
  { id: 'bonfire-night', day: (y) => [[11, 5], ...saturdays(y)], big: null, plan: [[15, .15], [18, .30], [19, .90], [20.5, .90], [21.5, .30], [22, .08], [22.001, 0]] },
];
const DARK = -5; // how far below the skyline the sun has to be, in degrees

// how busy the sky is at a UK date and time, with the sun's height: { rate, big, id }, or null
export function busy({ year, month, day, hour, minute, second = 0 }, deg) {
  if (!(deg <= DARK)) return null; const h = hour + minute / 60 + second / 3600, eve = new Date(Date.UTC(year, month - 1, day - 1)), y = [[month, day, h, year], [eve.getUTCMonth() + 1, eve.getUTCDate(), h + 24, eve.getUTCFullYear()]];
  for (const D of DATES) for (const [m, d, t, yr] of y) { if (!D.day(yr).some((q) => q[0] === m && q[1] === d)) continue; const P = D.plan; if (t < P[0][0] || t >= P[P.length - 1][0]) continue; let i = 1; while (P[i][0] <= t) i++; const [a, u] = P[i - 1], [b, v] = P[i], rate = u + (v - u) * (t - a) / (b - a); if (rate > 0) return { id: D.id, rate, big: !!D.big && t >= D.big[0] && t < D.big[1] }; }
  return null;
}

// Where they are let off from: x, z, and the height of the ground. Open ground a good way from any house, road, water or railway, in every village; found and proved by scripts/street/check/fireworks.mjs.
export const SITES = [
  [-10, 85, -0.8], [95, -615, 64.8], [480, -160, -4.7], [-710, -20, 27.6], [480, 470, 112.6], [60, 260, 38.3], [-290, 50, 7.3], // uppermill
  [-430, 822, 32.2], [-1025, 1137, 122.1], [-430, 1382, 35.5], [-885, 365, 27.1], [-815, 752, 63.4], // dobcross
  [-2540, 625, 53.6], [-1875, 30, 72.9], [-1770, 870, 63.7], [-2575, -40, 44.4], [-2085, 450, 38.9], // diggle
  [1315, -405, -6.2], [305, -720, 72.5], [585, 260, 80.7], [1040, -1315, 29.3], [1980, -1105, 75.5], // greenfield
  [845, -2845, 63.2], [845, -2005, 54.3], [1440, -2425, 87.6], [250, -2460, 96.9], [1510, -3160, 137.5], // dovestone
  [2085, 785, 49], [1490, 435, 62.8], [1490, 1065, 115.1], [2120, 155, -13.9], [2575, 610, 22.6], // grasscroft
  [2365, 1450, 94.7], [1725, 1530, 134.4], [2400, 925, 72.3], [2110, 1845, 99.6], [2855, 1240, 105.7], // lydgate
  [2510, 1775, 62], [3105, 2195, 37.7], [2510, 2370, 75.4], [3035, 1565, 61.4], [2040, 2055, 103.6], // grotton
  [2860, 2970, 32.2], [3000, 2335, 29.5], [2440, 2475, 93.1], [3280, 2650, 16.4], [2650, 2370, 64.1], // springhead
  [3280, 3495, 6.7], [3525, 2830, 20.1], [2720, 3495, 19.6], [3840, 3320, 2.9], [3000, 3530, 24.7], // lees
  [2040, 3280, 100.8], [2300, 2580, 96.7], [1725, 2825, 139.1], [1655, 3210, 132.4], [2040, 2370, 62.6], // austerlands
  [1270, 2510, 136.6], [1830, 2230, 78.3], [1690, 2825, 139.6], [1305, 1880, 130.2], [1130, 3070, 170.2], // scouthead
  [-1260, 2300, 35.6], [-1435, 1670, 41.2], [-665, 1880, 34.3], [-1855, 2265, 49.2], [-665, 2510, 121.3], // delph
  [-2905, 4540, 101.6], [-3325, 4015, 154.7], [-2695, 3945, 105.3], [-3500, 4610, 141.8], [-3185, 4330, 125.5], // denshaw
  [-3255, 2125, 77.7], [-3325, 2825, 153.2], [-3920, 2405, 108.2], [-2765, 2510, 89.8], [-3500, 2440, 91.1], // castleshaw
];

export const GAP = .37; // seconds between one burst and the next, over the whole map: never as many as three in a second, wherever you look
const RED = [1, .10, .07], GOLD = [1, .52, .10], COLOURS = [RED, GOLD, [1, .30, .03], [.12, .85, .22], [.10, .42, 1], [.62, .20, 1], [1, .24, .52], [.16, .85, .80], [1, .86, .58]];

export function makeFireworks({ T, scene, cam, U, now, parts, sun, sound, touch }) {
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches, SLOTS = touch ? 12 : 14, EACH = touch ? 56 : 88, slow = calm ? .5 : 1;
  // ---------- every spark there will ever be: one mesh, and the sums are done by the graphics card. A burst only fills in one slot's four rows of numbers, and the slot is used again when it is over
  const g = new T.InstancedBufferGeometry(), P = [], I = [], BITS = 4; for (let i = 0; i <= BITS; i++) P.push(i / BITS, -1, 0, i / BITS, 1, 0); for (let i = 0; i < BITS; i++) I.push(i * 2, i * 2 + 1, i * 2 + 2, i * 2 + 1, i * 2 + 3, i * 2 + 2);
  g.setAttribute('position', new T.BufferAttribute(new Float32Array(P), 3)); g.setIndex(I); const N = SLOTS * EACH, A = new Float32Array(N * 4), B = new Float32Array(N * 2);
  for (let i = 0; i < N; i++) { const k = i % EACH, y = 1 - 2 * (k + .5) / EACH, r = Math.sqrt(1 - y * y), a = k * 2.399963; A.set([Math.cos(a) * r, y, Math.sin(a) * r, (k * .754877) % 1], i * 4); B.set([Math.floor(i / EACH), k / EACH], i * 2); }
  g.setAttribute('aDir', new T.InstancedBufferAttribute(A, 4)); g.setAttribute('aAt', new T.InstancedBufferAttribute(B, 2)); g.instanceCount = N;
  const four = () => ({ value: Array.from({ length: SLOTS }, () => new T.Vector4(0, 0, 0, -99)) }), u = { uB: four(), uC: four(), uD: four(), uE: four(), uNow: { value: 0 }, uSize: { value: new T.Vector2(1, 1) }, uOpen: { value: 1 }, uHaze: { value: 0 } };
  const m = new T.ShaderMaterial({ side: T.DoubleSide, uniforms: u, vertexShader: `attribute vec4 aDir;attribute vec2 aAt;uniform vec4 uB[${SLOTS}],uC[${SLOTS}],uD[${SLOTS}],uE[${SLOTS}];uniform float uNow,uHaze;uniform vec2 uSize;varying vec3 vC;
    // uB: where it bursts, and when. uC: colour, reach. uD: second colour, kind. uE: how long it lasts, how long it rises, how far up it came, its turn
    vec3 dir;float reach,drop,drag;
    vec3 go(vec3 o,float t){t=max(t,0.);float e=(1.-exp(-drag*t))/drag;return o+dir*reach*drag*e-vec3(0.,drop*(t-e)/drag*2.,0.);}
    void main(){int s=int(aAt.x+.5);vec4 b=uB[s],c=uC[s],d=uD[s],e=uE[s];float t=uNow-b.w;if(t>0.)t*=${slow.toFixed(1)};float k=d.w,r=aDir.w,wide,trail,life=e.x*${slow.toFixed(1)}*(.82+.18*r);vec3 p,q;gl_Position=vec4(2.,2.,2.,1.);vC=vec3(0.);
      if(t<0.){ // on its way up: one line of light, slowing as it climbs
        if(aAt.y>0.||t<-e.y)return;float f=1.+t/e.y,back=.13*position.x;float a=max(0.,f-.13+back),h=1.-(1.-a)*(1.-a);vec3 sway=vec3(sin(e.w),0.,cos(e.w))*e.z*.10;
        p=b.xyz-vec3(0.,e.z*(1.-h),0.)-sway*(1.-h);float a2=a+.01,h2=1.-(1.-a2)*(1.-a2);q=b.xyz-vec3(0.,e.z*(1.-h2),0.)-sway*(1.-h2);wide=.34*position.x*(1.-smoothstep(.92,1.,f));vC=vec3(1.,.66,.30);
      }else{ if(t>life)return;float on=t/life;dir=aDir.xyz*(.90+.16*r);reach=c.w;drop=5.;drag=2.1;trail=.24;wide=.62;vec3 col=c.rgb;
        if(k<.5){if(r>.55)col=d.rgb;}                                                         // a round one, in two colours
        else if(k<1.5){drop=7.5;drag=1.5;trail=.95;wide=.46;col=mix(c.rgb,vec3(1.,.36,.05),on);}  // a willow: gold, hanging a long time
        else if(k<2.5){float a=aAt.y*6.28318;vec3 n=vec3(cos(a),sin(a)*sin(e.w),sin(a)*cos(e.w));dir=n;if(r>.78){dir=aDir.xyz*.42;col=d.rgb;}} // a ring, with a small one inside it
        else if(k<3.5){float arm=floor(aAt.y*11.);float a=arm*.5712+e.w;dir=normalize(vec3(cos(a),.35+.45*fract(arm*.618),sin(a)))*(.72+.42*fract(aAt.y*11.));trail=.62;wide=.95;drop=6.5;} // a palm: a few thick arms
        else{if(r<.38){dir*=.48;col=d.rgb;}wide=.70;trail=.16;}                                   // one inside another
        float back=trail*(1.-exp(-t*3.))*(1.-position.x);p=go(b.xyz,t-back);q=go(b.xyz,t-back+.02);
        wide*=(.22+.78*position.x)*(1.-smoothstep(.45,1.,on));
        ${calm ? 'wide*=smoothstep(0.,.5,t);vC=col;' : 'vC=mix(vec3(1.,.93,.78),col,smoothstep(.0,.16,t+(1.-position.x)*.1));'}vC*=mix(1.,.62,smoothstep(.35,1.,on));}
      vec4 P=viewMatrix*vec4(p,1.),Q=viewMatrix*vec4(q,1.);float z=-P.z;if(z<2.)return;vec4 cp=projectionMatrix*P,cq=projectionMatrix*Q;vec2 along=(cq.xy/cq.w-cp.xy/cp.w)*uSize;float l=length(along);along=l>1e-5?along/l:vec2(0.,1.);
      float dots=wide*projectionMatrix[1][1]*uSize.y*.5/z;dots=max(dots,wide>.01?.85*smoothstep(.01,.12,wide):0.);if(dots<=0.)return;
      cp.xy+=vec2(-along.y,along.x)*position.y*dots*2./uSize*cp.w;gl_Position=cp;vC=mix(vC,vec3(.09,.12,.25),1.-exp(-pow(z*max(uHaze*.8,.00018),1.4)));}`,
    // the finish draws its own sky wherever nothing stands, and tints whatever does for the night. A light has neither done to it: the low last number says so
    fragmentShader: 'varying vec3 vC;uniform float uOpen;void main(){gl_FragColor=vec4(vC/uOpen,.02);}' });
  const mesh = new T.Mesh(g, m); mesh.frustumCulled = false; mesh.raycast = () => {}; mesh.castShadow = false; mesh.visible = false; mesh.name = 'fireworks'; scene.add(mesh);

  // ---------- which site, what kind, and when
  const R = (a, b) => a + Math.random() * (b - a), any = (L) => L[Math.floor(Math.random() * L.length)], look = new T.Vector3(); let clock = 0, was = 0, burst = -9, checked = -9, state = null, last = null, again = 0, count = 0;
  const site = () => { cam.getWorldDirection(look); const h = Math.hypot(look.x, look.z) || 1, fx = look.x / h, fz = look.z / h; let sum = 0; const L = []; for (const s of SITES) { const dx = s[0] - cam.position.x, dz = s[1] - cam.position.z, d = Math.hypot(dx, dz); if (d < 120 || d > 2300) continue; const front = (dx * fx + dz * fz) / d; const w = (d < 480 ? 1.5 : d < 1100 ? .9 : .38) * (front > .8 ? 4 : front > .45 ? 1.6 : .45) * (s === last ? .3 : 1); L.push([s, w]); sum += w; } let r = Math.random() * sum; for (const [s, w] of L) if ((r -= w) <= 0) return s; return null; };
  function launch(big, at) { const rise = R(1.5, 2.1) / (calm ? .8 : 1), when = Math.max(clock + rise, burst + (calm ? 2 : GAP)); if (when - clock > rise + 1.2) return false; let i = 0; while (i < SLOTS && u.uB.value[i].w + u.uE.value[i].x > clock) i++; if (i === SLOTS) return false; const s = at || site(); if (!s || Math.hypot(s[0] - cam.position.x, s[1] - cam.position.z) < 120) return false;
    const kind = any([0, 0, 1, 2, 3, 4, 4]), up = big ? R(80, 150) : R(62, 125), a = kind === 1 ? GOLD : kind === 3 ? any([GOLD, RED, COLOURS[2], COLOURS[8]]) : any(COLOURS), b = any(COLOURS.filter((c) => c !== a)), reach = (kind === 1 ? R(24, 34) : R(20, 32)) * (big ? 1.3 : 1), life = (kind === 1 ? 3.6 : kind === 3 ? 2.9 : R(2.1, 2.7)) / slow;
    u.uB.value[i].set(s[0] + R(-9, 9), s[2] + up, s[1] + R(-9, 9), when); u.uC.value[i].set(...a, reach); u.uD.value[i].set(...b, kind); u.uE.value[i].set(life, rise, up, R(0, 6.28)); burst = when; last = s; count++;
    hear(u.uB.value[i], s, rise, when - clock); if (!calm) { const d = Math.hypot(s[0] - cam.position.x, s[1] - cam.position.z); if (d < 520) lights.push([when, .05 * (1 - d / 520), a]); } return true; }
  // ---------- what you hear: a hiss as it goes up and a thump after it opens, each as late as it is far away
  function hear(b, s, rise, wait) { const S = sound(); if (!S) return; const d = Math.hypot(b.x - cam.position.x, b.y - cam.position.y, b.z - cam.position.z); if (d > 2000) return; S.with(({ X, note, tap }) => { const t = X.currentTime + d / 343, v = 1 / (1 + (d / 260) ** 1.5), e = cam.matrixWorld.elements, pan = Math.max(-.8, Math.min(.8, ((b.x - cam.position.x) * e[0] + (b.z - cam.position.z) * e[2]) / d)); if (d < 700) tap(t + Math.max(0, wait - rise), 1200, rise * .8, .030 * v, 1.4); note(t + wait, 105, 38, .55, .32 * v, pan); tap(t + wait, 240, .42, .30 * v, .6); if (d < 600) tap(t + wait + .25, 1500, .7, .022 * v, .5); }); }
  // ---------- a soft light on the ground under a near one: it comes and goes slowly, and is never strong
  const lights = [], tint = [0, 0, 0], put = [0, 0, 0], left = [-1, -1];
  function shine(dt) { let k = 0; while (lights.length && clock > lights[0][0] + 1.3) lights.shift(); const to = [0, 0, 0]; for (const [t, v, c] of lights) if (clock > t) { const q = v * (1 - (clock - t) / 1.3); for (let i = 0; i < 3; i++) to[i] = Math.min(.05, to[i] + q * c[i]); } const e = 1 - Math.exp(-dt * 4), b = U.uBounce.value; for (let i = 0; i < 3; i++) { tint[i] += (to[i] - tint[i]) * e; k += tint[i]; } if (b.r === left[0] && b.g === left[1]) b.setRGB(b.r - put[0], b.g - put[1], b.b - put[2]); /* the sky has not set it again since */ if (k > 1e-4) b.setRGB(b.r + (put[0] = tint[0]), b.g + (put[1] = tint[1]), b.b + (put[2] = tint[2])); else put[0] = put[1] = put[2] = 0; left[0] = b.r; left[1] = b.g; }

  function step(dt, rd) { clock += dt; if (clock - checked > .5 || clock < checked) { checked = clock; state = busy(parts(now()), sun()); } u.uNow.value = clock;
    if (state) { const rate = calm ? Math.min(.14, state.rate) : state.rate; if (again && clock > again) { again = 0; if (!calm) launch(state.big, last); } else if (Math.random() < rate * dt && launch(state.big)) { if (!state.big && Math.random() < .45) again = clock + R(.7, 1.6); } } else again = 0;
    const on = clock < burst + 8 || state; mesh.visible = !!on && clock < burst + 8 && !(sun() > DARK); if (mesh.visible) { rd.getDrawingBufferSize(u.uSize.value); u.uOpen.value = rd.toneMappingExposure || 1; u.uHaze.value = scene.fog ? scene.fog.density : 0; } shine(dt); }
  return { mesh, step, launch, get state() { return state; }, get count() { return count; }, get clock() { return clock; }, set clock(v) { clock = v; }, slots: u, sites: SITES, lights,
    // they keep their own time, and a page that has been away does not catch up
    run(rd) { const go = (t) => { const dt = Math.min(.1, Math.max(0, (t - was) / 1000)); was = t; step(dt, rd); requestAnimationFrame(go); }; requestAnimationFrame(go); return this; } };
}
