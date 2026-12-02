// Outdoor quality test (2026-11-28): campus with the new kit vs the old flat look.
//   LOOK=ref node tools/snap.mjs src/tests/outdoor_test.js ../previews/_out_day.png 1280 720 '{"sky":"day","view":"est"}'
import * as THREE from 'three';
import { buildWBCampus } from '../env/westbrook_rooms.js';
import { makeSky, sunLight } from '../env/outdoor.js';
import { motion } from '../motion.js';
import { Extras } from '../env/extras.js';
const MIA = { hair: 'goldCurls', hoops: '#f2b630', outfit: 'blouseCardi', collarBow: '#e0306e', skirtLen: 0.5,
  colors: { hair: '#ffd23a', hairDark: '#e0961a', hairLight: '#fff6b8', hairLine: '#b4680e', top: '#fbf6f2', outer: '#f4a6c6', skirt: '#4a2a5a', pants: '#4a2a5a', accent: '#ffffff', shoe: '#2a1a2e' },
  face: { sultry: 0.62, colorIris: true, irisDark: '#5a1a7a', irisLight: '#e070d8' } };
export default async function (studio, a) {
  studio.clear(); if (studio.bg) studio.bg.visible = false;
  const old = a.sky === 'old';
  const S = buildWBCampus(0, { school: 'WESTBROOK UNIVERSITY', motto: 'EST. 1891', hq: !old }); S.root.visible = true; studio.scene.add(S.root);
  const sky = old ? null : makeSky(studio, a.sky || 'day'); if (!old) sunLight(studio, a.sky || 'day');
  if (a.sky === 'golden') { studio.dusk && (studio.dusk.key.color.set('#ffc282'), studio.dusk.key.intensity *= 1.15); studio.hemi && (studio.hemi.color.set('#ffd8a8'), studio.hemi.groundColor.set('#6a4a70')); studio.rim && (studio.rim.color.set('#ff9a6a')); }
  const mia = studio.add('girl', { id: 'mia', ...MIA }), nick = studio.add('mc2NoHat', { id: 'nick' });
  for (const c of [mia, nick]) { c.anim = null; c.autoBlink = false; c.rootY = 0; }
  mia.root.position.set(0.8, 0, 4); mia.root.rotation.y = -Math.PI / 2 + 0.4; nick.root.position.set(-0.7, 0, 4); nick.root.rotation.y = Math.PI / 2 - 0.4;
  mia.setExpression('g_smile'); nick.setExpression('m_nervous');
  // life on the campus (reference): bench sitters, groups on the plaza, people on phones, walkers on the path
  const ex = new Extras(studio, { seed: 5, cast: [mia, nick], keepOut: [[-1.6, 2.6, 1.8, 5.4], [-10.5, -10, 10.5, -6.8]] });
  ex.sit([-12.0, -3.45], 0, { phone: true }); ex.sit([12.6, -3.45], 0);          // one person per bench
  ex.group([7.5, -5.6], 3);                                                         // a group by the steps
  ex.phone([-7.5, 1.2], 0.6);                                                       // someone on their phone
  ex.walk([-2.4, 32], [-2.4, -4.5], { phase: 0.25 }); ex.walk([2.4, -4.5], [2.4, 32], { phase: 0.7, pair: true }); ex.walk([-15, -6.2], [15, -6.2], { phase: 0.45 });   // a few walkers, spaced
  const cam = a.view === 'wall' ? { pos: [6, 4.5, 2], target: [22, 6.5, -14], fov: 40 } : a.view === 'ref' ? { pos: [-14, 8.5, 42], target: [1, 7.0, -12], fov: 36 } : a.view === 'med' ? { pos: [0.3, 2.4, 10.5], target: [0, 2.0, 4], fov: 34 } : { pos: [-9, 3.2, 30], target: [0, 7, -12], fov: 46 };
  for (let i = 0; i < 20; i++) { ex.update(3 + i / 24, 1 / 24); motion(mia).update(1 / 24); motion(nick).update(1 / 24); studio.setCamera(cam); sky?.update(studio.camera, i / 24); S.anims.forEach((f) => f(i / 24)); studio.render(1 / 24); }
}
