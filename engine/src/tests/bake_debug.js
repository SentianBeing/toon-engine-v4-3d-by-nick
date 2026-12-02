import * as THREE from 'three';
import { Crowd3D } from '../env/crowd3d.js';
import { seatPos } from '../env/chapel.js';
export default async function (studio) {
  const sp = seatPos(-1, 0, 0);
  const c = new Crowd3D([{ x: sp.x, z: sp.z, variant: 'suitTie' }]);
  c.update(0);
  for (const p of c.parts) {
    const m = new THREE.Matrix4(); p.m.getMatrixAt(0, m);
    const g = p.m.geometry.clone().applyMatrix4(m); g.computeBoundingBox();
    const b = g.boundingBox; console.log(p.kind, 'x', b.min.x.toFixed(2), b.max.x.toFixed(2), 'y', b.min.y.toFixed(2), b.max.y.toFixed(2), 'z', b.min.z.toFixed(2), b.max.z.toFixed(2));
  }
  console.log('seat', sp.x, sp.z);
}
