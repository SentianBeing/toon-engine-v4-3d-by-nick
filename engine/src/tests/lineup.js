// full-body lineup of the cast (front, flat light) + measured heads-tall per character (head = top of hair to chin)
import * as THREE from 'three';
export default async function (studio, a = {}) {
  const P = await import('../episodes/yandere_p7.js'); // (MIA options live there)
  const src = await (await fetch('/src/episodes/yandere_p7.js')).text(); const MIA = Function('return ' + src.match(/const MIA = (\{[^;]*\});/)[1])();
  const cast = [['nick', studio.add('mc2NoHat', { id: 'nick' })], ['mia', studio.add('girl', { id: 'mia', ...MIA })], ['theo', studio.add('theoS74', { id: 'theo' })]];
  cast.forEach(([k, c], i) => { c.root.position.set((i - 1) * 2.4, 0, 0); c.root.rotation.y = 0; c.setPose?.('idle'); });
  for (let i = 0; i < 30; i++) studio.update?.(1 / 24);
  studio.setCamera({ pos: [0, 2.0, 16], target: [0, 2.0, 0], fov: 22 });
  const out = [];
  for (const [k, c] of cast) { c.root.updateMatrixWorld(true); const box = new THREE.Box3().setFromObject(c.root); const hb = new THREE.Box3();
    c.J.head.traverse((o) => { if (o.isMesh && o.visible && !o.userData.isOutline) hb.expandByObject(o); });
    const H = box.max.y - Math.max(0, box.min.y), chin = c.J.head.getWorldPosition(new THREE.Vector3()).y - c.p.headR * 0.15, headH = hb.max.y - chin;
    out.push(`${k}: height ${H.toFixed(2)}, head(top of hair->chin) ${headH.toFixed(2)}, heads tall ${(H / headH).toFixed(2)}`); }
  console.log('LINEUP ' + out.join(' | '));
}
