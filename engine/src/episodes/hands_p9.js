// PART 9 - "Over the next few days, Ava went to war." -> "THERE IS NO BRAD"  (2 AM Hands, 2026-11-27)
// Creative direction: a war-movie montage parody. Snare drums, stamped mission cards, deadpan tactics.
//   * WAR ROOM: OPERATION: NATE corkboard, red string, three mission photos. She turns to us and swipes war paint under her eyes.
//   * MISSION 1 - LIBRARY: golden afternoon, sunbeams, banker's lamps. She holds an ice cube to the back of her neck and stares
//     (telephoto across the room). He feels the cold: shiver builds to a full-body spasm, his arm flings the lamp off the table. SHHH!
//   * MISSION 2 - THE PRESENTATION: CONCLUSION slide. Front row: shoe off, foot up on her knee, one finger on her sole, deadpan.
//     He holds it... then wheezes, collapsing over the podium while the slide says "p < 0.05".
//   * MISSION 3 - THE LECTURE: the quietest lecture of the semester (ticking clock, a professor droning about marginal utility).
//     She turns her head, looks right at him, and very, very slowly runs one finger across her collarbone. His pencil snaps.
//     He stands up like a robot ("I need water"), stiff-walks along the row and out the EXIT; she waves bye-bye with her fingers.
//   * OUTSIDE: he's actually at a water fountain, gulping. Tyler's DMs. "is it brad" -> "THERE IS NO BRAD" in a red caps bubble,
//     phone shakes. Final frame: he yells at his phone on the quad... and Brad strolls past behind him, waving, shaker in hand.
// Render: node tools/render_scene.mjs src/episodes/hands_p9.js <out.mp4> --sec 56.01 --fps 24 --look ref
import * as THREE from 'three';
import TM from './hands_p9_timing.js';
import { buildAvaRoom } from '../env/dorm.js';
import { buildWBCampus } from '../env/westbrook_rooms.js';
import { buildLibrary, buildLectureHall, buildRestroom, fountainProp, warBoard } from '../env/hands_campus.js';
import { shakerProp } from '../env/hands_sets.js';
import { Crowd3D } from '../env/crowd3d.js';
import { KIDS } from '../env/westbrook.js';
import { motion, ACT } from '../motion.js';
import { reach, handPos, lookQuat, faceSpot } from '../ik.js';
import { POSES } from '../rig.js';
import { toonMat, toonMesh, canvasTex, rand, resetSeed } from '../toon.js';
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
export const TOTAL = TM.duration + 3.6;   // a silent tail for the mirror gag (no narration)
const AVA = 80, LIB = 900, LEC = 1000, CAMP = 1100, REST = 1300;

const SHOTS = [
  ['W0', 0, 'room'], ['W1', W('V01', 'ava') - 0.1, 'room'],
  ['L0', S0('V02') - 0.1, 'lib'], ['L1', W('V02', 'she') - 0.1, 'lib'], ['L1b', W('V02', 'neck') - 0.1, 'lib'], ['L2', W('V02', 'while') - 0.08, 'lib'],
  ['L3', S0('V03') - 0.1, 'lib'], ['L4', W('V03', 'knocked') - 0.06, 'lib'],
  ['P0', S0('V04') - 0.1, 'pres'], ['P1', W('V04', 'she') - 0.1, 'pres'], ['P1b', W('V04', 'tickled') - 0.1, 'pres'],
  ['P2', S0('V05') - 0.1, 'pres'], ['P3', W('V05', 'conclusion') - 0.1, 'pres'],
  ['Q0', S0('V06') - 0.1, 'lec'], ['Q1', W('V06', 'she') - 0.1, 'lec'], ['Q2', W('V06', 'and', 1) - 0.1, 'lec'], ['Q2b', W('V06', 'collarbone') - 0.15, 'lec'],
  ['Q3', S0('V07') - 0.1, 'lec'], ['Q4', W('V07', 'and') - 0.1, 'lec'],
  ['R0', S0('V08') - 0.1, 'rest'], ['R1', W('V08', 'thirty') - 0.05, 'rest'], ['T1', W('V08', 'bro') - 0.35, 'rest'],
  ['X1', W('V11', 'there') - 0.06, 'rest'], ['X2', W('V11', 'is') - 0.05, 'rest'], ['X3', W('V11', 'no') - 0.05, 'rest'], ['X4', W('V11', 'brad') - 0.05, 'rest'],
  ['G0', E0('V11') + 0.15, 'rest'], ['G1', E0('V11') + 1.0, 'rest'], ['G2', E0('V11') + 2.25, 'rest'], ['G3', E0('V11') + 3.05, 'rest'], ['G4', E0('V11') + 3.85, 'rest'],
].map(([id, t0, loc]) => ({ id, t0: Math.max(0, t0), loc }));
SHOTS.forEach((s, i) => { s.t1 = i + 1 < SHOTS.length ? SHOTS[i + 1].t0 : TOTAL; });
const SETOF = { room: 'avaRm', lib: 'lib', pres: 'lec', lec: 'lec', camp: 'camp', rest: 'rest' };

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
function mcuAt(studio, H, dir, dist, u, { fov = 30, fov1, push = 0.3, low = 0.02, roll0 = 0, roll1 = 0, ease = accel, t = 0, shake = 0, drift = 0.01 } = {}) {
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
const SITLEGS = { hip_L: POSES.sit.hip_L, hip_R: POSES.sit.hip_R, knee_L: POSES.sit.knee_L, knee_R: POSES.sit.knee_R };
function look(studio, amb, ai, hemi, ground, hi, key, ki, rim, ri) {
  studio.ambient.color.set(amb); studio.ambient.intensity = ai;
  if (studio.hemi) { studio.hemi.color.set(hemi); studio.hemi.groundColor.set(ground); studio.hemi.intensity = hi; }
  if (studio.dusk) { studio.dusk.key.color.set(key); studio.dusk.key.intensity = ki; }
  if (studio.rim) { studio.rim.color.set(rim); studio.rim.intensity = ri; }
}
const lookWar = (s) => look(s, '#e2d8ec', 0.6, '#ffe6d0', '#3a2a50', 0.55, '#ffe8d4', 1.1, '#ff5a4a', 1.0);   // night lamp + a red rim: war room
const lookLib = (s) => look(s, '#fff0dc', 0.7, '#ffe6c0', '#6a4a30', 0.6, '#ffe2b8', 1.25, '#ffc070', 1.0);    // golden library afternoon
const lookHall = (s) => look(s, '#f6f4f0', 0.72, '#f6f6ff', '#5a5a78', 0.6, '#fff6ea', 1.25, '#dfe8ff', 0.75);
const lookRest = (s) => look(s, '#f6f8f8', 0.74, '#f2f8f8', '#8a9aa0', 0.6, '#ffffff', 1.2, '#dff4f0', 0.7);   // clean restroom fluorescents
const lookDay = (s) => look(s, '#ffffff', 0.74, '#f2f6ff', '#a89878', 0.62, '#fff0dc', 1.3, '#ffe8c0', 0.7);

function build(studio) {
  studio.clear(); if (studio.bg) studio.bg.visible = false;
  const sets = { avaRm: buildAvaRoom(AVA), lib: buildLibrary(LIB), lec: buildLectureHall(LEC), camp: buildWBCampus(CAMP, { school: 'WESTBROOK UNIVERSITY', motto: 'EST. 1891' }), rest: buildRestroom(REST) };
  for (const k in sets) studio.scene.add(sets[k].root);
  sets.avaRm.root.traverse((o) => { const g = o.geometry?.parameters; if (g && Math.abs((g.width || 0) - 1.75) < 1e-3 && Math.abs((g.height || 0) - 0.22) < 1e-3) o.visible = false; });
  const blue = { hoodie: '#4a6fa8', hoodieDark: '#3a5888', hoodieLine: '#22355a', string: '#e9e9ee', aglet: '#e9e9ee' };
  const nateD = studio.add('mc2NoHat', { id: 'nateD', colors: blue });
  const ava = studio.add('girl', { id: 'avaT', outfit: 'tee', colors: { hair: '#2e2346', top: '#f3a9c4', pants: '#2b3350', skirt: '#2b3350', accent: '#ffffff', shoe: '#ffffff' } });
  const brad = studio.add('jake', { id: 'brad', outfit: 'tee', hair: 'quiff', buildOverride: { T: 1.18, r: 0.58, th: 0.9, sh: 1.0, ua: 0.62, fa: 0.56, armR: 0.21, legR: 0.17, headR: 0.5 }, colors: { top: '#e2342a', pants: '#2b2b33', hair: '#c9a040', shoe: '#ffffff' } });
  for (const s of ['L', 'R']) brad.J['wrist_' + s].scale.setScalar(1.35);
  brad.root.traverse((o) => o.layers.set(1));
  const cast = { nateD, ava, brad };
  for (const c of Object.values(cast)) { c.anim = null; c.autoBlink = false; }
  const M = {}; for (const k in cast) M[k] = motion(cast[k]);
  // war paint: two black stripes under her eyes (shown in the war room only)
  const R = ava.p.headR; const paint = [-1, 1].map((s) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(R * 0.3, R * 0.07), new THREE.MeshBasicMaterial({ color: '#15121c' })); m.position.set(s * R * 0.32, R * 0.92 - R * 0.3, R * 0.97); m.rotation.set(-0.25, s * 0.32, s * -0.12); ava.J.head.add(m); return m; });
  // her right foot: shoe off (white sock) for the presentation; the shoe on the floor next to her
  const sock = toonMat('#f4f4f0'); const shoeR = ava.J.ankle_R.children[ava.J.ankle_R.children.length - 1]; const shoeMats = []; shoeR.traverse((o) => { if (o.isMesh && o.material && !o.userData.outline) shoeMats.push([o, o.material]); });
  const looseShoe = toonMesh(new THREE.SphereGeometry(0.13, 16, 10), toonMat('#ffffff'), { outlineScale: 0.5 }); looseShoe.scale.set(0.8, 0.55, 1.5); studio.scene.add(looseShoe);
  // props
  const board = warBoard(); board.position.set(AVA - 3.6, 3.0, -5.9); studio.scene.add(board);
  const cube = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.09, 0.09), new THREE.MeshBasicMaterial({ color: '#d8f2ff', transparent: true, opacity: 0.75 })); studio.scene.add(cube);
  const drop = new THREE.Mesh(new THREE.SphereGeometry(0.025, 8, 6), new THREE.MeshBasicMaterial({ color: '#bfe6ff', transparent: true, opacity: 0.85 })); studio.scene.add(drop);
  const pencil = new THREE.Group(); const pa = toonMesh(new THREE.CylinderGeometry(0.018, 0.018, 0.2, 8), toonMat('#f2c94c'), { outlineScale: 0.4 }); pa.position.y = 0.1; const pb = pa.clone(); pb.position.y = -0.1; pencil.add(pa, pb); studio.scene.add(pencil); pencil.userData = { a: pa, b: pb };
  const fountain = fountainProp(); fountain.position.set(CAMP + 9.0, 0, -13.75); studio.scene.add(fountain);
  const nPhone = phoneProp(); nPhone.scale.setScalar(1.25); studio.scene.add(nPhone);
  const shaker = shakerProp(); shaker.scale.setScalar(1.3); studio.scene.add(shaker);
  // a professor at the podium (one standing crowd figure), the campus passers-by
  const prof = new Crowd3D([{ key: 'prof', x: -5.5, z: -12 + 3.2, floorY: 0.3, variant: 'elderM', facing: PI + 0.35, expr: 'neutral' }], { posture: 'stand', seed: 9 }); prof.group.position.x = LEC; studio.scene.add(prof.group);
  resetSeed(61); const campKids = [];
  for (const [x, z, f] of [[3.5, -9.5, 1.2], [4.3, -8.6, -1.9], [1.5, -9.0, -1.4], [2.3, -10.0, 1.4], [6.5, -6.0, 0.3]]) campKids.push({ x, z, variant: KIDS[Math.floor(rand() * KIDS.length)], facing: f, expr: 'neutral', chat: true });
  const campCrowd = new Crowd3D(campKids, { posture: 'stand', seed: 62 }); campCrowd.group.position.x = CAMP; studio.scene.add(campCrowd.group);
  campCrowd.motion = (p, t) => { if (!p.walk) return; const d = (p.walk.x0 + t * p.walk.speed) % 22; p.x = p.walk.dir > 0 ? -2 + d : 20 - d; p.z = -4.5 - (p.idx % 2) * 1.2; p.facing = p.walk.dir > 0 ? -PI / 2 : PI / 2; p.walkDist = t * p.walk.speed; };
  const mkSprite = (draw, w = 0.3) => new THREE.Mesh(new THREE.PlaneGeometry(w, w), new THREE.MeshBasicMaterial({ map: canvasTex(128, 128, draw), transparent: true, depthWrite: false }));
  const frost = mkSprite((ctx) => { ctx.strokeStyle = '#bfe6ff'; ctx.lineWidth = 7; ctx.lineCap = 'round'; for (let i = 0; i < 3; i++) { ctx.beginPath(); ctx.moveTo(20 + i * 40, 30); ctx.lineTo(30 + i * 40, 60); ctx.lineTo(20 + i * 40, 90); ctx.stroke(); } }, 0.5); studio.scene.add(frost);
  const sweat = mkSprite((ctx) => { ctx.fillStyle = '#bfe6ff'; ctx.strokeStyle = '#1b2142'; ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(64, 14); ctx.quadraticCurveTo(100, 70, 88, 92); ctx.arc(64, 88, 24, 0.2, PI - 0.2); ctx.quadraticCurveTo(28, 70, 64, 14); ctx.fill(); ctx.stroke(); }, 0.16); studio.scene.add(sweat);
  const tears = [0, 1].map(() => { const m = mkSprite((ctx) => { ctx.fillStyle = '#9fd8ff'; ctx.beginPath(); ctx.ellipse(64, 64, 22, 34, 0, 0, 7); ctx.fill(); }, 0.12); studio.scene.add(m); return m; });
  const ui = makeHandsUI();
  let cap = document.getElementById('cap'); if (!cap) { cap = document.createElement('div'); cap.id = 'cap'; document.body.appendChild(cap); }
  cap.style.cssText = 'position:fixed;left:0;right:0;bottom:7%;text-align:center;z-index:200;font:700 5.2vh Fredoka,sans-serif;color:#fff;-webkit-text-stroke:0.9vh #11142a;paint-order:stroke fill;letter-spacing:0.02em';
  shaker.traverse((o) => o.layers.set(1));
  X = { studio, sets, cast, M, paint, sock, shoeMats, looseShoe, board, cube, drop, pencil, fountain, nPhone, shaker, prof, campCrowd, frost, sweat, tears, ui, cap, last: 0, expr: {}, ik: {} };
  for (const k in M) M[k].update(1 / 24);
}

export default async function (studio, a = {}) {
  const t = a.t || 0;
  if (!X || (a.frame === 0 && X.last > t)) build(studio);
  const dt = Math.max(0, Math.min(0.1, t - X.last)) || 1 / 24; X.last = t;
  const { sets, cast, M, ui } = X;
  const { nateD, ava, brad } = cast; const mN = M.nateD, mA = M.ava, mB = M.brad;
  const sh = SHOTS.find((s) => t < s.t1) || SHOTS[SHOTS.length - 1], u = clamp((t - sh.t0) / (sh.t1 - sh.t0)), k = t - sh.t0;
  const loc = sh.loc, set = SETOF[loc];
  for (const n in sets) sets[n].root.visible = n === set;
  nateD.root.visible = loc !== 'room'; ava.root.visible = loc !== 'camp' && loc !== 'rest'; brad.root.visible = false;
  X.board.visible = loc === 'room'; X.prof.group.visible = loc === 'lec'; X.campCrowd.group.visible = loc === 'camp'; X.fountain.visible = loc === 'camp';
  for (const o of [X.cube, X.drop, X.pencil, X.nPhone, X.shaker, X.frost, X.sweat, X.looseShoe, ...X.tears]) o.visible = false;
  X.paint.forEach((p) => { p.visible = loc === 'room' && t >= W('V01', 'war') + 0.05; });
  const sockOn = loc === 'pres'; X.shoeMats.forEach(([o, m]) => { o.material = sockOn ? X.sock : m; });
  for (const c of Object.values(cast)) { c.lipSync = null; c.motion.talk(0); c.motion.lookAt(null); c.motion.breath = 1; c.motion.breathRate = 1; c.motion.walk(0); }
  ui.hide();
  const fu = studio.final?.uniforms; if (fu) { if (fu.uWhip) fu.uWhip.value = 0; if (fu.uFlash) fu.uFlash.value = 0; }
  const bill = (o) => o.quaternion.copy(studio.camera.quaternion);
  let NH = V(), AH = V();
  const missionCard = (n, title, t0) => { const q = t - t0; if (q >= 0 && q < 1.7) ui.mission(q, n, title, { out: 1 - sm((q - 1.4) / 0.3) }); };

  // =============================================================== WAR ROOM (Ava's room, night)
  if (loc === 'room') {
    lookWar(studio); sets.avaRm.lamp.setOn(0.6);
    const tTurn = W('V01', 'ava') - 0.05, turn = sm((t - tTurn) / 0.45);
    standAt(ava, AVA - 3.6, 0, -3.7 + turn * 0.25, PI * (1 - turn) + 0.15 * turn);
    mA.pose({ ...ACT.stand, ...(turn < 0.5 ? { shoulder_R: [-110, 0, -10], elbow_R: [-30, 0, 0] } : {}) });   // a finger on the board... then she turns
    AH = head(ava);
    const tW = W('V01', 'war');
    if (within(t, tW - 0.35, tW + 0.35)) { const q = sm((t - tW + 0.35) / 0.5); const ey = faceSpot(ava, 'eyes'); const g = ikArms(ava, 'paint', { L: ey.clone().add(V(0.28 - q * 0.12, -0.16, 0.25)), R: ey.clone().add(V(-0.28 + q * 0.12, -0.16, 0.25)) }, { elbowDown: false }); hold(mA, g); }   // swipe the war paint
    else if (t >= tW + 0.35) mA.pose({ ...ACT.stand, ...ACT.crossArms, head: [-6, 0, 4] });
    mA.lookAt(turn > 0.5 ? studio.camera.position.clone() : V(AVA - 3.6, 3.0, -5.9));
    face(ava, t < tTurn ? 'g_determined' : t < tW + 0.3 ? 'g_determined' : 'g_evil');
  }
  // =============================================================== LIBRARY (mission 1)
  if (loc === 'lib') {
    lookLib(studio); missionCard('MISSION 1', 'THE LIBRARY', S0('V02') - 0.1);
    const NS = sets.lib.marks.nate.p, AS = sets.lib.marks.ava.p;
    sitAt(nateD, NS.x, 0.95, NS.z, 0); sitAt(ava, AS.x, 0.95, AS.z, PI);
    NH = head(nateD); AH = head(ava);
    // Ava: elbow on the table, the ice cube held to the back of her neck, eyes locked on him
    mA.pose(SITP({ spine: [6, 0, 0], head: [-4, 0, -6] }));
    const neckBack = jp(ava, 'neck').add(V(0.12, 0.08, 0.2));   // she faces -z: behind her is +z
    const g = ikArms(ava, 'ice', { L: neckBack }, { elbowDown: false }); hold(mA, g);
    X.cube.visible = true; X.cube.position.copy(handPos(ava, 'L')).add(V(-0.02, 0.04, -0.02)); X.cube.rotation.set(t * 0.3, 0.4, 0.2);
    if (sh.id === 'L1b') { const q = (k * 0.9) % 1; X.drop.visible = true; X.drop.position.copy(X.cube.position).add(V(0, -0.08 - q * 0.35, -0.02)); }
    mA.lookAt(NH.clone().add(V(0, -0.2, 0))); face(ava, sh.id === 'L1b' ? 'g_dreamy' : 'g_sly');
    if (within(t, S0('V03') - 0.2, TOTAL)) face(ava, 'g_smug');
    // Nate: reading, hands on the book; then the cold: a shiver that builds into a spasm and flings his arm into the lamp
    const tS = W('V03', 'shivered'), tK = W('V03', 'knocked');
    mN.pose(SITP({ spine: [16, 0, 0], chest: [8, 0, 0], head: [22, 0, 0] }));
    const book = V(NS.x + 0.05, 1.72, NS.z + 0.65);
    let fling = 0;
    if (t >= tK - 0.12) fling = sm((t - tK + 0.12) / 0.16) * (1 - sm((t - tK - 0.7) / 0.5));
    if (fling < 0.02) hold(mN, ikArms(nateD, 'read', { L: book.clone().add(V(0.25, 0, 0)), R: book.clone().add(V(-0.25, 0, 0)) }));
    else mN.gesture({ shoulder_L: [-60 * fling, 0, 70 * fling], elbow_L: [-10, 0, 0], shoulder_R: [-40 * fling, 0, -60 * fling], spine: [-8 * fling, 0, 0], head: [-10 * fling, 0, 0] }, { hold: 1 / 24 * 1.5 });
    const shiv = within(t, tS - 0.1, tK + 1.2) ? Math.min(1, (t - tS + 0.1) / 0.8) : 0;
    if (shiv > 0) { mN.gesture({ chest: [Math.sin(t * 44) * 5 * shiv, Math.sin(t * 38) * 6 * shiv, 0], head: [Math.sin(t * 52) * 5 * shiv, 0, Math.sin(t * 47) * 4 * shiv] }, { hold: 1 / 24 * 1.5 }); mN.breath = 3; mN.breathRate = 8; }
    if (t < S0('V03') + 0.2) mN.lookAt(book.clone().add(V(0, -0.3, 0))); else mN.lookAt(AH);
    face(nateD, t < S0('V03') ? 'm_content' : t < tS ? 'm_surprised' : t < tK ? 'm_scared' : t < tK + 0.8 ? 'm_shocked' : 'm_awkward');
    if (shiv > 0 && t < tK) { X.frost.visible = true; X.frost.position.copy(NH).add(V(0.55, -0.4, 0.1)); bill(X.frost); X.frost.material.opacity = 0.5 + 0.5 * Math.sin(t * 20); }
    // the lamp goes over: tips off the table edge and lands on the floor
    const L = sets.lib.nateLamp, body = L.userData.body; const lf = t >= tK ? sm((t - tK) / 0.55) : 0;
    body.position.set(0.5 * lf, -1.6 * Math.pow(lf, 2) * (lf > 0.35 ? 1 : 0.3), 0.6 * lf); body.rotation.set(lf * 1.2, 0, -lf * 1.3);
    if (lf >= 1) { body.position.set(0.55, -1.55, 0.95); body.rotation.set(PI / 2, 0, -1.3); }
    if (sh.id === 'L4' && t > tK + 0.9) ui.mark('SHHH!', t - tK - 0.9, 104, 8);
  }
  // =============================================================== LECTURE HALL: the presentation (mission 2) and the quiet lecture (mission 3)
  if (loc === 'pres' || loc === 'lec') {
    lookHall(studio); const L = sets.lec; L.setSlide(loc === 'pres' ? 'pres' : 'lecture');
    if (loc === 'pres') {
      missionCard('MISSION 2', 'THE PRESENTATION', S0('V04') - 0.1);
      const P = L.marks.presenter.p, A = L.marks.avaFront.p;
      standAt(nateD, P.x, 0.3, P.z, 0.15); sitAt(ava, A.x, A.y + 0.95, A.z, PI);
      NH = head(nateD); AH = head(ava);
      // Ava: legs crossed, sock foot up on her knee, one finger tracing the sole. Deadpan eye contact.
      const tTick = W('V04', 'tickled') - 0.3;
      mA.pose(SITP({ hip_R: [-96, -50, 34], knee_R: [100, 0, 0], spine: [12, 0, 0] }));
      const foot = jp(ava, 'ankle_R').add(V(0.0, -0.08, -0.06));
      if (t >= W('V04', 'sat')) { const wig = t >= tTick ? Math.sin(t * 5) * 0.05 : 0; hold(mA, ikArms(ava, 'tickle', { L: foot.clone().add(V(-0.06 + wig, -0.04, 0.02)) })); }
      X.looseShoe.visible = true; X.looseShoe.position.set(A.x - 0.35, A.y + 0.07, A.z - 0.55); X.looseShoe.rotation.set(0, 0.7, 0);
      mA.lookAt(NH); face(ava, t < W('V04', 'slowly') ? 'g_smug' : t < S0('V05') ? 'g_deadpan' : 'g_evilSweet');
      // Nate: presenting with a clicker hand... the composure cracks... wheezing, doubled over
      const tWz = W('V05', 'wheezing') - 0.1;
      mN.pose({ ...ACT.stand, ...ACT.explain }); mN.lookAt(t < W('V04', 'she') ? V(LEC, 2.2, 6) : AH);
      talkIf(nateD, mN, [[S0('V04') - 0.1, W('V04', 'she') - 0.2]], 0.3, 0.6);   // presenting (we hear the narration, he mouths along)
      if (t >= W('V04', 'tickled')) mN.gesture({ head: [Math.sin(t * 30) * 2, 0, 0] }, { hold: 1 / 24 * 1.5 });   // lips trembling
      if (t >= tWz) { const q = sm((t - tWz) / 0.4); mN.pose({ ...ACT.stand, spine: [18 * q, 0, 0], chest: [8 * q, 0, 0], head: [-10, 0, 0], shoulder_L: [-50, 0, -10], shoulder_R: [-60, 0, 10], elbow_L: [-80, 0, 0], elbow_R: [-90, 0, 0] }); mN.breath = 4; mN.breathRate = 9; nateD.lipSync = 0.4 + 0.4 * Math.abs(Math.sin(t * 18)); }
      face(nateD, t < W('V04', 'she') ? 'm_proud' : t < W('V04', 'tickled') ? 'm_suspicious' : t < tWz ? 'm_nervous' : 'm_laughCry');
      if (t >= tWz) X.tears.forEach((tr, i) => { const q = ((t - tWz) * 1.6 + i * 0.5) % 1; tr.visible = true; tr.position.copy(faceSpot(nateD, 'eyes')).add(V(i ? -0.22 : 0.22, -0.05 - q * 0.25, 0.25)); bill(tr); });
    } else {
      missionCard('MISSION 3', 'THE LECTURE', S0('V06') - 0.1);
      const N0 = L.marks.nateLec.p, A = L.marks.avaLec.p;
      const tUp = W('V07', 'stood') - 0.05, tGo = W('V07', 'and') - 0.05;
      sitAt(ava, A.x, A.y + 0.95, A.z, PI);
      if (t < tUp) { sitAt(nateD, N0.x, N0.y + 0.95, N0.z, PI); mN.pose(SITP({ spine: [12, 0, 0], head: [14, 0, 0] })); }
      else if (t < tGo) { const q = sm((t - tUp) / 0.18); if (q < 1) sitAt(nateD, N0.x, N0.y + 0.95 + q * 0.6, N0.z, PI); else standAt(nateD, N0.x, N0.y, N0.z + 0.1, PI); mN.pose({ ...ACT.stand, spine: [-4, 0, 0] }); }   // shoots up, rigid
      else { const d = (t - tGo) * 1.6, path = Math.min(d, 6.0); const x = N0.x + path; standAt(nateD, x, N0.y, N0.z + 0.1, PI / 2); if (path < 6.0) mN.walk(1.25); mN.pose({ ...ACT.stand, spine: [-6, 0, 0], shoulder_L: [0, 0, 8], shoulder_R: [0, 0, -8] }); }   // stiff speed-walk along the row
      NH = head(nateD); AH = head(ava);
      // Ava: taking notes... turns her head, looks right at him; a finger slowly across her collarbone
      const tLook = W('V06', 'looked') - 0.1, tRun = W('V06', 'ran') - 0.15;
      mA.pose(SITP({ spine: [10, 0, 0], head: [8, 0, 0] }));
      if (t < tRun) hold(mA, ikArms(ava, 'notes', { R: V(A.x + 0.1, A.y + 1.68, A.z - 0.6) }));
      else { const q = sm((t - tRun) / (E0('V06') - tRun + 0.3)); const cL = jp(ava, 'shoulder_L').lerp(jp(ava, 'neck'), 0.6), cR = jp(ava, 'shoulder_R').lerp(jp(ava, 'neck'), 0.6); const pt = cL.clone().lerp(cR, q).add(V(0, 0.02, -0.17)); hold(mA, ikArms(ava, 'collar', { R: pt }, { elbowDown: true })); }
      const lookK = sm((t - tLook) / 0.9);
      mA.lookAt(lookK > 0.05 ? AH.clone().add(V(-0.3, -0.5, -1.5)).lerp(NH.clone().add(V(0, 0, -2.4)), lookK) : V(A.x, A.y + 1.6, A.z - 0.6));
      face(ava, t < tLook ? 'g_neutral' : t < tRun ? 'g_sly' : t < E0('V06') + 0.3 ? 'g_dreamy' : t < tGo ? 'g_smug' : 'g_giggle');
      if (t >= tGo + 0.3) { mA.lookAt(NH); hold(mA, { shoulder_R: [-60, 0, -20], elbow_R: [-100 + Math.sin(t * 14) * 15, 0, 0] }); }   // bye-bye fingers
      // Nate: notes -> frozen -> pencil snaps -> robot exit
      if (t < tUp) { hold(mN, ikArms(nateD, 'pen', { R: V(N0.x - 0.1, N0.y + 1.7, N0.z - 0.6).add(V(Math.sin(t * 9) * 0.03 * (t < tLook ? 1 : 0), 0, 0)) })); X.pencil.visible = true; X.pencil.position.copy(handPos(nateD, 'R')).add(V(0, 0.05, 0)); const snap = t >= W('V06', 'collarbone') ? sm((t - W('V06', 'collarbone')) / 0.08) : 0; X.pencil.userData.a.rotation.z = snap * 0.9; X.pencil.userData.b.rotation.z = -snap * 0.9; X.pencil.rotation.set(0.6, 0, 0.4); }
      mN.lookAt(t < tLook + 0.4 ? V(LEC + 1.5, 4.4, -12) : AH); if (t >= tUp) mN.lookAt(V(LEC + 10, 2.4, -6));
      face(nateD, t < tLook + 0.4 ? 'm_sleepy' : t < tRun ? 'm_suspicious' : t < W('V06', 'collarbone') ? 'm_stunned' : t < tUp ? 'm_shocked' : 'm_deadpan');
      if (within(t, tRun, tUp)) { X.sweat.visible = true; X.sweat.position.copy(NH).add(V(-0.38, -0.1 - ((t * 0.7) % 1) * 0.3, 0.2)); bill(X.sweat); }
      talkIf(nateD, mN, [[W('V07', 'i') - 0.05, W('V07', 'and') - 0.1]], 0.3, 0.8);
    }
  }
  // =============================================================== THE RESTROOM: splash, Tyler's texts, the snap, Brad in the mirror
  if (loc === 'rest') {
    lookRest(studio); const RS = sets.rest, SK = RS.marks.sink.p, LN = RS.marks.lean.p; RS.flicker = sh.id === 'G4' ? 1 : 0;
    const tBuzz = W('V08', 'texted') - 0.1, tTurn = W('V08', 'thirty') - 0.4, tBack = E0('V11') + 0.2, tSee = E0('V11') + 1.0, tWhip = E0('V11') + 2.25, tBack2 = E0('V11') + 3.85;
    let ry = PI, pos = SK.clone(), bend = 0;
    if (t < tBuzz) bend = 1;
    else if (t < tTurn) bend = 1 - sm((t - tBuzz) / 0.3);
    else if (t < tBack) { const q = sm((t - tTurn) / 0.4); ry = PI * (1 - q); pos = SK.clone().lerp(LN, q); }
    else if (t < tWhip) { const q = sm((t - tBack) / 0.4); ry = PI * q; pos = LN.clone().lerp(SK, q); const sp = within(t, tBack + 0.4, tBack + 0.85) ? Math.sin((t - tBack - 0.4) / 0.45 * PI) : 0; bend = sp; }
    else if (t < tBack2) { const q = sm((t - tWhip) / 0.16); ry = PI * (1 - q); }   // WHIP around
    else { const q = sm((t - tBack2) / 0.7); ry = PI * q; }   // ...slowly back to the mirror
    standAt(nateD, pos.x, 0, pos.z, ry);
    RS.stream.visible = t < tBuzz + 0.2 || within(t, tBack + 0.3, tBack + 0.9); RS.stream.position.x = SK.x;
    if (bend > 0.02) { mN.pose({ ...ACT.stand, spine: [34 * bend, 0, 0], chest: [10 * bend, 0, 0], head: [14 * bend, 0, 0] }); const fc = faceSpot(nateD, 'mouth'); hold(mN, ikArms(nateD, 'splash', { L: fc.clone().add(V(0.12, -0.05, -0.12)), R: fc.clone().add(V(-0.12, -0.05, -0.12)) })); mN.breath = 2; mN.breathRate = 4; }
    else mN.pose({ ...ACT.stand });
    if (within(t, tBuzz, tBuzz + 0.3)) mN.gesture({ spine: [-10, 0, 0], head: [-14, 0, 0] }, { hold: 0.1 });   // bzzt
    NH = head(nateD);
    const holding = t >= tTurn + 0.3 && t < tBack;
    const snapping = within(t, W('V11', 'there') - 0.06, E0('V11') + 0.15);
    if (holding) { const pp = jp(nateD, 'chest').add(snapping ? V(-0.62, 0.5, 0.3) : V(-0.1, 0.28, 0.45)); hold(mN, ikArms(nateD, 'phone', { R: pp, L: pp.clone().add(V(0.16, -0.05, 0)) })); X.nPhone.visible = true; X.nPhone.position.copy(handPos(nateD, 'R')).add(V(0.08, 0.08, 0)); X.nPhone.quaternion.copy(lookQuat(X.nPhone.position, NH)); mN.lookAt(X.nPhone.position); }
    const tShout = W('V11', 'there') - 0.06;
    if (within(t, W('V10', 'brad') - 0.1, tShout)) mN.gesture({ head: [Math.sin(t * 60) * 1.5, 0, 0], chest: [0, 0, Math.sin(t * 55) * 1.2] }, { hold: 1 / 24 * 1.5 });   // building... trembling
    if (within(t, tShout, E0('V11') + 0.15)) { mN.pose({ ...ACT.stand, spine: [-8, 0, 0], chest: [-6, 0, 0], head: [-22, 0, 0] }); mN.lookAt(studio.camera.position.clone()); nateD.lipSync = Math.max(0.65, env(t)); mN.talk(0.9); mN.gesture({ head: [Math.sin(t * 46) * 3, Math.sin(t * 39) * 2, 0] }, { hold: 1 / 24 * 1.5 }); }   // THE SNAP: lunges at the phone, roaring
    if (within(t, E0('V11') + 0.15, tBack)) { mN.breath = 4; mN.breathRate = 6; }   // panting
    if (t >= tBack + 0.9 && t < tWhip) mN.lookAt(V(NH.x, NH.y, 2 * -4.44 - NH.z + 0));   // looks into the mirror
    if (t >= tWhip && t < tBack2) mN.lookAt(V(NH.x + Math.sin((t - tWhip) * 3) * 2, NH.y - 0.2, NH.z + 4));   // scanning the empty room
    face(nateD, t < tBuzz ? 'm_bliss' : t < tTurn ? 'm_surprised' : t < W('V09', "don't") ? 'm_deadpan' : t < W('V10', 'is') ? 'm_unimpressed' : t < W('V10', 'brad') ? 'm_irritated' : t < tShout ? 'm_angry'
      : t < E0('V11') + 0.15 ? 'm_roar' : t < tSee + 0.15 ? 'm_sigh' : t < tWhip ? 'm_shocked' : t < tWhip + 0.45 ? 'm_scream' : t < tBack2 - 0.3 ? 'm_deadpan' : t < tBack2 + 0.5 ? 'm_suspicious' : 'm_horror');
    if (within(t, tShout, E0('V11'))) { X.sweat.visible = true; X.sweat.position.copy(NH).add(V(-0.42, 0.1, 0.25)); X.sweat.quaternion.copy(studio.camera.quaternion); }
    // the thread (T1 and the snap punch-ins)
    const T1t0 = SHOTS.find((x) => x.id === 'T1').t0;
    const msgs = [{ me: false, lines: ['bro why did u just speedwalk', 'out of class like you saw', 'a ghost'], at: W('V08', 'bro') - 0.1 },
      { me: true, lines: ["don't ask."], at: W('V09', "don't") - 0.05 }, { me: false, lines: ['is it brad'], at: W('V10', 'is') - 0.05 }, { me: true, caps: true, lines: ['THERE IS NO BRAD'], at: W('V11', 'there') - 0.05 }];
    if (sh.id === 'T1' || sh.id === 'X1') ui.thread(t - T1t0, msgs.map((m) => ({ ...m, at: m.at - T1t0 })), { x: -44, clock: '3:12', dimOn: 0.35, enter: sh.id === 'T1' ? 0.25 : 0.01, typing: t > W('V10', 'is') + 0.6 ? { text: 'THERE IS NO BRAD', from: W('V10', 'is') + 0.6 - T1t0, to: W('V11', 'there') - 0.05 - T1t0 } : { text: "don't ask.", from: W('V09', "don't") - 0.6 - T1t0, to: W('V09', "don't") - 0.05 - T1t0 }, shake: t >= tShout ? 1.2 : 0 });
    if (sh.id[0] === 'X' && k < 0.2) ui.mark('!!', k, 108, 6);
    // BRAD: only in the mirror. Strolls in behind him, waves, shaker in hand
    if (within(t, tSee, tWhip)) { const q = clamp((t - tSee) / 0.9); brad.root.visible = true; standAt(brad, SK.x + 3.0 - q * 2.1, 0, SK.z + 2.3, q < 1 ? -PI / 2 : PI); if (q < 1) mB.walk(0.9);
      mB.pose({ ...ACT.stand, ...ACT.wave }); mB.gesture({ shoulder_R: [30, 0, -140 + Math.sin(t * 12) * 12] }, { hold: 1 / 24 * 1.5 }); face(brad, 'm_happy'); mB.lookAt(V(NH.x, NH.y, 2 * -4.44 - NH.z));
      X.shaker.visible = true; X.shaker.position.copy(handPos(brad, 'L')).add(V(0, 0.18, 0)); X.shaker.rotation.set(0, 0.4, 0); }
  }
  // =============================================================== OUTSIDE: the water fountain, Tyler's texts, Brad
  if (loc === 'camp') {
    lookDay(studio); const F = X.fountain.position;
    const tBuzz = W('V08', 'texted') - 0.1, tPhone = W('V08', 'thirty') - 0.05;
    standAt(nateD, F.x - 0.1, 0, F.z + 0.85, PI);
    if (t < tPhone) { mN.pose({ ...ACT.stand, spine: [38, 0, 0], chest: [10, 0, 0], head: [12, 0, 0], shoulder_L: [-30, 0, 8], shoulder_R: [-30, 0, -8], elbow_L: [-40, 0, 0], elbow_R: [-40, 0, 0] }); X.fountain.userData.jet.visible = true; mN.breath = 2; mN.breathRate = 5; }   // gulping
    else { X.fountain.userData.jet.visible = false; standAt(nateD, F.x - 0.9, 0, F.z + 3.4, 0.1); mN.pose({ ...ACT.stand, spine: [6, 0, 0], head: [16, 0, 0] }); }
    if (within(t, tBuzz, tBuzz + 0.3)) mN.gesture({ spine: [-10, 0, 0], head: [-14, 0, 0] }, { hold: 0.1 });   // bzzt: jolts upright mid-gulp
    NH = head(nateD);
    if (t >= tPhone) { const pp = jp(nateD, 'chest').add(V(-0.1, 0.28, 0.45)); hold(mN, ikArms(nateD, 'phone', { R: pp, L: pp.clone().add(V(0.16, -0.05, 0)) })); X.nPhone.visible = true; X.nPhone.position.copy(handPos(nateD, 'R')).add(V(0.08, 0.08, 0)); X.nPhone.quaternion.copy(lookQuat(X.nPhone.position, NH)); mN.lookAt(X.nPhone.position); }
    const tShout = W('V11', 'there') - 0.05;
    if (t >= tShout) { mN.pose({ ...ACT.stand, spine: [-4, 0, 0], head: [-6, 0, 0] }); nateD.lipSync = Math.max(0.5, env(t)); mN.talk(0.6); mN.gesture({ head: [Math.sin(t * 40) * 2, 0, 0] }, { hold: 1 / 24 * 1.5 }); }
    face(nateD, t < tBuzz ? 'm_bliss' : t < tPhone ? 'm_surprised' : t < W('V09', "don't") ? 'm_deadpan' : t < W('V10', 'is') ? 'm_unimpressed' : t < tShout ? 'm_irritated' : 'm_scream');
    // the thread
    const msgs = [{ me: false, lines: ['bro why did u just speedwalk', 'out of class like you saw', 'a ghost'], at: W('V08', 'bro') - 0.1 },
      { me: true, lines: ["don't ask."], at: W('V09', "don't") - 0.05 }, { me: false, lines: ['is it brad'], at: W('V10', 'is') - 0.05 }, { me: true, caps: true, lines: ['THERE IS NO BRAD'], at: W('V11', 'there') - 0.05 }];
    if (sh.id === 'T1') ui.thread(k, msgs.map((m) => ({ ...m, at: m.at - sh.t0 })), { clock: '3:12', dimOn: 0.35, typing: { text: "don't ask.", from: W('V09', "don't") - 0.6 - sh.t0, to: W('V09', "don't") - 0.05 - sh.t0 }, shake: t >= W('V11', 'there') - 0.05 ? 0.8 : 0, ...(t > W('V10', 'is') + 0.6 ? { typing: { text: 'THERE IS NO BRAD', from: W('V10', 'is') + 0.6 - sh.t0, to: W('V11', 'there') - 0.05 - sh.t0 } } : {}) });
    // Brad strolls past behind him, waving, absolutely no idea
    if (sh.id === 'T2') { brad.root.visible = true; const bx = F.x + 2.6 - (t - sh.t0) * 1.0; standAt(brad, bx, 0, F.z + 1.5, -PI / 2 + 0.7); mB.walk(0.9); mB.pose({ ...ACT.stand, ...ACT.wave }); mB.gesture({ shoulder_R: [30, 0, -140 + Math.sin(t * 12) * 12] }, { hold: 1 / 24 * 1.5 }); face(brad, 'm_happy'); mB.lookAt(studio.camera.position.clone());
      X.shaker.visible = true; X.shaker.position.copy(handPos(brad, 'L')).add(V(0, 0.18, 0)); X.shaker.rotation.set(0, 0.4, 0); }
  }

  // =============================================================== CAMERA
  const st = studio;
  switch (sh.id) {
    case 'W0': camMove(st, V(AVA - 2.6, 2.7, -0.6), V(AVA - 2.9, 2.85, -1.3), V(AVA - 3.6, 2.9, -5.9), V(AVA - 3.6, 2.95, -5.9), 38, u, { ease: sm, roll0: -3, roll1: -1, t }); break;   // over her shoulder: OPERATION: NATE
    case 'W1': { const p = AH.clone().add(V(0.5, -0.75, 2.5)); camMove(st, p, p.clone().add(V(-0.1, 0.05, -0.55)), AH.clone().add(V(0, -0.1, 0)), AH.clone().add(V(0, -0.12, 0)), 32, u, { ease: ryan, roll0: 5, roll1: 3, t, shake: within(t, W('V01', 'war'), W('V01', 'war') + 0.2) ? 0.02 : 0 }); break; }   // low hero angle, war paint
    case 'L0': camMove(st, V(LIB + 2, 6.8, 9.5), V(LIB + 1, 4.6, 8.2), V(LIB, 1.5, -2), V(LIB, 1.6, -2), 44, u, { ease: sm, t }); break;   // crane down into the library
    case 'L1': mcuAt(st, AH, V(-0.75, 0, -1), 2.9, u, { push: 0.3, low: -0.15, t }); break;   // her: ice on the neck, staring
    case 'L1b': mcuAt(st, AH.clone().add(V(0, -0.15, 0)), V(-1, 0, -0.25), 2.1, u, { push: 0.15, ease: lin, t }); break;   // side close-up: the cube at her neck, the drip
    case 'L2': { const behind = NH.clone().add(V(-0.7, 0.35, -1.6)); camMove(st, behind, behind.clone().add(V(0.05, 0, 0.12)), AH.clone().add(V(0, -0.2, 0)), AH.clone().add(V(0, -0.2, 0)), 16, u, { ease: lin, t }); break; }   // telephoto across the room
    case 'L3': mcuAt(st, NH, V(0.5, 0, 1), 2.8, u, { push: 0.2, low: 0.1, t, shake: t > W('V03', 'shivered') ? 0.008 : 0 }); break;   // he feels the cold
    case 'L4': { const p0 = V(nateD.root.position.x + 2.6, 2.6, nateD.root.position.z + 3.4); camMove(st, p0, p0.clone().add(V(0.3, 0.1, 0.3)), NH.clone().add(V(0.9, -0.9, 0.6)), NH.clone().add(V(0.9, -1.0, 0.6)), 40, u, { t, shake: within(t, W('V03', 'knocked'), W('V03', 'knocked') + 0.7) ? 0.03 : 0 }); break; }   // the lamp goes over
    case 'P0': camMove(st, V(LEC + 2.5, 6.6, 11.2), V(LEC + 2.0, 6.2, 10.4), V(LEC + 0.8, 2.6, -11), V(LEC + 0.8, 2.6, -11), 40, u, { ease: sm, t }); break;   // the hall, him at the front, the slide
    case 'P1': { const p = NH.clone().add(V(-0.5, -0.2, 0.9)); camMove(st, p, p.clone().add(V(0.05, 0, 0.35)), AH.clone().add(V(0, -0.6, 0)), AH.clone().add(V(0, -0.55, 0)), 32, u, { ease: lin, t }); break; }   // over his shoulder: her, front row
    case 'P1b': { const f = jp(ava, 'ankle_R'), hp = jp(ava, 'hips'); const m = f.clone().lerp(hp, 0.35); camMove(st, m.clone().add(V(-0.9, 0.45, -1.7)), m.clone().add(V(-0.75, 0.4, -1.45)), m.clone().add(V(0, 0.05, 0)), m.clone().add(V(0, 0.05, 0)), 32, u, { ease: lin, t }); break; }   // the crossed leg, the sole, the finger
    case 'P2': mcuAt(st, NH, V(0.1, 0, 1), 3.2, u, { push: 0.25, low: 0.35, t }); break;   // composure... cracking
    case 'P3': camMove(st, V(LEC - 2.6, 2.9, 0.6), V(LEC - 2.4, 2.8, -0.2), V(LEC + 0.6, 2.8, -11), V(LEC + 0.6, 2.6, -11), 36, u, { t }); break;   // from the audience: CONCLUSION, him wheezing
    case 'Q0': camMove(st, V(LEC - 6, 5.6, 10.5), V(LEC - 5.6, 5.4, 9.6), V(LEC + 0.5, 2.5, -6), V(LEC + 0.5, 2.5, -6), 42, u, { ease: lin, drift: 0.004, t }); break;   // the quietest lecture
    case 'Q1': { const mid = NH.clone().lerp(AH, 0.5); camMove(st, mid.clone().add(V(-0.4, -0.25, -3.6)), mid.clone().add(V(-0.3, -0.25, -3.2)), mid.clone().add(V(0, -0.35, 0)), mid.clone().add(V(0, -0.35, 0)), 36, u, { ease: lin, t }); break; }   // from the front: both on the row, she turns her head
    case 'Q2': mcuAt(st, AH.clone().add(V(0, -0.22, 0)), V(0.6, 0, -1), 3.1, u, { ease: lin, push: 0.6, low: 0.2, t, drift: 0.003 }); break;   // very, very slowly
    case 'Q2b': mcuAt(st, NH, V(-0.3, 0, -1), 2.4, u, { push: 0.15, low: 0.3, t, shake: t > W('V06', 'collarbone') ? 0.006 : 0 }); break;   // snap
    case 'Q3': { const p = NH.clone().add(V(0.6, -0.2, -4.2)); camMove(st, p, p.clone().add(V(0, 0.1, 0.2)), NH.clone().add(V(0, -0.4, 0)), NH.clone().add(V(0, -0.2, 0)), 34, u, { t }); break; }   // he shoots up
    case 'Q4': camMove(st, V(LEC + 4.5, 3.6, -9.5), V(LEC + 4.2, 3.6, -9.0), V(LEC + 3.0, 2.0, 1.8), V(LEC + 5.5, 1.9, 1.8), 40, u, { ease: sm, t }); break;   // from the front corner: the robot walk, the room watching
    case 'R0': camMove(st, NH.clone().add(V(2.9, 0.2, 2.6)), NH.clone().add(V(2.4, 0.15, 2.2)), NH.clone().add(V(-0.7, -0.35, -0.6)), NH.clone().add(V(-0.6, -0.3, -0.6)), 38, u, { t }); break;   // at the sink, the mirror beside him
    case 'R1': mcuAt(st, NH, V(0.3, 0, 1), 3.0, u, { push: 0.2, low: 0.3, t }); break;   // he turns, leans on the counter, phone out
    case 'X1': case 'X2': case 'X3': case 'X4': { const n = { X1: 0, X2: 1, X3: 2, X4: 3 }[sh.id], d = 3.4 - n * 0.48, dir = V(0.3 - n * 0.12, -0.03 * n, 1).normalize(); const p = NH.clone().add(dir.clone().multiplyScalar(d)), rt = V(dir.z, 0, -dir.x), off = n === 0 ? rt.multiplyScalar(-0.55) : V(); st.setCamera({ pos: p.add(V(Math.sin(t * 41) * 0.025, Math.sin(t * 33) * 0.025, 0)).toArray(), target: NH.clone().add(off).add(V(0, -0.1 + n * 0.02, 0)).toArray(), fov: 30, roll: [0, -5, 6, -9][n] }); if (fu?.uFlash && k < 0.08) fu.uFlash.value = 0.3; break; }   // THERE. IS. NO. BRAD.
    case 'G0': case 'G1': case 'G4': { const zm = -4.44, rh = V(NH.x, NH.y, 2 * zm - NH.z); const near = sh.id === 'G1' ? u * 0.25 : 0; camMove(st, NH.clone().add(V(1.45, 0.35, 2.0 - near)), NH.clone().add(V(1.35, 0.33, 1.85 - near)), rh.clone().add(V(-0.35, -0.2, 0)), rh.clone().add(V(-0.3, -0.2, 0)), 34, u, { ease: sh.id === 'G1' ? lin : accel, t }); break; }   // beside him, into the mirror: his reflected face (and whoever's behind him)
    case 'G2': camMove(st, V(REST - 1.9, 2.9, -3.6), V(REST - 1.8, 2.85, -3.5), V(REST + 0.2, 1.6, 2.6), V(REST + 0.2, 1.6, 2.6), 54, u, { t, shake: k < 0.25 ? 0.02 : 0 }); break;   // from behind the counter: he whips round... the room is empty
    case 'G3': mcuAt(st, NH, V(0.2, 0, 1), 2.8, u, { push: 0.15, t }); break;   // ...???
    case 'T0': { const F = X.fountain.position; camMove(st, V(F.x + 4.4, 2.6, F.z + 6.6), V(F.x + 4.1, 2.6, F.z + 6.1), V(F.x - 0.2, 2.0, F.z + 0.6), V(F.x - 0.3, 2.1, F.z + 0.6), 34, u, { t }); break; }   // gulp gulp; buzz
    case 'T0b': mcuAt(st, NH, V(0.3, 0, 1), 3.0, u, { push: 0.2, low: 0.45, t }); break;   // phone out
    case 'T1': { const dir = V(0.4, 0, 1).normalize(), rt = V(dir.z, 0, -dir.x); camMove(st, NH.clone().add(dir.clone().multiplyScalar(3.3)).add(V(0, -0.05, 0)), NH.clone().add(dir.clone().multiplyScalar(3.1)).add(V(0, -0.05, 0)), NH.clone().sub(rt.clone().multiplyScalar(0.55)).add(V(0, -0.16, 0)), NH.clone().sub(rt.clone().multiplyScalar(0.55)).add(V(0, -0.14, 0)), 30, u, { t }); break; }   // his face right, the thread left
    case 'T2': { const F = X.fountain.position; camMove(st, V(F.x - 0.2, 2.2, F.z + 10.6), V(F.x - 0.3, 2.2, F.z + 9.8), V(F.x - 0.3, 1.7, F.z + 2.4), V(F.x - 0.3, 1.8, F.z + 2.4), 38, u, { t, shake: 0.006 }); break; }   // THERE. IS. NO. BRAD. (Brad, behind him)
  }
  // whips on location changes
  { const i = SHOTS.indexOf(sh), prev = SHOTS[i - 1], nx = SHOTS[i + 1]; let whip = 0; const chg = (A, B) => A && B && A.loc !== B.loc;
    if (chg(prev, sh) && k < 0.12) whip = (1 - k / 0.12) * 0.14 * (i % 2 ? 1 : -1);
    if (chg(sh, nx) && sh.t1 - t < 0.08) whip = -(1 - (sh.t1 - t) / 0.08) * 0.14 * (i % 2 ? -1 : 1);
    if (fu?.uWhip) fu.uWhip.value = whip; }
  let txt = ''; for (const l of TM.lines) for (const c of l.chunks) if (t >= c.start && t < c.end + 0.12) txt = c.text;
  X.cap.textContent = txt.replace(/["“”]/g, '');
  if (loc === 'lec') X.prof.update(t); if (loc === 'camp') X.campCrowd.update(t);
  X.sets.rest.root.updateMatrixWorld(true);
  for (let w = 0; w < (a.warm || 1); w++) { sets[set].update(t); st.render(w ? 0 : dt); }
}
function talkIf(ch, m, spans, lvl = 0.4, gain = 1) { const t = X.last; if (spans.some(([a0, b0]) => t >= a0 && t < b0)) { ch.lipSync = (TM.envelope[Math.round(t * 24)] || 0) * gain; m.talk(lvl); } }
