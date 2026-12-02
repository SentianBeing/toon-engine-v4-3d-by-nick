// PART 7 - "Is it Brad?" -> "Bro, I can't believe I hated that man for nothing."  (2 AM Hands, 2026-11-27)
// Creative direction: the reveal, played for contrast.
//   * the evil face drops dead at "She blinked." (double blink, boop) -> "?" pops over her head
//   * "Gym guy. Has hands." dead serious + his own hands up; Brad smash-cut flexing in the cloud
//   * THE STARE: the series' only locked-off frame. Silence, crickets, a leaf blows through. Then she detonates laughing,
//     laugh-crying, and collapses onto the steps
//   * "It's Chloe." pays off every face-only shot: the familiar hands-on-shoulders close-up PULLS BACK to reveal Chloe's face
//     (focused, professional), a massage textbook... and Ava, bored, scrolling her phone
//   * the reasons as quick gags: PRACTICAL!! calendar, Chloe stalking Tyler with wiggling hands (he refuses), Chloe at 2 AM in her
//     cafe apron cracking her knuckles, Ava's grandma back, the lab callback (she works, he drools)
//   * "No boyfriend. No Brad." red X stamps; Chloe waves, the lavender bottle glints, the insane study schedule
//   * relief: Nate slides down the door into a melt; Tyler's long silence, trembling lip, sobbing; innocent Brad waves; pat pat.
// Render: node tools/render_scene.mjs src/episodes/hands_p7.js <out.mp4> --sec 75.46 --fps 24 --look ref
import * as THREE from 'three';
import TM from './hands_p7_timing.js';
import { buildDorm, buildAvaRoom, clockProp } from '../env/dorm.js';
import { buildLab } from '../env/lab.js';
import { buildBleachers, buildWeightRoom, shakerProp, lavenderProp, textbookProp } from '../env/hands_sets.js';
import { motion, ACT } from '../motion.js';
import { reach, handPos, lookQuat, faceSpot } from '../ik.js';
import { POSES } from '../rig.js';
import { canvasTex } from '../toon.js';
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
const AVA = 80, LAB = 160, GYM = 640, EXT = 720;

const SHOTS = [
  ['E0', 0, 'steps'], ['E1', W('V01', 'but') - 0.1, 'steps'], ['E2', W('V01', 'is') - 0.1, 'steps'], ['E3', S0('V02') - 0.1, 'steps'], ['E4', W('V02', 'who') - 0.1, 'steps'],
  ['E5', S0('V03') - 0.1, 'steps'], ['E6', W('V03', 'hands') - 0.05, 'gym'], ['E7', S0('V04') - 0.1, 'steps'], ['E8', S0('V05') - 0.1, 'steps'], ['E9', W('V05', 'sit') - 0.1, 'steps'],
  ['E10', S0('V06') - 0.1, 'steps'], ['E11', S0('V07') - 0.1, 'steps'],
  ['E12', S0('V08') - 0.1, 'room'], ['E13', W('V08', 'she') - 0.1, 'room'], ['E14', W('V08', 'she', 1) - 0.1, 'dorm'], ['E14b', W('V08', 'because') - 0.1, 'dorm'],
  ['E15', S0('V09') - 0.1, 'steps'], ['E16', S0('V10') - 0.1, 'room'], ['E17', W('V10', 'and') - 0.1, 'steps'], ['E18', W('V10', 'carrying') - 0.1, 'lab'], ['E19', W('V10', 'for') - 0.1, 'steps'],
  ['E20', S0('V11') - 0.1, 'steps'], ['E21', S0('V12') - 0.1, 'steps'], ['E22', S0('V13') - 0.1, 'room'], ['E23', W('V13', 'a') - 0.1, 'room'], ['E24', W('V13', 'and') - 0.1, 'room'],
  ['E25', S0('V14') - 0.1, 'steps'], ['E25b', W('V14', 'in') - 0.12, 'steps'], ['E26', S0('V15') - 0.1, 'dorm'], ['E27', S0('V16') - 0.12, 'dorm'], ['E28', S0('V17') - 0.1, 'dorm'], ['E29', S0('V18') - 0.1, 'dorm'],
  ['E30', W('V18', 'for') - 0.1, 'gym'], ['E31', E0('V18') + 0.1, 'dorm'],
].map(([id, t0, loc]) => ({ id, t0: Math.max(0, t0), loc }));
SHOTS.forEach((s, i) => { s.t1 = i + 1 < SHOTS.length ? SHOTS[i + 1].t0 : TOTAL; });
const SH = (id) => SHOTS.find((s) => s.id === id).t0;
const camE14b = (TH0, CH) => { const d = V(CH.x - TH0.x, 0, CH.z - TH0.z).normalize(), pp = V(-d.z, 0, d.x); return { d, c0: TH0.clone().add(d.clone().multiplyScalar(2.15)).add(pp.clone().multiplyScalar(1.55)).add(V(0, 0.3, 0)) }; };   // Tyler reverse: off Chloe's shoulder
const SETOF = { steps: 'ext', room: 'avaRm', dorm: 'dorm', lab: 'lab', gym: 'gym' };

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
function mcuAt(studio, H, dir, dist, u, { fov = 30, push = 0.3, low = 0.02, roll0 = 0, roll1 = 0, ease = accel, t = 0, shake = 0 } = {}) {   // head + shoulders, headroom above the hair
  const d = dir.clone().normalize(), lift = V(0, -low, 0);
  camMove(studio, H.clone().add(d.clone().multiplyScalar(dist)).add(lift), H.clone().add(d.clone().multiplyScalar(dist - push)).add(lift), H.clone().add(V(0, -0.16, 0)), H.clone().add(V(0, -0.14, 0)), fov, u, { roll0, roll1, ease, t, shake });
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
function lookDay(studio, warm = 0) {
  studio.ambient.color.set('#ffffff'); studio.ambient.intensity = 0.72 + warm * 0.08;
  if (studio.hemi) { studio.hemi.color.set(warm > 0.5 ? '#fff4e0' : '#f2f6ff'); studio.hemi.groundColor.set('#a89878'); studio.hemi.intensity = 0.62; }
  if (studio.dusk) { studio.dusk.key.color.set(warm > 0.5 ? '#ffe8c8' : '#fff0dc'); studio.dusk.key.intensity = 1.3 + warm * 0.25; }
  if (studio.rim) { studio.rim.color.set('#ffe8c0'); studio.rim.intensity = 0.65 + warm * 0.3; }
}
function lookSunset(studio, glow = 0) {
  studio.ambient.color.set('#ffd9b4'); studio.ambient.intensity = 0.7 + glow * 0.06;   // golden hour on the characters too
  if (studio.hemi) { studio.hemi.color.set('#ffc890'); studio.hemi.groundColor.set('#7a4a32'); studio.hemi.intensity = 0.62; }
  if (studio.dusk) { studio.dusk.key.color.set('#ffc58a'); studio.dusk.key.intensity = 1.25 + glow * 0.2; }
  if (studio.rim) { studio.rim.color.set('#ffa040'); studio.rim.intensity = 1.35 + glow * 0.3; }
}
function lookWarm(studio) {
  studio.ambient.color.set('#e8dce8'); studio.ambient.intensity = 0.64;
  if (studio.hemi) { studio.hemi.color.set('#fff0e6'); studio.hemi.groundColor.set('#5a4060'); studio.hemi.intensity = 0.6; }
  if (studio.dusk) { studio.dusk.key.color.set('#fff0e2'); studio.dusk.key.intensity = 1.15; }
  if (studio.rim) { studio.rim.color.set('#ff9fd0'); studio.rim.intensity = 0.7; }
}
function lookLamp(studio) {
  studio.ambient.color.set('#eee6e0'); studio.ambient.intensity = 0.7;
  if (studio.hemi) { studio.hemi.color.set('#ffe2c4'); studio.hemi.groundColor.set('#2a2040'); studio.hemi.intensity = 0.55; }
  if (studio.dusk) { studio.dusk.key.color.set('#fff0e0'); studio.dusk.key.intensity = 1.05; }
  if (studio.rim) { studio.rim.color.set('#8fa8ff'); studio.rim.intensity = 0.7; }
}
function lookGym(studio) {
  studio.ambient.color.set('#fff2ea'); studio.ambient.intensity = 0.66;
  if (studio.hemi) { studio.hemi.color.set('#ffe6d6'); studio.hemi.groundColor.set('#3a2a40'); studio.hemi.intensity = 0.55; }
  if (studio.dusk) { studio.dusk.key.color.set('#fff0dc'); studio.dusk.key.intensity = 1.3; }
  if (studio.rim) { studio.rim.color.set('#ff6fb8'); studio.rim.intensity = 1.1; }
}

function build(studio) {
  studio.clear(); if (studio.bg) studio.bg.visible = false;
  const sets = { ext: buildBleachers(EXT, { openBack: false }), avaRm: buildAvaRoom(AVA), dorm: buildDorm(0), lab: buildLab(LAB), gym: buildWeightRoom(GYM) };
  for (const k in sets) studio.scene.add(sets[k].root);
  sets.avaRm.root.traverse((o) => { const g = o.geometry?.parameters; if (g && Math.abs((g.width || 0) - 1.75) < 1e-3 && Math.abs((g.height || 0) - 0.22) < 1e-3) o.visible = false; });
  const blue = { hoodie: '#4a6fa8', hoodieDark: '#3a5888', hoodieLine: '#22355a', string: '#e9e9ee', aglet: '#e9e9ee' };
  const nateD = studio.add('mc2NoHat', { id: 'nateD', colors: blue });
  const nateN = studio.add('mc2NoHat', { id: 'nateN' });
  const avaH = studio.add('girl', { id: 'avaH', outfit: 'hoodie', colors: { hair: '#2e2346', top: '#f28a2e', pants: '#2b3350', skirt: '#2b3350', accent: '#ffffff' } });
  const avaL = studio.add('girl', { id: 'avaL', colors: { hair: '#2e2346', top: '#f0b8cc', skirt: '#d88aa8', pants: '#d88aa8' } });
  const chloe = studio.add('girl', { id: 'chloe', hair: 'ponytail', colors: { hair: '#3a2a26', top: '#2fb3a3', skirt: '#2a3a4a', pants: '#2a3a4a' } });   // massage-school scrubs
  const chloe2 = studio.add('girl', { id: 'chloe2', hair: 'ponytail', colors: { hair: '#3a2a26', top: '#8a5a3a', skirt: '#2a2636', pants: '#2a2636' } });   // cafe shift apron colours
  const tyler = studio.add('tanner', { id: 'tyler', colors: { hair: '#2a2024', top: '#5a6a86', topDark: '#465570', print: '', pants: '#3a3f4e', shoe: '#1d1d24' }, face: { anim: true, eyeR: 0.085, browLen: 0.15, browY: 0.1, eyeType: 'dot' } });
  const brad = studio.add('jake', { id: 'brad', outfit: 'tee', hair: 'quiff', buildOverride: { T: 1.18, r: 0.58, th: 0.9, sh: 1.0, ua: 0.62, fa: 0.56, armR: 0.21, legR: 0.17, headR: 0.5 }, colors: { top: '#e2342a', pants: '#2b2b33', hair: '#c9a040', shoe: '#ffffff' } });
  for (const s of ['L', 'R']) brad.J['wrist_' + s].scale.setScalar(1.35);
  const cast = { nateD, nateN, avaH, avaL, chloe, chloe2, tyler, brad };
  for (const c of Object.values(cast)) { c.anim = null; c.autoBlink = false; }
  const M = {}; for (const k in cast) M[k] = motion(cast[k]);
  // props
  const book = textbookProp(); book.position.set(AVA + 0.75, 0.79, -2.2); book.rotation.y = -0.4; studio.scene.add(book);
  const oil = lavenderProp(); oil.scale.setScalar(1.3); oil.position.set(AVA + 1.45, 1.02, -4.9); oil.rotation.y = 0.25; studio.scene.add(oil);
  const clk = clockProp(); clk.position.set(AVA + 1.0, 1.02, -4.95); clk.rotation.y = -0.3; studio.scene.add(clk);
  const aPhone = phoneProp(); aPhone.scale.setScalar(1.25); studio.scene.add(aPhone);
  const shaker = shakerProp(); shaker.scale.setScalar(1.3); studio.scene.add(shaker);
  const mkSprite = (draw, w = 0.3) => new THREE.Mesh(new THREE.PlaneGeometry(w, w), new THREE.MeshBasicMaterial({ map: canvasTex(128, 128, draw), transparent: true, depthWrite: false }));
  const leaf = mkSprite((ctx) => { ctx.translate(64, 64); ctx.rotate(0.6); ctx.fillStyle = '#c9822a'; ctx.strokeStyle = '#1b2142'; ctx.lineWidth = 5; ctx.beginPath(); ctx.ellipse(0, 0, 50, 24, 0, 0, 7); ctx.fill(); ctx.stroke(); ctx.beginPath(); ctx.moveTo(-50, 0); ctx.lineTo(50, 0); ctx.stroke(); }, 0.42); studio.scene.add(leaf);
  const glint = mkSprite((ctx) => { ctx.translate(64, 64); ctx.fillStyle = '#fffbe6'; for (let i = 0; i < 8; i++) { ctx.rotate(PI / 4); ctx.beginPath(); ctx.moveTo(0, -60 + (i % 2) * 24); ctx.lineTo(7, 0); ctx.lineTo(-7, 0); ctx.closePath(); ctx.fill(); } }, 0.3); glint.material.blending = THREE.AdditiveBlending; studio.scene.add(glint);
  const zzz = mkSprite((ctx) => { ctx.fillStyle = '#ffffff'; ctx.strokeStyle = '#1b2142'; ctx.lineWidth = 6; ctx.font = '900 54px Arial'; ctx.strokeText('z', 20, 110); ctx.fillText('z', 20, 110); ctx.font = '900 70px Arial'; ctx.strokeText('Z', 58, 70); ctx.fillText('Z', 58, 70); }, 0.5); studio.scene.add(zzz);
  const drool = new THREE.Mesh(new THREE.SphereGeometry(0.035, 10, 8), new THREE.MeshBasicMaterial({ color: '#cfeaff', transparent: true, opacity: 0.8 })); studio.scene.add(drool);
  const ui = makeHandsUI();
  let cap = document.getElementById('cap'); if (!cap) { cap = document.createElement('div'); cap.id = 'cap'; document.body.appendChild(cap); }
  cap.style.cssText = 'position:fixed;left:0;right:0;bottom:7%;text-align:center;z-index:200;font:700 5.2vh Fredoka,sans-serif;color:#fff;-webkit-text-stroke:0.9vh #11142a;paint-order:stroke fill;letter-spacing:0.02em';
  X = { studio, sets, cast, M, book, oil, clk, aPhone, shaker, leaf, glint, zzz, drool, ui, cap, last: 0, expr: {}, ik: {} };
  for (const k in M) M[k].update(1 / 24);
}

export default async function (studio, a = {}) {
  const t = a.t || 0;
  if (!X || (a.frame === 0 && X.last > t)) build(studio);
  const dt = Math.max(0, Math.min(0.1, t - X.last)) || 1 / 24; X.last = t;
  const { sets, cast, M, ui } = X;
  const { nateD, nateN, avaH, avaL, chloe, chloe2, tyler, brad } = cast;
  const sh = SHOTS.find((s) => t < s.t1) || SHOTS[SHOTS.length - 1], u = clamp((t - sh.t0) / (sh.t1 - sh.t0)), k = t - sh.t0;
  const loc = sh.loc, set = SETOF[loc];
  for (const n in sets) sets[n].root.visible = n === set;
  const vis = { nateD: loc === 'steps' || loc === 'lab', avaH: loc === 'steps', avaL: loc === 'room' || loc === 'lab', chloe: loc === 'room' || loc === 'dorm', chloe2: false, tyler: loc === 'dorm', nateN: loc === 'dorm', brad: loc === 'gym' };
  for (const n in cast) cast[n].root.visible = !!vis[n];
  for (const o of [X.aPhone, X.shaker, X.leaf, X.glint, X.zzz, X.drool]) o.visible = false;
  X.book.visible = X.oil.visible = X.clk.visible = loc === 'room';
  for (const c of Object.values(cast)) { c.lipSync = null; c.motion.talk(0); c.motion.lookAt(null); c.motion.breath = 1; c.motion.breathRate = 1; c.motion.walk(0); }
  ui.hide();
  const fu = studio.final?.uniforms; if (fu) { if (fu.uWhip) fu.uWhip.value = 0; if (fu.uFlash) fu.uFlash.value = 0; }
  const talkIf = (ch, m, spans, lvl = 0.4) => { if (spans.some(([a0, b0]) => within(t, a0, b0))) { ch.lipSync = env(t); m.talk(lvl); } };

  // =============================================================== THE STEPS
  const tSit = W('V05', 'sit'), tUp = W('V10', 'and') - 0.15, tMelt = S0('V14') + 0.3;
  if (loc === 'steps') {
    lookSunset(studio, t >= tMelt ? sm((t - tMelt) / 1.2) : 0);
    const mN = M.nateD, mA = M.avaH;
    // Nate: against the door -> straightens up, hands on hips; slides down the door into a melt at the end
    const slide = t >= tMelt ? sm((t - tMelt) / 0.9) : 0; const SEATP = SITP({ spine: [8, 0, 0], chest: [4, 0, 0], shoulder_L: [-30, 0, 4], shoulder_R: [-30, 0, -4], elbow_L: [-45, 0, 0], elbow_R: [-45, 0, 0] });
    if (slide > 0) { if (slide < 1) { standAt(nateD, EXT - 0.55, 1.05, -5.36 + 0.58 * sm(slide * 1.6), 0); mN.walk(0.6); } if (slide > 0.55) { const q = sm((slide - 0.55) / 0.45); sitAt(nateD, EXT - 0.55, 1.2 + (1 - q) * 0.75, -4.78, 0); mN.walk(0); } mN.pose(slide > 0.55 ? SEATP : { ...ACT.stand }); }   // walks to the edge and plops down beside her
    else { standAt(nateD, EXT, 1.05, -5.36, 0); mN.pose({ ...ACT.stand, ...ACT.crossArms, spine: [-3, 0, 0], head: [4, 0, -4] }); }   // arms crossed: investigator mode
    // Ava: face to face -> laughing -> sits on the landing edge facing out -> stands up to complain -> sits beside him for the relief
    let aSit = t >= tSit && t < tUp ? sm((t - tSit) / 0.5) : 0; if (t >= tMelt) aSit = sm((t - tMelt - 0.3) / 0.6);
    if (aSit > 0) { const ax = t >= tMelt ? EXT + 0.6 : EXT + 0.12; sitAt(avaH, ax, 1.2 + (1 - aSit) * 0.6, -4.78 + (1 - aSit) * 0.5, PI * (1 - aSit)); mA.pose(SEATP); }
    else { standAt(avaH, EXT + 0.12, 0.7, -4.2, PI); mA.pose({ ...ACT.stand }); }   // she waits one step down: a little height difference while they argue
    const NH = head(nateD), AH = head(avaH);
    X.NH = NH; X.AH = AH;
    mN.lookAt(t >= tMelt ? V(EXT, 6, 4) : AH.clone().add(V(-0.6, 0, 0))); mA.lookAt(aSit > 0.5 && t < tMelt ? NH.clone().add(V(0, 0.6, 1.6)) : NH.clone().add(V(1.5, 0, 0)));
    // --- Nate lines
    talkIf(nateD, mN, [[S0('V01'), W('V01', 'you')], [W('V01', 'is'), E0('V01')], [S0('V03'), E0('V03')], [S0('V07'), E0('V07')], [S0('V09'), E0('V09')]]);
    if (within(t, W('V01', 'is') - 0.1, E0('V01') + 0.3)) mN.pose({ ...ACT.stand, ...ACT.crossArms, spine: [10, 0, 0], chest: [6, 0, 0], head: [8, 0, 6] });   // leans in, conspiratorial
    if (within(t, W('V03', 'has') - 0.1, E0('V03') + 0.6)) { mN.pose({ ...ACT.stand, ...ACT.handsUp }); mN.gesture({ elbow_L: [-80 + Math.sin(t * 22) * 10, 0, 0], elbow_R: [-80 - Math.sin(t * 22) * 10, 0, 0] }, { hold: 1 / 24 * 1.5 }); }   // HAS. HANDS.
    if (within(t, S0('V04'), S0('V05'))) { if (Math.floor(t * 3.3) % 5 === 0) mN.gesture({ head: [0, 0, 2] }, { hold: 0.05 }); }   // eye twitch during the stare
    if (within(t, S0('V07'), E0('V07') + 0.2)) mN.gesture({ spine: [-8, 0, 0], head: [-10, 0, 0] }, { hold: 1 / 24 * 1.5 });
    face(nateD, t < W('V01', 'is') ? 'm_suspicious' : t < S0('V02') ? 'm_mischief' : t < S0('V03') ? 'm_deadpan' : t < S0('V04') ? 'm_determined' : t < S0('V05') ? 'm_deadpan' : t < W('V05', 'laughing') + 0.3 ? 'm_stunned'
      : t < S0('V06') ? 'm_irritated' : t < S0('V07') ? 'm_stunned' : t < S0('V08') ? 'm_shocked' : t < S0('V10') ? 'm_skeptical' : t < S0('V11') ? 'm_awkward' : t < tMelt ? 'm_stunned' : 'm_content');
    // hands on the knees while seated (the reference's sitting posture), unless a gesture takes the arms
    const knees = (ch, key) => { const hp = jp(ch, 'hips'), f = V(Math.sin(ch.root.rotation.y), 0, Math.cos(ch.root.rotation.y)), r = V(Math.cos(ch.root.rotation.y), 0, -Math.sin(ch.root.rotation.y)); const lap = hp.add(f.multiplyScalar(0.42)).add(V(0, 0.2, 0)); return ikArms(ch, key, { L: lap.clone().add(r.clone().multiplyScalar(0.1)), R: lap.clone().add(r.clone().multiplyScalar(-0.1)) }); };   // hands resting in the lap
    if (slide > 0.6) hold(mN, knees(nateD, 'nknees'));
    const avaGest = within(t, S0('V06'), E0('V06') + 0.3) || within(t, S0('V10'), W('V10', 'and')) || (aSit > 0.5 && t < tMelt && Math.floor(t * 4) % 2 === 0 && within(t, W('V05', 'burst'), S0('V06')));
    if (aSit > 0.6 && !avaGest) hold(mA, knees(avaH, 'aknees'));
    // --- Ava
    talkIf(avaH, mA, [[W('V02', 'who'), E0('V02')], [S0('V06'), E0('V06')], [S0('V10'), E0('V10')]]);
    const tBl = W('V02', 'blinked');
    const blink = within(t, tBl, tBl + 0.09) || within(t, tBl + 0.24, tBl + 0.33);
    if (within(t, W('V02', 'who') - 0.1, E0('V02') + 0.4)) mA.pose({ ...ACT.stand, ...ACT.shrug, head: [0, 0, -16] });   // palms up, head tilt: who??
    const laughing = within(t, W('V05', 'burst'), S0('V06') + 0.3);
    if (laughing && aSit < 0.2) mA.pose({ ...ACT.stand, spine: [26, 0, 0], chest: [12, 0, 0], head: [10, 0, 0], shoulder_L: [-40, 0, -10], shoulder_R: [-40, 0, 10], elbow_L: [-70, 0, 0], elbow_R: [-70, 0, 0] });   // doubled over
    if (laughing) { mA.breath = 4; mA.breathRate = 7; if (aSit > 0.5 && Math.floor(t * 4) % 2 === 0) mA.gesture({ shoulder_R: [-50, 0, -10], elbow_R: [-40, 0, 0] }, { hold: 0.1 }); }   // knee slaps
    if (within(t, S0('V06'), W('V06', "it's"))) { const g = ikArms(avaH, 'wipe', { R: faceSpot(avaH, 'eyes').add(V(-0.1, -0.02, 0.1)) }); hold(mA, g); }   // wipes a laugh-tear
    if (within(t, W('V06', "it's") - 0.05, E0('V06') + 0.3)) mA.pose(SITP({ spine: [4, 0, 0], shoulder_R: [-55, 0, -24], elbow_R: [-45, 0, 0], head: [-6, 0, 8] }));   // palm out: "It's Chloe."
    if (within(t, S0('V10'), W('V10', 'and'))) mA.pose(SITP({ spine: [4, 0, 0], ...(Math.floor(t * 1.6) % 2 ? ACT.explain : ACT.explain2), hip_L: POSES.sit.hip_L, hip_R: POSES.sit.hip_R, knee_L: POSES.sit.knee_L, knee_R: POSES.sit.knee_R }));   // explaining with her hands
    if (t >= tUp && t < tMelt) {   // "terrible back": grandma hand on her lower back, then points at him on "two years!"
      const g = ikArms(avaH, 'back', { L: jp(avaH, 'hips').add(V(0.25, 0.25, 0.25)) }, { elbowDown: false }); hold(mA, g);
      mA.pose({ ...ACT.stand, spine: [-14, 0, 0], ...(t >= W('V10', 'for') - 0.1 ? { shoulder_R: [-80, 0, 4], elbow_R: [-6, 0, 0] } : {}) });
      if (t < W('V10', 'for')) { mA.breath = 1.6; }
    }
    face(avaH, t < S0('V02') ? 'g_evil' : blink ? 'g_sleepy' : t < W('V02', 'who') ? 'g_neutral' : t < S0('V03') ? 'g_puzzled' : t < S0('V04') ? 'g_skeptical' : t < S0('V05') ? 'g_deadpan'
      : t < W('V05', 'burst') ? 'g_deadpan' : t < S0('V06') ? 'g_laughCry' : t < S0('V07') ? 'g_happy' : t < S0('V08') ? 'g_giggle' : t < W('V10', 'and') ? 'g_annoyed' : t < W('V10', 'for') ? 'g_ache'
      : t < S0('V11') ? 'g_angry' : t < tMelt ? 'g_smile' : 'g_happy');
    // the leaf during the stare; sun comes out on the relief
    if (within(t, S0('V04') + 1.0, S0('V05') - 0.2)) { const q = (t - S0('V04') - 1.0) / 3.2; X.leaf.visible = true; X.leaf.position.set(EXT - 3 + q * 6, 3.2 + Math.sin(q * 9) * 0.25 - q * 0.6, -4.2); X.leaf.quaternion.copy(studio.camera.quaternion); X.leaf.rotateZ(q * 8); }
    if (sh.id === 'E4' || (sh.id === 'E3' && t > W('V02', 'who') - 0.2)) ui.mark('?', t - W('V02', 'who') + 0.15, 118, 8);
  }
  // =============================================================== AVA'S ROOM (night): the reveal, the 2 AM shift, Chloe's wave, the lavender
  if (loc === 'room') {
    lookWarm(studio); sets.avaRm.lamp.setOn(0.5); X.clk.set('2:00', Math.floor(t * 2) % 2 === 0);
    sitAt(avaL, AVA, 0.76, -1.4, 0);
    const mA = M.avaL, mC = M.chloe; const AH = head(avaL);
    mA.pose(SITP({ head: [12, 0, 0] }));
    // Ava, utterly bored, scrolling her phone with one thumb while being massaged
    const pp = jp(avaL, 'chest').add(V(0.05, 0.2, 0.42)); const g = ikArms(avaL, 'scroll', { R: pp }); hold(mA, g);
    X.aPhone.visible = true; X.aPhone.position.copy(handPos(avaL, 'R').add(V(0, 0.1, 0))); X.aPhone.quaternion.copy(lookQuat(X.aPhone.position, AH));
    if (Math.floor(t * 2.2) !== X.scr) { X.scr = Math.floor(t * 2.2); mA.gesture({ elbow_R: [g.elbow_R[0] - 5, 0, 0] }, { hold: 0.07 }); }
    face(avaL, sh.id === 'E22' ? 'g_smile' : 'g_unimpressed');
    if (sh.id === 'E12' || sh.id === 'E13') {   // Chloe behind her, working the shoulders: focused, professional, a little proud
      standAt(chloe, AVA - 0.3, 0, -2.0, 0.15); chloe.root.visible = true;
      mC.pose({ spine: [8, 0, 0], chest: [4, 0, 0], head: [16, 0, 0] });
      const pose = X.ik.chloe || JSON.parse(JSON.stringify(mC.base)), ph = t * 2.2;
      for (const s of ['L', 'R']) { const sg = s === 'L' ? 1 : -1, sp = jp(avaL, 'shoulder_' + s); reach(chloe, s, sp.add(V(sg * 0.15 + Math.sin(ph + (s === 'L' ? 0 : PI)) * 0.03, 0.1 - Math.max(0, Math.sin(ph * 2)) * 0.035, 0.07)), pose, { iters: X.ik.chloe ? 40 : 200 }); }
      X.ik.chloe = pose; mC.gesture({ shoulder_L: pose.shoulder_L, elbow_L: pose.elbow_L, shoulder_R: pose.shoulder_R, elbow_R: pose.elbow_R }, { hold: 1 / 24 * 1.5 });
      face(chloe, sh.id === 'E12' && k > 0.9 ? 'g_teaseWink' : 'g_determined');
      if (sh.id === 'E12' && k > 0.85) mC.lookAt(studio.camera.position);
      if (sh.id === 'E13') ui.card('calendar', 'src/assets/hands_flash/calendar.jpg', k, { rot: 5, w: 70 });
    }
    if (sh.id === 'E16') {   // 2 AM: she gets back from her shift, cracks her knuckles
      chloe.root.visible = false; chloe2.root.visible = true; standAt(chloe2, AVA - 1.2, 0, -0.6, 0.6); const mC2 = M.chloe2;
      const crack = within(t, W('V10', 'shift') - 0.2, W('V10', 'shift') + 0.35);
      mC2.pose(crack ? { ...ACT.stand, shoulder_L: [-85, 0, -8], shoulder_R: [-85, 0, 8], elbow_L: [-10, 0, 0], elbow_R: [-10, 0, 0], head: [-4, 0, 0] } : k < 0.9 ? { ...ACT.stand, shoulder_R: [-150, 0, -30], elbow_R: [-100, 0, 0], head: [-10, 0, 0] } : { ...ACT.stand });   // yawn+stretch, then the knuckle crack
      face(chloe2, k < 0.9 ? 'g_sleepy' : crack ? 'g_determined' : 'g_smug'); mC2.lookAt(AH);
    }
    if (sh.id === 'E22') { standAt(chloe, AVA - 1.0, 0, -0.5, 0.5); chloe.root.visible = true; M.chloe.pose({ ...ACT.stand, shoulder_R: [30, 0, -140], elbow_R: [0, 0, -25], head: [0, 0, -8] }); M.chloe.gesture({ shoulder_R: [30, 0, -140 + Math.sin(t * 14) * 12] }, { hold: 1 / 24 * 1.5 }); face(chloe, 'g_happy'); M.chloe.lookAt(studio.camera.position); }   // waves at us
    if (sh.id === 'E23') { chloe.root.visible = false; X.glint.visible = true; X.glint.position.copy(X.oil.position).add(V(0.06, 0.45, 0.12)); X.glint.quaternion.copy(studio.camera.quaternion); const q = (k % 1.0); X.glint.scale.setScalar(0.25 + Math.sin(q * PI) * 0.55); X.glint.material.opacity = Math.sin(q * PI); }
    if (sh.id === 'E24') { chloe.root.visible = false; ui.card('schedule', 'src/assets/hands_flash/schedule.jpg', k, { rot: -4, w: 74 }); }
  }
  // =============================================================== THE BOYS' DORM: Chloe hunting volunteers; later, Tyler's grief
  if (loc === 'dorm') {
    lookLamp(studio); sets.dorm.setLamp(1); if (sets.dorm.moon) sets.dorm.moon.intensity = 0.12; sets.dorm.clock.set('9:40', Math.floor(t * 2) % 2 === 0);
    sitAt(tyler, 1.9, 0.78, -3.3, -PI / 2); sitAt(nateN, -1.5, 0.78, -3.3, PI / 2);
    const mT = M.tyler, mN = M.nateN, TH = head(tyler), NH = head(nateN);
    mT.pose(SITP({ shoulder_L: [-22, 0, 4], shoulder_R: [-22, 0, -4], elbow_L: [-52, 0, 0], elbow_R: [-52, 0, 0] })); mN.pose(SITP({ shoulder_L: [-22, 0, 4], shoulder_R: [-22, 0, -4], elbow_L: [-52, 0, 0], elbow_R: [-52, 0, 0] }));
    if (sh.id === 'E14' || sh.id === 'E14b') {   // "nobody else will let her": Chloe advances on Tyler, fingers wiggling. Hard no.
      nateN.root.visible = false; chloe.root.visible = true;
      const kk = t - SH('E14'), w = sm(kk / 1.2), cx = -0.7 + w * 1.0, cz = -0.5 - w * 1.45; standAt(chloe, cx, 0, cz, Math.atan2(1.9 - cx, -3.3 - cz)); const mC = M.chloe;
      if (kk < 1.2) mC.walk(0.8);
      const lean = sh.id === 'E14b' ? sm((t - SH('E14b')) / 0.5) : 0;
      mC.pose({ ...ACT.stand, ...ACT.handsUp, spine: [8 + 10 * lean, 0, 0], shoulder_L: [-60, 0, 25], shoulder_R: [-60, 0, -25] }); mC.gesture({ elbow_L: [-70 + Math.sin(t * 24) * 14, 0, 0], elbow_R: [-70 - Math.sin(t * 24) * 14, 0, 0] }, { hold: 1 / 24 * 1.5 });   // fingers wiggling
      face(chloe, sh.id === 'E14' ? (kk < 0.5 ? 'g_happy' : 'g_mischief') : t < E0('V08') - 0.3 ? 'g_mischief' : 'g_pout'); mC.lookAt(TH);
      const back = sm((t - SH('E14') - 0.9) / 0.5);
      mT.pose(SITP({ spine: [-10 - 14 * back, 0, 0], chest: [-6 * back, 0, 0], shoulder_L: [-55, 0, -8], shoulder_R: [-55, 0, 8], elbow_L: [-70, 0, 0], elbow_R: [-70, 0, 0], wrist_L: [40, 0, 0], wrist_R: [40, 0, 0] })); mT.lookAt(sh.id === 'E14b' ? camE14b(TH, head(chloe)).c0.lerp(head(chloe), 0.3) : head(chloe));   // palms out, 'whoa whoa', leaning away
      if (sh.id === 'E14b') mT.gesture({ head: [0, Math.sin(t * 16) * 18, 0] }, { hold: 1 / 24 * 1.5 });   // NO NO NO
      face(tyler, sh.id === 'E14' ? 'm_suspicious' : (Math.floor(t * 5) % 3 ? 'm_panic' : 'm_scared'));
      if (sh.id === 'E14') tyler.root.visible = false;   // his POV
    } else {
      mT.lookAt(sh.id === 'E26' ? V(-3, 2.2, 3) : NH); mN.lookAt(TH);
      talkIf(tyler, mT, [[S0('V16'), E0('V16')], [S0('V18'), E0('V18')]], 0.3); talkIf(nateN, mN, [[S0('V17'), E0('V17')]], 0.3);
      if (within(t, S0('V18'), TOTAL)) { mT.breath = 3.5; mT.breathRate = 5; mT.pose(SITP({ spine: [18, 0, 0], chest: [10, 0, 0], head: [16, 0, 0], shoulder_L: [-60, 0, -10], shoulder_R: [-60, 0, 10], elbow_L: [-110, 0, 0], elbow_R: [-110, 0, 0] })); }   // sobbing into his hands
      if (sh.id === 'E31') {   // Nate crosses and pats his back, deadpan
        standAt(nateN, 1.05, 0, -2.65, Math.atan2(0.85, -0.65)); mN.pose({ ...ACT.stand }); const back = jp(tyler, 'chest').add(V(0.2, 0.2, -0.25));
        const g = ikArms(nateN, 'pat', { R: back.add(V(0, Math.max(0, Math.sin(t * 12)) * 0.06, 0)) }); hold(mN, g); mN.lookAt(TH);
      }
      face(tyler, t < S0('V16') ? 'm_stunned' : t < W('V16', 'not') ? 'm_teary' : t < S0('V17') ? 'm_teary' : t < S0('V18') ? 'm_sad' : 'm_crying');
      face(nateN, t < S0('V17') ? 'm_awkward' : t < E0('V17') + 0.3 ? 'm_deadpan' : 'm_unimpressed');
      if (within(t, S0('V16'), E0('V16') + 0.4)) mT.gesture({ head: [Math.sin(t * 30) * 1.5, 0, 0] }, { hold: 1 / 24 * 1.5 });   // trembling
    }
  }
  // =============================================================== THE LAB (callback): she works, he drools
  if (loc === 'lab') {
    lookDay(studio); const NS = sets.lab.marks.nateStool.p, AS = sets.lab.marks.avaStool.p;
    sitAt(nateD, NS.x, 1.25, NS.z, 0.1); sitAt(avaL, AS.x, 1.25, AS.z, -0.1);
    const mN = M.nateD, mA = M.avaL, desk = SITP({ shoulder_L: [-48, 0, -14], shoulder_R: [-48, 0, 14], elbow_L: [-58, 0, 0], elbow_R: [-58, 0, 0] });
    mN.pose({ ...desk, spine: [30, 0, 0], chest: [22, 0, 0], head: [30, 0, 0], shoulder_L: [-80, 0, -20], shoulder_R: [-80, 0, 20], elbow_L: [-120, 0, 0], elbow_R: [-120, 0, 0] }); face(nateD, 'm_sleepSmile');   // face down on his arms
    mA.pose({ ...desk, spine: [6, 0, 0], head: [10, 0, 0] }); const g = ikArms(avaL, 'work', { R: V(LAB + 1.0, 2.05, 0.15).add(V(Math.sin(t * 6) * 0.05, 0, 0)), L: V(LAB + 0.6, 2.0, 0.2) }); hold(mA, g);
    face(avaL, 'g_annoyed'); mA.lookAt(V(LAB + 0.8, 1.85, 0.2));
    const NH = head(nateD); X.zzz.visible = true; X.zzz.position.copy(NH).add(V(0.35, 0.5 + (t % 1) * 0.2, 0)); X.zzz.quaternion.copy(studio.camera.quaternion);
    X.drool.visible = true; X.drool.position.copy(faceSpot(nateD, 'mouth')).add(V(0.05, -0.08 - (t % 0.8) * 0.05, 0.02));
  }
  // =============================================================== BRAD (imagination)
  if (loc === 'gym') {
    lookGym(studio); ui.dream(k + 0.4);
    const bp = sets.gym.marks.brad.p; standAt(brad, bp.x, 0, bp.z, 0); const mB = M.brad;
    if (sh.id === 'E6') { mB.pose({ ...ACT.stand, shoulder_L: [-10, 0, 86], shoulder_R: [-10, 0, -86], elbow_L: [-115, 0, 0], elbow_R: [-115, 0, 0] }); if (Math.sin(t * 14) > 0.6) mB.gesture({ elbow_L: [-125, 0, 0], elbow_R: [-125, 0, 0] }, { hold: 0.06 }); face(brad, 'm_proud'); }
    else {   // innocent Brad: just waving, shaker in hand, absolutely no idea
      mB.pose({ ...ACT.stand, ...ACT.wave }); mB.gesture({ shoulder_R: [30, 0, -140 + Math.sin(t * 12) * 12] }, { hold: 1 / 24 * 1.5 }); face(brad, 'm_happy');
      X.shaker.visible = true; X.shaker.position.copy(handPos(brad, 'L')).add(V(0, 0.18, 0)); X.shaker.rotation.set(0, 0.4, 0);
      const g = ikArms(brad, 'shk', { L: head(brad).add(V(0.5, -0.9, 0.35)) }); hold(mB, g);
    }
  }

  // =============================================================== CAMERA
  const st = studio; const NHs = X.NH || V(), AHs = X.AH || V();
  const TH = head(tyler), NHn = head(nateN);
  switch (sh.id) {
    case 'E0': camMove(st, V(EXT - 2.6, 6.4, -11.0), V(EXT - 2.1, 6.0, -10.2), V(EXT + 0.6, 1.4, 8), V(EXT + 0.6, 1.8, 8), 46, u, { ease: sm, roll0: -1, roll1: 0, t }); break;   // establishing: behind and above them, the field and the sun
    case 'E25b': camMove(st, V(EXT - 1.2, 4.9, -11.2), V(EXT - 1.0, 4.8, -10.7), V(EXT + 0.2, 0.6, 6), V(EXT + 0.2, 0.9, 6), 44, u, { ease: (x) => x, roll0: 0, roll1: 1.5, t }); break;   // scenery: the two of them small against the sunset
    case 'E1': { const mid = NHs.clone().lerp(AHs, 0.5); camMove(st, mid.clone().add(V(2.6, 0.05, 0.25)), mid.clone().add(V(2.3, 0.05, 0.2)), mid.clone().add(V(0, -0.25, 0)), mid.clone().add(V(0, -0.22, 0)), 32, u, { t }); break; }   // profile two-shot (where part 6 left them)
    case 'E2': camMove(st, NHs.clone().add(V(-2.2, 0.0, 1.25)), NHs.clone().add(V(-1.85, 0.0, 1.05)), NHs.clone().add(V(0, -0.15, 0)), NHs.clone().add(V(0, -0.1, 0)), 30, u, { ease: ryan, t }); break;   // he leans in: "Is it Brad?"
    case 'E3': mcuAt(st, AHs, V(1, 0, -0.35), 2.0, u, { ease: (x) => x, push: 0.1, t }); break;   // close on her face (whole face): the evil drops, blink blink
    case 'E4': mcuAt(st, AHs, V(1, 0, -0.35), 3.1, u, { t }); break;
    case 'E5': camMove(st, NHs.clone().add(V(-2.3, -0.2, 1.3)), NHs.clone().add(V(-2.0, -0.2, 1.12)), NHs.clone().add(V(0, -0.4, 0)), NHs.clone().add(V(0, -0.35, 0)), 32, u, { t }); break;   // dead serious; hands up
    case 'E6': { const BH = head(brad); camMove(st, BH.clone().add(V(0.4, -1.8, 3.2)), BH.clone().add(V(0.3, -1.6, 2.6)), BH.clone().add(V(0, -0.5, 0)), BH.clone().add(V(0, -0.45, 0)), 36, u, { roll0: 4, roll1: 2, t }); break; }
    case 'E7': { const mid = NHs.clone().lerp(AHs, 0.5); st.setCamera({ pos: mid.clone().add(V(3.6, -0.3, 0.1)).toArray(), target: mid.clone().add(V(0, -0.45, 0)).toArray(), fov: 34, roll: 0 }); break; }   // LOCKED OFF: the five-second stare
    case 'E8': mcuAt(st, AHs, V(1, 0, 0.2), 3.3, u, { push: -0.4, shake: within(t, W('V05', 'burst'), TOTAL) ? 0.012 : 0, t }); break;   // she detonates (pull back as she doubles over)
    case 'E9': camMove(st, V(EXT + 0.5, 2.9, -0.8), V(EXT + 0.4, 2.8, -1.4), V(EXT + 0.1, 2.0, -5.0), V(EXT + 0.1, 1.9, -5.0), 40, u, { t }); break;   // wide front: she plops down on the steps, he looks on
    case 'E10': mcuAt(st, AHs, V(0.25, 0, 1), 3.0, u, { t }); break;   // sitting on the steps: "Nate. It's Chloe."
    case 'E11': case 'E15': { const ks = sm(k / 0.14); const p = NHs.clone().add(V(-1.3 + ks * 0.3, -0.15, 1.6 - ks * 0.45)); st.setCamera({ pos: p.toArray(), target: NHs.clone().add(V(0, -0.1, 0)).toArray(), fov: 32 - ks * 3, roll: sh.id === 'E11' ? 2 : -2 }); break; }   // snap: "Your roommate?" / "At 2 AM?"
    case 'E12': { const sp = jp(avaL, 'shoulder_R'), AH = head(avaL), mid = AH.clone().add(V(0, 0.2, -0.3)); const q = sm((k - 0.25) / 1.2);   // the hands... PULL BACK... it's Chloe
      camMove(st, sp.clone().add(V(-0.5, 0.25, 0.45)), mid.clone().add(V(-1.3, 0.95, 3.3)), sp.clone().add(V(0, 0.05, 0)), mid.clone().add(V(-0.15, 0.15, 0)), 30, k < 0.25 ? 0 : q, { ease: (x) => x, fov1: 38, t }); break; }
    case 'E13': { const AH = head(avaL); camMove(st, AH.clone().add(V(-1.3, 0.95, 3.3)), AH.clone().add(V(-1.2, 0.9, 3.0)), AH.clone().add(V(0, -0.1, -0.3)), AH.clone().add(V(0, -0.1, -0.3)), 38, u, { t }); break; }
    case 'E14': { const TH0 = head(tyler), CH = head(chloe); camMove(st, TH0.clone().add(V(-0.15, 0.05, 0.12)), TH0.clone().add(V(0.0, 0.08, 0.05)), CH.clone().add(V(0, -0.25, 0)), CH.clone().add(V(0, -0.2, 0)), 44, u, { roll0: -2, roll1: 3, t }); break; }   // Tyler's POV: Chloe closing in, fingers wiggling
    case 'E14b': { const TH0 = head(tyler), { d, c0 } = camE14b(TH0, head(chloe)); camMove(st, c0, c0.clone().add(d.clone().multiplyScalar(-0.35)), TH0.clone().add(V(0, -0.3, 0)), TH0.clone().add(V(0, -0.28, 0)), 42, u, { roll0: 2, roll1: -2, shake: 0.01, t, fov1: 38 }); break; }   // Tyler, palms out, shaking his head NO
    case 'E16': { const c2 = head(chloe2); camMove(st, c2.clone().add(V(1.6, -0.35, 1.7)), c2.clone().add(V(1.3, -0.35, 1.4)), c2.clone().add(V(0, -0.3, 0)), c2.clone().add(V(0, -0.25, 0)), 34, u, { t }); break; }
    case 'E17': case 'E19': mcuAt(st, AHs, V(1, 0, -0.35), 3.2, u, { ease: sh.id === 'E19' ? ryan : accel, push: sh.id === 'E19' ? 0.6 : 0.3, t }); break;   // grandma back / "two years!"
    case 'E18': { const NHl = head(nateD); camMove(st, NHl.clone().add(V(1.0, 0.6, 2.6)), NHl.clone().add(V(0.85, 0.5, 2.2)), NHl.clone().add(V(0.5, -0.3, 0)), NHl.clone().add(V(0.5, -0.25, 0)), 36, u, { t }); break; }
    case 'E20': case 'E21': { camMove(st, NHs.clone().add(V(-0.5, -0.2, 2.6)), NHs.clone().add(V(-0.45, -0.2, 2.4)), NHs.clone().add(V(0, -0.2, 0)), NHs.clone().add(V(0, -0.2, 0)), 32, u, { t });
      const card = sh.id === 'E20' ? ['bf', 'boyfriend.jpg', 'boyfriend??', W('V11', 'boyfriend') - sh.t0 + 0.1] : ['brad', 'brad.jpg', 'Brad', W('V12', 'brad') - sh.t0 + 0.1];
      ui.card(card[0], 'src/assets/hands_flash/' + card[1], k, { stampK: card[3], label: card[2], rot: sh.id === 'E20' ? -6 : 5, w: 56 }); break; }
    case 'E22': { const C = head(chloe); camMove(st, C.clone().add(V(0.3, -0.2, 2.2)), C.clone().add(V(0.22, -0.2, 1.8)), C.clone().add(V(0.2, -0.3, 0)), C.clone().add(V(0.2, -0.25, 0)), 32, u, { t }); break; }
    case 'E23': { const o = X.oil.position.clone().add(V(0, 0.25, 0)); camMove(st, o.clone().add(V(0.25, 0.3, 1.1)), o.clone().add(V(0.18, 0.22, 0.8)), o, o, 30, u, { roll0: -3, roll1: -1, t }); break; }   // the lavender oil, glinting
    case 'E24': { const AH = head(avaL); camMove(st, AH.clone().add(V(-0.6, 0.5, 3.6)), AH.clone().add(V(-0.5, 0.45, 3.3)), AH.clone().add(V(0, -0.2, -0.5)), AH.clone().add(V(0, -0.2, -0.5)), 40, u, { t }); break; }
    case 'E25': camMove(st, V(EXT - 0.7, 2.4, -2.4), V(EXT + 0.6, 4.8, 1.8), NHs.clone().add(V(0.4, -0.4, 0)), NHs.clone().add(V(0.4, -0.6, 0)), 34, u, { ease: sm, fov1: 42, t }); break;   // relief: crane up and away
    case 'E26': camMove(st, TH.clone().add(V(-3.2, 0.1, 1.4)), TH.clone().add(V(-1.3, 0.0, 0.55)), TH.clone().add(V(0, -0.2, 0)), TH.clone().add(V(0, -0.08, 0)), 32, u, { ease: (x) => x, drift: 0.004, t }); break;   // the long quiet: slow, slow push
    case 'E27': case 'E29': camMove(st, TH.clone().add(V(-1.8, sh.id === 'E29' ? -0.55 : -0.03, 0.55)), TH.clone().add(V(-1.4, sh.id === 'E29' ? -0.5 : -0.03, 0.42)), TH.clone().add(V(0, -0.15, 0)), TH.clone().add(V(0, -0.12, 0)), 30, u, { roll0: 1, roll1: 2.5, t }); break;
    case 'E28': camMove(st, NHn.clone().add(V(1.7, -0.03, 0.55)), NHn.clone().add(V(1.45, -0.03, 0.45)), NHn.clone().add(V(0, -0.1, 0)), NHn.clone().add(V(0, -0.08, 0)), 30, u, { t }); break;   // deadpan
    case 'E30': { const BH = head(brad); camMove(st, BH.clone().add(V(0.6, -0.6, 3.2)), BH.clone().add(V(0.45, -0.5, 2.7)), BH.clone().add(V(0, -0.5, 0)), BH.clone().add(V(0, -0.4, 0)), 34, u, { t }); break; }   // innocent Brad waves
    case 'E31': { const mid = TH.clone().lerp(V(1.05, TH.y, -2.65), 0.5); camMove(st, V(1.9, 2.9, 0.9), V(1.85, 2.85, 0.6), mid.clone().add(V(0, -0.5, 0)), mid.clone().add(V(0, -0.45, 0)), 36, u, { t }); break; }   // pat pat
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
