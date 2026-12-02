import * as THREE from 'three';
import { makeGhost } from '../fx/ghost.js';
export default async function (studio, a) {
  const z = studio.add('cheerleader_casual', { id: 'zoe' });
  if (a.ghost !== false) makeGhost(z, { opacity: 0.86 });
  const rows = [];
  z.root.traverse(o => { if (o.isMesh) rows.push([o.name || o.parent?.name, o.renderOrder, Array.isArray(o.material) ? 'arr' : (o.material.type + (o.material.transparent ? ' T' : '') + (o.material.depthWrite ? ' DW' : '') + ' side' + o.material.side), o.userData.isOutline ? 'OL' : '', o.userData.ghostPre ? 'PRE' : ''].join('|')); });
  console.log(rows.join('\n'));
  studio.setCamera({ pos: [0.6, 2.6, -5], target: [0, 2.2, 0], fov: 35 });
  studio.render(0.04); studio.render(0.04);
}
