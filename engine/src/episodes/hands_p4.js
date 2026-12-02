// PART 4 - "So the next day in the lab, you tried to be casual." -> "Because of Brad."  (2 AM Hands, 2026-11-27)
// A side-by-side two-hander at a lab bench. Coverage: singles from ACROSS the bench on the listener's side (eyelines
// meet), OTS from behind Nate when she turns back to her microscope, a frontal two-shot for the geography, and a silent
// reaction button. Acting beats land on words: the elbow slips on "casual", the head rises at a genuinely slow speed on
// "Slowly." (springs softened for that move only), the smile spreads with a slow push, she leans in on "Jealous?",
// the notebook becomes a "survey" prop, it slaps down on "answer". Night: awake, hands still, Brad smash-cut.
// Render: node tools/render_scene.mjs src/episodes/hands_p4.js <out.mp4> --sec 43.98 --fps 24 --look ref
import * as THREE from 'three';
import TM from './hands_p4_timing.js';
import { buildDorm } from '../env/dorm.js';
import { buildLab } from '../env/lab.js';
import { buildWeightRoom } from '../env/hands_sets.js';
import { Crowd3D } from '../env/crowd3d.js';
import { KIDS } from '../env/westbrook.js';
import { motion, ACT } from '../motion.js';
import { Cloth, bodyColliders } from '../fx/cloth.js';
import { reach, handPos, faceSpot } from '../ik.js';
import { POSES } from '../rig.js';
import { toonMat, toonMesh, canvasTex, rand, resetSeed } from '../toon.js';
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
const LAB = 160, GYM = 640;

const SHOTS = [
  ['A1', 0, 'lab'], ['A2', W('R01', 'you') - 0.08, 'lab'], ['A3', S0('R02') - 0.1, 'lab'],
  ['A4', S0('R03') - 0.1, 'lab'], ['A5', W('R03', 'slowly') - 0.1, 'lab'], ['A6', W('R03', 'then') - 0.1, 'lab'],
  ['A7', S0('R04') - 0.1, 'lab'], ['A8', S0('R05') - 0.1, 'lab'], ['A9', W('R05', 'survey') - 0.1, 'lab'],
  ['A10', S0('R06') - 0.1, 'lab'], ['A11', S0('R07') - 0.1, 'lab'], ['A12', W('R07', 'maybe') - 0.1, 'lab'],
  ['A13', S0('R08') - 0.1, 'lab'], ['A14', S0('R09') - 0.1, 'lab'], ['A15', W('R09', "that's") - 0.1, 'lab'], ['A15b', E0('R09') - 0.35, 'lab'],
  ['A16', S0('R10') - 0.12, 'dorm'], ['A17', S0('R11') - 0.1, 'dorm'], ['A18', W('R11', 'because', 1) - 0.08, 'gym'], ['A19', E0('R11') - 0.2, 'dorm'],
].map(([id, t0, loc]) => ({ id, t0: Math.max(0, t0), loc }));
SHOTS.forEach((s, i) => { s.t1 = i + 1 < SHOTS.length ? SHOTS[i + 1].t0 : TOTAL; });
const SETOF = { lab: 'lab', dorm: 'dorm', gym: 'gym' };

let X = null;
function head(ch) { ch.root.updateMatrixWorld(true); return ch.J.head.localToWorld(V(0, ch.p.headR * 0.92, 0)); }
const jp = (ch, j) => { const p = V(); ch.J[j].getWorldPosition(p); return p; };
const face = (ch, e) => { if (X.expr[ch.root.uuid] !== e) { X.expr[ch.root.uuid] = e; ch.setExpression(e); } };
function sitAt(ch, x, seat, z, ry) { const Lg = ch.p.thigh + ch.p.shin + ch.p.ankleH; ch.rootY = seat - Lg; ch.root.position.set(x, ch.rootY, z); ch.root.rotation.set(0, ry, 0); }
function standAt(ch, x, z, ry) { ch.rootY = 0; ch.root.position.set(x, 0, z); ch.root.rotation.set(0, ry, 0); }
function camMove(studio, p0, p1, t0, t1, fov, u, { ease = accel, roll0 = 0, roll1 = 0, fov1, drift = 0.012, t = 0 } = {}) {
  const k = ease(u), pos = p0.clone().lerp(p1, k), tgt = t0.clone().lerp(t1, k);
  if (drift) { pos.x += Math.sin(t * 0.9) * drift; pos.y += Math.sin(t * 1.3 + 1) * drift * 0.6; }   // operator drift: never a locked-off frame (reference)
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
function lookDay(studio) {
  studio.ambient.color.set('#ffffff'); studio.ambient.intensity = 0.7;
  if (studio.hemi) { studio.hemi.color.set('#fff6ea'); studio.hemi.groundColor.set('#b8a890'); studio.hemi.intensity = 0.62; }
  if (studio.dusk) { studio.dusk.key.color.set('#fff2de'); studio.dusk.key.intensity = 1.2; }
  if (studio.rim) { studio.rim.color.set('#cfe4ff'); studio.rim.intensity = 0.65; }
}
function lookNight(studio) {
  studio.ambient.color.set('#eef0f8'); studio.ambient.intensity = 0.74;
  if (studio.hemi) { studio.hemi.color.set('#e2e6f6'); studio.hemi.groundColor.set('#2a2440'); studio.hemi.intensity = 0.42; }
  if (studio.dusk) { studio.dusk.key.color.set('#f4f4ff'); studio.dusk.key.intensity = 0.95; }
  if (studio.rim) { studio.rim.color.set('#8fa8ff'); studio.rim.intensity = 0.7; }
}
function lookGym(studio) {
  studio.ambient.color.set('#fff2ea'); studio.ambient.intensity = 0.66;
  if (studio.hemi) { studio.hemi.color.set('#ffe6d6'); studio.hemi.groundColor.set('#3a2a40'); studio.hemi.intensity = 0.55; }
  if (studio.dusk) { studio.dusk.key.color.set('#fff0dc'); studio.dusk.key.intensity = 1.3; }
  if (studio.rim) { studio.rim.color.set('#ff6fb8'); studio.rim.intensity = 1.1; }
}
function notebookProp() {
  const g = new THREE.Group();
  const tex = canvasTex(256, 200, (ctx, w, h) => { ctx.fillStyle = '#fbfbf6'; ctx.fillRect(0, 0, w, h); ctx.strokeStyle = '#9fb4d8'; ctx.lineWidth = 2; for (let y = 30; y < h; y += 18) { ctx.beginPath(); ctx.moveTo(10, y); ctx.lineTo(w - 10, y); ctx.stroke(); }
    ctx.fillStyle = '#1b2142'; ctx.font = '600 20px Arial'; ctx.fillText('LAB 6 - titration', 16, 22); ctx.font = '16px Arial'; ['vol: 23.4 mL', 'pH 7.02', '?????'].forEach((l, i) => ctx.fillText(l, 18, 62 + i * 36)); });
  const cover = toonMesh(new THREE.BoxGeometry(0.5, 0.035, 0.38), toonMat('#3f7fd6'), { outlineScale: 0.5 }); g.add(cover);
  const page = new THREE.Mesh(new THREE.PlaneGeometry(0.46, 0.34), toonMat('#ffffff', { map: tex })); page.rotation.x = -PI / 2; page.position.y = 0.019; g.add(page);
  return g;
}

function build(studio) {
  studio.clear(); if (studio.bg) studio.bg.visible = false;
  const sets = { lab: buildLab(LAB), dorm: buildDorm(0), gym: buildWeightRoom(GYM) };
  for (const k in sets) studio.scene.add(sets[k].root);
  const nateD = studio.add('mc2NoHat', { id: 'nateD', colors: { hoodie: '#4a6fa8', hoodieDark: '#3a5888', hoodieLine: '#22355a', string: '#e9e9ee', aglet: '#e9e9ee' } });
  const nateN = studio.add('mc2NoHat', { id: 'nateN' });
  const ava = studio.add('girl', { id: 'ava', colors: { hair: '#2e2346', top: '#f0b8cc', skirt: '#5a5f88', pants: '#5a5f88' } });
  const tyler = studio.add('tanner', { id: 'tyler', colors: { hair: '#2a2024', top: '#5a6a86', topDark: '#465570', print: '', pants: '#3a3f4e', shoe: '#1d1d24' }, face: { anim: true, eyeR: 0.085, browLen: 0.15, browY: 0.1, eyeType: 'dot' } });
  const brad = studio.add('jake', { id: 'brad', outfit: 'tee', hair: 'quiff', buildOverride: { T: 1.18, r: 0.58, th: 0.9, sh: 1.0, ua: 0.62, fa: 0.56, armR: 0.21, legR: 0.17, headR: 0.5 }, colors: { top: '#e2342a', pants: '#2b2b33', hair: '#c9a040', shoe: '#ffffff' } });
  const cast = { nateD, nateN, ava, tyler, brad };
  for (const c of Object.values(cast)) { c.anim = null; c.autoBlink = false; }
  const M = {}; for (const k in cast) M[k] = motion(cast[k]);
  for (const s of ['L', 'R']) brad.J['wrist_' + s].scale.setScalar(1.35);
  // lab classmates working at the other benches (some chatting)
  resetSeed(41); const kids = [];
  for (const bx of [-5, 0, 5]) for (const sx of [-0.9, 0.9]) kids.push({ x: bx + sx, z: -3.5 - 1.15, variant: KIDS[Math.floor(rand() * KIDS.length)], facing: 0, expr: rand() < 0.5 ? 'smile' : 'neutral', chat: rand() < 0.45 });
  for (const bx of [-5, 5]) for (const sx of [-0.9, 0.9]) kids.push({ x: bx + sx, z: 0.5 - 1.15, variant: KIDS[Math.floor(rand() * KIDS.length)], facing: 0, expr: rand() < 0.5 ? 'smile' : 'neutral', chat: rand() < 0.45 });
  for (const bx of [-5, 0, 5]) for (const sx of [-0.9, 0.9]) kids.push({ x: bx + sx, z: 4.5 - 1.15, variant: KIDS[Math.floor(rand() * KIDS.length)], facing: 0, expr: 'neutral', chat: rand() < 0.3 });
  const labCrowd = new Crowd3D(kids, { posture: 'sit', seatY: 1.25, seed: 43 }); labCrowd.group.position.x = LAB; studio.scene.add(labCrowd.group);
  // night: Nate in bed under a live duvet, Tyler asleep
  const NB = { x: -2.4, z: -3.95 }, TB = { x: 2.8, z: -3.95 };
  const lie = (ch, B, a) => { const Lg = ch.p.thigh + ch.p.shin + ch.p.ankleH, H = V(B.x, 0.95, B.z + 2.05 - Lg), ang = -PI / 2 * (1 - a); const root = H.clone().add(V(0, -Lg * Math.cos(ang), -Lg * Math.sin(ang))); ch.root.position.set(root.x, root.y, root.z); ch.rootY = root.y; ch.root.rotation.set(ang, 0, 0); };
  lie(nateN, NB, 0); lie(tyler, TB, 0); M.nateN.pose('lieRest', { snap: true }); M.tyler.pose('lieRest', { snap: true });
  for (const k in M) M[k].update(1 / 24);
  const duvetTex = canvasTex(512, 512, (ctx, w, h) => { ctx.fillStyle = '#26306e'; ctx.fillRect(0, 0, w, h); ctx.strokeStyle = 'rgba(15,20,60,0.35)'; ctx.lineWidth = 3; for (let i = 1; i < 6; i++) { ctx.beginPath(); ctx.moveTo(0, i * h / 6); ctx.lineTo(w, i * h / 6); ctx.stroke(); } ctx.fillStyle = '#e2a53a'; ctx.fillRect(0, h * 0.055, w, h * 0.05); ctx.fillStyle = '#1d2659'; ctx.fillRect(0, 0, w, h * 0.03); });
  const cloth = new Cloth({ nx: 30, nz: 40, w: 2.3, l: 3.05, origin: V(NB.x, 1.75, NB.z - 0.85), thick: 0.1, mat: toonMat('#ffffff', { map: duvetTex, side: THREE.DoubleSide, soft: true }) });
  const bedCol = [{ type: 'box', min: V(NB.x - 0.8, 0.375, NB.z - 2.15), max: V(NB.x + 0.8, 0.725, NB.z + 2.15) }, { type: 'box', min: V(NB.x - 0.9, 0, NB.z - 2.25), max: V(NB.x + 0.9, 0.4, NB.z + 2.25) }, { type: 'box', min: V(NB.x - 0.55, 0.73, NB.z - 2.05), max: V(NB.x + 0.55, 0.93, NB.z - 1.45) }];
  cloth.colliders = [...bodyColliders(nateN, 0.02), ...bedCol];
  { const c = jp(nateN, 'chest'), sL = jp(nateN, 'shoulder_L'), sR = jp(nateN, 'shoulder_R'), n = cloth.nx; for (let i = 0; i < n; i++) { const q = i / (n - 1); if (q < 0.18 || q > 0.82) continue; const w = (q - 0.18) / 0.64, p = sR.clone().lerp(sL, w); p.z = c.z + 0.1; p.y = Math.max(p.y, c.y) + 0.28 + Math.sin(w * PI) * 0.06; cloth.pins.set(i, () => p); } }
  cloth.settle(420); cloth.unpinAll(); cloth.settle(20); studio.scene.add(cloth.mesh);
  // props
  const book = notebookProp(); studio.scene.add(book);
  const ui = makeHandsUI();
  let cap = document.getElementById('cap'); if (!cap) { cap = document.createElement('div'); cap.id = 'cap'; document.body.appendChild(cap); }
  cap.style.cssText = 'position:fixed;left:0;right:0;bottom:7%;text-align:center;z-index:200;font:700 5.2vh Fredoka,sans-serif;color:#fff;-webkit-text-stroke:0.9vh #11142a;paint-order:stroke fill;letter-spacing:0.02em';
  X = { studio, sets, cast, M, labCrowd, NB, TB, lie, cloth, bedCol, book, ui, cap, last: 0, expr: {}, ik: {} };
}

export default async function (studio, a = {}) {
  const t = a.t || 0;
  if (!X || (a.frame === 0 && X.last > t)) build(studio);
  const dt = Math.max(0, Math.min(0.1, t - X.last)) || 1 / 24; X.last = t;
  const { sets, cast, M, ui } = X;
  const { nateD, nateN, ava, tyler, brad } = cast;
  const sh = SHOTS.find((s) => t < s.t1) || SHOTS[SHOTS.length - 1], u = clamp((t - sh.t0) / (sh.t1 - sh.t0)), k = t - sh.t0;
  const set = SETOF[sh.loc];
  for (const n in sets) sets[n].root.visible = n === set;
  X.labCrowd.group.visible = set === 'lab';
  nateD.root.visible = ava.root.visible = X.book.visible = set === 'lab'; nateN.root.visible = tyler.root.visible = X.cloth.mesh.visible = set === 'dorm'; brad.root.visible = set === 'gym';
  for (const c of Object.values(cast)) { c.lipSync = null; c.motion.talk(0); c.motion.lookAt(null); c.motion.breath = 1; c.motion.breathRate = 1; }
  ui.hide();
  const fu = studio.final?.uniforms; if (fu?.uWhip) fu.uWhip.value = 0;

  // ============================================================== THE LAB
  const NS = sets.lab.marks.nateStool.p, AS = sets.lab.marks.avaStool.p;
  sitAt(nateD, NS.x, 1.25, NS.z, 0.42); sitAt(ava, AS.x, 1.25, AS.z, -0.38);   /* cheated toward each other: 3/4 faces in the singles */
  const mN = M.nateD, mA = M.ava, NH = head(nateD), AH = head(ava);
  const scope = V(LAB + 1.2, 1.81, 0.3), eyepiece = scope.clone().add(V(0, 0.82, -0.12)), knob = scope.clone().add(V(-0.18, 0.32, 0.05));
  const bookRest = V(LAB - 0.95, 1.83, 0.15);
  if (set === 'lab') {
    lookDay(studio);
    const sitDesk = { ...POSES.sit, shoulder_L: [-48, 0, -14], shoulder_R: [-48, 0, 14], elbow_L: [-58, 0, 0], elbow_R: [-58, 0, 0] };
    // ---------------- Ava: at the eyepiece -> slow lift -> smile -> lean in -> back to the scope -> grin and wink
    const lift0 = W('R03', 'slowly') - 0.05, lift1 = W('R03', 'then') + 0.2;
    const back0 = S0('R07') + 0.1, turn0 = W('R09', 'she') - 0.05, back1 = E0('R09') - 0.35;
    const atScope = t < lift0 || (t >= back0 && t < turn0) || t >= back1;
    mA.stiff = within(t, lift0, lift1) ? 5.5 : 26;   // the slow rise: softer springs for this one move only
    if (atScope) {
      mA.pose({ ...sitDesk, spine: [9, 0, -4], chest: [6, 0, 0], head: [15, 0, 0] });
      const g = ikArms(ava, 'knob', { R: knob.clone().add(V(0, Math.sin(t * 3) * 0.015, 0)) }); hold(mA, g);   // fingers on the focus knob, turning
      if (t < S0('R03') + 0.35 || t >= back1) face(ava, 'g_curious'); else face(ava, t < turn0 ? 'g_sly' : 'g_mischief');
    } else {
      const leanIn = within(t, W('R04', 'jealous') - 0.12, S0('R05') + 0.6);
      mA.pose({ ...sitDesk, spine: [leanIn ? 10 : 2, 0, leanIn ? 10 : 0], chest: [0, leanIn ? 8 : 0, 0], ...(leanIn ? { shoulder_L: [-70, 0, -20], elbow_L: [-125, 0, 0] } : {}), head: [0, 0, leanIn ? 10 : 4] });   // chin on her hand, leaning toward him
      mA.lookAt(NH.clone().add(V(0.2, 0, 1.3)));   /* cheated eyeline: face reads frontal in her single */
      face(ava, t < W('R03', 'smile') ? 'g_neutral' : t < W('R03', 'across') ? 'g_smile' : t < S0('R04') ? 'g_sly' : t < W('R04', 'jealous') ? 'g_curious' : t < S0('R05') + 0.3 ? 'g_teaseWink'
        : t < S0('R06') ? 'g_smug' : t < W('R06', 'sure') ? 'g_skeptical' : t < back0 ? 'g_smug' : t < E0('R09') - 0.9 ? 'g_mischief' : 'g_teaseWink');
    }
    if (within(t, W('R07', 'maybe') - 0.05, E0('R07')) && atScope) mA.gesture({ head: [15, 0, 8 * Math.sin((t - W('R07', 'maybe')) * 5)] }, { hold: 1 / 24 * 1.5 });   // playful sway at the eyepiece
    const avaLines = [[S0('R04'), W('R04', 'she')], [W('R04', 'jealous'), E0('R04')], [S0('R06'), W('R06', 'she')], [W('R06', 'sure'), E0('R06')], [W('R07', 'maybe'), E0('R07')], [S0('R09'), W('R09', 'she')], [W('R09', "that's"), E0('R09')]];
    if (avaLines.some(([a0, b0]) => within(t, a0, b0))) { ava.lipSync = env(t); mA.talk(0.4); }
    // ---------------- Nate: the casual lean (and slip), nervous question, the "survey" notebook, the slap
    const tCas = W('R01', 'casual');
    let bookInHand = false;
    if (t < tCas + 0.05) {   // leaning on his left elbow toward her, chin in hand: aggressively casual
      mN.pose({ ...sitDesk, spine: [4, 0, 9], chest: [0, 14, 4], head: [-2, 0, 10] });
      const g = ikArms(nateD, 'chin', { L: faceSpot(nateD, 'mouth').add(V(0.02, -0.2, 0.05)) }); hold(mN, g); face(nateD, 'm_smug');
    } else if (t < tCas + 0.6) {   // the elbow slips off the edge
      const q = (t - tCas) / 0.55; mN.pose({ ...sitDesk, spine: [14 - q * 10, 0, 16 - q * 14], chest: [8, 10, 0], head: [16 - q * 16, 0, 12] });
      mN.gesture({ shoulder_L: [-20, 0, -40], elbow_L: [-10, 0, 0] }, { hold: 0.2 }); face(nateD, 'm_panic');
    } else {
      mN.pose(sitDesk);
      face(nateD, t < S0('R02') ? 'm_awkward' : t < W('R02', 'you') ? 'm_nervous' : t < S0('R03') ? 'm_awkward' : t < W('R03', 'then') ? 'm_nervous' : t < S0('R04') ? 'm_stunned'
        : t < S0('R05') ? 'm_flustered' : t < W('R05', 'survey') ? 'm_annoyed' : t < W('R05', 'chemistry') ? 'm_nervous' : t < S0('R06') ? 'm_awkward' : t < S0('R07') ? 'm_embarrassed'
        : t < S0('R08') ? 'm_suspicious' : t < S0('R09') ? 'm_irritated' : t < E0('R09') - 0.35 ? 'm_stunned' : 'm_flustered');
      if (within(t, W('R02', 'uh') - 0.05, W('R02', 'you') - 0.1)) mN.gesture({ ...ACT.scratchHead }, { hold: 1 / 24 * 1.5 });
      if (within(t, W('R02', 'you') - 0.05, S0('R03'))) { mN.pose({ ...sitDesk, ...ACT.handsFront, hip_L: POSES.sit.hip_L, hip_R: POSES.sit.hip_R, knee_L: POSES.sit.knee_L, knee_R: POSES.sit.knee_R, shoulder_L: [-55, 0, -10], shoulder_R: [-55, 0, 10], elbow_L: [-70, 0, 0], elbow_R: [-70, 0, 0] }); }   // fidgeting hands on the bench
      // eyes: away while asking, to her while she answers, away on the lie
      mN.lookAt(within(t, W('R02', 'you'), E0('R02')) ? V(LAB - 0.9, 1.6, 2.6) : within(t, W('R05', 'for'), E0('R05')) ? V(LAB - 4 + (t - W('R05', 'for')) * 6, 2.6, -2) : AH.clone().add(V(-0.2, 0, 1.3)));
      // the notebook: snatched up on "Survey", held like a clipboard, slapped down on "answer"
      const tGrab = W('R05', 'survey') - 0.15, tSlap = W('R08', 'answer');
      if (t >= tGrab && t < tSlap + 0.05) {
        const held = jp(nateD, 'chest').add(V(0.08, 0.12, 0.62)), up = t < tGrab + 0.25 ? bookRest.clone().lerp(held, sm((t - tGrab) / 0.25)) : t > tSlap - 0.25 ? held.clone().add(V(0, 0.35, 0)).lerp(bookRest, sm((t - (tSlap - 0.25)) / 0.25)) : held;
        const g = ikArms(nateD, 'book', { R: up.clone().add(V(0.2, -0.05, 0)), L: up.clone().add(V(-0.2, -0.05, 0)) }); hold(mN, g);
        X.book.position.copy(up); X.book.rotation.set(t > tGrab + 0.25 && t < tSlap - 0.25 ? -1.1 : 0, 0.2, 0); bookInHand = true;
      }
      if (within(t, W('R05', 'chemistry') - 0.05, E0('R05') + 0.25)) mN.gesture({ shoulder_L: [-60, 0, 50], elbow_L: [-20, 0, 0] }, { hold: 1 / 24 * 1.5 });   // "...Chemistry": waves at the whole lab
      if (within(t, tSlap, tSlap + 0.18)) mN.gesture({ chest: [8, 0, 0], head: [6, 0, 0] }, { hold: 0.15 });
      if (within(t, E0('R09') - 0.35, TOTAL)) { mN.breath = 1.8; mN.breathRate = 1.6; }
    }
    if (!bookInHand) { X.book.position.copy(bookRest); X.book.rotation.set(0, 0.2, 0); }
    const naLines = [[S0('R02'), E0('R02')], [S0('R05'), E0('R05')], [S0('R08'), E0('R08')]];
    if (naLines.some(([a0, b0]) => within(t, a0, b0))) { nateD.lipSync = env(t); mN.talk(0.45); }
    if (t >= S0('R05') && t < W('R05', 'survey')) mN.gesture({ head: [0, Math.sin(t * 22) * 10, 0] }, { hold: 1 / 24 * 1.5 });   // "No." - quick head shake
  }
  // ============================================================== NIGHT: awake. The hands are still. It's Brad.
  if (set === 'dorm') {
    lookNight(studio); sets.dorm.setLamp(0); if (sets.dorm.moon) sets.dorm.moon.intensity = 0.3;
    sets.dorm.clock.set(t < S0('R11') ? '3:47' : '4:12', Math.floor(t * 2) % 2 === 0);
    X.lie(nateN, X.NB, 0); X.lie(tyler, X.TB, 0); M.tyler.pose('lieRest'); face(tyler, 'm_sleepy');
    M.nateN.pose(sh.id === 'A19' ? 'lieGrip' : 'lieRest');
    face(nateN, sh.id === 'A16' ? 'm_stunned' : sh.id === 'A17' ? 'm_deadpan' : 'm_horror');
    if (sh.id === 'A19') { M.nateN.breath = 2.6; M.nateN.breathRate = 2.4; }
    X.cloth.colliders = [...bodyColliders(nateN, 0.02), ...X.bedCol]; const n = 3; for (let i = 0; i < n; i++) X.cloth.step(1 / 72, 10, t); X.cloth.update();
  }
  // ============================================================== BRAD (Nate's imagination this time)
  if (set === 'gym') {
    lookGym(studio); ui.dream(t - sh.t0);
    const bp = sets.gym.marks.brad.p; standAt(brad, bp.x, bp.z, 0);
    M.brad.pose({ ...ACT.stand, shoulder_L: [-10, 0, 86], shoulder_R: [-10, 0, -86], elbow_L: [-115, 0, 0], elbow_R: [-115, 0, 0], head: [-4, 0, 6] });
    if (Math.sin(t * 14) > 0.6) M.brad.gesture({ elbow_L: [-125, 0, 0], elbow_R: [-125, 0, 0] }, { hold: 0.06 });
    face(brad, t - sh.t0 < 0.5 ? 'm_proud' : 'm_teaseWink');
  }

  // ============================================================== CAMERA
  const st = studio, mid = NH.clone().lerp(AH, 0.5);
  switch (sh.id) {
    case 'A1': camMove(st, V(LAB + 2.5, 7.4, 7.5), V(LAB + 0.6, 3.9, 4.3), V(LAB, 1.6, -1.0), mid.clone().add(V(0, -0.4, 0)), 46, u, { ease: sm, roll0: -2, roll1: 0, fov1: 38, t }); break;   // crane down onto the pair
    case 'A2': camMove(st, NH.clone().add(V(1.05, 0.1, 2.5)), NH.clone().add(V(0.85, 0.06, 2.1)), NH.clone().add(V(0, -0.35, 0)), NH.clone().add(V(0, -0.3, 0)), 32, u, { roll0: 1, roll1: 2.5, t }); break;
    case 'A3': camMove(st, NH.clone().add(V(1.35, 0.05, 1.8)), NH.clone().add(V(1.0, 0.03, 1.4)), NH.clone().add(V(0, -0.15, 0)), NH.clone().add(V(0, -0.12, 0)), 30, u, { roll0: 0, roll1: 2, t }); break;   // his single, from her side
    case 'A4': { const s0 = scope.clone().add(V(0, 0.7, 0)); camMove(st, AH.clone().add(V(-0.7, -0.55, 1.7)), AH.clone().add(V(-0.6, -0.5, 1.5)), AH.clone().lerp(s0, 0.3).add(V(0, -0.1, 0)), AH.clone().lerp(s0, 0.25).add(V(0, -0.08, 0)), 32, u, { roll0: -2, roll1: -1, t }); break; }   // eye to the scope, microscope foreground
    case 'A5': camMove(st, AH.clone().add(V(-1.0, -0.1, 1.55)), AH.clone().add(V(-0.9, -0.08, 1.4)), AH.clone().add(V(0, -0.2, 0)), AH.clone().add(V(0, -0.1, 0)), 30, u, { ease: (x) => x, roll0: -1, roll1: 0, t }); break;   // she rises into frame, slowly
    case 'A6': camMove(st, AH.clone().add(V(-1.35, 0.0, 1.75)), AH.clone().add(V(-0.95, 0.0, 1.25)), AH.clone().add(V(0, -0.12, 0)), AH.clone().add(V(0, -0.08, 0)), 30, u, { ease: (x) => x * x * (3 - 2 * x), roll0: 0, roll1: -2, t }); break;   // the smile spreads: slow push
    case 'A7': camMove(st, AH.clone().add(V(-1.4, 0.0, 1.8)), AH.clone().add(V(-1.0, -0.02, 1.3)), AH.clone().add(V(0, -0.15, 0)), AH.clone().add(V(0, -0.12, 0)), 30, u, { ease: ryan, roll0: -1, roll1: -3, t }); break;   // push rushes in on "Jealous?"
    case 'A8': camMove(st, NH.clone().add(V(1.2, 0.0, 1.6)), NH.clone().add(V(1.05, 0.0, 1.45)), NH.clone().add(V(0, -0.1, 0)), NH.clone().add(V(0, -0.1, 0)), 30, u, { roll0: 2, roll1: 1, t }); break;
    case 'A9': camMove(st, NH.clone().add(V(0.5, 0.2, 3.2)), NH.clone().add(V(0.35, 0.15, 2.75)), NH.clone().add(V(0, -0.45, 0)), NH.clone().add(V(0, -0.4, 0)), 34, u, { roll0: 1, roll1: -1, t }); break;   // wider: the notebook "survey"
    case 'A10': camMove(st, AH.clone().add(V(-1.3, 0.0, 1.65)), AH.clone().add(V(-1.15, 0.0, 1.45)), AH.clone().add(V(0, -0.12, 0)), AH.clone().add(V(0, -0.1, 0)), 30, u, { roll0: -1, roll1: 0.5, t }); break;
    case 'A11': camMove(st, mid.clone().add(V(0.2, 0.45, 4.0)), mid.clone().add(V(0.1, 0.4, 3.5)), mid.clone().add(V(0, -0.45, 0)), mid.clone().add(V(0, -0.4, 0)), 34, u, { roll0: 1, roll1: 0, t }); break;   // geography: she turns back
    case 'A12': camMove(st, NH.clone().add(V(-0.95, 0.6, -1.7)), NH.clone().add(V(-0.8, 0.55, -1.5)), AH.clone().add(V(0, -0.25, 0)), AH.clone().add(V(0, -0.2, 0)), 32, u, { roll0: -1, roll1: 0.5, t }); break;   // OTS from behind Nate: her profile at the scope
    case 'A13': camMove(st, NH.clone().add(V(1.3, 0.05, 1.75)), NH.clone().add(V(0.95, 0.03, 1.35)), NH.clone().add(V(0, -0.25, 0)), NH.clone().add(V(0, -0.2, 0)), 30, u, { ease: ryan, roll0: 1, roll1: 3, t }); break;
    case 'A14': camMove(st, AH.clone().add(V(-0.6, 0.1, 1.9)), AH.clone().add(V(-1.15, 0.05, 1.5)), AH.clone().add(V(0.05, -0.2, 0)), AH.clone().add(V(0, -0.1, 0)), 30, u, { roll0: 0, roll1: -1.5, t }); break;   // she turns into the lens with the grin
    case 'A15': camMove(st, AH.clone().add(V(-1.3, 0.0, 1.7)), AH.clone().add(V(-0.95, 0.0, 1.25)), AH.clone().add(V(0, -0.1, 0)), AH.clone().add(V(0, -0.08, 0)), 28, u, { roll0: -1.5, roll1: -3, t }); break;
    case 'A15b': camMove(st, NH.clone().add(V(1.25, -0.02, 1.6)), NH.clone().add(V(1.0, -0.02, 1.3)), NH.clone().add(V(0, -0.1, 0)), NH.clone().add(V(0, -0.08, 0)), 28, u, { ease: (x) => x, t }); break;   // silent button: he's done for
    case 'A16': { const H = head(nateN); camMove(st, H.clone().add(V(0.3, 2.7, 0.55)), H.clone().add(V(0.25, 2.0, 0.42)), H.clone().add(V(0, 0, 0.05)), H.clone().add(V(0, 0, 0.05)), 30, u, { ease: (x) => x, roll0: 0, roll1: 6, t }); break; }   // wide awake, slow descending spin
    case 'A17': { const H = head(nateN); camMove(st, H.clone().add(V(-0.6, 2.4, 1.6)), H.clone().add(V(-0.5, 2.1, 1.35)), H.clone().add(V(0, -0.2, 0.6)), H.clone().add(V(0, -0.1, 0.4)), 34, u, { ease: (x) => x, roll0: -4, roll1: -2, t }); break; }   // lying rigid, perfectly still: not the hands   // still hands -> tilt up to his face
    case 'A18': { const BH = head(brad); camMove(st, BH.clone().add(V(0.3, -1.6, 3.4)), BH.clone().add(V(0.2, -0.6, 1.7)), BH.clone().add(V(0, -0.45, 0)), BH, 34, u, { ease: ryan, roll0: 4, roll1: 1, t }); break; }   // smash in: Brad winks
    case 'A19': { const H = head(nateN); const ks = sm(k / 0.15); const p = H.clone().add(V(0.25, 1.9 - ks * 0.55, 0.45)); st.setCamera({ pos: p.toArray(), target: H.clone().add(V(0, 0, 0.05)).toArray(), fov: 30, roll: 2 + ks * 3 }); break; }   // snap-zoom: horror
  }
  X.labCrowd.update(t);
  // whips only on location changes
  { const i = SHOTS.indexOf(sh), prev = SHOTS[i - 1], nx = SHOTS[i + 1]; let whip = 0; const chg = (A, B) => A && B && SETOF[A.loc] !== SETOF[B.loc];
    if (chg(prev, sh) && k < 0.12) whip = (1 - k / 0.12) * 0.15 * (i % 2 ? 1 : -1);
    if (chg(sh, nx) && sh.t1 - t < 0.08) whip = -(1 - (sh.t1 - t) / 0.08) * 0.15 * (i % 2 ? -1 : 1);
    if (fu?.uWhip) fu.uWhip.value = whip; }
  let txt = ''; for (const l of TM.lines) for (const c of l.chunks) if (t >= c.start && t < c.end + 0.12) txt = c.text;
  X.cap.textContent = txt.replace(/["“”]/g, '');
  for (let w = 0; w < (a.warm || 1); w++) { sets[set].update(t); st.render(w ? 0 : dt); }
}
