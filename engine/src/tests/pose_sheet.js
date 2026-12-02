// MC pose library sheet: the most usable everyday poses (sitting, eating, phone, side views...) with simple props.
// node tools/snap.mjs src/tests/pose_sheet.js ../previews/28_mc_poses.png 1920 1700 '{"factory":"mc2"}'
import * as THREE from 'three';
import { toonMat, toonMesh } from '../toon.js';
import { applyPose, POSES, fitShins } from '../rig.js';
import { phoneProp } from '../characters/person.js';
import { reach, faceSpot, holdProp, lookQuat, handPos } from '../ik.js';

// ---- props
const box = (w, h, d, c) => toonMesh(new THREE.BoxGeometry(w, h, d), toonMat(c));
export function sandwich() {
  const g = new THREE.Group();
  const b1 = box(0.26, 0.05, 0.2, '#f2c46f'), b2 = b1.clone(); b1.position.y = -0.045; b2.position.y = 0.045;
  const fill = box(0.27, 0.035, 0.21, '#6cc04a'), ham = box(0.25, 0.03, 0.19, '#f28b8b'); ham.position.y = 0.012; fill.position.y = -0.012;
  g.add(b1, b2, fill, ham); return g;
}
export function drinkCan() { const g = new THREE.Group(); const c = toonMesh(new THREE.CylinderGeometry(0.065, 0.065, 0.24, 18), toonMat('#e2493c')); const top = toonMesh(new THREE.CylinderGeometry(0.06, 0.06, 0.02, 18), toonMat('#cfd6e2')); top.position.y = 0.13; g.add(c, top); return g; }
function chair() { const g = new THREE.Group(); const seat = box(0.75, 0.08, 0.7, '#3f7fd6'); seat.position.y = 1.05; const back = box(0.75, 0.75, 0.08, '#3f7fd6'); back.position.set(0, 1.45, -0.34);
  for (const [x, z] of [[-0.32, -0.3], [0.32, -0.3], [-0.32, 0.3], [0.32, 0.3]]) { const l = box(0.06, 1.02, 0.06, '#9aa3b2'); l.position.set(x, 0.51, z); g.add(l); } g.add(seat, back); return g; }
function desk() { const g = new THREE.Group(); const top = box(1.5, 0.07, 0.8, '#e0a046'); top.position.y = 1.62; g.add(top);
  for (const [x, z] of [[-0.68, -0.34], [0.68, -0.34], [-0.68, 0.34], [0.68, 0.34]]) { const l = box(0.06, 1.6, 0.06, '#9aa3b2'); l.position.set(x, 0.8, z); g.add(l); } g.position.z = 1.0; return g; }
function bed() { const g = new THREE.Group(); const m = box(1.6, 0.35, 4.3, '#f4f4f2'); m.position.y = 0.55; const f = box(1.7, 0.4, 4.4, '#6b4428'); f.position.y = 0.2;
  const blanket = box(1.7, 0.14, 2.3, '#2f4f8f'); blanket.position.set(0, 1.1, 0.95); /* over him from the chest down */ const pillow = box(1.0, 0.18, 0.55, '#ffffff'); pillow.position.set(0, 0.82, -1.75); g.add(f, m, pillow); return g; }   // no blanket: the user wants sleepers uncovered

// ---- poses (rig degrees). x: forward(-)/back(+) swing; z: sideways (L +, R -); elbows bend with negative x.
const P = {
  idle: { ...POSES.idle },
  walk: { hip_L: [-28, 0, 0], knee_L: [10, 0, 0], hip_R: [24, 0, 0], knee_R: [26, 0, 0], shoulder_L: [22, 0, 4], shoulder_R: [-22, 0, -4], elbow_L: [-12, 0, 0], elbow_R: [-25, 0, 0], spine: [4, 0, 0], head: [2, 0, 0] },
  run: { hip_L: [-55, 0, 0], knee_L: [30, 0, 0], hip_R: [35, 0, 0], knee_R: [70, 0, 0], shoulder_L: [45, 0, 8], shoulder_R: [-50, 0, -8], elbow_L: [-80, 0, 0], elbow_R: [-90, 0, 0], spine: [14, 0, 0], chest: [6, 0, 0], head: [-6, 0, 0] },
  pockets: { shoulder_L: [12, 0, 10], shoulder_R: [12, 0, -10], elbow_L: [-38, 0, 0], elbow_R: [-38, 0, 0], head: [6, 0, 4], hip_L: [0, 0, 3], hip_R: [-4, 0, -2] },
  crossArms: { ...POSES.crossArms },
  think: { shoulder_R: [-55, 0, 10], elbow_R: [-135, 0, 0], shoulder_L: [-30, -60, 0], elbow_L: [-95, 0, 0], head: [-6, 0, 10] },
  headScratch: { shoulder_R: [-150, 0, -35], elbow_R: [-110, 0, 0], head: [6, 0, -8], chest: [0, 0, 4] },    // nervous anime scratch
  shrug: { ...POSES.shrug },
  facepalm: { ...POSES.facepalm },
  point: { shoulder_R: [-88, 0, -6], elbow_R: [-4, 0, 0], head: [0, -6, 0], spine: [0, -8, 0] },
  wave: { ...POSES.wave },
  fistPump: { shoulder_R: [-40, 0, -25], elbow_R: [-130, 0, 0], shoulder_L: [8, 0, 10], elbow_L: [-20, 0, 0], hip_L: [-14, 0, 0], knee_L: [22, 0, 0], head: [-8, 0, 0] },
  phone: { shoulder_R: [-38, 0, 8], elbow_R: [-95, 0, 0], shoulder_L: [-30, 0, -8], elbow_L: [-95, 0, 0], head: [20, 0, 0], neck: [8, 0, 0] },
  sit: { ...POSES.sit, shoulder_L: [-14, 0, 4], shoulder_R: [-14, 0, -4], elbow_L: [-38, 0, 0], elbow_R: [-38, 0, 0] },
  sitEat: { ...POSES.sit, shoulder_R: [-62, 0, 12], elbow_R: [-118, 0, 0], shoulder_L: [-20, 0, 6], elbow_L: [-55, 0, 0], head: [6, 0, 0] },
  sitDrink: { ...POSES.sit, shoulder_R: [-68, 0, 14], elbow_R: [-125, 0, 0], shoulder_L: [-14, 0, 4], elbow_L: [-38, 0, 0], head: [-14, 0, 0] },
  sitBored: { ...POSES.sit, shoulder_R: [-70, 0, 18], elbow_R: [-140, 0, 0], shoulder_L: [-55, 0, 0], elbow_L: [-80, 0, 0], head: [8, 0, 18], chest: [10, 0, 6] },   // cheek on hand at a desk
  sitPhone: { ...POSES.sit, shoulder_R: [-40, 0, 8], elbow_R: [-90, 0, 0], shoulder_L: [-34, 0, -8], elbow_L: [-90, 0, 0], head: [22, 0, 0], spine: [6, 0, 0] },
  sitSad: { hip_L: [-120, 0, 8], hip_R: [-120, 0, -8], knee_L: [140, 0, 0], knee_R: [140, 0, 0], spine: [18, 0, 0], chest: [12, 0, 0], head: [20, 0, 0],
    shoulder_L: [-70, 0, -15], shoulder_R: [-70, 0, 15], elbow_L: [-70, 0, 0], elbow_R: [-70, 0, 0] },      // on the floor hugging knees
  lie: { shoulder_L: [0, 0, 8], shoulder_R: [0, 0, -8], head: [0, 0, 0] },
};
// name, label, pose, rotY, expression, setup: { sit: seatY, floor: true, lie: true, chair, desk, bed, prop: [factory, wrist, pos, rot] }
export const LIBRARY = [
  ['idle', 'idle (front)', P.idle, 0, 'r_smile'],
  ['sideIdle', 'side (profile)', P.idle, -Math.PI / 2, 'r_neutral'],
  ['q34', '3/4 turn', P.idle, -0.7, 'r_happyTalk'],
  ['back', 'back', P.idle, Math.PI, 'r_neutral'],
  ['sideWalk', 'walk (side)', P.walk, -Math.PI / 2, 'r_smile'],
  ['sideRun', 'run (side)', P.run, -Math.PI / 2, 'r_worried'],
  ['pockets', 'hands in pockets', P.pockets, -0.35, 'r_sideEye'],
  ['crossArms', 'arms crossed', P.crossArms, -0.35, 'r_unimpressed'],
  ['think', 'thinking', P.think, -0.3, 'r_pondering'],
  ['headScratch', 'nervous scratch', P.headScratch, -0.3, 'r_bashful'],
  ['shrug', 'shrug', P.shrug, -0.2, 'r_worried'],
  ['facepalm', 'facepalm', { ...P.idle, head: [20, 0, 4], neck: [8, 0, 0], chest: [6, 0, 0] }, -0.3, 'r_tired', { ik: 'facepalm' }],
  ['point', 'pointing', P.point, -0.5, 'r_shock'],
  ['wave', 'wave', P.wave, -0.2, 'r_cheerful'],
  ['fistPump', 'fist pump', P.fistPump, -0.25, 'r_laugh'],
  ['phone', 'phone (standing)', { ...P.idle, head: [24, 0, 0], neck: [8, 0, 0] }, -0.45, 'r_neutral', { ik: 'phone' }],
  ['sit', 'sitting (chair)', P.sit, -0.6, 'r_smile', { sit: 1.1, chair: true }],
  ['sitSide', 'sitting (side)', P.sit, -Math.PI / 2, 'r_neutral', { sit: 1.1, chair: true }],
  ['sitEat', 'eating', { ...P.sit, head: [4, 0, 0] }, -0.55, 'r_laugh', { sit: 1.1, chair: true, desk: true, ik: 'eat' }],
  ['sitDrink', 'drinking', { ...P.sit, head: [-12, 0, 0] }, -0.55, 'r_serene', { sit: 1.1, chair: true, desk: true, ik: 'drink' }],
  ['sitBored', 'bored at desk', P.sitBored, -0.45, 'r_sleepy', { sit: 1.1, chair: true, desk: true }],
  ['sitPhone', 'phone (sitting)', { ...P.sit, head: [26, 0, 0], neck: [8, 0, 0], spine: [6, 0, 0] }, -0.55, 'r_smile', { sit: 1.1, chair: true, ik: 'phone' }],
  ['sitSad', 'sad on the floor', P.sitSad, -0.5, 'r_sad', { floor: 0.3 }],
  ['sleep', 'sleeping in bed', P.lie, 0, 'r_sleepSmile', { lie: true, bed: true }],
];
// ---- reach-based acting: hands go to real targets on the body / face, props face the right way
function doIK(ch, kind, base) {
  const pose = JSON.parse(JSON.stringify(base)); applyPose(ch.J, pose); ch.J.root.position.y = ch.rootY; ch.root.updateMatrixWorld(true);
  const head = ch.J.head, R = ch.p.headR;
  const hc = head.localToWorld(new THREE.Vector3(0, R * 0.92, 0));
  const fwd = faceSpot(ch, 'front').sub(faceSpot(ch, 'mouth')).normalize();          // where the face points
  const up = new THREE.Vector3(0, 1, 0), right = new THREE.Vector3().crossVectors(fwd, up).normalize();   // character's left? (+ = screen side of R hand)
  const mouth = faceSpot(ch, 'mouth'), eyes = faceSpot(ch, 'eyes');
  const rSide = new THREE.Vector3(); ch.J.shoulder_R.getWorldPosition(rSide); const toR = rSide.sub(hc).setY(0).normalize();   // toward his right shoulder
  if (kind === 'eat' || kind === 'drink') {
    const at = mouth.clone().addScaledVector(fwd, kind === 'eat' ? 0.15 : 0.1);            // prop centre just in front of the lips
    reach(ch, 'R', at.clone().addScaledVector(fwd, 0.13).addScaledVector(up, -0.08), pose);   // hand holds it from below/front
    reach(ch, 'L', hc.clone().addScaledVector(fwd, 0.85).addScaledVector(up, -1.25).addScaledVector(toR, -0.35), pose);     // other hand on the desk
    const pr = kind === 'eat' ? sandwich() : drinkCan(); pr.name = 'poseProp';
    let q = lookQuat(at, mouth);                                                          // +Z (bite edge / can side) faces the mouth
    if (kind === 'drink') q = new THREE.Quaternion().setFromAxisAngle(right, -0.7).multiply(lookQuat(at, mouth));   // tipped toward the lips
    holdProp(ch, 'R', pr, q, at.clone().sub(handPos(ch, 'R')));
  } else if (kind === 'phone') {
    // phone held upright in front of the chest, screen tilted toward his eyes; both hands grip its lower corners
    const at = hc.clone().addScaledVector(fwd, 0.7).addScaledVector(up, -0.52);
    const q = lookQuat(at, eyes), pr = phoneProp(); pr.name = 'poseProp'; pr.scale.setScalar(1.45);
    const pRight = new THREE.Vector3(1, 0, 0).applyQuaternion(q), pUp = new THREE.Vector3(0, 1, 0).applyQuaternion(q), pBack = new THREE.Vector3(0, 0, -1).applyQuaternion(q);
    const sideR = pRight.dot(toR) > 0 ? 1 : -1;   // which phone edge is on his right hand's side
    reach(ch, 'R', at.clone().addScaledVector(pRight, sideR * 0.13).addScaledVector(pUp, -0.17).addScaledVector(pBack, 0.06), pose);
    reach(ch, 'L', at.clone().addScaledVector(pRight, -sideR * 0.13).addScaledVector(pUp, -0.15).addScaledVector(pBack, 0.06), pose);
    holdProp(ch, 'R', pr, q, at.clone().sub(handPos(ch, 'R')));
  } else if (kind === 'facepalm') {
    reach(ch, 'R', eyes.clone().addScaledVector(fwd, 0.1).addScaledVector(up, 0.12).addScaledVector(toR, -0.1), pose);            // palm over the eyes / forehead
  }
  Object.assign(base, {}); ch._ikPose = pose;
}
const PROPS = { phone: () => phoneProp(), sandwich, can: drinkCan };
const PROP_AT = { phone: { p: [0, -0.16, 0.06], r: [1.2, 0, 0] }, sandwich: { p: [0, -0.15, 0.08], r: [0.3, 0, 1.4] }, can: { p: [0, -0.14, 0.06], r: [0, 0, 0.25] } };

export default async function (studio, a = {}) {
  const VW = innerWidth, VH = innerHeight, cols = a.cols || 6, pad = 12, top = 92;
  const list = a.only ? LIBRARY.filter(l => a.only.includes(l[0])) : LIBRARY;
  const rows = Math.ceil(list.length / cols), tw = Math.floor((VW - pad * (cols + 1)) / cols), th = Math.floor((VH - top - pad - rows * (pad + 30)) / rows);
  const out = document.createElement('canvas'); out.width = VW; out.height = VH; const o = out.getContext('2d');
  o.fillStyle = '#151a2e'; o.fillRect(0, 0, VW, VH);
  await document.fonts.load('48px "Permanent Marker"');
  o.fillStyle = '#ffd23f'; o.font = '48px "Permanent Marker"'; o.fillText(a.title || 'MC - POSE LIBRARY', pad + 4, 58);
  o.fillStyle = '#c8d2e6'; o.font = '600 22px Fredoka, Arial'; o.fillText('pose names = src/tests/pose_sheet.js LIBRARY (faces = r_ presets)', pad + 6, 84);
  if (a.bg) studio.setBackground(a.bg);
  const f = studio.final?.uniforms; if (f?.uGrain) f.uGrain.value = 0;
  const ch = studio.add(a.factory || 'mc2', { id: 'mc', ...(a.opts || {}) }); ch.anim = null; ch.autoBlink = false;
  const furn = new THREE.Group(); studio.scene.add(furn);
  const legLen = ch.p.thigh + ch.p.shin + ch.p.ankleH;
  for (let i = 0; i < list.length; i++) {
    const [name, label, pose, ry, expr, S = {}] = list[i];
    furn.clear(); ch.root.rotation.set(0, 0, 0); ch.root.position.set(0, 0, 0);
    for (const w of ['wrist_R', 'wrist_L']) { const old = ch.J[w].getObjectByName('poseProp'); if (old) ch.J[w].remove(old); }
    fitShins(ch, 0, 0); ch.rootY = 0;
    if (S.sit) { fitShins(ch, S.sit, 1); ch.rootY = S.sit - legLen; }
    if (S.floor) ch.rootY = S.floor - legLen;
    if (S.chair) furn.add(chair()); if (S.desk) furn.add(desk()); if (S.bed) furn.add(bed());
    if (S.prop) { const [k, side] = S.prop, pr = PROPS[k](); pr.name = 'poseProp'; const at = PROP_AT[k]; pr.position.set(...at.p); pr.rotation.set(...at.r); ch.J['wrist_' + side].add(pr); }
    applyPose(ch.J, pose); ch.J.root.position.y = ch.rootY;
    ch.root.rotation.y = ry; furn.rotation.y = ry;
    if (S.lie) { ch.root.rotation.set(-Math.PI / 2, 0, 0); ch.rootY = 0.98; ch.root.position.set(0, 0.98, 2.05); furn.rotation.y = 0; }   // feet toward +z, head on the pillow
    ch.setExpression(expr); ch.face.tick?.(0, true);
    if (S.ik) doIK(ch, S.ik, pose);
    if (S.floor) { ch.root.updateMatrixWorld(true); const v = new THREE.Vector3(); let lo = 1e9; for (const j of ['ankle_L', 'ankle_R']) { ch.J[j].getWorldPosition(v); lo = Math.min(lo, v.y - ch.p.ankleH); } ch.J.hips.getWorldPosition(v); lo = Math.min(lo, v.y - 0.16); ch.rootY -= lo; ch.J.root.position.y = ch.rootY; }   // sit ON the floor
    // frame the whole body (+ furniture) automatically
    ch.root.updateMatrixWorld(true); furn.updateMatrixWorld(true);
    const bb = new THREE.Box3().setFromObject(ch.root); if (furn.children.length) bb.union(new THREE.Box3().setFromObject(furn));
    const c = bb.getCenter(new THREE.Vector3()), sz = bb.getSize(new THREE.Vector3());
    if (a.close) { const h = new THREE.Vector3(); ch.J.head.getWorldPosition(h); c.copy(h).add(new THREE.Vector3(0, -0.35, 0)); sz.set(1.9, 2.1, 1.9); }   // upper-body close-up
    const fov = 30, need = Math.max(sz.y, sz.x * th / tw, S.lie ? sz.z * 0.62 : 0) * 1.12;
    const dist = need / (2 * Math.tan(fov * Math.PI / 360));
    const camPos = S.lie ? [c.x + dist * 0.6, c.y + dist * 0.95, c.z - dist * 0.25] : a.close ? [c.x + Math.sin(ry + 0.35) * dist, c.y + 0.1, c.z + Math.cos(ry + 0.35) * dist] : [c.x + dist * 0.12, c.y + sz.y * 0.08, c.z + dist];
    studio.renderer.setSize(tw, th, false); studio.composer.setSize(tw, th); studio.camera.aspect = tw / th;
    studio.setCamera({ pos: camPos, target: c.toArray(), fov });
    for (let k = 0; k < 2; k++) studio.render(0);
    o.drawImage(studio.renderer.domElement, 0, 0, tw, th, pad + (i % cols) * (tw + pad), top + Math.floor(i / cols) * (th + pad + 30), tw, th);
    o.fillStyle = '#e6ecf8'; o.font = '600 21px Fredoka, Arial'; o.fillText(label, pad + (i % cols) * (tw + pad) + 4, top + Math.floor(i / cols) * (th + pad + 30) + th + 23);
  }
  out.style.cssText = 'position:fixed;left:0;top:0;width:100vw;height:100vh;z-index:100';
  document.body.appendChild(out);
}
