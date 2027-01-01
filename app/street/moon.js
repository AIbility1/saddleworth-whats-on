// The moon: a lit ball, so its shape and which way it leans come out right by themselves, with the dark seas where they are on the real one, and the crater Tycho.
// Drawn 1.7 degrees across, where the real one is half a degree: at its true size it is five dots wide on a phone. Its light side, place and tilt are true.
import * as T from './lib/three.street.js';
export const SIZE = .0148, ROUND = 7; // half its width, in radians, and how many times that its glow reaches
// light laid over light. It leaves the fourth number alone, so the finish (styles.js) can tell a spot with only stars in it from one with something in front (custom mixing; 200 is none, 201 is all: our cut-down three.js does not export the names)
export const LIGHT = { blending: 5, blendSrc: 201, blendDst: 201, blendSrcAlpha: 200, blendDstAlpha: 201 };
const SEAS = [[-.25, .53, .32], [.28, .46, .2], [.48, .14, .24], [.83, .29, .11], [.73, -.1, .17], [.53, -.26, .11], [-.62, .3, .3], [-.64, -.02, .26], [-.58, -.4, .13], [-.24, -.33, .24], [.02, .2, .12]], n = (v) => v.toFixed(3);
export function makeMoon({ pole, U, sky, end }) { // pole: which way the top of the world points
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(new Float32Array([-1, -1, 0, 1, -1, 0, 1, 1, 0, -1, 1, 0].map((v) => v * ROUND)), 3)); g.setIndex([0, 1, 2, 0, 2, 3]);
  return new T.Mesh(g, new T.ShaderMaterial({ uniforms: U, side: T.DoubleSide, depthTest: false, depthWrite: false, ...LIGHT,
    vertexShader: `varying vec2 q;varying vec3 R,Y;varying float a;${sky}\nvoid main(){vec3 P=vec3(${pole.map(n)});Y=normalize(P-moonD*dot(P,moonD));R=cross(moonD,Y);q=position.xy;a=through(moonD);gl_Position=projectionMatrix*vec4(mat3(viewMatrix)*(moonD+(R*q.x+Y*q.y)*${SIZE}),1.);}`,
    fragmentShader: `varying vec2 q;varying vec3 R,Y;varying float a;uniform vec3 moonD,sunD;uniform float night,moonK;${'uniform sampler2D uNse;'}
      float lump(vec2 p){vec2 i=floor(p),f=p-i;f=f*f*(3.-2.*f);return texture2D(uNse,(i+f+.5)/256.).r;}
      void main(){float d=length(q),sea=0.;vec2 w=q+(vec2(lump(q*3.1+20.),lump(q*3.1+51.))-.5)*.09;${SEAS.map(([x, y, r]) => `sea=max(sea,smoothstep(${n(r * 1.12)},${n(r * .84)},length(w-vec2(${n(x)},${n(y)}))));`).join('')}
      vec3 s=R*q.x+Y*q.y-moonD*sqrt(max(0.,1.-d*d));float e=fwidth(d),lit=smoothstep(-.02,.16,dot(s,sunD)),ball=smoothstep(1.+e*.5,1.-e*.5,d);
      vec3 c=vec3(1.,.95,.82)*lit*(1.-.5*sea+.12*smoothstep(.16,.02,length(q-vec2(-.13,-.68))))*mix(.30,.95,night)*ball+vec3(.010,.013,.022)*night*ball;
      float k=max(0.,1.-d/${n(ROUND)});c+=vec3(.55,.68,1.)*.16*k*k*k*moonK*(1.-ball);
      c*=mix(vec3(1.,.60,.30),vec3(1.),smoothstep(.02,.30,moonD.y));gl_FragColor=vec4(c*a,1.);${end}` })); }
