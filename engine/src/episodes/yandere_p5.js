// PART 5 - s83 "What If You Wished Your Crush Was Obsessed With You?"  (2026-11-29)
// "And honestly? It was amazing." -> the lecture hall (ACCT 401) -> the pigeon. "The pigeon has not been seen since."
// Rules (memory): reference framing, hands always ON something (IK), extras busy + seated properly (Extras.diner / lean / phone),
// Nick's lidded eyes, no ring eyes (Mia's creepy = g_yanStare), subtle motes (engine), held looks, checker CLEAN before stills.
// Render: node tools/render_scene.mjs src/episodes/yandere_p5.js <out.mp4> --sec 78.3 --fps 24 --look ref
import * as THREE from 'three';
import { buildBeats, applyBeats } from '../fx/beats.js';
import { buildImpacts, impactFx } from '../fx/impact.js';
import { coverSplits, frameGuard } from '../fx/coverage.js';
import TM from './yandere_p5_timing.js';
import { buildWBHallway } from '../env/westbrook.js';
import { buildWBCampus } from '../env/westbrook_rooms.js';
import { buildLectureHall, LH, picnicTable, makePigeon, missingPoster } from '../env/yandere_p5_sets.js';
import { Extras } from '../env/extras.js';
import { motion, ACT } from '../motion.js';
import { POSES } from '../rig.js';
import { makeSky, sunLight } from '../env/outdoor.js';
import { reach } from '../ik.js';
import { fidget, spot as SPOT, side as sideOf, fwd as fwdOf, both, holdPoint, reachable } from '../acting.js';
import { toonMat, toonMesh } from '../toon.js';
import { friesProp } from './yandere_p1.js';
import { tray } from '../env/westbrook_rooms.js';

const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
const PI = Math.PI, clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const sm = (x) => { x = clamp(x); return x * x * (3 - 2 * x); };
const accel = (u) => 0.62 * u + 0.38 * u * u;
const LN = Object.fromEntries(TM.lines.map((l) => [l.id, l]));
const norm = (s) => s.toLowerCase().replace(/[^a-z0-9']/g, '');
function W(id, w, n = 0) { const l = LN[id]; let k = 0; for (const x of l.words) if (norm(x.w).startsWith(norm(w))) { if (k++ === n) return x.s; } return l.start; }
const S0 = (id) => LN[id].start, E0 = (id) => LN[id].end;
export const TOTAL = TM.duration;
const SPEAK = { T10: 'nick', T11: 'mia', T12: 'nick', T13: 'mia', T21: 'nick', T22: 'mia', T24: 'mia' };
const BEATS = buildBeats(TM, SPEAK); const IMPACTS = buildImpacts(TM, SPEAK);

const HALL = 0, LECT = 200, CAMP = 400;
const SHOTS = [
  ['amazing', 0, 'hall'], ['joke', S0('T02') - 0.1, 'hall'], ['badOnes', W('T02', 'Even') - 0.1, 'hall'], ['especially', S0('T03') - 0.1, 'hall'],
  ['hands', S0('T04') - 0.1, 'hall'], ['part', S0('T05') - 0.1, 'hall'], ['forHer', S0('T06') - 0.1, 'hall'], ['proud', S0('T07') - 0.1, 'hall'],
  ['lecEst', S0('T08') - 0.15, 'lect'], ['slide', S0('T09') - 0.1, 'lect'], ['acct', S0('T10') - 0.1, 'lect'], ['love', S0('T11') - 0.1, 'lect'], ['major', S0('T12') - 0.1, 'lect'],
  ['art', S0('T13') - 0.1, 'lect'], ['leave', S0('T14') - 0.1, 'lect'], ['stare', W('T14', 'She') - 0.1, 'lect'], ['turn', S0('T15') - 0.1, 'lect'], ['silence', W('T15', 'Nobody') - 0.1, 'lect'],
  ['cancel', W('T15', 'word') - 0.05, 'lect'],
  ['steal', S0('T17') - 0.15, 'camp'], ['rise', S0('T18') - 0.1, 'camp'], ['miaLook', S0('T19') - 0.1, 'camp'], ['pigLook', W('T19', 'the', 1) - 0.1, 'camp'],
  ['giveBack', S0('T20') - 0.1, 'camp'], ['didThat', S0('T21') - 0.1, 'camp'], ['nobody1', S0('T22') - 0.1, 'camp'], ['nobody2', S0('T24') - 0.1, 'camp'], ['gone', S0('T25') - 0.15, 'camp'],
].map(([id, t0, loc]) => ({ id, t0: Math.max(0, t0), loc }));
SHOTS.forEach((s, i) => { s.t1 = i + 1 < SHOTS.length ? SHOTS[i + 1].t0 : TOTAL; });
const SPLITS = { joke: [[0.3, 'mia', { ang: 0.25 }]], cancel: [[0, 'prof', { ang: 0.3, dist: 4.6, tdy: -0.55, dy: 0.15 }]], proud: [[0.5, 'nick']], slide: [[0.4, 'mia']], stare: [[0.5, 'prof']] };   // coverage splits (fx/coverage.js) - seated side-by-side beats have no clean frontal angle: left as is
export const SHOT_LIST = SHOTS;
const SH = Object.fromEntries(SHOTS.map((s) => [s.id, s]));
const WHIPS = new Set(['lecEst', 'steal']);

// the professor: his OWN character - completely bald, full curly beard (same fluffy style as the shopkeeper's), brown leather jacket
const PROF = { id: 'prof', build: 'male', glasses: null, hair: 'none', outfit: 'tee', over: 'leatherBrown', beard2d: { color: '#5a3e2a', dark: '#2e1c10', light: '#8a6a4a' }, shoe: 'oxford',
  colors: { hair: '#5a3e2a', top: '#e8e2d2', graphic: '', outer: '#6a4028', pants: '#3a3a44', shoe: '#2a1a12' }, face: { eyeR: 0.07, wrinkles: true } };
const MIA = { hair: 'goldCurls', hoops: '#f2b630', outfit: 'blouseCardi', collarBow: '#e0306e', skirtLen: 0.5,
  colors: { hair: '#ffd23a', hairDark: '#e0961a', hairLight: '#fff6b8', hairLine: '#b4680e', top: '#fbf6f2', outer: '#f4a6c6', skirt: '#4a2a5a', pants: '#4a2a5a', accent: '#ffffff', shoe: '#2a1a2e' },
  face: { sultry: 0.62, colorIris: true, irisDark: '#5a1a7a', irisLight: '#e070d8' } };

// ------------------------------------------------------------------ helpers
let X = null;
function head(ch) { ch.root.updateMatrixWorld(true); return ch.J.head.localToWorld(V(0, ch.p.headR * 0.92, 0)); }
function standAt(ch, x, z, ry, y = 0) { ch.rootY = y; ch.root.position.set(x, y, z); ch.root.rotation.set(0, ry, 0); }
function sitAt(ch, x, z, ry, seat) { const Lg = ch.p.thigh + ch.p.shin + ch.p.ankleH; ch.rootY = seat - Lg; ch.root.position.set(x, ch.rootY, z); ch.root.rotation.set(0, ry, 0); }
const jw = (ch, j, off = [0, 0, 0]) => { ch.root.updateMatrixWorld(true); return ch.J[j].localToWorld(new THREE.Vector3(...off)); };
const IKP = new Map();
function handsTo(ch, base, targets) {
  const prev = IKP.get(ch), pose = { ...base }, ex = motion(ch).extra;
  if (ex) for (const k of ['spine', 'chest']) pose[k] = (base[k] || [0, 0, 0]).map((v, i) => v + ex[k][i]);   // solve with the torso as drawn (look-at turn)
  for (const sd of Object.keys(targets)) if (prev?.['shoulder_' + sd]) { pose['shoulder_' + sd] = [...prev['shoulder_' + sd]]; pose['elbow_' + sd] = [...prev['elbow_' + sd]]; }
  for (const [sd, tg0] of Object.entries(targets)) { const tg = fidget(ch, sd, reachable(ch, sd, tg0)); reach(ch, sd, tg, pose, { iters: prev ? 45 : 220 }); X.hands.set(ch.root.uuid + sd, tg.clone()); }   /* resting hands drift a touch: never welded */
  for (const k of ['spine', 'chest']) { if (base[k]) pose[k] = [...base[k]]; else delete pose[k]; }
  const mo = motion(ch); mo.holding = { ...(mo.holding || {}) }; for (const sd of Object.keys(targets)) mo.holding[sd] = true;
  if (mo.walkSpeed > 0.05) { mo.postReach = { ...(mo.postReach || {}) }; for (const [sd, tg] of Object.entries(targets)) mo.postReach[sd] = tg.clone(); }
  IKP.set(ch, pose); motion(ch).pose(pose); return pose;
}
const onDesk = (ch, sd, top, { out = 0.6, wide = 0.32, dy = 0.04 } = {}) => { const c = jw(ch, 'chest'), f = fwdOf(ch); f.y = 0; f.normalize(); const p = c.addScaledVector(f, out).addScaledVector(sideOf(ch, sd), wide); p.y = top + dy; return p; };
function camMove(studio, p0, p1, t0, t1, fov, u, { ease = accel, roll0 = 0, roll1 = 0 } = {}) {
  const k = ease(u); studio.setCamera({ pos: p0.clone().lerp(p1, k).toArray(), target: t0.clone().lerp(t1, k).toArray(), fov, roll: roll0 + (roll1 - roll0) * k });
}
const M_pose = (ch, p) => motion(ch).pose(p);
const RELAX = { ...ACT.stand, ...ACT.relaxed };   // IK seed = the rig's relaxed arms (the 'hang' spot is measured in this pose)
const face = (ch, e) => { if (X.expr[ch.root.uuid] !== e) { X.expr[ch.root.uuid] = e; ch.setExpression(e); } };

// ------------------------------------------------------------------ build
function build(studio) {
  studio.clear(); if (studio.bg) studio.bg.visible = false;
  const sets = { hall: buildWBHallway(HALL, { college: true, crowd: false, walkers: false }), lect: buildLectureHall(LECT), camp: buildWBCampus(CAMP, { school: 'WESTBROOK UNIVERSITY', motto: 'EST. 1891', hq: true }) };
  for (const k in sets) { studio.scene.add(sets[k].root); sets[k].root.visible = false; }
  const nick = studio.add('mc2NoHat', { id: 'nick' }), mia = studio.add('girl', { id: 'mia', ...MIA }), prof = studio.add('gupta', PROF);
  const cast = { nick, mia, prof };
  for (const c of Object.values(cast)) { c.anim = null; c.autoBlink = false; }
  // ---- props
  const notebook = toonMesh(new THREE.BoxGeometry(0.62, 0.03, 0.44), toonMat('#f6f4ee'), { outlineScale: 0.4 }); studio.scene.add(notebook);
  const pen = toonMesh(new THREE.CylinderGeometry(0.012, 0.012, 0.2, 6), toonMat('#2a4ad0'), { outlineScale: 0.4 }); nick.J.wrist_R.add(pen); pen.position.set(0, -0.1, 0.06); pen.rotation.x = 1.2;
  const papers = toonMesh(new THREE.BoxGeometry(0.5, 0.06, 0.36), toonMat('#f6f4ee'), { outlineScale: 0.4 }); studio.scene.add(papers);
  const table = picnicTable(); table.position.set(CAMP + 6.8, 0, 7.0); studio.scene.add(table);
  const trayN = tray(false); trayN.scale.setScalar(0.85); trayN.position.set(CAMP + 6.2, 1.82, 6.45); studio.scene.add(trayN);
  const fries = friesProp(); fries.position.set(CAMP + 6.45, 1.87, 6.45); studio.scene.add(fries);
  const fryBack = toonMesh(new THREE.BoxGeometry(0.025, 0.025, 0.2), toonMat('#f6c94a'), { outlineScale: 0.35 }); fryBack.position.set(CAMP + 6.0, 1.87, 6.5); fryBack.rotation.set(0, 0.4, PI / 2); studio.scene.add(fryBack);
  const pigeon = makePigeon(); studio.scene.add(pigeon.root);
  const feather = toonMesh(new THREE.PlaneGeometry(0.12, 0.28), toonMat('#9aa0b0', { side: THREE.DoubleSide }), { outlineScale: 0.3 }); studio.scene.add(feather);
  const poster = missingPoster(); poster.position.set(CAMP + 10.5, 0, 10.5); poster.rotation.y = -0.75;   /* faces the final camera */ studio.scene.add(poster);
  // ---- background life (never mannequins)
  // hallway: friends at the lockers, phone scrollers, leaners + four students walking toward the couple who step aside for HER
  const exH = new Extras(studio, { seed: 61, cast: [nick, mia], keepOut: [[-2.2, -16, 2.2, 14]] });
  exH.group([-4.1, -9], 2); exH.lean([4.4, -12], -PI / 2, { phone: true }); exH.phone([-4.2, 1.5], PI / 2 + 0.3); exH.group([4.0, 3.5], 3); exH.lean([-4.4, 7], PI / 2); exH.phone([4.2, 10], -PI / 2 - 0.4);
  const parters = [[-0.5, 13.0], [0.6, 15.0], [-0.9, 17.2], [0.8, 19.0]].map(([x, z], i) => ({ ch: exH.make(i % 2 === 0), x0: x, z0: z, side: x < 0 ? -1 : 1, seed: i }));
  exH.react(() => head(mia), SH.part.t0, SH.lecEst.t0, { range: 6.5, exprG: 'curious', exprM: 'curious' });
  // lecture hall: ~30 students taking notes / on phones, seated properly at the tiered desks
  const exL = new Extras(studio, { seed: 73, cast: [nick, mia, prof] });
  const NROW = 2, NX = LECT + 4.1, MX = LECT + 2.7;
  resetRand(5);
  for (let r = 0; r < LH.ROWS; r++) { const row = X_ROW(r); for (const s of [-1, 1]) for (let k = 0; k < 7; k++) {
    const x = s * (LH.x0 + 0.7 + k * 1.45); if (r === NROW && s > 0 && x < 6.0) continue;   // Nick + Mia's spot
    if (rnd() < 0.3) continue;
    const p = exL.diner([LECT + x, row.z], PI, { seat: row.seat, table: { y: row.top, out: 0.62 }, mode: rnd() < 0.72 ? 'write' : 'phone' }); if (p) p.lookFront = V(LECT + 1.5, 5.5, -12); } }
  // campus lunch: two more picnic tables with diners + a pair strolling the far path
  const exC = new Extras(studio, { seed: 81, cast: [nick, mia], keepOut: [[CAMP + 3.5, 3.0, CAMP + 11.5, 12]] });
  for (const [tx, tz] of [[CAMP - 4.5, 7.5], [CAMP + 15.5, 3.5]]) { const pt = picnicTable(); pt.position.set(tx, 0, tz); studio.scene.add(pt);
    for (const [dx, sd] of [[-1.2, -1], [0.6, -1], [-0.4, 1], [1.3, 1]]) exC.diner([tx + dx, tz + sd * 1.55], sd < 0 ? 0 : PI, { seat: 0.95, table: { y: 1.8, out: 0.62 } }); }
  exC.walk([CAMP - 12, -1.5], [CAMP + 20, -1.5], { phase: 0.3, pair: true });
  // overlays + captions
  let ov = document.getElementById('yov'); if (!ov) { ov = document.createElement('canvas'); ov.id = 'yov'; document.body.appendChild(ov); }
  ov.width = 1920; ov.height = 1080; ov.style.cssText = 'position:fixed;inset:0;width:100vw;height:100vh;z-index:150;pointer-events:none';
  let cap = document.getElementById('cap'); if (!cap) { cap = document.createElement('div'); cap.id = 'cap'; document.body.appendChild(cap); }
  cap.style.cssText = 'position:fixed;left:0;right:0;bottom:7%;text-align:center;z-index:200;font:700 5.2vh Fredoka,sans-serif;color:#fff;-webkit-text-stroke:0.9vh #11142a;paint-order:stroke fill;letter-spacing:0.02em';
  const L0 = { amb: studio.ambient.intensity, ambC: studio.ambient.color.clone(), hemi: studio.hemi?.intensity, hemiC: studio.hemi?.color.clone(), hemiG: studio.hemi?.groundColor.clone(), key: studio.dusk?.key.intensity, keyC: studio.dusk?.key.color.clone(), rim: studio.rim?.intensity, rimC: studio.rim?.color.clone() };
  const sky = makeSky(studio, 'day'); sky.group.visible = false; studio.scene.fog = null; studio.sunDir = null;
  X = { sky, skyMode: null, studio, sets, cast, notebook, pen, papers, table, trayN, fries, fryBack, pigeon, feather, poster, exH, parters, exL, exC, ov, cap, L0, hands: new Map(), last: 0, expr: {} };
}
// a student walking toward the couple: walks their lane -> steps aside to the lockers (a real diagonal walk) -> stops and
// watches HER pass -> walks on along the lockers. Pure function of time (so gait speed + facing come from the real velocity)
function parterPos(pp, t) {
  const t0 = SH.hands.t0, cz = (tt) => -4 + Math.max(0, tt - t0) * 1.05;
  const ta = t0 + (pp.z0 - 1) / 2.05, zA = pp.z0 - (ta - t0), X1 = pp.side * 3.3, zS = zA - 0.7;
  const tb = t0 + (zS + 1.6 + 4) / 1.05;
  if (t < ta) return { x: pp.x0, z: pp.z0 - Math.max(0, t - t0), watch: false };
  if (t < ta + 1.3) { const k = sm((t - ta) / 1.3); return { x: pp.x0 + (X1 - pp.x0) * k, z: zA - 0.7 * k, watch: k > 0.6 }; }
  if (t < tb) return { x: X1, z: zS, watch: true };
  const k = t - tb, ease = k < 0.6 ? k * k / 1.2 : k - 0.3; return { x: X1, z: zS - ease * 1.0, watch: k < 0.8 };
}
// deterministic little rng for the seating plan
let _s = 1; const resetRand = (s) => { _s = s; }; const rnd = () => (_s = (_s * 16807) % 2147483647) / 2147483647;
const X_ROW = (r) => ({ y: r * LH.RISE, z: LH.rowZ(r), seat: r * LH.RISE + 0.95, top: r * LH.RISE + 1.75 });

function setLight(studio, loc) {
  const L = X.L0;
  studio.ambient.intensity = L.amb; studio.ambient.color.copy(L.ambC);
  if (studio.hemi) { studio.hemi.intensity = L.hemi; studio.hemi.color.copy(L.hemiC); studio.hemi.groundColor.copy(L.hemiG); }
  if (studio.dusk) { studio.dusk.key.intensity = L.key; studio.dusk.key.color.copy(L.keyC); }
  if (studio.rim) { studio.rim.intensity = L.rim; studio.rim.color.copy(L.rimC); }
  if (loc === 'lect') {   // warm lamp-lit lecture hall
    studio.ambient.color.set('#e4dcee'); studio.ambient.intensity = L.amb * 0.9;
    if (studio.dusk) { studio.dusk.key.color.set('#ffe6c8'); }
    if (studio.rim) { studio.rim.color.set('#ffd8a8'); studio.rim.intensity = (L.rim || 0.5) * 1.2; }
  }
}

// ------------------------------------------------------------------ overlays
const FONT = "'Fredoka', sans-serif";
function drawOverlay(ov, sh, t) {
  const g = ov.getContext('2d'); g.clearRect(0, 0, ov.width, ov.height);
  if (sh.id === 'silence') { const k = (t - sh.t0) / 0.5; if (k > 0) { g.save(); g.globalAlpha = Math.min(1, k) * 0.8; g.fillStyle = '#ffffff'; g.font = `600 44px ${FONT}`; g.textAlign = 'center'; g.fillText('*cricket*', 1500, 220); g.restore(); } }
}

// ------------------------------------------------------------------ per frame
const T_DESK = S0('T09') + 1.3;          // Mia sits down next to him in the lecture hall
const T_PIG = { hopUp: S0('T17') + 0.7, grab: S0('T17') + 1.6, hopDown: S0('T17') + 2.1, down: S0('T17') + 2.6 };
const T_GIVE = { walk: S0('T20') + 0.0, hopUp: S0('T20') + 0.55, place: S0('T20') + 1.35, back: S0('T20') + 1.8, gone: S0('T21') + 1.2 };
export default async function (studio, a = {}) {
  const t = a.t || 0;
  if (!X || (a.frame === 0 && X.last > t)) build(studio);
  const dt = Math.max(0, Math.min(0.1, t - X.last)) || 1 / 24; X.last = t;
  const { sets, cast } = X, { nick, mia, prof } = cast;
  const sh = SHOTS.find((s) => t < s.t1) || SHOTS[SHOTS.length - 1], u = clamp((t - sh.t0) / (sh.t1 - sh.t0)), loc = sh.loc;
  const cut = X.lastShot !== sh.id; X.lastShot = sh.id; if (cut) IKP.clear();
  X.hands.clear(); studio.dofAmt = 0;
  for (const k in sets) sets[k].root.visible = k === loc;
  const skyMode = loc === 'camp' ? 'day' : null;
  if (skyMode !== X.skyMode) { X.skyMode = skyMode; if (skyMode) { X.sky.set(skyMode); X.sky.group.visible = true; } else { X.sky.group.visible = false; studio.scene.fog = null; studio.sunDir = null; } }
  setLight(studio, loc); if (X.skyMode) sunLight(studio, 'day');
  for (const c of Object.values(cast)) { c.root.visible = false; c.lipSync = null; const m = motion(c); m.talk(0); m.listen(0); m.walk(0); m.lookAt(null); m.handsFree = false; m.holding = {}; m.postReach = null; }
  for (const p of X.exH.people) p.forceHidden = loc !== 'hall'; for (const p of X.exL.people) p.forceHidden = loc !== 'lect'; for (const p of X.exC.people) p.forceHidden = loc !== 'camp';
  for (const pp of X.parters) pp.ch.root.visible = loc === 'hall';
  X.notebook.visible = X.pen.visible = X.papers.visible = loc === 'lect';
  for (const o of [X.table, X.trayN, X.fries, X.pigeon.root, X.feather, X.poster]) o.visible = loc === 'camp';
  X.fryBack.visible = false;
  let speaker = null; for (const id in SPEAK) if (t >= S0(id) && t < E0(id)) speaker = SPEAK[id];
  const talk = (who, ch) => { if (speaker === who) { ch.lipSync = TM.envelope[Math.round(t * 24)] || 0; motion(ch).talk(0.5); } else if (speaker) motion(ch).listen(0.5); };
  const show = (...cs) => cs.forEach((c) => { c.root.visible = true; });
  const NH = () => head(nick), MH = () => head(mia);
  const holdingHands = loc === 'hall' && !['joke', 'badOnes', 'especially'].includes(sh.id);
  if (studio.collisions) { if (holdingHands) studio.collisions.allow('nick', 'mia'); else studio.collisions.block('nick', 'mia'); }
  nick.collide = holdingHands ? { hands: false } : {}; mia.collide = holdingHands ? { hands: false } : {};   /* the joined hands never get shoved by anyone's hitbox */

  // ================================================================ HALLWAY
  if (loc === 'hall') {
    show(nick, mia);
    if (sh.id === 'joke' || sh.id === 'badOnes' || sh.id === 'especially') {   // at the lockers: his terrible joke, her big laugh
      standAt(nick, HALL + 3.85, -4, -PI / 2 + 0.8); standAt(mia, HALL + 2.15, -4.0, PI / 2 - 0.8);   // facing each other, cheated open to the hallway (camera side)
      const k = t - SH.joke.t0, punch = k > 1.6, laughK = sm((t - W('T02', 'jokes') - 0.1) / 0.3);
      const gest = !punch ? sm(k / 0.5) * (1 - sm((k - 1.25) / 0.35)) : 0;   /* one held gesture, eased in + out */
      handsTo(nick, { ...RELAX, spine: [0, 0, 0] }, { L: SPOT.hang(nick, 'L'), R: SPOT.hang(nick, 'R').lerp(jw(nick, 'chest', [-0.35, 0.05, nick.p.shoulderX * 1.25 + 0.25]), gest) });
      const wipe = sh.id === 'especially' && u > 0.35 && u < 0.85;
      handsTo(mia, { ...RELAX, spine: [-8 * laughK + (sh.id === 'especially' ? 14 * Math.abs(Math.sin(t * 5)) : 0), 0, 0], chest: [6 * Math.sin(t * 11) * laughK, 0, 0] },
        { R: SPOT.chest(mia, 'R'), L: SPOT.chest(mia, 'L') });
      face(nick, !punch ? 'm_lidHappy' : sh.id === 'joke' ? 'm_lidNervous' : 'm_lidSmile'); face(mia, laughK > 0.3 ? 'g_xd' : 'g_sweet');
      if (laughK > 0.3) mia.lipSync = Math.max(0, Math.sin(t * 13)) * 0.6; if (!punch) nick.lipSync = Math.max(0, Math.sin(t * 10)) * 0.45;
      motion(nick).lookAt(MH()); motion(mia).lookAt(laughK > 0.3 && sh.id === 'especially' ? NH().add(V(0, 0.6, 0)) : NH());
    } else {   // walking down the hallway, hand in hand (Mia on his left), the crowd parting for HER
      const z = sh.id === 'amazing' ? -15 + t * 1.0 : -4 + (t - SH.hands.t0) * 1.05;
      standAt(nick, HALL - 0.54, z, 0); standAt(mia, HALL + 0.54, z, 0);   // spaced so their RELAXED hands meet (measured rest offsets 0.66 + 0.51) motion(nick).walk(1.0); motion(mia).walk(1.0);
      const nRest = SPOT.hang(nick, 'L'), mRest = SPOT.hang(mia, 'R'), meet = nRest.clone().lerp(mRest, 0.35); meet.y = nRest.y - 0.07; const nHand = meet.clone().add(V(-0.03, 0, 0.04)), mid = meet.clone().add(V(0.05, -0.03, 0.08));   // both hands within a few cm of where they naturally hang   // a little up + forward: an easy, natural hold for both   // nearer HER (shorter arms): reachable for both   // between their natural hand-hang points: reachable for both
      const lace = sh.id === 'hands' ? sm((t - SH.hands.t0 - 0.35) / 0.6) : 1;
      if (lace > 0.02) { handsTo(nick, RELAX, { L: nHand });   /* his hand stays put - hers comes to it */ handsTo(mia, RELAX, { R: SPOT.hang(mia, 'R').lerp(mid, lace), L: SPOT.chest(mia, 'L') }); }
      else { M_pose(nick, RELAX); handsTo(mia, RELAX, { L: SPOT.chest(mia, 'L') }); }
      face(nick, sh.id === 'proud' ? 'm_lidHappy' : sh.id === 'amazing' ? 'm_lidHappy' : 'm_lidShy'); face(mia, 'g_sweet');
      motion(mia).lookAt(sh.id === 'amazing' || sh.id === 'hands' ? NH() : null);
      motion(nick).lookAt(sh.id === 'proud' ? V(HALL + Math.sin(t * 1.4) * 4, 2.8, z + 5) : sh.id === 'hands' ? MH() : null);
    }
    // the parters: walking toward the couple; at ~4.5 m they step aside to the lockers, stop, watch HER go by, then carry on
    for (const pp of X.parters) {
      const ch = pp.ch, m = motion(ch), p = parterPos(pp, t), q = parterPos(pp, t - 1 / 24), vx = (p.x - q.x) * 24, vz = (p.z - q.z) * 24, sp = Math.hypot(vx, vz);
      const watching = sp < 0.15, toMia = Math.atan2(mia.root.position.x - p.x, mia.root.position.z - p.z);
      pp.ry = pp.ry ?? PI; const want = watching ? toMia : Math.atan2(vx, vz); let d = want - pp.ry; d = Math.atan2(Math.sin(d), Math.cos(d)); pp.ry += d * Math.min(1, dt * 7);   // turn smoothly toward where they go / to her
      standAt(ch, p.x, p.z, pp.ry); m.walk(sp > 0.15 ? sp : 0); m.lookAt(p.watch ? MH() : null);
      if (ch._e !== 'stare') { ch._e = 'stare'; ch.setExpression(ch.girl ? 'g_curious' : 'm_curious'); }
      ch.root.visible = loc === 'hall' && sh.id !== 'amazing' && sh.id !== 'joke' && sh.id !== 'badOnes' && sh.id !== 'especially';
    }
    X.exH.update(t, dt);
  }

  // ================================================================ LECTURE HALL
  if (loc === 'lect') {
    const row = X_ROW(2), NX = LECT + 4.1, MX = LECT + 2.7;
    show(nick, prof); sitAt(nick, NX, row.z, PI, row.seat);
    X.notebook.position.set(NX + 0.25, row.top + 0.03, row.z - 0.95);   // under his writing (right) hand X.notebook.rotation.set(0, PI + 0.1, 0);
    // professor at the lectern
    const stage = 0.35, LX = LECT + 6.6, LZ = -LH.D / 2 + 2.6;
    const TC = SH.cancel.t0, leaving = sh.id === 'cancel' && t > TC + 1.75, gone = false;
    if (!leaving) standAt(prof, LX, LZ - 0.95, sh.id === 'cancel' && t > TC + 1.45 ? sm((t - TC - 1.45) / 0.3) * PI / 2 : 0, stage); else { const k = t - TC - 1.75; standAt(prof, LX + k * 1.35, LZ - 0.95, PI / 2, stage); motion(prof).walk(1.3); }
    prof.root.visible = !gone;
    const lecTop = (dx) => V(LX + dx * 0.75, stage + 1.7, LZ - 0.35);   // dx > 0 = his LEFT (he faces +z)
    const close = sh.id === 'cancel' ? sm((t - SH.cancel.t0 - 0.85) / 0.35) : 0;
    X.sets.lect.laptopLid.rotation.x = -0.25 + close * 1.82; X.sets.lect.setScreen(sh.id === 'cancel' && t > SH.cancel.t0 + 1.05 ? 1 : 0);
    X.papers.position.copy(lecTop(-0.35)); X.papers.visible = !leaving;
    if (sh.id === 'leave') {   // "...asked her to leave": a polite, firm point toward the door
      const sp = jw(prof, 'shoulder_L'), dir = V(LECT + 13.6, 3.2, -8.4).sub(sp).normalize();   // the door, right beside him
      handsTo(prof, { ...ACT.stand, head: [0, 0, 0] }, { L: sp.clone().addScaledVector(dir, (prof.p.upperArm + prof.p.foreArm) * 0.88), R: lecTop(-0.3) });
      face(prof, 'm_annoyed'); motion(prof).lookAt(MH());
    } else if (leaving) { handsTo(prof, ACT.stand, { L: SPOT.hang(prof, 'L'), R: SPOT.hang(prof, 'R') }); X.papers.visible = true; X.papers.position.copy(SPOT.hang(prof, 'R')).add(V(0, 0.05, 0.1)); X.papers.rotation.set(PI / 2, 0, 0);   /* papers tucked in his hand at his side */ face(prof, 'm_awkward'); }
    else if (sh.id === 'cancel') {   // scared: a gulp, eyes on her ... the laptop snaps shut, papers swept up, out
      const k = t - SH.cancel.t0, lap = V(LX + 0.5 * 0.75 + 0.05, stage + 1.72, LZ - 0.25);
      const tg = k < 0.75 ? { L: lecTop(0.3), R: lecTop(-0.3) } : k < 1.25 ? { L: lap.clone().add(V(0, 0.18 * (1 - close), -0.05)), R: lecTop(-0.3) } : (() => { const lift = sm((k - 1.3) / 0.4), R = lecTop(-0.35).add(V(0, 0.05, 0)).lerp(SPOT.hang(prof, 'R').add(V(0, 0.05, 0.1)), lift); X.papers.position.copy(R).add(V(0, -0.05, 0)); return { R, L: k < 1.45 ? lecTop(0.15) : SPOT.hang(prof, 'L') }; })();   /* papers come up into his hand as he turns */
      handsTo(prof, { ...ACT.stand, spine: [k < 0.75 ? -6 : 8, 0, 0] }, tg); face(prof, k < 1.0 ? 'm_scared' : 'm_awkward'); motion(prof).lookAt(k < 1.0 ? MH() : k < 1.45 ? lap : V(LECT + 13.6, 3, -8.4)); prof.lipSync = k > 0.2 && k < 0.45 ? 0.3 : null; }
    else { handsTo(prof, ACT.stand, { L: lecTop(0.35), R: lecTop(-0.25) }); face(prof, ['stare', 'turn', 'silence'].includes(sh.id) ? 'm_worried' : 'm_neutral'); motion(prof).lookAt(['stare', 'turn', 'silence'].includes(sh.id) ? MH() : V(LECT, 3.5, 0)); if (!['stare', 'turn', 'silence'].includes(sh.id)) prof.lipSync = Math.max(0, Math.sin(t * 10)) * 0.4; }
    // Nick: notes, whispering to her
    const base = { ...POSES.sit, spine: [6, 0, 0] }, scrib = sh.id === 'lecEst' || sh.id === 'slide';
    handsTo(nick, base, { R: X.notebook.position.clone().add(V(Math.sin(t * 8) * 0.04 * (scrib ? 1 : 0), 0.04, 0)), L: onDesk(nick, 'L', row.top) });
    talk('nick', nick);
    face(nick, sh.id === 'major' ? 'm_lidFlat' : sh.id === 'art' ? 'm_lidBlush' : sh.id === 'acct' ? 'm_lidNervous' : ['stare', 'turn', 'silence', 'cancel'].includes(sh.id) ? 'm_lidNervous' : 'm_lidNeutral');
    motion(nick).lookAt(scrib && t < T_DESK - 0.5 ? X.notebook.position.clone() : ['leave', 'cancel'].includes(sh.id) ? head(prof) : MH());
    // Mia: walks in along the row and slides in next to him; chin on her hand; THE STARE at the professor
    if (sh.id === 'lecEst' || (sh.id === 'slide' && t < T_DESK)) {
      if (sh.id === 'slide') { const k = (t - SH.slide.t0) / (T_DESK - SH.slide.t0); show(mia); standAt(mia, LECT + 0.7 + (MX - LECT - 0.7) * sm(k * 1.1), row.z + 0.15, PI / 2 * (1 - sm((k - 0.8) / 0.2)) + PI * sm((k - 0.8) / 0.2), row.y); if (k < 0.85) motion(mia).walk(0.9); handsTo(mia, ACT.stand, { L: SPOT.chest(mia, 'L'), R: SPOT.hang(mia, 'R') }); face(mia, 'g_sweet'); motion(mia).lookAt(NH()); }
    } else {
      show(mia); sitAt(mia, MX, row.z, PI + 0.35, row.seat);
      const chin = head(mia).add(V(0, -mia.p.headR * 1.05, 0)).addScaledVector(fwdOf(mia), mia.p.headR * 0.55);
      const stare = ['stare', 'turn', 'silence', 'cancel'].includes(sh.id);
      handsTo(mia, { ...POSES.sit, spine: [10, 0, 0] }, { L: onDesk(mia, 'L', row.top, { out: 0.55, wide: 0.2 }), R: onDesk(mia, 'R', row.top, { out: 0.55, wide: 0.2 }) });
      talk('mia', mia); face(mia, stare ? 'g_yanStare' : sh.id === 'art' ? 'g_yanLove' : speaker === 'mia' ? 'g_talk' : 'g_sweet');
      motion(mia).lookAt(stare ? head(prof) : NH());
      if (stare) mia.autoBlink = false;   // she does not blink
    }
    // the room: students note-take; on "Thirty students turned around" the rows in front swivel round to stare at her
    const turnK = sm((t - S0('T15') + 0.1) / 0.9) * (t < S0('T16') + 1.5 ? 1 : 1 - sm((t - S0('T16') - 1.5) / 0.6));
    X.exL.update(t, dt);
    for (const p of X.exL.people) {
      if (t > S0('T14') + 2.5 && p.mode === 'write') p.mode = 'still';
      const before = LH.rowZ(2) - p.z > 0.5, ch = p.ch;
      if (turnK > 0.01) { const d = (p.x - MX) > 0 ? -1 : 1, st = clamp(turnK * 1.25 - (Math.abs(p.x - MX) * 0.02)); motion(ch).lookAt(MH());
        if (before) { ch.root.rotation.y = PI + d * st * 2.3; motion(ch).pose(POSES.sit); }
        if (ch._e !== 'turn') { ch._e = 'turn'; ch.setExpression(ch.girl ? 'g_curious' : 'm_curious'); } }
      else { ch.root.rotation.y = PI; }
    }
  }

  // ================================================================ CAMPUS LUNCH (the pigeon)
  if (loc === 'camp') {
    show(nick, mia);
    const seatZ = 7.0 - 1.55, NXc = CAMP + 6.2, MXc = CAMP + 7.55;
    sitAt(nick, NXc, seatZ, 0, 0.95);
    const standK = sh.id === 'rise' ? sm((t - S0('T18') - 0.3) / 2.2) : ['miaLook', 'pigLook', 'giveBack'].includes(sh.id) ? 1 : sh.id === 'didThat' ? 1 - sm((t - S0('T21') - 0.3) / 0.8) : 0;
    { const Lg = mia.p.thigh + mia.p.shin + mia.p.ankleH, y = (0.95 - Lg) * (1 - standK); mia.rootY = y; mia.root.position.set(MXc, y, seatZ - standK * 0.55); mia.root.rotation.set(0, 0.25 * standK, 0); }
    const P = X.pigeon, tbl = (dx, dz) => V(CAMP + 6.8 + dx, 1.8, 7.0 + dz);
    // pigeon timeline
    let pp = V(CAMP + 9.6, 0, 9.4), pry = -2.2, st = { walk: 0, peck: 0, hop: 0, freeze: 0, bow: 0, look: 0 }; P.fry.visible = false; let tableFry = true;
    if (sh.id === 'steal') {
      if (t < T_PIG.hopUp) { const k = (t - SH.steal.t0) / (T_PIG.hopUp - SH.steal.t0); pp = V(CAMP + 9.6, 0, 9.4).lerp(V(CAMP + 7.3, 0, 8.3), k); st.walk = 1; pry = -2.1; }
      else if (t < T_PIG.grab) { const k = sm((t - T_PIG.hopUp) / 0.35); pp = V(CAMP + 7.3, 0, 8.3).lerp(tbl(-0.15, -0.25), k); pp.y += Math.sin(k * PI) * 0.6; st.walk = k >= 1 ? 0.6 : 0; pry = -2.4; }
      else if (t < T_PIG.hopDown) { pp = tbl(-0.25, -0.35); st.peck = 1; pry = -2.6; P.fry.visible = t > T_PIG.grab + 0.25; }
      else { const k = sm((t - T_PIG.hopDown) / 0.45); pp = tbl(-0.25, -0.35).lerp(V(CAMP + 7.6, 0, 10.2), k); pp.y = (1 - k) * 1.8 + Math.sin(k * PI) * 0.5; P.fry.visible = true; pry = 0.6 - k * 3.4; st.walk = k >= 1 ? 0.3 : 0; }
      tableFry = t < T_PIG.grab + 0.25;
    } else if (['rise', 'miaLook', 'pigLook'].includes(sh.id)) { pp = V(CAMP + 7.6, 0, 10.2); pry = -2.8; P.fry.visible = true; tableFry = false; st.freeze = sh.id === 'rise' ? sm((t - S0('T18') - 1.0) / 0.6) : 1; st.look = sh.id === 'rise' ? 0 : -0.2; }
    else if (sh.id === 'giveBack') {
      tableFry = false;
      if (t < T_GIVE.hopUp) { const k = (t - T_GIVE.walk) / (T_GIVE.hopUp - T_GIVE.walk); pp = V(CAMP + 7.6, 0, 10.2).lerp(V(CAMP + 6.6, 0, 8.3), k); st.walk = 1; pry = -2.5; P.fry.visible = true; }
      else if (t < T_GIVE.place) { const k = sm((t - T_GIVE.hopUp) / 0.35); pp = V(CAMP + 6.6, 0, 8.3).lerp(tbl(-0.5, -0.3), k); pp.y += Math.sin(k * PI) * 0.6; pry = -2.7; P.fry.visible = true; }
      else { pp = tbl(-0.5, -0.3); pry = -2.7; st.bow = sm((t - T_GIVE.place) / 0.3) * (1 - sm((t - T_GIVE.back) / 0.3)); P.fry.visible = t < T_GIVE.place + 0.25; X.fryBack.visible = t >= T_GIVE.place + 0.25; }
    } else if (sh.id === 'didThat') { X.fryBack.visible = true; tableFry = false; const k = clamp((t - SH.didThat.t0) / 1.6); pp = tbl(-0.5, -0.3).lerp(V(CAMP + 12, 0, 12.5), k); pp.y = k < 0.25 ? 1.8 * (1 - k / 0.25) + Math.sin(k / 0.25 * PI) * 0.4 : 0; st.walk = k > 0.25 && k < 1 ? 1 : 0; pry = 0.9; P.root.visible = k < 0.98; }
    else { X.fryBack.visible = true; tableFry = false; P.root.visible = false; }
    P.root.position.copy(pp); P.root.rotation.set(0, pry, 0); P.set(st).update(t);
    X.fries.children.forEach((c, i) => { if (i === 3) c.visible = tableFry; });
    // the feather: drifts down during the stare-down; afterward it lies where the pigeon stood
    const fk = clamp((t - S0('T19') - 0.4) / 2.6);
    X.feather.position.set(CAMP + 7.6 + Math.sin(fk * 9) * 0.25, 1.6 * (1 - fk) + 0.02, 10.2 + Math.cos(fk * 7) * 0.12); X.feather.rotation.set(fk >= 1 ? -PI / 2 : Math.sin(fk * 11) * 0.8, fk * 3, 0.3);
    X.feather.visible = X.feather.visible && t > S0('T19') + 0.4;
    // Nick: fries, stunned, his hand under hers
    const nBase = { ...POSES.sit, spine: [6, 0, 0] };
    handsTo(nick, nBase, { R: onDesk(nick, 'R', 1.8, { out: 0.55, wide: 0.3 }), L: sh.id === 'steal' && t < T_PIG.grab ? X.fries.position.clone().add(V(-0.08, 0.12, -0.05)) : onDesk(nick, 'L', 1.8, { out: 0.55, wide: 0.28 }) });
    face(nick, sh.id === 'steal' ? (t > T_PIG.grab ? 'm_lidNervous' : 'm_lidHappy') : ['giveBack', 'didThat'].includes(sh.id) ? 'm_lidNervous' : sh.id === 'nobody1' ? 'm_lidBlush' : sh.id === 'gone' ? 'm_lidFlat' : 'm_lidNervous');
    talk('nick', nick); motion(nick).lookAt(['steal', 'rise', 'miaLook', 'pigLook', 'giveBack'].includes(sh.id) ? P.head.getWorldPosition(V()) : MH());
    // Mia
    if (standK > 0.02) {
      handsTo(mia, { ...(standK > 0.5 ? ACT.stand : POSES.sit), spine: [standK * -4, 0, 0] }, { L: SPOT.hang(mia, 'L'), R: SPOT.hang(mia, 'R') });
      face(mia, standK > 0.6 || sh.id === 'didThat' ? 'g_yanStare' : 'g_sweet'); motion(mia).lookAt(P.head.getWorldPosition(V()));
    } else {
      const pat = ['nobody1', 'nobody2'].includes(sh.id);
      handsTo(mia, { ...POSES.sit, spine: [6, 0, 0] }, { R: pat ? onDesk(nick, 'L', 1.8, { out: 0.55, wide: 0.28 }).add(V(0, 0.07 + 0.03 * Math.max(0, Math.sin(t * 6)), 0)) : onDesk(mia, 'R', 1.8, { out: 0.55, wide: 0.3 }), L: onDesk(mia, 'L', 1.8, { out: 0.55, wide: 0.3 }) });
      talk('mia', mia);
      const flick = sh.id === 'nobody2' && t > S0('T24') - 0.05;
      face(mia, flick ? 'g_yanStare' : sh.id === 'gone' ? 'g_sweet' : speaker === 'mia' ? 'g_talk' : 'g_sweet');
      motion(mia).lookAt(flick ? V(CAMP + 9.5, 0.5, 9.5) : NH());
    }
    X.exC.update(t, dt);
  }

  // ================================================================ CAMERAS
  const N = NH(), Mh = MH();
  const cam = {
    amazing: () => camMove(studio, V(HALL - 0.2, 3.2, nick.root.position.z + 6.5), V(HALL - 0.2, 3.15, nick.root.position.z + 6.0), N.clone().lerp(Mh, 0.5).add(V(0, -0.8, 0)), N.clone().lerp(Mh, 0.5).add(V(0, -0.8, 0)), 40, u),
    joke: () => camMove(studio, V(HALL + 3.0, 3.1, 0.2), V(HALL + 3.0, 3.05, -0.2), V(HALL + 3.0, 2.45, -4.0), V(HALL + 3.0, 2.45, -4.0), 38, u),
    badOnes: () => camMove(studio, Mh.clone().add(V(0.9, -0.05, 2.5)), Mh.clone().add(V(0.8, -0.05, 2.25)), Mh.clone().add(V(0.2, -0.35, 0)), Mh.clone().add(V(0.2, -0.35, 0)), 34, u),
    especially: () => camMove(studio, Mh.clone().add(V(0.8, -0.05, 2.2)), Mh.clone().add(V(0.7, -0.05, 1.9)), Mh.clone().add(V(0.15, -0.3, 0)), Mh.clone().add(V(0.15, -0.3, 0)), 32, u),
    hands: () => { const m = jw(nick, 'hip_L').lerp(jw(mia, 'hip_R'), 0.5); camMove(studio, m.clone().add(V(0.7, 0.35, 1.9)), m.clone().add(V(0.6, 0.3, 1.7)), m.clone().add(V(0, -0.1, 0)), m.clone().add(V(0, -0.1, 0)), 34, u); },
    part: () => camMove(studio, V(HALL + 0.3, 1.9, nick.root.position.z + 9.0), V(HALL + 0.3, 1.9, nick.root.position.z + 8.6), V(HALL, 2.6, nick.root.position.z), V(HALL, 2.6, nick.root.position.z), 46, u),
    forHer: () => camMove(studio, V(HALL + 3.0, 3.8, nick.root.position.z - 1.0), V(HALL + 3.0, 3.75, nick.root.position.z - 1.3), V(HALL - 1.0, 2.5, nick.root.position.z + 4), V(HALL - 1.2, 2.5, nick.root.position.z + 4), 42, u),
    proud: () => camMove(studio, N.clone().add(V(0.4, -0.15, 3.0)), N.clone().add(V(0.35, -0.15, 2.6)), N.clone().add(V(0, -0.4, 0)), N.clone().add(V(0, -0.4, 0)), 34, u),
    lecEst: () => camMove(studio, V(LECT - 9, 7.2, 11), V(LECT - 7.5, 7.0, 10.4), V(LECT + 1, 3.0, -8), V(LECT + 1.5, 3.0, -8), 44, u),
    slide: () => camMove(studio, V(LECT + 3.6, 5.3, LH.rowZ(2) - 4.4), V(LECT + 3.6, 5.2, LH.rowZ(2) - 4.1), V(LECT + 2.6, 2.6 + 1.0, LH.rowZ(2)), V(LECT + 3.2, 2.5 + 1.0, LH.rowZ(2)), 40, u),
    acct: () => camMove(studio, N.clone().lerp(Mh, 0.5).add(V(0.4, 0.9, -3.2)), N.clone().lerp(Mh, 0.5).add(V(0.35, 0.85, -2.9)), N.clone().lerp(Mh, 0.5).add(V(0, -0.4, 0)), N.clone().lerp(Mh, 0.5).add(V(0, -0.4, 0)), 36, u),
    love: () => camMove(studio, Mh.clone().add(V(1.0, 1.05, -2.4)), Mh.clone().add(V(0.9, 1.0, -2.2)), Mh.clone().add(V(-0.1, -0.35, 0)), Mh.clone().add(V(-0.1, -0.35, 0)), 34, u),
    major: () => camMove(studio, N.clone().add(V(-1.0, 0.1, -2.4)), N.clone().add(V(-0.9, 0.1, -2.2)), N.clone().add(V(0.1, -0.35, 0)), N.clone().add(V(0.1, -0.35, 0)), 34, u),
    art: () => camMove(studio, Mh.clone().add(V(1.6, 1.0, -2.6)), Mh.clone().add(V(1.4, 0.95, -2.35)), Mh.clone().add(V(0.3, -0.3, 0)), Mh.clone().add(V(0.3, -0.3, 0)), 36, u),
    leave: () => { const P0 = head(prof), d = P0.clone().sub(Mh); d.y = 0; d.normalize(); const side = V(d.z, 0, -d.x); camMove(studio, Mh.clone().addScaledVector(d, -1.6).addScaledVector(side, 0.95).add(V(0, 1.6, 0)), Mh.clone().addScaledVector(d, -1.4).addScaledVector(side, 0.9).add(V(0, 1.55, 0)), P0.clone().add(V(0, -0.6, 0)), P0.clone().add(V(0, -0.55, 0)), 30, u); studio.dofAmt = 0.6; },   // over HER shoulder: her and the professor in one frame
    stare: () => camMove(studio, Mh.clone().add(V(-1.3, 0.05, -2.8)), Mh.clone().add(V(-0.75, 0.05, -1.75)), Mh.clone().add(V(0, -0.25, 0)), Mh.clone().add(V(0, -0.2, 0)), 32, u, { ease: (x) => x }),
    turn: () => camMove(studio, V(LECT + 2.2, 5.6, -6.6), V(LECT + 2.2, 5.5, -6.2), V(LECT + 2.5, 2.8, LH.rowZ(2)), V(LECT + 2.6, 2.8, LH.rowZ(2)), 46, u),
    silence: () => camMove(studio, V(LECT + 8.2, 5.2, -8.4), V(LECT + 7.9, 5.1, -8.1), V(LECT + 2.6, 2.6, LH.rowZ(2)), V(LECT + 2.6, 2.6, LH.rowZ(2)), 42, u),   /* the whole class, silent, staring back (crickets) */
    cancel: () => { const P0 = head(prof), k = t - SH.cancel.t0, follow = sm((k - 1.7) / 1.2); const base = V(LECT + 6.6, 0, -10.4 - 0.95);
      const pos = V(base.x - 1.6 + follow * 3.2, P0.y - 0.05, base.z + 5.2 + follow * 0.6), tgt = P0.clone().add(V(0.2, -0.75, 0)).lerp(P0.clone().add(V(0.9, -0.8, 0)), follow);
      studio.setCamera({ pos: pos.toArray(), target: tgt.toArray(), fov: 34 + follow * 4 }); studio.dofAmt = 0.4; },   // reference MCU: head to mid-chest, 3/4, then pan with him
    steal: () => camMove(studio, V(CAMP + 8.6, 2.6, 11.6), V(CAMP + 8.4, 2.6, 11.3), V(CAMP + 7.0, 1.9, 7.4), V(CAMP + 7.2, 1.6, 8.0), 40, u),
    rise: () => camMove(studio, V(CAMP + 9.3, 0.55, 11.4), V(CAMP + 9.2, 0.55, 11.2), Mh.clone().add(V(0, -0.8, 0)), Mh.clone().add(V(0, -0.2, 0)), 42, u),
    miaLook: () => camMove(studio, Mh.clone().add(V(0.7, -0.4, 2.7)), Mh.clone().add(V(0.6, -0.4, 2.2)), Mh.clone().add(V(0, -0.3, 0)), Mh.clone().add(V(0, -0.3, 0)), 32, u, { ease: (x) => x }),
    pigLook: () => { const h = X.pigeon.head.getWorldPosition(V()); camMove(studio, h.clone().add(V(0.45, 0.12, -1.05)), h.clone().add(V(0.35, 0.1, -0.85)), h.clone().add(V(0, -0.1, 0)), h.clone().add(V(0, -0.1, 0)), 32, u, { ease: (x) => x }); },
    giveBack: () => camMove(studio, V(CAMP + 5.2, 3.0, 10.4), V(CAMP + 5.4, 2.95, 10.1), V(CAMP + 6.4, 2.0, 6.9), V(CAMP + 6.4, 2.0, 6.7), 38, u),
    didThat: () => camMove(studio, N.clone().add(V(0.2, 0.0, 2.6)), N.clone().add(V(0.2, 0.0, 2.35)), N.clone().add(V(0.15, -0.35, 0)), N.clone().add(V(0.15, -0.35, 0)), 34, u),
    nobody1: () => camMove(studio, N.clone().lerp(Mh, 0.5).add(V(-1.0, 0.25, 3.4)), N.clone().lerp(Mh, 0.5).add(V(-0.9, 0.25, 3.1)), N.clone().lerp(Mh, 0.5).add(V(0, -0.6, 0)), N.clone().lerp(Mh, 0.5).add(V(0, -0.6, 0)), 36, u),
    nobody2: () => camMove(studio, Mh.clone().add(V(0.9, -0.05, 2.3)), Mh.clone().add(V(0.7, -0.05, 1.9)), Mh.clone().add(V(0, -0.25, 0)), Mh.clone().add(V(0, -0.25, 0)), 30, u, { ease: (x) => x }),
    gone: () => camMove(studio, V(CAMP + 6.9, 2.7, 11.4), V(CAMP + 7.6, 2.4, 13.6), V(CAMP + 7.6, 0.3, 9.3), V(CAMP + 10.5, 4.2, 10.5), 38, u, { ease: (x) => sm(x) }),
  };
  cam[sh.id]?.();
  if (sh.id === 'acct' || sh.id === 'love' || sh.id === 'major' || sh.id === 'art') studio.dofAmt = 0.35;
  if (['love', 'art', 'badOnes', 'especially', 'nobody1'].includes(sh.id)) motion(mia).lookAt(NH().lerp(studio.camera.position, 0.35)); if (sh.id === 'major') motion(nick).lookAt(MH().lerp(studio.camera.position, 0.35));

  // speed: only draw extras the camera sees
  X.exH.cull(studio.camera); X.exL.cull(studio.camera); X.exC.cull(studio.camera);
  // ================= transitions, overlays, captions
  const fu = studio.final?.uniforms; let whip = 0;
  if (WHIPS.has(sh.id) && t - sh.t0 < 0.14) whip = (1 - (t - sh.t0) / 0.14) * 0.18;
  const nx = SHOTS[SHOTS.indexOf(sh) + 1]; if (nx && WHIPS.has(nx.id) && sh.t1 - t < 0.1) whip = -(1 - (sh.t1 - t) / 0.1) * 0.18;
  if (fu) { if (fu.uWhip) fu.uWhip.value = whip; if (fu.uGlitch) fu.uGlitch.value = 0; if (fu.uLid) fu.uLid.value = 0; fu.uFade.value = 0; fu.uRewind.value = 0; if (fu.uGrain) fu.uGrain.value = 0; }
  drawOverlay(X.ov, sh, t);
  let txt = '', dlg = false; for (const l of TM.lines) for (const c of l.chunks) if (t >= c.start && t < c.end + 0.12) { txt = c.text; dlg = !!SPEAK[l.id]; }
  txt = txt.replace(/["“”]/g, '').trim(); X.cap.textContent = txt && dlg ? '“' + txt + '”' : txt;
  if (X.skyMode) X.sky.update(studio.camera, t);
  if (cut) for (const c of Object.values(cast)) motion(c).snapNext = true;
  coverSplits(studio, sh, t, SPLITS, cast);   /* 2026-11-29: extra cuts = frontal face close-ups inside long holds (reference pace) */
  applyBeats(t, BEATS, cast);   /* 2026-11-30: word-timed acting gestures (fx/beats.js) */
  frameGuard(studio);   /* 2026-11-30: reference framing - no extras crowding/blocking the face, heads never cut at the top */
  impactFx(studio, t, IMPACTS, cast);   /* 2026-11-30: impact frames + 2D emanata (fx/impact.js) */
  for (let k = 0; k < (a.warm || 1); k++) studio.render(k ? 0 : dt);
}

export function checkInfo(t) {
  if (!X) return {};
  let sp = null; for (const id in SPEAK) if (t >= S0(id) && t < E0(id)) sp = SPEAK[id];
  const sh = SHOTS.find((s) => t < s.t1);
  const onCam = sh && ['love', 'major', 'art', 'didThat', 'nobody2', 'acct'].includes(sh.id);
  return { speaker: onCam && sp ? X.cast[sp] : null, hands: { entries: () => [...X.hands.entries()] } };
}
export function _dbgProf() { const p = X.cast.prof; p.root.updateMatrixWorld(true); return { vis: p.root.visible, pos: p.root.position.toArray().map((v) => +v.toFixed(2)), head: head(p).toArray().map((v) => +v.toFixed(2)), kids: p.root.children.length }; }
export function _dbgHold() { const n = X.cast.nick, m = motion(n), tg = X.hands.get(n.root.uuid + 'L'); return { gait: m.gait, walk: m.walkSpeed, post: m.postReach ? Object.keys(m.postReach) : null, hold: m.holding, miss: tg ? handPosDbg(n, 'L').distanceTo(tg) : null }; }
import { handPos as handPosDbg } from '../ik.js';
export function _dbgReach2() { const n = X.cast.nick, tg = X.hands.get(n.root.uuid + 'L'); const pose = { ...ACT.stand }; const r1 = reach(n, 'L', tg, pose, { iters: 300 }); const sh = V(); n.J.shoulder_L.getWorldPosition(sh); return { residual: r1, armLen: n.p.upperArm + n.p.foreArm, shToTarget: sh.distanceTo(tg), tgY: tg.y, shY: sh.y }; }
export function _dbgHang() { const n = X.cast.nick, out = {}; for (const sd of ['L', 'R']) { const tg = SPOT.hang(n, sd), pose = { ...ACT.stand }; const r = reach(n, sd, tg, pose, { iters: 300 }); const sh = jw(n, 'shoulder_' + sd); out[sd] = { r: +r.toFixed(3), d: +sh.distanceTo(tg).toFixed(3), live: +(X.hands.get(n.root.uuid + sd) ? handPosDbg(n, sd).distanceTo(X.hands.get(n.root.uuid + sd)) : -1).toFixed(3), sx: n.p.shoulderX }; } return out; }
export function _dbgRest() { const n = X.cast.nick, m = X.cast.mia; SPOT.hang(n, 'L'); SPOT.hang(m, 'R'); return { nL: n._hangL.toArray().map((v) => +v.toFixed(3)), mR: m._hangR.toArray().map((v) => +v.toFixed(3)), nR: (SPOT.hang(n, 'R'), n._hangR.toArray().map((v) => +v.toFixed(3))) }; }
