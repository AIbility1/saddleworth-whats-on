// The landmarks you look up and see from the valley: the mast on Wharmton, the memorial on Pots and Pans. All of them in one drawing; which ones is settled by scripts/street/skyline.mjs.
// Near to, the real thing is drawn by the piece of the map it stands in. From a couple of hundred metres it is thinner than a dot of a phone's screen, and the sky is painted in
// over any dot whose middle it misses, so it went altogether; further off still its piece of the map is not there at all. From FROM metres on this stands in for it.
// How it stays true. A phone's picture is about a third of the size things look in life, so a mast 1.6 m wide and 1.3 km off is a hairline there and plain to see here. It is drawn
// a dot or two wide and never less, at its real height, and where that is wider than it should be, or it is a lattice, the sky shows through it (styles.js, finish): by as much as it should,
// down to FAINT, or a far mast would hardly be there. So every lattice is drawn at FAINT, whatever its share of metal in the list.
// Against the sky it is hazed less than the hill it stands on on a clear day, as a thing picked out there is; against the ground it is hazed as the ground is; and rain, snow and fog take it as soon as they take the hill.
// Its mark is the picture's fourth number, and only what is drawn with OVER (look.js) or hides it altogether may be drawn on top of it.
import * as T from './lib/three.street.js';
export const FROM = [130, 190], CODE = 8; // where it takes over, in metres; and its mark in the picture: 8, and then how much of the dot it fills
const COLOUR = { steel: '#565c66', grit: '#5d5348', slate: '#3f4a57' }, FAINT = .62; // the faintest a dot of it may be

// In the finish, before the haze: what a dot of a landmark is seen against. Against the ground it is seen through to what stands beside it, and takes the haze as that does (up is false).
// Against the sky (up) it wears thin with the haze and lets the sky behind show, so in rain, snow and fog it goes into the sky it stands in and is never paler than it. The sky is not painted yet, so both wait.
export const THROUGH = `float mk=step(${CODE - .1},m.a)*step(m.a,${CODE + 1.1}),solid=mix(1.,m.a-${CODE}.,mk),hz=-z*mix(1.,mix(1.,.18,smoothstep(250.,700.,-z)),mk);bool up=mk>.5;
    if(up){vec2 so=vec2(uPx.x*5.,0.);vec4 sa=textureLod(tC,p+so,0.),sb=textureLod(tC,p-so,0.);vec2 sd=vec2(textureLod(tD,p+so,0.).r,textureLod(tD,p-so,0.).r);
      vec2 sz=step(sd,vec2(.999999))*step(-uP.w/(sd*2.-1.+uP.z),vec2(z*.5));/* ground near it, and not a chimney by you */
      float ga=sz.x*step(sa.a,7.),gb=sz.y*step(sb.a,7.);if(ga+gb>0.){c=mix((sa.rgb*ga+sb.rgb*gb)/(ga+gb)*uE,c,solid);solid=1.;hz=-z;up=false;}}`;

export function makeSkyline({ scene, rd, U }) {
  const least = { value: 1 }, api = { mesh: null, frame: () => { least.value = rd.getPixelRatio() >= 1.3 ? 2 : 1; } };
  fetch(new URL('./data/skyline.json', import.meta.url)).then((r) => { if (!r.ok) throw new Error('skyline.json ' + r.status); return r.json(); }).then((L) => {
    const P = [], A = [], C = [], c = new T.Color(); for (const o of L) for (const [y0, y1, w0, w1, full] of o.p) { P.push(...o.at, full); A.push(y0, y1, w0, w1); c.set(COLOUR[o.k]); C.push(c.r, c.g, c.b); }
    const g = new T.InstancedBufferGeometry(); g.setAttribute('position', new T.BufferAttribute(new Float32Array([-1, 0, 0, 1, 0, 0, 1, 1, 0, -1, 1, 0]), 3)); g.setIndex([0, 1, 2, 0, 2, 3]); for (const [k, v, n] of [['iP', P, 4], ['iA', A, 4], ['iC', C, 3]]) g.setAttribute(k, new T.InstancedBufferAttribute(new Float32Array(v), n)); g.instanceCount = P.length / 4;
    // each part is set out in whole dots of the screen. Only dots that lie wholly inside what is drawn are kept: half a dot against the sky comes out as a dark rim
    const m = new T.ShaderMaterial({ side: T.DoubleSide, uniforms: { uRes: U.uRes, uStE: U.uStE, uLeast: least }, vertexShader: `attribute vec4 iP,iA;attribute vec3 iC;uniform vec2 uRes;varying vec3 vC;varying vec4 vD;varying float vF;
      void main(){gl_Position=vec4(0.,0.,2.,1.);vC=iC;vF=iP.w;vD=vec4(0.);float far=distance(cameraPosition,iP.xyz),on=smoothstep(${FROM[0]}.,${FROM[1]}.,far);if(on<=0.)return;
        float foot=iA.x<=0.?-mix(.5,5.,smoothstep(600.,1200.,far)):iA.x;/* far off the hill is drawn coarsely, and may lie lower */
        vec3 a=iP.xyz+vec3(0.,foot,0.),b=iP.xyz+vec3(0.,iA.y,0.);a+=(cameraPosition-a)*.004;b+=(cameraPosition-b)*.004;/* a little nearer, and in the same place on the screen: in front of the real thing, which has no more depth than a few dots here */
        vec4 p=projectionMatrix*viewMatrix*vec4(a,1.),q=projectionMatrix*viewMatrix*vec4(b,1.);if(p.w<1.||q.w<1.)return;vec3 s=p.xyz/p.w,t=q.xyz/q.w;s.xy*=uRes*.5;t.xy*=uRes*.5;if(t.y-s.y<.01)return;
        vec2 w=iA.zw*projectionMatrix[1][1]*uRes.y*.5/vec2(p.w,q.w)*on;float y=position.y>.5?t.y+1.5:s.y-1.5,k=(y-s.y)/(t.y-s.y),half_=max(w.x,w.y)*.5+2.5;
        vD=vec4(position.x*half_,mix(w.x,w.y,k),y-s.y,t.y-y);vF=on<1.?-iP.w:iP.w;gl_Position=vec4((mix(s.x,t.x,k)+vD.x)/(uRes.x*.5),y/(uRes.y*.5),mix(s.z,t.z,k),1.);}`,
    fragmentShader: `uniform vec3 uStE;uniform float uLeast;varying vec3 vC;varying vec4 vD;varying float vF;
      void main(){float n=floor(vD.y+.5);if(vF>0.)n=max(n,uLeast);if(abs(vD.x)>=n*.5||vD.z<0.||vD.w<=0.)discard;gl_FragColor=vec4(vC/uStE.x,${CODE}.+clamp(vD.y/n*abs(vF),${FAINT},1.));}` });
    m.customProgramCacheKey = () => 'st-skyline'; const o = api.mesh = new T.Mesh(g, m); o.frustumCulled = false; o.matrixAutoUpdate = false; o.castShadow = o.receiveShadow = false; scene.add(o);
  }).catch((e) => console.error('skyline', e));
  return api;
}
