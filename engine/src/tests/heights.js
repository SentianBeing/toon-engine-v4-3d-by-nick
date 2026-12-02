// logs standing heights (top of head/hair/cap) for rigs; a.list = [[factory, opts], ...]
import * as THREE from 'three';
export default async function (studio, a) {
  const list = a.list || [['nerd', {}], ['blonde', {}], ['cheerleader', {}]];
  list.forEach(([f, o], i) => { const ch = studio.add(f, { id: 'h' + i, x: i * 2, ...o }); });
  for (let i = 0; i < 2; i++) studio.render(0.04);
  list.forEach(([f, o], i) => { const ch = studio.characters['h' + i]; ch.root.updateMatrixWorld(true);
    const b = new THREE.Box3(); ch.root.traverse(m => { if (m.isMesh && m.geometry && !(m.geometry.type === 'PlaneGeometry')) b.expandByObject(m, true); });
    const eye = new THREE.Vector3(); ch.J.head.getWorldPosition(eye);
    console.log('H', f, JSON.stringify(o).slice(0, 60), 'top', b.max.y.toFixed(2), 'head', eye.y.toFixed(2)); });
}
