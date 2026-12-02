import * as THREE from 'three';
export default async function (studio, a) {
  const E = await import(`../episodes/${a.ep}.js`); let first = true; const bins = { CU: 0, MCU: 0, MS: 0, WIDE: 0, NOFACE: 0 }; let n = 0; const V = new THREE.Vector3(), Q = new THREE.Quaternion();
  for (let t = 0.5; t < E.TOTAL; t += a.step || 0.5) { await E.default(studio, { t, frame: first ? 0 : 1, warm: 1 }); first = false;
    const cam = studio.camera; cam.updateMatrixWorld(true); let best = 0;
    for (const c of Object.values(studio.characters)) { if (c.isExtra) continue; let vis = true; for (let p = c.root; p; p = p.parent) if (p.visible === false) vis = false; if (!vis) continue;
      const H = c.J.head.localToWorld(new THREE.Vector3(0, c.p.headR * 0.92, 0)), n0 = H.clone().project(cam); if (n0.z > 1 || Math.abs(n0.x) > 1 || Math.abs(n0.y) > 1) continue;
      c.J.head.getWorldQuaternion(Q); const f = new THREE.Vector3(0, 0, 1).applyQuaternion(Q), to = cam.getWorldPosition(V).clone().sub(H).normalize(); if (f.dot(to) < -0.1) continue;   // face must be visible
      const top = H.clone().add(new THREE.Vector3(0, c.p.headR, 0)).project(cam), s = Math.abs(top.y - n0.y); if (s > best) best = s; }
    n++; bins[best > 0.38 ? 'CU' : best > 0.22 ? 'MCU' : best > 0.11 ? 'MS' : best > 0 ? 'WIDE' : 'NOFACE']++; }
  console.log('SIZE ' + a.ep + ' ' + Object.entries(bins).map(([k, v]) => `${k} ${Math.round(v / n * 100)}%`).join('  '));
}
