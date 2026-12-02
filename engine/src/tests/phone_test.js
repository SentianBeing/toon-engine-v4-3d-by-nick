// Phone-hold check (2026-11-28): scroll / text / call / selfie + a seated texter, in the university hallway.
//   LOOK=ref node tools/snap.mjs src/tests/phone_test.js ../previews/_phone_front.png 1280 720 '{"view":"front"}'
import * as THREE from 'three';
import { buildWBHallway } from '../env/westbrook.js';
import { motion } from '../motion.js';
import { POSES } from '../rig.js';
import { PhoneHold } from '../characters/phonehold.js';
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
export default async function (studio, a) {
  studio.clear(); if (studio.bg) studio.bg.visible = false;
  const hall = buildWBHallway(0, { college: true, crowd: false }); hall.root.visible = true; studio.scene.add(hall.root);
  const f = studio.final?.uniforms; if (f?.uGrain) f.uGrain.value = 0;
  const specs = [['girl', { hair: 'ponytail', outfit: 'hoodie', colors: { hair: '#3a2420', top: '#5ab08a', pants: '#2b3350', skirt: '#2b3350' } }, 'scroll'],
    ['tanner', { hair: 'quiff', outfit: 'teeCrew', colors: { hair: '#2a1e1a', top: '#4a7ac8', pants: '#3a3f4e' } }, 'text'],
    ['girl', { hair: 'bob', outfit: 'knit', colors: { hair: '#c8643a', top: '#f2c94c', pants: '#2a2236', skirt: '#2a2236' } }, 'call'],
    ['tanner', { hair: 'curly', outfit: 'henley', colors: { hair: '#1d1a22', top: '#e86a5a', pants: '#2b3350' } }, 'selfie'],
    ['girl', { hair: 'longStraight', outfit: 'flannelTee', colors: { hair: '#1d1a22', top: '#2a2a34', outer: '#9c3b34', pants: '#3a5a8a' } }, 'textSit']];
  const H = [];
  specs.forEach(([fac, o, mode], i) => {
    const ch = studio.add(fac, { id: 'p' + i, ...o }); ch.anim = null; ch.autoBlink = false;
    const x = (i - 2) * 1.9; ch.rootY = 0; ch.root.position.set(x, 0, 0); ch.root.rotation.set(0, a.view === 'side' ? Math.PI / 2 : -0.35, 0);
    const m = motion(ch);
    if (mode === 'textSit') {   // sitting on a bench: proper sit at seat height
      const seat = 0.95, Lg = ch.p.thigh + ch.p.shin + ch.p.ankleH; ch.rootY = seat - Lg; ch.root.position.y = ch.rootY;
      const bench = new THREE.Mesh(new THREE.BoxGeometry(1.4, 0.12, 0.7), new THREE.MeshToonMaterial({ color: '#8a6a4a' })); bench.position.set(x, seat - 0.06, -0.15); studio.scene.add(bench);
      m.pose({ ...POSES.sit }, { snap: true });
    } else m.pose('stand', { snap: true });
    ch.setExpression(fac === 'girl' ? (mode === 'call' ? 'g_talk' : 'g_smile') : (mode === 'selfie' ? 'm_smug' : 'm_neutral'));
    H.push(new PhoneHold(ch, { mode: mode === 'textSit' ? 'text' : mode })); H[H.length - 1].dbg = true;
  });
  const cam = a.view === 'side' ? { pos: [0.6, 2.4, 8.5], target: [0, 1.9, 0], fov: 46 } : a.view === 'close' ? { pos: [-4.5, 2.75, 2.3], target: [-3.95, 2.35, 0.3], fov: 32 } : { pos: [0.3, 2.5, 9.0], target: [0, 1.9, 0], fov: 44 };
  for (let i = 0; i < 40; i++) { const t = i / 24; for (const h of H) h.update(t, 1 / 24); studio.setCamera(cam); studio.render(1 / 24); }
}
