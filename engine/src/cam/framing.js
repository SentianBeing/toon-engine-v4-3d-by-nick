// Reference framing (2026-11-28, measured from the user's reference - refcut/_framing_study.png). Shot sizes are computed from
// the character's real head size, so crops match whatever rig/height:
//   single(studio, spk, lis, u, o)  MCU: frame = just above the head -> upper chest (head ~55-60% of frame height); speaker 3/4
//                                   to camera, on the third AWAY from the listener (looking across the frame); background soft.
//   ots(studio, spk, lis, u, o)     over the listener's shoulder: listener's head big + very soft at one edge (~35-40% of the
//                                   frame), speaker head-to-chest, sharp; background soft.
//   two(studio, a, b, u, o)         both waist-up, heads near the top, camera at chest height, ~15 deg cheat toward the camera.
//   wide(studio, pts, u, o)         full bodies + surroundings, sharp.
// Every shot drifts a little (push or slide) and accelerates into the cut (reference C4). DOF per size (studio.dofAmt).
import * as THREE from 'three';

const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
const accel = (u) => 0.62 * u + 0.38 * u * u;
export function headOf(ch) { ch.root.updateMatrixWorld(true); return ch.J.head.localToWorld(V(0, ch.p.headR * 0.92, 0)); }
function put(studio, pos, tgt, fov, roll = 0) { studio.setCamera({ pos: pos.toArray(), target: tgt.toArray(), fov, roll }); }
export const DOF = { single: 0.55, ots: 1.0, two: 0.3, wide: 0 };

// vertical span [top, bottom] for a shot size, in metres relative to the head centre
function span(ch, size) {
  const R = ch.p.headR, top = R * 1.12;
  const bottom = size === 'CU' ? -R * 1.55 : size === 'MCU' ? -R * 2.45 : size === 'MS' ? -R * 3.9 : size === 'MLS' ? -R * 5.6 : -R * 8.5;
  return { top, bottom, h: top - bottom };
}
const distFor = (h, fov) => (h / 2) / Math.tan(THREE.MathUtils.degToRad(fov / 2));

export function single(studio, spk, lis, u, { size = 'MCU', side = 1, angle = 38, fov = 30, push = 0.07, roll = 1.2, dof = DOF.single } = {}) {
  const S = headOf(spk), L = headOf(lis), d = L.clone().sub(S).setY(0).normalize(), r = V(-d.z, 0, d.x).multiplyScalar(side);
  const a = THREE.MathUtils.degToRad(angle), dir = d.clone().multiplyScalar(Math.cos(a)).addScaledVector(r, Math.sin(a)).normalize();   // from the listener's side, 3/4
  const sp = span(spk, size), dist = distFor(sp.h, fov), k = accel(u);
  const mid = S.clone().add(V(0, (sp.top + sp.bottom) / 2, 0));
  const look = mid.clone().addScaledVector(d, sp.h * 0.22);                               // look room: the speaker sits on the far third
  const pos = mid.clone().addScaledVector(dir, dist * (1 - push * k)).add(V(0, -spk.p.headR * 0.2, 0));
  put(studio, pos, look, fov, side * roll * (0.5 + k)); studio.dofAmt = dof;
}
export function ots(studio, spk, lis, u, { size = 'MCU', side = 1, fov = 32, wide = 1.25, push = 0.05, dof = DOF.ots } = {}) {
  const S = headOf(spk), L = headOf(lis), d = L.clone().sub(S).setY(0).normalize(), r = V(-d.z, 0, d.x).multiplyScalar(side);
  const sp = span(spk, size), k = accel(u), gap = S.distanceTo(L);
  const pos = L.clone().addScaledVector(d, 1.0).addScaledVector(r, wide).add(V(0, -lis.p.headR * 0.3, 0));
  const tgt = S.clone().add(V(0, (sp.top + sp.bottom) / 2, 0)).addScaledVector(r, -gap * 0.08);   // speaker a touch off-centre, away from the shoulder
  put(studio, pos.lerp(S, push * k), tgt, fov, side * (0.8 + 0.8 * k)); studio.dofAmt = dof;
}
export function two(studio, a, b, u, { size = 'MS', side = 1, fov = 32, cheat = 15, push = 0.06, dof = DOF.two } = {}) {
  const A = headOf(a), B = headOf(b), m = A.clone().lerp(B, 0.5), d = B.clone().sub(A).setY(0).normalize();
  const n = V(-d.z, 0, d.x).multiplyScalar(side).applyAxisAngle(V(0, 1, 0), THREE.MathUtils.degToRad(cheat));
  const sp = span(a, size), w = A.distanceTo(B) + a.p.headR * 3.2, aspect = studio.camera.aspect || 16 / 9;
  const dist = Math.max(distFor(sp.h, fov), distFor(w, 2 * THREE.MathUtils.radToDeg(Math.atan(Math.tan(THREE.MathUtils.degToRad(fov / 2)) * aspect))));
  const mid = m.clone().add(V(0, (sp.top + sp.bottom) / 2, 0)), k = accel(u);
  put(studio, mid.clone().addScaledVector(n, dist * (1 - push * k)).add(V(0, -a.p.headR * 0.3, 0)), mid, fov, side * (0.6 + 0.6 * k)); studio.dofAmt = dof;
}
export function wide(studio, from, to, look0, look1, u, { fov = 40, roll0 = 0, roll1 = 1 } = {}) {
  const k = accel(u); put(studio, from.clone().lerp(to, k), look0.clone().lerp(look1, k), fov, roll0 + (roll1 - roll0) * k); studio.dofAmt = DOF.wide;
}
// listener / speaker acting hooks for a dialogue pair: the speaker talks (+ hand beats), the listener nods now and then
export function converse(motionOf, speaker, listener, level = 0.55) { motionOf(speaker).talk(level); motionOf(listener).listen(0.6); }
