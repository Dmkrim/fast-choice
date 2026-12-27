/* The live 3D street: baked strips, sky, objects. No game rules here. */
import * as T from '../lib/three.module.min.js';
export const LANE = 2.2, KERB = 3.3, WALK = .15;
const E = 48 * Math.PI / 180, A = 25 * Math.PI / 180;
export const SUN = new T.Vector3(-Math.cos(E) * Math.sin(A), -Math.sin(E), -Math.cos(E) * Math.cos(A));   // the way the sunlight travels
export const G = {   // shared by every material
  uBend: { value: new T.Vector2(0, 0) }, uSky: { value: new T.Color() }, uSun: { value: new T.Color() }, uFog: { value: new T.Color() }, uFogD: { value: .0085 },
  uSunDir: { value: SUN.clone().negate() }, uTex: { value: null }, uEnv: { value: null }, uWet: { value: 0 }, uGold: { value: 0 }, uTime: { value: 0 }, uShade: { value: .5 }
};
export const BEND = `uniform vec2 uBend; vec4 bend(vec4 p){ float d=max(0.,-p.z); d=d*d; p.x+=uBend.x*d; p.y-=uBend.y*d; return p; }`;
export const LIT = `uniform vec3 uSky,uSun,uFog; uniform float uFogD,uGold; varying float vD;
vec3 fin(vec3 c){ c=mix(c,(dot(c,vec3(.3,.55,.15))*vec3(1.35,.95,.42)+c*.25),uGold*.42); return mix(uFog,c,exp(-pow(vD*uFogD,2.2))); }`;
const ENV = `uniform sampler2D uEnv; vec3 env(vec3 r){ return texture2D(uEnv,vec2(atan(r.x,-r.z)*.15915+.5,.5+asin(clamp(r.y,-1.,1.))*.3183)).rgb; }`;
function mat(o) { return new T.ShaderMaterial(Object.assign({ glslVersion: T.GLSL3 === undefined ? null : null }, o)); }
const V0 = `precision highp float; attribute vec2 uvq; attribute vec4 tl; varying vec2 vUv; varying vec3 vTint; varying float vLay; ${BEND}`;
const F0 = `precision highp sampler2DArray; uniform sampler2DArray uTex; uniform float uWet,uTime; varying vec2 vUv; varying vec3 vTint; varying float vLay; ${LIT} ${ENV}`;
export function stripMat(side, lm, leaf) {
  return new T.ShaderMaterial({
    uniforms: Object.assign({ uSide: { value: side }, uLm: { value: lm }, uLeaf: { value: null } }, G), side: leaf ? T.DoubleSide : T.FrontSide, defines: leaf ? { LEAF: 1 } : {},
    vertexShader: V0 + `attribute vec2 lmq; attribute vec4 lt; uniform float uSide,uTime; varying vec2 vLm; varying vec2 vLt; varying vec3 vW; varying float vD;
void main(){ vec4 w=modelMatrix*vec4(position,1.);
#ifdef LEAF
 float s=sin(uTime*1.3+w.x*1.7+w.z*.9)*.03; w.x+=s*(position.y/1024.-1.); w.y+=s*.4;
#endif
 vW=w.xyz; vUv=uvq/2048.; vec3 t=tl.rgb; vTint=t*t*4.; vLay=floor(tl.a*255.+.5); vLm=vec2(lmq.x*.5+uSide*.5,lmq.y); vec2 l=uSide<.5?lt.xy:lt.zw; vLt=l*l*1.2; vec4 p=bend(viewMatrix*w); vD=-p.z; gl_Position=projectionMatrix*p; }`,
    fragmentShader: F0 + `uniform sampler2D uLm,uLeaf; uniform float uSide; varying vec2 vLm; varying vec2 vLt; varying vec3 vW;
void main(){
#ifdef LEAF
 vec4 q=texture2D(uLeaf,vUv); if(q.a<.45) discard; vec3 c=q.rgb*1.15*(vLt.x*uSky+vLt.y*uSun*1.1); gl_FragColor=vec4(fin(c),1.);
#else
 float g=step(31.5,vLay); vec3 al=texture(uTex,vec3(vUv,vLay-32.*g)).rgb*vTint; vec2 l=texture2D(uLm,vLm).rg; l=l*l*1.2; l=mix(l,vLt,step(vLm.x-uSide*.5,.0008)); vec3 c;
 vec3 v=normalize(vW-cameraPosition);
 if(g>.5){ vec3 n=vec3(uSide<.5?1.:-1.,0.,0.); vec3 r=reflect(v,n); float f=.10+.9*pow(1.-abs(dot(v,n)),4.); c=al*(vLay>38.5&&vLay<41.5?.75:1.35)*(vec3(.5)+uSky*.35)+env(r)*(uSky*.8+uSun*.35)*min(f,.55)*1.1; }
 else { c=al*(l.x*uSky+l.y*uSun);
  if(uWet>.001 && vW.y<.2){ float pu=smoothstep(.55,.75,texture(uTex,vec3(vW.xz*.045,0.)).g*1.6-.62+.25*sin(vW.x*1.3)*sin(vW.z*.8)); vec3 r=reflect(v,vec3(0.,1.,0.)); r.y=abs(r.y); float f=mix(.10,.55,pow(1.-abs(v.y),3.))*(.35+.65*pu); c=mix(c,c*.55+env(r)*uSky*f*1.2,uWet); } }
 gl_FragColor=vec4(fin(c),1.);
#endif
 #include <tonemapping_fragment>
 #include <colorspace_fragment>
}` });
}
export function propMat(o) {
  o = o || {};
  return new T.ShaderMaterial({
    uniforms: Object.assign({ uLitSun: { value: 1 }, uFlash: { value: 0 }, uGlass: { value: new T.Color(o.glass || 0) }, uCol: { value: new T.Color(1, 1, 1) }, uGlow: { value: 0 }, uFar: { value: o.top ? 0 : 1 }, uFade: { value: 1 } }, G), transparent: !!o.glass || !!o.top, defines: o.glass ? { GLASS: 1 } : {}, side: o.double ? T.DoubleSide : T.FrontSide,
    vertexShader: V0 + `attribute vec3 nq; uniform float uFar; varying vec3 vN; varying vec3 vW; varying float vD; void main(){ mat4 m=modelMatrix;
#ifdef USE_INSTANCING
 m=m*instanceMatrix;
#endif
 vec4 w=m*vec4(position,1.); vW=w.xyz; vN=mat3(m)*nq; vUv=uvq/2048.; vec3 t=tl.rgb; vTint=t*t*4.; vLay=floor(tl.a*255.+.5); vec4 p=bend(viewMatrix*w); vD=-p.z*uFar; gl_Position=projectionMatrix*p; }`,
    fragmentShader: F0 + `uniform vec3 uSunDir,uGlass,uCol; uniform float uLitSun,uFlash,uGlow,uFade; varying vec3 vN; varying vec3 vW;
void main(){ float m=step(63.5,vLay); vec3 al=texture(uTex,vec3(vUv,vLay-64.*m)).rgb*vTint*uCol; vec3 n=normalize(vN),v=normalize(vW-cameraPosition); float ao=.45+.55*smoothstep(-.05,.5,vW.y);
 vec3 L=(.55+.45*n.y)*ao*uSky+max(0.,dot(n,uSunDir))*uSun*uLitSun; vec3 c=al*L; if(m>.5){ vec3 r=reflect(v,n); vec3 e=env(r); float s=pow(max(0.,dot(r,uSunDir)),24.); c=al*.38*(e*.95*(uSky*.8+uSun*.3)+s*uSun*1.6*uLitSun)+c*.22; }
 c=mix(c,al*(.75+.35*n.z+.15*n.y),uGlow)+uFlash*vec3(1.,.75,.3);
#ifdef GLASS
 float f=pow(1.-abs(dot(n,v)),2.); gl_FragColor=vec4(fin(mix(uGlass*.7+al*.25,uGlass*2.+.3,f)),(.3+.6*f)*uFade);
#else
 gl_FragColor=vec4(fin(c),1.);
#endif
 #include <tonemapping_fragment>
 #include <colorspace_fragment>
}` });
}
/* flat sun shadow of one object on the ground */
export function shadowMat(y, skin) {
  return new T.ShaderMaterial({
    uniforms: Object.assign({ uY: { value: y }, uK: { value: 1 } }, G), transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2, stencilWrite: true, stencilRef: 1, stencilFunc: T.NotEqualStencilFunc, stencilZPass: T.ReplaceStencilOp,
    vertexShader: `precision highp float; ${BEND} uniform vec3 uSunDir; uniform float uY; varying float vH; varying float vD;
${skin ? '#include <common>\n#include <skinning_pars_vertex>' : ''}
void main(){ vec3 transformed=position;
${skin ? '#include <skinbase_vertex>\n#include <skinning_vertex>' : ''}
 mat4 m=modelMatrix;
#ifdef USE_INSTANCING
 m=m*instanceMatrix;
#endif
 vec4 w=m*vec4(transformed,1.); float h=max(0.,w.y-uY); w.xz-=uSunDir.xz/uSunDir.y*h; w.y=uY+.006; vH=h; vec4 p=bend(viewMatrix*w); vD=-p.z; gl_Position=projectionMatrix*p; }`,
    fragmentShader: `uniform float uShade,uK; varying float vH; varying float vD; void main(){ gl_FragColor=vec4(.02,.03,.06,uShade*uK*(1.-smoothstep(30.,60.,vD))*(1.-.35*smoothstep(0.,2.,vH))); }`
  });
}
async function bin(u) { const b = await (await fetch(u)).arrayBuffer(), l = new DataView(b).getUint32(0, true); return { b, h: JSON.parse(new TextDecoder().decode(new Uint8Array(b, 4, l))), o: 4 + l }; }
export { bin };
export async function tex(u, srgb, opt) { const im = await new T.ImageBitmapLoader().setOptions({ imageOrientation: 'none', premultiplyAlpha: 'none', colorSpaceConversion: 'none' }).loadAsync(u); const t = new T.Texture(im); t.flipY = false; t.colorSpace = srgb ? T.SRGBColorSpace : T.NoColorSpace; t.wrapS = T.RepeatWrapping; t.anisotropy = 4; Object.assign(t, opt || {}); t.needsUpdate = true; return t; }
export class World {
  constructor(scene) { this.scene = scene; this.strips = []; this.pieces = []; this.N = 17; }
  async load(step) {
    const S = (navigator.deviceMemory || 8) <= 3 ? 512 : 1024, cv = document.createElement('canvas'); cv.width = cv.height = S; const c = cv.getContext('2d', { willReadFrequently: true }), data = new Uint8Array(S * S * 4 * this.N);
    await Promise.all(Array.from({ length: this.N }, async (_, i) => { const im = await createImageBitmap(await (await fetch('img/t' + i + '.webp')).blob()); c.drawImage(im, 0, 0, S, S); data.set(c.getImageData(0, 0, S, S).data, i * S * S * 4); im.close(); step(); }));
    const t = new T.DataArrayTexture(data, S, S, this.N); t.format = T.RGBAFormat; t.colorSpace = T.SRGBColorSpace; t.wrapS = t.wrapT = T.RepeatWrapping; t.minFilter = T.LinearMipmapLinearFilter; t.magFilter = T.LinearFilter; t.generateMipmaps = true; t.anisotropy = 4; t.needsUpdate = true; t.onUpdate = () => { t.image.data = null; }; G.uTex.value = t; this.arr = t;
    [G.uEnv.value, this.leaf, this.skyA, this.skyB] = await Promise.all([tex('img/env.webp', true), tex('img/leaves.webp', true), tex('img/sky_sun.webp', true, { generateMipmaps: false, minFilter: T.LinearFilter }), tex('img/sky_rain.webp', true, { generateMipmaps: false, minFilter: T.LinearFilter })]); G.uEnv.value.flipY = false; step();
    await Promise.all([0, 1, 2, 3, 4, 5].map(async i => {
      const [f, lm] = await Promise.all([bin('data/s' + i + '.bin'), tex('img/lm' + i + '.webp', false, { generateMipmaps: true })]); lm.wrapS = T.ClampToEdgeWrapping; const n = f.h.n; let o = f.o; const at = {};
      const add = (k, C, s, norm) => { at[k] = new T.BufferAttribute(new C(f.b, o, n * s), s, norm); o += n * s * C.BYTES_PER_ELEMENT; };
      add('position', Int16Array, 4); add('uvq', Int16Array, 2); add('lmq', Uint16Array, 2, true); add('tl', Uint8Array, 4, true); add('lt', Uint8Array, 4, true); const ix = new Uint16Array(f.b, o, f.h.i + f.h.l);
      const geo = (a, b) => { const g = new T.BufferGeometry(); for (const k in at) g.setAttribute(k, at[k]); g.setIndex(new T.BufferAttribute(ix.slice(a, b), 1)); g.boundingSphere = new T.Sphere(new T.Vector3(), 1e6); return g; };
      this.strips[i] = { near: geo(0, f.h.i), far: geo(0, Math.floor(f.h.i * .42 / 3) * 3), leaf: geo(f.h.i, f.h.i + f.h.l), block: f.h.block, m: [stripMat(0, lm), stripMat(1, lm)], l: [stripMat(0, lm, 1), stripMat(1, lm, 1)] };
      this.strips[i].l.forEach(m => { m.uniforms.uLeaf.value = this.leaf; }); step();
    }));
    const p = await bin('data/props.bin'); this.props = {}; for (const k in p.h) { const h = p.h[k], n = h.n; let o = p.o + h.o; const g = new T.BufferGeometry(), add = (k, C, s, z) => { g.setAttribute(k, new T.BufferAttribute(new C(p.b, o, n * s), s, z)); o += n * s * C.BYTES_PER_ELEMENT; }; add('position', Int16Array, 4); add('uvq', Int16Array, 2); add('nq', Int8Array, 4, true); add('tl', Uint8Array, 4, true); g.setIndex(new T.BufferAttribute(new Uint16Array(p.b, o, h.i), 1)); g.boundingSphere = new T.Sphere(new T.Vector3(), 4096 * 4); this.props[k] = g; }
    this.pm = propMat(); this.pmFlash = propMat(); this.pmFlash.uniforms.uFlash.value = .35; this.pmB = propMat({ glass: 0x2a7bff }); this.pmV = propMat({ glass: 0x9a35ff }); this.sh = shadowMat(0); this.shW = shadowMat(WALK); this.sky(); step();
  }
  sky() {
    const g = new T.SphereGeometry(380, 40, 20, 0, Math.PI * 2, 0, Math.PI * .53); this.skyU = { a: { value: this.skyA }, b: { value: this.skyB }, uMix: { value: 0 }, uFront: { value: 0 }, uDim: { value: 1 }, uFog: G.uFog, uGold: G.uGold };
    const m = new T.ShaderMaterial({ side: T.BackSide, depthWrite: false, uniforms: this.skyU, vertexShader: `varying vec3 d; void main(){ d=position; vec4 p=projectionMatrix*viewMatrix*vec4(position+cameraPosition,1.); gl_Position=p.xyww; }`,
      fragmentShader: `uniform sampler2D a,b; uniform float uMix,uFront,uDim,uGold; uniform vec3 uFog; varying vec3 d; void main(){ vec3 n=normalize(d); vec2 u=vec2(atan(n.x,-n.z)*.15915+.5,clamp((.5-asin(clamp(n.y,-1.,1.))*.3183)/.53,0.,.995)); vec3 A=texture2D(a,u).rgb,B=texture2D(b,u).rgb; float f=clamp(uMix+uFront*smoothstep(-.35,.75,-n.z),0.,1.); vec3 c=mix(A,B*vec3(.62,.68,.78),f)*uDim; c=mix(uFog,c,smoothstep(-.02,.16,n.y)); c=mix(c,c*vec3(1.35,1.02,.6),uGold*.6); gl_FragColor=vec4(c,1.);
 #include <tonemapping_fragment>
 #include <colorspace_fragment>
}` });
    const s = new T.Mesh(g, m); s.frustumCulled = false; s.renderOrder = -10; this.scene.add(s);
  }
  /* the street is a row of strips, left and right, in a new order for every run */
  build(order) { for (const p of this.pieces) this.scene.remove(p.g); this.pieces = []; this.order = order; this.view = 145; for (let k = 0; k < 9; k++) for (const s of [0, 1]) { const g = new T.Group(), a = new T.Mesh(), l = new T.Mesh(); a.scale.setScalar(1 / 1024); l.scale.setScalar(1 / 1024); a.frustumCulled = l.frustumCulled = false; g.add(a, l); this.scene.add(g); this.pieces.push({ g, a, l, s, k, id: 1e9 }); } }
  type(i, s) { const o = this.order[s]; return o[((i % o.length) + o.length) % o.length]; }
  blocks(z0, z1) { const r = []; for (const s of [0, 1]) for (let i = Math.floor(z0 / 21) - 1; i <= z1 / 21; i++) for (const b of this.strips[this.type(i, s)].block) r.push({ s: s ? 1 : -1, z: i * 21 + (s ? 21 - b[0] : b[0]), x: b[1], r: b[2] }); return r; }
  update(z, all) {
    const f = Math.floor((z - 9) / 21); for (const p of this.pieces) {
      const i = f + ((p.k - f) % 9 + 9) % 9, S = this.strips[this.type(i, p.s)], zz = i * 21, vis = zz - z < this.view; p.g.visible = vis; if (!vis) continue;
      const near = all || zz - z < 48; if (p.id !== i * 2 + (near ? 1 : 0)) { p.id = i * 2 + (near ? 1 : 0); p.a.geometry = near ? S.near : S.far; p.a.material = S.m[p.s]; p.l.geometry = S.leaf; p.l.material = S.l[p.s]; if (p.s === 0) { p.g.rotation.y = 0; p.g.position.z = -zz; } else { p.g.rotation.y = Math.PI; p.g.position.z = -zz - 21; } }
      p.a.renderOrder = i; p.l.renderOrder = i + .5;
    }
  }
  prop(k, o) { o = o || {}; const m = new T.Mesh(this.props[k], o.mat || this.pm); m.scale.setScalar(1 / 4096); const g = new T.Group(); g.add(m); g.mesh = m; if (o.shadow !== false) { const s = new T.Mesh(this.props[k], o.walk ? this.shW : this.sh); s.scale.setScalar(1 / 4096); s.frustumCulled = false; s.renderOrder = 40; g.add(s); g.shadow = s; } m.frustumCulled = false; m.renderOrder = 30; return g; }
}
export function light(t) {   // t: 0 sun, 1 rain
  const k = t.rain, e = t.gold || 0, L = (a, b) => a + (b - a) * k; G.uSky.value.setRGB(L(.62, .50), L(.74, .57), L(.95, .68)); G.uSun.value.setRGB(L(2.35, .10), L(2.05, .11), L(1.62, .13)); G.uFog.value.setRGB(L(.70, .34), L(.80, .39), L(.93, .46)); G.uShade.value = L(.52, .06); G.uWet.value = t.wet === undefined ? k : t.wet; G.uGold.value = e; G.uSun.value.r += e * k * 1.5; G.uSun.value.g += e * k * 1.05; G.uSun.value.b += e * k * .45; G.uSky.value.multiplyScalar(1 + e * .35); G.uFogD.value = L(.0082, .0105);
}
