// "I'LL DO ANYTHING!" - MC (orange hoodie) smugly holds up a wooden cross; ghost Zoe (cheer uniform) kneels, begging,
// in a purple haunted room. Used for a thumbnail still + a looping GIF.  args: { t, cam, pose tweaks }
import * as THREE from 'three';
import { buildHauntedRoom } from '../env/haunted.js';
import { makeGhost } from '../fx/ghost.js';
import { applyPose } from '../rig.js';
import { toonMat, toonMesh, canvasTex, inkPath, resetSeed, rand } from '../toon.js';

const PI = Math.PI;
let W = null;

function crossProp() {
  const tex = canvasTex(128, 512, (ctx, w, h) => { resetSeed(7); ctx.fillStyle = '#c87a34'; ctx.fillRect(0, 0, w, h);
    for (let i = 0; i < 9; i++) { const x = 10 + rand() * (w - 20); inkPath(ctx, [[x, 0], [x + (rand() - 0.5) * 14, h]], { width: 2 + rand() * 3, color: 'rgba(120,60,20,0.55)', jitter: 3 }); }
    ctx.fillStyle = 'rgba(255,200,130,0.35)'; ctx.fillRect(w * 0.12, 0, w * 0.12, h); });
  const mat = toonMat('#ffffff', { map: tex });
  const g = new THREE.Group();
  const v = toonMesh(new THREE.BoxGeometry(0.16, 1.15, 0.12), mat, { outlineScale: 1.2 }); v.position.y = 0.2; g.add(v);
  const h = toonMesh(new THREE.BoxGeometry(0.62, 0.16, 0.12), mat, { outlineScale: 1.2 }); h.position.y = 0.45; g.add(h);
  return g;
}

function build(studio) {
  const S = buildHauntedRoom(0); S.root.visible = true; studio.scene.add(S.root); studio.scene.background = S.bg; if (studio.bg) studio.bg.visible = false;
  const mc = studio.add('nerd', { id: 'mc' });
  const zoe = studio.add('cheerleader', { id: 'zoe', pompoms: false });
  makeGhost(zoe, { opacity: 0.84, tint: '#d4e4ff', aura: 0.0 });
  for (const ch of [mc, zoe]) { ch.anim = null; ch.root.children.forEach(o => { if (o.material === studio.shadowMat) o.visible = false; }); }
  const cross = crossProp(); studio.scene.add(cross);
  W = { S, mc, zoe, cross };
}


function bubble(text) {
  let el = document.getElementById('bubble'); if (el) return el;
  const lk = document.createElement('link'); lk.rel = 'stylesheet'; lk.href = 'https://fonts.googleapis.com/css2?family=Luckiest+Guy&display=block'; document.head.appendChild(lk);
  el = document.createElement('div'); el.id = 'bubble';
  el.style.cssText = 'position:fixed;right:1.2%;top:1.5%;width:30%;aspect-ratio:1.45;z-index:50;pointer-events:none';
  el.innerHTML = `<svg viewBox="0 0 290 200" style="width:100%;height:100%;overflow:visible">
    <path d="M150 12 C230 10 284 46 282 96 C280 146 228 176 160 176 C140 176 124 174 108 170 L52 198 L72 160 C30 146 8 120 10 92 C12 44 70 14 150 12 Z" fill="#fff" stroke="#111" stroke-width="7" stroke-linejoin="round"/>
    <text x="146" y="88" text-anchor="middle" font-family="Luckiest Guy" font-size="46" textLength="150" lengthAdjust="spacingAndGlyphs" fill="#111" letter-spacing="1">${text[0]}</text>
    <text x="146" y="142" text-anchor="middle" font-family="Luckiest Guy" font-size="46" textLength="214" lengthAdjust="spacingAndGlyphs" fill="#111" letter-spacing="1">${text[1]}</text></svg>`;
  document.body.appendChild(el); return el;
}

const holdTo = (prop, ch, s, off, rot) => { const w = ch.J['wrist_' + s]; ch.root.updateMatrixWorld(true); const m = w.matrixWorld.clone().multiply(new THREE.Matrix4().compose(new THREE.Vector3(...off), new THREE.Quaternion().setFromEuler(new THREE.Euler(...rot)), new THREE.Vector3(1, 1, 1))); m.decompose(prop.position, prop.quaternion, new THREE.Vector3()); };

export default async function (studio, a = {}) {
  if (!W) { build(studio); if (a.bubble !== false) { bubble(["I’LL DO", "ANYTHING!"]); await new Promise(r => setTimeout(r, 1500)); try { await document.fonts.load('44px "Luckiest Guy"'); } catch (e) {} } }
  const { S, mc, zoe, cross } = W, t = a.t || 0;
  const ZP = new THREE.Vector3(...(a.zp || [1.25, 0, 0.9])), MP = new THREE.Vector3(...(a.mp || [-1.35, 0, 3.6]));
  // --- Zoe: kneeling (sitting back on her heels), hands clasped under her chin, looking up at the cross
  const bob = Math.sin(t * 2.1) * 0.05, sob = Math.sin(t * 9) * 1.5;
  zoe.root.position.set(ZP.x, 0, ZP.z); zoe.root.rotation.set(0, a.zr ?? -0.62, 0);
  const zp = { hip_L: [-78, 0, 6], hip_R: [-78, 0, -6], knee_L: [150, 0, 0], knee_R: [150, 0, 0], ankle_L: [40, 0, 0], ankle_R: [40, 0, 0],
    spine: [-4, 0, 0], chest: [4 + sob * 0.5, 0, 0], neck: [-6, 0, 0], head: [-14 + sob, 12, 8],
    shoulder_L: [-52, -40, 22], elbow_L: [-118, 0, 0], shoulder_R: [-52, 40, -22], elbow_R: [-118, 0, 0], wrist_L: [0, 0, 0], wrist_R: [0, 0, 0], ...(a.zpose || {}) };
  zoe.basePose = zp; applyPose(zoe.J, zp); zoe.rootY = (a.zy ?? -1.3) + bob; zoe.J.root.position.y = zoe.rootY;
  zoe.face.set({ eyes: 'wide', brows: 'worried', mouth: 'Obig', tears: true, blush: 1, look: { x: -0.6, y: 0.5 }, ...(a.zexpr || {}) });
  // --- MC: foreground, turned toward her, right arm up holding the cross
  mc.root.position.set(MP.x, 0, MP.z); mc.root.rotation.set(0, a.mr ?? 1.95, 0);
  const mp = { shoulder_R: [-96, 0, -18], elbow_R: [-38, 0, 0], wrist_R: [10, 0, 0], shoulder_L: [6, 0, 8], elbow_L: [-20, 0, 0], head: [-10, -42, -8], neck: [-2, -16, 0], chest: [-6, 0, 0], ...(a.mpose || {}) };
  mc.basePose = mp; applyPose(mc.J, mp); mc.rootY = 0; mc.J.root.position.y = 0;
  mc.face.set({ eyes: 'half', brows: 'cocky', mouth: 'smugGrin', look: { x: 1, y: -0.35 }, ...(a.mexpr || {}) });
  mc.root.updateMatrixWorld(true); mc.J.wrist_R.getWorldPosition(cross.position); cross.position.add(new THREE.Vector3(...(a.coff || [0, -0.05, 0])));
  const cp = (a.cam && a.cam.pos) || [-0.1, 2.75, 6.3]; const yawCam = Math.atan2(cp[0] - cross.position.x, cp[2] - cross.position.z);
  cross.rotation.set(a.ctilt ?? 0.05, yawCam + (a.cyaw ?? 0.35), a.croll ?? -0.1, 'YXZ');
  cross.position.y += Math.sin(t * 4) * 0.01;
  S.placeGhostFx(ZP, t); if (a.nofx) { S.puddle.visible = false; S.ghostGlow.forEach(g => g.visible = false); S.motes.forEach(m => m.visible = false); S.tvGlow.visible = false; } S.drawStatic(1 + Math.floor(t * 12));
  const f = studio.final.uniforms; if (f.uGrain) f.uGrain.value = 0; if (f.uVig) f.uVig.value = 0.5;
  studio.setCamera(a.cam || { pos: [-0.1, 2.75, 6.3], target: [0.55, 2.1, 0.6], fov: 47 });
  for (let i = 0; i < (a.warm ?? 2); i++) studio.render(1 / 24);
}
