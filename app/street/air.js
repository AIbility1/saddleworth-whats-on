// The air between you and things, shared by everything drawn: haze and fog, mist lying in the valley, and the shadows of passing clouds.
// All of it sits in one small block of numbers that every drawing program reads, so no other file has to know about it.
import * as T from './lib/three.street.js';
export const GRID = 16, CELL = 190; // cloud shade over the ground: 16 x 16 points, this many metres apart
export const BLOCK = `layout(std140) uniform Air{vec4 aFog,aGlo,aSun,aGrid,aMist,aSh[${GRID * GRID}];};
vec3 airCol(vec3 v){float m=max(dot(v,aSun.xyz),0.);return aFog.rgb+aGlo.rgb*(pow(m,6.)*.35+pow(m,40.)*.5);}
float airMist(float up,float d){if(aMist.x<=0.)return 0.;float h=aMist.y,q=clamp(up/h,-8.,60.);return aMist.x*exp(-max(cameraPosition.y-aMist.z,-h)/h)*d*(abs(q)<.02?1.-.5*q:(1.-exp(-q))/q);}`;
export const AIR = `${BLOCK}
// a sliver of a triangle can come out as not-a-number: call it black, and let the air lie over it
vec3 airOver(vec3 c,vec3 P){float s=c.r+c.g+c.b,l=dot(P,P);if(isnan(s)||isinf(s))c=vec3(0.);if(isnan(l)||isinf(l))return aFog.rgb;float d=max(sqrt(l),1e-3);return mix(c,airCol(P/d),1.-exp(-aFog.w*d-airMist(P.y,d)));}
float airSun(vec3 w){vec2 g=clamp((w.xz-aGrid.xy)*aGrid.z,0.,${GRID - 1}.-.001),i=floor(g),f=g-i;f=f*f*(3.-2.*f);vec4 s=aSh[int(i.y)*${GRID}+int(i.x)];return mix(mix(s.x,s.y,f.x),mix(s.z,s.w,f.x),f.y);}`;

export function makeAir(rd) {
  const gl = rd.getContext(), d = new Float32Array(20 + GRID * GRID * 4), buf = gl.createBuffer(); d.fill(1, 20);
  // each point is stored with its three neighbours, so a pixel needs only one look-up
  const shade = (s) => { for (let j = 0; j < GRID; j++) for (let i = 0; i < GRID; i++) { const k = j * GRID + i, r = i < GRID - 1 ? 1 : 0, u = j < GRID - 1 ? GRID : 0, o = 20 + k * 4; d[o] = s[k]; d[o + 1] = s[k + r]; d[o + 2] = s[k + u]; d[o + 3] = s[k + u + r]; } };
  const send = () => { gl.bindBuffer(gl.UNIFORM_BUFFER, buf); gl.bufferData(gl.UNIFORM_BUFFER, d, gl.DYNAMIC_DRAW); gl.bindBufferBase(gl.UNIFORM_BUFFER, 0, buf); };
  // three.js puts fog on after the picture has been turned into screen colours, so it never matched the sky behind. Do it before, in light
  const was = gl.shaderSource; gl.shaderSource = function (s, t) {
    if (t.includes('varying float vFogDepth;')) { if (t.includes('vFogDepth = - mvPosition.z;')) t = t.replace('varying float vFogDepth;', 'varying float vFogDepth;varying vec3 vAirP;').replace('vFogDepth = - mvPosition.z;', 'vFogDepth=-mvPosition.z;vAirP=(vec4(mvPosition.xyz,0.)*viewMatrix).xyz;');
      else t = t.replace('varying float vFogDepth;', () => `varying float vFogDepth;varying vec3 vAirP;\n${AIR}`).replace(/#if defined\( TONE_MAPPING \)\s*gl_FragColor/, (m) => '#ifdef USE_FOG\ngl_FragColor.rgb=airOver(gl_FragColor.rgb,vAirP);\n#endif\n' + m).replace('gl_FragColor.rgb = mix( gl_FragColor.rgb, fogColor, fogFactor );', '')
        .replace(/getDirectionalLightInfo\( directionalLight, directLight \);/g, (m) => m + 'directLight.color*=airSun(cameraPosition-(vec4(vViewPosition,0.)*viewMatrix).xyz);'); }
    return was.call(gl, s, t); };
  send(); return { d, shade, send }; }

// ---------- one picture of soft lumps, read the same way by the graphics card and by the sums below, so a cloud drawn over the sun really dims the street
const S = 256, px = new Uint8Array(S * S); { let r = 20260; for (let i = 0; i < px.length; i++) { r = (Math.imul(r, 1103515245) + 12345) >>> 0; px[i] = (r >>> 16) & 255; } }
export const lumps = new T.DataTexture(px, S, S, T.RedFormat); lumps.wrapS = lumps.wrapT = T.RepeatWrapping; lumps.minFilter = lumps.magFilter = T.LinearFilter; lumps.colorSpace = T.NoColorSpace; lumps.needsUpdate = true;
const at = (i, j) => px[(j & 255) * S + (i & 255)] / 255, N = (x, y) => { const i = Math.floor(x), j = Math.floor(y); let u = x - i, v = y - j; u = u * u * (3 - 2 * u); v = v * v * (3 - 2 * v); return (at(i, j) * (1 - u) + at(i + 1, j) * u) * (1 - v) + (at(i, j + 1) * (1 - u) + at(i + 1, j + 1) * u) * v; };
export const heap = (x, y) => { const w = N(x * .7 + 3, y * .7 + 3) * .6; x += w; y += w; let s = 0, a = .5; for (let i = 0; i < 6; i++) { const k = N(x, y); s += a * (i < 2 ? k : 1 - Math.abs(k * 2 - 1) * .9); x = x * 2.07 + 5.1; y = y * 2.07 + 2.7; a *= .5; } return s; };
export const flock = (x, y) => .5 * N(x * .45 + 7, y * .45 + 7) + .33 * N(x * 2.1, y * 2.1) + .17 * N(x * 5.3 + 3, y * 5.3 + 3);
export const veil = (x, y) => .5 * N(x, y) + .28 * N(x * 2.1 + 7, y * 2.1 + 7) + .15 * N(x * 4.3 + 2, y * 4.3 + 2) + .07 * N(x * 9.1, y * 9.1);
export const LUMPS = `uniform sampler2D uNse;float N(vec2 p){vec2 i=floor(p),f=p-i;f=f*f*(3.-2.*f);return texture2D(uNse,(i+f+.5)/${S}.).r;}
float heap(vec2 p,int n){p+=N(p*.7+3.)*.6;float s=0.,a=.5;for(int i=0;i<6;i++){if(i>=n)break;float k=N(p);s+=a*(i<2?k:1.-abs(k*2.-1.)*.9);p=p*2.07+vec2(5.1,2.7);a*=.5;}return s;}
float flock(vec2 p){return .5*N(p*.45+7.)+.33*N(p*2.1)+.17*N(p*5.3+3.);}
float veil(vec2 p){return .5*N(p)+.28*N(p*2.1+7.)+.15*N(p*4.3+2.)+.07*N(p*9.1);}`;
// how high the lumps must stand for a given share of the sky to be covered
const table = (f) => { const a = []; for (let i = 0; i < 4000; i++) a.push(f((i * 7.31) % 251, (i * 3.77) % 241)); return a.sort((p, q) => q - p); };
const cut = (t) => (c) => (c <= .015 ? 2 : t[Math.min(t.length - 1, Math.floor(c * t.length))]); export const heapCut = cut(table(heap)), flockCut = cut(table(flock)), veilCut = cut(table(veil));
