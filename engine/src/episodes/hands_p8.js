// PART 8 - "But Ava wasn't done." -> "Then she walked away, swinging her bag."  (2 AM Hands, 2026-11-27)
// Creative direction: the tables turn. Same bleachers, the sun a little lower, the relief still on his face.
//   * her realisation plays slow: content -> the penny drops (eyes pop) -> THE evil grin comes back (the part 6/7 callback)
//     while he feels a chill run down his back without knowing why
//   * "Wait." she points; "tilted her head" in close-up; "all of it / every night / for a week": she scoots in one hop per phrase
//     and he leans away one notch per hop (physical comedy, symmetric front two-shot)
//   * "I slept a little." is a lie we SEE: 3:47, 4:58, eyes finally close... 7:00 ALARM, eyes snap open
//   * "Were you jealous, Nate?" chin on hand, low angle push. "No." dead centre, arms crossed, eyes straight ahead, held too long
//   * "Your ears are red." -> snap zoom on the ear glowing red. "It's cold." -> theatrical shivering while sweating.
//     "It's eighty degrees." -> the stadium scoreboard: TEMP 80°F
//   * the lean: tight front two-shot, she plants a hand between them and leans to his ear; "Cute." -> full flush, steam,
//     heartbeat pulse. She strolls off along the row swinging her bag, glances back once; he stays frozen, steaming, alone in the sunset.
// Render: node tools/render_scene.mjs src/episodes/hands_p8.js <out.mp4> --sec 41.29 --fps 24 --look ref
import * as THREE from 'three';
import TM from './hands_p8_timing.js';
import { buildDorm } from '../env/dorm.js';
import { buildBleachers } from '../env/hands_sets.js';
import { motion, ACT } from '../motion.js';
import { Cloth, bodyColliders } from '../fx/cloth.js';
import { reach, handPos, lookQuat, faceSpot } from '../ik.js';
import { POSES } from '../rig.js';
import { toonMat, toonMesh, canvasTex } from '../toon.js';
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
const EXT = 720;
const LEAN = -1;   // sign of a spine roll that tips a +z-facing character toward -x

const SHOTS = [
  ['F0', 0, 'steps'], ['F1', S0('V02') - 0.1, 'steps'], ['F2', W('V02', 'came') - 0.08, 'steps'],
  ['F3', S0('V03') - 0.1, 'steps'], ['F4', W('V03', 'she') - 0.1, 'steps'], ['F5', W('V03', 'and') - 0.1, 'steps'],
  ['F6', S0('V04') - 0.1, 'steps'], ['F7', S0('V05') - 0.1, 'steps'], ['F8', S0('V06') - 0.1, 'dorm'],
  ['F9', S0('V07') - 0.12, 'steps'], ['F10', S0('V08') - 0.1, 'steps'], ['F11', S0('V09') - 0.1, 'steps'], ['F12', S0('V10') - 0.1, 'steps'],
  ['F13', S0('V11') - 0.1, 'steps'], ['F14', W('V11', 'degrees') - 0.05, 'board'], ['F15', E0('V11') + 0.25, 'steps'],
  ['F16', W('V12', 'whispered') - 0.1, 'steps'], ['F17', W('V12', 'cute') - 0.06, 'steps'],
  ['F18', S0('V13') - 0.1, 'steps'], ['F19', E0('V13') - 0.5, 'steps'],
].map(([id, t0, loc]) => ({ id, t0: Math.max(0, t0), loc }));
SHOTS.forEach((s, i) => { s.t1 = i + 1 < SHOTS.length ? SHOTS[i + 1].t0 : TOTAL; });
const SETOF = { steps: 'ext', board: 'ext', dorm: 'dorm' };

let X = null;
function head(ch) { ch.root.updateMatrixWorld(true); return ch.J.head.localToWorld(V(0, ch.p.headR * 0.92, 0)); }
const jp = (ch, j) => { const p = V(); ch.J[j].getWorldPosition(p); return p; };
const face = (ch, e) => { if (X.expr[ch.root.uuid] !== e) { X.expr[ch.root.uuid] = e; ch.setExpression(e); } };
function sitAt(ch, x, seat, z, ry) { const Lg = ch.p.thigh + ch.p.shin + ch.p.ankleH; ch.rootY = seat - Lg; ch.root.position.set(x, ch.rootY, z); ch.root.rotation.set(0, ry, 0); }
function standAt(ch, x, y, z, ry) { ch.rootY = y; ch.root.position.set(x, y, z); ch.root.rotation.set(0, ry, 0); }
function camMove(studio, p0, p1, t0, t1, fov, u, { ease = accel, roll0 = 0, roll1 = 0, fov1, drift = 0.01, t = 0, shake = 0 } = {}) {
  const k = ease(u), pos = p0.clone().lerp(p1, k), tgt = t0.clone().lerp(t1, k);
  if (drift) { pos.x += Math.sin(t * 0.9) * drift; pos.y += Math.sin(t * 1.3 + 1) * drift * 0.6; }
  if (shake) { pos.x += Math.sin(t * 37) * shake; pos.y += Math.sin(t * 29 + 1) * shake; }
  studio.setCamera({ pos: pos.toArray(), target: tgt.toArray(), fov: fov1 ? fov + (fov1 - fov) * k : fov, roll: roll0 + (roll1 - roll0) * k });
}
function mcuAt(studio, H, dir, dist, u, { fov = 30, fov1, push = 0.3, low = 0.02, roll0 = 0, roll1 = 0, ease = accel, t = 0, shake = 0, drift = 0.01 } = {}) {   // head + shoulders, headroom above the hair
  const d = dir.clone().normalize(), lift = V(0, -low, 0);
  camMove(studio, H.clone().add(d.clone().multiplyScalar(dist)).add(lift), H.clone().add(d.clone().multiplyScalar(dist - push)).add(lift), H.clone().add(V(0, -0.16, 0)), H.clone().add(V(0, -0.14, 0)), fov, u, { roll0, roll1, ease, t, shake, fov1, drift });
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
const SITP = (o = {}) => ({ ...POSES.sit, ...o });
const SEATP = SITP({ spine: [8, 0, 0], chest: [4, 0, 0], shoulder_L: [-30, 0, 4], shoulder_R: [-30, 0, -4], elbow_L: [-45, 0, 0], elbow_R: [-45, 0, 0] });
const SITLEGS = { hip_L: POSES.sit.hip_L, hip_R: POSES.sit.hip_R, knee_L: POSES.sit.knee_L, knee_R: POSES.sit.knee_R };
function lookSunset(studio, glow = 1) {
  studio.ambient.color.set('#ffd6ae'); studio.ambient.intensity = 0.7 + glow * 0.06;   // golden hour on the characters too (a touch deeper than part 7)
  if (studio.hemi) { studio.hemi.color.set('#ffc488'); studio.hemi.groundColor.set('#7a4a32'); studio.hemi.intensity = 0.62; }
  if (studio.dusk) { studio.dusk.key.color.set('#ffbf80'); studio.dusk.key.intensity = 1.25 + glow * 0.2; }
  if (studio.rim) { studio.rim.color.set('#ff9a3a'); studio.rim.intensity = 1.4 + glow * 0.3; }
}
function lookNight(studio) {
  studio.ambient.color.set('#eef0f8'); studio.ambient.intensity = 0.74;
  if (studio.hemi) { studio.hemi.color.set('#e2e6f6'); studio.hemi.groundColor.set('#2a2440'); studio.hemi.intensity = 0.42; }
  if (studio.dusk) { studio.dusk.key.color.set('#f4f4ff'); studio.dusk.key.intensity = 0.95; }
  if (studio.rim) { studio.rim.color.set('#8fa8ff'); studio.rim.intensity = 0.7; }
}

function build(studio) {
  studio.clear(); if (studio.bg) studio.bg.visible = false;
  const sets = { ext: buildBleachers(EXT), dorm: buildDorm(0) };
  for (const k in sets) studio.scene.add(sets[k].root);
  if (sets.ext.sun) sets.ext.sun.position.y = 6.5;   // later than part 7: the sun has dropped
  // the scoreboard tonight reads the temperature
  if (sets.ext.board) sets.ext.board.material.map = canvasTex(512, 256, (ctx, w, h) => { ctx.fillStyle = '#1b2142'; ctx.fillRect(0, 0, w, h); ctx.strokeStyle = '#f2c94c'; ctx.lineWidth = 8; ctx.strokeRect(10, 10, w - 20, h - 20);
    ctx.fillStyle = '#f2c94c'; ctx.font = 'bold 50px Arial'; ctx.textAlign = 'center'; ctx.fillText('TEMP', w / 2, 68);
    ctx.fillStyle = '#ff6a3a'; ctx.font = 'bold 120px Courier New'; ctx.fillText('80°F', w / 2 + 10, 200);
    ctx.fillStyle = '#ffd23a'; ctx.beginPath(); ctx.arc(70, 150, 26, 0, 7); ctx.fill(); ctx.strokeStyle = '#ffd23a'; ctx.lineWidth = 6; for (let i = 0; i < 8; i++) { const a = i * PI / 4; ctx.beginPath(); ctx.moveTo(70 + Math.cos(a) * 34, 150 + Math.sin(a) * 34); ctx.lineTo(70 + Math.cos(a) * 46, 150 + Math.sin(a) * 46); ctx.stroke(); } });
  const blue = { hoodie: '#4a6fa8', hoodieDark: '#3a5888', hoodieLine: '#22355a', string: '#e9e9ee', aglet: '#e9e9ee' };
  const nateD = studio.add('mc2NoHat', { id: 'nateD', colors: blue });
  const nateN = studio.add('mc2NoHat', { id: 'nateN' });
  const avaH = studio.add('girl', { id: 'avaH', outfit: 'hoodie', colors: { hair: '#2e2346', top: '#f28a2e', pants: '#2b3350', skirt: '#2b3350', accent: '#ffffff' } });
  const tyler = studio.add('tanner', { id: 'tyler', colors: { hair: '#2a2024', top: '#5a6a86', topDark: '#465570', print: '', pants: '#3a3f4e', shoe: '#1d1d24' }, face: { anim: true, eyeR: 0.085, browLen: 0.15, browY: 0.1, eyeType: 'dot' } });
  const cast = { nateD, nateN, avaH, tyler };
  for (const c of Object.values(cast)) { c.anim = null; c.autoBlink = false; }
  const M = {}; for (const k in cast) M[k] = motion(cast[k]);
  // Nate's ears (the rig has none): they only matter in this part, so they are built here and turn red on cue
  const R = nateD.p.headR, earMat = toonMat('#f1f1ee'); earMat.emissive = new THREE.Color('#000000');
  const ears = [-1, 1].map((s) => { const e = toonMesh(new THREE.SphereGeometry(R * 0.24, 16, 12), earMat, { outlineScale: 0.5 }); e.scale.set(0.5, 1, 0.75); e.position.set(s * R * 1.0, R * 0.92 - R * 0.22, R * 0.06); const inner = toonMesh(new THREE.SphereGeometry(R * 0.13, 12, 10), toonMat('#c8484a'), { outlineScale: 0.3 }); inner.position.set(s * R * 0.08, 0, 0.02); inner.scale.set(0.4, 1, 0.7); e.add(inner); nateD.J.head.add(e); return e; });
  // the dorm insert: Nate awake in bed under the duvet, Tyler asleep
  const NB = { x: -2.4, z: -3.95 }, TB = { x: 2.8, z: -3.95 };
  const lie = (ch, B) => { const Lg = ch.p.thigh + ch.p.shin + ch.p.ankleH, H = V(B.x, 0.95, B.z + 2.05 - Lg), ang = -PI / 2; const root = H.clone().add(V(0, -Lg * Math.cos(ang), -Lg * Math.sin(ang))); ch.root.position.set(root.x, root.y, root.z); ch.rootY = root.y; ch.root.rotation.set(ang, 0, 0); };
  lie(nateN, NB); lie(tyler, TB); M.nateN.pose('lieRest', { snap: true }); M.tyler.pose('lieRest', { snap: true });
  for (const k in M) M[k].update(1 / 24);
  const duvetTex = canvasTex(512, 512, (ctx, w, h) => { ctx.fillStyle = '#26306e'; ctx.fillRect(0, 0, w, h); ctx.strokeStyle = 'rgba(15,20,60,0.35)'; ctx.lineWidth = 3; for (let i = 1; i < 6; i++) { ctx.beginPath(); ctx.moveTo(0, i * h / 6); ctx.lineTo(w, i * h / 6); ctx.stroke(); } ctx.fillStyle = '#e2a53a'; ctx.fillRect(0, h * 0.055, w, h * 0.05); ctx.fillStyle = '#1d2659'; ctx.fillRect(0, 0, w, h * 0.03); });
  const cloth = new Cloth({ nx: 30, nz: 40, w: 2.3, l: 3.05, origin: V(NB.x, 1.75, NB.z - 0.85), thick: 0.1, mat: toonMat('#ffffff', { map: duvetTex, side: THREE.DoubleSide, soft: true }) });
  const bedCol = [{ type: 'box', min: V(NB.x - 0.8, 0.375, NB.z - 2.15), max: V(NB.x + 0.8, 0.725, NB.z + 2.15) }, { type: 'box', min: V(NB.x - 0.9, 0, NB.z - 2.25), max: V(NB.x + 0.9, 0.4, NB.z + 2.25) }, { type: 'box', min: V(NB.x - 0.55, 0.73, NB.z - 2.05), max: V(NB.x + 0.55, 0.93, NB.z - 1.45) }];
  cloth.colliders = [...bodyColliders(nateN, 0.02), ...bedCol]; cloth.settle(360); studio.scene.add(cloth.mesh);
  // her bag: a canvas tote with a little pin
  const bag = new THREE.Group(); const bagBody = toonMesh(new THREE.BoxGeometry(0.36, 0.32, 0.1), toonMat('#f2e6c8'), { outlineScale: 0.6 }); bagBody.position.y = -0.3; bag.add(bagBody);
  const pin = toonMesh(new THREE.CylinderGeometry(0.045, 0.045, 0.02, 16), toonMat('#e86aa0'), { outlineScale: 0.4 }); pin.rotation.x = PI / 2; pin.position.set(0.08, -0.26, 0.06); bag.add(pin);
  for (const sx of [-1, 1]) { const st = toonMesh(new THREE.BoxGeometry(0.03, 0.17, 0.02), toonMat('#c98a52'), { outlineScale: 0.4 }); st.position.set(sx * 0.1, -0.08, 0); st.rotation.z = sx * 0.5; bag.add(st); }
  bag.scale.setScalar(1.5); studio.scene.add(bag);
  const mkSprite = (draw, w = 0.3) => new THREE.Mesh(new THREE.PlaneGeometry(w, w), new THREE.MeshBasicMaterial({ map: canvasTex(128, 128, draw), transparent: true, depthWrite: false }));
  const puffDraw = (ctx) => { ctx.fillStyle = '#ffffff'; ctx.strokeStyle = '#1b2142'; ctx.lineWidth = 5; ctx.beginPath(); for (const [x, y, r] of [[44, 74, 26], [70, 56, 30], [90, 80, 24], [62, 86, 24]]) { ctx.moveTo(x + r, y); ctx.arc(x, y, r, 0, 7); } ctx.stroke(); ctx.fill(); };
  const puffs = [0, 1, 2, 3, 4].map(() => { const p = mkSprite(puffDraw, 0.34); studio.scene.add(p); return p; });
  const sweat = mkSprite((ctx) => { ctx.fillStyle = '#bfe6ff'; ctx.strokeStyle = '#1b2142'; ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(64, 14); ctx.quadraticCurveTo(100, 70, 88, 92); ctx.arc(64, 88, 24, 0.2, PI - 0.2); ctx.quadraticCurveTo(28, 70, 64, 14); ctx.fill(); ctx.stroke(); }, 0.16); studio.scene.add(sweat);
  const glint = mkSprite((ctx) => { ctx.translate(64, 64); ctx.fillStyle = '#fffbe6'; for (let i = 0; i < 8; i++) { ctx.rotate(PI / 4); ctx.beginPath(); ctx.moveTo(0, -60 + (i % 2) * 24); ctx.lineTo(7, 0); ctx.lineTo(-7, 0); ctx.closePath(); ctx.fill(); } }, 0.22); glint.material.blending = THREE.AdditiveBlending; studio.scene.add(glint);
  const ui = makeHandsUI();
  let cap = document.getElementById('cap'); if (!cap) { cap = document.createElement('div'); cap.id = 'cap'; document.body.appendChild(cap); }
  cap.style.cssText = 'position:fixed;left:0;right:0;bottom:7%;text-align:center;z-index:200;font:700 5.2vh Fredoka,sans-serif;color:#fff;-webkit-text-stroke:0.9vh #11142a;paint-order:stroke fill;letter-spacing:0.02em';
  X = { studio, sets, cast, M, ears, earMat, NB, cloth, bedCol, bag, puffs, sweat, glint, ui, cap, last: 0, expr: {}, ik: {} };
}

export default async function (studio, a = {}) {
  const t = a.t || 0;
  if (!X || (a.frame === 0 && X.last > t)) build(studio);
  const dt = Math.max(0, Math.min(0.1, t - X.last)) || 1 / 24; X.last = t;
  const { sets, cast, M, ui } = X;
  const { nateD, nateN, avaH, tyler } = cast;
  const sh = SHOTS.find((s) => t < s.t1) || SHOTS[SHOTS.length - 1], u = clamp((t - sh.t0) / (sh.t1 - sh.t0)), k = t - sh.t0;
  const loc = sh.loc, set = SETOF[loc];
  for (const n in sets) sets[n].root.visible = n === set;
  const vis = { nateD: set === 'ext', avaH: set === 'ext', nateN: loc === 'dorm', tyler: loc === 'dorm' };
  for (const n in cast) cast[n].root.visible = !!vis[n];
  X.cloth.mesh.visible = loc === 'dorm'; X.bag.visible = set === 'ext';
  for (const o of [...X.puffs, X.sweat, X.glint]) o.visible = false;
  for (const c of Object.values(cast)) { c.lipSync = null; c.motion.talk(0); c.motion.lookAt(null); c.motion.breath = 1; c.motion.breathRate = 1; c.motion.walk(0); }
  ui.hide();
  const fu = studio.final?.uniforms; if (fu) { if (fu.uWhip) fu.uWhip.value = 0; if (fu.uFlash) fu.uFlash.value = 0; }
  const talkIf = (ch, m, spans, lvl = 0.4, gain = 1) => { if (spans.some(([a0, b0]) => within(t, a0, b0))) { ch.lipSync = env(t) * gain; m.talk(lvl); } };
  const Q = (id) => LN[id].quotes;
  const bill = (o) => o.quaternion.copy(studio.camera.quaternion);

  // =============================================================== THE BLEACHERS
  const tCute = W('V12', 'cute'), tRise = W('V13', 'walked') - 0.55, tWalk = W('V13', 'walked') - 0.05;
  if (set === 'ext') {
    lookSunset(studio, 1);
    const mN = M.nateD, mA = M.avaH;
    // ---- Ava: scoots in one hop per phrase, leans to his ear, pulls back, gets up, strolls off along the row
    const hops = [W('V03', 'all'), W('V03', 'every'), W('V03', 'for')];
    const nh = hops.reduce((s, h) => s + sm((t - h + 0.05) / 0.2), 0);   // 0..3
    const tLean = W('V12', 'leaned') - 0.15, lean = sm((t - tLean) / 1.3) * (1 - sm((t - tCute - 0.75) / 0.5));
    let ax = EXT + 0.6 - nh * 0.055 - lean * 0.3; const az = -4.78 + lean * 0.22;
    const rise = sm((t - tRise) / 0.5);
    if (t < tRise) { sitAt(avaH, ax, 1.2, az, 0); mA.pose(SEATP); }
    else if (rise < 1) { sitAt(avaH, ax + rise * 0.15, 1.2 + rise * 0.55, -4.78 + rise * 0.55, rise * PI / 2); mA.pose(rise > 0.5 ? { ...ACT.stand } : SEATP); }
    else { const wx = ax + 0.15 + Math.max(0, t - tWalk) * 1.05; standAt(avaH, wx, 0.7, -4.23, PI / 2); mA.pose({ ...ACT.stand }); if (t > tWalk) mA.walk(0.95); }
    // ---- Nate: sits where part 7 left him; leans away one notch per hop; frozen solid for the lean-in
    sitAt(nateD, EXT - 0.55, 1.2, -4.78, 0); mN.pose(SEATP);
    const away = nh * (1 - sm((t - S0('V04') - 0.3) / 0.6));
    if (away > 0.01) mN.pose({ ...SEATP, spine: [4, 0, -LEAN * 7 * away], chest: [0, 0, -LEAN * 4 * away], head: [0, 0, -LEAN * 4 * away] });
    let NH = head(nateD), AH = head(avaH);
    // no phasing: the heads are big, so "way too close" means hair-to-hair, never overlapping. Push her out until the head
    // centres are at least both radii (+ hair) apart.
    if (t < tRise + 0.5) { const dmin = nateD.p.headR + avaH.p.headR + 0.16, d = Math.hypot(AH.x - NH.x, AH.z - NH.z, (AH.y - NH.y) * 0.6);
      if (d < dmin) { avaH.root.position.x += dmin - d; AH = head(avaH); } }
    X.NH = NH; X.AH = AH;
    const knees = (ch, key) => { const hp = jp(ch, 'hips'), f = V(Math.sin(ch.root.rotation.y), 0, Math.cos(ch.root.rotation.y)), r = V(Math.cos(ch.root.rotation.y), 0, -Math.sin(ch.root.rotation.y)); const lap = hp.add(f.multiplyScalar(0.42)).add(V(0, 0.2, 0)); return ikArms(ch, key, { L: lap.clone().add(r.clone().multiplyScalar(0.1)), R: lap.clone().add(r.clone().multiplyScalar(-0.1)) }); };
    // eyelines (cheated toward the front cameras)
    mN.lookAt(AH.clone().add(V(0, 0, 2.4))); mA.lookAt(NH.clone().add(V(0, 0, 2.4)));
    if (t < W('V02', 'smile')) { mA.lookAt(V(EXT + 2, 3, 30)); mN.lookAt(V(EXT - 1, 3, 30)); }   // both watching the sunset
    else if (t < S0('V03')) mN.lookAt(V(EXT - 1, 3, 30));   // he hasn't noticed yet
    // ===== Nate acting
    let nGest = false;
    if (within(t, W('V02', 'came') + 0.15, S0('V03'))) { mN.gesture({ chest: [0, 0, Math.sin(t * 40) * 3], head: [Math.sin(t * 34) * 3, 0, 0] }, { hold: 1 / 24 * 1.5 }); mN.breath = 2; }   // a chill runs down his back
    if (within(t, S0('V04') - 0.05, E0('V04') + 0.25)) { mN.pose({ ...SEATP, ...ACT.scratchHead, ...SITLEGS }); nGest = true; mN.lookAt(V(EXT - 2 + Math.sign(Math.sin(t * 5)) * 1.2, 2.6, 0)); }   // I mean... (eyes darting)
    if (within(t, S0('V08') - 0.15, S0('V09') + 0.2)) { mN.pose({ ...SEATP, ...ACT.crossArms, ...SITLEGS, spine: [-2, 0, 0], head: [-4, 0, 0] }); nGest = true; mN.lookAt(V(EXT - 0.6, 2.6, 30)); }   // No. (eyes front, arms crossed)
    if (within(t, S0('V10') - 0.1, S0('V11') + 0.4)) { mN.pose({ ...SEATP, spine: [10, 0, 0], chest: [6, 0, 0], head: [6, 0, 0] }); nGest = true; { const sL = jp(nateD, 'shoulder_L'), sR = jp(nateD, 'shoulder_R'), f = V(0, -0.22, 0.2); hold(mN, ikArms(nateD, 'hug', { L: sR.clone().add(f).add(V(0.08, 0, 0)), R: sL.clone().add(f).add(V(-0.08, 0, 0)) })); } mN.gesture({ chest: [0, Math.sin(t * 46) * 4, 0], head: [0, Math.sin(t * 52) * 3, Math.sin(t * 38) * 2] }, { hold: 1 / 24 * 1.5 }); mN.breath = 2.5; mN.breathRate = 6; mN.lookAt(V(EXT - 3, 2.4, 6)); }   // brrr
    if (t >= S0('V12')) { mN.lookAt(V(EXT - 0.6, 2.5, 30)); }   // frozen, eyes front
    if (t >= tCute + 0.2) { mN.gesture({ head: [Math.sin(t * 60) * 1.2, 0, 0] }, { hold: 1 / 24 * 1.5 }); }   // vibrating
    if (!nGest) hold(mN, knees(nateD, 'nknees'));
    talkIf(nateD, mN, [...Q('V04'), ...Q('V06'), ...Q('V08'), ...Q('V10')]);
    face(nateD, t < W('V02', 'came') + 0.15 ? 'm_content' : t < S0('V03') ? 'm_nervous' : t < W('V03', 'you') ? 'm_surprised' : t < W('V03', 'and') ? 'm_nervous' : t < S0('V04') ? 'm_awkward'
      : t < S0('V05') ? 'm_awkward' : t < S0('V06') ? 'm_nervous' : t < W('V07', 'jealous') ? 'm_nervous' : t < S0('V08') ? 'm_shocked' : t < S0('V09') ? 'm_unimpressed' : t < W('V09', 'red') + 0.1 ? 'm_unimpressed'
      : t < S0('V10') ? 'm_stunned' : t < S0('V12') ? 'm_awkward' : t < tCute + 0.2 ? 'm_stunned' : 'm_overheat');
    // ears: pinking from "jealous", glowing red on "red", the whole face after "Cute."
    const er = t < S0('V07') ? 0 : Math.max(sm((t - S0('V07')) / 3.2) * 0.75, t >= W('V09', 'red') ? 1 : 0);
    const pulse = er >= 1 ? 0.85 + 0.15 * Math.sin(t * 9) : er;
    X.earMat.color.set('#f1f1ee').lerp(new THREE.Color('#ff3a2e'), pulse); X.earMat.emissive.set('#000000').lerp(new THREE.Color('#ff2a1a'), pulse * 0.35);
    // steam after "Cute."
    if (t >= tCute + 0.25) X.puffs.forEach((p, i) => { const q = ((t - tCute) * 0.55 + i / 5) % 1; p.visible = true; p.position.copy(NH).add(V(Math.sin(i * 2.3) * 0.3 + (q - 0.3) * 0.15 * (i % 2 ? 1 : -1), -0.05 + q * 0.8, 0.1)); p.scale.setScalar(0.5 + q * 1.3); p.material.opacity = Math.min(1, (1 - q) * 2.2) * 0.95; bill(p); });
    // a single sweat drop after "No."
    if (within(t, E0('V08') - 0.2, S0('V09') - 0.1)) { const q = (t - E0('V08') + 0.2) / (S0('V09') - E0('V08') + 0.1); X.sweat.visible = true; X.sweat.position.copy(NH).add(V(-0.38, 0.05 - q * 0.35, 0.2)); bill(X.sweat); }
    // ===== Ava acting
    let aGest = false;
    if (within(t, S0('V03'), W('V03', 'she'))) { const g = ikArms(avaH, 'pt', { R: AH.clone().lerp(NH, 0.5).add(V(0, -0.5, 0.38)) }); hold(mA, g); aGest = true; mA.gesture({ spine: [0, 0, -LEAN * 4], head: [0, 0, -LEAN * 4] }, { hold: 1 / 24 * 1.5 }); }   // "Wait." the point
    if (within(t, W('V03', 'she'), W('V03', 'and'))) { const q = sm((t - W('V03', 'tilted')) / 0.5); mA.gesture({ head: [0, 0, -LEAN * 16 * q] }, { hold: 1 / 24 * 1.5 }); }   // she tilted her head
    if (within(t, W('V03', 'and'), E0('V03') + 0.2)) { mA.gesture({ spine: [4 + 2 * nh, 0, -LEAN * 1.5 * nh], head: [0, 0, -LEAN * 6] }, { hold: 1 / 24 * 1.5 }); }
    if (within(t, S0('V05') - 0.1, E0('V05') + 0.3)) mA.gesture({ spine: [6, 0, -LEAN * 6], head: [0, 0, LEAN * 10] }, { hold: 1 / 24 * 1.5 });
    if (within(t, S0('V07') - 0.15, S0('V08') + 0.6)) { mA.pose({ ...SEATP, ...ACT.handChin, ...SITLEGS, spine: [14, 0, -LEAN * 3], chest: [6, 0, 0] }); aGest = true; }   // chin on hand, leaning in
    if (within(t, S0('V09') - 0.1, E0('V09') + 0.2)) { const g = ikArms(avaH, 'ear', { L: faceSpot(avaH, 'cheek', 1).add(V(0.1, 0.12, -0.02)) }, { elbowDown: false }); hold(mA, g); aGest = true; }   // taps her own ear
    if (lean > 0.01 && t < tRise) { mA.gesture({ spine: [6 * lean, 0, -LEAN * 7 * lean], chest: [2 * lean, 0, -LEAN * 3 * lean], head: [-6 * lean, 0, -LEAN * 4 * lean] }, { hold: 1 / 24 * 1.5 });   // eye level with his ear
      if (lean > 0.3) mA.lookAt(NH.clone().add(V(0, 0, 3.4))); const g = ikArms(avaH, 'plant', { R: V(EXT - 0.12, 1.28, -4.86) }); hold(mA, g); aGest = true; }   // a hand planted between them, leaning to his ear
    if (t < tRise && !aGest) hold(mA, knees(avaH, 'aknees'));
    if (rise >= 1) { const ph = (t - tWalk) * 7.2; mA.gesture({ shoulder_R: [Math.sin(ph) * 38, 0, -8], elbow_R: [-10, 0, 0] }, { hold: 1 / 24 * 1.5 }); }   // swinging the bag
    const glance = within(t, W('V13', 'swinging') - 0.1, W('V13', 'bag') + 0.2);
    if (rise >= 1) mA.lookAt(glance ? studio.camera.position.clone() : AH.clone().add(V(3, -0.3, 0)));
    talkIf(avaH, mA, [...Q('V03'), ...Q('V05'), ...Q('V07'), ...Q('V09'), ...Q('V11')]);
    if (within(t, tCute - 0.02, E0('V12'))) { avaH.lipSync = env(t) * 0.5; mA.talk(0.15); }   // the whisper
    face(avaH, t < W('V02', 'realized') + 0.1 ? 'g_content' : t < W('V02', 'smile') ? 'g_curious' : t < S0('V03') ? 'g_evil' : t < W('V03', 'you') ? 'g_surprised' : t < W('V03', 'she') ? 'g_mischief'
      : t < W('V03', 'and') ? 'g_sly' : t < S0('V04') ? 'g_evilSweet' : t < S0('V07') ? 'g_smug' : t < W('V07', 'nick') ? 'g_sly' : t < S0('V08') ? 'g_teaseWink' : t < S0('V09') ? 'g_skeptical'
      : t < S0('V10') ? 'g_mischief' : t < S0('V11') ? 'g_skeptical' : t < E0('V11') + 0.5 ? 'g_unimpressed' : t < tCute - 0.1 ? 'g_slySide' : t < tRise ? 'g_teaseWink' : glance ? 'g_teaseWink' : 'g_happy');
    // the evil-grin glint when her smile comes back
    if (within(t, W('V02', 'smile') + 0.1, W('V02', 'smile') + 0.7)) { const q = (t - W('V02', 'smile') - 0.1) / 0.6; X.glint.visible = true; X.glint.position.copy(faceSpot(avaH, 'eyes')).add(V(0.12, 0.06, 0.12)); X.glint.scale.setScalar(Math.sin(q * PI) * 1.2); X.glint.material.opacity = Math.sin(q * PI); bill(X.glint); }
    // the bag: beside her on the plank, then in her hand
    if (rise < 0.6) { X.bag.position.set(avaH.root.position.x + 0.48, 1.52, -4.86); X.bag.rotation.set(0, -0.2, 0); }
    else { X.bag.position.copy(handPos(avaH, 'R')).add(V(0, 0.05, 0)); X.bag.rotation.set(0, PI / 2, rise >= 1 ? Math.sin((t - tWalk) * 7.2 - 0.7) * 0.35 : 0); }
    if (sh.id === 'F11' && t > W('V09', 'red')) ui.mark('!', t - W('V09', 'red'), 60, 10);
  }
  // =============================================================== DORM INSERT: "I slept a little."
  if (loc === 'dorm') {
    lookNight(studio); sets.dorm.setLamp(0); if (sets.dorm.moon) sets.dorm.moon.intensity = 0.3;
    const tShut = W('V06', 'a') - 0.05, tAlarm = E0('V06') - 0.15;
    sets.dorm.clock.set(k < 0.45 ? '3:47' : k < 0.85 ? '4:58' : t < tAlarm ? '6:59' : '7:00', t < tAlarm || Math.floor(t * 8) % 2 === 0);
    sets.dorm.clock.position.set(-1.45, 1.0, -4.72); sets.dorm.clock.rotation.set(-0.35, -0.15, 0);
    const mN = M.nateN, mT = M.tyler; mN.pose('lieRest'); mT.pose('lieRest');
    face(tyler, 'm_sleepSmile'); face(nateN, t < tShut ? 'm_stunned' : t < tAlarm ? 'm_sleepSmile' : 'm_shocked');
    if (t < tShut) mN.lookAt(head(nateN).add(V(0, 3, 0.3)));   // staring at the ceiling
    if (t >= tAlarm) { mN.gesture({ head: [-6, 0, 0], chest: [-4, 0, 0] }, { hold: 0.15 }); ui.mark('!!', t - tAlarm, 96, 14); }
    if (fu?.uFlash && within(t, tAlarm, tAlarm + 0.1)) fu.uFlash.value = 0.2;
    // duvet pinned across his chest
    X.cloth.unpinAll(); { const c = jp(nateN, 'chest'), sL = jp(nateN, 'shoulder_L'), sR = jp(nateN, 'shoulder_R'), n = X.cloth.nx; for (let i = 0; i < n; i++) { const q = i / (n - 1); if (q < 0.18 || q > 0.82) continue; const w = (q - 0.18) / 0.64, p = sR.clone().lerp(sL, w); p.z = c.z + 0.1; p.y = Math.max(p.y, c.y) + 0.28 + Math.sin(w * PI) * 0.06; X.cloth.pins.set(i, () => p); } }
    X.cloth.colliders = [...bodyColliders(nateN, 0.02), ...X.bedCol];
    for (let i = 0; i < 3; i++) X.cloth.step(1 / 72, 12, t); X.cloth.update();
  }

  // =============================================================== CAMERA
  const st = studio; const NHs = X.NH || V(), AHs = X.AH || V(); const mid = NHs.clone().lerp(AHs, 0.5);
  switch (sh.id) {
    case 'F0': camMove(st, V(EXT - 2.2, 5.2, -9.8), V(EXT - 1.8, 4.7, -9.0), V(EXT + 0.4, 0.2, 8), V(EXT + 0.4, 0.5, 8), 44, u, { ease: sm, roll0: -1, roll1: 0, t }); break;   // behind and above: the two of them, the field, the low sun
    case 'F1': mcuAt(st, AHs, V(0.15, 0, 1), 3.0, u, { ease: ryan, push: 0.6, low: 0.3, t }); break;   // the penny drops... the grin comes back
    case 'F2': mcuAt(st, NHs, V(-0.1, 0, 1), 2.9, u, { push: 0.15, low: 0.3, t }); break;   // he feels a chill
    case 'F3': camMove(st, mid.clone().add(V(-1.2, -0.35, 2.9)), mid.clone().add(V(-1.05, -0.35, 2.6)), mid.clone().add(V(0.1, -0.25, 0)), mid.clone().add(V(0.1, -0.22, 0)), 32, u, { t }); break;   // "Wait." two-shot from his side: her face, his flinch
    case 'F4': mcuAt(st, AHs, V(-0.15, 0, 1), 2.8, u, { push: 0.25, low: 0.3, t }); break;   // she tilts her head
    case 'F5': camMove(st, mid.clone().add(V(0, -0.5, 3.8)), mid.clone().add(V(0, -0.5, 3.45)), mid.clone().add(V(0, -0.28, 0)), mid.clone().add(V(0, -0.26, 0)), 34, u, { ease: lin, t }); break;   // symmetric two-shot: hop, lean, hop, lean
    case 'F6': mcuAt(st, NHs, V(0.15, 0, 1), 2.9, u, { low: 0.3, t }); break;   // "I mean..."
    case 'F7': mcuAt(st, AHs, V(-0.15, 0, 1), 2.7, u, { push: 0.35, low: 0.3, t }); break;   // "And you didn't sleep."
    case 'F8': camMove(st, V(-1.9, 2.55, -3.95), V(-1.92, 2.48, -4.05), V(-2.0, 0.95, -5.25), V(-2.0, 0.95, -5.28), 40, u, { t }); break;   // over the bed: his face + the clock
    case 'F9': mcuAt(st, AHs, V(-0.15, 0, 1), 2.8, u, { ease: ryan, push: 0.55, low: 0.4, t }); break;   // "Were you jealous, Nate?" low angle push
    case 'F10': mcuAt(st, NHs, V(0, 0, 1), 2.8, u, { ease: lin, push: 0.06, drift: 0.003, low: 0.3, t }); break;   // "No." dead centre, held
    case 'F11': { const ear = V(); X.ears[0].getWorldPosition(ear); const z = sm((t - W('V09', 'red') + 0.05) / 0.14);
      st.setCamera({ pos: ear.clone().add(V(-1.3 + z * 0.3, 0.22 - z * 0.06, 1.1 - z * 0.28)).toArray(), target: ear.clone().add(V(0.35 - z * 0.15, -0.02, 0)).toArray(), fov: 30 - z * 4, roll: -2 + z * 3 }); break; }   // snap zoom on the ear
    case 'F12': camMove(st, NHs.clone().add(V(-0.35, -0.3, 3.6)), NHs.clone().add(V(-0.3, -0.3, 3.4)), NHs.clone().add(V(0, -0.55, 0)), NHs.clone().add(V(0, -0.52, 0)), 34, u, { t }); break;   // brrr (while sweating)
    case 'F13': mcuAt(st, AHs, V(-0.15, 0, 1), 2.7, u, { push: 0.05, drift: 0.004, low: 0.3, t }); break;   // flat: "It's eighty..."
    case 'F14': { const b = V(); sets.ext.board.getWorldPosition(b); camMove(st, V(EXT + 1.5, 2.6, -3.2), V(EXT + 1.5, 2.6, -3.2), b, b.clone().add(V(0, 0.05, 0)), 7.2, u, { fov1: 6.2, ease: sm, drift: 0.02, t }); break; }   // TEMP 80°F
    case 'F15': camMove(st, mid.clone().add(V(-0.08, -0.3, 3.1)), mid.clone().add(V(-0.12, -0.3, 2.4)), mid.clone().add(V(-0.05, -0.22, 0)), NHs.clone().lerp(AHs, 0.35).add(V(0, -0.2, 0)), 30, u, { ease: lin, drift: 0.004, t }); break;   // the lean-in, slow push
    case 'F16': { const m2 = NHs.clone().lerp(AHs, 0.5); camMove(st, m2.clone().add(V(0.25, -0.12, 2.3)), m2.clone().add(V(0.2, -0.12, 2.0)), m2.clone().add(V(0, -0.14, 0)), m2.clone().add(V(0, -0.14, 0)), 30, u, { ease: lin, drift: 0.003, t }); break; }   // tight on both faces: she whispers, he's gone
    case 'F17': { const beat = Math.pow(Math.max(0, Math.sin((t - tCute) * 2.4 * PI)), 8); mcuAt(st, NHs.clone().add(V(0, 0.12, 0)), V(-0.1, 0, 1), 3.0, u, { push: 0.15, fov: 30 - beat * 2.2, low: 0.2, t }); break; }   // "Cute." flush + heartbeat + steam
    case 'F18': camMove(st, V(EXT + 1.6, 1.9, 3.4), V(EXT + 2.6, 1.9, 3.1), V(EXT + 0.9, 1.75, -4.6), V(EXT + 2.5, 1.7, -4.4), 40, u, { ease: sm, t }); break;   // she strolls off; he stays frozen
    case 'F19': camMove(st, V(EXT - 0.4, 7.2, -11.8), V(EXT - 0.9, 8.6, -13.2), V(EXT + 1.2, 0.2, 6), V(EXT + 1.2, 0.6, 8), 46, u, { ease: sm, fov1: 50, t }); break;   // crane up: he's alone and steaming, she's off along the row, the sun going down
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
