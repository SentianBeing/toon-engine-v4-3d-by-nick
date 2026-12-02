// Hand-to-target reach for the toon rig (2026-11-26). Instead of guessing joint angles, give a WORLD point and the
// solver bends shoulder (x,y,z) + elbow (x) so the hand lands on it, preferring a relaxed arm (elbow low, little twist).
//   reach(ch, 'R', target, pose)  -> mutates pose.shoulder_R / pose.elbow_R (degrees), returns the final miss in metres
//   faceSpot(ch, 'mouth'|'forehead'|'eyes'|'cheek', side) -> world point on the face
//   holdProp(ch, side, prop, worldQuat)  -> attach a prop to the hand with a given WORLD orientation
import * as THREE from 'three';
import { applyPose } from './rig.js';

const tmp = new THREE.Vector3();
export function handPos(ch, side, out = new THREE.Vector3()) {
  ch.J['wrist_' + side].updateWorldMatrix(true, false);
  return ch.J['wrist_' + side].localToWorld(out.set(0, -0.06, 0));   // centre of the ball hand
}
// self-collision (2026-11-29, user: "hands phase through their own body"): hand + elbow + mid-forearm must stay OUTSIDE the torso
// (an ellipse round the spine in chest space: width ~ shoulder span, depth a bit less, from the hips to the neck). Big penalty inside.
const _l = new THREE.Vector3(), _e = new THREE.Vector3(), _h = new THREE.Vector3();
export function insideBody(ch, wp) {
  const p = ch.p, rx = p.shoulderX * 1.12, rz = p.shoulderX * 0.92;   // clothed torso (hoodies / jackets are puffier than the bones)
  ch.J.chest.worldToLocal(_l.copy(wp));
  if (_l.y > p.torsoLen * 0.55 || _l.y < -p.torsoLen * 0.5 - p.pelvisH * 1.2) return 0;
  const e = (_l.x / rx) ** 2 + (_l.z / rz) ** 2; return e < 1 ? 1 - e : 0;
}
// (2026-11-29, user: "his hands are crossed for some reason... her hand goes through her head") two more hard rules:
//  - no crossing: a hand (and its elbow) stays on its own side of the body's mid-plane unless the TARGET itself is across
//  - no hand / forearm / elbow inside the head (+ a margin for hair)
const _hc = new THREE.Vector3(), _m = new THREE.Vector3();
function bodyPen(ch, side, crossOK) {
  ch.J['elbow_' + side].getWorldPosition(_e); handPos(ch, side, _h); _m.copy(_e).lerp(_h, 0.5);
  let pen = (insideBody(ch, _h) + insideBody(ch, _e) + insideBody(ch, _m)) * 0.6;
  const R = ch.p.headR; ch.J.head.localToWorld(_hc.set(0, R * 0.92, 0));
  for (const [q, r] of [[_h, R * 1.0], [_m, R * 1.12], [_e, R * 1.12]]) { const d = q.distanceTo(_hc); if (d < r) pen += (r - d) * 1.5; }
  if (!crossOK) { const sg = side === 'R' ? -1 : 1; for (const q of [_h, _e]) { ch.J.chest.worldToLocal(_l.copy(q)); const x = _l.x * sg; if (x < 0.02) pen += (0.02 - x) * 2.0; } }
  return pen;
}
export function reach(ch, side, target, pose, { iters = 220, elbowDown = true, step0 = iters <= 60 ? 3 : 24 } = {}) {   /* short (warm-started) solves probe small = no elbow hopping */   /* step0: first probe size in degrees - small when warm-started (2026-12-01: big probes every frame made elbows shiver) */
  const sk = 'shoulder_' + side, ek = 'elbow_' + side;
  pose[sk] = [...(pose[sk] || [0, 0, 0])]; pose[ek] = [...(pose[ek] || [0, 0, 0])];
  const sgn = side === 'R' ? -1 : 1;
  const sh = new THREE.Vector3(), el = new THREE.Vector3();
  applyPose(ch.J, pose); ch.root.updateMatrixWorld(true); const crossOK = ch.J.chest.worldToLocal(target.clone()).x * sgn < 0.05;   // only cross the body when the target is really across
  const cost = () => {
    applyPose(ch.J, pose); ch.root.updateMatrixWorld(true);
    const d = handPos(ch, side, tmp).distanceToSquared(target);
    ch.J[sk].getWorldPosition(sh); ch.J[ek].getWorldPosition(el);
    let reg = 0;
    if (elbowDown) reg += Math.max(0, el.y - sh.y + 0.05) * 0.4;          // elbows above the shoulder look wrong
    reg += Math.abs(pose[sk][1]) * 2e-5;                                   // little twist
    reg += Math.max(0, pose[ek][0]) * 1e-3 + Math.max(0, -pose[ek][0] - 150) * 1e-3;   // elbow bends one way, not past 150
    reg += Math.max(0, sgn * -pose[sk][2] - 10) * 2e-4;                    // don't fold the arm into the chest
    return d + reg * 0.05 + bodyPen(ch, side, crossOK);
  };
  const vars = [[sk, 0], [sk, 1], [sk, 2], [ek, 0]];
  let best = cost(), step = step0;
  for (let it = 0; it < iters && step > 0.2; it++) {
    let improved = false;
    for (const [k, i] of vars) for (const dir of [1, -1]) {
      pose[k][i] += dir * step; const c = cost();
      if (c < best) { best = c; improved = true; } else pose[k][i] -= dir * step;
    }
    if (!improved) step *= 0.6;
  }
  applyPose(ch.J, pose); ch.root.updateMatrixWorld(true);
  return Math.sqrt(handPos(ch, side, tmp).distanceToSquared(target));
}
// points on the face, in world space (head units: the face shell's coordinates)
export function faceSpot(ch, where = 'mouth', side = 0) {
  const R = ch.p.headR, head = ch.J.head; head.updateWorldMatrix(true, false);
  const c = R * 0.92;   // the head ball's centre above the head joint
  const S = { mouth: [0, -0.45, 1.0], forehead: [0, 0.32, 1.0], eyes: [0, -0.12, 1.05], cheek: [0.45 * (side || 1), -0.3, 0.95], front: [0, -0.25, 2.2] }[where];
  return head.localToWorld(new THREE.Vector3(S[0] * R, c + S[1] * R, S[2] * R));
}
// attach a prop to a hand so it ends up at the hand with the given WORLD orientation (quaternion) and offset (world)
export function holdProp(ch, side, prop, worldQuat, worldOffset = new THREE.Vector3()) {
  const w = ch.J['wrist_' + side]; w.updateWorldMatrix(true, false);
  const pos = handPos(ch, side, new THREE.Vector3()).add(worldOffset);
  const wq = new THREE.Quaternion(); w.getWorldQuaternion(wq);
  prop.position.copy(w.worldToLocal(pos.clone()));
  prop.quaternion.copy(wq.invert().multiply(worldQuat));
  w.add(prop); return prop;
}
// orientation that points an object's +Z at `target` (screen normal / bite edge), keeping its +Y roughly up
export function lookQuat(from, target, up = new THREE.Vector3(0, 1, 0)) {
  const m = new THREE.Matrix4().lookAt(target, from, up);   // three's lookAt points -Z at target when eye=from; swap to get +Z
  return new THREE.Quaternion().setFromRotationMatrix(m);
}

// let motion.js re-touch held hands after the walk cycle
import { setReach } from './motion.js';
setReach(reach);
