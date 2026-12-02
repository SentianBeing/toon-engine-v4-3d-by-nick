// Character hitboxes + no-phasing solver (2026-11-28).
// Every character gets capsules auto-fitted to its actual outline (head sphere, torso, upper arm, forearm, hand, thigh, shin).
// Each frame, after poses are set and before rendering, overlapping parts of DIFFERENT characters are pushed apart:
//   body vs body / head vs head -> the two roots slide apart sideways (XZ), split by weight (ch.collide.lock = immovable)
//   arm/hand vs anything        -> that arm rotates out of the other body at the shoulder (hands stop ON the surface)
// The solver is stateless: corrections are applied for the frame and undone after render, so it never drifts or
// fights the animation. Opt-outs for intended contact (hugs, carries, holding hands):
//   studio.collisions.on = false            everything off
//   studio.collisions.allow('ava', 'nick')  this pair may touch/overlap
//   ch.collide = { off: true }              this character ignored;  { hands: false } its hands may touch through
//   ch.collide = { lock: true }             never pushed (seated, carried, pinned to a mark); the other moves instead
import * as THREE from 'three';

const V = () => new THREE.Vector3();
const _a = V(), _b = V(), _c = V(), _d = V(), _p = V(), _q = V(), _n = V(), _t1 = V(), _t2 = V();
const _qa = new THREE.Quaternion(), _qb = new THREE.Quaternion(), _qc = new THREE.Quaternion();

// closest points between segments p1-q1 and p2-q2 -> writes into c1, c2
function segSeg(p1, q1, p2, q2, c1, c2) {
  const d1 = _t1.subVectors(q1, p1), d2 = _t2.subVectors(q2, p2), r = _n.subVectors(p1, p2);
  const a = d1.dot(d1), e = d2.dot(d2), f = d2.dot(r);
  let s, t;
  if (a <= 1e-9 && e <= 1e-9) { s = t = 0; }
  else if (a <= 1e-9) { s = 0; t = THREE.MathUtils.clamp(f / e, 0, 1); }
  else { const c = d1.dot(r); if (e <= 1e-9) { t = 0; s = THREE.MathUtils.clamp(-c / a, 0, 1); }
    else { const b = d1.dot(d2), den = a * e - b * b; s = den > 1e-9 ? THREE.MathUtils.clamp((b * f - c * e) / den, 0, 1) : 0; t = (b * s + f) / e;
      if (t < 0) { t = 0; s = THREE.MathUtils.clamp(-c / a, 0, 1); } else if (t > 1) { t = 1; s = THREE.MathUtils.clamp((b - c) / a, 0, 1); } } }
  c1.copy(p1).addScaledVector(d1, s); c2.copy(p2).addScaledVector(d2, t);
}

// radius of the meshes hanging off a joint, measured around its local -Y bone axis (ignores outline hulls + tiny props)
function fitRadius(joint, len, fallback, pct = 0.82) {
  const ds = [];
  joint.updateMatrixWorld(true);
  const inv = new THREE.Matrix4().copy(joint.matrixWorld).invert(), v = V();
  for (const m of joint.children) {
    if (!m.isMesh || m.userData.isOutline || !m.geometry?.attributes?.position) continue;
    const pos = m.geometry.attributes.position, mm = new THREE.Matrix4().multiplyMatrices(inv, m.matrixWorld), step = Math.max(1, Math.floor(pos.count / 400));
    for (let i = 0; i < pos.count; i += step) { v.fromBufferAttribute(pos, i).applyMatrix4(mm); if (v.y < 0.05 && v.y > -len - 0.05) ds.push(Math.hypot(v.x, v.z)); }
  }
  if (ds.length < 8) return fallback;
  ds.sort((x, y) => x - y); return Math.min(fallback * 1.8, Math.max(fallback * 0.6, ds[Math.floor(ds.length * pct)]));
}

export class Collisions {
  constructor(studio) { this.studio = studio; this.on = true; this.pairs = new Set(); this.debug = false; this.iters = 3; this.saved = []; this.dbgMeshes = new Map(); this.slack = 0.004; }
  allow(a, b) { this.pairs.add([a, b].sort().join('|')); }
  block(a, b) { this.pairs.delete([a, b].sort().join('|')); }
  // hitboxes for one character: [{ kind, a: Object3D, b: Object3D|null, ea, eb (local offsets), r, pivot }]
  fit(ch) {
    if (ch._hit) return ch._hit;
    const J = ch.J, p = ch.p || {}, b = ch.build || {}, R = p.headR || 0.5, H = [];
    const seg = (kind, a, bj, r, pivot, eb = null) => H.push({ kind, a, b: bj, r, pivot, eb });
    const tR = Math.max(fitRadius(J.chest, (p.torsoLen || 0.9) * 0.5, (b.r || 0.36) * 0.86, 0.6), 0.12);   // torso: 60th pct (lathe is flattened front-back)
    seg('body', J.hips, J.neck, tR, null);
    // head: skull + the hair volume around it (long/spiky hair must not pass through faces either)
    let hr = R * 1.04; const hairG = J.head.getObjectByName('hair');
    if (hairG) { const c = new THREE.Vector3(0, R * 0.92, 0).applyMatrix4(J.head.matrixWorld), ds = [], v = V();
      hairG.updateMatrixWorld(true); hairG.traverse((m) => { if (!m.isMesh || m.userData.isOutline) return; const pos = m.geometry.attributes.position, st = Math.max(1, Math.floor(pos.count / 120)); for (let i = 0; i < pos.count; i += st) { v.fromBufferAttribute(pos, i).applyMatrix4(m.matrixWorld); if (v.y > c.y - R * 0.9) ds.push(v.distanceTo(c)); } });
      if (ds.length > 20) { ds.sort((x, y) => x - y); hr = THREE.MathUtils.clamp(ds[Math.floor(ds.length * 0.7)], R * 1.04, R * 1.3); } }
    H.push({ kind: 'head', a: J.head, b: null, ea: new THREE.Vector3(0, R * 0.92, 0), r: hr, pivot: null });
    for (const s of ['L', 'R']) {
      const ua = p.upperArm || 0.5, fa = p.foreArm || 0.45;
      seg('arm', J['shoulder_' + s], J['elbow_' + s], fitRadius(J['shoulder_' + s], ua, (b.armR || 0.1) * 1.05), J['shoulder_' + s]);
      seg('arm', J['elbow_' + s], J['wrist_' + s], fitRadius(J['elbow_' + s], fa, (b.armR || 0.1)), J['shoulder_' + s]);
      H.push({ kind: 'hand', a: J['wrist_' + s], b: null, ea: new THREE.Vector3(0, -0.04, 0), r: 0.08 + (b.armR || 0.1) * 0.2, pivot: J['shoulder_' + s] });
      seg('body', J['hip_' + s], J['knee_' + s], fitRadius(J['hip_' + s], p.thigh || 0.7, (b.legR || 0.12) * 1.15), null);
      seg('body', J['knee_' + s], J['ankle_' + s], fitRadius(J['knee_' + s], p.shin || 0.7, (b.legR || 0.12) * 1.1), null);
    }
    return (ch._hit = H);
  }
  ends(h, A, B) {   // world endpoints of a hitbox
    if (h.b) { h.a.getWorldPosition(A); h.b.getWorldPosition(B); }
    else { A.copy(h.ea).applyMatrix4(h.a.matrixWorld); B.copy(A); }
  }
  // rotate a joint (in world space) so `point` moves by `push`
  swing(joint, point, push) {
    const o = joint.getWorldPosition(_c), v1 = _d.subVectors(point, o), v2 = _p.copy(v1).add(push);
    if (v1.lengthSq() < 1e-6) return;
    _qa.setFromUnitVectors(v1.normalize(), v2.normalize());
    joint.getWorldQuaternion(_qb); const par = joint.parent.getWorldQuaternion(_qc).invert();
    joint.quaternion.copy(par.multiply(_qa.multiply(_qb)));
    joint.updateMatrixWorld(true);
  }
  // apply this frame's corrections (call after poses are set, before rendering)
  solve() {
    this.saved.length = 0;
    if (!this.on) return;
    const list = Object.entries(this.studio.characters).filter(([, c]) => c.root.visible && c.J && !(c.collide && c.collide.off));
    if (list.length < 2) return;
    const saveJ = new Map(), saveR = new Map();
    const touchJ = (j) => { if (!saveJ.has(j)) saveJ.set(j, j.quaternion.clone()); };
    const touchR = (c) => { if (!saveR.has(c)) saveR.set(c, c.root.position.clone()); };
    for (const [, c] of list) { c.root.updateMatrixWorld(true); this.fit(c); }
    for (let it = 0; it < this.iters; it++) {
      let any = false;
      for (let i = 0; i < list.length; i++) for (let k = i + 1; k < list.length; k++) {
        const [ia, A] = list[i], [ib, B] = list[k];
        if (this.pairs.has([ia, ib].sort().join('|'))) continue;
        if (A.root.position.distanceToSquared(B.root.position) > 9) continue;   // > 3 m apart: skip
        const lockA = !!(A.collide && A.collide.lock), lockB = !!(B.collide && B.collide.lock);
        for (const ha of A._hit) for (const hb of B._hit) {
          if ((ha.kind === 'hand' && A.collide && A.collide.hands === false) || (hb.kind === 'hand' && B.collide && B.collide.hands === false)) continue;
          this.ends(ha, _a, _b); const p2 = V(), q2 = V(); this.ends(hb, p2, q2);
          const c1 = V(), c2 = V(); segSeg(_a, _b, p2, q2, c1, c2);
          const n = V().subVectors(c1, c2); let d = n.length(); const pen = ha.r + hb.r - d - this.slack;
          if (pen <= 0) continue;
          any = true;
          if (d < 1e-5) { n.subVectors(A.root.position, B.root.position); n.y = 0; d = n.length() || 1; }
          n.divideScalar(d);
          const armA = ha.pivot && ha.kind !== 'body', armB = hb.pivot && hb.kind !== 'body';
          if (armA || armB) {   // limbs give way: the arm swings out of the other body
            const share = armA && armB ? 0.5 : 1;
            if (armA) { touchJ(ha.pivot); this.swing(ha.pivot, c1, n.clone().multiplyScalar(pen * share)); }
            if (armB) { touchJ(hb.pivot); this.swing(hb.pivot, c2, n.clone().multiplyScalar(-pen * share)); }
          } else {              // bodies / heads: slide the roots apart on the floor plane
            const h = V(n.x, 0, n.z); if (h.lengthSq() < 1e-6) h.subVectors(A.root.position, B.root.position).setY(0); h.normalize();
            const wA = lockA && lockB ? 0 : lockA ? 0 : lockB ? 1 : 0.5, wB = lockA && lockB ? 0 : 1 - wA;
            if (wA) { touchR(A); A.root.position.addScaledVector(h, pen * wA); A.root.updateMatrixWorld(true); }
            if (wB) { touchR(B); B.root.position.addScaledVector(h, -pen * wB); B.root.updateMatrixWorld(true); }
          }
        }
      }
      if (!any) break;
    }
    for (const [j, q] of saveJ) this.saved.push(() => j.quaternion.copy(q));
    for (const [c, p] of saveR) this.saved.push(() => c.root.position.copy(p));
    if (this.debug) this.drawDebug(list);
  }
  // undo this frame's corrections (call after rendering) so scripts and motion keep full control
  restore() { for (const f of this.saved) f(); this.saved.length = 0; }
  drawDebug(list) {
    const scene = this.studio.scene, mat = this._dm || (this._dm = new THREE.MeshBasicMaterial({ color: '#27e0ff', wireframe: true, transparent: true, opacity: 0.55, depthTest: false }));
    for (const [, c] of list) for (const h of c._hit) {
      let m = this.dbgMeshes.get(h);
      this.ends(h, _a, _b); const len = _a.distanceTo(_b);
      if (!m) { m = new THREE.Mesh(len > 1e-4 ? new THREE.CapsuleGeometry(h.r, len, 4, 12) : new THREE.SphereGeometry(h.r, 12, 8), mat); m.renderOrder = 999; m.userData.noInk = true; scene.add(m); this.dbgMeshes.set(h, m); }
      m.position.addVectors(_a, _b).multiplyScalar(0.5);
      if (len > 1e-4) m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), _c.subVectors(_b, _a).normalize());
    }
  }
}
