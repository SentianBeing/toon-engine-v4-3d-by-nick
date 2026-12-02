// 8 s showcase scene in the HD preset: MC (mc2) walks down the hallway, turns to a girl, she talks, he gets flustered, camera pushes in.
// Built once, then driven per frame with a.t (seconds). Rendered by tools/render_scene.mjs.
import * as THREE from 'three';
import * as WB from '../env/westbrook.js';
const V = (x, y, z) => new THREE.Vector3(x, y, z);
const sm = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
let W = null;
function build(studio) {
  studio.clear(); if (studio.bg) studio.bg.visible = false;
  const S = WB.buildWBHallway(0); S.root.visible = true; studio.scene.add(S.root);
  const mc = studio.add('mc2', { id: 'mc' }), girl = studio.add('girl', { id: 'girl', hair: 'wavyLong', colors: { hair: '#f3c63f', top: '#3f9a92' }, face: { irisDark: '#173a4a', irisLight: '#2f9a8f' } });
  girl.root.position.set(0.75, 0, 4); girl.root.rotation.y = -0.75;
  W = { S, mc, girl, last: 0, expr: {} };
}
const setE = (ch, e) => { if (W.expr[ch.face && ch.root.uuid] !== e) { W.expr[ch.root.uuid] = e; ch.setExpression(e); } };
export default async function (studio, a = {}) {
  const t = a.t || 0;
  if (!W || a.frame === 0 && W.last > t) build(studio);
  const dt = Math.max(0, Math.min(0.1, t - W.last)) || 1 / 24; W.last = t;
  const { S, mc, girl } = W;
  // --- MC: walk toward camera (0-2.6 s), stop, turn to her (2.6-3.2 s)
  const zMC = THREE.MathUtils.lerp(-3.5, 4.0, sm(0, 2.7, t) * 0.25 + Math.min(1, t / 2.7) * 0.75);
  mc.root.position.set(-0.75, 0, zMC);
  mc.root.rotation.y = THREE.MathUtils.lerp(0, 0.95, sm(2.6, 3.2, t));
  mc.anim = t < 2.7 ? 'walk' : (t > 5.4 && t < 7.2 ? 'talk' : 'idle');
  girl.anim = t > 3.2 && t < 5.2 ? 'talk' : 'idle';
  girl.root.rotation.y = THREE.MathUtils.lerp(-0.2, -0.85, sm(2.4, 3.2, t));
  // --- faces
  setE(mc, t < 3.0 ? 'smile' : t < 4.4 ? 'shocked' : t < 5.4 ? 'flustered' : 'grin');
  setE(girl, t < 3.2 ? 'neutral' : t < 5.2 ? 'smile' : 'happy');
  // --- camera: tracking dolly -> two-shot -> push into the MC
  let pos, tgt;
  const track = { p: V(-1.6, 3.35, zMC + 5.2), t: V(-0.6, 3.0, zMC) };   // MC's far side: never crosses the girl at (0.75, 4)
  const two = { p: V(0.9, 3.35, 8.6), t: V(0, 3.0, 4) };
  const push = { p: V(0.2, 3.45, 7.5), t: V(-0.4, 3.25, 4) };
  const k1 = sm(2.4, 3.4, t), k2 = sm(5.0, 7.6, t);
  pos = track.p.clone().lerp(two.p, k1).lerp(push.p, k2); tgt = track.t.clone().lerp(two.t, k1).lerp(push.t, k2);
  pos.y += Math.sin(t * 0.9) * 0.02;   // tiny handheld drift
  studio.setCamera({ pos: pos.toArray(), target: tgt.toArray(), fov: 34 });
  for (let i = 0; i < (a.warm || 1); i++) { S.update(t); studio.render(i ? 0 : dt); }
}
