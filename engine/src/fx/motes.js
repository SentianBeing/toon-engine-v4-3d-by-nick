// Floating dust motes (2026-11-26), matched to the reference: a few soft warm specks drifting in the air, tiny and sharp far
// away, big soft glowing discs when they pass close to the lens. Lives IN the 3D scene (real parallax) and costs ~nothing:
// one THREE.Points draw call, every particle animated in the vertex shader from uTime - no per-frame CPU work, no post pass.
// The cloud is a box that wraps around the camera, so motes are always present wherever the shot is, with few particles.
//   const m = addMotes(scene, { count: 220, box: 9 }); per frame: m.update(camera, timeSeconds)
import * as THREE from 'three';

// day: true -> reference-subtle: tiny specks only, no big out-of-focus discs near the lens (they read as glowing blobs on heads)
export function addMotes(scene, { count = 420, box = 8, color = '#fff4dc', size = 30, opacity = 1.0, seed = 7, day = false } = {}) {
  let s = seed; const rnd = () => (s = (s * 16807) % 2147483647) / 2147483647;
  const pos = new Float32Array(count * 3), rnd4 = new Float32Array(count * 4);
  for (let i = 0; i < count; i++) {
    pos[i * 3] = rnd() * box; pos[i * 3 + 1] = rnd() * box; pos[i * 3 + 2] = rnd() * box;
    rnd4.set([rnd(), rnd(), rnd(), rnd()], i * 4);   // phase, speed, size, brightness
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  g.setAttribute('aRnd', new THREE.BufferAttribute(rnd4, 4));
  const mat = new THREE.ShaderMaterial({
    uniforms: { uTime: { value: 0 }, uCam: { value: new THREE.Vector3() }, uBox: { value: box }, uSize: { value: size }, uColor: { value: new THREE.Color(color) }, uOpacity: { value: opacity }, uDay: { value: day ? 1 : 0 }, uPx: { value: 1 } },
    vertexShader: /* glsl */`
      attribute vec4 aRnd; uniform float uTime, uBox, uSize, uPx, uDay; uniform vec3 uCam; varying float vA, vSoft;
      void main() {
        // slow drift: a gentle upward float + lazy sideways sway, each mote on its own phase
        vec3 p = position + vec3(sin(uTime * (0.15 + aRnd.y * 0.2) + aRnd.x * 6.28) * 0.35, uTime * (0.05 + aRnd.y * 0.08), cos(uTime * (0.12 + aRnd.y * 0.15) + aRnd.x * 9.0) * 0.35);
        p = mod(p - uCam + uBox * 0.5, uBox) - uBox * 0.5 + uCam;           // wrap the cloud around the camera
        vec4 mv = modelViewMatrix * vec4(p, 1.0); gl_Position = projectionMatrix * mv;
        float d = -mv.z;
        vSoft = smoothstep(2.6, 0.6, d);                                    // close to the lens: big, soft, out of focus
        float edge = smoothstep(uBox * 0.5, uBox * 0.32, length(p - uCam));  // fade at the wrap boundary (no popping)
        float twinkle = 0.65 + 0.35 * sin(uTime * (0.8 + aRnd.w) + aRnd.x * 20.0);
        vA = edge * twinkle * (0.35 + 0.65 * aRnd.w) * smoothstep(0.25, 0.6, d);
        gl_PointSize = uPx * uSize * (0.35 + aRnd.z) * (1.0 + vSoft * mix(5.0, 1.2, uDay)) / max(d, mix(0.3, 0.9, uDay));   // day: no giant discs over faces
      }`,
    fragmentShader: /* glsl */`
      uniform vec3 uColor; uniform float uOpacity; uniform float uDay; varying float vA, vSoft;
      void main() {
        float r = length(gl_PointCoord - 0.5) * 2.0; if (r > 1.0) discard;
        float core = mix(smoothstep(1.0, 0.25, r), smoothstep(1.0, 0.0, r) * 0.55, vSoft);   // sharp speck -> soft bokeh disc
        vec3 col = uColor;
        gl_FragColor = vec4(col, core * vA * uOpacity * (1.0 - uDay * vSoft * 0.9));   // day: near-lens specks fade out instead of growing into blobs
      }`,
    transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,   /* motes add light (glow) - never tint what is behind them */
  });
  const pts = new THREE.Points(g, mat); pts.frustumCulled = false; pts.renderOrder = 10; pts.name = 'motes';
  scene.add(pts);
  return {
    points: pts,
    update(camera, t, heightPx = 1080) { mat.uniforms.uTime.value = t; mat.uniforms.uCam.value.copy(camera.position); mat.uniforms.uPx.value = heightPx / 1080; },
    set visible(v) { pts.visible = v; },
  };
}
