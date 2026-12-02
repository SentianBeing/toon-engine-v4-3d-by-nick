// PART 5 - "That night at 2 AM, it got worse." -> "Was it Brad?"  (2 AM Hands, 2026-11-27)
// Creative direction: a 2 AM thriller that escalates into a farce.
//   * the "duvet horizon": a low dolly across his blanket toward two open eyes in the dark
//   * Ava face-only, lying in bed, her presses getting harder (bigger rocking, the squeezed fluster face)
//   * MATCH CUT on "Like, melt.": Nate in the exact same top-down framing as Ava, melting into his pillow
//   * fists trembling on the pillow; he snaps bolt upright; the dark-mode DM typed letter by letter on the words
//   * DOLLY ZOOM on "stared at it in horror" (camera pulls back while the lens zooms in: face holds, room warps)
//   * three dots in silence + heartbeat; reply pops; cutaway to Ava's phone-lit face turning sly
//   * the phone thrown in a slow arc across the room, lands by Tyler's head; Tyler mumbles with his eyes shut
// Render: node tools/render_scene.mjs src/episodes/hands_p5.js <out.mp4> --sec 40.68 --fps 24 --look ref
import * as THREE from 'three';
import TM from './hands_p5_timing.js';
import { buildDorm, buildAvaRoom } from '../env/dorm.js';
import { motion, ACT } from '../motion.js';
import { Cloth, bodyColliders } from '../fx/cloth.js';
import { reach, handPos, lookQuat, faceSpot } from '../ik.js';
import { toonMat, canvasTex } from '../toon.js';
import { phoneProp } from '../characters/person.js';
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
const AVA = 80;

const SHOTS = [
  ['K1', 0, 'dorm'], ['K2', W('T01', 'it') - 0.08, 'dorm'],
  ['K3', S0('T02') - 0.1, 'ava'], ['K4', W('T02', 'right') - 0.1, 'ava'], ['K5', S0('T03') - 0.1, 'ava'], ['K6', W('T03', 'like') - 0.08, 'dorm'],
  ['K7', S0('T04') - 0.1, 'dorm'], ['K8', S0('T05') - 0.1, 'dorm'], ['K9', W('T05', 'you', 1) - 0.08, 'dorm'], ['K10', S0('T06') - 0.12, 'dorm'],
  ['K11', S0('T07') - 0.1, 'dorm'], ['K12', W('T07', 'then') - 0.1, 'dorm'], ['K13', S0('T08') - 0.12, 'dorm'], ['K14', S0('T09') - 0.12, 'dorm'],
  ['K15', E0('T09') - 0.55, 'ava'], ['K16', S0('T10') - 0.1, 'dorm'], ['K17', S0('T11') - 0.1, 'dorm'], ['K18', W('T11', 'was') - 0.1, 'dorm'], ['K19', E0('T11') + 0.05, 'dorm'],
].map(([id, t0, loc]) => ({ id, t0: Math.max(0, t0), loc }));
SHOTS.forEach((s, i) => { s.t1 = i + 1 < SHOTS.length ? SHOTS[i + 1].t0 : TOTAL; });
const SETOF = { dorm: 'dorm', ava: 'avaRm' };

let X = null;
function head(ch) { ch.root.updateMatrixWorld(true); return ch.J.head.localToWorld(V(0, ch.p.headR * 0.92, 0)); }
const jp = (ch, j) => { const p = V(); ch.J[j].getWorldPosition(p); return p; };
const face = (ch, e) => { if (X.expr[ch.root.uuid] !== e) { X.expr[ch.root.uuid] = e; ch.setExpression(e); } };
function camMove(studio, p0, p1, t0, t1, fov, u, { ease = accel, roll0 = 0, roll1 = 0, fov1, drift = 0.01, t = 0, shake = 0 } = {}) {
  const k = ease(u), pos = p0.clone().lerp(p1, k), tgt = t0.clone().lerp(t1, k);
  if (drift) { pos.x += Math.sin(t * 0.9) * drift; pos.y += Math.sin(t * 1.3 + 1) * drift * 0.6; }
  if (shake) { pos.x += Math.sin(t * 37) * shake; pos.y += Math.sin(t * 29 + 1) * shake; }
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
const within = (t, a, b) => t >= a && t < b;
function lookNight(studio) {
  studio.ambient.color.set('#eef0f8'); studio.ambient.intensity = 0.74;
  if (studio.hemi) { studio.hemi.color.set('#e2e6f6'); studio.hemi.groundColor.set('#2a2440'); studio.hemi.intensity = 0.42; }
  if (studio.dusk) { studio.dusk.key.color.set('#f4f4ff'); studio.dusk.key.intensity = 0.95; }
  if (studio.rim) { studio.rim.color.set('#8fa8ff'); studio.rim.intensity = 0.7; }
}
function lookWarm(studio) {
  studio.ambient.color.set('#e8dce8'); studio.ambient.intensity = 0.62;
  if (studio.hemi) { studio.hemi.color.set('#fff0e6'); studio.hemi.groundColor.set('#5a4060'); studio.hemi.intensity = 0.6; }
  if (studio.dusk) { studio.dusk.key.color.set('#fff0e2'); studio.dusk.key.intensity = 1.15; }
  if (studio.rim) { studio.rim.color.set('#ff9fd0'); studio.rim.intensity = 0.7; }
}

function TH0() { X.cast.tyler.root.updateMatrixWorld(true); const c = V(); X.cast.tyler.J.chest.getWorldPosition(c); return c.add(V(0, 0.36, 0.32)); }   /* lands flat on his chest */
function build(studio) {
  studio.clear(); if (studio.bg) studio.bg.visible = false;
  const sets = { dorm: buildDorm(0), avaRm: buildAvaRoom(AVA) };
  for (const k in sets) studio.scene.add(sets[k].root);
  sets.avaRm.root.traverse((o) => { const g = o.geometry?.parameters; if (g && Math.abs((g.width || 0) - 1.75) < 1e-3 && Math.abs((g.height || 0) - 0.22) < 1e-3) o.visible = false; });
  const nate = studio.add('mc2NoHat', { id: 'nate' });
  const tyler = studio.add('tanner', { id: 'tyler', colors: { hair: '#2a2024', top: '#5a6a86', topDark: '#465570', print: '', pants: '#3a3f4e', shoe: '#1d1d24' }, face: { anim: true, eyeR: 0.085, browLen: 0.15, browY: 0.1, eyeType: 'dot' } });
  const ava = studio.add('girl', { id: 'ava', colors: { hair: '#2e2346', top: '#f0b8cc', skirt: '#d88aa8', pants: '#d88aa8' } });
  const cast = { nate, tyler, ava };
  for (const c of Object.values(cast)) { c.anim = null; c.autoBlink = false; }
  const M = {}; for (const k in cast) M[k] = motion(cast[k]);
  const NB = { x: -2.4, z: -3.95 }, TB = { x: 2.8, z: -3.95 }, AB = { x: AVA, z: -3.4 };
  const lie = (ch, B, a) => { const Lg = ch.p.thigh + ch.p.shin + ch.p.ankleH, H = V(B.x, 0.95, B.z + 2.05 - Lg), ang = -PI / 2 * (1 - a); const root = H.clone().add(V(0, -Lg * Math.cos(ang), -Lg * Math.sin(ang))); ch.root.position.set(root.x, root.y, root.z); ch.rootY = root.y; ch.root.rotation.set(ang, 0, 0); };
  lie(nate, NB, 0); lie(tyler, TB, 0); lie(ava, AB, 0);
  for (const k in M) M[k].pose('lieRest', { snap: true });
  for (const k in M) M[k].update(1 / 24);
  const duvetTex = canvasTex(512, 512, (ctx, w, h) => { ctx.fillStyle = '#26306e'; ctx.fillRect(0, 0, w, h); ctx.strokeStyle = 'rgba(15,20,60,0.35)'; ctx.lineWidth = 3; for (let i = 1; i < 6; i++) { ctx.beginPath(); ctx.moveTo(0, i * h / 6); ctx.lineTo(w, i * h / 6); ctx.stroke(); } ctx.fillStyle = '#e2a53a'; ctx.fillRect(0, h * 0.055, w, h * 0.05); ctx.fillStyle = '#1d2659'; ctx.fillRect(0, 0, w, h * 0.03); });
  const cloth = new Cloth({ nx: 30, nz: 40, w: 2.3, l: 3.05, origin: V(NB.x, 1.75, NB.z - 0.85), thick: 0.1, mat: toonMat('#ffffff', { map: duvetTex, side: THREE.DoubleSide, soft: true }) });
  const bedCol = [{ type: 'box', min: V(NB.x - 0.8, 0.375, NB.z - 2.15), max: V(NB.x + 0.8, 0.725, NB.z + 2.15) }, { type: 'box', min: V(NB.x - 0.9, 0, NB.z - 2.25), max: V(NB.x + 0.9, 0.4, NB.z + 2.25) }, { type: 'box', min: V(NB.x - 0.55, 0.73, NB.z - 2.05), max: V(NB.x + 0.55, 0.93, NB.z - 1.45) }];
  cloth.colliders = [...bodyColliders(nate, 0.02), ...bedCol]; cloth.settle(360); studio.scene.add(cloth.mesh);
  const phone = phoneProp(); phone.scale.setScalar(1.25); studio.scene.add(phone); phone.userData.screen.material = phone.userData.screen.material.clone();
  const starTex = canvasTex(128, 128, (ctx) => { ctx.translate(64, 64); ctx.fillStyle = '#fff6c8'; ctx.strokeStyle = '#1b2142'; ctx.lineWidth = 6; ctx.beginPath(); for (let i = 0; i < 10; i++) { const r = i % 2 ? 22 : 58, a2 = i * Math.PI / 5; ctx.lineTo(Math.sin(a2) * r, -Math.cos(a2) * r); } ctx.closePath(); ctx.fill(); ctx.stroke(); });
  const bonk = new THREE.Mesh(new THREE.PlaneGeometry(0.3, 0.3), new THREE.MeshBasicMaterial({ map: starTex, transparent: true, depthWrite: false })); bonk.visible = false; studio.scene.add(bonk);
  const aPhone = phoneProp(); aPhone.scale.setScalar(1.25); studio.scene.add(aPhone);
  const bubble = new THREE.Mesh(new THREE.SphereGeometry(0.1, 20, 14), new THREE.MeshBasicMaterial({ color: '#cfeaff', transparent: true, opacity: 0.55, depthWrite: false })); bubble.visible = false; studio.scene.add(bubble);
  const shine = new THREE.Mesh(new THREE.CircleGeometry(0.025, 10), new THREE.MeshBasicMaterial({ color: '#ffffff' })); shine.position.set(-0.04, 0.045, 0.085); bubble.add(shine);
  const ui = makeHandsUI();
  let cap = document.getElementById('cap'); if (!cap) { cap = document.createElement('div'); cap.id = 'cap'; document.body.appendChild(cap); }
  cap.style.cssText = 'position:fixed;left:0;right:0;bottom:7%;text-align:center;z-index:200;font:700 5.2vh Fredoka,sans-serif;color:#fff;-webkit-text-stroke:0.9vh #11142a;paint-order:stroke fill;letter-spacing:0.02em';
  X = { bubble, bonk, studio, sets, cast, M, NB, TB, AB, lie, cloth, bedCol, phone, aPhone, ui, cap, last: 0, expr: {}, ik: {} };
}

export default async function (studio, a = {}) {
  const t = a.t || 0;
  if (!X || (a.frame === 0 && X.last > t)) build(studio);
  const dt = Math.max(0, Math.min(0.1, t - X.last)) || 1 / 24; X.last = t;
  const { sets, cast, M, ui, NB, TB, AB } = X;
  const { nate, tyler, ava } = cast;
  const sh = SHOTS.find((s) => t < s.t1) || SHOTS[SHOTS.length - 1], u = clamp((t - sh.t0) / (sh.t1 - sh.t0)), k = t - sh.t0;
  const set = SETOF[sh.loc];
  for (const n in sets) sets[n].root.visible = n === set;
  nate.root.visible = tyler.root.visible = X.cloth.mesh.visible = set === 'dorm'; ava.root.visible = set === 'avaRm';
  X.phone.visible = false; X.aPhone.visible = false; X.bonk.visible = false; X.bubble.visible = false;
  for (const c of Object.values(cast)) { c.lipSync = null; c.motion.talk(0); c.motion.lookAt(null); c.motion.breath = 1; c.motion.breathRate = 1; }
  ui.hide();
  const fu = studio.final?.uniforms; if (fu?.uWhip) fu.uWhip.value = 0;
  const mN = M.nate, mT = M.tyler, mA = M.ava;

  // ============================================================ NATE (and Tyler) in the dark dorm
  const tUp = S0('T05') + 0.15, tDown = E0('T11') + 0.15;
  let sitN = 0; if (t >= tUp) sitN = sm((t - tUp) / 0.22); if (t >= tDown) sitN = 1 - sm((t - tDown) / 0.4);   // bolt upright: fast
  X.lie(nate, NB, sitN); X.lie(tyler, TB, 0);
  const melt = within(t, W('T03', 'like') - 0.1, S0('T04') + 0.4) ? sm((t - W('T03', 'like') + 0.1) / 0.8) : 0;
  nate.root.position.y -= melt * 0.08; nate.rootY = nate.root.position.y;   // sinks into the pillow
  const NH = head(nate), TH = head(tyler);
  const pillowL = V(NB.x + 0.5, 0.95, NB.z - 1.75), pillowR = V(NB.x - 0.5, 0.95, NB.z - 1.75);
  const tSend = W('T07', 'send'), tThrow = W('T10', 'threw') + 0.12, tLand = tThrow + 0.75; if (!X.landAt) X.landAt = TH0(); const landAt = X.landAt;
  if (set === 'dorm') {
    lookNight(studio); sets.dorm.setLamp(0); if (sets.dorm.moon) sets.dorm.moon.intensity = 0.3;
    sets.dorm.clock.set(t < W('T01', 'am') ? '1:59' : '2:0' + Math.min(9, 1 + Math.floor(t / 8)), Math.floor(t * 2) % 2 === 0);
    // Tyler: asleep. Mumbles "Was it Brad?" with his eyes shut, scratches, rolls toward the wall
    mT.pose('lieRest'); face(tyler, t < W('T11', 'was') - 0.3 ? 'm_sleepy' : t < E0('T11') ? 'm_sleepy' : 'm_sleepSmile');
    const tPop = W('T11', 'brad') + 0.18;
    if (t >= tLand && t < tPop + 0.25) {   // the snot bubble breathes in and out of his nose, pops on "Brad?"
      tyler.root.updateMatrixWorld(true); const R0 = tyler.p.headR, nose = tyler.J.head.localToWorld(V(0.03 * R0, R0 * 0.92 - 0.3 * R0, 1.04 * R0));
      if (t < tPop) { const br = 0.55 + 0.45 * Math.sin(t * 2.6), sz = 0.45 + br * 0.75; X.bubble.visible = true; X.bubble.scale.setScalar(sz); X.bubble.position.copy(nose).add(V(0, 0.07 * sz, 0.04 * sz)); X.bubble.quaternion.copy(studio.camera.quaternion); }
      else { const q = (t - tPop) / 0.25; X.bonk.visible = true; X.bonk.position.copy(nose).add(V(0, 0.1, 0.05)); X.bonk.quaternion.copy(studio.camera.quaternion); X.bonk.scale.setScalar(0.4 + q * 0.6); X.bonk.material.opacity = 1 - q; }
    }
    if (within(t, E0('T11') + 0.05, E0('T11') + 0.6)) tyler.lipSync = Math.max(0, Math.sin((t - E0('T11')) * 20)) * 0.35;   // lip smack
    if (within(t, W('T11', 'was'), E0('T11'))) { tyler.lipSync = env(t) * 0.7; mT.talk(0.2); }
    if (within(t, tLand, tLand + 0.4)) mT.gesture({ head: [0, 14, 0], chest: [0, 6, 0] }, { hold: 0.2 });   // the phone lands: he stirs, doesn't wake
    if (within(t, E0('T11') - 0.2, TOTAL)) { const g = ikArms(tyler, 'scratch', { R: faceSpot(tyler, 'cheek', -1).add(V(0, 0.05, 0.05)) }); hold(mT, g); }
    // Nate
    if (sitN < 0.5) {
      mN.pose(t < S0('T04') ? 'lieRest' : 'lieGrip');
      if (within(t, S0('T04') - 0.1, tUp)) {   // fists clamp the pillow corners and tremble
        const tr = Math.sin(t * 46) * 0.012; const g = ikArms(nate, 'pillow', { L: pillowL.clone().add(V(0, 0.05 + tr, 0)), R: pillowR.clone().add(V(0, 0.05 - tr, 0)) }, { elbowDown: false }); hold(mN, g);
        mN.breath = 3; mN.breathRate = 3.4;
      }
      face(nate, t < W('T01', 'it') ? 'm_stunned' : t < S0('T02') ? 'm_shocked' : t < W('T03', 'like') - 0.1 ? 'm_ache' : t < S0('T04') ? 'm_bliss4' : t < tUp ? 'm_pain' : t < tDown + 0.5 ? 'm_panic' : 'm_peek');
      if (melt > 0) mN.pose({ ...ACT.lieRest, head: [-8 * melt, 0, 10 * melt], shoulder_L: [0, 0, 8 + melt * 10], shoulder_R: [0, 0, -8 - melt * 10], elbow_L: [-10 * melt, 0, 0], elbow_R: [-10 * melt, 0, 0] });   // goes limp
    } else {
      const tw = within(t, tThrow - 0.4, tThrow) ? -20 : within(t, tThrow, tThrow + 0.6) ? 38 : 0;   // coil away, then whip toward Tyler
      mN.pose({ ...ACT.sitUpBed, spine: [6, tw * 0.4, 0], chest: [0, tw, 0], head: [10, tw * 0.3, 0] });
      // grabs the phone off the nightstand, types with his thumb, throws it
      const stand = V(-0.9, 1.05, -4.95);
      let hand = null;
      if (t < W('T05', 'grabbed')) hand = null;
      const fwd = V(0, 0, 1), heldAt = NH.clone().add(V(0.05, -0.95, 0.95));   // out in front at chest height: arms read clearly
      const typing = within(t, S0('T06') - 0.1, E0('T06')), jab = typing ? Math.max(0, Math.sin(t * 2 * PI * 6.5)) ** 3 : 0;   // ~6.5 jabs a second, punchy
      const stab = within(t, tSend - 0.12, tSend + 0.25) ? Math.sin(clamp((t - tSend + 0.12) / 0.37) * PI) : 0;   // THE send
      const held = heldAt.clone().add(V(0, -jab * 0.045 - stab * 0.12, -stab * 0.05));
      X.heldAt = held;
      if (t < W('T05', 'grabbed') + 0.35) hand = stand.clone().lerp(held, sm((t - W('T05', 'grabbed')) / 0.35));
      else if (t < tThrow - 0.35) hand = held;
      else if (t < tThrow) hand = NH.clone().add(V(-0.45, 0.25, -0.45)).lerp(NH.clone().add(V(-0.3, 0.42, -0.5)), sm((t - (tThrow - 0.35)) / 0.35));   // cocked back over the shoulder
      else if (t < tThrow + 0.45) hand = NH.clone().add(V(0.95, 0.05, 0.35)).lerp(NH.clone().add(V(0.7, -0.55, 0.45)), sm((t - tThrow - 0.15) / 0.3));   // release toward Tyler, follow-through down
      const twoHands = hand && t >= W('T05', 'grabbed') + 0.35 && t < tThrow - 0.35;
      if (hand) { const tg = twoHands ? { R: hand.clone().add(V(-0.13, -0.04, 0)), L: hand.clone().add(V(0.13, -0.04, 0)) } : { R: hand }; const g = ikArms(nate, twoHands ? 'phone2' : 'phone', tg, { elbowDown: false, iters: 60 }); hold(mN, g); }
      if (twoHands) { const jb = within(t, S0('T06') - 0.1, E0('T06')) ? Math.max(0, Math.sin(t * 2 * PI * 6.5)) ** 3 : 0; mN.gesture({ head: [-2 + jb * 6, 0, Math.sin(t * 3) * 3], spine: [5, 0, 0], chest: [4, 0, 0] }, { hold: 1 / 24 * 1.5 }); }   // hunched over it, head bobbing with every jab
      if (t >= W('T05', 'grabbed') && t < tThrow) { X.phone.scale.setScalar(1.25); X.phone.visible = true; const pp = twoHands ? X.heldAt.clone().add(V(0, 0.12, 0)) : handPos(nate, 'R').add(V(0, 0.1, 0)); X.phone.position.copy(pp); X.phone.quaternion.copy(lookQuat(pp, NH)); mN.lookAt(pp.clone().add(V(0, 0.55, 0.2))); }
      face(nate, t < W('T05', 'grabbed') ? 'm_determined' : t < tSend ? 'm_irritated' : t < W('T07', 'then') ? 'm_stunned' : t < S0('T08') ? 'm_horror' : t < S0('T09') ? 'm_nervous' : t < S0('T10') ? 'm_panic' : t < tThrow + 0.4 ? 'm_grumpy' : 'm_awkward');
      if (t >= W('T07', 'then')) { mN.breath = 3; mN.breathRate = 3.2; }
      if (within(t, tThrow + 0.3, tDown)) mN.lookAt(landAt);
    }
    // the phone in flight: slow arc with a tumble, a bounce on Tyler's pillow
    if (t >= tThrow) {
      X.phone.visible = true; const q = clamp((t - tThrow) / (tLand - tThrow)), from = NH.clone().add(V(0.9, 0.1, 0.5));
      const p = from.clone().lerp(landAt, q); p.y += Math.sin(q * PI) * 1.6;
      if (t > tLand) p.y = landAt.y + Math.abs(Math.sin((t - tLand) * 16)) * 0.08 * Math.exp(-(t - tLand) * 5);
      X.phone.position.copy(p);
      if (t <= tLand) { X.phone.rotation.set(q * 9, q * 4, q * 2); X.phone.scale.setScalar(1.25 + Math.sin(q * PI) * 0.6); X.phone.userData.screen.material.color.set('#2a2f3e'); }
      else { X.phone.rotation.set(-PI / 2, 0, 0.5); X.phone.scale.setScalar(1.6); X.phone.userData.screen.material.color.set('#9fd8ff'); }   // flat on his chest, screen glowing
      if (t > tLand && t < tLand + 0.4) { const q2 = (t - tLand) / 0.4; X.bonk.visible = true; X.bonk.position.copy(landAt).add(V(0, 0.3 + q2 * 0.25, 0)); X.bonk.quaternion.copy(studio.camera.quaternion); X.bonk.scale.setScalar(0.6 + q2 * 1.2); X.bonk.material.opacity = 1 - q2; }
    }
    // live duvet: tucked at his chest while he lies, falls to his lap when he bolts up
    X.cloth.unpinAll();
    if (sitN < 0.3) { const c = jp(nate, 'chest'), sL = jp(nate, 'shoulder_L'), sR = jp(nate, 'shoulder_R'), n = X.cloth.nx; for (let i = 0; i < n; i++) { const q = i / (n - 1); if (q < 0.18 || q > 0.82) continue; const w = (q - 0.18) / 0.64, p = sR.clone().lerp(sL, w); p.z = c.z + 0.1; p.y = Math.max(p.y, c.y) + 0.28 + Math.sin(w * PI) * 0.06; X.cloth.pins.set(i, () => p); } }
    if (sitN >= 0.3 && t < tDown + 0.3) { const hL = jp(nate, 'hip_L'), hR = jp(nate, 'hip_R'), n = X.cloth.nx; for (let i = 0; i < n; i++) { const q = i / (n - 1); if (q < 0.12 || q > 0.88) continue; const w = (q - 0.12) / 0.76, p = hR.clone().lerp(hL, w); p.x += (w - 0.5) * 0.7; p.y += 0.32 + Math.sin(w * PI) * 0.08; p.z += 0.28; X.cloth.pins.set(i, () => p); } }   // tucked across his lap
    if (t >= tDown + 0.3) { const k2 = sm((t - tDown - 0.3) / 0.5), n = X.cloth.nx; for (let i = 0; i < n; i++) { const q = i / (n - 1); if (q < 0.25 || q > 0.75) continue; const ang = (q - 0.5) * PI * 0.9, hc = NH; X.cloth.pins.set(i, () => V(hc.x + Math.sin(ang) * 0.62, hc.y + Math.cos(ang) * 0.5 * k2 + 0.1, hc.z - 0.1 * k2 + 0.4 * (1 - k2))); } }   // over his head
    X.cloth.colliders = [...bodyColliders(nate, 0.02), ...X.bedCol];
    for (let i = 0; i < 3; i++) X.cloth.step(1 / 72, 12, t); X.cloth.update();
  }
  // ============================================================ AVA: face only, lying in her bed
  if (set === 'avaRm') {
    lookWarm(studio); sets.avaRm.lamp.setOn(0.4);
    X.lie(ava, AB, 0);
    const harder = t < S0('T03') ? 1.6 : 1.0, ph = t * 2.2 * harder, press = Math.max(0, Math.sin(ph * 2)), bob = Math.sin(ph * 2) * 0.5 + 0.5;
    if (sh.id !== 'K15') { ava.root.position.y += bob * 0.1 * harder; ava.root.position.z += bob * 0.05; ava.rootY = ava.root.position.y; }
    const meltA = sh.id === 'K5' ? sm(k / 1.8) : 0;
    mA.pose({ ...ACT.lieRest, head: [-6 - press * 8 + meltA * 6, 0, 5 + Math.sin(ph) * 2 + meltA * 10], chest: [-3 - press * 3, 0, 0] });
    const pi = Math.floor(ph * 2 / PI), alt = pi % 2;
    if (sh.id === 'K3' || sh.id === 'K4') face(ava, press > 0.6 ? (alt ? 'g_fluster' : 'g_bliss3') : press > 0.25 ? 'g_bliss' : 'g_fluster');   // harder: more squeezing
    if (sh.id === 'K5') face(ava, k < 0.6 ? 'g_bliss3' : 'g_bliss4');
    if (sh.id === 'K15') {   // she's holding her phone over her face, reading his text. Eyes narrow.
      const AH = head(ava), pp = AH.clone().add(V(0.4, 0.5, 0.36)); X.aPhone.visible = true; X.aPhone.position.copy(pp); X.aPhone.quaternion.copy(lookQuat(pp, AH));
      const g = ikArms(ava, 'aphone', { R: pp.clone().add(V(0, -0.06, 0)) }, { elbowDown: false }); hold(mA, g);
      face(ava, k < 0.45 ? 'g_suspicious' : 'g_mischief');
    }
  }

  // ============================================================ CAMERA
  const st = studio;
  const avaFace = (sd = 1) => { if (X.avaShot !== sh.id) { X.avaShot = sh.id; X.ah0 = head(ava).sub(V(0, 0.05, 0.025)); } return X.ah0; };
  switch (sh.id) {
    case 'K1': { const f = V(NB.x + 0.15, 1.3, NB.z + 2.6); camMove(st, f.clone().add(V(0, 0.75, 1.2)), NH.clone().add(V(0.05, 0.95, 1.6)), NH.clone().add(V(0, 0.1, 0)), NH.clone().add(V(0, 0.05, 0)), 34, u, { ease: sm, roll0: 0, roll1: 2, t }); break; }   // the duvet horizon -> two open eyes
    case 'K2': { const ks = sm(k / 0.14), p = NH.clone().add(V(0.25, 2.2 - ks * 0.7, 0.5 - ks * 0.12)); st.setCamera({ pos: p.toArray(), target: NH.clone().add(V(0, 0, 0.05)).toArray(), fov: 30, roll: 3 }); break; }   // snap: "it got worse"
    case 'K3': case 'K4': case 'K5': { const A = avaFace(); const tight = sh.id === 'K4' ? 0.82 : 1; camMove(st, A.clone().add(V(0.3, 1.85 * tight, 0.62 * tight)), A.clone().add(V(0.22, 1.5 * tight, 0.52 * tight)), A.clone().add(V(0, 0.38, 0)), A.clone().add(V(0, 0.38, 0)), 28, u, { ease: sh.id === 'K5' ? (x) => x : accel, roll0: 3, roll1: 1.5, t }); break; }
    case 'K6': { if (X.nShot !== 'K6') { X.nShot = 'K6'; X.nh0 = NH.clone(); } const A = X.nh0; camMove(st, A.clone().add(V(0.3, 1.85, 0.62)), A.clone().add(V(0.22, 1.5, 0.52)), A.clone().add(V(0, 0.32, 0)), A.clone().add(V(0, 0.32, 0)), 28, u, { ease: (x) => x, roll0: 3, roll1: 1.5, t }); break; }   // MATCH CUT: same framing as hers
    case 'K7': { const m = pillowL.clone().lerp(pillowR, 0.5); camMove(st, m.clone().add(V(0.4, 1.7, 1.2)), m.clone().add(V(0.3, 1.45, 1.0)), m.clone().add(V(0, 0.1, 0.3)), m.clone().add(V(0, 0.1, 0.35)), 34, u, { roll0: -3, roll1: -1, shake: 0.006, t }); break; }   // fists on the pillow, trembling
    case 'K8': camMove(st, V(NB.x + 0.6, 1.0, NB.z + 3.2), V(NB.x + 0.5, 1.15, NB.z + 2.6), NH.clone().add(V(0, -0.6, 0)), NH.clone().add(V(0, -0.3, 0)), 36, u, { roll0: 4, roll1: 0, t }); break;   // low from the foot: he bolts up into frame
    case 'K9': camMove(st, NH.clone().add(V(1.2, -0.45, 2.5)), NH.clone().add(V(1.0, -0.42, 2.15)), NH.clone().add(V(0, -0.55, 0.35)), NH.clone().add(V(0, -0.5, 0.3)), 32, u, { roll0: -1, roll1: 1, t }); break;
    case 'K10': case 'K11': { const p0 = NH.clone().add(V(1.35, -0.4, 2.0)); camMove(st, p0, p0.clone().add(V(-0.2, 0, -0.2)), NH.clone().add(V(-0.7, -0.45, 0.55)), NH.clone().add(V(-0.6, -0.42, 0.5)), 34, u, { t });
      ui.chat(t - SHOTS.find((s) => s.id === 'K10').t0, { x: -42, dimOn: 0.35, typed: clamp((t - S0('T06')) / (E0('T06') - S0('T06') - 0.15)), sentK: t >= tSend ? t - tSend : -1 }); break; }
    case 'K12': { const q = sm(u), fov = 42 - q * 24, d = 1.55 * Math.tan(21 * PI / 180) / Math.tan(fov / 2 * PI / 180); const dir = V(0.5, -0.22, 0.84).normalize();   // DOLLY ZOOM
      const p = NH.clone().add(dir.multiplyScalar(d)); st.setCamera({ pos: p.toArray(), target: NH.clone().add(V(0, -0.08, 0)).toArray(), fov, roll: q * 2 }); break; }
    case 'K13': case 'K14': { camMove(st, NH.clone().add(V(1.2, -0.3, 1.8)), NH.clone().add(V(1.0, -0.28, 1.55)), NH.clone().add(V(-0.7, -0.1, 0.4)), NH.clone().add(V(-0.65, -0.1, 0.4)), 32, u, { t });
      ui.chat(t - SHOTS.find((s) => s.id === 'K10').t0 + 3, { x: 0, dimOn: 0.75, enter: 0.01, zoom: 1.18, sentK: t - tSend, dots: t >= W('T08', 'dots') - 0.2, replyK: t >= S0('T09') - 0.05 ? t - (S0('T09') - 0.05) : -1 }); break; }   // centre frame, room gone dark
    case 'K15': { const A = avaFace(); camMove(st, A.clone().add(V(0.22, 1.8, 0.6)), A.clone().add(V(0.18, 1.5, 0.5)), A.clone().add(V(0, 0.38, 0)), A.clone().add(V(0, 0.38, 0)), 28, u, { roll0: 2, roll1: 4, t }); break; }
    case 'K16': { const c = NH.clone().lerp(TH, 0.5); camMove(st, c.clone().add(V(0, 1.6, 5.4)), c.clone().add(V(0.3, 1.5, 4.8)), NH.clone().lerp(TH, clamp((t - tThrow) / 0.75) * 0.8 + 0.1), NH.clone().lerp(TH, clamp((t - tThrow) / 0.75) * 0.85 + 0.12), 40, u, { ease: sm, t }); break; }   // wide: the arc across the room
    case 'K17': camMove(st, TH.clone().add(V(0.3, 2.1, 1.35)), TH.clone().add(V(0.25, 1.85, 1.15)), TH.clone().add(V(0, 0.05, 0.42)), TH.clone().add(V(0, 0.05, 0.38)), 32, u, { roll0: -3, roll1: -1, t }); break;   // the phone lands by his head
    case 'K18': camMove(st, TH.clone().add(V(0.22, 1.6, 0.62)), TH.clone().add(V(0.18, 1.35, 0.52)), TH.clone().add(V(0, 0.32, 0.04)), TH.clone().add(V(0, 0.32, 0.03)), 30, u, { roll0: -2, roll1: -4, t }); break;   // "Was it Brad?" eyes shut
    case 'K19': camMove(st, NH.clone().add(V(0.35, 2.0, 0.6)), NH.clone().add(V(0.3, 1.7, 0.5)), NH.clone().add(V(0, 0, 0.05)), NH.clone().add(V(0, 0, 0.05)), 32, u, { roll0: 2, roll1: 4, t }); break;   // he pulls the duvet over his head
  }
  // whips on location changes
  { const i = SHOTS.indexOf(sh), prev = SHOTS[i - 1], nx = SHOTS[i + 1]; let whip = 0; const chg = (A, B) => A && B && SETOF[A.loc] !== SETOF[B.loc];
    if (chg(prev, sh) && k < 0.12) whip = (1 - k / 0.12) * 0.14 * (i % 2 ? 1 : -1);
    if (chg(sh, nx) && sh.t1 - t < 0.08) whip = -(1 - (sh.t1 - t) / 0.08) * 0.14 * (i % 2 ? -1 : 1);
    if (fu?.uWhip) fu.uWhip.value = whip; }
  let txt = ''; for (const l of TM.lines) for (const c of l.chunks) if (t >= c.start && t < c.end + 0.12) txt = c.text;
  X.cap.textContent = (within(t, S0('T06') - 0.05, E0('T06') + 0.2) || within(t, S0('T09') - 0.05, E0('T09') + 0.2)) ? '' : txt.replace(/["“”]/g, '');   // the phone screen carries the text itself
  for (let w = 0; w < (a.warm || 1); w++) { sets[set].update(t); st.render(w ? 0 : dt); }
}
