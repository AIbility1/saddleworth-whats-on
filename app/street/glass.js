// Window glass. The street around you is drawn, small, in all six directions, and each pane looks up what it would really mirror.
// The picture is taken again as you move, one direction a frame, and the old one fades into the new.
import * as T from './lib/three.street.js';
const N = 320, FACES = [[[1, 0, 0], [0, 0, 1], [0, 1, 0]], [[-1, 0, 0], [0, 0, -1], [0, 1, 0]], [[0, 0, 1], [-1, 0, 0], [0, 1, 0]], [[0, 0, -1], [1, 0, 0], [0, 1, 0]], [[0, 1, 0], [1, 0, 0], [0, 0, 1]], [[0, -1, 0], [1, 0, 0], [0, 0, -1]]]; // looks, right, up

// one lean for each pane, worked out from which corners belong together
export function leanPanes(g) { const n = g.attributes.position.count, P = g.attributes.position.array, ix = g.index.array, a = new Float32Array(n * 2), up = new Int32Array(n).map((_, i) => i), top = (i) => { while (up[i] !== i) i = up[i] = up[up[i]]; return i; }; for (let i = 0; i < ix.length; i += 3) { up[top(ix[i + 1])] = top(ix[i]); up[top(ix[i + 2])] = top(ix[i]); } for (let i = 0; i < n; i++) { const t = top(i), h = Math.sin(P[t * 3] * 12.9 + P[t * 3 + 1] * 78.2 + P[t * 3 + 2] * 37.7) * 43758.5; a[i * 2] = (h - Math.floor(h) - .5) * .012; a[i * 2 + 1] = (h * 7 - Math.floor(h * 7) - .5) * .008; } return new T.BufferAttribute(a, 2); }

export function makeGlass({ rd, scene, me, surf, yc, U, noise, hide }) {
  const shot = () => ({ t: new T.WebGLRenderTarget(N * 3, N * 2, { type: T.HalfFloatType }), p: new T.Vector3(0, -999, 0), mid: 0 });
  let a = shot(), b = shot(), face = -1, fade = 1, stale = true, lens = null; const eye = new T.Vector3();
  const u = { uA: { value: a.t.texture }, uB: { value: b.t.texture }, uPa: { value: new T.Vector4() }, uPb: { value: new T.Vector4() }, uFade: { value: 1 }, uGlow: { value: 1 }, uHaze: { value: 0 }, uT: U.uT };
  const mat = new T.ShaderMaterial({ uniforms: u, transparent: true, depthWrite: false, side: T.DoubleSide,
    vertexShader: 'attribute vec2 aT;varying vec2 tl;varying vec3 w,n;void main(){w=position;n=normal;tl=aT;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader: `varying vec2 tl;varying vec3 w,n;uniform sampler2D uA,uB;uniform vec4 uPa,uPb;uniform float uFade,uGlow,uHaze;${noise}
    vec3 cell(sampler2D s,vec2 q,vec2 at){q=clamp(q*.5+.5,.004,.996);return texture2D(s,(q+at)/vec2(3.,2.)).rgb;}
    vec3 around(sampler2D s,vec3 d){vec3 m=abs(d);vec2 q,at;if(m.x>=m.y&&m.x>=m.z){q=vec2(d.x>0.?d.z:-d.z,d.y)/m.x;at=vec2(d.x>0.?0.:1.,0.);}else if(m.z>=m.y){q=vec2(d.z>0.?-d.x:d.x,d.y)/m.z;at=d.z>0.?vec2(2.,0.):vec2(0.,1.);}else{q=vec2(d.x,d.y>0.?d.z:-d.z)/m.y;at=vec2(d.y>0.?1.:2.,1.);}return cell(s,q,at);}
    // the street is treated as a long box, so what a pane mirrors shifts as it should when you walk past
    vec3 seen(sampler2D s,vec4 p,vec3 r){vec3 lo=vec3(p.x-45.,p.y-2.4,p.w-8.2),hi=vec3(p.x+45.,p.y+6.5,p.w+8.2),e=1./(r+sign(r)*1e-5+step(abs(r),vec3(0.))*1e-5),t=max((lo-w)*e,(hi-w)*e);float k=min(t.x,t.z),near=1.-smoothstep(9.,14.,abs(w.z-p.w));vec3 hit=w+r*min(k,t.y),d=hit-p.xyz;if(t.y<k&&r.y>0.)d=mix(d,r*30.,smoothstep(0.,.25,r.y));return around(s,mix(r,normalize(d),near*step(0.,k)));}
    void main(){vec3 v=normalize(w-cameraPosition),m=normalize(n);if(dot(m,v)>0.)m=-m;
      // each pane leans a hair its own way, and old glass has the faintest wave in it
      m=normalize(m+vec3(tl.x*abs(m.z),tl.y,tl.x*abs(m.x))+(vec3(vn(w*1.1),vn(w*1.0+4.),vn(w*1.1+8.))-.5)*.0035);
      float c=clamp(-dot(m,v),0.,1.),f=.20+.80*pow(1.-c,4.2);vec3 r=reflect(v,m);vec3 col=mix(seen(uB,uPb,r),seen(uA,uPa,r),uFade);
      float dust=.012*smoothstep(.4,.9,vn(w*1.9));gl_FragColor=vec4(col*uGlow,clamp(f+dust,0.,1.)*exp(-uHaze*uHaze*dot(w-cameraPosition,w-cameraPosition)));
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
    }` });
  function side(i) {
    if (!lens) { lens = new T.PerspectiveCamera(90, 1, .15, 1200); } const [f, , up] = FACES[i], t = a.t, x = (i % 3) * N, y = Math.floor(i / 3) * N;
    lens.position.copy(a.p); lens.up.set(...up); lens.lookAt(a.p.x + f[0], a.p.y + f[1], a.p.z + f[2]); lens.updateMatrixWorld();
    t.viewport.set(x, y, N, N); t.scissor.set(x, y, N, N); t.scissorTest = true; const tm = rd.toneMapping, wet = U.uMirOn.value; rd.toneMapping = 0; U.uMirOn.value = 0; const back = hide(); rd.setRenderTarget(t); rd.clear(); rd.render(scene, lens); rd.setRenderTarget(null); back(); rd.toneMapping = tm; U.uMirOn.value = wet;
  }
  function begin() { [a, b] = [b, a]; const z = yc(me.x) + 8.3, on = Math.abs(me.z - z) < 11; a.p.set(me.x, surf(me.x, on ? z : me.z) + 2.4, on ? z : me.z); a.mid = a.p.z; face = 0; stale = false; }
  function done() { face = -1; fade = 0; u.uA.value = a.t.texture; u.uB.value = b.t.texture; u.uPa.value.set(a.p.x, a.p.y, a.p.z, a.mid); u.uPb.value.set(b.p.x, b.p.y, b.p.z, b.mid); u.uFade.value = 0; }
  return { mat, u, again: () => { stale = true; },
    // all at once, for the first picture and for jumps; otherwise a side at a time
    now: () => { begin(); for (let i = 0; i < 6; i++) side(i); done(); fade = 1; u.uFade.value = 1; },
    frame: (dt) => { if (face >= 0) { side(face++); if (face > 5) done(); return; } if (fade < 1) { fade = Math.min(1, fade + dt * 2.5); u.uFade.value = fade; return; } eye.set(me.x, 0, me.z); if (stale || Math.hypot(a.p.x - me.x, 0) > 6 || (Math.abs(me.z - a.p.z) > 13)) begin(); } };
}
