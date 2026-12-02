// How people actually hold a phone (2026-11-28, user: "they should face the phone screen properly").
// The PHONE is placed first, where a real person holds it, and the hands are then solved onto it (IK) - never the
// other way round (gluing the phone to a wrist is what made it face random directions before).
//   const ph = new PhoneHold(ch, { mode: 'scroll' | 'text' | 'call' | 'selfie', side: 'R' })
//   ph.update(t, dt)      every frame, after motion.pose(...) and before render (the hold is layered as a gesture)
//   ph.mode = 'text'      switch modes any time; ph.look = false lets the head look elsewhere (glance up) while still holding it
// scroll : phone ~0.4 m in front of the chest, just below the face, screen aimed at the EYES, tilted back ~30 deg;
//          one hand cups it from behind (lower half), the other hand's thumb-ball swipes up/down over the screen
// text   : both hands at the lower left/right edges (thumbs on the screen), alternating little taps
// call   : held at the ear, screen against the cheek
// selfie : arm out and up, screen facing them
import * as THREE from 'three';
import { phoneProp } from './person.js';
import { reach } from '../ik.js';
import { motion } from '../motion.js';

const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
export class PhoneHold {
  constructor(ch, { mode = 'scroll', side = 'R', phone = null, look = true, scale = 1.25 } = {}) {
    this.ch = ch; this.mode = mode; this.side = side; this.look = look;
    this.phone = phone || phoneProp(); this.phone.scale.setScalar(scale); ch.root.parent ? ch.root.parent.add(this.phone) : ch.root.add(this.phone);
    this.pose = null; this.seed = Math.random() * 10; this.frozen = null; this.earY = 0.75;
  }
  frame() {   // eye point + body axes (from the chest, so it follows the body when leaning / sitting)
    const ch = this.ch, R = ch.p.headR; ch.root.updateMatrixWorld(true);
    const eye = ch.J.head.localToWorld(V(0, R * 0.88, R * 0.95));
    const q = new THREE.Quaternion(); ch.root.getWorldQuaternion(q);   // body facing = the root (the chest bone's local axes differ per rig)
    const fwd = V(0, 0, 1).applyQuaternion(q), right = V(1, 0, 0).applyQuaternion(q);   // (kept 3D: works sitting / lying too)
    return { eye, fwd, right, R, q };
  }
  unfreeze() {   /* next update re-solves the arm (call on every cut / mode change) */
    if (this.phone.parent && this.phone.parent !== this.ch.root.parent && this.ch.root.parent) this.ch.root.parent.attach(this.phone);
    this.frozen = null; this.warm = false; const m = motion(this.ch); if (m.lockArm) delete m.lockArm[this.side];
  }
  update(t, dt = 1 / 24) {
    if (this.freeze && this._mode !== this.mode) { this._mode = this.mode; this.unfreeze(); }
    if (this.freeze && this.frozen) {   /* locked: the arm keeps its solved angles, the phone rides on the hand - nothing is re-solved */
      const m = motion(this.ch); m.lockArm = { ...(m.lockArm || {}), [this.side]: this.frozen };
      if (this.ch.face) this.ch.face.lookOverride = null; const C = new THREE.Vector3(); this.phone.getWorldPosition(C); return { C, n: null };
    }
    const ch = this.ch, m = motion(ch), { eye, fwd, right, R, q } = this.frame(), s = this.side === 'R' ? -1 : 1;   // character's right hand is on its -x side
    let C, n, up = V(0, 1, 0), grips;
    if (this.mode === 'call') {
      C = ch.J.head.localToWorld(V(s * R * 1.05, R * this.earY, R * 0.15));   /* earY < 0.75: lower on the cheek = the elbow doesn't jut out */
      n = right.clone().multiplyScalar(-s);                                  // screen against the cheek
      grips = [[this.side, C.clone().addScaledVector(n, -0.05).add(V(0, -0.06, 0))]];
    } else if (this.mode === 'selfie') {
      C = eye.clone().addScaledVector(fwd, 0.62).addScaledVector(right, s * 0.22).add(V(0, -0.12, 0));   // right = the character's LEFT (chest +X); s = -1 for the right hand
      n = eye.clone().sub(C).normalize();
      grips = [[this.side, C.clone().addScaledVector(n, -0.05).add(V(0, -0.08, 0))]];
    } else {
      const upB = V(0, 1, 0).applyQuaternion(q), sh = V(), L = (ch.p.ua || 0.5) + (ch.p.fa || 0.46); ch.J['shoulder_' + this.side].getWorldPosition(sh);
      if (this.mode === 'text') { const sl = V(); ch.J.shoulder_L.getWorldPosition(sl); sh.lerp(sl, 0.5); }   // two thumbs: centred on the chest, not on the right shoulder (that made the left arm cross)
      C = sh.addScaledVector(fwd, 0.5 * L).addScaledVector(right, this.mode === 'text' ? 0 : s * -0.12).addScaledVector(upB, -0.06 * L);   // in front of the chest, elbow bent (~half the arm's reach), drawn toward the body centre   // in front of the chest, just under the face
      // keep the phone (and so the hands) clear of the big chibi head: at least ~1.45 head-radii from its centre, below the chin line
      const hc = ch.J.head.localToWorld(V(0, R * 0.92, 0)), dv = C.clone().sub(hc), dmin = R * 1.45;
      if (dv.length() < dmin) { dv.setLength(dmin); C = hc.clone().add(dv); }
      if (C.y > hc.y - R * 1.4) { C.y = hc.y - R * 1.4; C.addScaledVector(fwd, 0.08); }   // chest height, in the hands - never up at the face
      n = eye.clone().sub(C).normalize().multiplyScalar(0.55).addScaledVector(fwd, -0.75).normalize();   // screen toward the eyes but tilted ~45 deg like a real hold (not flat like a tray)
    }
    // phone orientation: +Z (screen) toward the eyes, +Y (top edge) up and slightly away
    const z = n.clone(), x = new THREE.Vector3().crossVectors(up, z).normalize(), y = new THREE.Vector3().crossVectors(z, x).normalize();
    const M = new THREE.Matrix4().makeBasis(x, y, z), quat = new THREE.Quaternion().setFromRotationMatrix(M);
    const ph = this.phone, par = ph.parent; par.updateMatrixWorld(true);
    const pq = new THREE.Quaternion(); par.getWorldQuaternion(pq);
    ph.position.copy(par.worldToLocal(C.clone())); ph.quaternion.copy(pq.invert().multiply(quat));
    const H = 0.3 * ph.scale.y;   // phone height
    if (this.mode === 'scroll' || this.mode === 'speaker') {   /* speaker (2026-12-01): same one-hand hold, screen to his face, no thumb flicks - a call on speaker */
      const sp = this.mode === 'speaker', swipe = sp ? 0 : Math.sin(t * 2.6 + this.seed), tap = sp ? 0 : Math.max(0, Math.sin(t * 2.6 + this.seed + 1.2));
      grips = [[this.side, C.clone().addScaledVector(z, -0.05).addScaledVector(y, -H * 0.18).addScaledVector(y, swipe * 0.006 - tap * 0.004)]];   // ONE hand: palm behind the lower half, thumb flicks = tiny bob
    } else if (this.mode === 'text') {
      const tl = Math.max(0, Math.sin(t * 9 + this.seed)), tr = Math.max(0, Math.sin(t * 9 + this.seed + 2.1));
      const o = ch.J.chest.localToWorld(V()), Lw = ch.J.chest.localToWorld(V(1, 0, 0)).sub(o).normalize();   // the character's real LEFT (rig chest +X) - never the phone's own axes
      grips = [['L', C.clone().addScaledVector(Lw, 0.095).addScaledVector(y, -H * 0.2).addScaledVector(z, -0.01 + tl * 0.02)],
               ['R', C.clone().addScaledVector(Lw, -0.095).addScaledVector(y, -H * 0.2).addScaledVector(z, -0.01 + tr * 0.02)]];
    }
    if (this.freeze && grips.length === 1) {   /* solve ONCE from the current body pose, lock the arm, hang the phone on the hand */
      const [sd, p] = grips[0]; this.pose = JSON.parse(JSON.stringify(m.base || {}));
      reach(ch, sd, p, this.pose, { iters: 400 });   // leaves the skeleton IN the solved pose
      this.frozen = { sh: [...this.pose['shoulder_' + sd]], el: [...this.pose['elbow_' + sd]] };
      ch.J['wrist_' + sd].attach(this.phone); m.lockArm = { ...(m.lockArm || {}), [sd]: this.frozen }; m.snapArm = true;
      return { C, n };
    }
    // hands onto the phone (IK, warm-started from the last frame), layered over the body pose
    if (!this.pose) this.pose = JSON.parse(JSON.stringify(m.base || {}));
    const g = {};
    for (const [sd, p] of grips) { reach(ch, sd, p, this.pose, { iters: this.warm ? 40 : 220, step0: this.warm ? 3 : 24 }); g['shoulder_' + sd] = this.pose['shoulder_' + sd]; g['elbow_' + sd] = this.pose['elbow_' + sd]; }
    if (false && this.dbg && !this.warm) { const f = (v) => v.toArray().map(x => x.toFixed(2)).join(','), sp = V(); ch.J.shoulder_R.getWorldPosition(sp); console.log('DBGP', this.mode, 'root', f(ch.root.position), 'eye', f(eye), 'fwd', f(fwd), 'C', f(C), 'shR', f(sp), 'grips', grips.map(g => g[0] + ':' + f(g[1])).join(' | '), 'pose', JSON.stringify(g)); }
    this.warm = true;
    m.gesture(g, { hold: dt * 1.6 });
    if (this.lockHand) { m.postReach = { ...(m.postReach || {}) }; for (const [sd, p] of grips) m.postReach[sd] = p.clone(); m.postReachAlways = true; }   /* opt-in (scenes that clear postReach each frame): hand locked ON the phone after every other layer */
    if (this.look) { m.lookAt(C); if (ch.face && this.mode !== 'selfie' && this.mode !== 'call') ch.face.lookOverride = { x: 0, y: -0.85 }; }   // eyes down on the screen
    else if (ch.face) ch.face.lookOverride = null;
    return { C, n };
  }
  set visible(v) { this.phone.visible = v; }
}
