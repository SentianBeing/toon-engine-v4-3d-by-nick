// Motion engine check: MC at rest, then the hand-to-head gesture at t=0.5 s (reference: 4 frames to arrive, then rubs)
import * as THREE from 'three';
import { motion } from '../motion.js';
let ch = null, last = 0;
export default async function (studio, a = {}) {
  const t = a.t || 0;
  if (!ch || (a.frame === 0 && last > t)) {
    studio.clear(); studio.setBackground('warm');
    ch = studio.add('mc2', { id: 'm' }); ch.anim = null; ch.root.rotation.y = -0.25; ch.setExpression('m_neutral');
    const m = motion(ch); m.pose('relaxed', { snap: true }); m.gesture('scratchHead', { at: 0.5, hold: 1.6 }); m.gesture('explain', { at: 2.4, hold: 1.0 });
  }
  const dt = Math.max(0, Math.min(0.1, t - last)) || 1 / 24; last = t;
  if (t > 0.5 && ch.expression !== 'm_bashful') ch.setExpression('m_bashful');
  ch.root.updateMatrixWorld(true); const h = new THREE.Vector3(); ch.J.chest.getWorldPosition(h);
  studio.setCamera({ pos: [h.x + 0.8, h.y + 0.6, h.z + 5.2], target: [h.x, h.y + 0.5, h.z], fov: 32 });
  studio.render(dt);
}
