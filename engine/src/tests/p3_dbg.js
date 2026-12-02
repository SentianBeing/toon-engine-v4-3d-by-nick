import P3 from '../episodes/yandere_p3.js';
import * as THREE from 'three';
import { handPos } from '../ik.js';
export default async function (studio) {
  for (let t = 37.0; t <= 38.5; t += 1 / 24) await P3(studio, { t, frame: t < 37.01 ? 0 : 1, warm: 1 });
  const n = studio.characters.nick; n.root.updateMatrixWorld(true);
  const f = (v) => v.toArray().map((x) => x.toFixed(2)).join(',');
  const hj = n.J.head.getWorldPosition(new THREE.Vector3()), hc = n.J.head.localToWorld(new THREE.Vector3(0, n.p.headR * 0.92, 0)), nk = n.J.neck.getWorldPosition(new THREE.Vector3()), sh = n.J.shoulder_R.getWorldPosition(new THREE.Vector3());
  const phones = []; studio.scene.traverse((o) => { if (o.isMesh && o.geometry?.parameters?.height > 0.35 && o.geometry.parameters.height < 0.45 && o.geometry.parameters.width < 0.25 && o.visible) { const p = o.getWorldPosition(new THREE.Vector3()); let vis = true, q = o; while (q) { if (!q.visible) vis = false; q = q.parent; } if (vis) phones.push(f(p)); } });
  const P = studio._nickPhone.phone; console.log('PH', P.visible, f(P.getWorldPosition(new THREE.Vector3())), P.parent?.type, P.children.length); console.log('DBG R', n.p.headR.toFixed(2), 'headJ', f(hj), 'hc', f(hc), 'neck', f(nk), 'shR', f(sh), 'handL', f(handPos(n, 'L')), 'handR', f(handPos(n, 'R')), 'visible phones', phones.join(' | '));
}
