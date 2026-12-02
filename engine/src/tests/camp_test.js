// Preview the camp sets.  node tools/snap.mjs src/tests/camp_test.js out.png 1280 720 '{"view":"day"}'
import * as THREE from 'three';
import { buildCampExterior, buildCabinInterior, crossProp } from '../env/camp.js';
import { makeGhost } from '../fx/ghost.js';
import { applyPose } from '../rig.js';

let W = null;
export default async function (studio, a = {}) {
  if (!W) {
    const ext = buildCampExterior(0), cab = buildCabinInterior(300);
    studio.scene.add(ext.root, cab.root); if (studio.bg) studio.bg.visible = false;
    const mc = studio.add('nerd', { id: 'mc' }), zoe = studio.add('cheerleader', { id: 'zoe', pompoms: false });
    makeGhost(zoe, { opacity: 0.84, tint: '#d4e4ff', aura: 0 });
    for (const ch of [mc, zoe]) { ch.anim = null; ch.root.children.forEach(o => { if (o.material === studio.shadowMat) o.visible = false; }); }
    const cross = crossProp(); studio.scene.add(cross);
    W = { ext, cab, mc, zoe, cross };
  }
  const { ext, cab, mc, zoe, cross } = W, t = a.t || 0, v = a.view || 'day';
  const f = studio.final.uniforms; if (f.uGrain) f.uGrain.value = 0;
  ext.root.visible = v !== 'cabin'; cab.root.visible = v === 'cabin';
  if (v === 'day' || v === 'night') {
    ext.setMode(v); studio.scene.background = ext.bg;
    mc.root.position.set(0.5, v === 'night' ? ext.stageTop : 0, v === 'night' ? -11 : 12); mc.root.rotation.y = 0; applyPose(mc.J, {}); mc.rootY = 0;
    zoe.root.visible = false; cross.visible = false;
    studio.setCamera(a.cam || (v === 'day' ? { pos: [-6, 22, 52], target: [0, 0, -10], fov: 40 } : { pos: [3, 5, 6], target: [0, 2.2, -10], fov: 42 }));
  } else {
    studio.scene.background = cab.bg; zoe.root.visible = true; cross.visible = true;
    const ox = 300;
    mc.root.position.set(ox + 0.9, 0, -1.6); mc.root.rotation.y = 0.15;
    const mp = { shoulder_R: [-96, 0, -18], elbow_R: [-38, 0, 0], head: [-10, 0, 0] }; mc.basePose = mp; applyPose(mc.J, mp); mc.rootY = 0; mc.J.root.position.y = 0;
    mc.face.set({ eyes: 'half', brows: 'cocky', mouth: 'smugGrin' });
    zoe.root.position.set(ox + 0.6, 0, 1.5); zoe.root.rotation.y = PI;
    const zp = { hip_L: [-78, 0, 6], hip_R: [-78, 0, -6], knee_L: [150, 0, 0], knee_R: [150, 0, 0], ankle_L: [40, 0, 0], ankle_R: [40, 0, 0], head: [-14, 0, 0], shoulder_L: [-52, -40, 22], elbow_L: [-118, 0, 0], shoulder_R: [-52, 40, -22], elbow_R: [-118, 0, 0] };
    zoe.basePose = zp; applyPose(zoe.J, zp); zoe.rootY = -1.3; zoe.J.root.position.y = -1.3;
    zoe.face.set({ eyes: 'wide', brows: 'worried', mouth: 'Obig', tears: true, blush: 1 });
    mc.root.updateMatrixWorld(true); mc.J.wrist_R.getWorldPosition(cross.position); cross.rotation.set(0, PI, 0);
    cab.placeGhostFx(zoe.root.position, t); cab.placeShadow(mc.root.position, 0, a.shLen ?? 4, a.shOp ?? 0.6);
    studio.setCamera(a.cam || { pos: [ox + 5.5, 3.2, 5.5], target: [ox + 0.5, 2.0, -0.5], fov: 46 });
  }
  ext.update(t); cab.update(t);
  for (let i = 0; i < 2; i++) studio.render(1 / 24);
}
const PI = Math.PI;
