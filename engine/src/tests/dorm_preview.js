// dorm sets at night: a.set = 'dorm'|'ava', a.lamp = 0/1
import * as THREE from 'three';
import { buildDorm, buildAvaRoom } from '../env/dorm.js';
export function nightLight(studio, { lamp = 0, warm = 0 } = {}) {
  const amb = new THREE.Color('#3a4680').lerp(new THREE.Color('#8a6a70'), Math.max(lamp, warm) * 0.6);
  studio.ambient.color.copy(amb); studio.ambient.intensity = 0.32 + 0.25 * Math.max(lamp, warm);
  if (studio.hemi) { studio.hemi.color.set('#5060a0'); studio.hemi.groundColor.set('#1a1430'); studio.hemi.intensity = 0.45 + 0.2 * Math.max(lamp, warm); }
  if (studio.dusk) { studio.dusk.key.color.set(lamp || warm ? '#ffd0a0' : '#a8b8ff'); studio.dusk.key.intensity = lamp || warm ? 1.1 : 0.55; }
  if (studio.rim) { studio.rim.color.set('#8fa8ff'); studio.rim.intensity = 0.7; }
  if (studio.motes) studio.motes.points.material.uniforms.uOpacity.value = 0.6;
}
export default async function (studio, a = {}) {
  studio.clear(); if (studio.bg) studio.bg.visible = false;
  const S = a.set === 'ava' ? buildAvaRoom(0) : buildDorm(0); S.root.visible = true; studio.scene.add(S.root);
  if (S.setLamp) S.setLamp(a.lamp || 0);
  nightLight(studio, { lamp: a.lamp || 0, warm: a.set === 'ava' ? 1 : 0 });
  if (a.set !== 'ava') {
    const n = studio.add('mc2NoHat', { id: 'n' }); n.anim = null; n.root.position.set(-3.4, 0, 0.5); n.root.rotation.y = 0.4;
    const ty = studio.add('tanner', { id: 'ty' }); ty.anim = null; ty.root.position.set(3.4, 0, 0.5); ty.root.rotation.y = -0.4;
    studio.setCamera({ pos: [0, 5.2, 6.4], target: [0, 1.6, -3], fov: 46 });
  } else {
    const g = studio.add('girl', { id: 'ava', colors: { hair: '#2e2346', top: '#f0b8cc' } }); g.anim = null; g.root.position.set(0, 0, -0.6);
    studio.setCamera({ pos: [0.5, 3.4, 6.5], target: [0, 2.4, -2], fov: 42 });
  }
  for (let i = 0; i < 3; i++) { S.update(i * 0.04); studio.render(0.04); }
}
