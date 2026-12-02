import * as THREE from 'three';
import { headPos } from '../fx/coverage.js';
export default async function (studio, a) {
  const E = await import(`../episodes/${a.ep}.js`), S = E.SHOT_LIST, s = S.find((x) => x.id === a.id), t = s.t0 + a.f * (s.t1 - s.t0);
  let first = true; for (let tt = t - 1; tt <= t + 1e-6; tt += 1 / 24) { await E.default(studio, { t: Math.max(0, tt), frame: first ? 0 : 1, warm: 1 }); first = false; }
  const c = studio.camera; c.updateMatrixWorld(true); const ch = studio.characters[a.ch] || Object.values(studio.characters).find((x) => x.id === a.ch);
  const H = headPos(ch), n = H.clone().project(c), d = new THREE.Vector3(); c.getWorldDirection(d);
  console.log('DBG pos', c.position.toArray().map((x) => x.toFixed(2)), 'dir', d.toArray().map((x) => x.toFixed(2)), 'head', H.toArray().map((x) => x.toFixed(2)), 'ndc', n.x.toFixed(2), n.y.toFixed(2), 'fov', c.fov, 'chars', Object.keys(studio.characters).join(','));
}
