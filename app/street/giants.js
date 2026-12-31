// An old story: two giants, Alphin and Alderman, lived on the hills either side of the Chew valley and fell out, and threw rocks at one another. At dusk, a long way off, they
// still do. They are only shapes against the sky, and the boulders fall in the valley between, where nobody is.
import * as T from './lib/three.street.js';
import { ball } from './tippler.js';
const A = [2235, -2015], B = [70, -2155], clamp = (v, a, b) => Math.min(b, Math.max(a, v));
export function makeGiants({ scene, me, surf }) {
  const mat = new T.MeshBasicMaterial({ color: 0x1b2230, transparent: true, opacity: 0, fog: false, depthWrite: false }), G = new T.Group(); G.visible = false; scene.add(G);
  const put = (g, to, x, y, z) => { const o = new T.Mesh(g, mat); o.position.set(x, y, z); o.frustumCulled = false; to.add(o); return o; };
  const giant = (at) => { const o = new T.Group(); put(ball(1, 15, 24, 11, 16), o, 0, 52, 0); put(ball(1, 9, 11, 9, 14), o, 0, 84, 1); for (const s of [-1, 1]) { put(ball(1, 7, 22, 7, 12), o, s * 8, 20, 0); put(ball(1, 5.5, 6, 5.5, 10), o, s * 14, 66, 0); } const arm = new T.Group(); arm.position.set(15, 66, 0); o.add(arm); put(ball(1, 5, 21, 5, 12), arm, 0, -17, 0); put(ball(1, 5.5, 5.5, 5.5, 10), arm, 0, -38, 0); const other = put(ball(1, 5, 21, 5, 12), o, -20, 50, 3); other.rotation.z = -.25; o.position.set(at[0], 0, at[1]); o.userData.arm = arm; G.add(o); return o; };
  const L = [giant(A), giant(B)]; L[0].rotation.y = Math.atan2(B[0] - A[0], B[1] - A[1]); L[1].rotation.y = Math.atan2(A[0] - B[0], A[1] - B[1]); const rock = put(ball(1, 9, 8, 8.5, 10), G, 0, 0, 0); let ys = null, faded = 0;
  return { G, L, rock, frame(t, w) { const near = Math.hypot(me.x - 1000, me.z + 2600) < 1900, dusk = w ? clamp((5 - w.deg) / 3, 0, 1) * clamp((w.deg + 13) / 3, 0, 1) : 0, want = near ? dusk : 0; faded += clamp(want - faded, -.01, .01); mat.opacity = faded * .92; G.visible = faded > .01; if (!G.visible) return;
    if (!ys || (ys[0] < 60 && t % 2 < .05)) { ys = [surf(...A), surf(...B)].map((y, i) => (Number.isFinite(y) ? y : [235, 205][i])); L.forEach((o, i) => { o.position.y = ys[i] - 6; }); }
    // one throws, the rock goes over in an arc and drops short; then the other has a turn
    const c = t % 26, one = c < 13 ? 0 : 1, u = c % 13, a = L[one], b = L[1 - one], wind = u < 2 ? u / 2 : u < 2.5 ? 1 - (u - 2) / .5 * 1.6 : Math.max(-.6, -.6 + (u - 2.5) * .3); a.userData.arm.rotation.x = -Math.PI * (.15 + .8 * clamp(wind, 0, 1)) + (wind < 0 ? wind * 1.2 : 0); b.userData.arm.rotation.x += (-.3 - b.userData.arm.rotation.x) * .02; const f = clamp((u - 2.3) / 6.5, 0, 1); rock.visible = f < 1; const x = a.position.x + (b.position.x - a.position.x) * f * .55, z = a.position.z + (b.position.z - a.position.z) * f * .55, y0 = a.position.y + 112; rock.position.set(x, u < 2.3 ? y0 : y0 + 330 * f - 700 * f * f, z); rock.rotation.set(t, t * .7, 0); } };
}
