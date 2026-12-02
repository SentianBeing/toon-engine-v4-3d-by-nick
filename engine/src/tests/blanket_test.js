// Blanket physics demo: MC lying in bed, a duvet dropped and settled by the cloth sim (src/fx/cloth.js).
//   a.pull = 0..1  pulls the top edge from the chest up over the nose (embarrassed, reference #288)
//   a.t / a.frame  -> animated (render_scene): settles, then pulls up between 1.0 s and 2.2 s
import * as THREE from 'three';
import { toonMat, toonMesh, canvasTex } from '../toon.js';
import { applyPose } from '../rig.js';
import { Cloth, bodyColliders } from '../fx/cloth.js';

const box = (w, h, d, c) => toonMesh(new THREE.BoxGeometry(w, h, d), toonMat(c));
function duvetTex() {
  return canvasTex(512, 512, (ctx, w, h) => {
    ctx.fillStyle = '#26306e'; ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = 'rgba(15,20,60,0.35)'; ctx.lineWidth = 3;                     // faint quilting
    for (let i = 1; i < 6; i++) { ctx.beginPath(); ctx.moveTo(0, i * h / 6); ctx.lineTo(w, i * h / 6); ctx.stroke(); }
    ctx.fillStyle = '#e2a53a'; ctx.fillRect(0, h * 0.055, w, h * 0.05);                // mustard stripe near the top edge (v=1 -> canvas top)
    ctx.fillStyle = '#1d2659'; ctx.fillRect(0, 0, w, h * 0.03);
  });
}
let S = null;
function build(studio, a) {
  studio.clear(); studio.setBackground(a.bg || 'warm');
  const g = new THREE.Group(); studio.scene.add(g);
  const frame = box(1.8, 0.4, 4.5, '#6b4428'); frame.position.y = 0.2;
  const matt = box(1.6, 0.35, 4.3, '#f4f4f2'); matt.position.y = 0.55;
  const pillow = box(1.1, 0.2, 0.6, '#ffffff'); pillow.position.set(0, 0.83, -1.75);
  g.add(frame, matt, pillow);
  const mc = studio.add('mc2', { id: 'mc' }); mc.anim = null; mc.autoBlink = true;
  applyPose(mc.J, { shoulder_L: [0, 0, 8], shoulder_R: [0, 0, -8] });
  mc.root.rotation.set(-Math.PI / 2, 0, 0); mc.root.position.set(0, 0.98, 2.05); mc.rootY = 0.98; mc.J.root.position.y = 0.98;
  mc.setExpression(a.expr || 'r_sleepSmile'); mc.face.tick?.(0, true);
  mc.root.updateMatrixWorld(true);
  const cloth = new Cloth({ nx: 34, nz: 46, w: 2.3, l: 3.05, origin: new THREE.Vector3(0, 1.75, -0.85), thick: 0.1,
    mat: toonMat('#ffffff', { map: duvetTex(), side: THREE.DoubleSide, soft: true }) });
  cloth.colliders = [...bodyColliders(mc, 0.02),
    { type: 'box', min: new THREE.Vector3(-0.8, 0.375, -2.15), max: new THREE.Vector3(0.8, 0.725, 2.15) },
    { type: 'box', min: new THREE.Vector3(-0.9, 0, -2.25), max: new THREE.Vector3(0.9, 0.4, 2.25) },
    { type: 'box', min: new THREE.Vector3(-0.55, 0.73, -2.05), max: new THREE.Vector3(0.55, 0.93, -1.45) }];
  cloth.settle(a.settle || 420);
  g.add(cloth.mesh);
  // head geometry for the pull-up target (face points +y while lying; crown toward -z)
  const hc = new THREE.Vector3(); mc.J.head.localToWorld(hc.set(0, mc.p.headR * 0.92, 0));
  S = { mc, cloth, hc, R: mc.p.headR, last: 0, pulled: 0, start: cloth.p.slice(0, cloth.nx * 3) };
}
function setPull(k) {
  const { cloth, hc, R, start } = S; if (k <= 0) { cloth.unpinAll(); return; }
  cloth.pinRow(0, (u) => {
    const x0 = start[Math.round(u * (cloth.nx - 1)) * 3], y0 = start[Math.round(u * (cloth.nx - 1)) * 3 + 1], z0 = start[Math.round(u * (cloth.nx - 1)) * 3 + 2];
    const sag = Math.sin(u * Math.PI);
    const ang = (u - 0.5) * Math.PI * 1.05, x = Math.sin(ang) * R * 1.25, y = hc.y + Math.cos(ang) * R * 1.12, z = hc.z + R * 0.32;   // wraps round the face: hugs the cheeks          // over the nose, hugging the face
    return new THREE.Vector3(x0 + (x - x0) * k, y0 + (y - y0) * k, z0 + (z - z0) * k);
  });
}
export default async function (studio, a = {}) {
  const t = a.t ?? 0;
  if (!S || a.frame === 0 || a.t === undefined) build(studio, a);
  const dt = Math.max(0, Math.min(0.1, t - S.last)) || 1 / 24; S.last = t;
  const pull = a.pull ?? Math.max(0, Math.min(1, (t - 1.0) / 1.2));
  if (pull > 0) { if (pull !== S.pulled) setPull(pull * pull * (3 - 2 * pull)); S.pulled = pull; for (let k = 0; k < 6; k++) S.cloth.step(1 / 72, 10, t); S.cloth.update(); }
  if (a.pull !== undefined && a.t === undefined) { for (let k = 0; k < 120; k++) S.cloth.step(1 / 60, 10, k / 60); S.cloth.update(); }
  if (pull > 0.5 && S.mc.expression !== (a.expr2 || 'r_bashful')) S.mc.setExpression(a.expr2 || 'r_bashful');
  const cam = a.cam || 'close';
  const hc = S.hc;
  if (cam === 'close') studio.setCamera({ pos: [hc.x + 0.55, hc.y + 2.3, hc.z + 1.7], target: [hc.x, hc.y, hc.z + 0.45], fov: 34 });   // above, looking down at the face (reference #2)
  else studio.setCamera({ pos: [3.4, 3.6, 3.2], target: [0, 0.7, 0.3], fov: 38 });
  for (let k = 0; k < (a.warm || 2); k++) studio.render(k ? 0 : dt);
}
