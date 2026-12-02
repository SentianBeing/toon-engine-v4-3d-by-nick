// Depth of field like the reference: whatever the camera is looking at stays crisp, the set behind (and in front)
// melts into a soft painted blur. Depth comes from a cheap half-res override render; glows, sprites and other
// additive / non-depth-writing FX are skipped so they never punch sharp holes into the blur.
// The focus distance is set automatically by Studio.setCamera (distance to the camera target).
import * as THREE from 'three';
import { ShaderPass } from 'three/addons/postprocessing/ShaderPass.js';

const DofShader = {
  uniforms: { tDiffuse: { value: null }, tDepth: { value: null }, uFocus: { value: 4 }, uAmt: { value: 1 }, uNear: { value: 0.05 }, uFar: { value: 200 }, uMaxR: { value: 7 }, uRes: { value: new THREE.Vector2(1920, 1080) } },
  vertexShader: `varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`,
  fragmentShader: /* glsl */`
    #include <packing>
    uniform sampler2D tDiffuse, tDepth; uniform float uFocus, uAmt, uNear, uFar, uMaxR; uniform vec2 uRes; varying vec2 vUv;
    float vz(vec2 uv){ float d = unpackRGBAToDepth(texture2D(tDepth, uv)); return d >= 0.9999 ? uFar : -perspectiveDepthToViewZ(d, uNear, uFar); }
    float coc(float z){ float c = (z - uFocus) / (uFocus * 1.6 + 2.0); c = c > 0.0 ? c : c * 2.2; return clamp(abs(c), 0.0, 1.0) * uAmt; }
    void main(){
      vec4 base = texture2D(tDiffuse, vUv);
      float c = coc(vz(vUv));
      if (c < 0.03) { gl_FragColor = base; return; }
      vec3 acc = base.rgb; float ws = 1.0;
      for (int i = 0; i < 28; i++) {
        float a = float(i) * 2.39996, r = sqrt((float(i) + 0.5) / 28.0);
        vec2 o = vec2(cos(a), sin(a)) * r * c * uMaxR / uRes;
        float w = smoothstep(0.02, 0.35, coc(vz(vUv + o)));
        acc += texture2D(tDiffuse, vUv + o).rgb * w; ws += w;
      }
      gl_FragColor = vec4(acc / ws, base.a);
    }`,
};

export class DOF {
  constructor(renderer, scene, camera, w, h) {
    this.renderer = renderer; this.scene = scene; this.camera = camera; this.enabled = true;
    this.rt = new THREE.WebGLRenderTarget(Math.round(w / 2), Math.round(h / 2));
    this.mat = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking });
    this.pass = new ShaderPass(DofShader);
    this.pass.uniforms.tDepth.value = this.rt.texture;
    this.pass.uniforms.uRes.value.set(w, h); this.pass.uniforms.uMaxR.value = 7 * h / 1080;
    this._white = new THREE.Color(1, 1, 1);
  }
  set focus(d) { this.pass.uniforms.uFocus.value = d; }
  set amount(a) { this.pass.uniforms.uAmt.value = a; }
  renderDepth() {
    const u = this.pass.uniforms; this.pass.enabled = this.enabled && u.uAmt.value > 0.001;
    if (!this.pass.enabled) return;
    u.uNear.value = this.camera.near; u.uFar.value = this.camera.far;
    const hidden = [];
    this.scene.traverseVisible(o => {
      const m = o.material;
      if (o.isSprite || o.userData.noDepth || (m && !Array.isArray(m) && (m.depthWrite === false || m.blending === THREE.AdditiveBlending || (m.transparent && m.opacity < 0.5)))) hidden.push(o);
    });
    hidden.forEach(o => o.visible = false);
    const bg = this.scene.background, ov = this.scene.overrideMaterial, r = this.renderer, cc = r.getClearColor(new THREE.Color()), ca = r.getClearAlpha();
    this.scene.background = null; this.scene.overrideMaterial = this.mat;
    r.setRenderTarget(this.rt); r.setClearColor(this._white, 1); r.clear(); r.render(this.scene, this.camera);
    r.setRenderTarget(null); r.setClearColor(cc, ca);
    this.scene.background = bg; this.scene.overrideMaterial = ov;
    hidden.forEach(o => o.visible = true);
  }
}
