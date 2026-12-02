// Interior ink contours (2026-11-27, ref linework): a screen-space pass that inks wherever a nearer surface overlaps
// a farther one (arm over torso, hand over hoodie, cord over chest, head over collar). The inverted-hull outline only
// gets the outer silhouette; where parts touch, the hull hides behind the neighbour - this fills those lines in.
// Depth pre-pass of the scene (transparent stuff hidden) -> linear depth -> line on the far side of every depth step.
import * as THREE from 'three';
import { ShaderPass } from 'three/addons/postprocessing/ShaderPass.js';

const InkShader = {
  uniforms: { tDiffuse: { value: null }, tDepth: { value: null }, tMask: { value: null }, uRes: { value: new THREE.Vector2(1, 1) }, uNear: { value: 0.05 }, uFar: { value: 200 },
    uWidth: { value: 3.5 }, uThr: { value: 0.006 }, uColor: { value: new THREE.Color('#121735') }, uOn: { value: 1 }, uDbg: { value: 0 } },
  vertexShader: `varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`,
  fragmentShader: /* glsl */`
    uniform sampler2D tDiffuse, tDepth, tMask; uniform vec2 uRes; uniform float uNear, uFar, uWidth, uThr, uOn, uDbg; uniform vec3 uColor; varying vec2 vUv;
    float lin(vec2 uv){ float z = texture2D(tDepth, uv).x * 2.0 - 1.0; return (2.0 * uNear * uFar) / (uFar + uNear - z * (uFar - uNear)); }
    void main(){
      vec4 c = texture2D(tDiffuse, vUv);
      if (uOn < 0.5) { gl_FragColor = c; return; }
      float dc = lin(vUv), e = 0.0, mc = texture2D(tMask, vUv).r;   // mask: 1 = inkable (characters/props), 0 = clean scenery
      if (uDbg > 0.5) { gl_FragColor = vec4(vec3(clamp(dc / 8.0, 0.0, 1.0)), 1.0); return; }
      vec2 px = 1.0 / uRes;
      for (int i = 0; i < 12; i++) {
        float a = float(i) * 0.5235988;
        for (int k = 1; k <= 2; k++) {
          vec2 o = vec2(cos(a), sin(a)) * uWidth * (float(k) * 0.5) * px;
          float dn = lin(vUv + o), dp = lin(vUv - o);
          // a real overlap is a JUMP: the neighbour is nearer by more than the surface's own slope (seen on the opposite side)
          // predicts. Smooth curvature (a chin turning away) gives equal steps on both sides -> no ink.
          float rel = ((dc - dn) - max(0.0, dp - dc) * 1.6) / dc;
          e = max(e, smoothstep(uThr, uThr * 1.8, rel) * mc * texture2D(tMask, vUv + o).r);   // only where BOTH sides are inkable
        }
      }
      gl_FragColor = vec4(mix(c.rgb, uColor, e), c.a);
    }`,
};

export class InkEdges {
  constructor(renderer, scene, camera, w, h, { widthAt1080 = 4.2 } = {}) {
    this.renderer = renderer; this.scene = scene; this.camera = camera; this.widthAt1080 = widthAt1080;
    this.target = new THREE.WebGLRenderTarget(w, h, { depthBuffer: true });
    this.target.depthTexture = new THREE.DepthTexture(w, h); this.target.depthTexture.type = THREE.UnsignedIntType;
    this.mat = new THREE.MeshBasicMaterial({ color: '#ffffff' }); this.black = new THREE.MeshBasicMaterial({ color: '#000000' });
    this.pass = new ShaderPass(InkShader);
    this.pass.uniforms.tDepth.value = this.target.depthTexture; this.pass.uniforms.tMask.value = this.target.texture;
    this.setSize(w, h);
  }
  setSize(w, h) { this.target.setSize(w, h); this.pass.uniforms.uRes.value.set(w, h); this.pass.uniforms.uWidth.value = this.widthAt1080 * h / 1080; }
  render() {
    const hidden = [];
    this.scene.traverseVisible((o) => {   // things that must not cast ink: transparent cards, motes, sprites, lines, face decals
      const m = o.material, one = Array.isArray(m) ? m[0] : m;
      if (o.isPoints || o.isSprite || o.isLine || (one && (one.transparent || one.depthWrite === false)) || o.name === 'faceShell' || o.userData.noInk) { o.visible = false; hidden.push(o); }
    });
    const ov = this.scene.overrideMaterial, bg = this.scene.background, rt = this.renderer.getRenderTarget();
    this.scene.background = null;
    const swapped = []; this.scene.traverseVisible((o) => { if (o.userData.scenery && (o.isMesh || o.isInstancedMesh)) { swapped.push([o, o.material]); o.material = this.black; } });   // scenery: occludes, never inked
    const bgc = new THREE.Color(); this.renderer.getClearColor(bgc); const ba = this.renderer.getClearAlpha(); this.renderer.setClearColor('#000000', 1);
    this.scene.overrideMaterial = null; for (const [o] of swapped) void o;
    this.scene.traverseVisible((o) => { if ((o.isMesh || o.isInstancedMesh || o.isSkinnedMesh) && !o.userData.scenery) { swapped.push([o, o.material]); o.material = this.mat; } });
    this.renderer.setRenderTarget(this.target); this.renderer.clear(true, true, true); this.renderer.render(this.scene, this.camera);
    for (const [o, m] of swapped) o.material = m; this.renderer.setClearColor(bgc, ba);
    this.renderer.setRenderTarget(rt); this.scene.overrideMaterial = ov; this.scene.background = bg;
    for (const o of hidden) o.visible = true;
    const u = this.pass.uniforms; u.uNear.value = this.camera.near; u.uFar.value = this.camera.far;
  }
}
