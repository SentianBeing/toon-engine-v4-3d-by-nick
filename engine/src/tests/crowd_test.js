import * as THREE from 'three';
import { buildChapel, seatPos, CHAPEL as K } from '../env/chapel.js';
import { Crowd3D } from '../env/crowd3d.js';
export default async function (studio, a) {
  const env = buildChapel(studio);
  const people = [];
  const vs = ['suitTie', 'dress', 'cardigan', 'studentM', 'swimF', 'elderF', 'suitRed', 'dressNavy', 'studentHood', 'bigSuit', 'elderM', 'swimM', 'suitTall'];
  let i = 0;
  for (let r = 0; r < (a.rows || 6); r++) for (const s of [-1, 1]) for (let k = 0; k < K.seats; k++) { const p = seatPos(s, r, k); people.push({ x: p.x, z: p.z, variant: vs[(i++ * 7) % vs.length], cry: i % 9 === 0 }); }
  const crowd = new Crowd3D(people);
  env.root.add(crowd.group);
  if (a.glare) crowd.glareAt(new THREE.Vector3(-3, 0, 14), 0);
  const t = a.t || 0;
  crowd.update(t); env.update(t, 0.04);
  studio.setCamera(a.cam || { pos: [0.5, 4.2, -4.5], target: [-1.5, 2.0, 4], fov: 40 });
  studio.render(0.04); studio.render(0.04);
}
