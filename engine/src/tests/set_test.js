import * as THREE from 'three';
import * as SETS from '../env/sets.js';
// args: { set: 'Bedroom', cam: {pos,target,fov}, mode, chars: [[id, x, z, rot]] }
export default async function (studio, a) {
  studio.setBackground('none'); studio.ambient.color.set('#ffffff'); studio.ambient.intensity = 2.2;
  const S = SETS['build' + a.set](0);
  studio.scene.add(S.root); S.root.visible = true; for (const c of S.crowds) S.root.add(c.group);
  studio.scene.background = S.bg;
  if (a.mode && S.setMode) S.setMode(a.mode);
  if (a.night !== undefined && S.setNight) S.setNight(a.night);
  for (const [id, x, z, r] of a.chars || []) { const ch = studio.add(id, { id }); ch.root.position.set(x, 0, z); ch.root.rotation.y = r || 0; ch.anim = null; ch.setPose('idle'); }
  S.update(1.0);
  studio.setCamera(a.cam);
  studio.render(0.04); studio.render(0.04);
  console.log('marks', JSON.stringify(Object.fromEntries(Object.entries(S.marks).slice(0, 6).map(([k, v]) => [k, v.p.toArray().map(n => +n.toFixed(2))]))));
}
