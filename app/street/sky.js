// The sky and the light that falls out of it: sun, moon, stars, three heights of cloud, haze, and how bright the day is.
// set() works out a moment from the date, the time and the weather record; frame() lets the clouds go over and the light follow them.
import * as T from './lib/three.street.js';
import { clamp, lerp, ss, sunAt, moonAt, starTurn } from './climate.js';
import { makeAir, BLOCK, LUMPS, lumps, heap, flock, heapCut, flockCut, veilCut, GRID, CELL } from './air.js';
import { makeStars } from './stars.js';
const RAD = Math.PI / 180, BASE = 900; // cloud base in metres
const KEY = [ // sun height in degrees: zenith, horizon, glow, cloud, sun colour, sun strength, exposure
  [-14, [.006, .009, .021], [.022, .023, .034], [0, 0, 0], [.012, .012, .016], [1, .5, .3], 0, 1.7],
  [-7, [.012, .022, .06], [.07, .06, .075], [.10, .05, .03], [.035, .035, .05], [1, .4, .2], 0, 1.6],
  [-2, [.06, .11, .26], [.42, .27, .20], [.9, .38, .14], [.20, .15, .16], [1, .38, .16], 0, 1.4],
  [2, [.13, .24, .50], [.95, .66, .42], [2.2, 1.0, .38], [.80, .56, .40], [1, .50, .20], 3.4, 1.25],
  [9, [.17, .31, .60], [.92, .83, .70], [1.7, 1.1, .6], [1.05, .90, .76], [1, .70, .40], 6.4, 1.1],
  [25, [.080, .225, .64], [.60, .78, 1.0], [.9, .8, .65], [1.15, 1.14, 1.12], [1, .90, .76], 6, 1],
  [50, [.070, .205, .58], [.62, .77, .92], [.9, .8, .65], [1.3, 1.27, 1.2], [1, .93, .80], 7.2, .86]];
// a grey day, set against photographs of Saddleworth under cloud: the soft lamp overhead, how much of the sky's light reaches everything, and how far the camera opens (the sky goes nearly white, the road stays dark)
const GREY = { lamp: .75, env: .28, open: 1.65 };
const mix = (a, b, t) => Array.isArray(a) ? a.map((v, i) => lerp(v, b[i], t)) : lerp(a, b, t), lum = (c) => c[0] * .3 + c[1] * .55 + c[2] * .15, wash = (c, k, d) => { const g = lum(c); return c.map((v, i) => lerp(v, g * [.97, 1, 1.05][i], k) * d); };

export function makeSky({ rd, scene, cam, U, lat, lon, axis, hill, floor, touch }) {
  const [dv, nv] = axis, dirOf = ({ el, az }) => { const e = Math.sin(az) * Math.cos(el), n = Math.cos(az) * Math.cos(el); return new T.Vector3(e * dv[0] + n * dv[1], Math.sin(el), e * nv[0] + n * nv[1]).normalize(); };
  const A = makeAir(rd), V3 = (x = 0, y = 0, z = 0) => ({ value: new T.Vector3(x, y, z) }), C = () => ({ value: new T.Color() }), town = dirOf({ el: 0, az: 252 * RAD }); // Manchester, whose lights the cloud shines back
  const SU = { sunD: V3(0, 1, 0), moonD: V3(0, -1, 0), moonK: { value: 0 }, zen: C(), hor: C(), glo: C(), cl: C(), clH: C(), town: C(), townD: { value: town }, night: { value: 0 }, uT: U.uT, disc: { value: 1 }, cut: V3(2, 2, 2), full: V3(), cover: V3(), drift: { value: new T.Vector4() }, drift2: { value: new T.Vector2() }, haze: { value: .01 }, deep: { value: 200 }, lit: { value: 0 }, lid: { value: 0 }, gnd: C(), uNse: { value: lumps } };
  const skyM = new T.ShaderMaterial({ uniforms: SU, side: T.DoubleSide, depthWrite: false, depthTest: false, vertexShader: 'varying vec3 d;void main(){d=position;gl_Position=projectionMatrix*vec4(mat3(modelViewMatrix)*position,1.);}', fragmentShader: `varying vec3 d;uniform vec3 sunD,moonD,zen,hor,glo,cl,clH,town,townD,cut,full,cover;uniform vec4 drift;uniform vec2 drift2;uniform float night,uT,disc,moonK,haze,deep,lit,lid;uniform vec3 gnd;
    ${BLOCK}\n${LUMPS}
    void main(){vec3 v=normalize(d);float h=max(v.y,0.);vec3 c=mix(hor,zen,pow(h,.48));float m=max(dot(v,sunD),0.),mm=max(dot(v,moonD),0.);float lowb=pow(1.-h,4.);c+=glo*(pow(m,6.)*.35*lowb+pow(m,40.)*.5+pow(m,350.)*1.5);
      float up=smoothstep(.015,.13,h),tw=pow(max(dot(normalize(v.xz+1e-4),townD.xz)*.5+.5,0.),3.);c+=town*(.25+tw)*pow(1.-h,5.);vec3 halo=vec3(.75,.85,1.)*moonK;c+=halo*(pow(mm,1500.)*.06+pow(mm,60.)*.008+pow(1.-h,3.)*.004);
      // the moon: a lit ball, so its shape and which way it leans come out right by themselves
      float ang=sqrt(max(0.,2.-2.*dot(v,moonD)))/.0074;float ball=smoothstep(1.06,.94,ang);if(ball>0.){vec3 e=(v-moonD)/.0074,n=normalize(e-moonD*sqrt(max(0.,1.-min(1.,dot(e,e)))));float sea=smoothstep(.42,.62,N(e.xy*1.7+e.z*1.1+20.)*.7+N(e.xy*4.+e.z*3.+3.)*.3);float lit=smoothstep(-.03,.25,dot(n,sunD));c+=ball*(vec3(1.,.96,.88)*lit*(1.-.45*sea)*mix(.55,1.25,night)+vec3(.012,.014,.02)*night);}
      // high cloud: thin, combed out, white; it catches the last of the sun first and longest
      vec2 uh=v.xz/(h+.3);float tH=0.;if(cover.z>.01){float ci=veil(mat2(.83,.55,-.55,.83)*uh*vec2(1.0,3.1)-drift2);tH=smoothstep(cut.z-.10,cut.z+.20,ci);tH=max(tH,full.z*(.40+.60*smoothstep(.28,.72,ci)))*up;vec3 hc=clH*1.02+glo*pow(m,8.)*.6;c=mix(c,hc,tH*.62);}
      // middle cloud: rows and patches, or a grey sheet the sun only just shows through
      vec2 um=v.xz/(h+.2);float tM=0.;if(cover.y>.01){vec2 q=um*1.5-drift.zw;float f=flock(q);tM=smoothstep(cut.y-.045,cut.y+.09,f);float f2=flock(q+normalize(sunD.xz+1e-4)*.16);tM=max(tM,full.y)*up;vec3 mc=mix(clH,cl,.6)*(.80+.9*(f-f2)+.22*(1.-tM))+glo*pow(m,10.)*.5;mc=mix(mc,cl*(.60+.42*smoothstep(.3,.7,f)),full.y*.8);c=mix(c,mc,tM*.90);}
      // low cloud: heaps with a lit side and a dark foot, closing up into a lid
      vec2 u=v.xz/(h+.13);float k=0.;if(cover.x>.01){vec2 p=u*.62-drift.xy;float n=heap(p,6),lo=cut.x-.055,fl=full.x;k=smoothstep(lo,lo+.11,n)*up;float th=smoothstep(lo,lo+.34,n);vec2 sd=normalize((sunD.y>-.1?sunD.xz:moonD.xz)+1e-4)*.11;float side=clamp(.55+(heap(p,3)-heap(p+sd,3))*3.4,0.,1.);
        vec3 dark=mix(cl*.38+zen*.12,cl*.60,fl),lit=cl*1.02+glo*(.10+pow(m,5.)*.55);vec3 cc=mix(lit,dark,clamp(th*.95-side*.55+.12,0.,1.));float ov=veil(u*.33-drift.xy*.53+21.),ov2=veil(u*vec2(1.1,.7)-drift.xy+5.);vec3 oc=cl*(.36+.60*smoothstep(.25,.75,ov)+.55*(ov2-.5));cc=mix(cc,oc,fl*.85);cc+=town*(.5+tw)*(.6+.8*(1.-h));cc+=halo*pow(mm,20.)*.02;k=mix(k,max(k,.94*up+.06),fl);c=mix(c,cc,k*.96);}
      float thru=(1.-k)*(1.-.85*tM)*(1.-.5*tH);c+=glo*disc*thru*(smoothstep(.99985,.99995,m)*30.+pow(m,2000.)*1.2*(tH+tM));
      float lie=aMist.x>0.?aMist.x*exp(-max(cameraPosition.y-aMist.z,-aMist.y)/aMist.y)*aMist.y/max(h,.02):0.;c=mix(c,airCol(v),1.-exp(-haze*deep/max(h,.0035)-lie));
      if(v.y<0.)c=mix(airCol(v),hor*.16,clamp(-v.y*5.,0.,1.));
      // the same sky as a lamp. Under cloud it is three times as bright overhead as at the skyline, which is what gives a grey day its shape: tops light, walls half as light, dark beneath.
      // In sun, shade is lit by the blue above and by everything sunlit round you, so it comes out cool grey and not blue. From below comes what the ground throws back
      if(lit>.5){float g=dot(c,vec3(.30,.55,.15));c=min(c,vec3(4.));c=mix(c,vec3(g)*vec3(.97,1.,1.05),.50*(1.-night));c=mix(c,mix(c,vec3(dot(cl,vec3(.3,.55,.15)))*vec3(.985,1.,1.025),.8)*(.40+.85*h),lid);c=mix(gnd,c,smoothstep(-.10,.06,v.y));}
      gl_FragColor=vec4(c,1.);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
    }` });
  const dome = new T.Mesh(new T.SphereGeometry(1, 48, 32), skyM); dome.frustumCulled = false; dome.renderOrder = -10; dome.raycast = () => {}; scene.add(dome);
  const skyS = new T.Scene(), dome2 = new T.Mesh(dome.geometry, skyM); dome2.frustumCulled = false; skyS.add(dome2); const stars = makeStars({ lat, axis, SU }); scene.add(stars.mesh);
  scene.fog = new T.FogExp2(0xffffff, .00085); const pm = new T.PMREMGenerator(rd); let envA;
  const sun = new T.DirectionalLight(0xffffff, 1); sun.castShadow = true; { const q = touch ? 2048 : 4096, e = touch ? 46 : 84; sun.shadow.mapSize.set(q, q); Object.assign(sun.shadow.camera, { left: -e, right: e, top: e, bottom: -e }); } Object.assign(sun.shadow.camera, { near: 1, far: 320 }); sun.shadow.bias = -.0006; sun.shadow.normalBias = .03; scene.add(sun, sun.target);
  const ray = new T.Raycaster(), eye = new T.Vector3(5, 5, 8), behind = (p) => (ray.set(eye, dirOf(p)), ray.intersectObject(hill, false).length > 0);
  const dir = new T.Vector3(0, 1, 0), bounce = [0, 0, 0], spots = new Float32Array(GRID * GRID), run = [0, 0, 0, 0, 0, 0]; let W = null, share = 1, bareSun = 0, lidK = 0, lidWas = 0, tLow = .05, tMid = .35, expo = 1, seed = null, first = true;

  function set(ms, w) {
    const s = sunAt(ms, lat, lon), mo = moonAt(ms, lat, lon), deg = s.el / RAD, mdeg = mo.el / RAD; W = w; let i = 0; while (i < KEY.length - 2 && deg > KEY[i + 1][0]) i++; const a = KEY[i], b = KEY[i + 1], K = a.map((v, j) => mix(v, b[j], clamp((deg - a[0]) / (b[0] - a[0]), 0, 1)));
    // ----- the colour of the sky. The lower and thicker the cloud the greyer; how grey comes from the daylight the record says arrived
    const day = ss(-4, 5, deg), thin = w.high1 * (1 - w.over), dim = Math.pow(w.over, 1.6), kt = clamp(w.bright, .08, 1), body = lerp(1, clamp(.34 + .82 * kt, .38, .92), dim) * lerp(1, .95, thin), night = ss(-5, -12, deg);
    const low_ = ss(8, 1, deg), greyed = lerp(.97, .8, low_); const clH = K[4].slice(); { const red = ss(-7, -1, deg) * ss(9, 3, deg); clH[0] = lerp(clH[0], 1.05 * lerp(.45, 1, ss(-6, 1, deg)), red * .85); clH[1] = lerp(clH[1], .52 * lerp(.4, 1, ss(-6, 1, deg)), red * .85); clH[2] = lerp(clH[2], .36 * lerp(.6, 1, ss(-6, 1, deg)), red * .7); }
    K[1] = mix(wash(K[1], greyed * dim, body), K[2].map((v) => v * .8), .45 * dim); K[1] = mix(K[1], K[2].map((v) => v * .9), .16 * thin); K[2] = wash(K[2], greyed * dim, body); K[3] = K[3].map((v) => v * (1 - .93 * dim) * lerp(1, .8, thin)); K[4] = wash(K[4], greyed * dim, body); // thick cloud
    const moonUp = ss(-1, 7, mdeg) * mo.lit * mo.lit * night, clear = 1 - .93 * w.over; K[1] = K[1].map((v, j) => v + [.006, .010, .020][j] * moonUp); K[2] = K[2].map((v, j) => v + [.010, .014, .022][j] * moonUp); K[4] = K[4].map((v, j) => v + [.030, .034, .042][j] * moonUp);
    SU.sunD.value.copy(dirOf(s)); SU.moonD.value.copy(dirOf(mo)); SU.moonK.value = ss(-1, 5, mdeg) * mo.lit * night; SU.zen.value.setRGB(...K[1]); SU.hor.value.setRGB(...K[2]); SU.glo.value.setRGB(...K[3]); SU.cl.value.setRGB(...K[4]); SU.clH.value.setRGB(...clH); SU.night.value = night; SU.town.value.setRGB(.034, .027, .021).multiplyScalar(ss(-3, -11, deg) * (.40 + .12 * w.over)); stars.U.turn.value = starTurn(ms, lon); stars.U.px.value = Math.max(1, rd.getPixelRatio() * .95);
    SU.cover.value.set(w.low1, w.mid1, w.high1); SU.cut.value.set(heapCut(w.low1), flockCut(w.mid1), veilCut(w.high1)); SU.full.value.set(ss(.84, 1, w.low1), ss(.84, 1, w.mid1), ss(.7, 1, w.high1));
    // ----- what lights the ground: the sun, or the moon once the sun has gone
    const byMoon = deg < -5, p = byMoon ? mo : s; dir.copy(dirOf(p)); let hid = 0; if (p.el > -1 * RAD) for (const o of [-.45, 0, .45]) hid += behind({ el: p.el + o * RAD, az: p.az }) / 3; // the hills hide it a sliver at a time
    // the record gives an average; when cloud is broken the sun is really full on or behind a cloud, so share it out between the two
    tLow = w.over > .9 ? clamp(w.sunny, .02, 1) : .06; tMid = w.over > .9 ? 1 : .35; const open = w.over > .9 ? 1 : clamp(w.sunny / Math.max(.12, 1 - w.low1 * (1 - tLow) - w.mid1 * (1 - w.low1) * (1 - tMid)), .25, 1.05);
    const power = byMoon ? .55 * mo.lit * mo.lit * ss(-1, 8, mdeg) * ss(-5, -8, deg) * (1 - .4 * w.high1) : K[6] * 1.30 * open; if (byMoon) sun.color.setRGB(.62, .78, 1); else sun.color.setRGB(...K[5]); sun.intensity = bareSun = power * (1 - hid); sun.shadow.radius = 1.3 + 2.6 * thin + 2 * ss(.3, .9, w.mid1);
    const c = sun.color; bounce[0] = c.r; bounce[1] = c.g; bounce[2] = c.b; for (let j = 0; j < 3; j++) bounce[j] *= sun.intensity * Math.max(.12, dir.y) * .15; // sunlight thrown back up by the ground and the walls opposite
    // Under a lid of cloud there is no sun to cast a shadow, but most of the light still comes from overhead: a soft lamp up there darkens what is under eaves, trees and cars, so they sit on the ground
    lidWas = lidK = byMoon ? 0 : ss(.55, .95, dim) * ss(.34, .10, w.sunny) * ss(-3, 4, deg); if (lidK > .02 && bareSun * Math.max(.05, dir.y) < 2.2 * lidK) { const s = lum(K[4]); dir.set(dir.x * .30, 1, dir.z * .30).normalize(); sun.color.setRGB(.985, 1, 1.02); sun.intensity = GREY.lamp * s * lidK; sun.shadow.radius = 5; } else lidK = 0;
    U.uSunD.value.copy(dir); SU.disc.value = deg > -1 ? 1 - hid : 0; U.uWarm.value.setRGB(lerp(1.03, 1, dim), 1, lerp(.97, 1, dim));
    // ----- the air
    const see = clamp(w.vis, 40, 45000), fog = 3 / see + w.fall * (w.snowing ? .0030 : .0007), sigma = clamp(fog, .00010, .05), thick = ss(3000, 400, see), H = K[2].map((v, j) => lerp(v * .92, (v * .55 + K[4][j] * .45) * .92, thick * day)), D = A.d; D.set([...H, sigma], 0); D.set([...K[3].map((v) => v * (1 - .5 * thick)), 0], 4); D.set([SU.sunD.value.x, SU.sunD.value.y, SU.sunD.value.z, 0], 8); D.set([w.mist * .0075 * lerp(1, .25, ss(8, 24, deg)), 11, floor, 0], 16);
    scene.fog.density = sigma; scene.fog.color.setRGB(...H); SU.haze.value = sigma; SU.deep.value = lerp(180, 420, thick);
    // ----- how the eye settles: a grey day is dim, but not as dim as the numbers
    expo = K[7] * lerp(1, GREY.open, lidWas) * lerp(1, 1.10, dim * day * (1 - kt)) * lerp(1, .76, w.lying * day * (1 - .6 * dim));
    const dayN = Math.floor(ms / 864e5); if (seed !== dayN) { seed = dayN; run[0] = (dayN * 37.7) % 211; run[1] = (dayN * 19.3) % 197; run[2] = (dayN * 11.9) % 173; run[3] = (dayN * 29.1) % 181; run[4] = (dayN * 7.7) % 163; run[5] = (dayN * 5.3) % 151; first = true; }
    shade(true); envA && envA.dispose(); SU.lit.value = 1; SU.lid.value = lidK; { const g = lum(K[2]) * lerp(.13, .09, lidK) * (1 + 3 * w.lying), b = Math.max(0, bareSun * dir.y) * (lidK ? 0 : .030); SU.gnd.value.setRGB(g * 1.02 + b * sun.color.r * 1.05, g + b * sun.color.g, g * .86 + b * sun.color.b * .80); } envA = pm.fromScene(skyS, 0, .1, 10); SU.lit.value = 0; scene.environment = envA.texture;
    scene.environmentIntensity = (lerp(1.25, 1.42, ss(-4, 10, deg)) * lerp(1, .86, ss(3, 14, deg) * (1 - dim)) + 1.5 * ss(-3, -9, deg) + 1.70 * dim * ss(-2, 6, deg)) * lerp(1, GREY.env, lidK);
    U.uShn.value = lerp(1, 1 / (GREY.env * GREY.open), lidK); // the softer light under cloud is for dull things: water, wet roads and glass mirror the sky as bright as it is
    return { deg, mdeg, moon: mo.lit, hid, dim, thin, cl: K[4], dir, sun: bareSun, body, hidden: hid > .6 }; }

  // ----- cloud over the ground: how much of the sun (or moon) reaches each point, from the same clouds the sky draws
  function shade(all) { SU.drift.value.set(run[0], run[1], run[2], run[3]); SU.drift2.value.set(run[4], run[5]); const D = A.d, y = Math.max(dir.y, .03), cx = SU.cut.value.x, cy = SU.cut.value.y, fx = SU.full.value.x, fy = SU.full.value.y, k1 = (v, lo, hi) => { const t = clamp((v - lo) / (hi - lo), 0, 1); return t * t * (3 - 2 * t); };
    const gone = (x, z) => { const lx = (dir.x / (y + .13) + x / BASE) * .62 - run[0], lz = (dir.z / (y + .13) + z / BASE) * .62 - run[1], l = Math.max(cx > 1 ? 0 : k1(heap(lx, lz), cx - .055, cx + .055), fx), mx = (dir.x / (y + .2) + x / 3000) * 1.5 - run[2], mz = (dir.z / (y + .2) + z / 3000) * 1.5 - run[3], m = Math.max(cy > 1 ? 0 : k1(flock(mx, mz), cy - .045, cy + .09), fy); return (1 - l * (1 - tLow)) * (1 - m * (1 - tMid)); };
    const ox = (Math.round(cam.position.x / CELL) - GRID / 2) * CELL, oz = (Math.round(cam.position.z / CELL) - GRID / 2) * CELL, plain = lidK > 0 || (cx > 1 && cy > 1); D.set([ox, oz, 1 / CELL, 0], 12); if (all || !plain) for (let j = 0; j < GRID; j++) for (let i = 0; i < GRID; i++) spots[j * GRID + i] = plain ? 1 : gone(ox + i * CELL, oz + j * CELL); A.shade(spots);
    // where you stand is smoothed in time: the edge of a shadow takes a second or two to pass
    const g = [(cam.position.x - ox) / CELL, (cam.position.z - oz) / CELL], a = Math.floor(g[0]), b = Math.floor(g[1]), u = g[0] - a, v = g[1] - b, q = (i, j) => spots[j * GRID + i]; share = (q(a, b) * (1 - u) + q(a + 1, b) * u) * (1 - v) + (q(a, b + 1) * (1 - u) + q(a + 1, b + 1) * u) * v; U.uBounce.value.setRGB(...bounce).multiplyScalar(share); A.send(); }
  let eased = 1, last = 0, drawn = 0, was = 0; function frame(t, wind) { const dt = clamp(t - last, 0, .1); last = t; if (!W) return; const v = Math.max(4, W.wind) / 3.6, [x, z] = wind; // cloud moves faster than the wind in the street, and faster the higher it is
    const l = v * 1.7 / BASE * .62 * dt, m = v * 2.4 / 3000 * 1.5 * dt, h = v * 3.2 / 8000 * dt; run[0] += x * l; run[1] += z * l; run[2] += x * m; run[3] += z * m; run[4] += x * h; run[5] += z * h; if (t - drawn > .05 || t < drawn) { drawn = t; shade(false); } follow(dt); }
  // the eye opens a little when the sun goes in
  function follow(dt) { const want = lerp(1.08, 1, clamp(share, 0, 1)); eased = dt === null || first ? want : lerp(eased, want, 1 - Math.exp(-dt / 2.5)); first = false; const sunny = clamp(bareSun / 6, 0, 1); rd.toneMappingExposure = expo * lerp(1, eased, sunny); }
  return { SU, sun, dir, set: (ms, w) => { if (Math.abs(ms - was) > 3e5) first = true; was = ms; const r = set(ms, w); follow(first ? null : 0); return r; }, frame, get share() { return share; }, bare: { get intensity() { return bareSun; } }, dirOf }; } // bare: the real sun or moon alone, without the soft light of a grey sky
