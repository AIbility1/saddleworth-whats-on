// Trees too far off to be drawn whole. Each is one flat picture turned to the eye, of the very shape that stands there when you come near: bare in winter, in leaf in summer.
// The pictures are taken once, in the browser, when the season is known: each shape from eight sides, and from level, a little above, well above and straight down, so that a wood looks like a wood from the air too.
// A picture holds which way the bark or the leaves faced (red and blue across, and up), and not their colour: the sun, the tint and the night fall on near and far alike.
import * as T from './lib/three.street.js';
export const NEAR = 82, GONE = 116; // metres from the eye: the pictures come in and the shapes go, bough by bough, between the two
const TILE = 128, HALF = .6, AZ = 8, EL = 4; // dots to a picture, half its width in heights of the tree, sides, heights of the eye

// what goes in the shapes' own drawing: every bough, or patch of leaves, goes at a distance of its own. `n` corners make one
export const going = (n, from = NEAR) => `{vec4 gc=modelMatrix*instanceMatrix*vec4(0.,.5,0.,1.);float gp=${n}!=18||length(normal)>1.001?fract(sin(float(gl_VertexID/${n})*12.9898+dot(gc.xz,vec2(7.13,3.77)))*43758.5453):1.;/* the stem goes last, and whole */transformed*=step(distance(gc.xyz,cameraPosition),mix(${from.toFixed(1)},${GONE.toFixed(1)},gp));}\n`;

export function makeFaraway({ rd, simple, leaf, bark }) {
  const rt = new T.WebGLRenderTarget(TILE * AZ * 2, TILE * EL * 2, { generateMipmaps: true, minFilter: T.LinearMipmapLinearFilter, magFilter: T.LinearFilter, samples: 4 }), uPic = { value: rt.texture }, uBare = { value: 0 };
  const lens = new T.PerspectiveCamera(50, 1, .1, 10);
  // one drawing for each shape puts all its pictures in their places
  const take = (shapes, bare) => { const sc = new T.Scene(), L = []; shapes.forEach((parts, k) => parts.forEach(([g, wood]) => { const G = new T.InstancedBufferGeometry(); for (const n of ['position', 'normal']) G.setAttribute(n, g.attributes[n]); G.instanceCount = AZ * EL;
      const m = new T.ShaderMaterial({ uniforms: { uK: { value: k }, uWood: { value: wood ? 1 : 0 } }, vertexShader: `uniform float uK;varying vec3 vN;void main(){float i=float(gl_InstanceID),az=mod(i,${AZ}.),el=floor(i/${AZ}.),a=az*${(Math.PI * 2 / AZ).toFixed(6)},e=el*${(Math.PI / 2 / (EL - 1)).toFixed(6)};
          vec3 c=vec3(cos(e)*sin(a),sin(e),cos(e)*cos(a)),r=vec3(cos(a),0.,-sin(a)),u=cross(c,r);float l=max(length(normal),1.);vec3 p=position+step(1.001,l)*normal/l*max(0.,.006-(l-1.)*.005)-vec3(0.,.5,0.);/* twigs as thick as they are drawn where the picture takes over */
          vN=normal/l;vec2 q=vec2(dot(p,r),dot(p,u))/${HALF}*.5+.5;q=(vec2(az+${AZ}.*mod(uK,2.),el+${EL}.*floor(uK*.5))+q)/vec2(${AZ * 2}.,${EL * 2}.);gl_Position=vec4(q*2.-1.,-dot(p,c)*.5,1.);}`,
        fragmentShader: 'uniform float uWood;varying vec3 vN;void main(){vec3 n=normalize(vN)*.5+.5;gl_FragColor=vec4(n.x,n.z,uWood>.5?0.:.25+.75*n.y,1.);}' });
      const o = new T.Mesh(G, m); o.frustumCulled = false; sc.add(o); L.push(o); }));
    const was = rd.getRenderTarget(), a = rd.getClearAlpha(), c = rd.getClearColor(new T.Color()), tone = rd.toneMapping; rd.toneMapping = 0; rd.setClearColor(0, 0); rd.setRenderTarget(rt); rd.clear(); rd.render(sc, lens); rd.setRenderTarget(was); rd.setClearColor(c, a); rd.toneMapping = tone; for (const o of L) { o.geometry.dispose(); o.material.dispose(); } uBare.value = bare ? 1 : 0; };
  const mat = simple('#ffffff', 'cov', { alphaToCoverage: true }, `vec2 pq=vQ.xy*.5+.5,pd=vec2(${TILE}.)*pq;float less=clamp(.25*log2(max(dot(dFdx(pd),dFdx(pd)),dot(dFdy(pd),dFdy(pd)))+1e-6),0.,1.);/* 0 where a dot of the picture is a dot of the screen, 1 where it is a quarter of one */
    vec4 pic=texture2D(uPic,PIC(vP0,pq.y))*vW3.x+texture2D(uPic,PIC(vP1,vQ.z*.5+.5))*vW3.y+texture2D(uPic,PIC(vP2,vQ.w*.5+.5))*vW3.z;float a=max(pic.a,.004),woody=1.-smoothstep(.06,.20,pic.b/a),net=fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))));
    /* against the ground an edge may be part clear; against the sky it may not, or it comes out with a dark rim (the sky is painted in afterwards). Thin twigs count for more the smaller they are, or a far wood would fade away */
    float in1=pq.y<.38?max(vIn.x,vIn.z):vIn.x;/* the stem is all there before the boughs are */
    float soft=min(1.,a*mix(1.2,mix(1.9,2.4,less),woody))*in1,hard=step(mix(.5,mix(.42,.18,less),woody),a)*step(net,in1-.001),cov=mix(hard,soft,vIn.y);if(cov<.08)discard;
    pic.rgb/=a;vec3 on=vec3(pic.r*2.-1.,mix((pic.b-.25)/.75*2.-1.,0.,woody),pic.g*2.-1.);vec3 wn=normalize(vec3(vT.x*on.x+vT.y*on.z,on.y,vT.x*on.z-vT.y*on.x)+vec3(0.,1e-3,0.));
    if(woody<.99){vec3 tN=wn;${leaf}}diffuseColor.rgb=mix(diffuseColor.rgb,uBark,woody);`);
  const was = mat.onBeforeCompile; mat.onBeforeCompile = (q) => { was(q); q.uniforms.uPic = uPic; q.uniforms.uBare = uBare; q.uniforms.uBark = { value: new T.Color(bark) };
    q.vertexShader = q.vertexShader.replace('#include <common>', '#include <common>\nattribute float aK;varying vec2 vP0,vP1,vP2;varying vec4 vQ;varying vec3 vW3;varying vec2 vT;varying vec3 vIn;vec3 wp;\nvec2 pic(vec2 s){return vec2(mod(s.x,' + AZ + '.)+' + AZ + '.*mod(aK,2.),min(s.y,' + (EL - 1) + '.)+' + EL + '.*floor(aK*.5));}\nfloat tall(float e){return .5*cos(e)+.33*sin(e);}')
      .replace('tW=(modelMatrix*instanceMatrix*vec4(transformed,1.)).xyz;', `{mat4 I=modelMatrix*instanceMatrix;float w=length(I[0].xyz),h=length(I[1].xyz);vec3 C=I[3].xyz+vec3(0.,.5*h,0.),to=cameraPosition-C;float far=length(to);vIn.y=smoothstep(.02,.12,to.y/far);to.y=max(to.y,0.);/* from below, the picture stays upright */ to.x+=1e-3;vec3 c=normalize(to),r=normalize(vec3(c.z,0.,-c.x)),u=cross(c,r);
        vT=vec2(I[0].x,-I[0].z)/w;vec2 o=vec2(dot(c.xz,I[0].xz),dot(c.xz,I[2].xz))/w;float e=asin(min(c.y,1.)),ea=e*${((EL - 1) / (Math.PI / 2)).toFixed(6)},aa=atan(o.x,o.y)*${(AZ / (Math.PI * 2)).toFixed(6)}+${AZ}.;
        vec2 at=vec2(floor(aa),floor(ea)),f=smoothstep(.15,.85,vec2(aa,ea)-at),q=position.xy*vec2(1.6,1.8);/* no wider than the widest tree */bool low=f.x+f.y<1.;
        vec2 s0=at+(low?vec2(0.):vec2(1.)),s1=at+vec2(1.,0.),s2=at+vec2(0.,1.);vW3=low?vec3(1.-f.x-f.y,f.x,f.y):vec3(f.x+f.y-1.,1.-f.y,1.-f.x);
        float k=${(Math.PI / 2 / (EL - 1)).toFixed(6)},te=tall(e);vP0=pic(s0);vP1=pic(s1);vP2=pic(s2);vQ=vec4(q.x,q.y/te*vec3(tall(s0.y*k),tall(s1.y*k),tall(s2.y*k)));
        wp=C+(r*q.x*w+u*q.y*mix(h,w,c.y))*${HALF};tW=wp;float out1=1.-smoothstep(1120.,1280.,far);vIn.z=smoothstep(${NEAR.toFixed(1)},${(NEAR + 16).toFixed(1)},far)*out1;vIn.x=mix(vIn.z,clamp((far-${NEAR.toFixed(1)})/${(GONE - NEAR).toFixed(1)},0.,1.),uBare*step(aK,2.5))*out1;}`)
      .replace('#include <project_vertex>', 'vec4 mvPosition=viewMatrix*vec4(wp,1.);gl_Position=vIn.x>0.?projectionMatrix*mvPosition:vec4(0.,0.,2.,1.);').replace('attribute float aK;', 'attribute float aK;uniform float uBare;');
    q.fragmentShader = q.fragmentShader.replace('#include <common>', '#include <common>\nuniform sampler2D uPic;uniform vec3 uBark;\n#define PIC(o,y) ((o+clamp(vec2(pq.x,y),.02,.98))/vec2(' + AZ * 2 + '.,' + EL * 2 + '.))\nvarying vec2 vP0,vP1,vP2;varying vec4 vQ;varying vec3 vW3;varying vec2 vT;varying vec3 vIn;').replace('#include <normal_fragment_maps>', '#include <normal_fragment_maps>\nnormal=normalize((viewMatrix*vec4(wn,0.)).xyz);'); };
  const quad = new T.PlaneGeometry(1, 1);
  return { mat, take, shape: (kinds) => { const G = new T.BufferGeometry(); for (const k of ['position', 'normal']) G.setAttribute(k, quad.attributes[k]); G.setIndex(quad.index); G.setAttribute('aK', new T.InstancedBufferAttribute(Float32Array.from(kinds), 1)); return G; } };
}
