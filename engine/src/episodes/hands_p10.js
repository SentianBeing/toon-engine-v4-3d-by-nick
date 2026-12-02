// PART 10 (finale) - "That night, your phone buzzed." -> the end question  (2 AM Hands, 2026-11-27)
// Creative direction: PEAK sus, everything a double meaning, his faces turned up to 11, hers slow and knowing.
//   * 1 AM, dark dorm. The phone buzzes on the nightstand and lights his face. The DM thread plays phone-left / his face-right,
//     a reaction per message: curious, hopeful, suspicious... "bath." SNAP ECU ring eyes, "a long one." nosebleed + steam.
//   * "with that lavender oil you like so much": the bath insert - her hand tips the little purple bottle, drops into the foam,
//     rings spread; her face in the bubbles, a sideways look up at us, a wink. Cut back: "AVA!" he jolts up yelling at the phone.
//   * he prays: eyes squeezed, hands clasped, a holy light from above. "Then you feel it." eyes snap open.
//   * "warm water, slowly rising" plays on BOTH of them: she sinks into the bubbles; translucent warm water rises over HIM in bed,
//     he melts, "inch by inch" pure bliss. "Her heart": a glowing heart thumps on his chest; her bath water ripples on every beat.
//   * "She's just lying there. Thinking." - top-down on her face, still, eyes to the ceiling... they slide to us. "...".
//   * last text, three dots that come and go (hope / despair / hope), "wouldn't you like to know" - she sinks to her eyes, blowing bubbles.
//   * Tyler: "Bro. Is it Brad?" (snot bubble). "THERE. IS. NO. BRAD." four punch-ins. Blanket over his head, the heart still
//     thumping through it, in sync with the ripples in her bath. He peeks out at us for the question.
// Ava is ALWAYS face-only in an opaque bubble bath, wearing her top (her pink top under the foam).
// Render: node tools/render_scene.mjs src/episodes/hands_p10.js <out.mp4> --sec 98.48 --fps 24 --look ref
import * as THREE from 'three';
import TM from './hands_p10_timing.js';
import { buildDorm } from '../env/dorm.js';
import { buildAvaBath } from '../env/hands_sets.js';
import { motion, ACT } from '../motion.js';
import { Cloth, bodyColliders } from '../fx/cloth.js';
import { reach, handPos, lookQuat, faceSpot } from '../ik.js';
import { POSES } from '../rig.js';
import { toonMat, canvasTex } from '../toon.js';
import { phoneProp } from '../characters/person.js';
import { makeHandsUI } from './hands_ui.js';

const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
const PI = Math.PI, clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const sm = (x) => { x = clamp(x); return x * x * (3 - 2 * x); };
const accel = (u) => 0.62 * u + 0.38 * u * u;
const ryan = (u) => 0.25 * u + 0.75 * u * u * u;
const lin = (x) => x;
const LN = Object.fromEntries(TM.lines.map((l) => [l.id, l]));
const norm = (s) => s.toLowerCase().replace(/[^a-z0-9']/g, '').replace(/^'+|'+$/g, '');
function W(id, w, n = 0) { const l = LN[id]; let k = 0; for (const x of l.words) if (norm(x.w) === norm(w)) { if (k++ === n) return x.s; } throw new Error('word ' + w + ' #' + n + ' not in ' + id); }
const S0 = (id) => LN[id].start, E0 = (id) => LN[id].end;
export const TOTAL = TM.duration;
const BATH = 1200;

const SHOTS = [
  ['N1', 0, 'dorm'], ['N2', W('V01', 'it') - 0.1, 'dorm'],
  ['C1', S0('V02') - 0.1, 'dorm'], ['C2', S0('V04') - 0.1, 'dorm'], ['C3', S0('V05') - 0.1, 'dorm'], ['C4', S0('V06') - 0.1, 'dorm'], ['C4b', W('V06', 'bath') - 0.05, 'dorm'],
  ['C5', S0('V07') - 0.1, 'dorm'], ['C5b', W('V07', 'one') - 0.05, 'dorm'], ['C6', S0('V08') - 0.1, 'dorm'],
  ['B1a', S0('V09') - 0.1, 'bath'], ['B1b', W('V09', 'you') - 0.1, 'bath'],
  ['C7', S0('V10') - 0.1, 'dorm'], ['C8', S0('V11') - 0.1, 'dorm'],
  ['P1', S0('V12') - 0.1, 'dorm'], ['P2', W('V12', 'you', 1) - 0.1, 'dorm'], ['F1', S0('V13') - 0.1, 'dorm'],
  ['B2', S0('V14') - 0.1, 'bath'], ['N3', W('V14', 'slowly') - 0.1, 'dorm'], ['B3', W('V14', 'your') - 0.1, 'bath'], ['N4', W('V14', 'inch') - 0.1, 'dorm'],
  ['H1', S0('V15') - 0.1, 'dorm'], ['H2', S0('V16') - 0.1, 'dorm'], ['H3', W('V16', "it's") - 0.1, 'bath'], ['H4', W('V16', 'way') - 0.1, 'dorm'],
  ['S1', S0('V17') - 0.1, 'dorm'], ['L1', S0('V18') - 0.1, 'bath'], ['L2', S0('V19') - 0.1, 'bath'],
  ['Z1', S0('V20') - 0.1, 'dorm'], ['Z2', S0('V21') - 0.1, 'dorm'], ['Z3', S0('V22') - 0.1, 'dorm'], ['Z4', S0('V23') - 0.1, 'dorm'],
  ['Z5', S0('V24') - 0.1, 'dorm'], ['Z6', W('V24', 'they') - 0.1, 'dorm'], ['Z7', W('V24', 'then') - 0.1, 'dorm'], ['Z8', S0('V25') - 0.1, 'dorm'], ['B4', W('V25', 'like') - 0.1, 'bath'],
  ['T1', S0('V26') - 0.1, 'dorm'], ['T2', W('V26', 'bro') - 0.1, 'dorm'],
  ['X1', S0('V27') - 0.1, 'dorm'], ['X2', W('V27', 'is') - 0.06, 'dorm'], ['X3', W('V27', 'no') - 0.06, 'dorm'], ['X4', W('V27', 'brad') - 0.06, 'dorm'],
  ['E1', S0('V28') - 0.1, 'dorm'], ['E2', W('V28', 'your', 1) - 0.1, 'dorm'], ['E3', W('V28', 'hers') - 0.1, 'bath'],
  ['O1', S0('V29') - 0.1, 'dorm'], ['O2', W('V29', 'comment') - 0.1, 'dorm'],
].map(([id, t0, loc]) => ({ id, t0: Math.max(0, t0), loc }));
SHOTS.forEach((s, i) => { s.t1 = i + 1 < SHOTS.length ? SHOTS[i + 1].t0 : TOTAL; });
const SETOF = { dorm: 'dorm', bath: 'bath' };
const THREAD_SHOTS = new Set(['C1', 'C2', 'C3', 'C4', 'C5', 'C6', 'C8', 'Z2', 'Z4', 'Z5', 'Z6', 'Z7', 'Z8']);

let X = null;
function head(ch) { ch.root.updateMatrixWorld(true); return ch.J.head.localToWorld(V(0, ch.p.headR * 0.92, 0)); }
const jp = (ch, j) => { const p = V(); ch.J[j].getWorldPosition(p); return p; };
const face = (ch, e) => { if (X.expr[ch.root.uuid] !== e) { X.expr[ch.root.uuid] = e; ch.setExpression(e); } };
function sitAt(ch, x, seat, z, ry) { const Lg = ch.p.thigh + ch.p.shin + ch.p.ankleH; ch.rootY = seat - Lg; ch.root.position.set(x, ch.rootY, z); ch.root.rotation.set(0, ry, 0); }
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
function look(studio, amb, ai, hemi, ground, hi, key, ki, rim, ri) {
  studio.ambient.color.set(amb); studio.ambient.intensity = ai;
  if (studio.hemi) { studio.hemi.color.set(hemi); studio.hemi.groundColor.set(ground); studio.hemi.intensity = hi; }
  if (studio.dusk) { studio.dusk.key.color.set(key); studio.dusk.key.intensity = ki; }
  if (studio.rim) { studio.rim.color.set(rim); studio.rim.intensity = ri; }
}
const lookNight = (s) => look(s, '#e6eaf8', 0.68, '#dfe4f6', '#2a2440', 0.42, '#eef0ff', 0.9, '#8fa8ff', 0.7);
const lookBath = (s) => look(s, '#ffe4d6', 0.62, '#ffd8c4', '#4a3050', 0.5, '#ffd6b0', 1.0, '#ff9ad0', 0.95);
// heart rate (beats per second) over the story: calm -> racing -> pounding -> "just as fast as hers"
function bps(t) { if (t < S0('V16')) return 1.1; if (t < W('V16', 'pounding')) return 2.0; if (t < S0('V17')) return 2.7; if (t < S0('V28')) return 2.2; return 2.9 - sm((t - S0('V29')) / 6) * 1.3; }
function beatPhase(t) { if (!X.bph) X.bph = { t: 0, p: 0 }; const B = X.bph; if (t < B.t) { B.t = 0; B.p = 0; } while (B.t < t) { const d = Math.min(1 / 24, t - B.t); B.p += d * bps(B.t); B.t += d; } return B.p; }

function build(studio) {
  studio.clear(); if (studio.bg) studio.bg.visible = false;
  const sets = { dorm: buildDorm(0), bath: buildAvaBath(BATH) };
  for (const k in sets) studio.scene.add(sets[k].root);
  const nate = studio.add('mc2NoHat', { id: 'nateN' });
  const tyler = studio.add('tanner', { id: 'tyler', colors: { hair: '#2a2024', top: '#5a6a86', topDark: '#465570', print: '', pants: '#3a3f4e', shoe: '#1d1d24' }, face: { anim: true, eyeR: 0.085, browLen: 0.15, browY: 0.1, eyeType: 'dot' } });
  const ava = studio.add('girl', { id: 'avaB', outfit: 'hoodie', colors: { hair: '#2e2346', top: '#f0b8cc', pants: '#d88aa8', skirt: '#d88aa8', accent: '#ffffff' } });   // she keeps her top on
  ava.J.chest.children.forEach((o) => { if (o.geometry?.type === 'TorusGeometry') o.visible = false; });   // no collar / hood ring on her neck (user)
  for (const j of ['shoulder_R', 'elbow_R', 'shoulder_L', 'elbow_L']) ava.J[j].children.forEach((o) => o.traverse((m) => { if (m.isMesh && m.material && m.material.side !== THREE.BackSide && m.material.color) { m.material = m.material.clone(); m.material.color.set('#f1f1ee'); } }));   // bare arms: no pink sleeve in the drip shot (user)
  const cast = { nate, tyler, ava };
  for (const c of Object.values(cast)) { c.anim = null; c.autoBlink = false; }
  const M = {}; for (const k in cast) M[k] = motion(cast[k]);
  const NB = { x: -2.4, z: -3.95 }, TB = { x: 2.8, z: -3.95 };
  const lie = (ch, B, a) => { const Lg = ch.p.thigh + ch.p.shin + ch.p.ankleH, H = V(B.x, 0.95, B.z + 2.05 - Lg), ang = -PI / 2 * (1 - a); const root = H.clone().add(V(0, -Lg * Math.cos(ang), -Lg * Math.sin(ang))); ch.root.position.set(root.x, root.y, root.z); ch.rootY = root.y; ch.root.rotation.set(ang, 0, 0); };
  lie(nate, NB, 0); lie(tyler, TB, 0); M.nate.pose('lieRest', { snap: true }); M.tyler.pose('lieRest', { snap: true });
  for (const k in M) M[k].update(1 / 24);
  const duvetTex = canvasTex(512, 512, (ctx, w, h) => { ctx.fillStyle = '#26306e'; ctx.fillRect(0, 0, w, h); ctx.strokeStyle = 'rgba(15,20,60,0.35)'; ctx.lineWidth = 3; for (let i = 1; i < 6; i++) { ctx.beginPath(); ctx.moveTo(0, i * h / 6); ctx.lineTo(w, i * h / 6); ctx.stroke(); } ctx.fillStyle = '#e2a53a'; ctx.fillRect(0, h * 0.055, w, h * 0.05); ctx.fillStyle = '#1d2659'; ctx.fillRect(0, 0, w, h * 0.03); });
  const cloth = new Cloth({ nx: 30, nz: 40, w: 2.3, l: 3.05, origin: V(NB.x, 1.75, NB.z - 0.85), thick: 0.1, mat: toonMat('#ffffff', { map: duvetTex, side: THREE.DoubleSide, soft: true }) });
  const bedCol = [{ type: 'box', min: V(NB.x - 0.8, 0.375, NB.z - 2.15), max: V(NB.x + 0.8, 0.725, NB.z + 2.15) }, { type: 'box', min: V(NB.x - 0.9, 0, NB.z - 2.25), max: V(NB.x + 0.9, 0.4, NB.z + 2.25) }, { type: 'box', min: V(NB.x - 0.55, 0.73, NB.z - 2.05), max: V(NB.x + 0.55, 0.93, NB.z - 1.45) }];
  cloth.colliders = [...bodyColliders(nate, 0.02), ...bedCol]; cloth.settle(360); studio.scene.add(cloth.mesh);
  const phone = phoneProp(); phone.scale.setScalar(1.25); studio.scene.add(phone); phone.userData.screen.material = phone.userData.screen.material.clone();
  const glow = new THREE.PointLight('#bcd4ff', 0, 1.3, 2); studio.scene.add(glow);
  const mkSprite = (draw, w = 0.3, add = false) => new THREE.Mesh(new THREE.PlaneGeometry(w, w), new THREE.MeshBasicMaterial({ map: canvasTex(128, 128, draw), transparent: true, depthWrite: false, ...(add ? { blending: THREE.AdditiveBlending } : {}) }));
  const heart = mkSprite((ctx) => { ctx.translate(64, 68); const g = ctx.createRadialGradient(0, -6, 4, 0, 0, 60); g.addColorStop(0, '#ff9ab8'); g.addColorStop(1, '#e2244a'); ctx.fillStyle = g; ctx.strokeStyle = '#1b2142'; ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(0, 44); ctx.bezierCurveTo(-70, -6, -36, -60, 0, -26); ctx.bezierCurveTo(36, -60, 70, -6, 0, 44); ctx.fill(); ctx.stroke(); ctx.fillStyle = 'rgba(255,255,255,0.7)'; ctx.beginPath(); ctx.ellipse(-22, -22, 10, 6, -0.6, 0, 7); ctx.fill(); }, 0.42); studio.scene.add(heart);
  const halo = mkSprite((ctx) => { const g = ctx.createRadialGradient(64, 64, 8, 64, 64, 62); g.addColorStop(0, 'rgba(255,90,140,0.8)'); g.addColorStop(1, 'rgba(255,90,140,0)'); ctx.fillStyle = g; ctx.fillRect(0, 0, 128, 128); }, 0.9, true); studio.scene.add(halo);
  const puffDraw = (ctx) => { ctx.fillStyle = '#ffffff'; ctx.strokeStyle = '#1b2142'; ctx.lineWidth = 5; ctx.beginPath(); for (const [x, y, r] of [[44, 74, 26], [70, 56, 30], [90, 80, 24], [62, 86, 24]]) { ctx.moveTo(x + r, y); ctx.arc(x, y, r, 0, 7); } ctx.stroke(); ctx.fill(); };
  const puffs = [0, 1, 2, 3, 4, 5].map(() => { const p = mkSprite(puffDraw, 0.36); studio.scene.add(p); return p; });
  const sweat = mkSprite((ctx) => { ctx.fillStyle = '#bfe6ff'; ctx.strokeStyle = '#1b2142'; ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(64, 14); ctx.quadraticCurveTo(100, 70, 88, 92); ctx.arc(64, 88, 24, 0.2, PI - 0.2); ctx.quadraticCurveTo(28, 70, 64, 14); ctx.fill(); ctx.stroke(); }, 0.18); studio.scene.add(sweat);
  const blood = [0, 1].map(() => { const m = mkSprite((ctx) => { ctx.fillStyle = '#e2243a'; ctx.strokeStyle = '#7a1020'; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(56, 4); ctx.lineTo(72, 4); ctx.quadraticCurveTo(74, 80, 70, 100); ctx.arc(64, 104, 10, 0, PI); ctx.quadraticCurveTo(54, 80, 56, 4); ctx.fill(); ctx.stroke(); }, 0.16); studio.scene.add(m); return m; });
  const tears = [0, 1].map(() => { const m = mkSprite((ctx) => { ctx.fillStyle = '#9fd8ff'; ctx.beginPath(); ctx.ellipse(64, 64, 22, 34, 0, 0, 7); ctx.fill(); }, 0.13); studio.scene.add(m); return m; });
  const think = mkSprite((ctx) => { ctx.fillStyle = '#ffffff'; ctx.strokeStyle = '#1b2142'; ctx.lineWidth = 5; ctx.beginPath(); for (const [x, y, r] of [[48, 52, 26], [76, 44, 28], [96, 62, 22], [66, 70, 26], [40, 70, 20]]) { ctx.moveTo(x + r, y); ctx.arc(x, y, r, 0, 7); } ctx.stroke(); ctx.fill(); ctx.beginPath(); ctx.arc(26, 104, 9, 0, 7); ctx.arc(14, 120, 5, 0, 7); ctx.stroke(); ctx.fill(); }, 0.75); studio.scene.add(think);
  const thinkDots = [0, 1, 2].map(() => { const d = new THREE.Mesh(new THREE.CircleGeometry(0.035, 12), new THREE.MeshBasicMaterial({ color: '#1b2142', transparent: true, depthWrite: false })); studio.scene.add(d); return d; });
  const bubs = [0, 1, 2, 3, 4].map(() => { const b = new THREE.Mesh(new THREE.SphereGeometry(0.035, 14, 10), new THREE.MeshBasicMaterial({ color: '#bfe6ff', transparent: true, opacity: 0.7, depthWrite: false })); const sh2 = new THREE.Mesh(new THREE.CircleGeometry(0.009, 8), new THREE.MeshBasicMaterial({ color: '#ffffff' })); sh2.position.set(-0.012, 0.014, 0.03); b.add(sh2); studio.scene.add(b); return b; });
  const drops = [0, 1, 2].map(() => { const d = new THREE.Mesh(new THREE.SphereGeometry(0.03, 10, 8), new THREE.MeshBasicMaterial({ color: '#9a6ae0' })); studio.scene.add(d); return d; });
  const kissMark = mkSprite((ctx) => { ctx.fillStyle = '#ff4f7a'; for (const [x, y, r] of [[48, 60, 24], [80, 60, 24]]) { ctx.beginPath(); ctx.ellipse(x, y, r, r * 0.62, 0, 0, 7); ctx.fill(); } ctx.fillStyle = '#ffffff'; ctx.fillRect(28, 59, 72, 3); }, 0.5); studio.scene.add(kissMark);
  // the dream water that rises over him (translucent, rippling)
  const wTex = canvasTex(256, 256, (ctx, w, h) => { ctx.fillStyle = '#8fd4ff'; ctx.fillRect(0, 0, w, h); ctx.strokeStyle = 'rgba(255,255,255,0.55)'; ctx.lineWidth = 4; for (let i = 0; i < 9; i++) { ctx.beginPath(); for (let x = 0; x <= w; x += 8) ctx.lineTo(x, i * 30 + Math.sin(x * 0.06 + i) * 6); ctx.stroke(); } });
  wTex.wrapS = wTex.wrapT = THREE.RepeatWrapping; wTex.repeat.set(2, 5);
  const dreamWater = new THREE.Mesh(new THREE.PlaneGeometry(1.75, 4.3), new THREE.MeshBasicMaterial({ map: wTex, transparent: true, opacity: 0, depthWrite: false })); dreamWater.rotation.x = -PI / 2; dreamWater.position.set(NB.x, 0.8, NB.z); studio.scene.add(dreamWater);
  // holy light for the prayer
  const beamTex = canvasTex(64, 256, (ctx, w, h) => { const g = ctx.createLinearGradient(0, 0, 0, h); g.addColorStop(0, 'rgba(255,248,210,0)'); g.addColorStop(0.3, 'rgba(255,248,210,0.55)'); g.addColorStop(1, 'rgba(255,248,210,0.1)'); ctx.fillStyle = g; ctx.fillRect(0, 0, w, h); });
  const beam = new THREE.Mesh(new THREE.CylinderGeometry(0.5, 1.3, 6, 24, 1, true), new THREE.MeshBasicMaterial({ map: beamTex, transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending })); beam.position.set(NB.x, 3.6, NB.z - 1.6); studio.scene.add(beam);
  const ui = makeHandsUI();
  let cap = document.getElementById('cap'); if (!cap) { cap = document.createElement('div'); cap.id = 'cap'; document.body.appendChild(cap); }
  cap.style.cssText = 'position:fixed;left:0;right:0;bottom:7%;text-align:center;z-index:200;font:700 5.2vh Fredoka,sans-serif;color:#fff;-webkit-text-stroke:0.9vh #11142a;paint-order:stroke fill;letter-spacing:0.02em';
  for (const m of [heart, halo]) { m.material.depthTest = false; m.renderOrder = 20; }   // the heart glows through the blanket
  X = { studio, sets, cast, M, NB, TB, lie, cloth, bedCol, phone, glow, heart, halo, puffs, sweat, blood, tears, think, thinkDots, bubs, drops, kissMark, dreamWater, beam, ui, cap, last: 0, expr: {}, ik: {} };
}

export default async function (studio, a = {}) {
  const t = a.t || 0;
  if (!X || (a.frame === 0 && X.last > t)) build(studio);
  const dt = Math.max(0, Math.min(0.1, t - X.last)) || 1 / 24; X.last = t;
  const { sets, cast, M, ui, NB, TB } = X;
  const { nate, tyler, ava } = cast; const mN = M.nate, mT = M.tyler, mA = M.ava;
  const sh = SHOTS.find((s) => t < s.t1) || SHOTS[SHOTS.length - 1], u = clamp((t - sh.t0) / (sh.t1 - sh.t0)), k = t - sh.t0;
  const loc = sh.loc, set = SETOF[loc];
  for (const n in sets) sets[n].root.visible = n === set;
  nate.root.visible = tyler.root.visible = X.cloth.mesh.visible = set === 'dorm'; ava.root.visible = set === 'bath';
  for (const o of [X.phone, X.heart, X.halo, X.sweat, X.think, X.kissMark, ...X.puffs, ...X.blood, ...X.tears, ...X.thinkDots, ...X.bubs, ...X.drops]) o.visible = false;
  X.glow.intensity = 0; X.dreamWater.visible = false; X.beam.visible = false;
  for (const c of Object.values(cast)) { c.lipSync = null; c.motion.talk(0); c.motion.lookAt(null); c.motion.breath = 1; c.motion.breathRate = 1; }
  ui.hide();
  const fu = studio.final?.uniforms; if (fu) { if (fu.uWhip) fu.uWhip.value = 0; if (fu.uFlash) fu.uFlash.value = 0; }
  const bill = (o) => o.quaternion.copy(studio.camera.quaternion);
  const ph = beatPhase(t), beat = Math.pow(Math.max(0, Math.sin(ph * 2 * PI)), 6);   // 0..1 spike per heartbeat

  // ================================================================== THE DORM (1 AM)
  const tJolt = S0('V10') - 0.05, tMeltBack = S0('V11') + 0.3, tSit = S0('V17') - 0.05, tCover = W('V28', 'pull') - 0.1;
  let sitN = 0;
  if (within(t, tJolt, tMeltBack + 0.9)) sitN = sm((t - tJolt) / 0.18) * 0.55 * (1 - sm((t - tMeltBack) / 0.9));   // "AVA!" half up, then melts back down
  if (t >= tSit) sitN = sm((t - tSit) / 0.22) * (1 - sm((t - tCover) / 0.5));                                       // "You sit up." ... back under the blanket
  X.lie(nate, NB, sitN); X.lie(tyler, TB, 0);
  const NH = head(nate), TH = head(tyler);
  if (set === 'dorm') {
    lookNight(studio); sets.dorm.setLamp(0); if (sets.dorm.moon) sets.dorm.moon.intensity = 0.3;
    sets.dorm.clock.set(t < S0('V12') ? '1:04' : t < S0('V20') ? '1:2' + Math.min(9, Math.floor((t - S0('V12')) / 4)) : '1:4' + Math.min(9, Math.floor((t - S0('V20')) / 5)), Math.floor(t * 2) % 2 === 0);
    // ---- the phone: on the nightstand -> in his hands above his face -> face down -> buzzes on the duvet -> in his hands -> gone
    const tGrab = W('V01', 'it') - 0.2, tDown = W('V12', 'down') - 0.1, tBuzz2 = W('V20', 'buzzes') - 0.1, tGrab2 = W('V20', 'time') - 0.1;
    const inHand = (t >= tGrab && t < tDown) || (t >= tGrab2 && t < tCover);
    const screenOn = (t >= W('V01', 'buzzed') - 0.05 && t < tDown + 0.2) || (t >= tBuzz2 && t < tCover);
    X.phone.visible = true; X.phone.userData.screen.material.color.set(screenOn ? '#cfe4ff' : '#1b1f2c');
    const reachDown = within(t, tDown - 0.55, tDown);
    if (reachDown) { const q = sm((t - tDown + 0.55) / 0.55), a0 = NH.clone().add(V(0.42, 0.42, 0.78)), b0 = V(-0.95, 1.06, -4.55), pp = a0.clone().lerp(b0, q); hold(mN, ikArms(nate, 'phDown', { R: pp }, { elbowDown: false })); X.phone.position.copy(pp); X.phone.rotation.set(-PI / 2 + q * PI, 0, 0.4); X.phone.userData.screen.material.color.set('#cfe4ff'); }
    else if (inHand) {
      const pp = sitN > 0.5 ? jp(nate, 'chest').add(V(0.0, 0.32, 0.5)) : NH.clone().add(V(0.42, 0.42, 0.78));
      const jit = (t >= tGrab2 && t < S0('V21')) || within(t, S0('V23'), E0('V23')) ? Math.sin(t * 50) * 0.012 : 0;   // trembling hands
      hold(mN, ikArms(nate, sitN > 0.5 ? 'phS' : 'phL', { R: pp.clone().add(V(-0.08, jit, 0)), L: pp.clone().add(V(0.08, -jit, 0)) }, { elbowDown: sitN > 0.5 }));
      X.phone.position.copy(pp); X.phone.quaternion.copy(lookQuat(pp, NH)); mN.lookAt(pp);
      if (sitN < 0.5) { const cp = studio.camera.position.clone(), left = V(-1, 0, 0).applyQuaternion(studio.camera.quaternion); mN.lookAt(THREAD_SHOTS.has(sh.id) ? cp.add(left.multiplyScalar(0.9)) : cp); }
      if (THREAD_SHOTS.has(sh.id) && sitN < 0.5) X.phone.visible = false;
    } else if (t < tGrab) { const bz = within(t, W('V01', 'buzzed') - 0.05, tGrab) ? Math.sin(t * 70) * 0.012 : 0; X.phone.position.set(-0.95 + bz, 1.03, -4.55); X.phone.rotation.set(-PI / 2, 0, 0.4); }
    else if (t < tBuzz2) { X.phone.position.set(-0.95, 1.03, -4.55); X.phone.rotation.set(PI / 2, 0, 0.4); }   // face down on the nightstand
    else if (t < tGrab2) { const bz = Math.sin(t * 70) * 0.015; X.phone.position.set(NB.x + 0.45 + bz, 1.18, NB.z + 0.4); X.phone.rotation.set(-PI / 2, 0, 0.3); }   // buzzing on the duvet
    else X.phone.visible = false;
    if (screenOn && X.phone.visible) { X.glow.intensity = sitN > 0.5 ? 0.12 : 0.3; X.glow.position.copy(X.phone.position).add(V(0, 0.15, 0)); }
    // ---- his acting: exaggerated, every beat
    if (!inHand) mN.pose(sitN > 0.5 ? { ...ACT.sitUpBed } : 'lieRest');
    if (within(t, S0('V12'), W('V12', 'you', 1))) { mN.pose('lieRest'); }
    const praying = within(t, W('V12', 'close') - 0.2, S0('V13'));
    if (praying) { const c = jp(nate, 'chest').add(V(0, 0.32, 0.1)); hold(mN, ikArms(nate, 'pray', { L: c.clone().add(V(0.04, 0, 0)), R: c.clone().add(V(-0.04, 0, 0)) }, { elbowDown: false })); nate.lipSync = 0.25 + Math.abs(Math.sin(t * 22)) * 0.3; mN.talk(0.3); mN.breath = 2; mN.breathRate = 4; }   // muttering a prayer
    if (within(t, S0('V14'), S0('V15'))) { mN.breath = 0.6; mN.breathRate = 0.6; }   // melting
    if (within(t, S0('V16'), S0('V17'))) { mN.breath = 2.5; mN.breathRate = 4; }
    if (within(t, S0('V27'), E0('V27') + 0.2)) { nate.lipSync = Math.max(0.6, env(t)); mN.talk(0.8); mN.pose({ ...ACT.sitUpBed, spine: [-10, 0, 0], head: [-14, 0, 0], shoulder_L: [-40, 0, 40], shoulder_R: [-40, 0, -40], elbow_L: [-30, 0, 0], elbow_R: [-30, 0, 0] }); }   // roaring
    if (within(t, S0('V10'), E0('V10') + 0.1)) { nate.lipSync = 0.9; mN.talk(0.8); }
    if (within(t, S0('V08'), E0('V08'))) { nate.lipSync = env(t) * 0.5; mN.talk(0.3); }
    if (within(t, S0('V23'), E0('V23'))) { nate.lipSync = env(t) * 0.4; mN.talk(0.2); }
    if (within(t, S0('V03'), E0('V03')) || within(t, S0('V05'), E0('V05'))) { nate.lipSync = env(t) * 0.4; mN.talk(0.2); }   // mouthing what he types
    // faces (Nick): turned up to 11
    const nf = t < W('V01', 'buzzed') ? 'm_sleepy' : t < tGrab ? 'm_surprised' : t < S0('V02') ? 'm_curious' : t < S0('V03') ? 'm_curious' : t < S0('V04') ? 'm_starry' : t < S0('V05') ? 'm_suspicious'
      : t < S0('V06') ? 'm_skeptical' : t < W('V06', 'bath') ? 'm_nervous' : t < S0('V07') ? 'm_horror' : t < W('V07', 'one') ? 'm_shocked' : t < S0('V08') ? 'm_overheat' : t < S0('V09') ? 'm_deadpan'
      : t < S0('V10') ? 'm_panic' : t < E0('V10') + 0.2 ? 'm_scream' : t < S0('V11') + 0.15 ? 'm_shocked' : t < S0('V12') ? 'm_flustered' : t < W('V12', 'close') - 0.2 ? 'm_awkward' : t < S0('V13') ? 'm_fluster'
      : t < W('V13', 'feel') ? 'm_fluster' : t < S0('V14') ? 'm_horror' : t < W('V14', 'inch') ? 'm_bliss' : t < S0('V15') ? 'm_bliss4' : t < S0('V16') ? 'm_surprised' : t < W('V16', "it's") ? 'm_stunned'
      : t < S0('V17') ? 'm_panic' : t < S0('V18') ? 'm_shocked' : t < S0('V20') ? 'm_stunned' : t < S0('V21') ? 'm_scared' : t < S0('V23') ? 'm_overheat' : t < S0('V24') ? 'm_nervous'
      : t < W('V24', 'they') ? 'm_starry' : t < W('V24', 'then') ? 'm_crying' : t < S0('V25') ? 'm_starry' : t < S0('V26') ? 'm_overheat' : t < S0('V27') ? 'm_deadpan' : t < E0('V27') + 0.3 ? 'm_roar'
      : t < S0('V28') ? 'm_overheat' : t < W('V28', 'pull') + 0.4 ? 'm_overheat' : t < S0('V29') ? 'm_peek' : t < W('V29', 'comment') - 0.1 ? 'm_bashful' : 'm_peek';
    face(nate, nf);
    // ---- Tyler: asleep; groans, mumbles "Bro. Is it Brad?" eyes shut, snot bubble
    mT.pose('lieRest'); face(tyler, within(t, S0('V26'), E0('V26') + 0.4) ? 'm_sleepy' : 'm_sleepSmile');
    if (within(t, W('V26', 'tyler'), E0('V26'))) { mT.gesture({ head: [0, 10 * Math.sin(t * 3), 0], chest: [0, 6, 0] }, { hold: 1 / 24 * 1.5 }); }
    if (within(t, W('V26', 'bro'), E0('V26'))) { tyler.lipSync = env(t) * 0.6; mT.talk(0.2); }
    if (within(t, W('V26', 'bro') - 0.3, E0('V26') + 0.4)) { tyler.root.updateMatrixWorld(true); const R0 = tyler.p.headR, nose = tyler.J.head.localToWorld(V(0.03 * R0, R0 * 0.92 - 0.3 * R0, 1.04 * R0)); const br = 0.55 + 0.45 * Math.sin(t * 2.6), sz = 0.45 + br * 0.75; X.bubs[0].visible = true; X.bubs[0].scale.setScalar(sz * 2.6); X.bubs[0].position.copy(nose).add(V(0, 0.07 * sz, 0.04 * sz)); }
    // ---- FX: sweat, nosebleed, steam, tears, the heart, the dream water, the holy light, the kiss
    if (within(t, W('V06', 'bath'), S0('V08')) || within(t, S0('V16'), S0('V17')) || within(t, S0('V20'), S0('V21'))) { X.sweat.visible = true; X.sweat.position.copy(NH).add(V(-0.42, 0.05 - ((t * 0.8) % 1) * 0.3, 0.3)); bill(X.sweat); }
    if (within(t, W('V07', 'one') + 0.15, S0('V09')) && sitN < 0.5) { nate.root.updateMatrixWorld(true); const R0 = nate.p.headR, dn = V(0, -1, 0).applyQuaternion(studio.camera.quaternion);
      X.blood.forEach((b, i) => { const q = sm((t - W('V07', 'one') - 0.15) / 0.5), len = 0.4 + q * 0.9; const nos = nate.J.head.localToWorld(V((i ? -0.07 : 0.07) * R0, R0 * 0.92 - 0.3 * R0, 1.06 * R0)); b.visible = true; b.scale.set(1, len, 1); b.position.copy(nos).add(dn.clone().multiplyScalar(0.08 * len)); bill(b); }); }   // "a long one." nosebleed
    const steamOn = within(t, W('V07', 'one') + 0.2, S0('V08')) || within(t, W('V22', 'burning') - 0.2, S0('V23')) || within(t, S0('V25') + 0.6, S0('V26')) || within(t, W('V28', 'heart') - 0.2, S0('V29'));
    if (steamOn) X.puffs.forEach((p, i) => { const q = ((t * 0.7) + i / 6) % 1; p.visible = true; const up = sitN > 0.5 ? V(0, 1, 0) : V(0, 0.3, -1); p.position.copy(NH).add(up.clone().multiplyScalar(0.45 + q * 0.9)).add(V(Math.sin(i * 2.3) * 0.3, 0, 0)); p.scale.setScalar(0.5 + q * 1.3); p.material.opacity = Math.min(1, (1 - q) * 2.2); bill(p); });
    if (within(t, W('V24', 'they'), W('V24', 'then'))) X.tears.forEach((tr, i) => { const q = ((t * 1.8) + i * 0.5) % 1; tr.visible = true; tr.position.copy(faceSpot(nate, 'eyes')).add(V(i ? -0.22 : 0.22, -0.05 - q * 0.3, 0.25)); bill(tr); });
    if (within(t, S0('V16'), S0('V17')) || t >= W('V28', 'heart') - 0.2) {   // the heart, thumping on his chest (through the blanket at the end)
      const c = jp(nate, 'chest').add(V(0, 0.42, 0.25));
      const s = 0.85 + beat * 0.55 * (t > W('V16', 'pounding') ? 1.3 : 1);
      X.heart.visible = X.halo.visible = true; X.heart.position.copy(c); X.halo.position.copy(c); X.heart.scale.setScalar(s * 0.75); X.halo.scale.setScalar(s * 0.75); bill(X.heart); bill(X.halo);
    }
    const wUp = within(t, W('V14', 'slowly') - 0.1, S0('V15') + 0.8) ? sm((t - W('V14', 'slowly') + 0.1) / 3.6) * (1 - sm((t - S0('V15') - 0.2) / 0.6)) : 0;
    if (wUp > 0.01) { X.dreamWater.visible = true; X.dreamWater.position.y = 0.78 + wUp * 0.6; X.dreamWater.material.opacity = 0.62 * Math.min(1, wUp * 3); X.dreamWater.material.map.offset.set(t * 0.03, t * 0.05); }
    if (within(t, W('V12', 'pray') - 0.2, S0('V13'))) { X.beam.visible = true; X.beam.material.opacity = sm((t - W('V12', 'pray') + 0.2) / 0.5); }
    if (within(t, W('V11', 'nick') - 0.05, S0('V12'))) { const q = sm((t - W('V11', 'nick')) / 0.4); X.kissMark.visible = true; X.kissMark.position.copy(NH).add(V(0.32, 0.25 + q * 0.2, 0.35)); X.kissMark.scale.setScalar(0.4 + q * 0.8); X.kissMark.material.opacity = 1 - sm((t - W('V11', 'nick') - 1.0) / 0.4); bill(X.kissMark); }
    // ---- the live duvet: chest while lying, lap while sitting, over his head at the end
    X.cloth.unpinAll(); const n = X.cloth.nx;
    if (t >= tCover) { const k2 = sm((t - tCover - 0.15) / 0.55), pk = t >= W('V29', 'comment') - 0.1 ? sm((t - W('V29', 'comment') + 0.1) / 0.6) : 0;
      const c = jp(nate, 'chest'), sL = jp(nate, 'shoulder_L'), sR = jp(nate, 'shoulder_R'), R0 = nate.p.headR;
      for (let i = 0; i < n; i++) { const q = i / (n - 1); if (q < 0.14 || q > 0.86) continue; const w = (q - 0.14) / 0.72;
        const a = sR.clone().lerp(sL, w); a.z = c.z + 0.1; a.y = Math.max(a.y, c.y) + 0.28 + Math.sin(w * PI) * 0.06;   // tucked at the chest (where he starts)
        const zEdge = NH.z + R0 * (0.62 + 0.3 * pk), b = V(NH.x + (w - 0.5) * 1.45, NH.y + R0 * (0.55 + 0.5 * Math.sin(w * PI)), zEdge);   // up over his mouth + nose (eyes free); lowers a touch for the peek
        const p = a.lerp(b, k2); X.cloth.pins.set(i, () => p); } }
    else if (sitN < 0.3) { const c = jp(nate, 'chest'), sL = jp(nate, 'shoulder_L'), sR = jp(nate, 'shoulder_R'); for (let i = 0; i < n; i++) { const q = i / (n - 1); if (q < 0.18 || q > 0.82) continue; const w = (q - 0.18) / 0.64, p = sR.clone().lerp(sL, w); p.z = c.z + 0.1; p.y = Math.max(p.y, c.y) + 0.28 + Math.sin(w * PI) * 0.06; X.cloth.pins.set(i, () => p); } }
    else { const hL = jp(nate, 'hip_L'), hR = jp(nate, 'hip_R'); for (let i = 0; i < n; i++) { const q = i / (n - 1); if (q < 0.12 || q > 0.88) continue; const w = (q - 0.12) / 0.76, p = hR.clone().lerp(hL, w); p.x += (w - 0.5) * 0.7; p.y += 0.32 + Math.sin(w * PI) * 0.08; p.z += 0.28; X.cloth.pins.set(i, () => p); } }
    X.cloth.colliders = [...bodyColliders(nate, 0.02), ...X.bedCol];
    for (let i = 0; i < 3; i++) X.cloth.step(1 / 72, 12, t); X.cloth.update();
    if (t >= tCover + 0.1) { const R0 = nate.p.headR, ed = NH.z + R0 * 0.66; hold(mN, ikArms(nate, 'grip', { L: V(NH.x + R0 * 0.62, NH.y + R0 * 0.5, ed + 0.06), R: V(NH.x - R0 * 0.62, NH.y + R0 * 0.5, ed + 0.06) }, { elbowDown: true })); }   // fists clutching the blanket edge
    if (t >= W('V29', 'comment') - 0.1) mN.lookAt(studio.camera.position.clone());   // peeks out at us
    // ---- the thread
    if (THREAD_SHOTS.has(sh.id)) {
      const msgs = [{ me: false, lines: ["chloe's out tonight btw"], at: S0('V02') - 0.05 }, { me: true, lines: ['so no massage?'], at: E0('V03') - 0.1 }, { me: false, lines: ['nope 😇'], at: S0('V04') - 0.05 },
        { me: true, lines: ['then why are you texting', 'me at 1 am'], at: E0('V05') - 0.1 }, { me: false, lines: ["because i'm about to", 'take a bath.'], at: S0('V06') - 0.05 }, { me: false, lines: ['a long one.'], at: S0('V07') - 0.05 },
        { me: true, lines: ['ava.'], at: S0('V08') }, { me: false, lines: ['with that lavender oil', 'you like so much.'], at: S0('V09') - 0.05 }, { me: true, caps: true, lines: ['AVA.'], at: S0('V10') - 0.05 }, { me: false, lines: ['goodnight nick 😘'], at: S0('V11') - 0.05 },
        { me: false, lines: ['can u feel that?'], at: S0('V21') - 0.05 }, { me: true, lines: ['…what are you thinking', 'about?'], at: E0('V23') - 0.1 }, { me: false, lines: ["wouldn't you like to know 😏"], at: S0('V25') - 0.05 }];
      const typing = t < S0('V04') ? { text: 'so no massage?', from: S0('V03') - 0.1, to: E0('V03') - 0.1 } : t < S0('V06') ? { text: 'then why are you texting me at 1 am', from: S0('V05') - 0.1, to: E0('V05') - 0.1 } : t < S0('V09') ? { text: 'ava.', from: S0('V08') - 0.35, to: S0('V08') } : t < S0('V11') ? { text: 'AVA.', from: S0('V10') - 0.3, to: S0('V10') - 0.05 } : { text: '…what are you thinking about?', from: S0('V23') - 0.2, to: E0('V23') - 0.1 };
      const dots = [[W('V24', 'appear') - 0.3, W('V24', 'they')], [W('V24', 'then') + 0.2, S0('V25') - 0.05]];
      const show = msgs.filter((m) => t >= m.at && (m.at < S0('V12') ? t < S0('V12') : true)).filter((m) => (t < S0('V12') ? m.at < S0('V12') : true));
      const late = t >= S0('V20'); const view = late ? msgs.filter((m) => m.at >= S0('V09') - 0.1 && t >= m.at) : show;
      ui.thread(t, view, { x: -42, dimOn: 0.32, name: 'ava 🐸', emoji: 'A', avCol: '#7b5cc4', clock: late ? '1:47' : '1:04', dark: true, typing, dots, shake: within(t, S0('V10') - 0.05, E0('V10') + 0.2) ? 0.9 : 0, enter: sh.id === 'C1' || sh.id === 'Z2' ? 0.25 : 0.01 });
    }
  }
  // ================================================================== HER BATH (face only, opaque foam, top on)
  if (set === 'bath') {
    lookBath(studio); const B = sets.bath;
    // sink amount: 0 = foam at her collarbone, 1 = only her eyes above the bubbles
    let sink = 0.34;
    if (sh.id === 'B2') sink = 0.34 + 0.12 * sm(k / 1.4);
    if (sh.id === 'B3') sink = 0.4 + 0.15 * sm(k / 1.6);
    if (sh.id === 'B1b') sink = 0.32 + 0.14 * sm((t - W('V09', 'so')) / 0.6);
    if (sh.id === 'B4') sink = 0.25 + 0.7 * sm(k / 0.8);
    if (sh.id === 'H3') sink = 0.34;
    const bob = Math.sin(t * (sh.id === 'H3' ? 5.4 : 1.7)) * (sh.id === 'H3' ? 0.035 : 0.05) + (sh.id === 'H3' ? beat * 0.03 : 0);   // floating up and down (racing in H3)
    sitAt(ava, B.seat.x, 0.32, B.seat.z, 0);
    mA.pose({ ...POSES.sit, spine: [-16, 0, 0], chest: [-6, 0, 0], head: [sh.id === 'L1' ? -22 : -4, 0, sh.id === 'B1b' ? 8 : 0], shoulder_L: [24, 0, 8], shoulder_R: [24, 0, -8], elbow_L: [-4, 0, 0], elbow_R: [-4, 0, 0] });
    // place her so the foam line sits where the sink amount says (relative to her neck/mouth)
    const AHh = head(ava), Rh = ava.p.headR, wantC = B.waterY + Rh * (1.3 - 1.42 * sink) + bob;   // head-centre height for this sink amount
    ava.root.position.y += wantC - AHh.y; ava.rootY = ava.root.position.y;
    ava.J.shoulder_L.scale.setScalar(0.001); ava.J.shoulder_R.scale.setScalar(sh.id === 'B1a' ? 1 : 0.001);   // nothing but her face (and the drip hand)
    const AH = head(ava); X.AH = AH;
    // the lavender drip (her sleeve-covered arm out of the water, bottle tipping)
    if (sh.id === 'B1a') {
      const bp = V(B.seat.x + 0.45, B.waterY + 0.55, B.seat.z + 0.85); hold(mA, ikArms(ava, 'lav', { R: bp.clone().add(V(-0.05, -0.12, 0)) }, { elbowDown: false }));
      B.lav.position.copy(bp); B.lav.scale.setScalar(1.7); B.lav.rotation.set(0, 0, -sm(k / 0.5) * 1.9);
      X.drops.forEach((d, i) => { const q = ((k - 0.5) * 1.4 + i / 3) % 1; if (k < 0.5) return; d.visible = true; d.position.copy(bp).add(V(-0.28, -q * 0.52, 0)); if (q > 0.93) B.ripple(Math.floor((k - 0.5) * 1.4 + i / 3) + i * 0.01 + 0.5, bp.x - BATH - 0.28, bp.z); });
    } else { B.lav.position.set(BATH + 0.95, 1.24, -1.2 + 0.4); B.lav.rotation.set(0, 0, 0); B.lav.scale.setScalar(1); }
    // heartbeat rings on the water (racing / in sync at the end)
    if (sh.id === 'H3' || sh.id === 'E3') { const bi = Math.floor(ph); B.ripple(bi, B.seat.x - BATH + Math.sin(bi) * 0.2, B.seat.z + 0.55); }
    // bubbles she blows (sunk to her eyes)
    if (sh.id === 'B4' && k > 0.7) X.bubs.forEach((b, i) => { const q = ((k - 0.7) * 1.3 + i / 5) % 1; b.visible = true; b.scale.setScalar(0.6 + q * 0.7); b.material.opacity = 0.6 * (1 - q); b.position.set(AH.x + Math.sin(i * 1.7) * 0.25, sets.bath.waterY + 0.04 + q * 0.5, AH.z + ava.p.headR * 1.05); });
    // "Thinking." - a little thought cloud, the dots arrive one by one
    if (sh.id === 'L2') { const c = AH.clone().add(V(0.72, 0.62, 0.15)); X.think.visible = true; X.think.position.copy(c); X.think.scale.setScalar(sm(k / 0.3)); bill(X.think);
      X.thinkDots.forEach((d, i) => { d.visible = k > 0.5 + i * 0.3; d.position.copy(c).add(V(-0.14 + i * 0.14, 0.04, 0.02)); bill(d); }); }
    mA.lookAt(sh.id === 'L1' ? AH.clone().add(V(0, 3, 0.2)) : studio.camera.position.clone());
    const tk = within(t, W('V19', 'thinking') + 0.3, TOTAL);
    const af = sh.id === 'B1a' ? 'g_sly' : sh.id === 'B1b' ? (t < W('V09', 'much') ? 'g_slySide' : 'g_teaseWink') : sh.id === 'B2' ? (k < 0.6 ? 'g_content' : 'g_bliss') : sh.id === 'B3' ? (k < 0.9 ? 'g_bliss2' : 'g_bliss4')
      : sh.id === 'H3' ? (Math.floor(ph) % 3 === 2 ? 'g_fluster' : 'g_lovestruck') : sh.id === 'L1' ? 'g_dreamy' : sh.id === 'L2' ? (tk ? 'g_sly' : 'g_slySide') : sh.id === 'B4' ? 'g_smug' : sh.id === 'E3' ? 'g_bliss3' : 'g_content';
    face(ava, af);
  }

  // ================================================================== CAMERA
  const st = studio, AH = X.AH || V();
  const lieFace = (up, back, f = 30, opt = {}) => camMove(st, NH.clone().add(V(0.25, up, back)), NH.clone().add(V(0.2, up * 0.85, back * 0.85)), NH.clone().add(V(0, 0.05, 0.05)), NH.clone().add(V(0, 0.05, 0.05)), f, u, { t, ...opt });
  const sitFace = (d = 3.0, opt = {}) => { const dir = V(0.45, 0, 1).normalize(), H = NH.clone(); camMove(st, H.clone().add(dir.clone().multiplyScalar(d)).add(V(0, -0.05, 0)), H.clone().add(dir.clone().multiplyScalar(d - 0.25)).add(V(0, -0.05, 0)), H.clone().add(V(0, -0.15, 0)), H.clone().add(V(0, -0.13, 0)), 30, u, { t, ...opt }); };
  const thread = (opt = {}) => { if (sitN > 0.5) { const p0 = NH.clone().add(V(1.0, -0.05, 2.7)); camMove(st, p0, p0.clone().add(V(-0.12, 0, -0.25)), NH.clone().add(V(-0.6, -0.2, 0)), NH.clone().add(V(-0.55, -0.18, 0)), 34, u, { t, ...opt }); }
    else camMove(st, NH.clone().add(V(0.05, 2.3, 0.75)), NH.clone().add(V(0.04, 2.1, 0.68)), NH.clone().add(V(-0.55, 0.1, 0.1)), NH.clone().add(V(-0.53, 0.1, 0.1)), 34, u, { t, ...opt }); };
  const bathFace = (d, upY = 0.28, opt = {}) => { d += 1.35; camMove(st, AH.clone().add(V(0.12, upY + 0.12, d)), AH.clone().add(V(0.1, upY + 0.1, d - 0.35)), AH.clone().add(V(0, -0.18, 0)), AH.clone().add(V(0, -0.18, 0)), 30, u, { t, ...opt }); };
  switch (sh.id) {
    case 'N1': { const f = V(NB.x + 0.15, 1.3, NB.z + 2.6); camMove(st, f.clone().add(V(0.4, 1.4, 2.4)), NH.clone().add(V(0.6, 1.9, 1.5)), NH.clone().add(V(0.6, 0, 0.3)), NH.clone().add(V(0.5, 0, 0.2)), 40, u, { ease: sm, t }); break; }   // dark dorm, the phone lights up
    case 'N2': lieFace(2.2, 0.7, 32, { ease: accel }); break;   // the phone lights his face
    case 'C1': case 'C2': case 'C3': case 'C4': case 'C5': case 'C6': case 'C8': thread(); break;
    case 'C4b': { const ks = sm(k / 0.12); st.setCamera({ pos: NH.clone().add(V(0.2, 2.3 - ks * 0.6, 0.6 - ks * 0.14)).toArray(), target: NH.clone().add(V(0, 0.05, 0.05)).toArray(), fov: 30, roll: ks * 4 }); break; }   // "bath." SNAP
    case 'C5b': lieFace(1.8, 0.52, 30, { roll0: -6, roll1: -9, shake: 0.006 }); break;   // "a long one." nosebleed
    case 'B1a': { const bp = V(BATH + 0.45, sets.bath.waterY + 0.55, sets.bath.seat.z + 0.85); camMove(st, bp.clone().add(V(-1.2, 0.3, 1.6)), bp.clone().add(V(-1.05, 0.25, 1.4)), bp.clone().add(V(-0.15, -0.12, 0)), bp.clone().add(V(-0.15, -0.14, 0)), 32, u, { t }); break; }   // the bottle tips, drops into the foam
    case 'B1b': bathFace(1.7, 0.3, { ease: ryan }); break;   // her face in the bubbles: a look, a wink
    case 'C7': camMove(st, V(NB.x + 0.6, 1.2, NB.z + 3.0), V(NB.x + 0.5, 1.3, NB.z + 2.6), NH.clone().add(V(0, -0.2, 0)), NH.clone().add(V(0, -0.1, 0)), 34, u, { shake: 0.02, roll0: 5, roll1: 2, t }); ui.thread(t, [{ me: true, caps: true, lines: ['AVA.'], at: S0('V10') - 0.05 }], { x: 48, dimOn: 0, dark: true, name: 'ava 🐸', emoji: 'A', avCol: '#7b5cc4', clock: '1:04', enter: 0.01, shake: 0.9 }); break;   // "AVA!" he jolts up
    case 'P1': camMove(st, V(-1.0, 2.5, -3.2), V(-1.05, 2.4, -3.4), V(-1.5, 1.1, -4.9), V(-1.45, 1.1, -4.85), 38, u, { t }); break;   // phone face down on the nightstand
    case 'P2': camMove(st, NH.clone().add(V(0.15, 2.2, 0.7)), NH.clone().add(V(0.12, 3.0, 1.0)), NH.clone().add(V(0, 0, 0.3)), NH.clone().add(V(0, 0, 0.45)), 34, u, { ease: sm, t }); break;   // the prayer: rising overhead, holy light
    case 'F1': { const q = sm(u), fov = 40 - q * 16, d = 1.5 * Math.tan(20 * PI / 180) / Math.tan(fov / 2 * PI / 180); const p = NH.clone().add(V(0.15, 1, 0.3).normalize().multiplyScalar(d)); st.setCamera({ pos: p.toArray(), target: NH.clone().add(V(0, 0.05, 0.05)).toArray(), fov, roll: q * 3 }); break; }   // dolly zoom: "Then you feel it."
    case 'B2': bathFace(1.9, 0.3, { ease: lin }); break;   // "Warm water." she sinks in
    case 'N3': camMove(st, V(NB.x + 1.8, 2.6, NB.z + 1.6), V(NB.x + 1.6, 2.5, NB.z + 1.3), V(NB.x, 1.0, NB.z - 0.6), V(NB.x, 1.1, NB.z - 0.6), 40, u, { ease: lin, t }); break;   // the dream water rises over him
    case 'B3': bathFace(1.6, 0.26, { ease: lin }); break;
    case 'N4': lieFace(1.35, 0.4, 30, { ease: lin, roll0: 2, roll1: 5 }); break;   // "inch by inch" bliss
    case 'H1': lieFace(1.6, 0.5, 30); break;
    case 'H2': camMove(st, NH.clone().add(V(0.7, 2.1, 1.9)), NH.clone().add(V(0.6, 1.95, 1.7)), NH.clone().add(V(0, -0.05, 0.6)), NH.clone().add(V(0, -0.05, 0.6)), 36, u, { t }); break;   // the heart on his chest, his face looking down at it
    case 'H3': { const p = beat * 0.08; camMove(st, AH.clone().add(V(0.15, 0.42, 3.0 - p)), AH.clone().add(V(0.12, 0.4, 2.75 - p)), AH.clone().add(V(0, -0.18, 0)), AH.clone().add(V(0, -0.18, 0)), 30, u, { t }); break; }   // her heart racing: rings on the water
    case 'H4': { const p = beat * 0.1; st.setCamera({ pos: NH.clone().add(V(0.22, 1.75 - p, 0.55)).toArray(), target: NH.clone().add(V(0, 0, 0.1)).toArray(), fov: 32 - beat * 2, roll: -3 }); break; }
    case 'S1': camMove(st, V(NB.x + 0.6, 1.0, NB.z + 3.2), V(NB.x + 0.5, 1.15, NB.z + 2.6), NH.clone().add(V(0, -0.6, 0)), NH.clone().add(V(0, -0.3, 0)), 36, u, { roll0: 4, roll1: 0, t }); break;   // he bolts up
    case 'L1': camMove(st, AH.clone().add(V(0.05, 2.4, 1.1)), AH.clone().add(V(0.04, 1.9, 0.85)), AH.clone().add(V(0, 0, 0.05)), AH.clone().add(V(0, 0, 0.05)), 32, u, { ease: lin, t }); break;   // from above: she's just lying there
    case 'L2': bathFace(1.35, 0.22, { ease: lin }); break;   // "Thinking."
    case 'Z1': camMove(st, V(NB.x + 1.6, 1.9, NB.z + 2.4), V(NB.x + 1.4, 1.85, NB.z + 2.1), NH.clone().add(V(0.3, -0.7, 0.3)), NH.clone().add(V(0.2, -0.5, 0.2)), 38, u, { t }); break;   // the phone buzzing on the duvet
    case 'Z2': case 'Z4': case 'Z5': case 'Z6': case 'Z7': case 'Z8': thread({ shake: sh.id === 'Z2' ? 0.008 : 0 }); break;
    case 'Z3': sitFace(2.6 - u * 0.5, { roll0: -2, roll1: -6 }); break;   // face burning, kettle
    case 'B4': camMove(st, AH.clone().add(V(0.1, 0.6, 2.3)), AH.clone().add(V(0.08, 0.5, 2.0)), AH.clone().add(V(0, 0.0, 0)), AH.clone().add(V(0, -0.02, 0)), 30, u, { ease: lin, t }); break;   // sunk to her eyes, blowing bubbles
    case 'T1': { const c = NH.clone().lerp(TH, 0.5); camMove(st, c.clone().add(V(0, 1.8, 4.8)), c.clone().add(V(0.5, 1.7, 4.3)), TH.clone().add(V(-0.5, -0.3, 0.4)), TH.clone().add(V(-0.2, -0.3, 0.4)), 40, u, { t }); break; }   // the other bed
    case 'T2': camMove(st, TH.clone().add(V(0.22, 1.6, 0.62)), TH.clone().add(V(0.18, 1.35, 0.52)), TH.clone().add(V(0, 0.32, 0.04)), TH.clone().add(V(0, 0.32, 0.03)), 30, u, { roll0: -2, roll1: -4, t }); break;   // "Bro. Is it Brad?"
    case 'X1': case 'X2': case 'X3': case 'X4': { const n = { X1: 0, X2: 1, X3: 2, X4: 3 }[sh.id], d = 3.4 - n * 0.65, dir = V(0.3 - n * 0.12, -0.05 * n, 1).normalize(); const p = NH.clone().add(dir.multiplyScalar(d)); st.setCamera({ pos: p.add(V(Math.sin(t * 41) * 0.02, Math.sin(t * 33) * 0.02, 0)).toArray(), target: NH.clone().add(V(0, -0.12 - n * 0.03, 0)).toArray(), fov: 30, roll: [0, -4, 6, -8][n] }); if (fu?.uFlash && k < 0.08) fu.uFlash.value = 0.25; break; }   // THERE. IS. NO. BRAD.
    case 'E1': camMove(st, NH.clone().add(V(0.9, 2.3, 2.6)), NH.clone().add(V(0.75, 2.1, 2.2)), NH.clone().add(V(0, -0.1, 0.9)), NH.clone().add(V(0, 0.0, 0.5)), 38, u, { t }); break;   // he tugs the blanket up to his nose
    case 'E2': camMove(st, NH.clone().add(V(0.5, 1.85, 1.35)), NH.clone().add(V(0.42, 1.65, 1.15)), NH.clone().add(V(0, 0.15, 0.45)), NH.clone().add(V(0, 0.15, 0.4)), 34, u, { ease: lin, t }); break;   // eyes over the edge, the heart racing on his chest
    case 'E3': bathFace(1.6, 0.3, { ease: lin }); break;   // ...just as fast as hers
    case 'O1': camMove(st, NH.clone().add(V(0.8, 2.1, 1.9)), NH.clone().add(V(1.5, 3.5, 3.3)), NH.clone().add(V(0, 0.15, 0.5)), NH.clone().add(V(0.3, 0.1, 0.8)), 36, u, { ease: sm, fov1: 44, t }); break;   // pull back: him tucked in, the heart, Tyler asleep
    case 'O2': camMove(st, NH.clone().add(V(0.35, 2.45, 1.75)), NH.clone().add(V(0.3, 2.25, 1.55)), NH.clone().add(V(0, 0.05, 0.45)), NH.clone().add(V(0, 0.05, 0.45)), 32, u, { t }); break;   // he peeks over the blanket at us
  }
  // whips on location changes
  { const i = SHOTS.indexOf(sh), prev = SHOTS[i - 1], nx = SHOTS[i + 1]; let whip = 0; const chg = (A, B) => A && B && SETOF[A.loc] !== SETOF[B.loc];
    if (chg(prev, sh) && k < 0.12) whip = (1 - k / 0.12) * 0.14 * (i % 2 ? 1 : -1);
    if (chg(sh, nx) && sh.t1 - t < 0.08) whip = -(1 - (sh.t1 - t) / 0.08) * 0.14 * (i % 2 ? -1 : 1);
    if (fu?.uWhip) fu.uWhip.value = whip; }
  let txt = ''; for (const l of TM.lines) for (const c of l.chunks) if (t >= c.start && t < c.end + 0.12) txt = c.text;
  X.cap.textContent = txt.replace(/["“”]/g, '');
  for (let w = 0; w < (a.warm || 1); w++) { sets[set].update(t); st.render(w ? 0 : dt); }
}
