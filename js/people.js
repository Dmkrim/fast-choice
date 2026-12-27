/* People and animals: own small animation system on one shared skeleton. */
import * as T from '../lib/three.module.min.js';
import { G, BEND, LIT, bin, tex, shadowMat, WALK } from './world.js';
const Q = new T.Quaternion(), Q2 = new T.Quaternion(), Q3 = new T.Quaternion(), V = new T.Vector3(), V2 = new T.Vector3(), V3 = new T.Vector3(), M = new T.Matrix4();
let AN, AB, AO; const AV = {};
export function skinMat(map, nm, glass) {
  return new T.ShaderMaterial({
    uniforms: Object.assign({ map: { value: map }, nm: { value: nm || null }, uLitSun: { value: 1 }, uGlass: { value: new T.Color(glass || 0) }, uHue: { value: 0 }, uFade: { value: 1 }, uW: { value: 0 } }, G), transparent: !!glass, defines: Object.assign({}, nm ? { NM: 1 } : {}, glass ? { GLASS: 1 } : {}),
    vertexShader: `precision highp float; ${BEND}
#include <common>
#include <skinning_pars_vertex>
varying vec2 vUv; varying vec3 vN; varying vec3 vW; varying float vD;
void main(){ vUv=uv; vec3 transformed=position; vec3 objectNormal=normal;
#include <skinbase_vertex>
#include <skinnormal_vertex>
#include <skinning_vertex>
 vec4 w=modelMatrix*vec4(transformed,1.); vW=w.xyz; vN=normalize(mat3(modelMatrix)*objectNormal); vec4 p=bend(viewMatrix*w); vD=-p.z; gl_Position=projectionMatrix*p; }`,
    fragmentShader: `uniform sampler2D map,nm; uniform vec3 uSunDir,uGlass,uNight; uniform float uLitSun,uHue,uFade,uW; varying vec2 vUv; varying vec3 vN; varying vec3 vW; ${LIT}
void main(){ vec4 q=texture2D(map,vUv); vec3 n=normalize(vN),v=normalize(vW-cameraPosition);
#ifndef GLASS
 if(q.a<.5) discard;
#ifdef NM
 vec3 t=texture2D(nm,vUv).xyz*2.-1.; vec3 dp1=dFdx(vW),dp2=dFdy(vW); vec2 u1=dFdx(vUv),u2=dFdy(vUv); vec3 a=cross(dp2,n),b=cross(n,dp1); vec3 Tn=a*u1.x+b*u2.x,Bn=a*u1.y+b*u2.y; float iv=inversesqrt(max(dot(Tn,Tn),dot(Bn,Bn))+1e-12); n=normalize(Tn*iv*t.x*.8-Bn*iv*t.y*.8+n*t.z);
#endif
 vec3 al=q.rgb; if(uHue>.01&&vUv.x<.667){ float mx=max(al.r,max(al.g,al.b)),mn=min(al.r,min(al.g,al.b)); float skin=step(al.g*1.12,al.r)*step(al.b*1.02,al.g)*step(.08,al.r)*step((mx-mn)/max(mx,.001),.78); float l=dot(al,vec3(.3,.55,.15)); vec3 k=vec3(.5)+.5*cos(6.283*(uHue+vec3(0.,.33,.67))); al=mix(mix(al,l*(k*1.3+.35),.62),al,skin); }
 al*=1.-uW*.35; float d=dot(n,uSunDir); float w=max(0.,d*.88+.12); vec3 c=al*((.6+.4*n.y)*uSky*(.55+.45*smoothstep(0.,.9,vW.y))+w*uSun*uLitSun+uNight*(.30+.30*max(0.,n.y)+.12*abs(n.x))); float rim=pow(1.-max(0.,dot(n,-v)),3.); c+=rim*(uSky*.10+uSun*uLitSun*.05*max(0.,.4+d))*(al+.12); c+=uW*rim*uSky*.35;
 gl_FragColor=vec4(fin(c),1.);
#else
 float f=pow(1.-max(0.,dot(n,-v)),1.6); float s=pow(max(0.,dot(reflect(v,n),uSunDir)),18.); vec3 c=uGlass*(.55+.5*q.rgb)+uGlass*f*1.6+vec3(.25)*f+s*.9; gl_FragColor=vec4(fin(c),(.42+.55*f+s*.4)*uFade);
#endif
 #include <tonemapping_fragment>
 #include <colorspace_fragment>
}` });
}
export async function loadAnims() { const f = await bin('data/anims.bin'); AN = f.h; AB = f.b; AO = f.o; for (const k in AN.a) { const a = AN.a[k]; a.q = new Int16Array(AB, AO + a.o, a.n * 88); a.p = new Int16Array(AB, AO + a.o + a.n * 176, a.n * 3); a.len = (a.n - 1) * a.dt; } }
export async function loadAvatar(k, nm) {
  const [f, map, n2] = await Promise.all([bin('data/' + k + '.bin'), tex('img/p_' + k + '.webp', true), nm ? tex('img/p_' + k + '_n.webp', false) : null]); const h = f.h, n = h.n, g = new T.BufferGeometry(); let o = f.o; const add = (k, C, s, z, f) => { const a = new C(f.b, o, n * s); o += n * s * C.BYTES_PER_ELEMENT; return a; };
  const P = add('p', Int16Array, 4, 0, f), N = add('n', Int8Array, 4, 0, f), U = add('u', Uint16Array, 2, 0, f), J = add('j', Uint8Array, 4, 0, f), W = add('w', Uint8Array, 4, 0, f), fp = new Float32Array(n * 3); for (let i = 0; i < n; i++) { fp[i * 3] = P[i * 4] / 8192; fp[i * 3 + 1] = P[i * 4 + 1] / 8192; fp[i * 3 + 2] = P[i * 4 + 2] / 8192; }
  g.setAttribute('position', new T.BufferAttribute(fp, 3)); g.setAttribute('normal', new T.BufferAttribute(N, 4, true)); g.setAttribute('uv', new T.BufferAttribute(U, 2, true)); g.setAttribute('skinIndex', new T.BufferAttribute(J, 4)); g.setAttribute('skinWeight', new T.BufferAttribute(W, 4, true)); g.setIndex(new T.BufferAttribute(new Uint16Array(f.b, o, h.i), 1)); g.boundingSphere = new T.Sphere(new T.Vector3(0, .9, 0), 3);
  // bind matrices from the rest pose
  const inv = [], wm = []; h.par.forEach((p, i) => { const m = new T.Matrix4().compose(new T.Vector3(...h.t[i]), new T.Quaternion(...h.r[i]), new T.Vector3(1, 1, 1)); if (p >= 0) m.premultiply(wm[p]); wm.push(m); inv.push(m.clone().invert()); });
  AV[k] = { h, g, map, nm: n2, inv, wm, mats: {} }; return AV[k];
}
export const avatar = k => AV[k];
export class Body {   // anything with a skeleton
  constructor(k, o) {
    o = o || {}; const A = AV[k], h = A.h; this.k = k; this.A = A; this.o = o; this.g = new T.Group(); this.inner = new T.Group(); this.g.add(this.inner);
    this.b = h.bones.map((n, i) => { const b = new T.Bone(); b.name = n; b.position.fromArray(h.t[i]); b.quaternion.fromArray(h.r[i]); return b; }); this.n = {}; h.par.forEach((p, i) => { (p < 0 ? this.inner : this.b[p]).add(this.b[i]); this.n[h.bones[i].replace(/^(beagle|goose|sheep|chicken) /, '')] = this.b[i]; });
    this.sk = new T.Skeleton(this.b, A.inv); this.mat = skinMat(A.map, o.glass ? null : A.nm, o.glass); if (o.hue) this.mat.uniforms.uHue.value = o.hue; this.m = new T.SkinnedMesh(A.g, this.mat); this.m.bindMode = 'detached'; this.m.bind(this.sk, new T.Matrix4()); this.m.frustumCulled = false; this.m.renderOrder = o.glass ? 50 : 30; this.inner.add(this.m); this.m.matrixAutoUpdate = false;
    this.m.onBeforeRender = () => { }; if (!o.noShadow) { this.sm = shadowMat(o.walk ? WALK : 0, true); this.s = new T.SkinnedMesh(A.g, this.sm); this.s.bindMode = 'detached'; this.s.bind(this.sk, new T.Matrix4()); this.s.frustumCulled = false; this.s.renderOrder = 40; if (o.glass) this.sm.uniforms.uK.value = .35; }
    this.root = new T.Group(); this.root.add(this.g); this.root.add(this.m); if (this.s) this.root.add(this.s);   // meshes stay in world space, the bones carry the place
  }
  get pos() { return this.g.position; }
  visible(v) { this.root.visible = v; }
  sunlit(k) { this.mat.uniforms.uLitSun.value = k; if (this.sm) this.sm.uniforms.uK.value = k * (this.o.glass ? .35 : 1); }
  dispose() { this.root.removeFromParent(); this.sk.dispose(); this.mat.dispose(); if (this.sm) this.sm.dispose(); }
  finish() { this.g.updateMatrixWorld(true); }
  rot(n, x, y, z, w) {   // turn one bone in body space (x to the side, y up, z forward)
    const b = this.n[n]; if (!b) return; V.set(x, y, z); const a = V.length(); if (a < 1e-5) return; V.divideScalar(a); b.parent.getWorldQuaternion(Q); this.g.getWorldQuaternion(Q2); Q3.setFromAxisAngle(V, a * (w === undefined ? 1 : w)); Q2.multiply(Q3).multiply(this.g.getWorldQuaternion(new T.Quaternion()).invert()); b.quaternion.premultiply(Q.clone().invert().multiply(Q2).multiply(Q)); b.updateMatrixWorld(true);
  }
}
const N22 = 22, tmp = () => ({ q: new Float32Array(88), p: new Float32Array(3) }), PA = tmp(), PB = tmp();
function sample(a, t, loop, o) {
  const L = a.len; if (loop) t = ((t % L) + L) % L; else t = Math.min(Math.max(t, 0), L); const f = t / a.dt, i = Math.min(a.n - 1, Math.floor(f)), j = Math.min(a.n - 1, i + 1), k = f - i, q = a.q, I = i * 88, J = j * 88, O = o.q;
  for (let b = 0; b < 88; b += 4) { let s = 0; for (let c = 0; c < 4; c++) s += q[I + b + c] * q[J + b + c]; s = s < 0 ? -1 : 1; let l = 0; for (let c = 0; c < 4; c++) { const v = q[I + b + c] * (1 - k) + q[J + b + c] * k * s; O[b + c] = v; l += v * v; } l = 1 / Math.sqrt(l || 1); for (let c = 0; c < 4; c++) O[b + c] *= l; }
  for (let c = 0; c < 3; c++) o.p[c] = (a.p[i * 3 + c] * (1 - k) + a.p[j * 3 + c] * k) / 8192;
}
function mix(a, b, w) { for (let i = 0; i < 88; i += 4) { let s = 0; for (let c = 0; c < 4; c++) s += a.q[i + c] * b.q[i + c]; s = s < 0 ? -1 : 1; let l = 0; for (let c = 0; c < 4; c++) { const v = a.q[i + c] * (1 - w) + b.q[i + c] * w * s; a.q[i + c] = v; l += v * v; } l = 1 / Math.sqrt(l || 1); for (let c = 0; c < 4; c++) a.q[i + c] *= l; } for (let c = 0; c < 3; c++) a.p[c] = a.p[c] * (1 - w) + b.p[c] * w; }
export class Person extends Body {
  constructor(k, o) { super(k, o); this.cur = null; this.old = null; this.f = 1; this.ph = this.A.h.t[0][1] / .92; }
  play(n, o) { o = o || {}; if (this.cur && this.cur.n === n && !o.again) { this.cur.s = o.speed === undefined ? this.cur.s : o.speed; return; } this.old = this.cur; this.cur = { n, a: AN.a[n], t: o.t || 0, s: o.speed === undefined ? 1 : o.speed, loop: o.loop !== false }; this.f = this.old ? 0 : 1; this.fd = o.fade || .2; }
  pose(dt) {
    const c = this.cur; if (!c) return; c.t += dt * c.s; sample(c.a, c.t, c.loop, PA); if (this.f < 1 && this.old) { this.f = Math.min(1, this.f + dt / this.fd); this.old.t += dt * this.old.s; sample(this.old.a, this.old.t, this.old.loop, PB); const w = this.f * this.f * (3 - 2 * this.f); mix(PA, PB, 1 - w); }
    const b = this.b, q = PA.q; for (let i = 0; i < N22; i++) b[i].quaternion.set(q[i * 4], q[i * 4 + 1], q[i * 4 + 2], q[i * 4 + 3]); b[0].position.set(PA.p[0], PA.p[1] * this.ph, PA.p[2]); this.g.updateMatrixWorld(true);
  }
  /* put one hand on a point in the world, w is the strength */
  reach(s, p, w, pole) {
    if (w <= 0) return; const U = this.n[s + ' UpperArm'], F = this.n[s + ' Forearm'], H = this.n[s + ' Hand'], a = U.getWorldPosition(new T.Vector3()), b = F.getWorldPosition(new T.Vector3()), c = H.getWorldPosition(new T.Vector3()); const t = c.clone().lerp(p, w), l1 = a.distanceTo(b), l2 = b.distanceTo(c); let d = t.clone().sub(a), D = Math.min(d.length(), (l1 + l2) * .995); d.normalize();
    const po = (pole || V3.set(s === 'L' ? .35 : -.35, -1, -.3).applyQuaternion(this.g.getWorldQuaternion(Q))).clone(); po.addScaledVector(d, -po.dot(d)).normalize(); const x = (l1 * l1 - l2 * l2 + D * D) / (2 * D), y = Math.sqrt(Math.max(0, l1 * l1 - x * x)), e = a.clone().addScaledVector(d, x).addScaledVector(po, y), h = a.clone().addScaledVector(d, D);
    this.aim(U, b.clone().sub(a), e.clone().sub(a)); F.updateMatrixWorld(true); const b2 = F.getWorldPosition(new T.Vector3()), c2 = H.getWorldPosition(new T.Vector3()); this.aim(F, c2.sub(b2), h.sub(b2));
  }
  aim(b, from, to) { Q3.setFromUnitVectors(from.normalize(), to.normalize()); b.parent.getWorldQuaternion(Q); b.quaternion.premultiply(Q.clone().invert().multiply(Q3).multiply(Q)); b.updateMatrixWorld(true); }
  hand(s, o) { return this.n[s + ' Hand'].getWorldPosition(o || new T.Vector3()); }
}
/* Dog and goose have no ready movements in the library: the legs are moved here, from real gait timing. */
export class Animal extends Body {
  constructor(k, o) { super(k, o); this.r = this.b.map(b => b.quaternion.clone()); this.p0 = this.b[0].position.clone(); this.t = Math.random() * 9; }
  reset() { this.b.forEach((b, i) => b.quaternion.copy(this.r[i])); this.b[0].position.copy(this.p0); this.g.updateMatrixWorld(true); }
  dog(dt, v) {   // v in m/s, 0 = stands and wags
    this.reset(); this.t += dt * (v > .4 ? 1.1 + v * .30 : 1); const t = this.t * 6.283, k = Math.min(1, v / 3.5), g = v > 2 ? 1 : 0; if (v > .4) {
      const leg = (s, front, ph) => { const a = t + ph, sw = Math.sin(a) * (.42 + .42 * k), li = Math.max(0, Math.cos(a)); if (front) { this.rot(s + ' UpperArm', -sw * .95, 0, 0); this.rot(s + ' Forearm', -li * 1.05 * k, 0, 0); this.rot(s + ' Hand', li * .9 * k, 0, 0); } else { this.rot(s + ' Thigh', -sw, 0, 0); this.rot(s + ' Calf', li * 1.0 * k, 0, 0); this.rot(s + ' Foot', -li * .8 * k, 0, 0); } };
      if (g) { leg('L', 0, 0); leg('R', 0, .45); leg('L', 1, 3.3); leg('R', 1, 3.9); const s = Math.sin(t + .3); this.b[0].position.y += .045 * Math.sin(t + 1.6) + .02; this.g.updateMatrixWorld(true); this.rot('Pelvis', s * .16, 0, 0); this.rot('Spine1', -s * .24, 0, 0); this.rot('Neck', s * .16, 0, 0); this.rot('EarR', s * .5, 0, 0); this.rot('Ear L', s * .5, 0, 0); this.rot('Tail', -.5, 0, Math.sin(t * .5) * .2); } else { leg('L', 0, 0); leg('R', 0, 3.14); leg('L', 1, 3.14); leg('R', 1, 0); this.rot('Tail', 0, Math.sin(t * 2) * .4, 0); }
    } else { this.rot('Tail', 0, Math.sin(t * 2.2) * .55, 0); this.rot('Tail1', 0, Math.sin(t * 2.2 - .5) * .4, 0); this.rot('Spine1', Math.sin(t * .4) * .015, 0, 0); this.rot('Neck', 0, Math.sin(t * .13) * .35, 0); }
    if (this.bark) { this.rot('Neck1', -.35 * this.bark, 0, 0); this.rot('Xtra Mouth', .5 * this.bark, 0, 0); }
  }
  goose(dt, v, fl) { this.reset(); this.t += dt * (v > .1 ? 1.2 + v * 1.1 : .5); const t = this.t * 6.283; if (v > .1) for (const [s, p] of [['L', 0], ['R', 3.14]]) { const w = Math.sin(t + p); this.rot(s + ' Thigh', -w * .5, 0, 0); this.rot(s + ' Calf', Math.max(0, Math.cos(t + p)) * .7, 0, 0); } this.rot('Pelvis', 0, 0, Math.sin(t) * .08); this.rot('Neck', Math.sin(t * 2) * .1, 0, 0); if (fl) { const f = Math.sin(this.t * 40) * .7; for (const [s, k] of [['L', 1], ['R', -1]]) { this.rot(s + ' UpperArm', 0, 0, k * (1.1 + f)); this.rot(s + ' Forearm', 0, 0, k * f * .5); } this.rot('Neck1', .5, 0, 0); } }
}
