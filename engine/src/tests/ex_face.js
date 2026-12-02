// does an Extras character actually DRAW its expression? (crowd faces looked neutral)
import * as THREE from 'three';
import { Extras } from '../env/extras.js';
export default async function (studio) {
  const ex = new Extras(studio, { seed: 21 });
  const names = ['g_neutral', 'g_surprised', 'g_shocked', 'shocked'];
  names.forEach((n, i) => { const ch = ex.make(i % 2 === 0); ch.root.position.set(i * 1.6 - 2.4, 0, 0); ch.setExpression(n); ch.face?.tick?.(1, true); console.log('CHECK', n, ch.expression, 'anim=' + !!ch.face?.style?.anim); });
  for (let k = 0; k < 10; k++) { for (const c of Object.values(studio.characters)) c.update?.(0.1); }
  studio.setCamera({ pos: [0, 3.0, 6.5], target: [0, 2.8, 0], fov: 30 });
}
