import * as THREE from 'three';
import { buildWorld, makeKit } from '../episodes/bully/kit.js';
export default async function (studio, a) {
  const W = buildWorld(studio, ['bedroom'], false); const K = makeKit(studio, W, { L: {} }); K.stage('bedroom');
  const BR = W.sets.bedroom; K.lie(W.C.mc, new THREE.Vector3(BR.origin.x + 4.2, 2.05, -4.25), a.yaw, { head: [-10, 0, 0] });
  studio.setCamera({ pos: [BR.origin.x - 1, 6, 4], target: [BR.origin.x + 3.5, 1.5, -2], fov: 46 }); for (let i = 0; i < 2; i++) studio.render(0.04);
}
