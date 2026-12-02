// HOOK - "What If You Felt Everything Your Crush Felt? (2 AM Hands)"  (2026-11-26)
// Directed with the grammar measured from the user's reference at 24 fps (see DIRECTION_RULES.md "Reference study"):
//   cut on narration phrases, every shot moves (push-ins, slight roll, accelerating into the cut), detail inserts
//   (clock, hands on the sheet, lamp switch, deadbolt), a movie-style establishing wide, whips only between locations,
//   snappy acting with never-frozen holds (motion.js), live cloth blanket (cloth.js), IK hands (ik.js).
// Render: node tools/render_scene.mjs src/episodes/hands_hook.js <out.mp4> --sec 59.4 --fps 24 --look ref
import * as THREE from 'three';
import TM from './hands_timing.js';
import { buildDorm, buildAvaRoom } from '../env/dorm.js';
import { motion } from '../motion.js';
import { Cloth, bodyColliders } from '../fx/cloth.js';
import { reach, handPos } from '../ik.js';
import { POSES } from '../rig.js';
import { toonMat, canvasTex } from '../toon.js';

const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
const PI = Math.PI, clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const sm = (x) => { x = clamp(x); return x * x * (3 - 2 * x); };
const accel = (u) => 0.62 * u + 0.38 * u * u;                       // reference: camera moves speed up into the cut
const LN = Object.fromEntries(TM.lines.map((l) => [l.id, l]));
const norm = (s) => s.toLowerCase().replace(/[^a-z0-9']/g, '');
function W(id, w, n = 0) { const l = LN[id]; let k = 0; for (const x of l.words) if (norm(x.w).startsWith(norm(w))) { if (k++ === n) return x.s; } return l.start; }
const S0 = (id) => LN[id].start, E0 = (id) => LN[id].end;
export const TOTAL = TM.duration;

// ------------------------------------------------------------------ shot list (t0 = cut time)
const SHOTS = [
  ['A', 0], ['B', S0('H02') - 0.12], ['C', S0('H03') - 0.1], ['D', W('H03', "you're") - 0.08], ['E', S0('H04') - 0.1],
  ['F', S0('H05') - 0.1], ['G', S0('H06') - 0.12], ['H', S0('H07') - 0.08], ['I', S0('H08') - 0.08], ['J', S0('H09') - 0.12],
  ['K', S0('H10') - 0.1], ['L', S0('H11') - 0.12], ['M', S0('H12') - 0.1], ['M2', W('H12', 'door') - 0.1], ['N', S0('H13') - 0.1],
  ['O', S0('H14') - 0.15], ['P', S0('H15') - 0.12], ['Q1', S0('H16') - 0.1], ['Q2', W('H16', 'really') - 0.08], ['R', S0('H17') - 0.12],
  ['S', S0('H18') - 0.1], ['T', S0('H19') - 0.08], ['U', S0('H20') - 0.08], ['V', E0('H20') + 0.12],
].map(([id, t0], i, a) => ({ id, t0: Math.max(0, t0) }));
SHOTS.forEach((s, i) => { s.t1 = i + 1 < SHOTS.length ? SHOTS[i + 1].t0 : TOTAL; });
const AVA_SHOTS = new Set(['A', 'G', 'I', 'P', 'Q2']);
const WHIPS = new Set(['B', 'G', 'H', 'I', 'J', 'P', 'Q1', 'Q2', 'R']);   // location changes only

// ------------------------------------------------------------------ build
let X = null;
function build(studio) {
  studio.clear(); if (studio.bg) studio.bg.visible = false;
  const dorm = buildDorm(0), avaRm = buildAvaRoom(80);
  studio.scene.add(dorm.root, avaRm.root); dorm.root.visible = avaRm.root.visible = true;
  // cast
  const nate = studio.add('mc2NoHat', { id: 'nate' });
  const tyler = studio.add('tanner', { id: 'tyler', colors: { hair: '#2a2024', top: '#5a6a86', topDark: '#465570', print: '', pants: '#3a3f4e', shoe: '#1d1d24' },
    face: { anim: true, eyeR: 0.085, browLen: 0.15, browY: 0.1, eyeType: 'dot' } });
  const ava = studio.add('girl', { id: 'ava', colors: { hair: '#2e2346', top: '#f0b8cc', skirt: '#d88aa8', pants: '#d88aa8' } });
  const chloe = studio.add('girl', { id: 'chloe', hair: 'ponytail', colors: { hair: '#3a2a26', top: '#2a2636', skirt: '#1e1c28', pants: '#1e1c28' } });
  for (const c of [nate, tyler, ava, chloe]) { c.anim = null; c.autoBlink = false; }
  const M = { nate: motion(nate), tyler: motion(tyler), ava: motion(ava), chloe: motion(chloe) };
  // beds: Nate (x -2.4) and Tyler (x 2.8), center z -3.95, mattress top 0.725, head toward -z
  const NB = { x: -2.4, z: -3.95 }, TB = { x: 2.8, z: -3.95 };
  const lie = (ch, B, a /* 0 lying .. 1 sitting */) => {
    const Lg = ch.p.thigh + ch.p.shin + ch.p.ankleH, H = V(B.x, 0.95, B.z + 2.05 - Lg), ang = -PI / 2 * (1 - a);
    const root = H.clone().add(V(0, -Lg * Math.cos(ang), -Lg * Math.sin(ang)));
    ch.root.position.set(root.x, root.y, root.z); ch.rootY = root.y; ch.root.rotation.set(ang, 0, 0);
  };
  lie(nate, NB, 0); lie(tyler, TB, 0);
  M.nate.pose('lieRest', { snap: true }); M.tyler.pose('lieRest', { snap: true });
  // Ava on the foot edge of her bed (her room at x = 80), facing +z
  const avaSeat = 0.76, aLg = ava.p.thigh + ava.p.shin + ava.p.ankleH;
  ava.root.position.set(80, avaSeat - aLg, -1.4);   // hips on the foot edge of the mattress, thighs over the edge ava.rootY = avaSeat - aLg;
  M.ava.pose({ ...POSES.sit, shoulder_L: [-16, 0, 6], shoulder_R: [-16, 0, -6], elbow_L: [-40, 0, 0], elbow_R: [-40, 0, 0], head: [4, 0, 0] }, { snap: true });
  chloe.root.position.set(80, 0, -2.0); chloe.rootY = 0;
  M.chloe.pose({ spine: [6, 0, 0], chest: [4, 0, 0], head: [14, 0, 0], shoulder_L: [-40, 0, 10], shoulder_R: [-40, 0, -10], elbow_L: [-40, 0, 0], elbow_R: [-40, 0, 0] }, { snap: true });
  for (const k in M) M[k].update(1 / 24);
  // live duvet on Nate's bed
  const duvetTex = canvasTex(512, 512, (ctx, w, h) => {
    ctx.fillStyle = '#26306e'; ctx.fillRect(0, 0, w, h); ctx.strokeStyle = 'rgba(15,20,60,0.35)'; ctx.lineWidth = 3;
    for (let i = 1; i < 6; i++) { ctx.beginPath(); ctx.moveTo(0, i * h / 6); ctx.lineTo(w, i * h / 6); ctx.stroke(); }
    ctx.fillStyle = '#e2a53a'; ctx.fillRect(0, h * 0.055, w, h * 0.05); ctx.fillStyle = '#1d2659'; ctx.fillRect(0, 0, w, h * 0.03);
  });
  const cloth = new Cloth({ nx: 30, nz: 40, w: 2.3, l: 3.05, origin: V(NB.x, 1.75, NB.z - 0.85), thick: 0.1, mat: toonMat('#ffffff', { map: duvetTex, side: THREE.DoubleSide, soft: true }) });
  const bedCol = [
    { type: 'box', min: V(NB.x - 0.8, 0.375, NB.z - 2.15), max: V(NB.x + 0.8, 0.725, NB.z + 2.15) },
    { type: 'box', min: V(NB.x - 0.9, 0, NB.z - 2.25), max: V(NB.x + 0.9, 0.4, NB.z + 2.25) },
    { type: 'box', min: V(NB.x - 0.55, 0.73, NB.z - 2.05), max: V(NB.x + 0.55, 0.93, NB.z - 1.45) }];
  cloth.colliders = [...bodyColliders(nate, 0.02), ...bedCol];
  cloth.settle(360); studio.scene.add(cloth.mesh);
  // caption overlay (burned in), reference style: chunked words, bold white + dark outline, lower third
  let cap = document.getElementById('cap'); if (!cap) { cap = document.createElement('div'); cap.id = 'cap'; document.body.appendChild(cap); }
  cap.style.cssText = 'position:fixed;left:0;right:0;bottom:7%;text-align:center;z-index:200;font:700 5.2vh Fredoka,sans-serif;color:#fff;-webkit-text-stroke:0.9vh #11142a;paint-order:stroke fill;letter-spacing:0.02em';
  X = { studio, dorm, avaRm, nate, tyler, ava, chloe, M, NB, TB, lie, cloth, bedCol, cap, last: 0, expr: {}, ik: {} };
}

// ------------------------------------------------------------------ helpers
const head = (ch) => { ch.root.updateMatrixWorld(true); return ch.J.head.localToWorld(V(0, ch.p.headR * 0.92, 0)); };   // head CENTRE (works lying too)
const jp = (ch, j) => { const p = V(); ch.J[j].getWorldPosition(p); return p; };
const face = (ch, e) => { if (X.expr[ch.root.uuid] !== e) { X.expr[ch.root.uuid] = e; ch.setExpression(e); } };
function camMove(studio, p0, p1, t0, t1, fov, u, { ease = accel, roll0 = 0, roll1 = 0, shake = 0, t = 0 } = {}) {
  const k = ease(u), pos = p0.clone().lerp(p1, k), tgt = t0.clone().lerp(t1, k);
  if (shake) { pos.x += Math.sin(t * 13.1) * shake; pos.y += Math.sin(t * 17.3 + 1) * shake * 0.7; }
  studio.setCamera({ pos: pos.toArray(), target: tgt.toArray(), fov, roll: roll0 + (roll1 - roll0) * k });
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
// cloth pins: middle of the top edge follows a target curve fn(u) (u 0..1 across the pinned span)
function pinMiddle(cloth, a, b, fn) { cloth.unpinAll(); const n = cloth.nx; for (let i = Math.round(a * (n - 1)); i <= Math.round(b * (n - 1)); i++) { const u = (i / (n - 1) - a) / (b - a); cloth.pins.set(i, () => fn(u)); } }

// ------------------------------------------------------------------ per frame
export default async function (studio, a = {}) {
  const t = a.t || 0;
  if (!X || (a.frame === 0 && X.last > t)) build(studio);
  const dt = Math.max(0, Math.min(0.1, t - X.last)) || 1 / 24; X.last = t;
  const { nate, tyler, ava, chloe, M, NB, TB, cloth, dorm, avaRm } = X;
  const sh = SHOTS.find((s) => t < s.t1) || SHOTS[SHOTS.length - 1], u = clamp((t - sh.t0) / (sh.t1 - sh.t0));
  const inAva = AVA_SHOTS.has(sh.id);
  dorm.root.visible = !inAva; cloth.mesh.visible = !inAva; avaRm.root.visible = inAva; chloe.J.head.visible = false;   // the stranger never shows a face in the hook
  nate.root.visible = tyler.root.visible = !inAva; ava.root.visible = inAva; chloe.root.visible = inAva && t > W('H06', 'warm') - 0.9;

  // ================= NATE: acting timeline
  const tSnap = W('H04', 'snap'), tSit = S0('H12') + 0.1, tFlop = E0('H19') + 0.05, tLamp = W('H11', 'light');
  let sitA = 0;
  if (t >= tSit) sitA = sm((t - tSit) / 0.32);
  if (t >= tFlop) sitA = 1 - sm((t - tFlop) / 0.35);
  X.lie(nate, NB, sitA);
  const mN = M.nate;
  mN.breath = 1; mN.breathRate = 1; mN.talk(0);
  if (t < tSnap) mN.pose('lieRest');
  else if (t < S0('H11')) mN.pose('lieGrip');
  else if (t < tSit) mN.pose('lieGrip');
  else if (t < tFlop) mN.pose('sitUpBed');
  else mN.pose('lieGrip');
  if (t > S0('H09') && t < E0('H10') + 0.4) { mN.breath = 3.2; mN.breathRate = 2.6; }          // breathing hard
  if (t > S0('H06') && t < S0('H09')) { mN.breath = 1.8; mN.breathRate = 1.6; }
  // flinches on "shoulders" / "back" / "pressing" (snap, 0.3 s)
  for (const w of [['H07', 'shoulders'], ['H07', 'back'], ['H08', 'pressing']]) { const tw = W(...w); if (t >= tw && t < tw + dt * 1.5 && !X['fl' + tw]) { X['fl' + tw] = 1; mN.gesture({ chest: [-10, 0, 0], head: [-12, 0, 6], hip_L: [-14, 0, 0], hip_R: [-14, 0, 0], knee_L: [22, 0, 0], knee_R: [22, 0, 0] }, { hold: 0.32 }); } }
  // lamp reach (left hand, IK) during shot L
  if (sh.id === 'L' && !X.ik.lamp) { const pose = JSON.parse(JSON.stringify(mN.base)); reach(nate, 'L', V(-1.0, 1.12, -5.05), pose); X.ik.lamp = { shoulder_L: pose.shoulder_L, elbow_L: pose.elbow_L }; }
  if (X.ik.lamp && t >= S0('H11') + 0.05 && t < tSit) mN.gesture(X.ik.lamp, { hold: dt * 1.2 });
  // head looks: around the room when he sits up, to Tyler on H17-H19
  if (t >= tSit && t < W('H12', 'door')) mN.lookAt(t < tSit + 0.75 ? V(-7, 2.5, 2.5) : V(6, 2.5, 0.5));
  else if (t >= W('H12', 'door') && t < S0('H13') + 0.2) mN.lookAt(V(-7.8, 2.9, 1.7));
  else if (t >= W('H17', 'sits') - 0.2 && t < tFlop) mN.lookAt(head(tyler));
  else mN.lookAt(null);
  if (t >= S0('H19') && t < E0('H19')) mN.talk(0.6);
  // Nate face
  const nf = t < tSnap ? 'm_sleepSmile' : t < S0('H05') + 0.25 ? 'm_shocked' : t < S0('H06') ? 'm_nervous' : t < W('H06', 'warm') ? 'm_awkward'
    : t < S0('H08') ? 'm_flustered' : t < S0('H09') ? 'm_embarrassed' : t < S0('H11') ? 'm_ache' : t < tSit ? 'm_worried'
    : t < W('H12', 'door') ? 'm_scared' : t < S0('H13') ? 'm_suspicious' : t < S0('H14') ? 'm_awkward' : t < W('H14', 'not') ? 'm_neutral'
    : t < S0('H15') ? 'm_stunned' : t < W('H16', 'really') ? 'm_annoyed' : t < S0('H17') ? 'm_irritated' : t < S0('H18') ? 'm_awkward'
    : t < S0('H19') ? 'm_nervous' : t < tFlop ? 'm_embarrassed' : 'm_peek';
  face(nate, nf);
  nate.lipSync = (t >= S0('H19') && t < E0('H19')) ? (TM.envelope[Math.round(t * 24)] || 0) : null;

  // ================= TYLER
  const tTy = W('H17', 'sits');
  X.lie(tyler, TB, t >= tTy ? sm((t - tTy) / 0.38) : 0);
  M.tyler.pose(t >= tTy ? { ...POSES.idle, hip_L: [-88, 0, 4], hip_R: [-88, 0, -4], spine: [4, 0, 0], shoulder_L: [-6, 0, 8], shoulder_R: [-26, 0, -10], elbow_R: [-55, 0, 0], head: [-4, 0, 6] } : 'lieRest');
  M.tyler.lookAt(t >= tTy + 0.3 ? head(nate) : null);
  const talkingTy = (t >= S0('H18') && t < E0('H18')) || (t >= S0('H20') && t < E0('H20'));
  M.tyler.talk(talkingTy ? 0.5 : 0);
  tyler.lipSync = talkingTy ? (TM.envelope[Math.round(t * 24)] || 0) : null;
  face(tyler, t < tTy ? 'm_sleepy' : t < S0('H18') ? 'm_sleepy' : t < S0('H20') ? 'm_unimpressed' : t < W('H20', 'noises') ? 'm_suspicious' : 'm_unimpressed');

  // ================= AVA + CHLOE (Ava's room)
  const tHands = W('H06', 'warm') - 0.4;
  // the massage beats: face-only, melting (suspicious on purpose - the hook never says it's just a massage)
  const press = Math.max(0, Math.sin(t * 2.2 * 2));
  face(ava, t < W('H01', 'feels') ? 'g_smile' : t < tHands ? 'g_sweet' : press > 0.72 ? 'g_bliss3' : press > 0.3 ? 'g_bliss' : 'g_bliss2');   // each press: smile -> lips part -> mouth opens, brows lift (eased by the face engine)
  M.ava.lookAt(t < tHands ? studio.camera.position.clone() : null);
  if (chloe.root.visible) {
    // massage: Chloe's hands on Ava's shoulders, slow pressing circles (IK each frame, warm-started)
    const pose = X.ik.chloe || JSON.parse(JSON.stringify(M.chloe.base));
    const ph = t * 2.2;
    for (const s of ['L', 'R']) {
      const sg = s === 'L' ? 1 : -1, sp = jp(ava, 'shoulder_' + s);
      const tgt = sp.add(V(sg * 0.15 + Math.sin(ph + (s === 'L' ? 0 : PI)) * 0.03, 0.1 - Math.max(0, Math.sin(ph * 2)) * 0.035, 0.07 + Math.cos(ph) * 0.03));   // outer top of the shoulder: visible from the front beside her hair   // fingers over the FRONT of the shoulder (reads from the front, over her hair)
      if (t < tHands + 0.5) tgt.add(V(0, (1 - sm((t - tHands) / 0.5)) * 0.6, -0.3 * (1 - sm((t - tHands) / 0.5))));   // hands come down onto her
      reach(chloe, s, tgt, pose, { iters: X.ik.chloe ? 40 : 200 });
    }
    X.ik.chloe = pose; M.chloe.gesture({ shoulder_L: pose.shoulder_L, elbow_L: pose.elbow_L, shoulder_R: pose.shoulder_R, elbow_R: pose.elbow_R }, { hold: dt * 1.5 });
    M.ava.pose({ ...POSES.sit, shoulder_L: [-16, 0, 6], shoulder_R: [-16, 0, -6], elbow_L: [-40, 0, 0], elbow_R: [-40, 0, 0], head: [-3 - Math.max(0, Math.sin(ph * 2)) * 4, 0, 9 + Math.sin(ph) * 3], chest: [-2 - Math.max(0, Math.sin(ph * 2)) * 2, 0, 0] });   // head tips back on each press
  }

  // ================= props: clock colon blink, lamp
  dorm.clock.set('2:00', Math.floor(t * 2) % 2 === 0);
  const lampOn = t >= tLamp ? 1 : 0; dorm.setLamp(lampOn); if (dorm.moon) dorm.moon.intensity = 0.25;
  if (inAva) lookWarm(studio); else lookNight(studio, lampOn);

  // ================= cloth: live sim with the current body
  if (!inAva || t < 1) {
    const hL = handPos(nate, 'L'), hR = handPos(nate, 'R'), hc = head(nate);
    if (t >= tSnap && t < S0('H11')) {
      const grip = t >= W('H10', 'grab') ? sm((t - W('H10', 'grab')) / 0.2) : 0;    // "you grab the sheets": edge yanked up into the fists
      pinMiddle(cloth, 0.3, 0.7, (q) => { const p = hR.clone().lerp(hL, q); p.y += 0.05 + grip * 0.12 - Math.sin(q * PI) * 0.03; p.z += 0.08 - grip * 0.12; return p; });
    } else if (t >= tFlop + 0.15) {
      const k = sm((t - tFlop - 0.15) / 0.5);                                         // pulls it over his nose
      // over the NOSE: an arc across the lower face (toward the chin = +z while lying), never past the eyes
      /* over the NOSE: pins ride ON the head collider surface (never inside it -> no pin/collider fight), on a slice just
         chin-side of the eyes; the pinned span length matches the arc length so the constraints are never over-stretched */
      const hs = new THREE.Vector3(); nate.J.head.getWorldScale(hs);
      const Rs = nate.p.headR * hs.x * 1.02 + 0.02 + cloth.thick * 0.6 + 0.025, dz = 0.22, Rr = Math.sqrt(Rs * Rs - dz * dz), A = 1.45;
      const fr = Math.min(0.9, (2 * A * Rr) / 2.3), a0 = 0.5 - fr / 2, a1 = 0.5 + fr / 2;
      pinMiddle(cloth, a0, a1, (q) => { const ang = (q - 0.5) * 2 * A, tgt = V(hc.x + Math.sin(ang) * Rr, hc.y + Math.cos(ang) * Rr, hc.z + dz), src = hR.clone().lerp(hL, q).add(V(0, 0.05, 0.08)); return src.lerp(tgt, k); });
    } else cloth.unpinAll();
    cloth.colliders = [...bodyColliders(nate, 0.02), ...X.bedCol];
    const n = Math.max(3, Math.round(dt * 72)); for (let k = 0; k < n; k++) cloth.step(1 / 72, 12, t);
    cloth.update();
  }

  // ================= camera
  const NH = head(nate), TH = head(tyler), AH = head(ava);
  const st = { t };
  switch (sh.id) {
    case 'A': camMove(studio, AH.clone().add(V(0.45, -0.12, 2.7)), AH.clone().add(V(0.32, -0.1, 2.25)), AH.clone().add(V(0, -0.15, 0)), AH.clone().add(V(0, -0.14, 0)), 30, u, { roll0: -1.2, roll1: 0 }); break;
    case 'B': camMove(studio, V(1.2, 6.2, 6.6), V(0.8, 5.1, 5.6), V(-0.6, 0.6, -3.6), V(-0.8, 0.9, -3.6), 44, u, { ease: sm, roll0: 1.2, roll1: 0 }); break;   // establishing
    case 'C': { const c = V(-0.72, 1.12, -4.85); camMove(studio, c.clone().add(V(0.12, 0.28, 1.05)), c.clone().add(V(0.08, 0.2, 0.72)), c, c, 28, u, { roll0: -2, roll1: -0.5 }); break; }
    case 'D': camMove(studio, NH.clone().add(V(0.5, 2.7, 1.25)), NH.clone().add(V(0.38, 2.35, 1.05)), NH.clone().add(V(0, 0, 0.1)), NH.clone().add(V(0, 0, 0.08)), 32, u, { roll0: 4, roll1: 2.5 }); break;
    case 'E': { const ks = sm((t - tSnap) / 0.22); const p = NH.clone().add(V(0.18, 2.55 - ks * 0.6, 1.0 - ks * 0.22)); studio.setCamera({ pos: p.toArray(), target: NH.clone().add(V(0, 0, 0.05)).toArray(), fov: 30, roll: 1 }); break; }   // snap-zoom on "snap"
    case 'F': camMove(studio, NH.clone().add(V(1.45, 2.0, 0.9)), NH.clone().add(V(1.2, 1.75, 0.75)), NH, NH, 30, u, { roll0: -3, roll1: -1.5 }); break;
    case 'G': case 'Q2': case 'I': case 'P': {   // face only: tight close-up, slow push, slight roll - nothing else in frame
      const sd = sh.id === 'G' || sh.id === 'P' ? 1 : -1, d0 = sh.id === 'P' ? 1.75 : 1.95;
      camMove(studio, AH.clone().add(V(sd * 0.32, 0.16, d0)), AH.clone().add(V(sd * 0.24, 0.12, d0 - 0.35)), AH.clone().add(V(0, -0.06, 0)), AH.clone().add(V(0, -0.05, 0)), 28, u, { roll0: sd * 3, roll1: sd * 1.2 }); break; }
    case 'H': camMove(studio, NH.clone().add(V(-1.4, 2.0, 0.95)), NH.clone().add(V(-1.15, 1.75, 0.8)), NH, NH, 30, u, { roll0: 2.5, roll1: 1 }); break;
    case 'J': { const ch = jp(nate, 'chest'); camMove(studio, ch.clone().add(V(1.7, 2.7, 2.6)), ch.clone().add(V(1.4, 2.35, 2.15)), ch.clone().add(V(0, 0.1, -0.5)), ch.clone().add(V(0, 0.1, -0.5)), 34, u, { shake: 0.025, t }); break; }
    case 'K': { const m = handPos(nate, 'L').lerp(handPos(nate, 'R'), 0.5); camMove(studio, m.clone().add(V(0.55, 1.0, 0.75)), m.clone().add(V(0.45, 0.82, 0.6)), m, m, 30, u, { roll0: -2, roll1: -3 }); break; }
    case 'L': { const l = V(-1.12, 1.45, -5.2); camMove(studio, l.clone().add(V(1.7, 0.75, 2.2)), l.clone().add(V(1.45, 0.65, 1.9)), l.clone().add(V(-0.25, -0.2, 0)), l.clone().add(V(-0.25, -0.2, 0)), 32, u, { roll0: 1.5, roll1: 0.5 }); break; }
    case 'M': camMove(studio, V(NB.x + 0.7, 3.0, NB.z + 4.6), V(NB.x + 0.5, 2.9, NB.z + 4.0), NH.clone().add(V(0, -0.35, 0)), NH.clone().add(V(0, -0.3, 0)), 34, u, { roll0: -1, roll1: 0 }); break;
    case 'M2': { const b = V(-7.82, 2.95, 1.68); camMove(studio, b.clone().add(V(1.0, 0.12, 0.3)), b.clone().add(V(0.75, 0.08, 0.22)), b, b, 30, u, { roll0: 2, roll1: 1 }); break; }
    case 'N': camMove(studio, V(3.6, 3.7, 4.2), V(4.4, 4.2, 5.4), V(-1.2, 1.6, -3.6), V(-1.0, 1.7, -3.6), 42, u, { ease: sm, roll0: 0, roll1: -1.5 }); break;   // pull out: alone
    case 'O': camMove(studio, NH.clone().add(V(0.55, -0.3, 3.3)), NH.clone().add(V(0.28, -0.25, 1.95)), NH.clone().add(V(0, -0.05, 0)), NH.clone().add(V(0, -0.02, 0)), 30, u, { roll0: 0, roll1: 2 }); break;   // slow realisation push
    case 'Q1': camMove(studio, NH.clone().add(V(-0.45, -0.3, 2.35)), NH.clone().add(V(-0.35, -0.26, 2.0)), NH.clone().add(V(0, -0.04, 0)), NH.clone().add(V(0, -0.04, 0)), 30, u, { roll0: -2, roll1: -3.5 }); break;
    case 'R': camMove(studio, NH.clone().add(V(-0.75, 0.45, 1.6)), NH.clone().add(V(-0.6, 0.4, 1.35)), TH.clone().add(V(0, -0.5, 0)), TH.clone().add(V(0, -0.2, 0)), 34, u, { roll0: 1, roll1: 0 }); break;   // over Nate's shoulder to Tyler
    case 'S': case 'U': camMove(studio, TH.clone().add(V(-0.75, -0.35, 2.7)), TH.clone().add(V(-0.45, -0.3, 1.95)), TH.clone().add(V(0, -0.04, 0)), TH.clone().add(V(0, -0.02, 0)), 30, u, { roll0: sh.id === 'S' ? 1 : -1, roll1: sh.id === 'S' ? 0 : -2.5 }); break;   // push in on Tyler only
    case 'T': { if (!X.tCam) X.tCam = NH.clone(); X.tCam.lerp(NH, 0.35); camMove(studio, V(NB.x + 1.7, 2.9, NB.z + 1.4), V(NB.x + 1.5, 2.7, NB.z + 1.1), X.tCam, X.tCam, 34, u, { roll0: 2, roll1: 3 }); break; }
    case 'V': camMove(studio, NH.clone().add(V(-0.4, 2.45, 1.05)), NH.clone().add(V(-0.3, 2.15, 0.88)), NH.clone().add(V(0, 0.05, 0.1)), NH.clone().add(V(0, 0.05, 0.08)), 30, u, { roll0: -3, roll1: -4.5 }); dorm.setLamp(0.55); break;
  }
  // whip blur on location changes
  const fu = studio.final?.uniforms; let whip = 0;
  if (WHIPS.has(sh.id) && t - sh.t0 < 0.16) whip = (1 - (t - sh.t0) / 0.16) * 0.2;
  const nx = SHOTS[SHOTS.indexOf(sh) + 1]; if (nx && WHIPS.has(nx.id) && sh.t1 - t < 0.12) whip = -(1 - (sh.t1 - t) / 0.12) * 0.2;
  if (fu?.uWhip) fu.uWhip.value = whip;

  // ================= captions (chunked like the reference)
  let txt = ''; for (const l of TM.lines) for (const c of l.chunks) if (t >= c.start && t < c.end + 0.12) txt = c.text;
  X.cap.textContent = txt.replace(/["“”]/g, '');

  for (let k = 0; k < (a.warm || 1); k++) { (inAva ? avaRm : dorm).update(t); studio.render(k ? 0 : dt); }
}
