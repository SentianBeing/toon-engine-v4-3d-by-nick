// s83 Part 1 framing test (2026-11-28): the reference's hallway grammar on our university hallway.
//   view 'entrance' - Mia walks down the middle with two dance teammates; crowd lines the lockers, walkers pass
//   view 'two'      - Mia + her friend ~1.5 m apart, both 3/4 to camera, waist-up, chest-height camera, deep hall behind
//   view 'ots'      - over the friend's (soft) shoulder onto Mia talking
//   LOOK=ref node tools/snap.mjs src/tests/p1_frame.js ../previews/_p1_entrance.png 960 540 '{"view":"entrance"}'
import * as THREE from 'three';
import { buildWBHallway } from '../env/westbrook.js';
import { motion } from '../motion.js';
import { POSES } from '../rig.js';
import { Extras } from '../env/extras.js';

const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
export const MIA = { hair: 'goldCurls', hoops: '#f2b630', outfit: 'blouseCardi', collarBow: '#e0306e', skirtLen: 0.5,
  colors: { hair: '#ffd23a', hairDark: '#e0961a', hairLight: '#fff6b8', hairLine: '#b4680e', top: '#fbf6f2', outer: '#f4a6c6', skirt: '#4a2a5a', pants: '#4a2a5a', accent: '#ffffff', shoe: '#2a1a2e' },
  face: { sultry: 0.62, colorIris: true, irisDark: '#5a1a7a', irisLight: '#e070d8' } };
export const TEAM = (hair, hairC) => ({ hair, outfit: 'jacket', colors: { hair: hairC, top: '#e86aa0', accent: '#ffffff', print: 'DANCE', pants: '#2a2236', skirt: '#2a2236', shoe: '#f4f4f6' } });
export const FRIEND = { hair: 'ponytail', outfit: 'flannelTee', colors: { hair: '#4a2a22', top: '#2a2a34', graphic: '#7fd0e8', outer: '#7a5aa0', pants: '#3a5a8a' } };

export default async function (studio, a) {
  const v = a.view || 'entrance';
  studio.clear(); if (studio.bg) studio.bg.visible = false;
  const hall = buildWBHallway(0, { college: true, walkers: false, crowdSkip: (x, z) => z > -13 }); /* near the camera: real acting extras instead */ hall.root.visible = true; studio.scene.add(hall.root);
  const f = studio.final?.uniforms; if (f?.uGrain) f.uGrain.value = 0;
  const mia = studio.add('girl', { id: 'mia', ...MIA }), friend = studio.add('girl', { id: 'fr', ...FRIEND });
  const t1 = studio.add('girl', { id: 't1', ...TEAM('ponytail', '#2a1e1a') }), t2 = studio.add('girl', { id: 't2', ...TEAM('bob', '#c8643a') });
  const nick = studio.add('mc2NoHat', { id: 'nick' });
  const all = [mia, friend, t1, t2, nick]; for (const c of all) { c.anim = null; c.autoBlink = false; }
  const M = Object.fromEntries(all.map(c => [c.id || c.name, motion(c)]));
  const at = (ch, x, z, ry) => { ch.rootY = 0; ch.root.position.set(x, 0, z); ch.root.rotation.set(0, ry, 0); };
  const head = (ch) => { ch.root.updateMatrixWorld(true); return ch.J.head.localToWorld(V(0, ch.p.headR * 0.92, 0)); };
  let cam;
  if (v === 'entrance') {
    at(mia, 0, 2, 0); at(t1, -1.4, 0.4, 0); at(t2, 1.4, 0.2, 0);                       // V formation, walking toward camera (+z)
    for (const c of [mia, t1, t2]) motion(c).walk(1.1);
    at(friend, -3.9, 5.5, Math.PI / 2 + 0.5); at(nick, 3.9, 6.5, -Math.PI / 2 - 0.4);      // on the sides, turning to look
    motion(friend).lookAt(head(mia)); motion(nick).lookAt(head(mia));
    mia.setExpression('g_smile'); t1.setExpression('g_happy'); t2.setExpression('g_smug'); friend.setExpression('g_starry'); nick.setExpression('m_stunned');
    cam = () => { const h = head(mia); return { pos: [0.5, h.y - 0.55, 9.5], target: [0, h.y - 0.9, 0], fov: 38 }; };
  } else {
    at(mia, -0.8, 0, Math.PI / 2 - 0.55); at(friend, 0.8, 0, -Math.PI / 2 + 0.55);          // facing each other, opened toward the camera
    at(t1, -4.0, -7, Math.PI / 2); at(t2, 4.1, -9, -Math.PI / 2); at(nick, 3.9, -4.5, -Math.PI / 2 + 0.3);
    // the reference's two-shot cheat: each one looks at a point between the other's face and the camera -> both faces read 3/4
    const camP = V(0.15, 2.6, 7.6), cheat = (who, other) => head(other).lerp(camP, v === 'two' ? 0.3 : 0.15);
    motion(mia).lookAt(cheat(mia, friend)); motion(friend).lookAt(cheat(friend, mia));
    mia.setExpression('g_smile'); friend.setExpression('g_curious'); nick.setExpression('m_awkward');
    if (v === 'two') cam = () => { const h = head(mia); return { pos: [0.15, h.y - 0.6, 7.6], target: [0, h.y - 1.05, 0], fov: 30 }; };
    else cam = () => { const fh = head(friend), mh = head(mia); return { pos: [fh.x + 1.0, fh.y - 0.15, fh.z + 1.15], target: [mh.x, mh.y - 0.25, mh.z], fov: 30 }; };   // behind her right shoulder: her hair = soft foreground
    if (v === 'ots') studio.dofAmt = 1;
  }
  // ---- background life: everyone doing their own thing, on the sides, spaced (never overlapping)
  const ex = new Extras(studio, { seed: 11, keepOut: v === 'entrance' ? [[-1.7, -6, 1.7, 12]] : [[-1.7, -1.3, 1.7, 1.3], [-1.0, 1.3, 1.0, 7]] });
  ex.group([-3.7, 4.5], 3); ex.phone([-4.2, 1.0], Math.PI / 2 + 0.3); ex.lean([-4.45, -2.6], Math.PI / 2); ex.group([-3.6, -7.5], 2);
  ex.group([3.7, 6.8], 2); ex.lean([4.45, 2.8], -Math.PI / 2, { phone: true }); ex.phone([4.0, -1.8], -Math.PI / 2 - 0.5); ex.group([3.6, -6.5], 3);
  ex.walk([-2.25, 13], [-2.25, -15], { phase: 0.3 }); ex.walk([2.3, -15], [2.3, 13], { phase: 0.7 });
  if (v === 'entrance') ex.react(() => head(mia), 0, 99);
  for (const m of Object.values(M)) m.update(1 / 24);
  if (a.dbg) for (const c of [mia, friend]) { c.root.updateMatrixWorld(true); const q = new THREE.Quaternion(); c.J.head.getWorldQuaternion(q); const f = V(0, 0, 1).applyQuaternion(q); console.log('DBG', c.root.rotation.y.toFixed(2), c.root.position.toArray().map(x=>x.toFixed(2)).join(','), 'headFwd', f.toArray().map(x=>x.toFixed(2)).join(',')); }
  for (let i = 0; i < 48; i++) { const t = 3 + i / 24; ex.update(t, 1 / 24); studio.setCamera(cam()); hall.crowd?.update?.(t); studio.render(1 / 24); }
}
