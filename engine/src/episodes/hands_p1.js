// PART 1 - "Okay. Let's back up." -> "...Very ironically."  (2 AM Hands, 2026-11-26)
// Directed with the reference grammar (DIRECTION_RULES.md): cut on phrases, every shot moves and accelerates into the
// cut, slight roll, detail inserts (clock, fries), whips only on location changes, the "Ryan push" on Tyler, phone UI
// beats as overlays with the reacting character still alive behind them, dialogue = camera on the speaker.
// Acting: motion.js springs (snappy, never frozen), IK hands every frame (warm-started -> smooth), walk gait, lip-sync.
// Sets: dorm (night / evening), Ava's room, chem lab (day), campus (day), cafeteria (day).
// Render: node tools/render_scene.mjs src/episodes/hands_p1.js <out.mp4> --sec 47.96 --fps 24 --look ref
import * as THREE from 'three';
import TM from './hands_p1_timing.js';
import { buildDorm, buildAvaRoom } from '../env/dorm.js';
import { buildLab } from '../env/lab.js';
import { buildWBCampus, buildWBCafeteria, tray } from '../env/westbrook_rooms.js';
import { Crowd3D } from '../env/crowd3d.js';
import { KIDS } from '../env/westbrook.js';
import { motion, ACT } from '../motion.js';
import { Cloth, bodyColliders } from '../fx/cloth.js';
import { reach, handPos, holdProp, lookQuat, faceSpot } from '../ik.js';
import { POSES } from '../rig.js';
import { toonMat, toonMesh, canvasTex, rand, resetSeed } from '../toon.js';
import { phoneProp } from '../characters/person.js';
import { makeHandsUI } from './hands_ui.js';

const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
const PI = Math.PI, clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const sm = (x) => { x = clamp(x); return x * x * (3 - 2 * x); };
const accel = (u) => 0.62 * u + 0.38 * u * u;                // camera speeds up into the cut (reference)
const ryan = (u) => 0.25 * u + 0.75 * u * u * u;             // the Ryan push: slow creep, then it rushes in
const LN = Object.fromEntries(TM.lines.map((l) => [l.id, l]));
const norm = (s) => s.toLowerCase().replace(/[^a-z0-9']/g, '');
function W(id, w, n = 0) { const l = LN[id]; let k = 0; for (const x of l.words) if (norm(x.w).startsWith(norm(w))) { if (k++ === n) return x.s; } return l.start; }
const S0 = (id) => LN[id].start, E0 = (id) => LN[id].end;
export const TOTAL = TM.duration;

// ------------------------------------------------------------------ shot list [id, cut time, location]
const SHOTS = [
  ['R1', 0, 'dorm'], ['L1', 2.3, 'lab'], ['L2', 3.42, 'lab'], ['N1', 4.7, 'dorm'], ['N2', W('M04', 'reel') - 0.08, 'dorm'],
  ['TV', 6.9, 'tv'], ['HD', W('M05', 'your', 1) - 0.06, 'campus'], ['MOM', W('M05', 'and') - 0.06, 'campus'],
  ['RN', S0('M06') - 0.1, 'dorm'], ['RA', W('M06', 'forty') - 0.08, 'avaRm'], ['ME', S0('M07') - 0.1, 'dorm'], ['ME2', W('M07', 'friend') - 0.04, 'dorm'],
  ['CAT', S0('M08') - 0.08, 'dorm'], ['AV', W('M08', 'that', 1) - 0.04, 'lab'], ['NU', W('M08', 'us') - 0.02, 'lab'],
  ['CW', S0('M09') - 0.1, 'campus'], ['CN', S0('M10') - 0.12, 'campus'],
  ['FA', S0('M11') - 0.1, 'cafe'], ['FI', W('M11', 'while') - 0.06, 'cafe'], ['F2', W('M11', 'your') - 0.04, 'cafe'],
  ['TY', S0('M12') - 0.1, 'dormE'], ['T1', S0('M13') - 0.12, 'dormE'], ['N3', S0('M14') - 0.14, 'dormE'], ['T2', S0('M15') - 0.12, 'dormE'],
  ['N4', S0('M16') - 0.16, 'dormE'], ['BT', E0('M16') + 0.16, 'dormE'],
].map(([id, t0, loc]) => ({ id, t0: Math.max(0, t0), loc }));
SHOTS.forEach((s, i) => { s.t1 = i + 1 < SHOTS.length ? SHOTS[i + 1].t0 : TOTAL; });
const SETOF = { dorm: 'dorm', dormE: 'dorm', avaRm: 'avaRm', lab: 'lab', campus: 'campus', cafe: 'cafe', tv: 'dorm' };

// ------------------------------------------------------------------ build
let X = null;
const LAB = 160, CAMP = 240, CAFE = 320;
function sitAt(ch, x, seat, z, ry) { const Lg = ch.p.thigh + ch.p.shin + ch.p.ankleH; ch.rootY = seat - Lg; ch.root.position.set(x, ch.rootY, z); ch.root.rotation.set(0, ry, 0); }   /* root IS J.root: set y now so head() is right this frame */
function standAt(ch, x, z, ry) { ch.rootY = 0; ch.root.position.set(x, 0, z); ch.root.rotation.set(0, ry, 0); }
function friesProp() {
  const g = new THREE.Group();
  const box = toonMesh(new THREE.CylinderGeometry(0.11, 0.08, 0.17, 4, 1), toonMat('#d8302a'), { outlineScale: 0.5 }); box.rotation.y = PI / 4; box.position.y = 0.085; g.add(box);
  resetSeed(5); g.fries = [];
  for (let i = 0; i < 9; i++) { const f = toonMesh(new THREE.BoxGeometry(0.022, 0.16, 0.022), toonMat('#f6c94a'), { outlineScale: 0.35 }); f.position.set((rand() - 0.5) * 0.11, 0.2 + rand() * 0.03, (rand() - 0.5) * 0.11); f.rotation.set((rand() - 0.5) * 0.5, 0, (rand() - 0.5) * 0.5); g.add(f); g.fries.push(f); }
  return g;
}
function build(studio) {
  studio.clear(); if (studio.bg) studio.bg.visible = false;
  const sets = { dorm: buildDorm(0), avaRm: buildAvaRoom(80), lab: buildLab(LAB), campus: buildWBCampus(CAMP, { school: 'WESTBROOK UNIVERSITY', motto: 'EST. 1891' }), cafe: buildWBCafeteria(CAFE) };
  for (const k in sets) studio.scene.add(sets[k].root);
  // ---- cast
  const nateN = studio.add('mc2NoHat', { id: 'nateN' });                                                    // his orange hoodie (night / evening)
  const nateD = studio.add('mc2NoHat', { id: 'nateD', colors: { hoodie: '#4a6fa8', hoodieDark: '#3a5888', hoodieLine: '#22355a', string: '#e9e9ee', aglet: '#e9e9ee' } });   // day: blue (Ava has the orange one)
  const avaL = studio.add('girl', { id: 'avaL', colors: { hair: '#2e2346', top: '#f0b8cc', skirt: '#5a5f88', pants: '#5a5f88' } });
  const avaH = studio.add('girl', { id: 'avaH', outfit: 'hoodie', colors: { hair: '#2e2346', top: '#f28a2e', pants: '#2b3350', skirt: '#2b3350', accent: '#ffffff' } });   // HIS hoodie
  const tyler = studio.add('tanner', { id: 'tyler', colors: { hair: '#2a2024', top: '#5a6a86', topDark: '#465570', print: '', pants: '#3a3f4e', shoe: '#1d1d24' },
    face: { anim: true, eyeR: 0.085, browLen: 0.15, browY: 0.1, eyeType: 'dot' } });
  const cast = { nateN, nateD, avaL, avaH, tyler };
  for (const c of Object.values(cast)) { c.anim = null; c.autoBlink = false; }
  const M = {}; for (const k in cast) M[k] = motion(cast[k]);
  // ---- props: phones (screen glow), fries, trays
  const mkPhone = (screenTex) => { const p = phoneProp(); p.scale.setScalar(1.25); if (screenTex) { p.userData.screen.material = new THREE.MeshBasicMaterial({ map: screenTex }); } return p; };
  const catCv = document.createElement('canvas'); catCv.width = 270; catCv.height = 530; const catTex = new THREE.CanvasTexture(catCv); catTex.colorSpace = THREE.SRGBColorSpace;
  const P = { nPhone: mkPhone(), aPhone: mkPhone(), catPhone: mkPhone(catTex), mPhone: mkPhone(), bedPhone: mkPhone(), dPhone: mkPhone() };
  const glowN = new THREE.PointLight('#9fc8ff', 0, 2.2, 2); studio.scene.add(glowN);     // phone light on his face at night
  const glowA = new THREE.PointLight('#bcd8ff', 0, 2.0, 2); studio.scene.add(glowA);
  const fries = friesProp(); fries.position.set(CAFE + 0.32, 1.81, 2.38); studio.scene.add(fries);
  const trN = tray(true); trN.position.set(CAFE, 1.76, 2.42); studio.scene.add(trN);
  const trA = tray(false); trA.position.set(CAFE + 1.35, 1.76, 2.42); studio.scene.add(trA);
  const fryHand = toonMesh(new THREE.BoxGeometry(0.022, 0.16, 0.022), toonMat('#f6c94a'), { outlineScale: 0.35 });
  // ---- dorm: Nate lying in his bed, Tyler asleep in his (continuity from the hook)
  const NB = { x: -2.4, z: -3.95 }, TB = { x: 2.8, z: -3.95 };
  const lie = (ch, B, a) => {
    const Lg = ch.p.thigh + ch.p.shin + ch.p.ankleH, H = V(B.x, 0.95, B.z + 2.05 - Lg), ang = -PI / 2 * (1 - a);
    const root = H.clone().add(V(0, -Lg * Math.cos(ang), -Lg * Math.sin(ang)));
    ch.root.position.set(root.x, root.y, root.z); ch.rootY = root.y; ch.root.rotation.set(ang, 0, 0);
  };
  // phone-up pose (lying, both hands hold the phone ~0.55 m above the face) - solved once by IK
  lie(nateN, NB, 0); M.nateN.pose('lieRest', { snap: true }); M.nateN.update(1 / 24);
  const hc0 = head(nateN), phUp = JSON.parse(JSON.stringify({ ...ACT.lieRest }));
  const sideR = Math.sign(jp(nateN, 'shoulder_R').x - hc0.x) || -1;                 /* which world side his right hand is on */
  reach(nateN, 'R', hc0.clone().add(V(sideR * 0.12, 0.8, 0.38)), phUp, { iters: 400, elbowDown: false });   /* lying: the elbow is legitimately above the shoulder */   /* one hand: phone above the face, toward his right */
  ACT.phoneUp = { ...ACT.lieRest, shoulder_R: phUp.shoulder_R, elbow_R: phUp.elbow_R, shoulder_L: [-14, 0, 10], elbow_L: [-30, 0, 0], head: [6, 0, 0] };
  // duvets: one pulled over the nose (R1 peek, matches the hook's last frame), one at the chest (phone in bed)
  const duvetTex = canvasTex(512, 512, (ctx, w, h) => {
    ctx.fillStyle = '#26306e'; ctx.fillRect(0, 0, w, h); ctx.strokeStyle = 'rgba(15,20,60,0.35)'; ctx.lineWidth = 3;
    for (let i = 1; i < 6; i++) { ctx.beginPath(); ctx.moveTo(0, i * h / 6); ctx.lineTo(w, i * h / 6); ctx.stroke(); }
    ctx.fillStyle = '#e2a53a'; ctx.fillRect(0, h * 0.055, w, h * 0.05); ctx.fillStyle = '#1d2659'; ctx.fillRect(0, 0, w, h * 0.03);
  });
  const bedCol = [
    { type: 'box', min: V(NB.x - 0.8, 0.375, NB.z - 2.15), max: V(NB.x + 0.8, 0.725, NB.z + 2.15) },
    { type: 'box', min: V(NB.x - 0.9, 0, NB.z - 2.25), max: V(NB.x + 0.9, 0.4, NB.z + 2.25) },
    { type: 'box', min: V(NB.x - 0.55, 0.73, NB.z - 2.05), max: V(NB.x + 0.55, 0.93, NB.z - 1.45) }];
  const mkDuvet = () => new Cloth({ nx: 30, nz: 40, w: 2.3, l: 3.05, origin: V(NB.x, 1.75, NB.z - 0.85), thick: 0.1, mat: toonMat('#ffffff', { map: duvetTex, side: THREE.DoubleSide, soft: true }) });
  // (a) chest duvet with the arms up
  M.nateN.pose('phoneUp', { snap: true }); M.nateN.update(1 / 24);
  const duvChest = mkDuvet(); duvChest.colliders = [...bodyColliders(nateN, 0.02), ...bedCol];
  duvChest.pins.clear(); for (let i = 0; i < 30; i++) { const u = i / 29; duvChest.pins.set(i, () => V(NB.x + (u - 0.5) * 2.0, 1.08 + Math.sin(u * PI) * 0.12, hc0.z + 0.95)); }   // top edge tucked under the arms at the chest
  duvChest.settle(300); duvChest.unpinAll(); duvChest.settle(60); studio.scene.add(duvChest.mesh);
  // (b) peek duvet: over the nose, arms gripping it (same construction as the hook ending)
  M.nateN.pose('lieGrip', { snap: true }); M.nateN.update(1 / 24);
  const duvPeek = mkDuvet(); duvPeek.colliders = [...bodyColliders(nateN, 0.02), ...bedCol];
  { const hc = head(nateN), hs = V(); nateN.J.head.getWorldScale(hs);
    const Rs = nateN.p.headR * hs.x * 1.02 + 0.02 + duvPeek.thick * 0.6 + 0.025, dz = 0.22, Rr = Math.sqrt(Rs * Rs - dz * dz), A = 1.45;
    const fr = Math.min(0.9, (2 * A * Rr) / 2.3), a0 = 0.5 - fr / 2, a1 = 0.5 + fr / 2, n = duvPeek.nx;
    for (let i = Math.round(a0 * (n - 1)); i <= Math.round(a1 * (n - 1)); i++) { const q = (i / (n - 1) - a0) / (a1 - a0), ang = (q - 0.5) * 2 * A; duvPeek.pins.set(i, () => V(hc.x + Math.sin(ang) * Rr, hc.y + Math.cos(ang) * Rr, hc.z + dz)); } }
  duvPeek.settle(420); studio.scene.add(duvPeek.mesh);
  M.nateN.pose('lieRest', { snap: true });
  // Tyler asleep (legs-only blanket is part of the set)
  lie(tyler, TB, 0); M.tyler.pose('lieRest', { snap: true });
  // phones in hands (attached once; visibility per shot)
  // ---- background life: lab classmates, campus students
  resetSeed(31);
  const labKids = [];
  for (const bx of [-5, 0, 5]) for (const sx of [-0.9, 0.9]) labKids.push({ x: bx + sx, z: -3.5 - 1.15, variant: KIDS[Math.floor(rand() * KIDS.length)], facing: 0, expr: rand() < 0.5 ? 'smile' : 'neutral', chat: rand() < 0.4 });
  for (const bx of [-5, 5]) for (const sx of [-0.9, 0.9]) labKids.push({ x: bx + sx, z: 0.5 - 1.15, variant: KIDS[Math.floor(rand() * KIDS.length)], facing: 0, expr: rand() < 0.5 ? 'smile' : 'neutral', chat: rand() < 0.4 });
  const labCrowd = new Crowd3D(labKids, { posture: 'sit', seatY: 1.25, seed: 33 }); labCrowd.group.position.x = LAB; studio.scene.add(labCrowd.group);
  const campKids = [];
  const spots = [[-2.4, -1.5, 1.2], [-3.1, -0.4, 1.4], [-2.2, 1.0, 1.6], [-3.6, -3.2, 1.3], [-5.0, -1.0, 1.5], [-2.6, -5.5, 1.3], [2.5, -1.0, -1.3], [3.2, 0.2, -1.5], [2.3, 1.6, -1.4], [3.8, -2.8, -1.6], [5.2, -0.4, -1.5], [2.8, -5.0, -1.2], [-4.4, -6.5, 1.0], [4.4, -7.0, -1.0], [-2.0, 3.2, PI / 2 + 0.3], [-2.7, 4.6, PI / 2 - 0.2]];
  for (const [x, z, f] of spots) campKids.push({ x, z, variant: KIDS[Math.floor(rand() * KIDS.length)], facing: f, expr: rand() < 0.5 ? 'smile' : 'neutral', chat: rand() < 0.5 });
  for (let i = 0; i < 6; i++) campKids.push({ x: (i % 2 ? 1 : -1) * (7 + rand() * 3), z: 0, variant: KIDS[Math.floor(rand() * KIDS.length)], facing: 0, expr: 'neutral', walk: { speed: 1 + rand() * 0.4, dir: i % 2 ? 1 : -1, z0: rand() * 30 } });
  const campCrowd = new Crowd3D(campKids, { posture: 'stand', seed: 41 }); campCrowd.group.position.x = CAMP; studio.scene.add(campCrowd.group);
  campCrowd.motion = (p, t) => { if (!p.walk) return; const d = (p.walk.z0 + t * p.walk.speed) % 30; p.z = p.walk.dir > 0 ? -6 + d : 24 - d; p.facing = p.walk.dir > 0 ? 0 : PI; p.walkDist = t * p.walk.speed; };
  // ---- overlays
  const ui = makeHandsUI();
  let cap = document.getElementById('cap'); if (!cap) { cap = document.createElement('div'); cap.id = 'cap'; document.body.appendChild(cap); }
  cap.style.cssText = 'position:fixed;left:0;right:0;bottom:7%;text-align:center;z-index:200;font:700 5.2vh Fredoka,sans-serif;color:#fff;-webkit-text-stroke:0.9vh #11142a;paint-order:stroke fill;letter-spacing:0.02em';
  let osd = document.getElementById('osd'); if (!osd) { osd = document.createElement('div'); osd.id = 'osd'; document.body.appendChild(osd); }
  osd.style.cssText = 'position:fixed;left:5vh;top:4vh;z-index:190;font:700 5vh "Courier New",monospace;color:#fff;text-shadow:0 0 1vh rgba(255,255,255,.6),0.3vh 0.3vh 0 #11142a;opacity:0;letter-spacing:0.1em';
  X = { sideR, studio, sets, cast, M, P, glowN, glowA, fries, fryHand, catCv, catTex, duvChest, duvPeek, NB, TB, lie, labCrowd, campCrowd, ui, cap, osd, last: 0, expr: {}, ik: {}, once: {} };
  // attach phones
  for (const k of ['nPhone', 'aPhone', 'catPhone', 'mPhone', 'dPhone']) studio.scene.add(P[k]);
  P.catPhone.scale.setScalar(1.9);
  P.bedPhone.position.set(-1.95, 0.75, -3.0); P.bedPhone.rotation.set(-PI / 2, 0, 0.4); studio.scene.add(P.bedPhone);
  avaL.J.wrist_R.add(fryHand); fryHand.visible = false;
  avaH.J.wrist_R.add(fryHand.clone()); X.fryH = avaH.J.wrist_R.children[avaH.J.wrist_R.children.length - 1]; X.fryH.position.set(0, -0.14, 0.04); X.fryH.rotation.x = 0.6; X.fryH.visible = false;
  for (const k in M) M[k].update(1 / 24);
}

// ------------------------------------------------------------------ helpers
function head(ch) { ch.root.updateMatrixWorld(true); return ch.J.head.localToWorld(V(0, ch.p.headR * 0.92, 0)); }
const jp = (ch, j) => { const p = V(); ch.J[j].getWorldPosition(p); return p; };
const face = (ch, e) => { if (X.expr[ch.root.uuid] !== e) { X.expr[ch.root.uuid] = e; ch.setExpression(e); } };
function camMove(studio, p0, p1, t0, t1, fov, u, { ease = accel, roll0 = 0, roll1 = 0, shake = 0, t = 0, fov1 } = {}) {
  const k = ease(u), pos = p0.clone().lerp(p1, k), tgt = t0.clone().lerp(t1, k);
  if (shake) { pos.x += Math.sin(t * 13.1) * shake + Math.sin(t * 5.3) * shake * 0.6; pos.y += Math.sin(t * 17.3 + 1) * shake * 0.7; }
  studio.setCamera({ pos: pos.toArray(), target: tgt.toArray(), fov: fov1 ? fov + (fov1 - fov) * k : fov, roll: roll0 + (roll1 - roll0) * k });
  return pos;
}
// frame a subject off-centre: camera at `pos`, subject sits `side` (fraction of half-width, + = right of frame)
function offTarget(pos, subj, side, fov) {
  const d = subj.clone().sub(pos), dist = d.length(), right = V().crossVectors(d.clone().normalize(), V(0, 1, 0)).normalize();
  const half = Math.tan((fov * PI / 180) / 2) * dist * (16 / 9);
  return subj.clone().add(right.multiplyScalar(-side * half));
}
// IK both / one arm toward world targets every frame, warm-started so the hand glides (no re-solve pops), then layered
function ikArms(ch, key, targets, { iters = 40 } = {}) {
  const m = ch.motion, pose = X.ik[key] || JSON.parse(JSON.stringify({ ...m.base }));
  for (const [s, tg] of Object.entries(targets)) reach(ch, s, tg, pose, { iters: X.ik[key] ? iters : 220 });
  X.ik[key] = pose; const g = {}; for (const s of Object.keys(targets)) { g['shoulder_' + s] = pose['shoulder_' + s]; g['elbow_' + s] = pose['elbow_' + s]; }
  return g;
}
function phoneAt(ch, phone, side, screenTo, off = V()) {   // phone in WORLD space at the hand, screen aimed at `screenTo` (exact, no wrist drift)
  const pos = handPos(ch, side, V()).add(off);
  phone.position.copy(pos); phone.quaternion.copy(lookQuat(pos, screenTo)); phone.visible = true;
  return pos;
}
function lookNight(studio, lamp) {
  studio.ambient.color.set(lamp ? '#c8bcc8' : '#8a94c8'); studio.ambient.intensity = lamp ? 0.62 : 0.55;
  if (studio.hemi) { studio.hemi.color.set(lamp ? '#ffd8b0' : '#5060a0'); studio.hemi.groundColor.set('#1a1430'); studio.hemi.intensity = lamp ? 0.6 : 0.45; }
  if (studio.dusk) { studio.dusk.key.color.set(lamp ? '#ffe2c4' : '#c8d2ff'); studio.dusk.key.intensity = lamp ? 1.0 : 0.7; }
  if (studio.rim) { studio.rim.color.set('#8fa8ff'); studio.rim.intensity = 0.75; }
}
function lookWarm(studio) {
  studio.ambient.color.set('#e8dce8'); studio.ambient.intensity = 0.62;
  if (studio.hemi) { studio.hemi.color.set('#fff0e6'); studio.hemi.groundColor.set('#5a4060'); studio.hemi.intensity = 0.6; }
  if (studio.dusk) { studio.dusk.key.color.set('#fff0e2'); studio.dusk.key.intensity = 1.2; }
  if (studio.rim) { studio.rim.color.set('#ff9fd0'); studio.rim.intensity = 0.7; }
}
function lookDay(studio, outdoor) {   // bright, soft, faces stay white; warmth lives in the set
  studio.ambient.color.set('#ffffff'); studio.ambient.intensity = outdoor ? 0.72 : 0.68;
  if (studio.hemi) { studio.hemi.color.set(outdoor ? '#e6f2ff' : '#fff6ea'); studio.hemi.groundColor.set(outdoor ? '#8aa070' : '#b8a890'); studio.hemi.intensity = 0.62; }
  if (studio.dusk) { studio.dusk.key.color.set('#fff2de'); studio.dusk.key.intensity = outdoor ? 1.35 : 1.2; }
  if (studio.rim) { studio.rim.color.set(outdoor ? '#ffe8c0' : '#cfe4ff'); studio.rim.intensity = 0.65; }
}
const env = (t) => TM.envelope[Math.round(t * 24)] || 0;
const speaking = (t, id, a, b) => t >= (a ?? S0(id)) && t < (b ?? E0(id));

// ------------------------------------------------------------------ per frame
export default async function (studio, a = {}) {
  const t = a.t || 0;
  if (!X || (a.frame === 0 && X.last > t)) build(studio);
  const dt = Math.max(0, Math.min(0.1, t - X.last)) || 1 / 24; X.last = t;
  const { sets, cast, M, P, ui, NB, TB } = X;
  const { nateN, nateD, avaL, avaH, tyler } = cast;
  const sh = SHOTS.find((s) => t < s.t1) || SHOTS[SHOTS.length - 1], u = clamp((t - sh.t0) / (sh.t1 - sh.t0)), k = t - sh.t0;
  const loc = sh.loc, set = SETOF[loc];
  for (const n in sets) sets[n].root.visible = n === set;
  X.labCrowd.group.visible = set === 'lab'; X.campCrowd.group.visible = set === 'campus';
  X.fries.visible = set === 'cafe';
  X.duvChest.mesh.visible = loc === 'dorm' && sh.id !== 'R1'; X.duvPeek.mesh.visible = sh.id === 'R1';
  // who is on which set
  const on = { nateN: loc === 'dorm' || loc === 'dormE' || loc === 'tv', tyler: set === 'dorm', avaL: loc === 'lab' || loc === 'avaRm', nateD: loc === 'lab' || loc === 'campus' || loc === 'cafe', avaH: loc === 'campus' || loc === 'cafe' };
  for (const n in cast) cast[n].root.visible = !!on[n];
  for (const p of Object.values(P)) p.visible = false;
  X.fryHand.visible = false; X.fryH.visible = false; X.glowN.intensity = 0; X.glowA.intensity = 0;
  for (const c of Object.values(cast)) { c.lipSync = null; c.motion.talk(0); c.motion.walk(0); c.motion.lookAt(null); c.motion.breath = 1; c.motion.breathRate = 1; }
  if (X.lastShot !== sh.id) { X.lastShot = sh.id; X.shotStart = t; }
  ui.hide(); X.osd.style.opacity = 0;
  const fu = studio.final?.uniforms; if (fu) { fu.uRewind && (fu.uRewind.value = 0); fu.uFlash && (fu.uFlash.value = 0); }

  // =====================================================================================================  DORM (night)
  if (loc === 'dorm' || loc === 'tv') {
    lookNight(studio, 0); sets.dorm.setLamp(0); if (sets.dorm.moon) sets.dorm.moon.intensity = 0.25;
    X.lie(nateN, NB, 0); X.lie(tyler, TB, 0); M.tyler.pose('lieRest'); face(tyler, 'm_sleepSmile');
    const mN = M.nateN, NH = head(nateN);
    if (sh.id === 'R1') {
      mN.pose('lieGrip'); face(nateN, t < 1.15 ? 'm_peek' : 'm_stunned');
      sets.dorm.clock.set('2:0' + (t < 1.1 ? '0' : String(Math.max(0, 9 - Math.floor((t - 1.1) * 14) % 10))), true);
    } else {
      mN.pose('phoneUp');
      const hR = handPos(nateN, 'R'), hL = handPos(nateN, 'L');
      studio.ambient.color.set('#cdd0e8'); studio.ambient.intensity = 0.74; if (studio.dusk) studio.dusk.key.color.set('#eef0ff'); if (studio.hemi) studio.hemi.color.set('#b8c0e8');   /* screen-lit: faces stay white */
      const pp = phoneAt(nateN, P.nPhone, 'R', NH, V(0, 0.1, 0));
      X.glowN.position.copy(pp.clone().lerp(NH, 0.45)); X.glowN.intensity = 0;   // screen flicker as reels change
      // thumb taps: tiny wrist pulses
      if (Math.floor(t * 2.6) !== X.tap) { X.tap = Math.floor(t * 2.6); mN.gesture({ elbow_R: [ACT.phoneUp.elbow_R[0] - 6, 0, 0] }, { hold: 0.08 }); }
      const laugh = sh.id === 'N2' || sh.id === 'RN';
      face(nateN, sh.id === 'N2' ? (k < 0.35 ? 'm_giggle' : 'm_laugh') : sh.id === 'RN' ? (k < 0.9 ? 'm_smile' : 'm_giggle') : sh.id === 'ME' ? (k < 1.4 ? 'm_smile' : 'm_happy')
        : sh.id === 'ME2' ? (k < 0.62 ? 'm_unimpressed' : 'm_mischief') : sh.id === 'CAT' ? (t < W('M08', 'slapping') + 0.1 ? 'm_curious' : 'm_xd') : 'm_smile');
      if (laugh || (sh.id === 'CAT' && t > W('M08', 'slapping'))) { mN.breath = 3; mN.breathRate = 5.5; }   // shoulders shake with the laugh
      sets.dorm.clock.set('3:0' + Math.min(9, Math.floor(t - 4.7) + 1), Math.floor(t * 2) % 2 === 0);
    }
    if (sh.id === 'TV') { mN.pose('phoneUp'); }
  }
  // =====================================================================================================  DORM (evening: the talk with Tyler)
  if (loc === 'dormE') {
    lookNight(studio, 1); sets.dorm.setLamp(1); if (sets.dorm.moon) sets.dorm.moon.intensity = 0.12;
    sets.dorm.clock.set('11:48', Math.floor(t * 2) % 2 === 0);
    sitAt(nateN, -1.5, 0.78, -3.3, PI / 2); sitAt(tyler, 1.9, 0.78, -3.3, -PI / 2);
    const mN = M.nateN, mT = M.tyler, NH = head(nateN), TH = head(tyler);
    mN.lookAt(TH); mT.lookAt(NH);
    const sitBase = { ...POSES.sit, shoulder_L: [-22, 0, 4], shoulder_R: [-22, 0, -4], elbow_L: [-52, 0, 0], elbow_R: [-52, 0, 0] };   // hands on the knees
    mN.pose(sitBase);
    mT.pose({ ...POSES.sit, ...ACT.crossArms, hip_L: POSES.sit.hip_L, hip_R: POSES.sit.hip_R, knee_L: POSES.sit.knee_L, knee_R: POSES.sit.knee_R, spine: [-4, 0, 0], head: [-4, 0, 4] });
    // Tyler
    const tyTalk = speaking(t, 'M13') || speaking(t, 'M15');
    if (tyTalk) { tyler.lipSync = env(t); mT.talk(0.55); }
    if (t >= W('M13', 'she') - 0.1 && t < E0('M13')) mT.pose({ ...POSES.sit, ...ACT.explain, hip_L: POSES.sit.hip_L, hip_R: POSES.sit.hip_R, knee_L: POSES.sit.knee_L, knee_R: POSES.sit.knee_R, spine: [6, 0, 0] });
    if (t >= W('M13', 'couple') && t < E0('M13') + 0.2) { const g = ikArms(tyler, 'tyPoint', { R: NH.clone().lerp(jp(tyler, 'shoulder_R'), 0.72).add(V(0, 0.05, 0)) }); mT.gesture({ ...g, elbow_R: [-8, 0, 0] }, { hold: dt * 1.5 }); }   // points at him
    if (t >= S0('M15') - 0.15 && t < E0('M15') + 0.6) mT.pose({ ...POSES.sit, hip_L: POSES.sit.hip_L, hip_R: POSES.sit.hip_R, knee_L: POSES.sit.knee_L, knee_R: POSES.sit.knee_R, spine: [16, 0, 0], chest: [8, 0, 0], head: [-6, 0, -8], shoulder_L: [-30, 0, 4], shoulder_R: [-30, 0, -4], elbow_L: [-60, 0, 0], elbow_R: [-60, 0, 0] });   // leans in: "every day?"
    face(tyler, t < S0('M13') ? 'm_unimpressed' : t < W('M13', 'she') ? 'm_deadpan' : t < E0('M13') ? 'm_skeptical' : t < S0('M15') ? 'm_unimpressed'
      : t < E0('M15') + 0.3 ? 'm_suspicious' : t < E0('M16') + 0.1 ? 'm_unimpressed' : t < 47.0 ? 'm_deadpan' : 'm_smug');
    // Nate
    const naTalk = speaking(t, 'M14') || speaking(t, 'M16', W('M16', 'very'));
    if (naTalk) { nateN.lipSync = env(t); mN.talk(0.45); }
    if (t >= S0('M14') && t < S0('M14') + 0.9) mN.gesture({ ...POSES.sit, ...ACT.shrug, hip_L: POSES.sit.hip_L, hip_R: POSES.sit.hip_R, knee_L: POSES.sit.knee_L, knee_R: POSES.sit.knee_R }, { hold: dt * 1.5 });
    if (t >= S0('M14') && t < E0('M14') + 0.2) mN.lookAt(V(-0.4, 1.2, -1.6));   // eyes away while he lies
    if (t >= S0('M16') - 0.1 && t < E0('M16')) { mN.lookAt(V(-0.2, 0.2, -2.2)); mN.breath = 2; mN.breathRate = 2.2; }
    face(nateN, t < S0('M13') ? 'm_neutral' : t < W('M13', 'couple') ? 'm_awkward' : t < S0('M14') ? 'm_nervous' : t < E0('M14') ? 'm_awkward'
      : t < S0('M15') ? 'm_neutral' : t < E0('M15') + 0.1 ? 'm_stunned' : t < W('M16', 'very') ? 'm_panic' : t < 46.7 ? 'm_nervous' : t < 47.0 ? 'm_surprised' : 'm_giggle');
    // the button: his phone buzzes on the bed -> he grabs it and can't hide the smile
    const tb = 46.62;
    if (t < tb + 0.42) { P.bedPhone.visible = true; P.bedPhone.position.set(-1.98, 0.76 + (t > tb && t < tb + 0.4 ? Math.abs(Math.sin(t * 60)) * 0.012 : 0), -2.85); P.bedPhone.userData.screen.material.color.set(t > tb ? '#dff0ff' : '#2a2f3e'); }
    if (t > tb + 0.3) {
      const near = NH.clone().add(V(0.42, -0.42, 0.05)), tgt = t < tb + 0.62 ? P.bedPhone.position.clone().add(V(0, 0.08, 0)) : near;
      const g = ikArms(nateN, 'grab', { L: tgt }); mN.gesture(g, { hold: dt * 1.5 });
      if (t > tb + 0.42) { phoneAt(nateN, P.dPhone, 'L', NH, V(0, 0.1, 0));  }
      if (t > tb + 0.55) mN.lookAt(handPos(nateN, 'L'));
    }
    if (t > tb) ui.note('sent a reel: "literally us pt. 41 😭"', t - tb);
  }
  // =====================================================================================================  AVA'S ROOM (sending reels back)
  if (loc === 'avaRm') {
    lookWarm(studio);
    sitAt(avaL, 80, 0.76, -1.4, 0);
    const mA = M.avaL, AH = head(avaL);
    mA.pose({ ...POSES.sit, head: [10, 0, 0] });
    const c = jp(avaL, 'chest').add(V(0, 0.2, 0.42));
    const g = ikArms(avaL, 'room', { R: c.clone().add(V(-0.06, 0, 0)), L: c.clone().add(V(0.06, -0.02, 0)) }); mA.gesture(g, { hold: dt * 1.5 });
    const pp = phoneAt(avaL, P.aPhone, 'R', AH, V(0.06, 0.1, 0));
    
    if (Math.floor(t * 3.1) !== X.tapA) { X.tapA = Math.floor(t * 3.1); mA.gesture({ elbow_R: [g.elbow_R[0] - 5, 0, 0] }, { hold: 0.07 }); }
    face(avaL, k < 0.5 ? 'g_mischief' : t < W('M06', 'day') ? 'g_laugh' : 'g_xd');
    mA.breath = 2.6; mA.breathRate = 5;   // giggling
    if (t > W('M06', 'day') && Math.floor(t / 0.2) !== X.kick) { X.kick = Math.floor(t / 0.2); const o = X.kick % 2; mA.gesture({ knee_L: [o ? 40 : 96, 0, 0], knee_R: [o ? 96 : 40, 0, 0] }, { hold: 0.2 }); }   // happy feet kicks
  }
  // =====================================================================================================  LAB (day)
  if (loc === 'lab') {
    lookDay(studio, false);
    const NS = sets.lab.marks.nateStool.p, AS = sets.lab.marks.avaStool.p;
    sitAt(nateD, NS.x, 1.25, NS.z, 0.18); sitAt(avaL, AS.x, 1.25, AS.z, -0.18);
    const mN = M.nateD, mA = M.avaL, NH = head(nateD), AH = head(avaL);
    const sitDesk = { ...POSES.sit, shoulder_L: [-48, 0, -14], shoulder_R: [-48, 0, 14], elbow_L: [-58, 0, 0], elbow_R: [-58, 0, 0] };   // forearms on the bench
    mN.pose({ ...sitDesk, head: [7, 0, 0] }); face(nateD, 'm_neutral');
    if (sh.id === 'L1') {
      const up = t >= W('M02', 'ava') + 0.05;
      mA.pose(up ? { ...sitDesk, spine: [2, 0, 0], head: [0, 0, 6] } : { ...sitDesk, spine: [16, 0, 0], chest: [10, 0, 0], head: [22, 0, 0] });   // eye to the microscope -> pops up
      if (up) mA.lookAt(studio.camera.position);
      face(avaL, up ? (t < W('M02', 'ava') + 0.45 ? 'g_smile' : 'g_happy') : 'g_curious');
      mN.lookAt(AH);
    }
    if (sh.id === 'L2') {
      const tp = W('M03', 'partner');
      mA.pose({ ...sitDesk, head: [2, 0, 4] }); mA.lookAt(NH); mN.lookAt(t < tp + 0.2 ? V(LAB - 0.9, 1.8, 0.2) : AH);
      if (t >= tp - 0.12 && !X.once.bump) { X.once.bump = 1; mA.gesture({ ...sitDesk, spine: [0, 0, 12], chest: [0, 0, 8], shoulder_R: [-20, 0, 40], elbow_R: [-90, 0, 0], head: [0, 0, -6] }, { hold: 0.28 }); mN.gesture({ ...sitDesk, spine: [0, 0, 10], chest: [0, 0, 6], head: [6, 0, 12] }, { hold: 0.22, at: mN.t + 0.08 }); }   // shoulder-bump -> he wobbles
      face(avaL, t < tp - 0.1 ? 'g_mischief' : t < tp + 0.35 ? 'g_teaseWink' : 'g_giggle'); face(nateD, t < tp + 0.1 ? 'm_neutral' : t < tp + 0.5 ? 'm_annoyed' : 'm_bashful');
    }
    if (sh.id === 'AV' || sh.id === 'NU') {
      // she leans into his space and holds the cat video up to his face
      sitAt(avaL, AS.x - 0.12, 1.25, AS.z, -0.55);
      mA.pose({ ...sitDesk, spine: [6, 0, -8], chest: [4, 0, -6], head: [0, 0, 8] });
      const toN = NH.clone().sub(AH).setY(0).normalize(), hold = AH.clone().add(toN.multiplyScalar(0.62)).add(V(0, -0.22, 0));
      const g = ikArms(avaL, 'show', { R: hold }); mA.gesture(g, { hold: dt * 1.5 });
      if (t >= W('M08', 'literally') && t < W('M08', 'literally') + 0.5) mA.gesture({ ...ACT.handsUp, shoulder_R: g.shoulder_R, elbow_R: g.elbow_R, spine: [0, 0, -12] }, { hold: dt * 1.5 });
      phoneAt(avaL, P.catPhone, 'R', NH.clone().add(V(0.05, 0.05, 0.25)), V(0, 0.2, 0)); X.ui.catFrame(X.catCv, t - S0('M08') + 0.6); X.catTex.needsUpdate = true;
      mA.lookAt(NH); mA.breath = 2.4; mA.breathRate = 4.5;
      face(avaL, t < W('M08', 'literally') ? 'g_laugh' : t < W('M08', 'us') + 0.3 ? 'g_xd' : 'g_happy');
      mN.lookAt(sh.id === 'NU' ? AH : P.catPhone.getWorldPosition(V())); mN.pose({ ...sitDesk, spine: [-4, 0, 0], head: [2, 0, 0] });
      face(nateD, sh.id === 'AV' ? 'm_unimpressed' : k < 0.5 ? 'm_deadpan' : 'm_unimpressed');
      if (sh.id === 'NU' && k > 0.7) mN.gesture({ chest: [-6, 0, 0], head: [-8, 0, 0] }, { hold: 0.3 });   // a slow exhale
    }
  }
  // =====================================================================================================  CAMPUS (day)
  if (loc === 'campus') {
    lookDay(studio, true);
    const mN = M.nateD, mA = M.avaH;
    if (sh.id === 'HD') {
      standAt(avaH, CAMP + 0.4, 8.5, -0.5 + sm(k / 0.32) * 0.5);   // spins in to show off the hoodie
      mA.pose({ ...ACT.stand, shoulder_L: [-30, 0, -16], shoulder_R: [-30, 0, 16], elbow_L: [-88, 0, 0], elbow_R: [-88, 0, 0], head: [-4, 0, 8], spine: [0, 0, 4] });   // sweater paws at the chin
      mA.lookAt(studio.camera.position); face(avaH, k < 0.3 ? 'g_smug' : 'g_happy');
      nateD.root.visible = false;
    }
    if (sh.id === 'MOM') {
      standAt(nateD, CAMP - 0.6, 6.0, 0.35); avaH.root.visible = false;
      mN.pose({ ...ACT.stand, shoulder_R: [-52, 0, 12], elbow_R: [-82, 0, 0], head: [16, 0, 0] });
      const NH = head(nateD); phoneAt(nateD, P.mPhone, 'R', NH, V(0, 0.1, 0));
      face(nateD, k < 0.55 ? 'm_neutral' : k < 1.45 ? 'm_stunned' : 'm_panic');
      if (k > 1.45 && k < 1.75) mN.gesture({ head: [-6, 0, 0], chest: [-6, 0, 0] }, { hold: 0.2 });    // the double take
      if (k > 1.45) { mN.breath = 2.2; mN.breathRate = 2.4; }
    }
    if (sh.id === 'CW' || sh.id === 'CN') {
      const t0 = SHOTS.find((s) => s.id === 'CW').t0, wk = Math.min(t, 28.9) - t0, z = 1.2 + wk * 1.12, walking = t < 28.9;
      standAt(nateD, CAMP - 0.45, z, 0); standAt(avaH, CAMP + 0.5, z + 0.1, 0);
      mN.walk(walking ? 1.12 : 0); mA.walk(walking ? 1.12 : 0);
      const NH = head(nateD), AH = head(avaH);
      if (!X.once.glare) { X.once.glare = 1; X.campCrowd.glareAt(V(0, 2.2, z + 1.5), t0 + 0.5, { speed: 0.06, jitter: 0.4, expr: 'smile' }); for (const p of X.campCrowd.people) if (!p.walk) p.glareExpr = ['ooh', 'smile', 'laugh', 'ooh'][p.idx % 4]; }
      for (const p of X.campCrowd.people) if (p.target) p.target.set(0, 2.2, z);   // heads follow the couple
      mN.pose({ ...ACT.stand, shoulder_L: [6, 0, 6], shoulder_R: [6, 0, -6] }); mA.pose({ ...ACT.stand, ...(t > 27 && t < 28.2 ? ACT.explain2 : {}), shoulder_R: [-12, 0, -4] });
      mA.lookAt(NH); if (t < 28.2) mA.talk(0.6);
      face(avaH, t < 28.2 ? (Math.floor(t * 1.4) % 2 ? 'g_talk' : 'g_happy') : 'g_smile');
      mN.lookAt(t < W('M09', 'thinks') ? AH : V(CAMP + (t < 28.1 ? -3 : 3), 2.2, z + 2)); face(nateD, t < W('M09', 'thinks') ? 'm_neutral' : t < W('M09', 'dating') ? 'm_awkward' : 'm_nervous');
      if (sh.id === 'CN') {
        // he stops and tells two staring kids "we're not" - flat, one hand chop
        standAt(nateD, CAMP - 0.45, z, -0.9); mN.lookAt(V(CAMP - 2.4, 2.1, z + 1.4));
        const tq0 = S0('M10'), tq1 = W('M10', 'you') - 0.05;
        if (t >= tq0 && t < tq1) { nateD.lipSync = env(t); mN.talk(0.4); }
        if (t >= tq0 + 0.05 && t < tq0 + 0.75) mN.gesture({ ...ACT.explain, elbow_R: [-58, 0, 0] }, { hold: dt * 1.5 });
        face(nateD, t < tq1 ? 'm_deadpan' : 'm_unimpressed');
        mA.lookAt(V(CAMP - 2.4, 2.1, z + 1.4)); face(avaH, t < tq1 + 0.3 ? 'g_smug' : 'g_teaseWink');
        if (t > tq1 + 0.2 && t < tq1 + 1.0) mA.gesture({ shoulder_R: [-60, 0, -70], elbow_R: [-70, 0, 0], head: [0, 0, 8] }, { hold: dt * 1.5 });   // little peace-sign shrug at them
      }
    }
  }
  // =====================================================================================================  CAFETERIA (day)
  if (loc === 'cafe') {
    lookDay(studio, false);
    const NS = sets.cafe.marks.mcSeat.p, AS = sets.cafe.marks.jackieSeat.p;
    sitAt(nateD, NS.x, 0.95, NS.z, 0.12); sitAt(avaH, AS.x - 0.15, 0.95, AS.z, -0.22);
    const mN = M.nateD, mA = M.avaH, NH = head(nateD), AH = head(avaH);
    const atTable = { ...POSES.sit, shoulder_L: [-52, 0, -12], shoulder_R: [-52, 0, 12], elbow_L: [-56, 0, 0], elbow_R: [-56, 0, 0] };
    mN.pose(atTable); mA.pose({ ...atTable, head: [0, 0, 5] });
    const fr = X.fries.position.clone().add(V(0, 0.24, 0)), mouth = faceSpot(avaH, 'mouth').add(V(0, -0.05, 0.12));
    // Ava: "we're so not" (lip-sync), dismissive flick, then steals fries on a loop: reach -> pinch -> to the mouth -> chew
    if (speaking(t, 'M11', S0('M11'), W('M11', 'not') + 0.6)) { avaH.lipSync = env(t); mA.talk(0.5); }
    if (t >= W('M11', 'not') - 0.05 && t < W('M11', 'not') + 0.4) mA.gesture({ ...ACT.explain2, shoulder_L: [-50, 0, 30], elbow_L: [-95, 0, 0], head: [0, 0, 12] }, { hold: dt * 1.5 });   // waves it off
    let hand = null; const ts = W('M11', 'while') + 0.05;
    for (const s0 of [ts, ts + 1.35]) { const q = t - s0; if (q >= 0 && q < 1.3) {
      hand = q < 0.38 ? handPos(avaH, 'R').lerp(fr, sm(q / 0.38) * 0.65 + 0.35 * sm(q / 0.3)) : q < 0.55 ? fr : fr.clone().lerp(mouth, sm((q - 0.55) / 0.35));
      if (q > 0.45 && q < 1.0) X.fryH.visible = true; } }
    if (hand) { const g = ikArms(avaH, 'fry', { R: hand }, { iters: 60 }); mA.gesture(g, { hold: dt * 1.5 }); }
    mA.lookAt(t < W('M11', 'says') ? NH : t < ts + 0.4 ? fr : NH);
    const chew = t > ts + 1.0;
    face(avaH, t < W('M11', 'so') ? 'g_smug' : t < W('M11', 'not') + 0.6 ? 'g_teaseWink' : t < ts + 0.9 ? 'g_mischief' : chew ? (Math.floor(t * 5) % 2 ? 'g_happy' : 'g_content') : 'g_smile');
    if (chew) avaH.lipSync = 0.25 + 0.25 * Math.sin(t * 22);
    // Nate: watches his fries disappear
    mN.lookAt(t < ts + 0.3 ? AH : t < ts + 1.1 ? X.fries.position : AH);
    face(nateD, t < ts ? 'm_unimpressed' : t < ts + 0.9 ? 'm_stunned' : 'm_grumpy');
    if (t > ts + 0.9) mN.gesture({ ...atTable, shoulder_R: [-60, 0, 20], elbow_R: [-72, 0, 0] }, { hold: dt * 1.5 });   // fork frozen mid-air
    // fries in the carton dwindle
    const taken = (t > ts + 0.5 ? 1 : 0) + (t > ts + 1.85 ? 1 : 0); X.fries.fries.forEach((f, i) => { f.visible = i >= taken; });
  }

  // =====================================================================================================  CAMERA
  const st = studio;
  const NH = on.nateN ? head(nateN) : on.nateD ? head(nateD) : V(), TH = head(tyler);
  switch (sh.id) {
    case 'R1': {   // hold on the peek, then the tape rewinds: fast reverse pull-up while the picture tears
      const NHp = head(nateN), r = clamp((t - 1.1) / 0.15);
      const pA = NHp.clone().add(V(-0.3, 2.15, 0.88)), pB = NHp.clone().add(V(-0.26, 2.0, 0.8)), pC = V(NB.x + 2.6, 5.8, NB.z + 5.6);
      const kk = t < 1.1 ? 0 : ryan(clamp((t - 1.1) / 1.15));
      const pos = (t < 1.1 ? pA.clone().lerp(pB, sm(t / 1.1)) : pB.clone().lerp(pC, kk));
      const tg = NHp.clone().add(V(0, 0.05, 0.08)).lerp(V(NB.x, 0.6, NB.z), kk);
      st.setCamera({ pos: pos.toArray(), target: tg.toArray(), fov: 30 + kk * 14, roll: -4.5 + kk * 10 });
      if (fu?.uRewind) fu.uRewind.value = r * (1 - clamp((t - 2.12) / 0.12));
      X.osd.style.opacity = t > 1.12 ? (Math.floor(t * 4) % 2 ? 1 : 0.8) : 0; X.osd.textContent = '◀◀ REWIND';
      if (fu?.uFlash && t > 2.12) fu.uFlash.value = 1 - clamp((t - 2.12) / 0.18);
      break; }
    case 'L1': { const AH = head(avaL); camMove(st, AH.clone().add(V(-0.75, 0.2, 3.1)), AH.clone().add(V(-0.6, 0.12, 2.55)), AH.clone().add(V(-0.1, -0.35, 0)), AH.clone().add(V(-0.08, -0.28, 0)), 30, u, { roll0: -2.5, roll1: -0.5 }); if (fu?.uFlash && k < 0.2) fu.uFlash.value = 1 - k / 0.2; break; }
    case 'L2': { const AH = head(avaL), mid = NH.clone().lerp(AH, 0.5); camMove(st, mid.clone().add(V(0.25, 0.45, 3.9)), mid.clone().add(V(0.12, 0.38, 3.3)), mid.clone().add(V(0, -0.38, 0)), mid.clone().add(V(0, -0.32, 0)), 34, u, { roll0: 1.5, roll1: 0 }); break; }
    case 'N1': { const c = V(-0.72, 1.12, -4.85); camMove(st, c.clone().add(V(0.14, 0.24, 0.95)), c.clone().add(V(0.08, 0.18, 0.62)), c, c, 28, u, { roll0: -2, roll1: -0.5 }); break; }
    case 'N2': { const s = -X.sideR; camMove(st, NH.clone().add(V(s * 0.75, 1.75, 2.0)), NH.clone().add(V(s * 0.6, 1.55, 1.7)), NH.clone().add(V(0, 0.25, 0.2)), NH.clone().add(V(0, 0.25, 0.18)), 34, u, { roll0: s * 6, roll1: s * 2 }); break; }   // top-down, slowly turning
    case 'TV': X.ui.tv(k, 1 + accel(u) * 0.07); st.setCamera({ pos: [0, 3, 3], target: [0, 1, -3], fov: 40 }); break;
    case 'HD': { const AH = head(avaH); camMove(st, AH.clone().add(V(0.6, -1.2, 4.2)), AH.clone().add(V(0.45, -1.0, 3.4)), AH.clone().add(V(0, -0.5, 0)), AH.clone().add(V(0, -0.4, 0)), 32, u, { roll0: 4, roll1: 1 }); break; }
    case 'MOM': { const p0 = NH.clone().add(V(0.55, 0.02, 2.4)), p1 = NH.clone().add(V(0.42, 0.0, 1.95)); const tg0 = offTarget(p0, NH, 0.42, 30), tg1 = offTarget(p1, NH, 0.42, 30);
      camMove(st, p0, p1, tg0, tg1, 30, u, { roll0: 1, roll1: 2.5 }); X.ui.phone('mom', k, { x: -40, dimOn: 0.25 }); break; }
    case 'RN': { const s = -X.sideR, p0 = NH.clone().add(V(s * 1.2, 1.75, 2.5)), p1 = NH.clone().add(V(s * 1.05, 1.6, 2.2)); camMove(st, p0, p1, offTarget(p0, NH, 0.4, 32), offTarget(p1, NH, 0.4, 32), 32, u, { roll0: -1.5, roll1: -3 });
      X.ui.phone('reels', t - S0('M06') + 0.1, { x: -40, dimOn: 0.3 }); break; }
    case 'RA': { const AH = head(avaL), p0 = AH.clone().add(V(-0.5, -0.05, 2.3)), p1 = AH.clone().add(V(-0.38, -0.04, 1.9)); camMove(st, p0, p1, offTarget(p0, AH.clone().add(V(0, -0.14, 0)), -0.38, 30), offTarget(p1, AH.clone().add(V(0, -0.1, 0)), -0.38, 30), 30, u, { roll0: 2, roll1: 3.5 });
      X.ui.phone('reels', t - S0('M06') + 0.1, { x: 52, dimOn: 0.0, enter: 0.01 }); break; }
    case 'ME': { const s = -X.sideR, p0 = NH.clone().add(V(s * 1.2, 1.8, 2.5)), p1 = NH.clone().add(V(s * 1.1, 1.7, 2.3)); camMove(st, p0, p1, offTarget(p0, NH, 0.3, 34), offTarget(p1, NH, 0.3, 34), 34, u, { roll0: 1, roll1: 0 }); X.ui.phone('memes', k, { dimOn: 0.5 }); break; }
    case 'ME2': { const s = -X.sideR; camMove(st, NH.clone().add(V(s * 0.45, 1.3, 1.15)), NH.clone().add(V(s * 0.38, 1.15, 1.0)), NH.clone().add(V(0, 0.02, 0.05)), NH.clone().add(V(0, 0.02, 0.05)), 30, u, { roll0: s * 4, roll1: s * 6 }); break; }
    case 'CAT': { const s = -X.sideR, p0 = NH.clone().add(V(s * 1.2, 1.75, 2.5)); camMove(st, p0, p0.clone().add(V(-0.15, -0.05, -0.05)), offTarget(p0, NH, 0.42, 32), offTarget(p0, NH, 0.42, 32), 32, u, { roll0: -1, roll1: -2 }); X.ui.phone('cat', k, { x: -40, dimOn: 0.3 }); break; }
    case 'AV': { nateD.root.visible = false; const eye = NH.clone().add(V(0.05, 0.05, 0.25)), AH = head(avaL); camMove(st, eye, eye.clone().lerp(AH, 0.18), AH.clone().add(V(0, -0.22, 0)), AH.clone().add(V(0, -0.15, 0)), 34, u, { roll0: -3, roll1: 1, shake: 0.012, t }); break; }   // his POV: she shoves the phone in his face
    case 'NU': { const p0 = NH.clone().add(V(1.05, -0.02, 1.75)), p1 = NH.clone().add(V(0.85, -0.02, 1.4)); camMove(st, p0, p1, NH.clone().add(V(0, -0.1, 0)), NH.clone().add(V(0, -0.08, 0)), 30, u, { roll0: 0, roll1: -2 }); break; }
    case 'CW': { const AH = head(avaH), mid = NH.clone().lerp(AH, 0.5); const snap = t > W('M09', 'dating') ? sm((t - W('M09', 'dating')) / 0.18) : 0;
      const pos = mid.clone().add(V(0.4, -0.75, 4.4 - snap * 1.2)); st.setCamera({ pos: pos.toArray(), target: mid.clone().add(V(0, -0.25, 0)).toArray(), fov: 40 - snap * 6, roll: -1.5 + u * 2.5 }); break; }   // tracking backwards ahead of them; snap-in on "dating"
    case 'CN': { const p0 = V(CAMP - 4.6, 3.55, 7.6), p1 = V(CAMP - 4.2, 3.45, 7.1); camMove(st, p0, p1, NH.clone().add(V(0.25, -0.4, 0)), NH.clone().add(V(0.2, -0.3, 0)), 32, u, { roll0: 1.5, roll1: 0 }); break; }   // over the kids' shoulders
    case 'FA': { const AH = head(avaH); camMove(st, AH.clone().add(V(-1.15, 0.08, 2.0)), AH.clone().add(V(-0.95, 0.05, 1.65)), AH.clone().add(V(0, -0.12, 0)), AH.clone().add(V(0, -0.1, 0)), 30, u, { roll0: -1.5, roll1: 1 }); break; }
    case 'FI': { const f = X.fries.position.clone().add(V(0, 0.15, 0)); camMove(st, f.clone().add(V(0.55, 0.85, 0.95)), f.clone().add(V(0.42, 0.68, 0.75)), f, f.clone().add(V(0.1, 0.12, 0)), 32, u, { roll0: -4, roll1: -2 }); break; }   // detail insert: the steal
    case 'F2': { const AH = head(avaH), mid = NH.clone().lerp(AH, 0.5); camMove(st, mid.clone().add(V(0.1, 0.15, 3.4)), mid.clone().add(V(0.05, 0.1, 2.85)), mid.clone().add(V(0, -0.32, 0)), mid.clone().add(V(0, -0.28, 0)), 32, u, { roll0: 1, roll1: -0.5 }); break; }
    case 'TY': camMove(st, TH.clone().add(V(-3.4, -0.15, 0.95)), TH.clone().add(V(-1.15, -0.05, 0.28)), TH.clone().add(V(0, -0.3, 0)), TH.clone().add(V(0, -0.05, 0)), 34, u, { ease: ryan, fov1: 28, roll0: 0, roll1: 2 }); break;   // the Ryan push
    case 'T1': { const p0 = NH.clone().add(V(-0.85, 0.45, 1.3)), p1 = NH.clone().add(V(-0.7, 0.4, 1.15)); camMove(st, p0, p1, TH.clone().add(V(0, -0.25, 0)), TH.clone().add(V(0, -0.15, 0)), 32, u, { roll0: -1, roll1: 0.5 }); break; }   // over Nate's shoulder
    case 'N3': case 'N4': { const d0 = sh.id === 'N4' ? 1.75 : 2.1; camMove(st, NH.clone().add(V(d0, 0.0, 0.55)), NH.clone().add(V(d0 - 0.4, -0.02, 0.42)), NH.clone().add(V(0, -0.1, 0)), NH.clone().add(V(0, -0.06, 0)), 30, u, { roll0: sh.id === 'N4' ? -1 : 1, roll1: sh.id === 'N4' ? -3.5 : 0 }); break; }
    case 'T2': camMove(st, TH.clone().add(V(-2.0, -0.04, 0.5)), TH.clone().add(V(-1.45, -0.03, 0.36)), TH.clone().add(V(0, -0.1, 0)), TH.clone().add(V(0, -0.06, 0)), 30, u, { roll0: 1.5, roll1: 3 }); break;
    case 'BT': { const mid = NH.clone().lerp(TH, 0.5); camMove(st, mid.clone().add(V(0, 0.55, 4.6)), mid.clone().add(V(0, 0.45, 4.0)), mid.clone().add(V(0, -0.45, 0)), mid.clone().add(V(0, -0.4, 0)), 38, u, { roll0: 0, roll1: -1.5 }); break; }
  }
  X.campCrowd.setCamera(st.camera.position);
  // whips on location changes (short, signed by screen direction); flash already handles the rewind -> lab cut
  let whip = 0; const i = SHOTS.indexOf(sh), prev = SHOTS[i - 1], nx = SHOTS[i + 1];
  const locChange = (A, B) => A && B && SETOF[A.loc] !== SETOF[B.loc] && A.id !== 'R1';
  if (locChange(prev, sh) && k < 0.14) whip = (1 - k / 0.14) * 0.18 * (i % 2 ? 1 : -1);
  if (locChange(sh, nx) && sh.t1 - t < 0.1) whip = -(1 - (sh.t1 - t) / 0.1) * 0.18 * (i % 2 ? -1 : 1);
  if (fu?.uWhip) fu.uWhip.value = whip;

  // captions (chunked like the reference); hidden while a phone screen carries the text
  let txt = ''; for (const l of TM.lines) for (const c of l.chunks) if (t >= c.start && t < c.end + 0.12) txt = c.text;
  X.cap.textContent = txt.replace(/["“”]/g, '');

  for (let w = 0; w < (a.warm || 1); w++) { sets[set].update(t); X.labCrowd.update(t); X.campCrowd.update(t); st.render(w ? 0 : dt); }
}
