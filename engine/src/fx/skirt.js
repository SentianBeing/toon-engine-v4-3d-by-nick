// Skirt follows the legs like real cloth.
//  - walking / standing: each skirt vertex swings with the nearest thigh (more toward hem + front)
//  - sitting: the skirt is laid out over the lap: the front lies along the tops of the thighs,
//    sags a little between them, the sides fall over the thigh edges and spread flat on the seat,
//    the back is tucked under. Blends smoothly with how far the thighs have swung forward.
//   ch.dynamics.push(new SkirtDeformer(skirtMesh, J, { top, hem, thigh, legR }))
import * as THREE from 'three';

const sm = (a, b, x) => { const t = THREE.MathUtils.clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
const I = new THREE.Quaternion(), qa = new THREE.Quaternion();
const v = new THREE.Vector3(), pa = new THREE.Vector3(), pb = new THREE.Vector3(), f = new THREE.Vector3(), d = new THREE.Vector3(), c = new THREE.Vector3();
const DOWN = new THREE.Vector3(0, -1, 0);

export class SkirtDeformer {
  constructor(mesh, J, { top = 0.02, hem = -0.52, back = 0.8, thigh = 0.86, legR = 0.078 } = {}) {
    this.J = J; this.o = { top, hem, back, thigh, legR };
    // cloth folds over when sitting, so its inside must render too (otherwise the ink hull shows through)
    (Array.isArray(mesh.material) ? mesh.material : [mesh.material]).forEach(m => { m.side = THREE.DoubleSide; m.needsUpdate = true; });
    this.targets = [mesh, ...mesh.children.filter(m => m.userData.isOutline)].map(m => ({
      geo: m.geometry, rest: Float32Array.from(m.geometry.attributes.position.array),
    }));
    // hip pivots in the skirt mesh's local space (skirt is a child of J.hips)
    this.pivL = J.hip_L.position.clone().sub(mesh.position);
    this.pivR = J.hip_R.position.clone().sub(mesh.position);
    this.dirL = new THREE.Vector3(); this.dirR = new THREE.Vector3();
    this.last = '';
  }

  // height of the "lap" (top of thighs, or seat between/beside them) under a point (x, z)
  lapY(x, z, seatY) {
    const { thigh, legR } = this.o, R = legR + 0.02;   // + cloth thickness
    let y = seatY;
    for (const [piv, dir] of [[this.pivL, this.dirL], [this.pivR, this.dirR]]) {
      d.set(x - piv.x, 0, z - piv.z);
      const hx = dir.x, hz = dir.z, hl = Math.hypot(hx, hz) || 1e-6;   // thigh direction in the ground plane
      const along = THREE.MathUtils.clamp((d.x * hx + d.z * hz) / hl, 0, thigh * hl);
      c.copy(piv).addScaledVector(dir, along / hl);                     // closest point on the thigh bone
      const lat = Math.hypot(x - c.x, z - c.z);
      // over the thigh: follow the round top; past its edge: cloth falls off toward the seat
      const top = lat < R ? c.y + Math.sqrt(R * R - lat * lat) : c.y + R - Math.min(R + (c.y - seatY), (lat - R) * 1.35 + (lat - R) * (lat - R) * 4);
      if (along < thigh * hl * 0.999 || lat < R) y = Math.max(y, top);
    }
    return y;
  }

  update() {
    const qL = this.J.hip_L.quaternion, qR = this.J.hip_R.quaternion;
    const key = qL.toArray().concat(qR.toArray()).map(x => x.toFixed(4)).join();
    if (key === this.last) return; this.last = key;      // pose unchanged -> nothing to do
    const { top, hem, back } = this.o;
    this.dirL.copy(DOWN).applyQuaternion(qL); this.dirR.copy(DOWN).applyQuaternion(qR);
    // how "seated" each thigh is (0 hanging down .. 1 horizontal) and the seat height under the bottom
    const sitL = sm(0.25, 0.85, 1 + this.dirL.y), sitR = sm(0.25, 0.85, 1 + this.dirR.y);
    const sit = Math.min(sitL, sitR);
    const seatY = this.pivL.y - this.o.legR - 0.008;
    for (const { geo, rest } of this.targets) {
      const pos = geo.attributes.position.array;
      for (let i = 0; i < rest.length; i += 3) {
        const x = rest[i], y = rest[i + 1], z = rest[i + 2];
        const down = sm(top - 0.03, hem, y);                       // 0 at waist -> 1 at hem
        const a = Math.atan2(x, z);                                // 0 = front
        const front = Math.max(0, Math.cos(a));
        const side = sm(-0.1, 0.1, x);                             // 1 = left thigh (+X), 0 = right
        // --- 1) swing with the thighs (walking etc.)
        const w = down * (back + (1 - back) * front);
        qa.copy(I).slerp(qL, w); pa.set(x, y, z).sub(this.pivL).applyQuaternion(qa).add(this.pivL);
        qa.copy(I).slerp(qR, w); pb.set(x, y, z).sub(this.pivR).applyQuaternion(qa).add(this.pivR);
        v.copy(pb).lerp(pa, side);
        // --- 2) sitting: lay the cloth over the lap
        if (sit > 0) {
          const dist = Math.max(0, top - y) * 1.05;                 // how far down the skirt this vertex is
          const r0 = Math.hypot(x, z) || 1e-6, ux = x / r0, uz = z / r0;
          const waist = r0 - (r0 - 0.245) * down;                   // radius at the waistband
          // front fabric runs forward along the thighs, sides/back spread less (they're sat on / fall)
          const reach = dist * (0.2 + 0.95 * front * front);              // sides gather instead of fanning out
          const fx = ux * (waist + reach * 0.6) * (1 - 0.25 * front * (1 - Math.abs(ux)));
          const fz = uz * (waist * 0.82 + reach);
          const dy = down * down;                                   // waistband stays at the waist
          f.set(fx, 0, fz);
          const lap = this.lapY(fx, fz, seatY);
          f.y = THREE.MathUtils.lerp(y, lap + 0.045 * (1 - 0.6 * down) * (0.4 + 0.6 * front), sm(0.0, 0.35, down)) + 0.012 * Math.abs(Math.sin(a * 12)) * dy;   // soft folds / pleats
          v.lerp(f, sit * (0.25 + 0.75 * sm(0, 0.25, down)));
        }
        pos[i] = v.x; pos[i + 1] = v.y; pos[i + 2] = v.z;
      }
      geo.attributes.position.needsUpdate = true;
      geo.computeVertexNormals();
      geo.computeBoundingSphere();
    }
  }
}
