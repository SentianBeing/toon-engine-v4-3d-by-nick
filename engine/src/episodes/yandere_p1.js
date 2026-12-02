// PART 1 - s83 "What If You Wished Your Crush Was Obsessed With You?"  (2026-11-28)
// "Mia. The most popular girl on campus..." -> Theo: "Pottery club, bro. That's where the boyfriends are."
// Directed to the REFERENCE grammar (memory: reference-framing): chest-height camera, characters never over-zoomed,
// establishing wide per new place, entrance -> reaction, dialogue = speaker 3/4 to camera + over-the-shoulder with a soft
// (DOF) listener in the foreground, cut to whoever speaks, crowd lining the sides and ALIVE (env/extras.js: talking groups,
// one-handed phone scrollers via characters/phonehold.js, leaners, walkers, reactions), every shot drifts and accelerates
// into the cut. Warm daylight with real shadows; golden hour for "last month"; lamp-lit dusk / moonlit night in the dorm.
// Render: node tools/render_scene.mjs src/episodes/yandere_p1.js <out.mp4> --sec 75.66 --fps 24 --look ref
import * as THREE from 'three';
import { buildBeats, applyBeats } from '../fx/beats.js';
import { buildImpacts, impactFx } from '../fx/impact.js';
import { frameGuard, coverSplits } from '../fx/coverage.js';
import { reachable } from '../acting.js';
import TM from './yandere_p1_timing.js';
import { buildWBHallway } from '../env/westbrook.js';
import { buildWBCafeteria, buildWBCampus, tray } from '../env/westbrook_rooms.js';
import { buildLab } from '../env/lab.js';
import { buildDorm } from '../env/dorm.js';
import { Crowd3D } from '../env/crowd3d.js';
import { KIDS } from '../env/westbrook.js';
import { Extras } from '../env/extras.js';
import { buildCafeHQ } from '../env/cafe_hq.js';
import { PhoneHold } from '../characters/phonehold.js';
import { motion, ACT } from '../motion.js';
import { POSES } from '../rig.js';
import { toonMat, toonMesh, canvasTex, rand, resetSeed } from '../toon.js';
import { glowSprite } from '../env/sets.js';
import { makeSky, sunLight } from '../env/outdoor.js';
import * as F from '../cam/framing.js';
import { reach } from '../ik.js';

// hands ALWAYS land on something real (user rule 2026-11-28: no idle floating hands): the base pose is solved by IK so each hand
// touches its world target (bench, table, knee, a prop). Warm-started from last frame so it stays cheap and smooth.
const IKP = new Map();
function handsTo(ch, base, targets) {
  const prev = IKP.get(ch), pose = { ...base };
  for (const sd of Object.keys(targets)) { if (prev?.['shoulder_' + sd]) { pose['shoulder_' + sd] = [...prev['shoulder_' + sd]]; pose['elbow_' + sd] = [...prev['elbow_' + sd]]; } }
  for (const [sd, tg0] of Object.entries(targets)) { const tg = reachable(ch, sd, tg0); reach(ch, sd, tg, pose, { iters: prev ? 45 : 220 }); }
  IKP.set(ch, pose); motion(ch).pose(pose); return pose;
}
const kneeTop = (ch, sd, out = new THREE.Vector3()) => { ch.root.updateMatrixWorld(true); ch.J['knee_' + sd].getWorldPosition(out); return out.add(new THREE.Vector3(0, ch.p.legR * 1.6 + 0.06, 0)); };

const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
const PI = Math.PI, clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const sm = (x) => { x = clamp(x); return x * x * (3 - 2 * x); };
const accel = (u) => 0.62 * u + 0.38 * u * u;
const LN = Object.fromEntries(TM.lines.map((l) => [l.id, l]));
const norm = (s) => s.toLowerCase().replace(/[^a-z0-9']/g, '');
function W(id, w, n = 0) { const l = LN[id]; let k = 0; for (const x of l.words) if (norm(x.w).startsWith(norm(w))) { if (k++ === n) return x.s; } return l.start; }
const S0 = (id) => LN[id].start, E0 = (id) => LN[id].end;
export const TOTAL = TM.duration;
const SPEAK = { P15: 'friend', P16: 'mia', P17: 'friend', P20: 'nick', P21: 'mia', P22: 'nick', P24: 'theo', P25: 'nick', P26: 'theo' };
const SPLITS = { deflate: [[0, 'nick', { ang: 0.3, dist: 3.2 }]], texts: [[0.5, 'nick']], confessTry: [[0.5, 'nick', { ang: -0.3 }]], pottery: [[0.5, 'mia']] };   // coverage splits (fx/coverage.js)
const BEATS = buildBeats(TM, SPEAK); const IMPACTS = buildImpacts(TM, SPEAK);

const HALL = 0, LAB = 160, CAMP = 240, CAFE = 320, DORM = 480;
const SHOTS = [
  ['est', 0, 'camp'], ['hallEnt', S0('P02') - 0.12, 'hall'], ['captain', S0('P03') - 0.05, 'hall'], ['followers', S0('P04') - 0.05, 'hall'],
  ['cafeEnt', S0('P05') - 0.12, 'cafe'], ['cafeWide', W('P05', 'cafeteria') - 0.08, 'cafe'], ['aside', W('P05', 'people') - 0.08, 'cafe'], ['asideB', W('P05', 'out') - 0.08, 'cafe'],
  ['andYou', S0('P06') - 0.1, 'lab'], ['lab2', S0('P07') - 0.05, 'lab'], ['labPush', S0('P08') - 0.1, 'lab'], ['laugh', S0('P09') - 0.06, 'lab'],
  ['texts', S0('P10') - 0.06, 'dormE'], ['fries', S0('P11') - 0.06, 'cafe'], ['friesMem', S0('P12') - 0.15, 'dormN'],
  ['nobody', S0('P13') - 0.15, 'hall'], ['spoken', W('P13', 'nobody', 1) - 0.08, 'hall'], ['girlAsk', S0('P14') - 0.05, 'hall'], ['nod', W('P14', 'girl') + 0.12, 'hall'],
  ['cousin', S0('P15') - 0.1, 'hall'], ['labP', S0('P16') - 0.1, 'hall'], ['assigned', S0('P17') - 0.1, 'hall'], ['deflate', W('P17', 'assigned') - 0.08, 'hall'],
  ['confessTry', S0('P18') - 0.15, 'hall'], ['lastMonth', S0('P19') - 0.06, 'golden'], ['nickConf', S0('P20') - 0.1, 'golden'], ['pottery', S0('P21') - 0.1, 'golden'],
  ['great', S0('P22') - 0.1, 'golden'], ['theoReveal', S0('P23') - 0.15, 'golden'], ['theo1', S0('P24') - 0.1, 'golden'], ['nick2', S0('P25') - 0.1, 'golden'],
  ['theo2', S0('P26') - 0.1, 'golden'], ['button', E0('P26') + 0.12, 'golden'],
].map(([id, t0, loc]) => ({ id, t0: Math.max(0, t0), loc }));
SHOTS.forEach((s, i) => { s.t1 = i + 1 < SHOTS.length ? SHOTS[i + 1].t0 : TOTAL; });
export const SHOT_LIST = SHOTS;
const SH = Object.fromEntries(SHOTS.map((s) => [s.id, s]));
const SETOF = { camp: 'camp', golden: 'camp', hall: 'hall', cafe: 'cafe', lab: 'lab', dormE: 'dorm', dormN: 'dorm' };
const WHIPS = new Set(['hallEnt', 'cafeEnt', 'andYou', 'texts', 'fries', 'friesMem', 'nobody', 'lastMonth']);

const MIA = { hair: 'goldCurls', hoops: '#f2b630', outfit: 'blouseCardi', collarBow: '#e0306e', skirtLen: 0.5,
  colors: { hair: '#ffd23a', hairDark: '#e0961a', hairLight: '#fff6b8', hairLine: '#b4680e', top: '#fbf6f2', outer: '#f4a6c6', skirt: '#4a2a5a', pants: '#4a2a5a', accent: '#ffffff', shoe: '#2a1a2e' },
  face: { sultry: 0.62, colorIris: true, irisDark: '#5a1a7a', irisLight: '#e070d8' } };
const TEAM = (hair, hairC) => ({ hair, outfit: 'jacket', colors: { hair: hairC, top: '#e86aa0', accent: '#ffffff', print: 'DANCE', pants: '#2a2236', skirt: '#2a2236', shoe: '#f4f4f6' } });
const FRIEND = { hair: 'ponytail', outfit: 'flannelTee', colors: { hair: '#4a2a22', top: '#2a2a34', graphic: '#7fd0e8', outer: '#7a5aa0', pants: '#3a5a8a' } };

// ------------------------------------------------------------------ props
export function friesProp() {
  const g = new THREE.Group();
  const bx = toonMesh(new THREE.CylinderGeometry(0.11, 0.08, 0.17, 4, 1), toonMat('#d8302a'), { outlineScale: 0.5 }); bx.rotation.y = PI / 4; bx.position.y = 0.085; g.add(bx);
  resetSeed(5);
  for (let i = 0; i < 9; i++) { const f = toonMesh(new THREE.BoxGeometry(0.022, 0.16, 0.022), toonMat('#f6c94a'), { outlineScale: 0.35 }); f.position.set((rand() - 0.5) * 0.11, 0.2 + rand() * 0.03, (rand() - 0.5) * 0.11); f.rotation.set((rand() - 0.5) * 0.5, 0, (rand() - 0.5) * 0.5); g.add(f); }
  const glow = glowSprite('rgba(255,214,120,1)', 1.2); glow.position.y = 0.2; glow.material.opacity = 0; g.add(glow); g.glow = glow;
  return g;
}
function potProp() {   // her lumpy pottery-club pot
  const pts = []; for (let i = 0; i <= 12; i++) { const t = i / 12; pts.push(new THREE.Vector2(0.06 + 0.11 * Math.sin(t * PI * 0.95) + 0.015 * Math.sin(t * 19), t * 0.3)); }
  const g = new THREE.LatheGeometry(pts, 20); const p = g.attributes.position; for (let i = 0; i < p.count; i++) { const a = Math.atan2(p.getX(i), p.getZ(i)); p.setX(i, p.getX(i) * (1 + 0.12 * Math.sin(a * 3))); } g.computeVertexNormals();
  return toonMesh(g, toonMat('#c8894a', { side: THREE.DoubleSide, soft: true }), { outlineScale: 0.6 });
}
function bushProp() {
  const g = new THREE.Group(); resetSeed(12);
  for (let i = 0; i < 9; i++) { const b = toonMesh(new THREE.SphereGeometry(0.55 + rand() * 0.25, 14, 10), toonMat(['#4f9a4a', '#5aac52', '#468a42'][i % 3], { soft: true }), { outlineScale: 0.7 }); b.position.set((rand() - 0.5) * 2.2, 0.55 + rand() * 0.7, (rand() - 0.5) * 0.7); g.add(b); }
  return g;
}
function benchProp(len = 2.6) {
  const g = new THREE.Group(), wood = toonMat('#a8784a', { soft: true }), metal = toonMat('#3a3f4e');
  for (let i = 0; i < 3; i++) { const s = toonMesh(new THREE.BoxGeometry(len, 0.06, 0.16), wood, { outlineScale: 0.6 }); s.position.set(0, 0.92, -0.2 + i * 0.19); g.add(s); }
  for (let i = 0; i < 2; i++) { const s = toonMesh(new THREE.BoxGeometry(len, 0.16, 0.05), wood, { outlineScale: 0.6 }); s.position.set(0, 1.2 + i * 0.22, -0.32); s.rotation.x = -0.15; g.add(s); }
  for (const x of [-len / 2 + 0.2, len / 2 - 0.2]) { const l = toonMesh(new THREE.BoxGeometry(0.08, 0.92, 0.5), metal, { outlineScale: 0.6 }); l.position.set(x, 0.46, 0); g.add(l); }
  return g;
}
function chipsProp() {
  const g = toonMesh(new THREE.BoxGeometry(0.2, 0.26, 0.07), toonMat('#e8402a'), { outlineScale: 0.6 }); return g;
}

// ------------------------------------------------------------------ build
let X = null;
function head(ch) { ch.root.updateMatrixWorld(true); return ch.J.head.localToWorld(V(0, ch.p.headR * 0.92, 0)); }
const jp = (ch, j) => { const p = V(); ch.J[j].getWorldPosition(p); return p; };
function standAt(ch, x, z, ry) { ch.rootY = 0; ch.root.position.set(x, 0, z); ch.root.rotation.set(0, ry, 0); }
function sitAt(ch, x, seat, z, ry) { const Lg = ch.p.thigh + ch.p.shin + ch.p.ankleH; ch.rootY = seat - Lg; ch.root.position.set(x, ch.rootY, z); ch.root.rotation.set(0, ry, 0); }
const faceTo = (a, b) => Math.atan2(b.x - a.x, b.z - a.z);

function build(studio) {
  studio.clear(); if (studio.bg) studio.bg.visible = false;
  const sets = {
    hall: buildWBHallway(HALL, { college: true, walkers: false, crowdSkip: (x, z) => z > -14 }),
    lab: buildLab(LAB), camp: buildWBCampus(CAMP, { school: 'WESTBROOK UNIVERSITY', motto: 'EST. 1891', hq: true }), cafe: buildCafeHQ(CAFE), dorm: buildDorm(DORM),
  };
  for (const k in sets) { studio.scene.add(sets[k].root); sets[k].root.visible = false; }
  if (sets.dorm.tylerBlanket) sets.dorm.tylerBlanket.visible = false;
  // ---- cast
  const mia = studio.add('girl', { id: 'mia', ...MIA }), nick = studio.add('mc2NoHat', { id: 'nick' }), theo = studio.add('theoS74', { id: 'theo' });
  const friend = studio.add('girl', { id: 'friend', ...FRIEND }), t1 = studio.add('girl', { id: 't1', ...TEAM('ponytail', '#2a1e1a') }), t2 = studio.add('girl', { id: 't2', ...TEAM('bob', '#c8643a') });
  const cast = { mia, nick, theo, friend, t1, t2 };
  for (const c of Object.values(cast)) { c.anim = null; c.autoBlink = false; }
  const M = {}; for (const k in cast) M[k] = motion(cast[k]);
  // ---- phones (proper holds)
  const miaPhone = new PhoneHold(mia, { mode: 'scroll' }), nickPhone = new PhoneHold(nick, { mode: 'text' });
  // ---- props
  const fries = friesProp(); fries.position.set(CAFE + 1.1, 1.81, 2.35); studio.scene.add(fries);
  const trN = tray(true); trN.position.set(CAFE, 1.76, 2.42); studio.scene.add(trN); const trA = tray(true); trA.position.set(CAFE + 1.35, 1.76, 2.42); studio.scene.add(trA);
  const pot = potProp(); mia.J.wrist_R.add(pot); pot.position.set(0, -0.2, 0.08); pot.visible = false;
  const bush = bushProp(); bush.position.set(CAMP - 4.6, 0, 14.5); studio.scene.add(bush);
  const bench = benchProp(); bench.position.set(CAMP + 5.5, 0, 9.5); bench.rotation.y = PI; studio.scene.add(bench);
  const labNote = new THREE.Group(); { const pg = toonMesh(new THREE.BoxGeometry(0.42, 0.03, 0.3), toonMat('#f6f4ee'), { outlineScale: 0.4 }); labNote.add(pg); const ln = toonMesh(new THREE.BoxGeometry(0.36, 0.005, 0.01), toonMat('#7a9ad0'), { outlineScale: 0 }); for (let i = 0; i < 5; i++) { const l = ln.clone(); l.position.set(0, 0.017, -0.1 + i * 0.05); labNote.add(l); } }
  labNote.position.set(LAB + 0.5, 1.83, 0.05); labNote.rotation.y = 0.25; studio.scene.add(labNote);
  const pen = toonMesh(new THREE.CylinderGeometry(0.012, 0.012, 0.2, 6), toonMat('#2a4ad0'), { outlineScale: 0.4 }); nick.J.wrist_R.add(pen); pen.position.set(0, -0.1, 0.06); pen.rotation.x = 1.2;
  const chips = chipsProp(); theo.J.wrist_L.add(chips); chips.position.set(0, -0.16, 0.06);
  // ---- background life (never mannequins) per location
  const exHall = new Extras(studio, { seed: 21, cast: [mia, friend, t1, t2, nick], keepOut: [[-1.8, -16, 1.8, 9], [-3.8, -2.4, 0.2, 1.3], [2.2, -5.4, 4.6, -3.0]] });
  exHall.group([-3.8, 5.5], 3); exHall.phone([-4.3, 2.4], PI / 2 + 0.85); exHall.lean([-4.5, -5.2], PI / 2); exHall.group([-3.7, -8.8], 2);
  exHall.group([3.8, 6.8], 2); exHall.lean([4.5, 3.4], -PI / 2, { phone: true }); exHall.phone([4.0, 0.2], -PI / 2 - 0.5); exHall.group([3.7, -8.5], 3); exHall.lean([4.5, -11], -PI / 2);
  exHall.walk([2.6, -15], [2.6, 12], { phase: 0.62 });
  for (const p of exHall.people) p.ch.root.position.x += 0;   // (world coords: hall is at x = 0)
  exHall.react(() => head(mia), SH.hallEnt.t0, SH.cafeEnt.t0, { range: 6 });
  const exCamp = new Extras(studio, { seed: 33, cast: [mia, nick, theo], keepOut: [[CAMP - 2.2, -2, CAMP + 2.2, 30], [CAMP - 7, 5.5, CAMP - 3.4, 9], [CAMP + 3.0, 2.5, CAMP + 10.5, 11.5]] });   // bench + its camera area stay clear
  exCamp.sit([CAMP - 12.0, -3.45], 0, { phone: true }); exCamp.sit([CAMP + 12.6, -3.45], 0); exCamp.group([CAMP + 7.5, -5.6], 3); exCamp.phone([CAMP - 7.5, 1.2], 0.6); exCamp.group([CAMP + 12, 4.5], 2);   // the reference's spacing: few people, room between
  exCamp.walk([CAMP + 2.6, 26], [CAMP + 2.6, -4], { phase: 0.3, pair: true }); exCamp.walk([CAMP - 2.4, -4], [CAMP - 2.4, 3], { phase: 0.7 });
  // two students with trays in the cafeteria aisle who step aside for her
  const asideA = exHall.make(true), asideB = exHall.make(false);
  for (const c of [asideA, asideB]) { const tr = tray(true); tr.scale.setScalar(0.8); tr.position.set(0, -0.12, 0.25); c.J.wrist_R.add(tr); motion(c).pose(ACT.handsFront, { snap: true }); }
  // lab classmates + cafeteria crowd (seated, built by the sets) + campus walkers (Crowd3D, far)
  resetSeed(31); const labKids = [];
  for (const bx of [-5, 0, 5]) for (const sx of [-0.9, 0.9]) labKids.push({ x: bx + sx, z: -3.5 - 1.15, variant: KIDS[Math.floor(rand() * KIDS.length)], facing: 0, expr: rand() < 0.5 ? 'smile' : 'neutral', chat: rand() < 0.5 });
  for (const bx of [-5, 5]) for (const sx of [-0.9, 0.9]) labKids.push({ x: bx + sx, z: 0.5 - 1.15, variant: KIDS[Math.floor(rand() * KIDS.length)], facing: 0, expr: rand() < 0.5 ? 'smile' : 'neutral', chat: rand() < 0.5 });
  const labCrowd = new Crowd3D(labKids, { posture: 'sit', seatY: 1.25, seed: 33 }); labCrowd.group.position.x = LAB; studio.scene.add(labCrowd.group);
  const exCafe = new Extras(studio, { seed: 57, cast: [mia, nick, theo, friend, t1, t2] });
  { const TBL = [[-9, -4], [0, -4], [9, -4], [-9, 3], [0, 3], [9, 3], [-9, 9], [0, 9], [9, 9]];
    const SEATS = { 0: [[-1, -1], [1, -1], [0, 1], [2, 1]], 1: [[-2, -1], [0, -1], [2, -1], [-1, 1], [1, 1]], 2: [[-2, -1], [1, -1], [0, 1]], 3: [[-2, -1], [0, -1], [1, 1], [-1, 1]], 4: [[-2, 1], [2, 1]],
      5: [[-1, 1], [1, 1], [1, -1], [-2, -1]], 6: [[-1, -1], [1, -1], [0, 1], [2, 1], [-2, -1]], 7: [[-2, 1], [0, 1], [2, 1], [-2, -1], [1, -1]], 8: [[-2, -1], [0, -1], [1, 1], [2, -1]] };
    for (const [ti, list] of Object.entries(SEATS)) for (const [k, sd] of list) { const [tx, tz] = TBL[ti]; exCafe.diner([CAFE + tx + k * 1.35, tz + sd * 1.65], sd < 0 ? 0 : PI, { table: { y: 1.75, out: 0.62 } }); } }
  exCafe.react(() => head(mia), SH.cafeEnt.t0 + 0.6, SH.andYou.t0, { range: 9, exprG: 'starry', exprM: 'lidBlush' });
  // ---- overlays: phone profile / chat / thought bubble (canvas, deterministic per time)
  let ov = document.getElementById('yov'); if (!ov) { ov = document.createElement('canvas'); ov.id = 'yov'; document.body.appendChild(ov); }
  ov.width = 1920; ov.height = 1080; ov.style.cssText = 'position:fixed;inset:0;width:100vw;height:100vh;z-index:150;pointer-events:none';
  let cap = document.getElementById('cap'); if (!cap) { cap = document.createElement('div'); cap.id = 'cap'; document.body.appendChild(cap); }
  cap.style.cssText = 'position:fixed;left:0;right:0;bottom:7%;text-align:center;z-index:200;font:700 5.2vh Fredoka,sans-serif;color:#fff;-webkit-text-stroke:0.9vh #11142a;paint-order:stroke fill;letter-spacing:0.02em';
  const L0 = { amb: studio.ambient.intensity, ambC: studio.ambient.color.clone(), hemi: studio.hemi?.intensity, hemiC: studio.hemi?.color.clone(), hemiG: studio.hemi?.groundColor.clone(), key: studio.dusk?.key.intensity, keyC: studio.dusk?.key.color.clone(), rim: studio.rim?.intensity, rimC: studio.rim?.color.clone() };
  const sky = makeSky(studio, 'day'); sky.group.visible = false; studio.scene.fog = null; studio.sunDir = null;
  X = { sky, skyMode: null, studio, sets, cast, M, labNote, pen, miaPhone, nickPhone, fries, pot, bush, bench, chips, exHall, exCamp, exCafe, asideA, asideB, labCrowd, ov, cap, L0, last: 0, expr: {} };
}

// ------------------------------------------------------------------ helpers
const face = (ch, e) => { if (X.expr[ch.root.uuid] !== e) { X.expr[ch.root.uuid] = e; ch.setExpression(e); } };
function camMove(studio, p0, p1, t0, t1, fov, u, { ease = accel, roll0 = 0, roll1 = 0, fov1 } = {}) {
  const k = ease(u), pos = p0.clone().lerp(p1, k), tgt = t0.clone().lerp(t1, k);
  studio.setCamera({ pos: pos.toArray(), target: tgt.toArray(), fov: fov1 ? fov + (fov1 - fov) * k : fov, roll: roll0 + (roll1 - roll0) * k });
}
// dialogue coverage (reference): OTS = behind the listener's shoulder, listener soft in the foreground, speaker sharp
function ots(studio, spk, lis, u, o = {}) { F.ots(studio, spk, lis, u, { side: o.side ?? 1, wide: o.wide ?? 1.25 }); }
function single(studio, spk, lis, u, o = {}) { F.single(studio, spk, lis, u, { side: o.side ?? 1, size: o.size || 'MCU', angle: o.angle ?? (lis === X.cast.mia ? 58 : 38) }); }   // Mia listening: swing wider so her curls leave the frame
function twoShot(studio, a, b, u, o = {}) { F.two(studio, a, b, u, { side: o.side ?? 1, size: o.size || 'MS' }); }
function setLight(studio, kind) {
  const L = X.L0;
  studio.ambient.intensity = L.amb; studio.ambient.color.copy(L.ambC);
  if (studio.hemi) { studio.hemi.intensity = L.hemi; studio.hemi.color.copy(L.hemiC); studio.hemi.groundColor.copy(L.hemiG); }
  if (studio.dusk) { studio.dusk.key.intensity = L.key; studio.dusk.key.color.copy(L.keyC); }
  if (studio.rim) { studio.rim.intensity = L.rim; studio.rim.color.copy(L.rimC); }
  if (kind === 'golden') {   // late-afternoon sun: warm low key, long shadows, peach rim, lavender shadows
    studio.ambient.color.set('#e8d0d8'); studio.ambient.intensity = L.amb * 0.85;
    if (studio.hemi) { studio.hemi.color.set('#fff0dc'); studio.hemi.groundColor.set('#6a5a78'); }
    if (studio.dusk) { studio.dusk.key.color.set('#ffe6cc'); studio.dusk.key.intensity = L.key * 1.1; }   /* skin stays near-neutral (user rule): the warmth lives in the sky, haze and rim */
    if (studio.rim) { studio.rim.color.set('#ff9a6a'); studio.rim.intensity = (L.rim || 0.5) * 1.5; }
  } else if (kind === 'dormE') {   // dusk in his room: lamp on, warm
    studio.ambient.color.set('#d8c8d8'); studio.ambient.intensity = L.amb * 0.7;
    if (studio.dusk) { studio.dusk.key.color.set('#ffd2a0'); studio.dusk.key.intensity = L.key * 0.8; }
  } else if (kind === 'dormN') {   // night: moonlight + the dreamy glow
    studio.ambient.color.set('#8a94c8'); studio.ambient.intensity = L.amb * 0.45;
    if (studio.hemi) { studio.hemi.color.set('#5060a0'); studio.hemi.groundColor.set('#1a1430'); studio.hemi.intensity = (L.hemi || 0.5) * 0.6; }
    if (studio.dusk) { studio.dusk.key.color.set('#c8d2ff'); studio.dusk.key.intensity = L.key * 0.55; }
    if (studio.rim) { studio.rim.color.set('#8fa8ff'); }
  } else if (kind === 'cafe') {   // sunlit dining hall: warm fill, sun through the windows, warm pendants
    studio.ambient.color.set('#fff0dc'); studio.ambient.intensity = L.amb * 0.55;
    if (studio.hemi) { studio.hemi.color.set('#fff4e4'); studio.hemi.groundColor.set('#8a7464'); studio.hemi.intensity = (L.hemi || 0.5) * 0.6; }
    if (studio.dusk) { studio.dusk.key.color.set('#ffeed8'); studio.dusk.key.intensity = L.key * 0.45; }
    if (studio.rim) { studio.rim.color.set('#ffc890'); studio.rim.intensity = (L.rim || 0.5) * 1.3; }
  } else if (kind === 'lab') {
    if (studio.dusk) { studio.dusk.key.color.set('#f4f6ff'); }
  }
}

// ------------------------------------------------------------------ overlays
const FONT = "'Fredoka', sans-serif";
function drawOverlay(ov, sh, t) {
  const g = ov.getContext('2d'); g.clearRect(0, 0, ov.width, ov.height);
  const rr = (x, y, w, h, r, f) => { g.beginPath(); g.roundRect(x, y, w, h, r); g.fillStyle = f; g.fill(); };
  const pop = (k) => { const x = clamp(k); return 1 - Math.pow(1 - x, 3) + Math.sin(x * PI) * 0.12; };
  if (sh.id === 'followers') {   // her profile on the right: count rolls up to 40K, hearts float
    const k = (t - sh.t0) / (sh.t1 - sh.t0), s = pop(k * 3), x = 1180, y = 170, w = 560, h = 640;
    g.save(); g.translate(x + w / 2, y + h / 2); g.scale(s, s); g.translate(-(x + w / 2), -(y + h / 2));
    rr(x - 10, y - 10, w + 20, h + 20, 60, '#1b2142'); rr(x, y, w, h, 50, '#fdf8fb');
    g.fillStyle = '#ffd23a'; g.beginPath(); g.arc(x + 110, y + 120, 62, 0, 7); g.fill(); g.fillStyle = '#ffffff'; g.beginPath(); g.arc(x + 110, y + 132, 38, 0, 7); g.fill();
    g.fillStyle = '#1b2142'; g.font = `700 44px ${FONT}`; g.fillText('mia.dances', x + 200, y + 105); g.fillStyle = '#e0306e'; g.font = `600 30px ${FONT}`; g.fillText('💃 dance team captain', x + 200, y + 150);
    const n = Math.round(40000 * sm(k * 1.4)); g.fillStyle = '#1b2142'; g.font = `700 78px ${FONT}`; g.textAlign = 'center';
    g.fillText(n >= 40000 ? '40K' : n.toLocaleString(), x + w / 2, y + 300); g.font = `600 32px ${FONT}`; g.fillStyle = '#6a6f8a'; g.fillText('followers', x + w / 2, y + 345); g.textAlign = 'left';
    for (let i = 0; i < 6; i++) { const cx = x + 60 + (i % 3) * 165, cy = y + 390 + Math.floor(i / 3) * 120; rr(cx, cy, 145, 105, 18, ['#f4a6c6', '#ffd23a', '#9a6ad0', '#7fd0e8', '#e86a5a', '#5ab08a'][i]); }
    g.restore();
    for (let i = 0; i < 7; i++) { const hk = (k * 2.2 + i * 0.17) % 1, hx = 1140 + ((i * 97) % 500), hy = 900 - hk * 700; g.globalAlpha = 1 - hk; g.font = '54px sans-serif'; g.fillText('❤️', hx, hy); } g.globalAlpha = 1;
  } else if (sh.id === 'texts') {   // the chat: "did u do the worksheet" x4 on different days, his long draft gets deleted
    const k = t - sh.t0, x = 1140, y = 110, w = 600, h = 860;
    rr(x - 12, y - 12, w + 24, h + 24, 64, '#1b2142'); rr(x, y, w, h, 54, '#f4f6fb');
    rr(x, y, w, 120, 54, '#ffffff'); g.fillStyle = '#ffd23a'; g.beginPath(); g.arc(x + 70, y + 62, 34, 0, 7); g.fill(); g.fillStyle = '#1b2142'; g.font = `700 36px ${FONT}`; g.fillText('Mia 🌸', x + 120, y + 74);
    const days = ['Mon', 'Wed', 'Fri', 'Mon'];
    for (let i = 0; i < 4; i++) { const ki = k - 0.35 - i * 0.55; if (ki < 0) continue; const s = pop(ki * 4), by = y + 160 + i * 140;
      g.fillStyle = '#9aa0b8'; g.font = `600 22px ${FONT}`; g.textAlign = 'center'; g.fillText(days[i], x + w / 2, by); g.textAlign = 'left';
      g.save(); g.translate(x + 40, by + 70); g.scale(s, s); rr(0, -40, 400, 74, 30, '#ffffff'); g.fillStyle = '#1b2142'; g.font = `600 32px ${FONT}`; g.fillText('did u do the worksheet', 24, 8); g.restore(); }
    const draft = 'hey so i was thinking maybe we could', kd = k - 2.9; let txt = '';
    if (kd > 0) { const n = kd < 0.7 ? Math.floor(kd / 0.7 * draft.length) : Math.max(0, draft.length - Math.floor((kd - 0.7) / 0.35 * draft.length)); txt = draft.slice(0, n); }
    rr(x + 30, y + h - 110, w - 60, 80, 40, '#ffffff'); g.fillStyle = '#1b2142'; g.font = `500 28px ${FONT}`; g.fillText(txt + (Math.floor(t * 3) % 2 ? '|' : ''), x + 60, y + h - 60);
  } else if (sh.id === 'friesMem') {   // the thought bubble: glowing fries turning slowly
    const k = (t - sh.t0) / (sh.t1 - sh.t0), s = pop(k * 3), cx = 1350, cy = 330;
    g.save(); g.globalAlpha = Math.min(1, k * 4);
    for (const [bx, by, r] of [[1060, 640, 18], [1120, 560, 30]]) { g.fillStyle = '#fff8ea'; g.beginPath(); g.arc(bx, by, r, 0, 7); g.fill(); g.lineWidth = 6; g.strokeStyle = '#1b2142'; g.stroke(); }
    g.translate(cx, cy); g.scale(s, s);
    const gr = g.createRadialGradient(0, 0, 20, 0, 0, 260); gr.addColorStop(0, 'rgba(255,220,140,0.95)'); gr.addColorStop(1, 'rgba(255,220,140,0)'); g.fillStyle = gr; g.beginPath(); g.arc(0, 0, 260, 0, 7); g.fill();
    g.beginPath(); g.ellipse(0, 0, 230, 180, 0, 0, 7); g.fillStyle = '#fff8ea'; g.fill(); g.lineWidth = 8; g.strokeStyle = '#1b2142'; g.stroke();
    g.rotate(Math.sin(t * 1.5) * 0.08);
    g.fillStyle = '#d8302a'; g.beginPath(); g.moveTo(-70, 10); g.lineTo(70, 10); g.lineTo(50, 120); g.lineTo(-50, 120); g.closePath(); g.fill(); g.lineWidth = 6; g.stroke();
    for (let i = 0; i < 7; i++) { g.save(); g.translate(-55 + i * 18, 10); g.rotate((i - 3) * 0.1); g.fillStyle = '#f6c94a'; g.fillRect(-7, -95, 14, 100); g.strokeRect(-7, -95, 14, 100); g.restore(); }
    for (let i = 0; i < 6; i++) { const a = t * 2 + i, rr2 = 150 + Math.sin(t * 3 + i) * 10; g.fillStyle = '#ffffff'; g.font = '40px sans-serif'; g.fillText('✨', Math.cos(a) * rr2 - 20, Math.sin(a) * rr2 * 0.7); }
    g.restore();
  }
}

// ------------------------------------------------------------------ per frame
export default async function (studio, a = {}) {
  const t = a.t || 0;
  if (!X || (a.frame === 0 && X.last > t)) build(studio);
  const dt = Math.max(0, Math.min(0.1, t - X.last)) || 1 / 24; X.last = t;
  const { sets, cast, M } = X, { mia, nick, theo, friend, t1, t2 } = cast;
  const sh = SHOTS.find((s) => t < s.t1) || SHOTS[SHOTS.length - 1], u = clamp((t - sh.t0) / (sh.t1 - sh.t0));
  const set = SETOF[sh.loc];
  for (const n in sets) sets[n].root.visible = n === set;
  X.labCrowd.group.visible = set === 'lab'; X.labNote.visible = X.pen.visible = set === 'lab'; X.bush.visible = X.bench.visible = set === 'camp'; X.fries.visible = set === 'cafe';
  for (const p of X.exHall.people) p.ch.root.visible = set === 'hall';
  for (const p of X.exCamp.people) p.ch.root.visible = set === 'camp';
  X.asideA.root.visible = X.asideB.root.visible = set === 'cafe' && ['cafeEnt', 'cafeWide', 'aside', 'asideB'].includes(sh.id);
  // real sky + haze + fixed sun on the campus only (interiors: no fog, camera-relative key)
  const skyMode = set === 'camp' ? (sh.loc === 'golden' ? 'golden' : 'day') : null;
  if (skyMode !== X.skyMode) { X.skyMode = skyMode; if (skyMode) { X.sky.set(skyMode); X.sky.group.visible = true; } else { X.sky.group.visible = false; studio.scene.fog = null; studio.sunDir = null; } }
  setLight(studio, sh.loc === 'golden' ? 'golden' : sh.loc === 'dormE' ? 'dormE' : sh.loc === 'dormN' ? 'dormN' : sh.loc === 'lab' ? 'lab' : sh.loc === 'cafe' ? 'cafe' : 'day');
  if (X.skyMode) sunLight(studio, X.skyMode);   // outdoors the key is always the sun
  studio.dofAmt = 0;
  for (const c of Object.values(cast)) { c.root.visible = false; c.lipSync = null; const m = motion(c); m.talk(0); m.listen(0); m.walk(0); m.lookAt(null); m.handsFree = true; }
  if (sh.loc !== 'hall' || sh.id === 'followers') X.miaPhone.visible = false;
  X.miaPhone.visible = false; X.nickPhone.visible = false; X.pot.visible = false; X.chips.visible = false;
  for (const c of Object.values(cast)) if (c.face) c.face.lookOverride = null;
  // who is speaking now (lip-sync + talk nods)
  let speaker = null; for (const id in SPEAK) if (t >= S0(id) && t < E0(id)) speaker = SPEAK[id];
  const talk = (who, ch) => { if (speaker === who) { ch.lipSync = TM.envelope[Math.round(t * 24)] || 0; motion(ch).talk(0.55); } else if (speaker) motion(ch).listen(0.6); };   // speaker: lip-sync + nods + hand beats; listener: small nods
  const show = (...cs) => cs.forEach((c) => { c.root.visible = true; });
  const cheat = (ch, other, k = 0.28) => motion(ch).lookAt(head(other).lerp(studio.camera.position.clone(), k));

  // ================================================================ HALLWAY
  if (set === 'hall') {
    if (sh.id === 'hallEnt' || sh.id === 'captain') {   // Mia + teammates down the middle (V formation), walking toward camera
      const z = -9 + (t - SH.hallEnt.t0) * 1.1;
      standAt(mia, 0, z, 0); standAt(t1, -1.35, z - 1.4, 0); standAt(t2, 1.35, z - 1.6, 0); show(mia, t1, t2);
      for (const c of [mia, t1, t2]) motion(c).walk(1.1);
      face(mia, 'g_smile'); face(t1, 'g_happy'); face(t2, 'g_smug');
      if (sh.id === 'hallEnt') { const h = head(mia); camMove(studio, V(0.5, h.y - 0.5, z + 9.8), V(0.4, h.y - 0.55, z + 8.6), V(0, h.y - 0.95, z), V(0, h.y - 0.95, z), 38, u, { roll0: -1, roll1: 0.5 }); }
      else { const h = head(mia); camMove(studio, V(-1.7, h.y - 0.55, z + 4.0), V(-1.5, h.y - 0.55, z + 3.6), V(0.2, h.y - 1.0, z - 0.6), V(0.2, h.y - 1.0, z - 0.4), 34, u, { roll0: 1.5, roll1: 0.5 }); }   // front 3/4 tracking
    } else if (sh.id === 'followers') {   // a selfie by the lockers
      standAt(mia, -3.6, 0.6, PI / 2 - 0.25); show(mia); X.miaPhone.visible = true; X.miaPhone.mode = 'selfie'; X.miaPhone.update(t, dt); face(mia, 'g_sly');
      const h = head(mia); camMove(studio, V(-0.6, h.y - 0.55, 3.6), V(-0.8, h.y - 0.55, 3.2), V(-3.4, h.y - 0.75, 0.6), V(-3.4, h.y - 0.75, 0.6), 34, u, { roll0: 2, roll1: 1 });
    } else {
      // the conversation spot: Mia + friend (+ a teammate) at the left lockers.
      //  nobody/spoken : Nick alone at his locker across the hall (waves; she doesn't see him)
      //  girlAsk       : 'last week' - Nick walks up the hall past them; Mia waves, he waves back (nervous), keeps walking
      //  cousin        : the friend watches him walk away, puzzled, points after him and asks Mia (head turning to Mia)
      //  labP/assigned : the two talk; deflate: he hears it, slows, stops
      //  confessTry    : he walks up to Mia, opens his mouth - her teammates burst in waving and sweep her off down the hall
      const MP = V(-2.1, 0, -1.0), FP = V(-0.7, 0, -1.0), NP = V(3.2, 0, -4.2);
      const tW0 = SH.girlAsk.t0, tStop = S0('P17') + 0.1;
      const conf = sh.id === 'confessTry';
      // ---- Nick
      let np = NP.clone(), nry = -PI / 2 - 0.2, nWalk = 0;
      if (conf) {
        const k = sm((t - sh.t0) / 1.35); np = V(1.1, 0, 1.9).lerp(V(-0.15, 0, -0.25), k); nry = faceTo(np, MP); nWalk = k > 0.02 && k < 0.97 ? 1.1 : 0;
      } else if (t >= tW0) {
        const tt = Math.min(t, tStop) - tW0, x = clamp((t - tStop) / 0.8);
        np = V(1.5, 0, -2.8 + 1.25 * tt + 1.25 * 0.8 * (x - x * x / 2)); nry = 0; nWalk = 1.25 * (1 - x);
      }
      standAt(nick, np.x, np.z, nry); motion(nick).walk(nWalk);
      if (conf) {
        const tIn = W('P18', 'confess') + 0.35, tGo = W('P18', 'goes') + 0.2;
        const kin = sm((t - tIn) / 0.8), go = Math.max(0, t - tGo) * 1.25;
        const P1 = V(-1.6, 0, -8.0).lerp(V(-3.4, 0, -2.7), kin), P2 = V(0.2, 0, -8.4).lerp(V(-1.4, 0, -3.0), kin);
        const mp = MP.clone(); P1.z -= go; P2.z -= go; mp.z -= go; mp.x += Math.min(go, 0.4) * 0.5;
        standAt(t1, P1.x, P1.z, go > 0 ? PI : faceTo(P1, mp)); standAt(t2, P2.x, P2.z, go > 0 ? PI : faceTo(P2, mp));
        const turn = sm((t - tIn - 0.35) / 0.4), a0 = faceTo(MP, np), a1 = faceTo(MP, P2);
        standAt(mia, mp.x, mp.z, go > 0.05 ? PI + 0.25 : a0 + (a1 - a0) * turn);
        show(mia, t1, t2, nick);
        motion(t1).walk(kin > 0.02 && kin < 0.97 ? 1.6 : go > 0 ? 1.15 : 0); motion(t2).walk(kin > 0.02 && kin < 0.97 ? 1.6 : go > 0 ? 1.15 : 0); motion(mia).walk(go > 0.05 ? 1.15 : 0);
        const waving = t > tIn - 0.1 && t < tIn + 1.1;
        M.t1.pose(waving ? 'wave' : 'relaxed'); M.t2.pose(waving ? 'wave' : 'relaxed');
        if (waving) { t1.lipSync = Math.max(0, Math.sin((t - tIn) * 9)) * 0.7; t2.lipSync = Math.max(0, Math.sin((t - tIn) * 9 + 1)) * 0.6; }
        face(t1, 'g_happy'); face(t2, waving ? 'g_xd' : 'g_happy');
        motion(t1).lookAt(head(mia)); motion(t2).lookAt(head(mia));
        M.mia.pose('relaxed'); motion(mia).lookAt(turn > 0.3 ? head(t2) : head(nick)); face(mia, turn > 0.3 ? 'g_xd' : 'g_smile');
        // Nick: starts to speak, hand comes up... and stays hanging there
        if (t > sh.t0 + 1.35 && t < tIn + 0.2) nick.lipSync = 0.25 + 0.25 * Math.max(0, Math.sin(t * 13));
        M.nick.pose(t > sh.t0 + 1.2 ? { ...ACT.stand, shoulder_R: [-38, 0, -8], elbow_R: [-70, 0, 0] } : 'stand');
        motion(nick).lookAt(head(mia)); face(nick, t < tIn + 0.3 ? 'm_nervous' : t < tGo + 0.3 ? 'm_lidNervous' : 'm_lidFlat');
        if (t < tIn + 0.15) ots(studio, mia, nick, u, { side: 1 });
        else { const NH = head(nick), k2 = clamp((t - tIn - 0.15) / (sh.t1 - tIn - 0.15)); camMove(studio, V(-2.5, NH.y - 0.45, 3.6), V(-2.3, NH.y - 0.48, 3.2), V(-0.9, NH.y - 1.0, -1.4), V(-1.1, NH.y - 1.0, -1.9), 38, k2); studio.dofAmt = 0.2; }
      } else {
        standAt(mia, MP.x, MP.z, faceTo(MP, FP)); standAt(friend, FP.x, FP.z, faceTo(FP, MP)); standAt(t1, -3.2, -2.5, faceTo(V(-3.2, 0, -2.5), MP)); show(mia, friend, t1, nick);
        const asking = sh.id === 'cousin';
        // Mia waves at him as he passes; he waves back, small and nervous, and keeps walking
        const miaWave = t > W('P14', 'week') && t < W('P14', 'asked') + 0.35, nickWave = t > W('P14', 'girl') + 0.15 && t < W('P14', 'Mia') + 0.4;
        const kw = miaWave ? sm((t - W('P14', 'week')) / 0.3) * (1 - sm((t - W('P14', 'asked') + 0.05) / 0.3)) : 0;
        if (kw > 0) { const a0 = faceTo(MP, FP), a1 = faceTo(MP, np); mia.root.rotation.y = a0 + (a1 - a0) * 0.6 * kw; }
        M.mia.pose(kw > 0.05 ? { ...ACT.wave, spine: [0, 0, -13 * kw], chest: [0, 0, -7 * kw], head: [0, 0, -6 * kw] } : 'relaxed'); M.t1.pose('relaxed');
        const nodK = nickWave ? Math.sin(clamp((t - W('P14', 'girl') - 0.15) / 0.55) * PI) : 0;
        M.nick.pose(nickWave ? { ...ACT.stand, shoulder_R: [-26, 0, -14], elbow_R: [-112, 0, 0], head: [11 * nodK, 0, 0] } : sh.id === 'spoken' ? 'wave' : sh.id === 'deflate' ? { ...ACT.stand, chest: [7, 0, 0], head: [3, 0, 0], shoulder_L: [6, 0, 4], shoulder_R: [6, 0, -4] } : 'stand');
        // the friend: watches him go, turns her body after him and points, head turned back to Mia as she asks
        const kp = asking ? sm((t - sh.t0 + 0.15) / 0.45) : 0;
        if (t >= tW0 && t < SH.labP.t0) { const a0 = faceTo(FP, MP), aim = faceTo(FP, np); friend.root.rotation.y = a0 + (aim - a0) * kp * 0.85; }
        M.friend.pose(asking && kp > 0.4 ? { ...ACT.stand, shoulder_R: [-80, 0, -4], elbow_R: [-6, 0, 0] } : 'relaxed');
        if (asking) motion(friend).handsFree = false;
        talk('mia', mia); talk('friend', friend);
        const watching = t >= tW0 && t < SH.labP.t0, miaSees = t >= tW0 && t < W('P14', 'Mia') + 0.4;
        motion(friend).lookAt(asking && t > W('P15', 'that') ? head(mia) : watching ? head(nick) : head(mia));
        motion(mia).lookAt(miaSees ? head(nick) : head(friend));
        motion(t1).lookAt(watching ? head(nick) : head(mia));
        if (sh.id === 'nobody' || sh.id === 'spoken') { cheat(mia, friend, 0.1); cheat(friend, mia, 0.1); }
        motion(nick).lookAt(sh.id === 'spoken' || nickWave || miaSees ? head(mia) : null);
        face(mia, speaker === 'mia' ? 'g_talk' : sh.id === 'nobody' ? 'g_xd' : miaWave ? 'g_happy' : 'g_smile'); face(t1, sh.id === 'nobody' ? 'g_xd' : 'g_smile');
        face(friend, asking ? 'g_puzzled' : watching ? 'g_curious' : sh.id === 'assigned' || sh.id === 'deflate' ? 'g_skeptical' : 'g_smile');
        face(nick, sh.id === 'spoken' ? 'm_smile' : nickWave ? 'm_awkward' : t >= tW0 ? 'm_awkward' : 'm_neutral');
        const MH = head(mia), FH = head(friend), NH = head(nick);
        if (sh.id === 'nobody') camMove(studio, V(0.9, MH.y - 0.4, 8.8), V(0.7, MH.y - 0.45, 7.6), V(0.2, MH.y - 1.1, -2.2), V(0.2, MH.y - 1.1, -2.2), 40, u, { roll0: 0.8, roll1: 0 });
        else if (sh.id === 'spoken') { camMove(studio, NH.clone().add(V(1.0, 0.0, 1.0)), NH.clone().add(V(0.9, -0.02, 0.85)), MH.clone().add(V(0, -0.5, 0)), MH.clone().add(V(0, -0.5, 0)), 30, u); studio.dofAmt = 1; }
        else if (sh.id === 'girlAsk') { studio.setCamera({ pos: NH.clone().add(V(0.75, -0.25, -2.4)).toArray(), target: MH.clone().add(V(0.3, -0.55, 0)).toArray(), fov: 34, roll: -0.6 }); studio.dofAmt = 0.7; }   // he walks toward us past the girls
        else if (sh.id === 'nod') { studio.setCamera({ pos: NH.clone().add(V(0.15, -0.35, 3.0)).toArray(), target: NH.clone().add(V(-0.25, -0.55, 0)).toArray(), fov: 32, roll: 0.5 }); studio.dofAmt = 0.55; }
        else if (sh.id === 'cousin') {   // backing up ahead of Nick: him soft + awkward in the foreground, the friend sharp behind him, pointing after him
          const cp = NH.clone().add(V(1.35, -0.2, 3.9)); studio.setCamera({ pos: cp.toArray(), target: FH.clone().add(V(0, -0.45, 0)).toArray(), fov: 36, roll: 0.8 }); studio.dofAmt = 0.6;
        }
        else if (sh.id === 'labP') ots(studio, mia, friend, u, { side: 1, wide: 1.9 });
        else if (sh.id === 'assigned') { const a = head(friend), b = head(mia), d = b.clone().sub(a).setY(0).normalize(), sd = V(d.z, 0, -d.x);   /* high over Mia's head onto the speaking friend's face */
          camMove(studio, b.clone().addScaledVector(d, 1.9).addScaledVector(sd, 1.35).add(V(0, 1.6, 0)), b.clone().addScaledVector(d, 1.7).addScaledVector(sd, 1.25).add(V(0, 1.55, 0)), a.clone().add(V(0, -0.4, 0)), a.clone().add(V(0, -0.4, 0)), 34, u); }
        else if (sh.id === 'deflate') { camMove(studio, NH.clone().add(V(-2.6, -0.4, 1.9)), NH.clone().add(V(-1.9, -0.38, 1.4)), NH.clone().add(V(0, -0.5, 0)), NH.clone().add(V(0, -0.45, 0)), 30, u, { ease: (x) => 0.25 * x + 0.75 * x * x * x }); }   // the "Ryan push"
      }
    }
    X.exHall.update(t, dt); sets.hall.crowd?.update?.(t);
    if (t >= SH.girlAsk.t0 - 0.3) for (const w of X.exHall.walkers) for (const c of w.members) c.root.visible = false;   // keep his lane clear
  }

  // ================================================================ CAFETERIA
  if (set === 'cafe') {
    if (['cafeEnt', 'cafeWide', 'aside', 'asideB'].includes(sh.id)) {   // she walks the aisle between the tables; two students with trays step aside
      const x = CAFE - 15.4 + (t - SH.cafeEnt.t0) * 1.7; standAt(mia, x, 6.0, PI / 2); show(mia); motion(mia).walk(1.25); face(mia, 'g_smile');   /* she enters through the double doors */
      // they walk up the aisle toward her with trays; when she's close they hurry sideways into the gap between the tables
      // (x = CAFE - 4.5, the cross-aisle - nobody is seated there), turn back to the aisle and stare as she passes
      const side = (c, x0, s, d) => {
        const tA = W('P05', 'move') - 0.4 + d, k = sm((t - tA) / 0.65);
        const xw = CAFE + x0 - 0.45 * (Math.min(t, tA) - SH.cafeEnt.t0);
        const px = xw + (CAFE - 4.5 + s * 0.15 - xw) * k, pz = 6.0 + s * 0.45 + s * 1.75 * k;
        const ry = -PI / 2 + (s > 0 ? -PI / 2 : PI / 2) * sm(k * 1.25);
        standAt(c, px, pz, ry); motion(c).walk(k > 0.02 && k < 0.92 ? 1.5 : t < tA ? 0.55 : 0);
        const girl = c === X.asideA; face(c, k > 0.15 ? (girl ? 'g_starry' : 'm_stunned') : (girl ? 'g_smile' : 'm_neutral'));
        motion(c).lookAt(k > 0.15 ? head(mia) : null);
      };
      side(X.asideA, -3.4, 1, 0); side(X.asideB, -2.0, -1, 0.5);
      const h = head(mia);
      if (sh.id === 'cafeEnt') camMove(studio, V(CAFE - 10.3, 1.35, 6.25), V(CAFE - 11.0, 1.45, 6.15), h.clone().add(V(0, -0.2, 0)), h.clone().add(V(0, -0.1, 0)), 40, u, { roll0: 2.5, roll1: 1.2 });   /* low, facing the doors: she steps out of the bright corridor, backlit */
      else if (sh.id === 'cafeWide') camMove(studio, V(CAFE + 12.2, 4.9, 10.4), V(CAFE + 11.2, 4.6, 9.8), V(CAFE - 6, 1.4, 4.8), V(CAFE - 7.5, 1.7, 5.2), 46, u, { roll0: -3, roll1: -1.5 });   /* high wide crane from the window corner: the whole sunlit hall turns to look */
      else if (sh.id === 'aside') camMove(studio, V(x + 4.6, 1.55, 6.35), V(x + 3.8, 1.5, 6.3), h.clone().add(V(0, -0.35, 0)), h.clone().add(V(0, -0.3, 0)), 38, u, { roll0: -1.5, roll1: -0.5 });   /* low tracking in front of her: the two with trays scramble aside */
      else camMove(studio, V(x - 4.8, 3.7, 6.0), V(x - 4.2, 3.6, 6.0), V(x + 7, 1.6, 6.0), V(x + 7.5, 1.6, 6.0), 42, u, { roll0: 2, roll1: 0.8 });   /* reverse over her shoulder: the room staring, the two pressed against the tables */
    } else {   // fries: side by side at table 4, she slides her fries over
      sitAt(nick, CAFE, 0.95, 1.35, 0); sitAt(mia, CAFE + 1.35, 0.95, 1.35, 0); show(nick, mia);
      const k = sm((t - sh.t0 - 0.5) / 0.7); X.fries.position.set(CAFE + 1.1 - k * 0.85, 1.81, 2.35);
      handsTo(nick, { ...POSES.sit, spine: [5, 0, 0] }, { L: V(CAFE + 0.3, 1.82, 2.15), R: V(CAFE - 0.35, 1.82, 2.2) });
      handsTo(mia, { ...POSES.sit, spine: [5, 0, 0] }, { R: X.fries.position.clone().add(V(0.12, 0.08, -0.06)), L: V(CAFE + 1.65, 1.82, 2.15) }); X.fries.glow.material.opacity = k * (0.55 + 0.15 * Math.sin(t * 5));
      motion(mia).lookAt(head(nick)); motion(nick).lookAt(k > 0.5 ? X.fries.position.clone() : head(mia)); face(mia, 'g_smile'); face(nick, k > 0.5 ? 'm_starry' : 'm_awkward');
      const m = X.fries.position.clone(); camMove(studio, V(CAFE - 2.2, 3.5, 4.4), V(CAFE - 1.9, 3.4, 4.1), V(CAFE + 0.7, 2.25, 1.6), m.clone().lerp(V(CAFE + 0.7, 2.25, 1.6), 0.5), 32, u);
    }
    sets.cafe.crowd?.update?.(t); X.exCafe.update(t, dt); X.exCafe.cull?.(studio.camera);
  }

  // ================================================================ LAB
  if (set === 'lab') {
    sitAt(nick, LAB - 0.9, 1.25, -0.65, 0); sitAt(mia, LAB + 0.9, 1.25, -0.65, 0); show(nick, mia);
    const TOP = 1.86, joke = sh.id === 'laugh', jk = joke ? t - sh.t0 : -1;
    // ---- Mia: left hand on the microscope's focus knob, right hand writing; eyes on her work, bent in to the eyepiece now and then
    const scopeT = (Math.sin(t * 0.7) + 1) / 2, eyepiece = scopeT > 0.55 && !joke;
    const mBase = { ...POSES.sit, spine: [8, 0, 0], chest: [eyepiece ? 16 : 8, 0, 0] };
    const write = V(LAB + 0.52 + 0.05 * Math.sin(t * 6.5), TOP + 0.02 + 0.015 * Math.abs(Math.sin(t * 13)), 0.02 + 0.03 * Math.sin(t * 2.3));
    handsTo(mia, mBase, { L: V(LAB + 1.08, TOP + 0.3 + 0.02 * Math.sin(t * 3), 0.18), R: joke && jk > 0.6 ? V(LAB + 0.7, TOP + 0.55, -0.05) : write });   // laughing: hand comes up toward her mouth
    motion(mia).lookAt(joke && jk > 0.45 ? head(nick) : eyepiece ? V(LAB + 1.2, 2.55, 0.32) : V(LAB + 0.5, TOP, 0.05));
    face(mia, joke ? (jk < 0.45 ? 'g_neutral' : jk < 2.0 ? 'g_xd' : 'g_smile') : 'g_thinking');
    // ---- Nick: forearms on the bench, fiddling with his pen; side-glances at her, looks away fast; mouth opens... nothing comes out
    const cyc = (t * 0.45) % 1, glance = !joke && cyc > 0.55 && cyc < 0.78, almost = !joke && cyc > 0.62 && cyc < 0.72;
    const tap = 0.03 * Math.abs(Math.sin(t * 9)), spin = 0.05 * Math.sin(t * 4.2);
    const nBase = { ...POSES.sit, spine: [6, 0, 0], chest: [6, 0, glance ? -3 : 0] };
    let R = V(LAB - 1.05 + spin, TOP + 0.04 + tap, 0.05), Lh = V(LAB - 0.62, TOP + 0.03, 0.12);
    if (joke && jk > 0.15 && jk < 1.5) { const e = Math.sin(clamp((jk - 0.15) / 1.35) * PI); R = R.clone().lerp(V(LAB - 0.75, TOP + 0.6, -0.1), e); }   // the joke: one hand comes up, palm open, and back down
    handsTo(nick, nBase, { L: Lh, R });
    if (almost) nick.lipSync = 0.2 + 0.15 * Math.sin(t * 10);
    if (joke && jk > 0.15 && jk < 1.3) nick.lipSync = Math.max(0, Math.sin(t * 11)) * 0.6;
    motion(nick).lookAt(glance || (joke && jk < 2.6) ? head(mia) : V(LAB - 0.9, TOP, 0.2));
    face(nick, joke ? (jk < 1.4 ? 'm_happy' : 'm_bashful') : glance ? 'm_bashful' : sh.id === 'andYou' ? 'm_awkward' : 'm_nervous');
    const NH = head(nick), MH = head(mia), mid = NH.clone().lerp(MH, 0.5);
    if (sh.id === 'andYou') camMove(studio, NH.clone().add(V(0.6, -0.35, 3.2)), NH.clone().add(V(0.45, -0.38, 2.6)), NH.clone().add(V(0, -0.45, 0)), NH.clone().add(V(0, -0.42, 0)), 30, u, { roll0: -2, roll1: -3 });
    else if (sh.id === 'lab2') camMove(studio, mid.clone().add(V(0.2, 0.1, 5.0)), mid.clone().add(V(0.15, 0.2, 5.8)), mid.clone().add(V(0, -0.8, 0)), mid.clone().add(V(0, -0.8, 0)), 34, u, { ease: sm });   // dolly out: reveal
    else if (sh.id === 'labPush') { camMove(studio, NH.clone().add(V(-1.6, -0.4, 3.4)), NH.clone().add(V(-1.2, -0.42, 2.9)), mid.clone().add(V(0, -0.75, 0)), mid.clone().add(V(0.1, -0.75, 0)), 32, u, { ease: sm }); studio.dofAmt = 0.3; }   // past him to her: his glances
    else single(studio, mia, nick, u, { side: -1, dist: 3.4 });
    X.labCrowd.update(t);
  }

  // ================================================================ DORM
  if (set === 'dorm') {
    const D = sets.dorm;
    if (sh.loc === 'dormE') {   // dusk: sitting on the edge of his bed, texting
      sitAt(nick, DORM - 1.5, 0.76, -3.4, PI / 2); show(nick); M.nick.pose({ ...POSES.sit }); X.nickPhone.visible = true; X.nickPhone.mode = 'text'; X.nickPhone.update(t, dt); face(nick, 'm_hopeful' in {} ? 'm_hopeful' : 'm_smile');
      D.setLamp(1); const NH = head(nick); camMove(studio, NH.clone().add(V(2.8, -0.4, 1.4)), NH.clone().add(V(2.5, -0.42, 1.2)), NH.clone().add(V(0, -0.7, 0)), NH.clone().add(V(0, -0.68, 0)), 34, u);
    } else {   // night: lying in bed, dreamy, staring at the ceiling
      const Lg = nick.p.thigh + nick.p.shin + nick.p.ankleH, H = V(DORM - 2.4, 0.95, -3.95 + 2.05 - Lg);
      nick.root.position.set(H.x, H.y, H.z + Lg); nick.rootY = H.y; nick.root.rotation.set(-PI / 2, 0, 0); show(nick); M.nick.pose('lieRest'); face(nick, 'm_dreamy');
      D.setLamp(0); const NH = head(nick); camMove(studio, NH.clone().add(V(0.9, 2.4, 0.9)), NH.clone().add(V(0.7, 2.0, 0.75)), NH.clone().add(V(0, 0, 0.1)), NH.clone().add(V(0, 0, 0.1)), 34, u, { roll0: 3, roll1: 1 });
    }
    D.clock.set(sh.loc === 'dormE' ? '7:42' : '1:13'); D.update?.(t);
  }

  // ================================================================ CAMPUS
  if (set === 'camp') {
    if (sh.id === 'est') {   // establishing: the university, students crossing the quad, Mia small on the walk
      standAt(mia, CAMP + 0.4, 2 + (t - sh.t0) * 1.1, 0); show(mia); motion(mia).walk(1.1); face(mia, 'g_smile');
      camMove(studio, V(CAMP + 3, 4.2, 26), V(CAMP + 2.4, 3.8, 23.5), V(CAMP, 4.5, -4), V(CAMP, 4.2, -2), 42, u, { ease: sm });
    } else if (sh.id === 'lastMonth' || sh.id === 'nickConf' || sh.id === 'pottery' || sh.id === 'great' || sh.id === 'theoReveal') {
      const MP = V(CAMP + 0.8, 0, 4.0), NP = V(CAMP - 0.6, 0, 4.0);
      standAt(mia, MP.x, MP.z, faceTo(MP, NP)); standAt(nick, NP.x, NP.z, faceTo(NP, MP)); standAt(theo, CAMP - 4.6, 13.7, faceTo(V(CAMP - 4.6, 0, 13.7), NP)); motion(theo).handsFree = false; show(mia, nick, theo);
      M.mia.pose(sh.id === 'pottery' ? { ...ACT.stand, shoulder_R: [-70, 0, -10], elbow_R: [-60, 0, 0] } : 'relaxed'); X.pot.visible = sh.id === 'pottery' || sh.id === 'great';
      M.nick.pose(sh.id === 'great' ? { ...ACT.stand, shoulder_R: [-60, 0, -14], elbow_R: [-90, 0, 0] } : sh.id === 'nickConf' ? 'handsFront' : 'stand');
      M.theo.pose({ ...ACT.stand, spine: [16, 0, 14], chest: [8, 0, 6], shoulder_L: [-28, 0, 10], elbow_L: [-72, 0, 0] }); X.chips.visible = true;
      talk('mia', mia); talk('nick', nick); cheat(mia, nick); cheat(nick, mia); motion(theo).lookAt(head(nick));
      face(mia, sh.id === 'pottery' ? 'g_starry' : sh.id === 'great' ? 'g_happy' : 'g_smile');
      face(nick, sh.id === 'nickConf' ? 'm_nervous' : sh.id === 'pottery' ? 'm_lidNervous' : sh.id === 'great' ? 'm_lidFlat' : 'm_lidNeutral'); face(theo, 'm_suspicious');
      const MH = head(mia), NH = head(nick);
      if (sh.id === 'lastMonth') twoShot(studio, nick, mia, u, { dist: 7.2, side: -1, fov: 34 });
      else if (sh.id === 'nickConf') single(studio, nick, mia, u, { side: -1 });
      else if (sh.id === 'pottery') ots(studio, mia, nick, u, { side: 1 });
      else if (sh.id === 'great') single(studio, nick, mia, u, { side: -1, dist: 3.6 });
      else { const TH = head(theo); camMove(studio, TH.clone().add(V(3.0, -0.45, -1.4)), TH.clone().add(V(6.2, 0.2, -2.4)), TH.clone().add(V(0, -0.6, 0)), TH.clone().lerp(MH, 0.35).add(V(0, -0.9, 0)), 34, u, { ease: sm }); }   // reveal: pull back from Theo in the bush to the two of them
    } else {   // the bench: Theo + Nick sitting
      const B = X.bench.position;
      sitAt(theo, B.x - 0.65, 0.95, B.z - 0.05, PI); sitAt(nick, B.x + 0.65, 0.95, B.z - 0.05, PI); show(theo, nick); motion(theo).handsFree = false;
      handsTo(theo, { ...POSES.sit }, { L: kneeTop(theo, 'L').add(V(0.04, 0.12, 0.02)), R: kneeTop(theo, 'R') });   /* chips resting in his lap - no hovering hand */ handsTo(nick, { ...POSES.sit }, { L: kneeTop(nick, 'L'), R: kneeTop(nick, 'R') }); X.chips.visible = true;
      talk('theo', theo); talk('nick', nick); cheat(theo, nick, 0.3); cheat(nick, theo, 0.3);
      face(theo, speaker === 'theo' ? (sh.id === 'theo2' ? 'm_smug' : 'm_suspicious') : 'm_neutral'); face(nick, sh.id === 'nick2' ? 'm_annoyed' : sh.id === 'button' ? 'm_lidFlat' : 'm_lidNeutral');
      if (sh.id === 'theo1') single(studio, theo, nick, u, { side: -1, dist: 5.2, fov: 32, aim: -0.75 });
      else if (sh.id === 'nick2') single(studio, nick, theo, u, { side: 1, dist: 5.2, fov: 32, aim: -0.75 });
      else if (sh.id === 'theo2') single(studio, theo, nick, u, { side: -1, dist: 4.4, fov: 32, aim: -0.7 });
      else { const m = head(theo).lerp(head(nick), 0.5); camMove(studio, m.clone().add(V(0.2, -0.6, -7.4)), m.clone().add(V(0.15, -0.62, -6.6)), m.clone().add(V(0, -1.0, 0)), m.clone().add(V(0, -1.0, 0)), 34, u); if (u > 0.4) motion(nick).lookAt(studio.camera.position.clone()); }
    }
    X.exCamp.update(t, dt); sets.camp.anims?.forEach?.((f) => f(t));
  }

  // ================= transitions, overlays, captions
  const fu = studio.final?.uniforms; let whip = 0;
  if (WHIPS.has(sh.id) && t - sh.t0 < 0.14) whip = (1 - (t - sh.t0) / 0.14) * 0.18;
  const nx = SHOTS[SHOTS.indexOf(sh) + 1]; if (nx && WHIPS.has(nx.id) && sh.t1 - t < 0.1) whip = -(1 - (sh.t1 - t) / 0.1) * 0.18;
  if (fu) { if (fu.uWhip) fu.uWhip.value = whip; if (fu.uGlitch) fu.uGlitch.value = 0; if (fu.uLid) fu.uLid.value = 0; fu.uFade.value = 0; fu.uRewind.value = 0; if (fu.uGrain) fu.uGrain.value = 0; }
  drawOverlay(X.ov, sh, t);
  let txt = '', dlg = false; for (const l of TM.lines) for (const c of l.chunks) if (t >= c.start && t < c.end + 0.12) { txt = c.text; dlg = !!SPEAK[l.id]; }
  txt = txt.replace(/["“”]/g, '').trim(); X.cap.textContent = txt && dlg ? '“' + txt + '”' : txt;   // spoken dialogue in quotes
  if (X.skyMode) X.sky.update(studio.camera, t);
  coverSplits(studio, sh, t, SPLITS, cast);
  applyBeats(t, BEATS, cast);   /* 2026-11-30: word-timed acting gestures (fx/beats.js) */
  frameGuard(studio);   /* 2026-11-30: reference framing - no extras crowding/blocking the face, heads never cut at the top */
  impactFx(studio, t, IMPACTS, cast);   /* 2026-11-30: impact frames + 2D emanata (fx/impact.js) */
  for (let k = 0; k < (a.warm || 1); k++) studio.render(k ? 0 : dt);
}
