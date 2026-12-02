// Ghost look: slightly translucent character with a faint cool tint and soft aura.
// A depth pre-pass draws the character's depth first, so only the front-most surface
// is blended (no see-through insides, no dark hull showing through the body).
import * as THREE from 'three';
import { canvasTex } from '../toon.js';

export function makeGhost(ch, { opacity = 0.8, tint = '#e4ecff', aura = 0.22 } = {}) {
  const tintC = new THREE.Color(tint);
  const meshes = [];
  ch.root.traverse(o => { if (o.isMesh && !o.userData.ghostPre && !o.userData.blob) meshes.push(o); });
  const depthMat = new THREE.MeshBasicMaterial({ colorWrite: false, transparent: true });
  depthMat.userData.ghostPre = true;
  for (const m of meshes) {
    const isShell = m.material && m.material.transparent && !m.userData.isOutline;   // face shell etc.
    const mats = Array.isArray(m.material) ? m.material : [m.material];
    const ghostMats = mats.map(src => {
      let g;
      if (m.userData.isOutline) {
        g = src.clone();
        g.uniforms = THREE.UniformsUtils.clone(src.uniforms);
        // keep the shared resolution/width uniforms live
        for (const k of ['uResolution', 'uWidth', 'uColor']) g.uniforms[k] = src.uniforms[k];
        g.fragmentShader = 'uniform vec3 uColor; uniform float uAlpha; void main(){ gl_FragColor = vec4(uColor, uAlpha); }';
        g.uniforms.uAlpha = { value: opacity * 0.9 };
      } else {
        g = src.clone();
        if (g.color) g.color.multiply(tintC);
      }
      g.transparent = true; g.opacity = (g.opacity ?? 1) * opacity; g.depthWrite = false; g.depthFunc = THREE.LessEqualDepth;
      return g;
    });
    m.material = Array.isArray(m.material) ? ghostMats : ghostMats[0];
    m.renderOrder = isShell ? 62 : 61;
    if (!isShell && !m.userData.isOutline) {   // depth pre-pass twin sharing the geometry
      const pre = new THREE.Mesh(m.geometry, depthMat);
      pre.userData.ghostPre = true; pre.renderOrder = 60; pre.frustumCulled = m.frustumCulled;
      m.add(pre);
    }
  }
  // soft aura
  const auraTex = canvasTex(128, 256, (ctx, w, h) => {
    const g = ctx.createRadialGradient(w / 2, h / 2, 0, w / 2, h / 2, w / 2);
    g.addColorStop(0, 'rgba(190,220,255,0.9)'); g.addColorStop(1, 'rgba(190,220,255,0)');
    ctx.save(); ctx.scale(1, 2); ctx.fillStyle = g; ctx.fillRect(0, 0, w, h / 2); ctx.restore();
  });
  const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: auraTex, transparent: true, opacity: aura, depthWrite: false, blending: THREE.AdditiveBlending }));
  sp.scale.set(2.6, 4.6, 1); sp.position.y = 1.9; sp.renderOrder = 59; sp.userData.ghostPre = true;
  ch.root.add(sp);
  ch.ghost = { opacity, aura: sp };
  return ch;
}

// fade a ghost (0 = gone, 1 = normal ghost opacity)
export function setGhostOpacity(ch, k) {
  if (ch.ghost && ch.ghost.k === k) return;
  ch.root.traverse(o => {
    if (!o.isMesh || o.userData.ghostPre) return;
    for (const m of (Array.isArray(o.material) ? o.material : [o.material])) {
      if (m.userData.baseOpacity === undefined) m.userData.baseOpacity = m.opacity;
      m.opacity = m.userData.baseOpacity * k;
      if (m.uniforms && m.uniforms.uAlpha) { if (m.userData.baseAlpha === undefined) m.userData.baseAlpha = m.uniforms.uAlpha.value; m.uniforms.uAlpha.value = m.userData.baseAlpha * k; }
    }
  });
  if (ch.ghost) { ch.ghost.aura.material.opacity = 0.22 * k; ch.ghost.k = k; }
}
