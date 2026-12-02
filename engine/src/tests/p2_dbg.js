import P2 from '../episodes/yandere_p2.js';
import * as THREE from 'three';
export default async function (studio, a = {}) {
  for (let t = 0; t <= 1.3; t += 1 / 24) await P2(studio, { t, frame: t ? 1 : 0, warm: 1 });
  const n = studio.characters.nick; const p = n.root.position.clone(); const s = p.clone().add(new THREE.Vector3(0, 2, 0)).project(studio.camera);
  console.log('NICK', n.root.visible, p.toArray().map((v) => v.toFixed(2)).join(','), 'scr', s.x.toFixed(2), s.y.toFixed(2), s.z.toFixed(3), 'cam', studio.camera.position.toArray().map((v) => v.toFixed(1)).join(','));
}
