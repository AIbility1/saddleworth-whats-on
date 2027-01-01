// How light becomes a picture. The curve is shared by every screen; the passes after it (soft shade in corners and under things,
// a little glow round what is bright, the faintest grain) are for computers only, because a phone cannot spare the time.
import * as T from './lib/three.street.js';

// For rain, snow and smoke: whatever is thin, near, and drawn over the picture a little at a time. The picture's fourth number says what each dot is (a lit window, a landmark: styles.js, skyline.js), so they
// mix their colour into what is behind and leave that number as it was, or a far mast would lose its mark and go white behind every drop. Over bare sky, where it is 0, they still put their own.
// Three's own numbers for: colour mixed as usual, and the larger of the two for the fourth. The cut-down library does not name them
export const OVER = { transparent: true, depthWrite: false, blending: 5, blendEquation: 100, blendSrc: 204, blendDst: 205, blendEquationAlpha: 104 };

// a camera's curve: straight through the middle, a gentle foot, and a long soft shoulder so skies and lamps never clip.
// part of the curve runs on brightness alone, so strong light stays its own colour instead of turning orange
const CURVE = `
vec3 filmCurve(vec3 x){vec3 toe=.21*pow(max(x,vec3(0.))/.21,vec3(1.52));vec3 sh=1.-.476*exp(-(x-.524)/.476);return mix(mix(toe,x,smoothstep(.0,.21,x)),sh,step(.524,x));}
vec3 film(vec3 c){c*=1.22;float l=max(1e-5,dot(c,vec3(.25,.62,.13)));vec3 a=filmCurve(c),b=c*(filmCurve(vec3(l)).r/l);vec3 o=mix(a,min(b,vec3(1.)),.35);float g=dot(o,vec3(.25,.62,.13));return clamp(mix(vec3(g),o,.98),0.,1.);}
`;
// leaves, drawn by the graphics card on whatever flat piece carries them: how much is covered, how bright, and which way each one is turned
export const LEAVES = `
vec4 leavesAt(vec2 p,float sq){vec2 c=floor(p),f=p-c;float top=-1.;vec4 o=vec4(0.,.5,0.,0.);
  for(int y=-1;y<2;y++)for(int x=-1;x<2;x++){vec2 g=vec2(float(x),float(y));float r=h3(vec3(c+g,sq)),r2=fract(r*57.31),r3=fract(r*131.7),r4=fract(r*311.1);if(r4<top)continue;
    vec2 q=f-g-vec2(.15+.7*r,.15+.7*r2);float a=r3*6.2832,ca=cos(a),sa=sin(a);q=vec2(ca*q.x+sa*q.y,-sa*q.x+ca*q.y)/(.62+.26*r2);float w=.52*(1.-q.x*q.x)*(1.-.28*q.x)-abs(q.y),e=fwidth(w)+.02;float k=abs(q.x)<1.?smoothstep(-e,e,w):0.;
    if(k>.4){top=r4;o=vec4(k,(.55+.75*r4)*(.92+.16*step(q.y,0.))*(1.-.25*smoothstep(.05,.0,abs(q.y))),r-.5,r3-.5);}}
  return o;}
vec2 flatten(vec3 w,vec3 n){vec3 t=normalize(cross(n,abs(n.y)>.9?vec3(1.,0.,0.):vec3(0.,1.,0.)));return vec2(dot(w,t),dot(w,cross(n,t)));}
vec2 squash(vec3 w,vec3 n){n=abs(n);return n.y>n.x&&n.y>n.z?w.xz:n.x>n.z?w.zy:w.xy;}
`;

export function setCurve(rd) {
  const was = 'vec3 CustomToneMapping( vec3 color ) { return color; }', k = 'tonemapping_pars_fragment';
  if (T.ShaderChunk[k].includes(was)) T.ShaderChunk[k] = T.ShaderChunk[k].replace(was, () => CURVE + 'vec3 CustomToneMapping(vec3 color){return film(color*toneMappingExposure);}');
  // at the rim of a shape a value can run a hair out of range; one bad sample would blacken the whole pixel
  const o = 'opaque_fragment'; if (!T.ShaderChunk[o].includes('min(gl_FragColor')) T.ShaderChunk[o] += '\ngl_FragColor = max(min(gl_FragColor, vec4(60.)), vec4(0.));\n';
  rd.toneMapping = T.CustomToneMapping;
}
// under cloud a camera opens up: the sky goes nearly white and the street comes out as light as the eye sees it. Says how much, from the sun
let base = 1, set = 0;
export function expose(rd, sun, deg) { if (rd.toneMappingExposure !== set) base = rd.toneMappingExposure; const day = Math.min(1, Math.max(0, (deg + 4) / 8)), dull = 1 - Math.min(1, sun / 3.2); set = rd.toneMappingExposure = base * (1 + .18 * day * dull); }

export function makePost({ rd, scene, cam, look = null, finishAs = null }) {
  const half = (o = {}) => new T.WebGLRenderTarget(4, 4, { type: T.HalfFloatType, depthBuffer: false, ...o }), depth = new T.DepthTexture(4, 4);
  const main = new T.WebGLRenderTarget(4, 4, { type: T.HalfFloatType, samples: 4, depthTexture: depth }), shade = half(), soft = half(), glow = half({ generateMipmaps: true, minFilter: T.LinearMipmapLinearFilter });
  const u = { tC: { value: main.texture }, tD: { value: depth }, tS: { value: shade.texture }, tA: { value: soft.texture }, tG: { value: glow.texture }, uP: { value: new T.Vector4() }, uPx: { value: new T.Vector2() }, uHx: { value: new T.Vector2() }, uGx: { value: new T.Vector2() }, uE: { value: 1 }, uT: { value: 0 }, uFog: { value: 0 }, uSee: { value: 0 }, uLite: { value: look && !look.ao ? 1 : 0 }, uCam: { value: cam.matrixWorld }, uTod: { value: new T.Vector2(0, 0) }, uWx: { value: new T.Vector4(0, 0, 0, 0) } };
  const eye = `uniform sampler2D tD;uniform vec4 uP;uniform vec2 uPx,uHx;varying vec2 v;
    float zAt(vec2 q){return -uP.w/(texture2D(tD,q).r*2.-1.+uP.z);}
    vec3 at(vec2 q){float z=zAt(q);return vec3((q*2.-1.)*-z/uP.xy,z);}`;
  const pass = (f) => { const m = new T.ShaderMaterial({ uniforms: u, depthTest: false, depthWrite: false, toneMapped: false, vertexShader: 'varying vec2 v;void main(){v=position.xy*.5+.5;gl_Position=vec4(position.xy,0.,1.);}', fragmentShader: f }), s = new T.Scene(), g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(new Float32Array([-1, -1, 0, 3, -1, 0, -1, 3, 0]), 3)); const o = new T.Mesh(g, m); o.frustumCulled = false; s.add(o); return (t) => { rd.setRenderTarget(t); rd.render(s, cam); }; };
  // how much of the sky each spot can see past what is near it, looked for within a stride of it
  const N = 14, occlude = pass(`${eye}
    void main(){vec3 p=at(v);if(p.z<-95.){gl_FragColor=vec4(1.,p.z,0.,1.);return;}
      vec3 r=at(v+vec2(uPx.x,0.)),l=at(v-vec2(uPx.x,0.)),t=at(v+vec2(0.,uPx.y)),b=at(v-vec2(0.,uPx.y));
      vec3 dx=abs(r.z-p.z)<abs(p.z-l.z)?r-p:p-l,dy=abs(t.z-p.z)<abs(p.z-b.z)?t-p:p-b;vec3 n=normalize(cross(dx,dy));
      vec2 c=mod(floor(gl_FragCoord.xy),4.);float k=mod(c.x*5.+c.y*9.+floor(c.y*.5)*3.,16.)/16.;float a0=k*6.2832,s=0.,R=1.15;vec2 sc=uP.xy*.5/-p.z;
      for(int i=0;i<${N};i++){float f=(float(i)+.35+.6*fract(k*7.3+.11))/${N}.,rr=R*pow(f,2.1)+.012*-p.z*.12,a=a0+float(i)*2.39996;vec2 q=v+vec2(cos(a),sin(a))*rr*sc;if(q.x<0.||q.y<0.||q.x>1.||q.y>1.)continue;
        vec3 d=at(q)-p;float dd=dot(d,d),w=max(0.,1.-dd/(R*R*1.2));s+=w*max(0.,dot(d,n)/sqrt(dd+1e-5)-.07-.003*-p.z);}
      float o=max(.22,pow(clamp(1.-s/${N}.,0.,1.),4.2));gl_FragColor=vec4(mix(o,1.,smoothstep(45.,95.,-p.z)),p.z,0.,1.);}`);
  const smooth = pass(`${eye}uniform sampler2D tS;void main(){vec4 m=texture2D(tS,v);float s=0.,w=0.;for(int y=0;y<4;y++)for(int x=0;x<4;x++){vec4 q=texture2D(tS,v+(vec2(float(x),float(y))-1.5)*uHx);float k=max(.0005,1.-abs(q.g-m.g)/(.05-.012*m.g));s+=q.r*k;w+=k;}gl_FragColor=vec4(s/w,m.g,0.,1.);}`);
  const spill = pass(`uniform sampler2D tC;uniform vec2 uPx;varying vec2 v;void main(){vec3 s=vec3(0.);for(int y=0;y<2;y++)for(int x=0;x<2;x++)s+=min(texture2D(tC,v+(vec2(float(x),float(y))*2.-1.)*uPx).rgb,vec3(14.));gl_FragColor=vec4(s*.25,1.);}`);
  const finish = pass(look ? finishAs(look, eye) : `${eye}uniform sampler2D tC,tA,tG;uniform vec2 uGx;uniform float uE,uT,uFog,uSee,uLite;${CURVE}
    vec3 wide(float l,float o){vec2 e=uGx*o;return .25*(textureLod(tG,v+e*vec2(1.,.4),l).rgb+textureLod(tG,v+e*vec2(-.4,1.),l).rgb+textureLod(tG,v+e*vec2(-1.,-.4),l).rgb+textureLod(tG,v+e*vec2(.4,-1.),l).rgb);}
    void main(){vec3 c=texture2D(tC,v).rgb;float z=zAt(v),s=0.,w=0.;vec2 h=v/uHx-.5,b=floor(h),f=h-b;for(int y=0;y<2;y++)for(int x=0;x<2;x++){vec2 o=vec2(float(x),float(y));vec4 q=texture2D(tA,(b+o+.5)*uHx);vec2 g=mix(1.-f,f,o);float k=g.x*g.y*max(.002,1.-abs(q.g-z)/(.06-.02*z))+1e-5;s+=q.r*k;w+=k;}
      float ao=mix(s/w,1.,uLite),lum=dot(c,vec3(.25,.62,.13))*uE;ao=mix(ao,1.,.55*smoothstep(.25,.9,lum));ao=mix(1.,ao,exp(-uFog*uFog*z*z));c*=mix(vec3(ao),vec3(1.),.10*(1.-ao)*vec3(1.4,1.,.7));
      vec3 g=wide(1.,2.)*.40+wide(3.,9.)*.34+wide(4.6,26.)*.26;c=mix(c,g,.04);vec2 e=(v-.5)*vec2(1.,.8);c*=1.-.30*dot(e,e);
      c=film(c*uE);c=mix(c*12.92,1.055*pow(max(c,vec3(1e-6)),vec3(1./2.4))-.055,step(.0031308,c));
      vec3 gp=fract(vec3(gl_FragCoord.xyx+uT*vec3(17.3,9.1,17.3))*.1031);gp+=dot(gp,gp.yzx+33.33);float r=fract((gp.x+gp.y)*gp.z)+fract((gp.y+gp.z)*gp.x)-1.;gl_FragColor=vec4(c+r*.011*(1.-.5*c.g),1.);if(uSee>.5)gl_FragColor=vec4(vec3(ao),1.);}`);
  let W = 0, H = 0, n = 0, was = 0, pace = 16, slow = 0; // a computer that cannot keep up for a while goes without the corner shade
  const fit = () => { const w = rd.domElement.width, h = rd.domElement.height; if (w === W && h === H) return; W = w; H = h; /* a finer picture needs less smoothing of its edges, and that pays for the extra dots */ const sm = rd.getPixelRatio() >= 1.2 ? 2 : 4; if (main.samples !== sm) { main.samples = sm; main.dispose(); } main.setSize(w, h); const a = Math.ceil(w / 2), b = Math.ceil(h / 2), c = Math.ceil(w / 4), d = Math.ceil(h / 4); shade.setSize(a, b); soft.setSize(a, b); glow.setSize(c, d); u.uPx.value.set(1 / w, 1 / h); u.uHx.value.set(1 / a, 1 / b); u.uGx.value.set(1 / c, 1 / d); };
  return { target: main, u, draw: () => { fit(); const t = performance.now(), d = t - was; was = t; if (d < 400) { pace += (d - pace) * .05; slow = pace > 42 ? slow + 1 : 0; if (slow > 150 && !u.uLite.value && !look) u.uLite.value = 1; } const e = cam.projectionMatrix.elements; u.uP.value.set(e[0], e[5], e[10], e[14]); u.uE.value = rd.toneMappingExposure; u.uFog.value = scene.fog ? scene.fog.density : 0; u.uT.value = n = (n + 1) % 61; rd.setRenderTarget(main); const full = rd.getClearAlpha(); if (look) rd.setClearAlpha(0); /* nothing there: the stars may show */ rd.render(scene, cam); rd.setClearAlpha(full); const auto = rd.shadowMap.needsUpdate; rd.shadowMap.needsUpdate = rd.info.autoReset = false; if (!u.uLite.value) { occlude(shade); smooth(soft); } spill(glow); finish(null); rd.shadowMap.needsUpdate = auto; rd.info.autoReset = true; } };
}
