// PART 3 - "And then there was 2 AM." -> "Now you couldn't stop."  (2 AM Hands, 2026-11-26)
// Night montage (Ava face-only bliss, hands inserts, clock inserts, Nate squirming under a LIVE duvet), then a proper
// two-hander in the dark dorm: singles on the speaker, OTS for the push-backs, reactions only in the gaps, eyelines locked,
// gestures on the stressed words. Then Tyler's mental picture of Brad (cloud-framed "imagination" in a weight room).
// Render: node tools/render_scene.mjs src/episodes/hands_p3.js <out.mp4> --sec 60.66 --fps 24 --look ref
import * as THREE from 'three';
import TM from './hands_p3_timing.js';
import { buildDorm, buildAvaRoom } from '../env/dorm.js';
import { buildWeightRoom, dumbbell, shakerProp } from '../env/hands_sets.js';
import { motion, ACT } from '../motion.js';
import { Cloth, bodyColliders } from '../fx/cloth.js';
import { reach, handPos, lookQuat, faceSpot } from '../ik.js';
import { POSES } from '../rig.js';
import { toonMat, canvasTex } from '../toon.js';
import { makeHandsUI } from './hands_ui.js';

const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
const PI = Math.PI, clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const sm = (x) => { x = clamp(x); return x * x * (3 - 2 * x); };
const accel = (u) => 0.62 * u + 0.38 * u * u;
const ryan = (u) => 0.25 * u + 0.75 * u * u * u;
const LN = Object.fromEntries(TM.lines.map((l) => [l.id, l]));
const norm = (s) => s.toLowerCase().replace(/[^a-z0-9']/g, '').replace(/^'+|'+$/g, '');
function W(id, w, n = 0) { const l = LN[id]; let k = 0; for (const x of l.words) if (norm(x.w) === norm(w)) { if (k++ === n) return x.s; } throw new Error('word ' + w + ' #' + n + ' not in ' + id); }
const S0 = (id) => LN[id].start, E0 = (id) => LN[id].end;
export const TOTAL = TM.duration;
const AVA = 80, GYM = 640;

const SHOTS = [
  ['C1', 0, 'dorm'], ['C1b', W('Q01', 'was') - 0.1, 'dorm'], ['C2', S0('Q02') - 0.1, 'dorm'], ['C3', W('Q02', 'the') - 0.1, 'ava'], ['C4', W('Q02', 'slow') - 0.08, 'dorm'],
  ['C5', W('Q02', 'warm') - 0.08, 'dorm'], ['C6', W('Q02', 'pressing') - 0.08, 'ava'], ['C7', W('Q02', 'her', 1) - 0.06, 'dorm'], ['C8', W('Q02', 'her', 2) - 0.06, 'ava'],
  ['C9', S0('Q03') - 0.08, 'dorm'], ['C10', W('Q03', 'sometimes') - 0.08, 'dorm'], ['C11', S0('Q04') - 0.1, 'dorm'], ['C12', S0('Q05') - 0.1, 'dorm'],
  ['D1', S0('Q06') - 0.12, 'dorm'], ['D2', W('Q06', 'she') - 0.1, 'dorm'], ['D3', S0('Q07') - 0.1, 'dorm'], ['D4', S0('Q08') - 0.12, 'dorm'], ['D5', W('Q08', 'the') - 0.1, 'dorm'],
  ['D6', S0('Q09') - 0.12, 'dorm'], ['D7', S0('Q10') - 0.12, 'dorm'], ['D8', S0('Q11') - 0.1, 'dorm'], ['D9', S0('Q12') - 0.1, 'dorm'], ['D10', S0('Q13') - 0.08, 'dorm'], ['D11', S0('Q14') - 0.08, 'dorm'],
  ['G1', S0('Q15') - 0.08, 'gym'], ['G2', W('Q15', 'big') - 0.08, 'gym'], ['G3', W('Q15', 'says') - 0.08, 'gym'], ['G4', W('Q15', 'bro') - 0.08, 'dorm'], ['G5', W('Q15', 'brad') - 0.1, 'gym'],
  ['F1', S0('Q16') - 0.12, 'dorm'], ['F2', W('Q16', 'now') - 0.08, 'dorm'],
].map(([id, t0, loc]) => ({ id, t0: Math.max(0, t0), loc }));
SHOTS.forEach((s, i) => { s.t1 = i + 1 < SHOTS.length ? SHOTS[i + 1].t0 : TOTAL; });
const SETOF = { dorm: 'dorm', ava: 'avaRm', gym: 'gym' };

let X = null;
function head(ch) { ch.root.updateMatrixWorld(true); return ch.J.head.localToWorld(V(0, ch.p.headR * 0.92, 0)); }
const jp = (ch, j) => { const p = V(); ch.J[j].getWorldPosition(p); return p; };
const face = (ch, e) => { if (X.expr[ch.root.uuid] !== e) { X.expr[ch.root.uuid] = e; ch.setExpression(e); } };
function sitAt(ch, x, seat, z, ry) { const Lg = ch.p.thigh + ch.p.shin + ch.p.ankleH; ch.rootY = seat - Lg; ch.root.position.set(x, ch.rootY, z); ch.root.rotation.set(0, ry, 0); }
function standAt(ch, x, z, ry) { ch.rootY = 0; ch.root.position.set(x, 0, z); ch.root.rotation.set(0, ry, 0); }
function camMove(studio, p0, p1, t0, t1, fov, u, { ease = accel, roll0 = 0, roll1 = 0, shake = 0, t = 0, fov1 } = {}) {
  const k = ease(u), pos = p0.clone().lerp(p1, k), tgt = t0.clone().lerp(t1, k);
  if (shake) { pos.x += Math.sin(t * 31.1) * shake + Math.sin(t * 13.3) * shake * 0.6; pos.y += Math.sin(t * 27.3 + 1) * shake * 0.7; }
  studio.setCamera({ pos: pos.toArray(), target: tgt.toArray(), fov: fov1 ? fov + (fov1 - fov) * k : fov, roll: roll0 + (roll1 - roll0) * k });
}
function ikArms(ch, key, targets, { iters = 40, elbowDown = true } = {}) {
  const m = ch.motion, pose = X.ik[key] || JSON.parse(JSON.stringify({ ...m.base }));
  for (const [s, tg] of Object.entries(targets)) reach(ch, s, tg, pose, { iters: X.ik[key] ? iters : 220, elbowDown });
  X.ik[key] = pose; const g = {}; for (const s of Object.keys(targets)) { g['shoulder_' + s] = pose['shoulder_' + s]; g['elbow_' + s] = pose['elbow_' + s]; }
  return g;
}
const hold = (m, g) => m.gesture(g, { hold: 1 / 24 * 1.5 });
const env = (t) => TM.envelope[Math.round(t * 24)] || 0;
const talking = (t, id, a, b) => t >= (a ?? S0(id)) && t < (b ?? E0(id));
function lookNight(studio, k = 1) {   // moonlit, faces kept white
  studio.ambient.color.set('#eef0f8'); studio.ambient.intensity = 0.74 * k;
  if (studio.hemi) { studio.hemi.color.set('#e2e6f6'); studio.hemi.groundColor.set('#2a2440'); studio.hemi.intensity = 0.42 * k; }
  if (studio.dusk) { studio.dusk.key.color.set('#f4f4ff'); studio.dusk.key.intensity = 0.95 * k; }
  if (studio.rim) { studio.rim.color.set('#8fa8ff'); studio.rim.intensity = 0.7; }
}
function lookWarm(studio) {
  studio.ambient.color.set('#e8dce8'); studio.ambient.intensity = 0.62;
  if (studio.hemi) { studio.hemi.color.set('#fff0e6'); studio.hemi.groundColor.set('#5a4060'); studio.hemi.intensity = 0.6; }
  if (studio.dusk) { studio.dusk.key.color.set('#fff0e2'); studio.dusk.key.intensity = 1.15; }
  if (studio.rim) { studio.rim.color.set('#ff9fd0'); studio.rim.intensity = 0.7; }
}
function lookGym(studio) {
  studio.ambient.color.set('#fff2ea'); studio.ambient.intensity = 0.66;
  if (studio.hemi) { studio.hemi.color.set('#ffe6d6'); studio.hemi.groundColor.set('#3a2a40'); studio.hemi.intensity = 0.55; }
  if (studio.dusk) { studio.dusk.key.color.set('#fff0dc'); studio.dusk.key.intensity = 1.3; }
  if (studio.rim) { studio.rim.color.set('#ff6fb8'); studio.rim.intensity = 1.1; }
}

function build(studio) {
  studio.clear(); if (studio.bg) studio.bg.visible = false;
  const sets = { dorm: buildDorm(0), avaRm: buildAvaRoom(AVA), gym: buildWeightRoom(GYM) };
  for (const k in sets) studio.scene.add(sets[k].root);
  const nate = studio.add('mc2NoHat', { id: 'nate' });
  const tyler = studio.add('tanner', { id: 'tyler', colors: { hair: '#2a2024', top: '#5a6a86', topDark: '#465570', print: '', pants: '#3a3f4e', shoe: '#1d1d24' }, face: { anim: true, eyeR: 0.085, browLen: 0.15, browY: 0.1, eyeType: 'dot' } });
  const ava = studio.add('girl', { id: 'ava', colors: { hair: '#2e2346', top: '#f0b8cc', skirt: '#d88aa8', pants: '#d88aa8' } });
  const chloe = studio.add('girl', { id: 'chloe', hair: 'ponytail', colors: { hair: '#3a2a26', top: '#2a2636', skirt: '#1e1c28', pants: '#1e1c28' } });
  const brad = studio.add('jake', { id: 'brad', outfit: 'tee', hair: 'quiff', buildOverride: { T: 1.18, r: 0.58, th: 0.9, sh: 1.0, ua: 0.62, fa: 0.56, armR: 0.21, legR: 0.17, headR: 0.5 },
    colors: { top: '#e2342a', pants: '#2b2b33', hair: '#c9a040', shoe: '#ffffff' } });
  const cast = { nate, tyler, ava, chloe, brad };
  for (const c of Object.values(cast)) { c.anim = null; c.autoBlink = false; }
  const M = {}; for (const k in cast) M[k] = motion(cast[k]);
  chloe.J.head.visible = false;   // never shown in this act either
  for (const s of ['L', 'R']) brad.J['wrist_' + s].scale.setScalar(1.35);   // Brad has HANDS
  const NB = { x: -2.4, z: -3.95 }, TB = { x: 2.8, z: -3.95 };
  const lie = (ch, B, a) => {
    const Lg = ch.p.thigh + ch.p.shin + ch.p.ankleH, H = V(B.x, 0.95, B.z + 2.05 - Lg), ang = -PI / 2 * (1 - a);
    const root = H.clone().add(V(0, -Lg * Math.cos(ang), -Lg * Math.sin(ang)));
    ch.root.position.set(root.x, root.y, root.z); ch.rootY = root.y; ch.root.rotation.set(ang, 0, 0);
  };
  lie(nate, NB, 0); lie(tyler, TB, 0); M.nate.pose('lieRest', { snap: true }); M.tyler.pose('lieRest', { snap: true });
  for (const k in M) M[k].update(1 / 24);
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
  cloth.colliders = [...bodyColliders(nate, 0.02), ...bedCol]; cloth.settle(360); studio.scene.add(cloth.mesh);
  // Ava at her bed's foot edge, the stranger behind her (head hidden)
  sets.avaRm.root.traverse((o) => { const g = o.geometry?.parameters; if (g && Math.abs((g.width || 0) - 1.75) < 1e-3 && Math.abs((g.height || 0) - 0.22) < 1e-3) o.visible = false; });   // her folded duvet: off the bed
  lie(ava, { x: AVA, z: -3.4 }, 0); M.ava.pose('lieRest', { snap: true });
  standAt(chloe, AVA + 1.25, -4.3, -PI / 2); M.chloe.pose({ spine: [6, 0, 0], chest: [4, 0, 0], shoulder_L: [-40, 0, 10], shoulder_R: [-40, 0, -10], elbow_L: [-40, 0, 0], elbow_R: [-40, 0, 0] }, { snap: true });
  const bell = dumbbell(0.15), shaker = shakerProp(); bell.scale.setScalar(1.3); shaker.scale.setScalar(1.3); studio.scene.add(bell, shaker);
  const starTex = canvasTex(128, 128, (ctx, w, h) => { ctx.translate(64, 64); ctx.fillStyle = '#fffbe6'; for (let i = 0; i < 8; i++) { ctx.rotate(PI / 4); ctx.beginPath(); ctx.moveTo(0, -60 + (i % 2) * 22); ctx.lineTo(7, 0); ctx.lineTo(-7, 0); ctx.closePath(); ctx.fill(); } ctx.beginPath(); ctx.arc(0, 0, 12, 0, 7); ctx.fill(); });
  const spark = new THREE.Mesh(new THREE.PlaneGeometry(0.22, 0.22), new THREE.MeshBasicMaterial({ map: starTex, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending })); studio.scene.add(spark);
  const ui = makeHandsUI();
  let cap = document.getElementById('cap'); if (!cap) { cap = document.createElement('div'); cap.id = 'cap'; document.body.appendChild(cap); }
  cap.style.cssText = 'position:fixed;left:0;right:0;bottom:7%;text-align:center;z-index:200;font:700 5.2vh Fredoka,sans-serif;color:#fff;-webkit-text-stroke:0.9vh #11142a;paint-order:stroke fill;letter-spacing:0.02em';
  X = { studio, sets, cast, M, NB, TB, lie, cloth, bedCol, bell, shaker, spark, ui, cap, last: 0, expr: {}, ik: {} };
}

export default async function (studio, a = {}) {
  const t = a.t || 0;
  if (!X || (a.frame === 0 && X.last > t)) build(studio);
  const dt = Math.max(0, Math.min(0.1, t - X.last)) || 1 / 24; X.last = t;
  const { sets, cast, M, ui, NB, TB } = X;
  const { nate, tyler, ava, chloe, brad } = cast;
  const sh = SHOTS.find((s) => t < s.t1) || SHOTS[SHOTS.length - 1], u = clamp((t - sh.t0) / (sh.t1 - sh.t0)), k = t - sh.t0;
  const set = SETOF[sh.loc];
  for (const n in sets) sets[n].root.visible = n === set;
  const inDorm = set === 'dorm';
  nate.root.visible = tyler.root.visible = X.cloth.mesh.visible = inDorm; ava.root.visible = chloe.root.visible = set === 'avaRm'; brad.root.visible = set === 'gym';
  chloe.J.head.visible = false; X.bell.visible = X.shaker.visible = X.spark.visible = false;
  for (const c of Object.values(cast)) { c.lipSync = null; c.motion.talk(0); c.motion.lookAt(null); c.motion.breath = 1; c.motion.breathRate = 1; }
  ui.hide();
  const fu = studio.final?.uniforms; if (fu?.uWhip) fu.uWhip.value = 0;

  // =============================================================== DORM: night, both in bed; the theory
  const tUp = S0('Q05') + 0.25, tTyUp = W('Q05', 'theory') - 0.1, tDown = S0('Q16') - 0.05;
  let sitN = 0; if (t >= tUp) sitN = sm((t - tUp) / 0.4); if (t >= tDown) sitN = 1 - sm((t - tDown) / 0.45);
  X.lie(nate, NB, sitN); X.lie(tyler, TB, t >= tTyUp ? sm((t - tTyUp) / 0.4) : 0);
  const mN = M.nate, mT = M.tyler;
  const NH = head(nate), TH = head(tyler);
  if (inDorm) {
    lookNight(studio); sets.dorm.setLamp(0); if (sets.dorm.moon) sets.dorm.moon.intensity = 0.3;
    // the clock: 1:59 -> 2:00, then the 45-minute spin, then 3:00
    const clk = t < W('Q01', 'am') ? '1:59' : t < S0('Q03') ? '2:00' : t < W('Q03', 'sometimes') ? '2:' + String(Math.min(45, Math.floor((t - S0('Q03')) * 30))).padStart(2, '0') : t < S0('Q05') ? '3:00' : '3:0' + Math.min(9, Math.floor((t - S0('Q05')) / 6) + 1);
    sets.dorm.clock.set(clk, Math.floor(t * 2) % 2 === 0);
    // ---- Nate in bed: snaps awake, squirms with every press, grips the duvet
    const feel = t >= S0('Q02') && t < S0('Q05');
    if (sitN < 0.5) {
      mN.pose(feel ? 'lieGrip' : 'lieRest');
      if (sh.id === 'C4') mN.gesture({ elbow_R: [-62 - sm(k / 1.1) * 18, 0, 0], shoulder_R: [-28 - sm(k / 1.1) * 8, 0, 4] }, { hold: 1 / 24 * 1.5 });   // slow grip
      if (feel) { mN.breath = 2.6; mN.breathRate = 2.2; const ph = Math.sin(t * 4.4); if (ph > 0.85) mN.gesture({ chest: [-8, 0, 0], head: [-10, 0, 6], hip_L: [-10, 0, 0], hip_R: [-10, 0, 0], knee_L: [16, 0, 0], knee_R: [16, 0, 0] }, { hold: 0.12 }); }
      face(nate, t < S0('Q02') ? 'm_sleepSmile' : t < W('Q02', 'the') ? 'm_shocked' : t < W('Q02', 'warm') ? 'm_embarrassed' : t < S0('Q03') ? 'm_embarrassed' : t < S0('Q04') ? 'm_sleepy' : t < S0('Q05') ? 'm_ache' : t < tDown + 0.5 ? 'm_neutral' : t < W('Q16', 'now') ? 'm_stunned' : 'm_horror');
      // the ending: he stares at his own hands, then hides behind them
      if (t >= W('Q16', 'now') - 0.1) { const up = NH.clone().add(V(0, 0.55, 0.25)), hide = t > E0('Q16') - 0.4; const g = ikArms(nate, 'myhands', { L: hide ? faceSpot(nate, 'eyes').add(V(0.12, 0.08, 0)) : up.clone().add(V(0.14, 0, 0)), R: hide ? faceSpot(nate, 'eyes').add(V(-0.12, 0.08, 0)) : up.clone().add(V(-0.14, 0, 0)) }, { elbowDown: false }); hold(mN, g); mN.lookAt(up); }
    } else {
      mN.pose({ ...ACT.sitUpBed, chest: [0, 16, 0], spine: [-4, 6, 0] });   // sitting up, chest cheated toward Tyler
      mN.lookAt(TH);
    }
    // ---- Tyler
    if (t < tTyUp) { mT.pose('lieRest'); face(tyler, 'm_sleepy'); }
    else { mT.pose({ ...ACT.sitUpBed, chest: [0, -18, 0], spine: [-2, -6, 0] }); mT.lookAt(NH); }
    // dialogue: lip-sync + listener behaviour
    const tyLines = [['Q06'], ['Q08'], ['Q10'], ['Q13'], ['Q15', S0('Q15'), W('Q15', 'big')], ['Q15', W('Q15', 'bro'), E0('Q15')]];
    const tySpeak = tyLines.some(([id, a0, b0]) => talking(t, id, a0, b0));
    const naSpeak = ['Q07', 'Q09', 'Q14'].some((id) => talking(t, id));
    if (tySpeak) { tyler.lipSync = env(t); mT.talk(0.55); }
    if (naSpeak) { nate.lipSync = env(t); mN.talk(0.45); }
    const SIT = (o) => ({ ...ACT.sitUpBed, chest: [0, -18, 0], spine: [-2, -6, 0], ...o });
    // Tyler's gestures, on the stressed words
    if (talking(t, 'Q06', S0('Q06'), W('Q06', 'she'))) mT.pose(SIT({ shoulder_R: [-40, 0, -24], elbow_R: [-80, 0, 0], head: [-4, 0, 8] }));                              // "Bro. I'm just going to say it." - palm up
    if (talking(t, 'Q06', W('Q06', 'definitely') - 0.08, E0('Q06') + 0.3)) mT.pose(SIT({ shoulder_R: [-75, 0, 30], elbow_R: [-25, 0, 0], head: [4, 0, -6] }));        // points: "definitely"
    if (talking(t, 'Q08', S0('Q08'), W('Q08', 'the'))) mT.pose(SIT({ shoulder_L: [-38, 0, 26], shoulder_R: [-38, 0, -26], elbow_L: [-70, 0, 0], elbow_R: [-70, 0, 0], head: [-6, 0, 0] }));   // both palms: "then who's touching her?"
    if (talking(t, 'Q08', W('Q08', 'the'), E0('Q08') + 0.25)) { mT.pose(SIT({ shoulder_L: [-90, 0, 40], shoulder_R: [-90, 0, -40], elbow_L: [-100, 0, 0], elbow_R: [-100, 0, 0] })); mT.gesture({ elbow_L: [-100 + Math.sin(t * 40) * 12, 0, 0], elbow_R: [-100 - Math.sin(t * 40) * 12, 0, 0] }, { hold: 1 / 24 * 1.5 }); }   // tooth-fairy flutter
    if (talking(t, 'Q10', S0('Q10'), W('Q10', 'hands') - 0.1)) mT.pose(SIT({ head: [8, 0, 10], shoulder_R: [-30, 0, -10], elbow_R: [-60, 0, 0] }));                 // flat, unimpressed
    if (talking(t, 'Q10', W('Q10', 'hands') - 0.1, E0('Q10') + 0.4)) mT.pose(SIT({ ...ACT.handsUp, chest: [0, -18, 0], hip_L: ACT.sitUpBed.hip_L, hip_R: ACT.sitUpBed.hip_R }));   // "someone else's HANDS"
    const tSnap = W('Q12', 'snapped');
    if (t >= tSnap - 0.45 && t < E0('Q13') + 0.3) { mT.pose(SIT({ shoulder_R: [-120, 0, -20], elbow_R: [-95, 0, 0], head: [-4, 0, 0] })); if (t >= tSnap && t < tSnap + 0.12) mT.gesture({ elbow_R: [-70, 0, 0] }, { hold: 0.1 }); }   // the snap
    if (t >= tSnap && t < tSnap + 0.35) { X.spark.visible = true; X.spark.position.copy(handPos(tyler, 'R')).add(V(0, 0.12, 0)); X.spark.quaternion.copy(studio.camera.quaternion); const q = (t - tSnap) / 0.35; X.spark.scale.setScalar(0.5 + q * 1.4); X.spark.material.opacity = 1 - q; X.spark.rotation.z += 0.4; }
    face(tyler, t < tTyUp ? 'm_sleepy' : t < S0('Q06') ? 'm_suspicious' : t < W('Q06', 'she') ? 'm_smug' : t < S0('Q07') ? 'm_mischief' : t < S0('Q08') ? 'm_skeptical'
      : t < W('Q08', 'the') ? 'm_suspicious' : t < S0('Q09') ? 'm_mischief' : t < S0('Q10') ? 'm_unimpressed' : t < W('Q10', 'hands') ? 'm_deadpan' : t < S0('Q11') ? 'm_skeptical'
      : t < tSnap ? 'm_thinking' : t < S0('Q14') ? 'm_smug' : t < W('Q15', 'bro') ? 'm_proud' : 'm_suspicious');
    // Nate's side of the talk
    if (sitN >= 0.5) {
      if (talking(t, 'Q07', S0('Q07') - 0.05, E0('Q07') + 0.2)) mN.pose({ ...ACT.sitUpBed, chest: [0, 16, 0], shoulder_R: [-36, 0, -16], elbow_R: [-70, 0, 0], head: [-4, 0, -6] });   // flat denial, one hand chop
      if (talking(t, 'Q09', W('Q09', 'stretching') - 0.1, E0('Q09') + 0.3)) mN.pose({ ...ACT.sitUpBed, chest: [0, 10, 0], shoulder_L: [-160, 0, 20], shoulder_R: [-160, 0, -20], elbow_L: [-40, 0, 0], elbow_R: [-40, 0, 0], head: [-8, 0, 0] });   // demonstrates a "stretch"
      if (talking(t, 'Q09', S0('Q09'), W('Q09', 'stretching'))) mN.lookAt(V(-4, 4.5, 2));   // eyes up and away: inventing it
      if (t >= S0('Q11') && t < S0('Q12')) { mN.lookAt(t < S0('Q11') + 0.8 ? TH : V(-2, 0.6, 1)); if (t > S0('Q11') + 0.2 && t < S0('Q11') + 0.7) nate.lipSync = 0.3; }   // opens his mouth... closes it
      if (talking(t, 'Q14', S0('Q14') - 0.05, E0('Q14') + 0.3)) mN.pose({ ...ACT.sitUpBed, chest: [0, 16, 0], ...ACT.shrug, hip_L: ACT.sitUpBed.hip_L, hip_R: ACT.sitUpBed.hip_R });
      face(nate, t < S0('Q06') ? 'm_nervous' : t < W('Q06', 'she') ? 'm_suspicious' : t < S0('Q07') ? 'm_stunned' : t < S0('Q08') ? 'm_annoyed' : t < S0('Q09') ? 'm_flustered'
        : t < W('Q09', 'stretching') ? 'm_awkward' : t < S0('Q10') ? 'm_nervous' : t < S0('Q11') ? 'm_stunned' : t < S0('Q12') ? 'm_sad' : t < S0('Q14') ? 'm_worried' : 'm_puzzled');
    }
    // live duvet
    X.cloth.unpinAll();
    if (sitN < 0.3) { const c = jp(nate, 'chest'), sL = jp(nate, 'shoulder_L'), sR = jp(nate, 'shoulder_R'), n = X.cloth.nx;
      for (let i = 0; i < n; i++) { const q = i / (n - 1); if (q < 0.18 || q > 0.82) continue; const w = (q - 0.18) / 0.64; const p = sR.clone().lerp(sL, w); p.z = c.z + 0.1; p.y = Math.max(p.y, c.y) + 0.28 + Math.sin(w * PI) * 0.06; X.cloth.pins.set(i, () => p); } }
    X.cloth.colliders = [...bodyColliders(nate, 0.02), ...X.bedCol];
    const n = Math.max(3, Math.round(dt * 72)); for (let i = 0; i < n; i++) X.cloth.step(1 / 72, 12, t);
    X.cloth.update();
  }
  // =============================================================== AVA'S ROOM: face-only bliss + tight hand inserts (never the stranger)
  if (set === 'avaRm') {
    lookWarm(studio); sets.avaRm.lamp.setOn(0.4);
    const mA = M.ava, ph = t * 2.2, press = Math.max(0, Math.sin(ph * 2));
    const zone = t < W('Q02', 'her', 1) ? 'back' : t < W('Q02', 'her', 2) ? 'shoulders' : 'neck';
    // dynamic cycle per press (the face engine eases between them): release -> lips part -> peak, alternating flavours
    const pi = Math.floor(ph * 2 / PI), alt = pi % 2;
    face(ava, sh.id === 'C3' && k < 0.4 ? 'g_surprised' : press > 0.72 ? (alt ? 'g_fluster' : 'g_bliss3') : press > 0.3 ? 'g_bliss' : (alt ? 'g_bliss4' : 'g_bliss2'));
    X.lie(ava, { x: AVA, z: -3.4 }, 0);
    const bob = Math.sin(ph * 2) * 0.5 + 0.5; ava.root.position.y += bob * 0.1; ava.root.position.z += bob * 0.05; ava.rootY = ava.root.position.y;   // she rocks up and down on the bed with every press
    mA.pose({ ...ACT.lieRest, head: [-6 - press * 8, 0, (zone === 'neck' ? 9 : 4) + Math.sin(ph) * 2], chest: [-3 - press * 3, 0, 0], shoulder_L: [-6, 0, 10 + press * 4], shoulder_R: [-6, 0, -10 - press * 4] });
    M.chloe.pose({ spine: [30, 0, 0], chest: [10, 0, 0], shoulder_L: [-50, 0, 10], shoulder_R: [-50, 0, -10], elbow_L: [-30, 0, 0], elbow_R: [-30, 0, 0] });
    const pose = X.ik.chloe || JSON.parse(JSON.stringify(M.chloe.base));
    for (const s of ['L', 'R']) {
      const sg = s === 'L' ? 1 : -1, sp = jp(ava, 'shoulder_' + s), nk = jp(ava, 'neck'), ch = jp(ava, 'chest');
      const base = zone === 'back' ? ch.clone().add(V(sg * 0.22, 0.32, 0.1)) : zone === 'shoulders' ? sp.clone().add(V(sg * 0.06, 0.2, 0)) : nk.clone().add(V(sg * 0.12, 0.16, 0));   // lying face-up: hands press down from above
      base.add(V(Math.sin(ph + (s === 'L' ? 0 : PI)) * 0.03, -press * 0.035, Math.cos(ph) * 0.03));
      reach(chloe, s, base, pose, { iters: X.ik.chloe ? 40 : 200 });
    }
    X.ik.chloe = pose; M.chloe.gesture({ shoulder_L: pose.shoulder_L, elbow_L: pose.elbow_L, shoulder_R: pose.shoulder_R, elbow_R: pose.elbow_R }, { hold: 1 / 24 * 1.5 });
  }
  // =============================================================== WEIGHT ROOM: Tyler's mental picture of Brad
  if (set === 'gym') {
    lookGym(studio); ui.dream(t - SHOTS.find((s) => s.id === 'G1').t0);
    const bp = sets.gym.marks.brad.p; standAt(brad, bp.x, bp.z, 0);
    const mB = M.brad, BH = head(brad);
    if (sh.id === 'G1') {   // curls
      const c = (Math.sin(t * 5) + 1) / 2; mB.pose({ ...ACT.stand, shoulder_R: [-10, 0, -8], elbow_R: [-30 - c * 110, 0, 0], head: [6, 0, 0] });
      X.bell.visible = true; X.bell.position.copy(handPos(brad, 'R')); X.bell.rotation.set(0, PI / 2 + 0.2, 0); face(brad, 'm_determined'); mB.breath = 2; mB.breathRate = 3;
    } else if (sh.id === 'G2') {   // double-biceps, then hold and twitch
      mB.pose({ ...ACT.stand, shoulder_L: [-10, 0, 86], shoulder_R: [-10, 0, -86], elbow_L: [-115, 0, 0], elbow_R: [-115, 0, 0], head: [-6, 0, 0], chest: [-6, 0, 0] });
      if (Math.sin(t * 14) > 0.6) mB.gesture({ elbow_L: [-125, 0, 0], elbow_R: [-125, 0, 0] }, { hold: 0.06 });
      face(brad, 'm_proud');
    } else if (sh.id === 'G3') {   // the shaker, "protein"
      const g = ikArms(brad, 'shake', { R: BH.clone().add(V(-0.55, -0.85, 0.45)) }); hold(mB, g); mB.pose({ ...ACT.stand, head: [0, 0, -6] });
      X.shaker.visible = true; X.shaker.position.copy(handPos(brad, 'R')).add(V(0, 0.18, 0)); X.shaker.rotation.set(0, 0.3 + Math.sin(t * 9) * 0.25, Math.sin(t * 9) * 0.3);
      if (talking(t, 'Q15', W('Q15', 'protein') - 0.02, W('Q15', 'like'))) brad.lipSync = env(t);
      face(brad, t < W('Q15', 'protein') ? 'm_smug' : t < W('Q15', 'like') + 0.3 ? 'm_proud' : 'm_teaseWink');
    } else {   // G5: the hands. knuckle-crack, slow push, sparkle glints
      const q = t - sh.t0, crack = Math.min(1, q / 0.5);
      mB.pose({ ...ACT.stand, shoulder_L: [-70, 0, -14], shoulder_R: [-70, 0, 14], elbow_L: [-40 - crack * 30, 0, 0], elbow_R: [-40 - crack * 30, 0, 0], head: [8, 0, 0] });
      if (q > 0.55 && q < 0.7) mB.gesture({ elbow_L: [-50, 0, 0], elbow_R: [-50, 0, 0] }, { hold: 0.08 });
      face(brad, 'm_mischief');
      if (q > 0.8) { X.spark.visible = true; X.spark.position.copy(handPos(brad, 'L')).add(V(0.1, 0.15, 0.1)); X.spark.quaternion.copy(studio.camera.quaternion); const s = (q - 0.8) % 0.8 / 0.8; X.spark.scale.setScalar(0.4 + Math.sin(s * PI) * 1.4); X.spark.material.opacity = Math.sin(s * PI); }
    }
  }

  // =============================================================== CAMERA
  const st = studio;
  const mid = NH.clone().lerp(TH, 0.5);
  switch (sh.id) {
    case 'C1': camMove(st, V(0.3, 6.0, 6.8), V(0.3, 5.3, 5.8), V(0, 0.8, -3.6), V(0, 0.9, -3.7), 44, u, { ease: sm, roll0: 1, roll1: 0 }); break;   // the dark room, both asleep
    case 'C1b': { const c = V(-0.72, 1.12, -4.85); camMove(st, c.clone().add(V(0.14, 0.24, 0.95)), c.clone().add(V(0.08, 0.18, 0.62)), c, c, 28, u, { roll0: -2, roll1: -0.5 }); break; }   // 1:59 -> 2:00
    case 'C2': case 'C7': camMove(st, NH.clone().add(V(0.4, 2.7, 0.7)), NH.clone().add(V(0.3, 2.35, 0.6)), NH.clone().add(V(0, 0, 0.06)), NH.clone().add(V(0, 0, 0.05)), 30, u, { roll0: sh.id === 'C2' ? 4 : -3, roll1: sh.id === 'C2' ? 2 : -5 }); break;
    case 'C5': camMove(st, NH.clone().add(V(-0.45, 2.3, 0.7)), NH.clone().add(V(-0.35, 2.0, 0.6)), NH.clone().add(V(0, 0, 0.05)), NH.clone().add(V(0, 0, 0.05)), 28, u, { roll0: -2, roll1: 1 }); break;
    case 'C3': case 'C6': case 'C8': {   // Ava lying in bed: FACE ONLY, from above; camera holds still, she rocks in frame
      if (X.avaShot !== sh.id) { X.avaShot = sh.id; X.ah0 = head(ava).sub(V(0, 0.035, 0.018)); }
      const AH = X.ah0, sd = sh.id === 'C6' ? -1 : 1;
      camMove(st, AH.clone().add(V(0.3, 1.85, 0.62)), AH.clone().add(V(0.22, 1.52, 0.52)), AH.clone().add(V(0, 0.38, 0.0)), AH.clone().add(V(0, 0.38, 0.0)), 28, u, { roll0: 3 + sd, roll1: 1.5 + sd * 0.5 }); chloe.root.visible = false; break; }
    case 'C4': { const h = handPos(nate, 'R'); camMove(st, h.clone().add(V(-0.6, 0.75, 0.45)), h.clone().add(V(-0.45, 0.6, 0.36)), h, h.clone().add(V(0, 0.02, 0)), 30, u, { ease: (x) => x, roll0: -3, roll1: -1 }); break; }   // insert: his fist slowly closing on the duvet   // tight insert: hands on the shoulder, slow
    case 'C9': { const c = V(-0.72, 1.12, -4.85); camMove(st, c.clone().add(V(-0.1, 0.2, 0.8)), c.clone().add(V(-0.06, 0.15, 0.55)), c, c, 28, u, { roll0: 2, roll1: 4 }); break; }   // 2:00 -> 2:45 spinning
    case 'C10': camMove(st, NH.clone().add(V(0.3, 2.3, 0.55)), NH.clone().add(V(0.25, 2.05, 0.48)), NH, NH, 30, u, { roll0: -1, roll1: -3 }); break;
    case 'C11': camMove(st, NH.clone().add(V(0.4, 3.6, 0.8)), NH.clone().add(V(0.5, 4.6, 1.2)), NH.clone().add(V(0, 0, 0.8)), NH.clone().add(V(0, 0, 0.9)), 34, u, { ease: sm, roll0: 0, roll1: 12 }); break;   // pull up and rotate: alone with it
    case 'C12': camMove(st, TH.clone().add(V(-2.6, 0.4, 2.2)), TH.clone().add(V(-1.6, 0.1, 1.2)), TH.clone().add(V(0, -0.3, 0)), TH.clone().add(V(0, -0.1, 0)), 34, u, { ease: ryan, fov1: 30 }); break;   // Ryan push: Tyler sits up into frame
    // ---- the two-hander. singles from the other bed's side (eyeline matched), OTS for push-backs
    case 'D1': camMove(st, NH.clone().add(V(-0.55, 0.32, 0.95)), NH.clone().add(V(-0.45, 0.3, 0.85)), TH.clone().add(V(0, -0.2, 0)), TH.clone().add(V(0, -0.16, 0)), 34, u, { roll0: -1, roll1: 0 }); break;   // OTS Nate -> Tyler: "Bro."
    case 'D2': case 'D7': camMove(st, TH.clone().add(V(-2.25, -0.05, 0.75)), TH.clone().add(V(-1.85, -0.04, 0.62)), TH.clone().add(V(0, -0.12, 0)), TH.clone().add(V(0, -0.08, 0)), 30, u, { roll0: 1, roll1: 2.5 }); break;   // Tyler single, pushing
    case 'D3': case 'D6': camMove(st, NH.clone().add(V(2.25, -0.05, 0.75)), NH.clone().add(V(1.85, -0.04, 0.62)), NH.clone().add(V(0, -0.12, 0)), NH.clone().add(V(0, -0.08, 0)), 30, u, { roll0: -1, roll1: -2.5 }); break;   // Nate single
    case 'D4': camMove(st, TH.clone().add(V(-1.9, 0.0, 1.2)), TH.clone().add(V(-1.6, 0.0, 1.0)), TH.clone().add(V(0, -0.25, 0)), TH.clone().add(V(0, -0.2, 0)), 34, u, { roll0: 0.5, roll1: 1.5 }); break;
    case 'D5': camMove(st, NH.clone().add(V(-0.6, 0.3, 1.0)), NH.clone().add(V(-0.5, 0.28, 0.9)), TH.clone().add(V(0, -0.3, 0)), TH.clone().add(V(0, -0.25, 0)), 36, u, { roll0: -1, roll1: 0 }); break;   // OTS: the tooth-fairy flutter reads wide
    case 'D8': camMove(st, NH.clone().add(V(2.2, 0.0, 0.8)), NH.clone().add(V(1.75, 0.0, 0.62)), NH.clone().add(V(0, -0.1, 0)), NH.clone().add(V(0, -0.08, 0)), 28, u, { ease: (x) => x }); break;   // no answer: slow creep
    case 'D9': { const h = handPos(tyler, 'R'); camMove(st, h.clone().add(V(-0.9, 0.1, 0.8)), h.clone().add(V(-0.7, 0.08, 0.6)), h.clone().lerp(TH, 0.4), h.clone().lerp(TH, 0.45), 32, u, { roll0: 2, roll1: 0 }); break; }   // the snap
    case 'D10': { const ks = sm(k / 0.14), p = TH.clone().add(V(-2.3 + ks * 0.5, -0.04, 0.7 - ks * 0.15)); st.setCamera({ pos: p.toArray(), target: TH.clone().add(V(0, -0.08, 0)).toArray(), fov: 30 - ks * 3, roll: ks * 3 }); break; }   // snap-zoom: "It's Brad."
    case 'D11': camMove(st, NH.clone().add(V(2.2, -0.04, 0.75)), NH.clone().add(V(1.9, -0.04, 0.66)), NH.clone().add(V(0, -0.1, 0)), NH.clone().add(V(0, -0.08, 0)), 30, u, { roll0: 0, roll1: -2 }); break;
    case 'G4': camMove(st, TH.clone().add(V(-2.1, -0.04, 0.7)), TH.clone().add(V(-1.9, -0.04, 0.62)), TH.clone().add(V(0, -0.1, 0)), TH.clone().add(V(0, -0.08, 0)), 30, u); break;   // "Bro." deadpan beat, back in the room
    case 'G1': { const BH = head(brad); camMove(st, BH.clone().add(V(2.4, -0.6, 4.2)), BH.clone().add(V(2.0, -0.6, 3.6)), BH.clone().add(V(0, -0.9, 0)), BH.clone().add(V(0, -0.8, 0)), 40, u, { roll0: -2, roll1: 0 }); break; }
    case 'G2': { const BH = head(brad); camMove(st, BH.clone().add(V(0.4, -1.9, 3.4)), BH.clone().add(V(0.3, -1.7, 2.8)), BH.clone().add(V(0, -0.5, 0)), BH.clone().add(V(0, -0.45, 0)), 36, u, { roll0: 4, roll1: 2 }); break; }   // low hero angle
    case 'G3': { const BH = head(brad); camMove(st, BH.clone().add(V(-0.7, -0.1, 2.2)), BH.clone().add(V(-0.5, -0.08, 1.8)), BH.clone().add(V(-0.15, -0.25, 0)), BH.clone().add(V(-0.12, -0.2, 0)), 30, u, { roll0: -2, roll1: -3 }); break; }
    case 'G5': { const hm = handPos(brad, 'L').lerp(handPos(brad, 'R'), 0.5); camMove(st, hm.clone().add(V(0.3, 0.25, 1.9)), hm.clone().add(V(0.15, 0.12, 0.95)), hm, hm.clone().add(V(0, 0.05, 0)), 30, u, { ease: (x) => x * x * (3 - 2 * x), roll0: -3, roll1: 2 }); break; }   // slow-mo push to the hands
    case 'F1': camMove(st, NH.clone().add(V(0.3, 2.3, 0.5)), NH.clone().add(V(0.22, 1.75, 0.4)), NH.clone().add(V(0, 0, 0.05)), NH.clone().add(V(0, 0, 0.05)), 30, u, { ease: (x) => x, roll0: 0, roll1: 4 }); break;   // staring at the ceiling
    case 'F2': camMove(st, NH.clone().add(V(-1.7, 0.9, 0.45)), NH.clone().add(V(-1.42, 0.8, 0.38)), NH.clone().add(V(0, 0.28, 0.12)), NH.clone().add(V(0, 0.22, 0.1)), 32, u, { roll0: 2, roll1: 4.5 }); break;   // his own hands, over his face
  }
  // whips on location changes (imagination cuts get a soft whip)
  { const i = SHOTS.indexOf(sh), prev = SHOTS[i - 1], nx = SHOTS[i + 1]; let whip = 0;
    const chg = (A, B) => A && B && SETOF[A.loc] !== SETOF[B.loc];
    if (chg(prev, sh) && k < 0.12) whip = (1 - k / 0.12) * 0.14 * (i % 2 ? 1 : -1);
    if (chg(sh, nx) && sh.t1 - t < 0.08) whip = -(1 - (sh.t1 - t) / 0.08) * 0.14 * (i % 2 ? -1 : 1);
    if (fu?.uWhip) fu.uWhip.value = whip; }
  let txt = ''; for (const l of TM.lines) for (const c of l.chunks) if (t >= c.start && t < c.end + 0.12) txt = c.text;
  X.cap.textContent = txt.replace(/["“”]/g, '');
  for (let w = 0; w < (a.warm || 1); w++) { sets[set].update(t); st.render(w ? 0 : dt); }
}
