// PART 4 - s83 "What If You Wished Your Crush Was Obsessed With You?"  (2026-11-29)
// "At lunch, Theo was mid-sandwich..." -> the gossip page: "lab partner arc is crazy."
// Built on the acting toolkit (src/acting.js) + checker (tests/check_episode.js must be CLEAN before stills).
// Rules (memory): reference framing, narrate-by-action, hands ALWAYS on something (tray, fork, sandwich, table, strap, cheek),
// crowd alive + reacting, held look-back on exits, no lens looks, no head clipping (kiss = heads touching, never intersecting).
// Render: node tools/render_scene.mjs src/episodes/yandere_p4.js <out.mp4> --sec 102.87 --fps 24 --look ref
import * as THREE from 'three';
import { buildBeats, applyBeats } from '../fx/beats.js';
import { buildImpacts, impactFx } from '../fx/impact.js';
import { coverSplits, frameGuard } from '../fx/coverage.js';
import TM from './yandere_p4_timing.js';
import { buildWBCafeteria, tray } from '../env/westbrook_rooms.js';
import { Extras } from '../env/extras.js';
import { motion, ACT } from '../motion.js';
import { POSES } from '../rig.js';
import { glowSprite } from '../env/sets.js';
import * as F from '../cam/framing.js';
import { reach } from '../ik.js';
import { PhoneHold } from '../characters/phonehold.js';
import { fidget, spot as SPOT, side as sideOf, fwd as fwdOf, both, holdPoint, reachable } from '../acting.js';
import { toonMat, toonMesh } from '../toon.js';
import { friesProp } from './yandere_p1.js';
import { pancakePlate } from './yandere_p3.js';
import { addMotes } from '../fx/motes.js';

const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
const PI = Math.PI, clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const sm = (x) => { x = clamp(x); return x * x * (3 - 2 * x); };
const accel = (u) => 0.62 * u + 0.38 * u * u;
const LN = Object.fromEntries(TM.lines.map((l) => [l.id, l]));
const norm = (s) => s.toLowerCase().replace(/[^a-z0-9']/g, '');
function W(id, w, n = 0) { const l = LN[id]; let k = 0; for (const x of l.words) if (norm(x.w).startsWith(norm(w))) { if (k++ === n) return x.s; } return l.start; }
const S0 = (id) => LN[id].start, E0 = (id) => LN[id].end;
export const TOTAL = TM.duration;
const SPEAK = { S06: 'mia', S08: 'mia', S09: 'nick', S10: 'mia', S14: 'w1', S20: 'theo', S21: 'nick', S23: 'theo', S24: 'nick', S25: 'theo' };
const BEATS = buildBeats(TM, SPEAK); const IMPACTS = buildImpacts(TM, SPEAK);

const SHOTS = [
  ['est', 0], ['enter', W('S01', 'when') - 0.1], ['pastTeam', S0('S02') - 0.1], ['teamWatch', W('S02', 'Her') - 0.1], ['sitDown', S0('S03') - 0.15],
  ['quiet', S0('S04') - 0.1], ['phoneDown', W('S04', 'One') - 0.1], ['bag', S0('S05') - 0.1], ['warm', W('S05', 'Still') - 0.1], ['noExplain', W('S05', 'She', 1) - 0.1],
  ['hi', S0('S06') - 0.1], ['cutting', S0('S07') - 0.05], ['open', S0('S08') - 0.1], ['feedSelf', S0('S09') - 0.1], ['iknow', S0('S10') - 0.1], ['opened', S0('S11') - 0.1],
  ['theoFrozen', S0('S12') - 0.1], ['whisper', S0('S13') - 0.1], ['bradWalk', S0('S15') - 0.1], ['glasses', W('S15', 'Slowly') - 0.1], ['again', W('S15', 'looked', 2) - 0.1],
  ['pillar', S0('S16') - 0.1], ['shadesOn', S0('S17') - 0.1], ['kiss', S0('S18') - 0.1], ['cafeWide', W('S18', 'In') - 0.1], ['sandwichDown', S0('S19') - 0.1],
  ['bro', S0('S20') - 0.1], ['me', S0('S21') - 0.1], ['quietLong', S0('S22') - 0.1], ['sitDown2', S0('S23') - 0.1], ['areSitting', S0('S24') - 0.1], ['more', S0('S25') - 0.1],
  ['gossip', E0('S25') + 0.55],
].map(([id, t0]) => ({ id, t0: Math.max(0, t0) }));
SHOTS.forEach((s, i) => { s.t1 = i + 1 < SHOTS.length ? SHOTS[i + 1].t0 : TOTAL; });
const SPLITS = { theoFrozen: [[0.45, 'theo']], whisper: [[0.55, 'nick', { ang: -0.3 }]], bradWalk: [[0.5, 'brad']], bro: [[0, 'theo', { ang: -0.2 }]], quietLong: [[0.5, 'theo', { ang: -0.3 }]] };   // coverage splits (fx/coverage.js)
export const SHOT_LIST = SHOTS;
const SH = Object.fromEntries(SHOTS.map((s) => [s.id, s]));
const WHIPS = new Set(['gossip']);

// ------------------------------------------------------------------ cast looks
const MIA = { hair: 'goldCurls', hoops: '#f2b630', outfit: 'blouseCardi', collarBow: '#e0306e', skirtLen: 0.5,
  colors: { hair: '#ffd23a', hairDark: '#e0961a', hairLight: '#fff6b8', hairLine: '#b4680e', top: '#fbf6f2', outer: '#f4a6c6', skirt: '#4a2a5a', pants: '#4a2a5a', accent: '#ffffff', shoe: '#2a1a2e' },
  face: { sultry: 0.62, colorIris: true, irisDark: '#5a1a7a', irisLight: '#e070d8' } };
const TEAM = (hair, hairC) => ({ hair, outfit: 'jacket', colors: { hair: hairC, top: '#e86aa0', accent: '#ffffff', print: 'DANCE', pants: '#2a2236', skirt: '#2a2236', shoe: '#f4f4f6' } });
const FRIEND = { hair: 'ponytail', outfit: 'flannelTee', colors: { hair: '#4a2a22', top: '#2a2a34', graphic: '#7fd0e8', outer: '#7a5aa0', pants: '#3a5a8a' } };
const FRIEND2 = { hair: 'bob', outfit: 'teeSkirt', colors: { hair: '#1e1a22', top: '#f2c94c', skirt: '#3a4a7a', pants: '#3a4a7a', shoe: '#f4f4f6' } };

// ------------------------------------------------------------------ layout (cafeteria at x = 0). Table 4 = (0, 3), benches at z 1.35 / 4.65, top 1.75
const SEAT = 0.95, TOP = 1.75, AISLE = 6.0;
const NICK = { x: 0, z: 4.65, ry: PI + 0.14 }, MIA_SEAT = { x: -1.22, z: 4.65, ry: PI - 0.38 }, THEO = { x: -0.3, z: 1.35, ry: 0.06 };
const TEAMX = [-11.2, -9.85, -8.35, -7.0], WHIS = { w1: { x: 7.55, z: 1.35, ry: -0.75 }, w2: { x: 6.25, z: 1.35, ry: -0.55 } };
const PILLAR = V(4.6, 0, AISLE), PILLAR_R = 0.5, DOOR_X = -14.3;
const PLATE = V(-0.88, TOP + 0.03, 3.82);   // straight in front of HER (not to her left: her right hand would cross)

// ------------------------------------------------------------------ props
function mkSandwich() {
  const g = new THREE.Group(), lay = (y, c, h, s = 1) => { const m = toonMesh(new THREE.BoxGeometry(0.34 * s, h, 0.26 * s), toonMat(c), { outlineScale: 0.45 }); m.position.y = y; g.add(m); };
  lay(0, '#e8c48a', 0.06); lay(0.05, '#6ab84a', 0.025, 1.08); lay(0.08, '#d8584a', 0.03, 0.95); lay(0.105, '#f2c94c', 0.02, 1.04); lay(0.15, '#e8c48a', 0.06);
  const bite = toonMesh(new THREE.SphereGeometry(0.09, 10, 8), toonMat('#fbf6ee'), { outlineScale: 0 }); bite.position.set(0.17, 0.08, 0); bite.scale.set(0.6, 1.4, 1); g.add(bite);   // a bite taken out of the corner
  return g;
}
function mkFork() { const g = new THREE.Group(), m = toonMat('#d8dde4'); const h = toonMesh(new THREE.BoxGeometry(0.025, 0.24, 0.012), m, { outlineScale: 0.35 }); g.add(h);
  for (const x of [-0.016, 0, 0.016]) { const p = toonMesh(new THREE.BoxGeometry(0.007, 0.07, 0.008), m, { outlineScale: 0.2 }); p.position.set(x, 0.15, 0); g.add(p); }
  const bite = toonMesh(new THREE.BoxGeometry(0.06, 0.03, 0.06), toonMat('#e2a44a'), { outlineScale: 0.3 }); bite.position.y = 0.16; g.add(bite); g.bite = bite; return g; }
function mkBag() { const g = new THREE.Group(); const b = toonMesh(new THREE.BoxGeometry(0.5, 0.52, 0.16), toonMat('#f6e6d8', { soft: true }), { outlineScale: 0.6 }); g.add(b);
  const pk = toonMesh(new THREE.BoxGeometry(0.3, 0.16, 0.02), toonMat('#f4a6c6'), { outlineScale: 0.4 }); pk.position.set(0, -0.06, 0.09); g.add(pk);
  const st = toonMesh(new THREE.TorusGeometry(0.2, 0.022, 6, 18, PI), toonMat('#e0306e'), { outlineScale: 0.4 }); st.position.y = 0.26; g.add(st); return g; }
function mkPhone() { const g = new THREE.Group(); g.add(new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.012, 0.38), new THREE.MeshStandardMaterial({ color: '#1a1c22', roughness: 0.3, metalness: 0.4 }))); return g; }
function mkPillar() { const g = new THREE.Group(); const c = toonMesh(new THREE.CylinderGeometry(PILLAR_R, PILLAR_R, 8, 24), toonMat('#e9e2d0', { soft: true }), { outlineScale: 0.8 }); c.position.y = 4; g.add(c);
  for (const y of [0.15, 7.85]) { const b = toonMesh(new THREE.BoxGeometry(1.25, 0.3, 1.25), toonMat('#cfc6b2'), { outlineScale: 0.7 }); b.position.y = y; g.add(b); }
  const band = toonMesh(new THREE.CylinderGeometry(PILLAR_R + 0.02, PILLAR_R + 0.02, 0.35, 24), toonMat('#3f7fd6'), { outlineScale: 0.5 }); band.position.y = 2.4; g.add(band); return g; }
function mkDoor() { const g = new THREE.Group(), wood = toonMat('#8a5a3a'), frm = toonMat('#3a3f4e');
  const fr = toonMesh(new THREE.BoxGeometry(0.2, 4.6, 3.4), frm, { outlineScale: 0.7 }); fr.position.set(0, 2.3, 0); g.add(fr);
  const light = new THREE.Mesh(new THREE.PlaneGeometry(3.0, 4.3), new THREE.MeshBasicMaterial({ color: '#fff4dc' })); light.rotation.y = PI / 2; light.position.set(0.11, 2.15, 0); g.add(light);   // daylight behind the doors
  const leaves = []; for (const s of [-1, 1]) { const piv = new THREE.Group(); piv.position.set(0.12, 0, s * 1.5); g.add(piv);
    const d = toonMesh(new THREE.BoxGeometry(0.08, 4.25, 1.48), wood, { outlineScale: 0.6 }); d.position.set(0, 2.13, -s * 0.74); piv.add(d);
    const win = toonMesh(new THREE.BoxGeometry(0.1, 1.2, 0.7), toonMat('#cfe8ff'), { outlineScale: 0.3 }); win.position.set(0, 2.9, -s * 0.74); piv.add(win); leaves.push(piv); }
  const exit = toonMesh(new THREE.BoxGeometry(0.1, 0.35, 1.0), toonMat('#2a9a4a'), { outlineScale: 0.4 }); exit.position.set(0.12, 4.85, 0); g.add(exit);
  g.leaves = leaves; return g; }

// ------------------------------------------------------------------ helpers
let X = null;
import { applyPose } from '../rig.js';
const M_applyNow = (ch, pose) => { applyPose(ch.J, pose); ch.root.updateMatrixWorld(true); };   // put the body in the pose NOW (for measuring before the render)
function head(ch) { ch.root.updateMatrixWorld(true); return ch.J.head.localToWorld(V(0, ch.p.headR * 0.92, 0)); }
function standAt(ch, x, z, ry, y = 0) { ch.rootY = y; ch.root.position.set(x, y, z); ch.root.rotation.set(0, ry, 0); }
function sitAt(ch, x, z, ry, seat = SEAT) { const Lg = ch.p.thigh + ch.p.shin + ch.p.ankleH; ch.rootY = seat - Lg; ch.root.position.set(x, ch.rootY, z); ch.root.rotation.set(0, ry, 0); }
const faceTo = (a, b) => Math.atan2(b.x - a.x, b.z - a.z);
const IKP = new Map();
function handsTo(ch, base, targets) {
  const prev = IKP.get(ch), pose = { ...base }, ex = motion(ch).extra;
  if (ex) for (const k of ['spine', 'chest']) pose[k] = (base[k] || [0, 0, 0]).map((v, i) => v + ex[k][i]);   // solve with the torso as drawn (look-at turn)
  for (const sd of Object.keys(targets)) if (prev?.['shoulder_' + sd]) { pose['shoulder_' + sd] = [...prev['shoulder_' + sd]]; pose['elbow_' + sd] = [...prev['elbow_' + sd]]; }
  for (const [sd, tg0] of Object.entries(targets)) { const tg = fidget(ch, sd, reachable(ch, sd, tg0)); reach(ch, sd, tg, pose, { iters: prev ? 45 : 220 }); X.hands.set(ch.root.uuid + sd, tg.clone()); }   /* resting hands drift a touch: never welded */
  for (const k of ['spine', 'chest']) { if (base[k]) pose[k] = [...base[k]]; else delete pose[k]; }
  const mo = motion(ch); mo.holding = { ...(mo.holding || {}) }; for (const sd of Object.keys(targets)) mo.holding[sd] = true;
  IKP.set(ch, pose); motion(ch).pose(pose); return pose;
}
const jw = (ch, j, off = [0, 0, 0]) => { ch.root.updateMatrixWorld(true); return ch.J[j].localToWorld(new THREE.Vector3(...off)); };
const onTable = (ch, sd, { out = 0.55, wide = 0.34, y = TOP + 0.04 } = {}) => { const c = jw(ch, 'chest'), f = fwdOf(ch); f.y = 0; f.normalize(); const p = c.clone().addScaledVector(f, out).addScaledVector(sideOf(ch, sd), wide); p.y = y; return p; };
function camMove(studio, p0, p1, t0, t1, fov, u, { ease = accel, roll0 = 0, roll1 = 0 } = {}) {
  const k = ease(u); studio.setCamera({ pos: p0.clone().lerp(p1, k).toArray(), target: t0.clone().lerp(t1, k).toArray(), fov, roll: roll0 + (roll1 - roll0) * k });
}
const single = (studio, spk, lis, u, o = {}) => F.single(studio, spk, lis, u, { side: o.side ?? 1, size: o.size || 'MCU', angle: o.angle ?? 38, push: o.push ?? 0.07 });
const ots = (studio, spk, lis, u, o = {}) => F.ots(studio, spk, lis, u, { side: o.side ?? 1, wide: o.wide ?? 1.25 });
const face = (ch, e) => { if (X.expr[ch.root.uuid] !== e) { X.expr[ch.root.uuid] = e; ch.setExpression(e); } };

// ------------------------------------------------------------------ lighting: a sunny midday cafeteria
// The set's walls/floor are unlit textures, so the mood is painted in: warmer + a touch darker room (characters pop), sunlight
// pouring through the right-hand windows as warm patches on the floor + soft shafts, and a warm window key / cool fill on the cast.
function gradTex(stops, w = 8, h = 128) { const c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d'), gr = g.createLinearGradient(0, 0, 0, h); for (const [o, col] of stops) gr.addColorStop(o, col); g.fillStyle = gr; g.fillRect(0, 0, w, h); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; }
let X_FOG = null;
function cafeLight(studio, cafe) {
  cafe.root.traverse((o) => { if (!o.isMesh || !o.material || o.material.userData?.lit) return; const ms = Array.isArray(o.material) ? o.material : [o.material];
    for (const m of ms) { if (m.isMeshBasicMaterial && m.map && !m.transparent) { m.color.set('#efe3d2'); m.userData.lit = 1; } } });   // warm, slightly darker walls + floor
  const D = 24, H = 8, WX = 15, win = [-8.46, -3.06, 2.34, 7.74], ww = 0.175 * D, sunEl = 0.72;   // right-wall window centres (z) + width
  const patchM = new THREE.MeshBasicMaterial({ color: '#ffd9a0', transparent: true, opacity: 0.32, blending: THREE.AdditiveBlending, depthWrite: false });
  const shaftM = new THREE.MeshBasicMaterial({ map: gradTex([[0, 'rgba(255,236,200,0.0)'], [0.25, 'rgba(255,236,200,0.55)'], [1, 'rgba(255,236,200,0.0)']]), transparent: true, opacity: 0.16, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide });
  for (const z of win) {
    const x0 = WX - 2.4 / Math.tan(sunEl), x1 = WX - 6.4 / Math.tan(sunEl), skew = 1.4;   // window bottom/top edges -> floor
    const g = new THREE.BufferGeometry(); const P = [[WX - 0.1, z - ww / 2], [WX - 0.1, z + ww / 2], [x1, z + ww / 2 + skew], [x1, z - ww / 2 + skew]];
    const pg = new THREE.Shape(P.map(([x, zz]) => new THREE.Vector2(x, -zz))); const pm = new THREE.Mesh(new THREE.ShapeGeometry(pg), patchM); pm.rotation.x = -PI / 2; pm.position.y = 0.015; pm.renderOrder = 2; cafe.root.add(pm);
    const sh = new THREE.Mesh(new THREE.PlaneGeometry(ww, Math.hypot(WX - x1, 6.4)), shaftM); sh.position.set((WX + x1) / 2, 3.2, z + skew / 2); sh.rotation.set(0, PI / 2, 0); sh.rotateX(-(Math.PI / 2 - sunEl)); sh.renderOrder = 3; cafe.root.add(sh);
  }
  // the cast: warm window key, soft cool-lavender fill, warm rim from the windows
  studio.ambient.color.set('#e2dcf2'); studio.ambient.intensity = 0.55;
  if (studio.hemi) { studio.hemi.color.set('#fff0dc'); studio.hemi.groundColor.set('#7a6a8e'); studio.hemi.intensity = 0.8; }
  if (studio.dusk) { studio.dusk.key.color.set('#fff0dc'); studio.dusk.key.intensity = 2.05; }
  if (studio.rim) { studio.rim.color.set('#ffe2b0'); studio.rim.intensity = 0.75; }
}

// ------------------------------------------------------------------ build
function build(studio) {
  studio.clear(); if (studio.bg) studio.bg.visible = false;
  const cafe = buildWBCafeteria(0, { skip: () => true, noTray: () => true, banner: 'WESTBROOK UNIVERSITY DINING' });   // college, never high-school signage   // no mannequin crowd: every seat is a real diner (below)
  studio.scene.add(cafe.root); cafe.root.visible = true;
  const nick = studio.add('mc2NoHat', { id: 'nick' }), mia = studio.add('girl', { id: 'mia', ...MIA }), theo = studio.add('theoS74', { id: 'theo' }), brad = studio.add('bradS74', { id: 'brad' });
  const t1 = studio.add('girl', { id: 't1', ...TEAM('ponytail', '#2a1e1a') }), t2 = studio.add('girl', { id: 't2', ...TEAM('bob', '#c8643a') }), t3 = studio.add('girl', { id: 't3', ...TEAM('longStraight', '#1a1418') }), t4 = studio.add('girl', { id: 't4', ...TEAM('ponytail', '#e8c060') });
  const w1 = studio.add('girl', { id: 'w1', ...FRIEND }), w2 = studio.add('girl', { id: 'w2', ...FRIEND2 });
  const cast = { nick, mia, theo, brad, t1, t2, t3, t4, w1, w2 };
  for (const c of Object.values(cast)) { c.anim = null; c.autoBlink = false; }
  const M = {}; for (const k in cast) M[k] = motion(cast[k]);
  // props
  const trN = tray(true); trN.position.set(NICK.x + 0.1, TOP + 0.01, 3.5); studio.scene.add(trN);
  const trT = tray(false); trT.position.set(THEO.x, TOP + 0.01, 2.45); studio.scene.add(trT);
  const fries = friesProp(); fries.position.set(NICK.x + 0.42, TOP + 0.07, 3.42); studio.scene.add(fries);
  const fry = toonMesh(new THREE.BoxGeometry(0.024, 0.17, 0.024), toonMat('#f6c94a'), { outlineScale: 0.35 }); nick.J.wrist_R.add(fry); fry.position.set(0, -0.14, 0.05); fry.rotation.x = 1.0;
  const sandwich = mkSandwich(); studio.scene.add(sandwich);
  const plate = pancakePlate(); plate.scale.setScalar(0.6); studio.scene.add(plate);
  const fork = mkFork(); mia.J.wrist_R.add(fork); fork.position.set(0, -0.13, 0.05); fork.rotation.x = 1.25;
  const bag = mkBag(); studio.scene.add(bag);
  const bradTray = tray(true); bradTray.scale.setScalar(0.85); studio.scene.add(bradTray);
  const tPhone = new PhoneHold(t2, { mode: 'scroll' }), flatPhone = mkPhone(); studio.scene.add(flatPhone);
  const pillar = mkPillar(); pillar.position.copy(PILLAR); studio.scene.add(pillar);
  const door = mkDoor(); door.position.set(-14.92, 0, AISLE); studio.scene.add(door);
  const steam = []; for (let i = 0; i < 7; i++) { const s = glowSprite('rgba(255,255,255,1)', 0.32); s.material.opacity = 0; studio.scene.add(s); steam.push(s); }
  const stars = []; for (let i = 0; i < 5; i++) { const s = glowSprite('rgba(255,236,140,1)', 0.22); s.material.opacity = 0; studio.scene.add(s); stars.push(s); }
  const teamCups = []; for (const x of TEAMX) { const c = toonMesh(new THREE.CylinderGeometry(0.09, 0.07, 0.24, 12), toonMat(['#f4a6c6', '#7fd0e8', '#f2c94c', '#ffffff'][teamCups.length]), { outlineScale: 0.4 }); c.position.set(x + 0.3, TOP + 0.13, 2.35); studio.scene.add(c); teamCups.push(c); }
  const wTray = tray(true); wTray.position.set(6.9, TOP + 0.01, 2.45); studio.scene.add(wTray);
  // background life: walkers in the back aisle + a queue at the counter + a group by the windows (seated crowd comes with the set)
  // background life (user rule: never mannequins): REAL characters seated properly at the tables, eating / talking / drinking / on the phone
  const ex = new Extras(studio, { seed: 47, cast: Object.values(cast) });
  const TBL = [[-9, -4], [0, -4], [9, -4], [-9, 3], [0, 3], [9, 3], [-9, 9], [0, 9], [9, 9]];
  const SEATS = { 0: [[-1, -1], [1, -1], [0, 1], [2, 1]], 1: [[-2, -1], [0, -1], [2, -1], [-1, 1], [1, 1]], 2: [[-2, -1], [1, -1], [0, 1]],
    5: [[-1, 1], [1, 1], [1, -1]], 6: [[-1, -1], [1, -1], [0, 1], [2, 1]], 7: [[-2, 1], [0, 1], [2, 1], [-2, -1]], 8: [[-2, -1], [0, -1], [1, 1]] };
  for (const [ti, list] of Object.entries(SEATS)) for (const [k, sd] of list) { const [tx, tz] = TBL[ti]; ex.diner([tx + k * 1.35, tz + sd * 1.65], sd < 0 ? 0 : PI, { table: { y: TOP, out: 0.62 } }); }
  // overlay + captions
  let ov = document.getElementById('yov'); if (!ov) { ov = document.createElement('canvas'); ov.id = 'yov'; document.body.appendChild(ov); }
  ov.width = 1920; ov.height = 1080; ov.style.cssText = 'position:fixed;inset:0;width:100vw;height:100vh;z-index:150;pointer-events:none';
  let cap = document.getElementById('cap'); if (!cap) { cap = document.createElement('div'); cap.id = 'cap'; document.body.appendChild(cap); }
  cap.style.cssText = 'position:fixed;left:0;right:0;bottom:7%;text-align:center;z-index:200;font:700 5.2vh Fredoka,sans-serif;color:#fff;-webkit-text-stroke:0.9vh #11142a;paint-order:stroke fill;letter-spacing:0.02em';
  studio.scene.fog = null; studio.sunDir = null;
  cafeLight(studio, cafe);
  const sunMotes = { update() {}, points: null };   // (no extra layer: the engine's subtle reference motes are enough)
  const sg = brad.root.getObjectByName('sunglasses'); const sg0 = sg ? { y: sg.position.y, z: sg.position.z } : null;
  const sgHand = sg ? sg.clone() : null, sgHandL = sg ? sg.clone() : null; if (sgHand) { brad.J.wrist_R.add(sgHand); sgHand.position.set(0, -0.1, 0.02 - brad.p.headR * 1.0); sgHand.visible = false; brad.J.wrist_L.add(sgHandL); sgHandL.position.copy(sgHand.position); sgHandL.visible = false; }   // the same glasses, in his hand
  X = { sunMotes, sgHand, sgHandL, studio, cafe, cast, M, trN, trT, fries, fry, sandwich, plate, fork, bag, bradTray, tPhone, flatPhone, pillar, door, steam, stars, teamCups, ex, ov, cap, sg, sg0, hands: new Map(), last: 0, expr: {}, glared: {} };
}

// ------------------------------------------------------------------ overlay: the campus gossip page (the 3D cafeteria shows through the photo window, blurred)
const FONT = "'Fredoka', sans-serif";
const PH = { x: 650, y: 40, w: 620, h: 1000 }, PHOTO = { x: 670, y: 250, w: 580, h: 420 };
function drawOverlay(ov, sh, t) {
  const g = ov.getContext('2d'); g.clearRect(0, 0, ov.width, ov.height);
  if (sh.id === 'whisper') {   // a soft "psst" curl next to the whisper
    const k = (t - S0('S14')) / 0.4; if (k > 0 && t < E0('S14')) { g.save(); g.globalAlpha = Math.min(1, k) * 0.85; g.fillStyle = '#ffffff'; g.font = `700 54px ${FONT}`; g.textAlign = 'center'; g.fillText('psst...', 1290, 300); g.restore(); }
  }
  if (sh.id === 'pillar') {   // BONK
    const k = (t - W('S16', 'pillar') - 0.1) / 0.6; if (k > 0 && k < 1) { g.save(); g.globalAlpha = 1 - k * k; g.translate(1180, 330); g.rotate(-0.12); g.scale(0.8 + 0.4 * Math.min(1, k * 4), 0.8 + 0.4 * Math.min(1, k * 4));
      g.fillStyle = '#ffe14a'; g.strokeStyle = '#11142a'; g.lineWidth = 14; g.lineJoin = 'round'; g.font = `900 120px ${FONT}`; g.textAlign = 'center'; g.strokeText('BONK', 0, 0); g.fillText('BONK', 0, 0); g.restore(); }
  }
  if (X.kissScr) {   // 2D pop: "chuu~" in round pink letters with a bouncy scale-in + three little hearts drifting up
    const [hx, hy, k] = X.kissScr, fade = k < 0.75 ? 1 : 1 - (k - 0.75) / 0.25, pop = k < 0.18 ? (k / 0.18) * 1.25 : 1.25 - 0.25 * Math.min(1, (k - 0.18) / 0.12);
    const heart = (x, y, sc, c) => { g.save(); g.translate(x, y); g.scale(sc, sc); g.fillStyle = c; g.strokeStyle = '#ffffff'; g.lineWidth = 7; g.beginPath(); g.moveTo(0, 26); g.bezierCurveTo(-52, -8, -26, -52, 0, -26); g.bezierCurveTo(26, -52, 52, -8, 0, 26); g.stroke(); g.fill(); g.restore(); };
    g.save(); g.globalAlpha = fade;
    heart(hx, hy - k * 30, 1.1 * pop, '#ff3d7a');   // THE heart, between their faces
    for (let i = 0; i < 3; i++) { const kk = Math.max(0, k - i * 0.12); heart(hx + 40 + i * 55 + Math.sin(kk * 9 + i) * 12, hy - 40 - kk * 230 - i * 20, 0.45 + 0.12 * i, ['#ff5a8a', '#ff8ab0', '#ff3d7a'][i]); }
    g.translate(hx + 30, hy - 150 - k * 40); g.rotate(-0.1); g.scale(pop, pop);
    g.font = "800 92px 'Fredoka', sans-serif"; g.textAlign = 'center'; g.lineJoin = 'round';
    g.lineWidth = 22; g.strokeStyle = '#ffffff'; g.strokeText('chuu~', 0, 0); g.lineWidth = 8; g.strokeStyle = '#d81b60'; g.strokeText('chuu~', 0, 0);
    const gr = g.createLinearGradient(0, -70, 0, 10); gr.addColorStop(0, '#ffb3cf'); gr.addColorStop(1, '#ff4d8d'); g.fillStyle = gr; g.fillText('chuu~', 0, 0);
    heart(150, -40, 0.5, '#ff4d8d'); g.restore(); }
  if (sh.id !== 'gossip') return;
  const k = sm((t - sh.t0) / 0.45), sy = (1 - k) * 700, rr = (x0, y0, w0, h0, r, f) => { g.beginPath(); g.roundRect(x0, y0 + sy, w0, h0, r); g.fillStyle = f; g.fill(); };
  g.fillStyle = `rgba(8,8,18,${0.86 * k})`; g.fillRect(0, 0, 1920, 1080);   // night: the room is dark, only the screen
  rr(PH.x - 14, PH.y - 14, PH.w + 28, PH.h + 28, 70, '#05060c'); rr(PH.x, PH.y, PH.w, PH.h, 58, '#101218');
  g.fillStyle = '#9aa0b4'; g.font = `600 24px ${FONT}`; g.textAlign = 'left'; g.fillText('11:52 PM', PH.x + 46, PH.y + 54 + sy); g.textAlign = 'right'; g.fillText('◉ 23%', PH.x + PH.w - 46, PH.y + 54 + sy);
  g.fillStyle = '#ffffff'; g.beginPath(); g.arc(PH.x + 62, PH.y + 140 + sy, 34, 0, 7); g.fillStyle = '#e0306e'; g.fill(); g.fillStyle = '#fff'; g.font = `800 30px ${FONT}`; g.textAlign = 'center'; g.fillText('WU', PH.x + 62, PH.y + 151 + sy);
  g.textAlign = 'left'; g.fillStyle = '#ffffff'; g.font = `700 30px ${FONT}`; g.fillText('westbrook.gossip', PH.x + 112, PH.y + 134 + sy); g.fillStyle = '#9aa0b4'; g.font = `500 22px ${FONT}`; g.fillText('Westbrook University · 2h', PH.x + 112, PH.y + 164 + sy);
  // the photo window: cleared so the blurred 3D cafeteria shows through
  g.save(); g.globalCompositeOperation = 'destination-out'; g.beginPath(); g.roundRect(PHOTO.x, PHOTO.y + sy, PHOTO.w, PHOTO.h, 10); g.fill(); g.restore();
  g.strokeStyle = 'rgba(255,255,255,0.12)'; g.lineWidth = 2; g.beginPath(); g.roundRect(PHOTO.x, PHOTO.y + sy, PHOTO.w, PHOTO.h, 10); g.stroke();
  const by = PHOTO.y + PHOTO.h + sy;
  g.fillStyle = '#ffffff'; g.font = `500 40px ${FONT}`; g.fillText('♡   💬   ➤', PH.x + 40, by + 62);
  g.font = `700 26px ${FONT}`; g.fillText('2,481 likes', PH.x + 40, by + 108);
  g.font = `600 30px ${FONT}`; g.fillText('westbrook.gossip', PH.x + 40, by + 152); g.font = `500 30px ${FONT}`; g.fillStyle = '#e8eaf2'; g.fillText('mia and… who?? 👀', PH.x + 296, by + 152);
  const cIn = sm((t - W('S28', 'Top') + 0.1) / 0.35);
  if (cIn > 0) { g.save(); g.globalAlpha = cIn; const cy = by + 200 + (1 - cIn) * 30;
    g.fillStyle = '#9aa0b4'; g.font = `600 22px ${FONT}`; g.fillText('Top comment', PH.x + 40, cy);
    g.fillStyle = '#4a7af0'; g.beginPath(); g.arc(PH.x + 62, cy + 44, 22, 0, 7); g.fill();
    g.fillStyle = '#ffffff'; g.font = `700 26px ${FONT}`; g.fillText('jaylen.k', PH.x + 98, cy + 38); g.font = `500 28px ${FONT}`; g.fillStyle = '#e8eaf2'; g.fillText('lab partner arc is crazy 💀', PH.x + 98, cy + 72);
    g.fillStyle = '#ff5a7a'; g.font = `600 22px ${FONT}`; g.fillText('♥ 1.2k', PH.x + PH.w - 120, cy + 56); g.restore(); }
  else { g.fillStyle = '#6a7088'; g.font = `500 24px ${FONT}`; g.fillText('View all 316 comments', PH.x + 40, by + 200); }
}

// ------------------------------------------------------------------ per-character business
// Mia's walk in: door -> the aisle past the dance team -> next to Nick. (an ellipsis at the 'sitDown' cut)
const T_DOOR = SH.enter.t0 + 0.35;
function miaWalkX(t) { return DOOR_X + Math.max(0, t - T_DOOR) * 1.25; }
const MIA_SIT_T = S0('S03') + 0.9;   // her hips reach the bench
// the kiss: she stands behind-left of him, bends down, her lips on his LEFT cheek (heads touching, never intersecting)
const T_STAND = SH.kiss.t0, T_KISS = W('S18', 'kissed') - 0.05, T_KISS_END = T_KISS + 0.85, T_GO = T_KISS_END + 0.35;
const T_LOOKBACK = T_GO + 1.3, T_LOOKBACK_END = T_LOOKBACK + 1.15;
function kissPose(t, frozen = false) {   // Mia (standing, bending) + Nick (seated, frozen) ; returns her head target
  const { mia, nick } = X.cast;
  const NH = head(nick), L = sideOf(nick, 'L'), Rn = nick.p.headR, Rm = mia.p.headR;
  const bend = frozen ? 1 : sm((t - T_STAND) / 0.55) * (1 - sm((t - T_KISS_END) / 0.4));
  const want = NH.clone().addScaledVector(L, (Rn + Rm) * 1.1).add(V(0, Rm * 0.1, 0)).addScaledVector(fwdOf(nick), Rn * 0.25);
  if (!X.kissRoot || frozen) X.kissRoot = V(-1.05, 0, 5.55);
  const pose = { ...ACT.stand, spine: [26 * bend, 0, 0], chest: [16 * bend, 0, 0], head: [6 * bend, 0, -8 * bend] };
  let ry = 0;
  for (let pass = 0; pass < (frozen ? 4 : 1); pass++) {
    ry = faceTo(X.kissRoot, NH); standAt(mia, X.kissRoot.x, X.kissRoot.z, ry);
    if (frozen) { M_applyNow(mia, pose); }
    if (bend > 0.6) { const d = want.clone().sub(head(mia)); d.y = 0; X.kissRoot.addScaledVector(d, 1); }   // slide so the heads just touch
    const MHn = head(mia), gap = MHn.distanceTo(NH), minD = (Rn + Rm) * 1.06; if (gap < minD) { const out = MHn.clone().sub(NH); out.y = 0; out.normalize(); X.kissRoot.addScaledVector(out, minD - gap); }   // HITBOX: never inside his head
  }
  ry = faceTo(X.kissRoot, NH); standAt(mia, X.kissRoot.x, X.kissRoot.z, ry); if (frozen) M_applyNow(mia, pose);
  handsTo(mia, pose, { L: SPOT.chest(mia, 'L'), R: SPOT.chest(mia, 'R') });   // both hands on her bag strap at the chest (cute, and never through him)
  return bend;
}

// ------------------------------------------------------------------ per frame
export default async function (studio, a = {}) {
  const t = a.t || 0;
  if (!X || (a.frame === 0 && X.last > t)) build(studio);
  const dt = Math.max(0, Math.min(0.1, t - X.last)) || 1 / 24; X.last = t;
  const { cast, M, cafe } = X, { nick, mia, theo, brad, t1, t2, t3, t4, w1, w2 } = cast;
  const sh = SHOTS.find((s) => t < s.t1) || SHOTS[SHOTS.length - 1], u = clamp((t - sh.t0) / (sh.t1 - sh.t0));
  const cut = X.lastShot !== sh.id; X.lastShot = sh.id; if (cut) { IKP.clear(); X.kissRoot = null; }
  X.hands.clear(); studio.dofAmt = 0;
  for (const c of Object.values(cast)) { c.root.visible = true; c.lipSync = null; const m = motion(c); m.talk(0); m.listen(0); m.walk(0); m.lookAt(null); m.handsFree = false; m.holding = {}; }   // (no random talk-beat gestures: hands are always placed by the scene)
  let speaker = null; for (const id in SPEAK) if (t >= S0(id) && t < E0(id)) speaker = SPEAK[id];
  const talk = (who, ch) => { if (speaker === who) { ch.lipSync = TM.envelope[Math.round(t * 24)] || 0; motion(ch).talk(0.5); } else if (speaker) motion(ch).listen(0.5); };
  for (const s of X.steam) s.material.opacity = 0; for (const s of X.stars) s.material.opacity = 0;
  const gossip = sh.id === 'gossip', T = gossip ? T_KISS + 0.4 : t;   // the gossip photo = the kiss moment
  const NH = () => head(nick), MH = () => head(mia), TH = () => head(theo);

  // ---- the doors swing as she comes in
  const dOpen = sm((t - T_DOOR + 0.5) / 0.4) * (1 - sm((t - T_DOOR - 1.6) / 0.8));
  X.door.leaves[0].rotation.y = -dOpen * 1.2; X.door.leaves[1].rotation.y = dOpen * 1.2;

  // ================= NICK: seated at table 4, back to the aisle, facing Theo
  sitAt(nick, NICK.x, NICK.z, NICK.ry); const nBase = { ...POSES.sit, spine: [6, 0, 0] };
  X.fry.visible = false;
  const miaHere = T >= MIA_SIT_T - 0.6 && T < T_GO + 0.4;
  if (T < S0('S03') + 0.2) {   // eating fries, chatting with Theo (before she arrives)
    const k = (T * 0.55) % 1, up = Math.sin(clamp(k / 0.5) * PI);
    X.fry.visible = true; handsTo(nick, nBase, { R: onTable(nick, 'R', { out: 0.5, wide: 0.42 }).lerp(jw(nick, 'chest', [-0.12, 0.25, nick.p.shoulderX * 1.25 + 0.2]), up * 0.8), L: onTable(nick, 'L') });
    face(nick, 'm_lidHappy'); motion(nick).lookAt(TH()); nick.lipSync = Math.max(0, Math.sin(T * 9)) * 0.35 * (k > 0.6 ? 1 : 0);
  } else if (T < S0('S06')) {   // she sits: he freezes with a fry halfway up, eyes slide to her
    X.fry.visible = true; const hold = jw(nick, 'chest', [-0.12, 0.2, nick.p.shoulderX * 1.25 + 0.18]);
    handsTo(nick, nBase, { R: hold, L: onTable(nick, 'L') }); face(nick, T < MIA_SIT_T ? 'm_lidNeutral' : 'm_lidNervous');
    motion(nick).lookAt(T < MIA_SIT_T - 0.3 ? TH() : T < S0('S05') ? MH() : X.plate.position.clone());
  } else if (T < T_STAND) {   // the feeding: hands on the table, leaning back a little, then the bite
    const lean = T < S0('S11') ? -6 : 10 * sm((T - S0('S11') - 0.1) / 0.5);
    handsTo(nick, { ...nBase, spine: [lean, 0, 0] }, { L: onTable(nick, 'L'), R: onTable(nick, 'R') });
    talk('nick', nick); face(nick, T < S0('S09') ? 'm_lidNervous' : T < S0('S11') ? 'm_lidBlush' : T < S0('S13') ? 'm_lidShy' : 'm_lidBlush');
    motion(nick).lookAt(T < S0('S12') ? MH() : T < S0('S15') ? TH() : MH());
    if (T > S0('S11') + 0.6 && T < S0('S13')) nick.lipSync = Math.max(0, Math.sin(T * 7)) * 0.3;   // chewing
  } else {   // the kiss: frozen. then: dazed, hand on the LEFT cheek she kissed
    const touch = T > T_KISS_END + 0.2 && !gossip;
    handsTo(nick, nBase, { R: onTable(nick, 'R'), L: touch ? NH().addScaledVector(sideOf(nick, 'L'), nick.p.headR * 1.04).add(V(0, -nick.p.headR * 0.3, 0)).addScaledVector(fwdOf(nick), nick.p.headR * 0.2) : onTable(nick, 'L') });
    talk('nick', nick); face(nick, T < S0('S21') ? 'm_lidBlush' : T < S0('S22') ? 'm_dreamy' : speaker === 'nick' ? 'm_lidFlat' : 'm_lidShy');   // HIS eyes: lid line on top + underline, blush   // dot eyes + blush, never the wide rings (user 2026-11-29)
    motion(nick).lookAt(T < T_KISS_END + 0.3 ? TH() : T < T_GO + 2.6 ? MH() : TH());   // frozen, eyes front during the kiss; then he watches her go
  }

  // ================= THEO: across the table, the sandwich
  sitAt(theo, THEO.x, THEO.z, THEO.ry); const tBase = { ...POSES.sit, spine: [4, 0, 0] };
  const sandC = (lift) => onTable(theo, 'L', { out: 0.5, wide: 0, y: TOP + 0.1 }).lerp(jw(theo, 'chest', [0, 0.45, theo.p.shoulderX * 1.3 + 0.18]), lift);
  const down = sm((T - S0('S19') - 0.2) / 0.7);
  if (T < S0('S19')) {   // mid-sandwich; frozen from 'Theo stopped chewing' (sandwich in the air) until he puts it down
    const frozenAt = W('S12', 'stopped'), chew = T < frozenAt;
    const lift = chew ? 0.75 + 0.25 * Math.sin(T * 1.7) : 1;
    const c = sandC(lift); X.sandwich.position.copy(c); X.sandwich.rotation.set(0, THEO.ry + PI / 2, 0.25);
    handsTo(theo, tBase, both(theo, c.clone().add(V(0, -0.05, 0)), 0.2));
    face(theo, T < S0('S03') ? 'm_happy' : T < S0('S04') ? 'm_puzzled' : T < frozenAt ? 'm_worried' : 'm_awkward');
    if (chew && T < S0('S03')) theo.lipSync = Math.max(0, Math.sin(T * 8)) * 0.35;
    motion(theo).lookAt(T < S0('S01') + 2.5 ? NH() : T < MIA_SIT_T ? MH() : T < S0('S05') ? MH() : T < S0('S08') ? X.plate.position.clone() : MH());
  } else {   // the sandwich goes down; then the talk: grips the table edge; on "MORE" slumps down onto his arms
    const c = sandC(1 - down); X.sandwich.position.copy(c); X.sandwich.rotation.set(0, THEO.ry + PI / 2, 0.25 * (1 - down));
    const slump = sm((T - S0('S25') + 0.1) / 1.2);
    const grip = T > S0('S23') - 0.2;
    handsTo(theo, { ...tBase, spine: [4 + 26 * slump, 0, 0], chest: [14 * slump, 0, 0], head: [-14 * slump, 0, 0] },
      down < 1 ? both(theo, c.clone().add(V(0, -0.05, 0)), 0.2) : grip ? both(theo, onTable(theo, 'L', { out: 0.42 + 0.15 * slump, wide: 0 }), 0.36 - 0.12 * slump) : { L: onTable(theo, 'L'), R: onTable(theo, 'R') });
    talk('theo', theo); face(theo, T < S0('S20') ? 'm_awkward' : T < S0('S21') ? 'm_sigh' : T < S0('S23') ? 'm_worried' : T < S0('S25') ? 'm_tired' : 'm_sleepy');
    motion(theo).lookAt(NH());
  }

  // ================= MIA
  const bagOn = (ch) => { const h = jw(ch, 'hip_L', [ch.p.shoulderX * 1.55, 0.25, 0.0]); X.bag.position.copy(h); X.bag.rotation.set(0, ch.root.rotation.y, 0); };
  X.plate.visible = T >= S0('S05') - 0.1 && T < T_GO + 30; if (T >= S0('S06') - 0.2) { X.plate.position.copy(PLATE); X.plate.rotation.set(0, 0.4, 0); }   // on the table (also when a render starts mid-scene) X.fork.visible = T >= S0('S07') - 0.3 && T < T_STAND;
  if (T < SH.sitDown.t0) {   // walking in down the aisle, bag on her shoulder, a hand on the strap, eyes front (ignores her old table)
    const x = miaWalkX(T); standAt(mia, x, AISLE, PI / 2); motion(mia).walk(1.15); bagOn(mia);
    handsTo(mia, ACT.stand, { L: SPOT.chest(mia, 'L') }); face(mia, 'g_sweet'); motion(mia).lookAt(V(x + 6, 2.6, AISLE - 0.6));
    mia.root.visible = T > T_DOOR - 0.6;
  } else if (T < MIA_SIT_T + 0.5) {   // the last steps, a turn, she sits right next to him
    const k0 = SH.sitDown.t0, walkEnd = MIA_SIT_T - 0.55;
    if (T < walkEnd) { const x = -3.4 + (T - k0) * 1.25; standAt(mia, Math.min(x, MIA_SEAT.x), AISLE - 0.15, PI / 2); motion(mia).walk(1.1); handsTo(mia, ACT.stand, { L: SPOT.chest(mia, 'L') }); bagOn(mia); }
    else { const s = sm((T - walkEnd) / 0.55), Lg = mia.p.thigh + mia.p.shin + mia.p.ankleH;
      mia.rootY = (SEAT - Lg) * s; mia.root.position.set(MIA_SEAT.x, mia.rootY, AISLE - 0.15 + (MIA_SEAT.z - AISLE + 0.15) * s); mia.root.rotation.set(0, PI / 2 + (MIA_SEAT.ry - PI / 2) * s, 0);
      M.mia.pose(s > 0.5 ? POSES.sit : ACT.stand); bagOn(mia); }
    face(mia, 'g_sweet'); motion(mia).lookAt(NH());
  } else if (T < T_STAND) {   // seated next to him
    sitAt(mia, MIA_SEAT.x, MIA_SEAT.z, MIA_SEAT.ry); const mBase = { ...POSES.sit, spine: [6, 0, 0] };
    const bagSeat = V(MIA_SEAT.x - 0.75, SEAT + 0.27, MIA_SEAT.z + 0.05); X.bag.position.copy(bagSeat); X.bag.rotation.set(0, PI / 2, 0);
    X.plate.position.copy(PLATE); X.plate.rotation.set(0, 0.4, 0);
    if (T < S0('S06') - 0.2) {   // pulls the plate out of the bag (both hands), sets it down; the steam
      const k = sm((T - S0('S05') - 0.2) / 1.1);
      const p = bagSeat.clone().add(V(0, 0.2, 0)).lerp(PLATE, k).add(V(0, Math.sin(k * PI) * 0.35, 0)); X.plate.position.copy(p);
      if (T < S0('S05')) handsTo(mia, mBase, { L: onTable(mia, 'L'), R: onTable(mia, 'R') });
      else if (k < 0.55) handsTo(mia, mBase, { L: p.clone().addScaledVector(sideOf(mia, 'L'), 0.2).add(V(0, 0.04, 0)), R: onTable(mia, 'R') });
      else handsTo(mia, mBase, both(mia, p.clone().add(V(0, 0.05, 0)), 0.28));
      motion(mia).lookAt(T < S0('S05') ? NH() : p); face(mia, 'g_sweet');
    } else if (T < S0('S08')) {   // "Hi," - cutting it into tiny pieces with the edge of the fork, left hand on the plate rim
      const saw = Math.sin(T * 9) * 0.05;
      handsTo(mia, mBase, { R: PLATE.clone().addScaledVector(sideOf(mia, 'R'), 0.14 + saw).add(V(0, 0.3, 0)), L: PLATE.clone().addScaledVector(sideOf(mia, 'L'), 0.3).add(V(0, 0.06, 0)) });
      talk('mia', mia); face(mia, speaker === 'mia' ? 'g_talk' : 'g_sweet'); motion(mia).lookAt(T < S0('S07') + 0.4 ? NH() : PLATE.clone().add(V(0, 0.3, 0)));
    } else if (T < S0('S12') + 0.6) {   // "Open." - the forkful up to his mouth, held; after the bite it comes back down
      const NHv = NH(), mouth = NHv.clone().add(V(0, -nick.p.headR * 0.55, 0)).addScaledVector(fwdOf(nick), nick.p.headR * 0.9);
      const offer = mouth.clone().addScaledVector(sideOf(nick, 'L'), nick.p.headR * 0.55).add(V(0, -0.05, 0));
      const up = sm((T - S0('S08') + 0.1) / 0.45) * (1 - sm((T - S0('S11') - 0.9) / 0.5));
      const bite = T > S0('S11') + 0.35 ? sm((T - S0('S11') - 0.35) / 0.3) * (1 - sm((T - S0('S11') - 0.8) / 0.3)) : 0;
      const tg = PLATE.clone().addScaledVector(sideOf(mia, 'R'), 0.14).add(V(0, 0.3, 0)).lerp(offer.clone().lerp(mouth, bite * 0.45), up);
      handsTo(mia, mBase, { R: tg, L: PLATE.clone().addScaledVector(sideOf(mia, 'L'), 0.3).add(V(0, 0.06, 0)) });
      X.fork.bite.visible = T < S0('S11') + 0.6;
      talk('mia', mia); face(mia, speaker === 'mia' ? 'g_talk' : T > S0('S11') + 0.5 ? 'g_happy' : 'g_sweet'); motion(mia).lookAt(NH());
    } else {   // watching him, chin on her hand (elbow on the table); during Brad she doesn't even notice him
      handsTo(mia, { ...mBase, spine: [12, 0, 0] }, { R: onTable(mia, 'R', { out: 0.45, wide: 0.15 }), L: onTable(mia, 'L', { out: 0.42, wide: 0.28 }) });
      face(mia, 'g_sweet'); motion(mia).lookAt(NH());
    }
  } else if (T < T_GO) {   // stands, the kiss on his cheek
    kissPose(T, gossip); bagOn(mia); face(mia, T > T_KISS - 0.1 ? 'g_happy' : 'g_sweet');
    if (!gossip) motion(mia).lookAt(NH()); else motion(mia).lookAt(NH());
  } else {   // leaves for class: walks down the aisle; a held look back over her shoulder (smile), then out
    const lb = T >= T_LOOKBACK && T < T_LOOKBACK_END, walked = Math.min(T, T_LOOKBACK) - T_GO + Math.max(0, T - T_LOOKBACK_END);
    const x = -1.2 - walked * 1.2; standAt(mia, x, AISLE, -PI / 2); bagOn(mia);
    if (!lb) motion(mia).walk(1.1);
    handsTo(mia, lb ? { ...ACT.stand, spine: [0, 14, 0], chest: [0, 16, 0] } : ACT.stand, { L: SPOT.chest(mia, 'L') });
    motion(mia).lookAt(lb ? NH() : V(x - 6, 2.6, AISLE)); face(mia, lb ? 'g_happy' : 'g_sweet');
    mia.root.visible = x > DOOR_X;
  }

  // ================= DANCE TEAM (table 3, facing the aisle): chatting -> one waves -> she walks past -> silence -> phone down
  const team = [t1, t2, t3, t4];
  team.forEach((g, i) => {
    sitAt(g, TEAMX[i], 1.35, 0.15 - i * 0.08); const base = { ...POSES.sit, spine: [5, 0, 0] };
    const passing = T > SH.enter.t0 + 1.0, gone = T > SH.sitDown.t0;
    if (i === 1) {   // t2: the phone; slowly lowers it to the table on "One girl slowly lowered her phone"
      const lower = sm((T - W('S04', 'lowered') + 0.2) / 1.3);
      if (lower <= 0) { X.tPhone.visible = true; X.tPhone.update(T, dt); X.flatPhone.visible = false; }
      else { X.tPhone.visible = false; X.flatPhone.visible = true; const hp = jw(g, 'chest', [0, 0.05, g.p.shoulderX * 1.2 + 0.2]); const p = hp.lerp(onTable(g, 'R', { out: 0.55, wide: 0.15, y: TOP + 0.02 }), lower); X.flatPhone.position.copy(p); X.flatPhone.rotation.set(-(1 - lower) * 1.1, g.root.rotation.y, 0); handsTo(g, base, { R: p.clone().add(V(0, 0.04, 0)), L: onTable(g, 'L') }); }
      face(g, gone ? 'g_skeptical' : passing ? 'g_puzzled' : 'g_smile');
      motion(g).lookAt(passing ? (T < S0('S05') ? (gone ? NH() : MH()) : NH()) : null);
    } else if (i === 2 && T > SH.pastTeam.t0 && T < SH.sitDown.t0) {   // t3 waves at her - Mia doesn't even look
      const waving = T < W('S02', 'Her') + 0.3, wv = waving ? SPOT.wave(g, 'R', T * 7.5, 0.18) : jw(g, 'shoulder_R').addScaledVector(fwdOf(g), 0.5).add(V(0, -0.1, 0)).lerp(onTable(g, 'R'), sm((T - W('S02', 'Her') - 0.3) / 1.0));
      handsTo(g, base, { R: wv, L: onTable(g, 'L') }); face(g, waving ? 'g_happy' : 'g_puzzled'); motion(g).lookAt(MH());
    } else {
      X.teamCups[i].position.copy(onTable(g, 'L', { out: 0.5, wide: 0.3, y: TOP + 0.13 }));
      handsTo(g, base, i === 0 ? { L: X.teamCups[0].position.clone().addScaledVector(sideOf(g, 'L'), 0.1).add(V(0, 0.02, 0)), R: onTable(g, 'R') } : { L: onTable(g, 'L'), R: onTable(g, 'R') });
      const chat = !passing; if (chat) { g.lipSync = Math.floor(T / 1.4 + i) % 3 === 0 ? Math.max(0, Math.sin(T * 11 + i)) * 0.45 : null; motion(g).lookAt(head(team[(i + 1) % 4])); face(g, Math.sin(T * 0.8 + i) > 0.3 ? 'g_xd' : 'g_smile'); }
      else { motion(g).lookAt(T < SH.sitDown.t0 ? MH() : NH()); face(g, i === 3 ? 'g_skeptical' : 'g_puzzled'); }
    }
  });
  X.tPhone.visible = X.tPhone.visible && !gossip;

  // ================= the whisperers (table 5): eating -> the whisper -> both staring at Nick + Mia
  sitAt(w1, WHIS.w1.x, WHIS.w1.z, WHIS.w1.ry); sitAt(w2, WHIS.w2.x, WHIS.w2.z, WHIS.w2.ry);
  { const lean = sm((T - S0('S13') - 0.2) / 0.5) * (1 - sm((T - E0('S14') - 0.3) / 0.5)), toW2 = head(w2).sub(head(w1)); toW2.y = 0; toW2.normalize();
    const sd = sideOf(w1, 'L').dot(toW2) > 0 ? 'L' : 'R', H1 = head(w1), R1 = w1.p.headR;
    const cupH = H1.clone().addScaledVector(sideOf(w1, sd), R1 * 1.08).add(V(0, -R1 * 0.35, 0)).addScaledVector(fwdOf(w1), R1 * 0.35);
    handsTo(w1, { ...POSES.sit, spine: [6, 0, 0], chest: [0, 0, (sd === 'L' ? 1 : -1) * 14 * lean] }, lean > 0.3 ? { [sd]: cupH, [sd === 'L' ? 'R' : 'L']: onTable(w1, sd === 'L' ? 'R' : 'L') } : { L: onTable(w1, 'L'), R: onTable(w1, 'R') });
    handsTo(w2, { ...POSES.sit, spine: [6, 0, 0] }, { L: onTable(w2, 'L'), R: onTable(w2, 'R') });
    talk('w1', w1); face(w1, lean > 0.3 ? 'g_sly' : 'g_curious'); face(w2, T > S0('S13') ? 'g_curious' : 'g_smile');
    const look = T > S0('S08') ? MH().lerp(NH(), 0.5) : null; motion(w1).lookAt(look); motion(w2).lookAt(look); }

  // ================= BRAD: down the aisle with his tray -> looks -> glasses down -> BONK -> glasses up, walks on
  const tB = W('S16', 'pillar') + 0.1, bradStart = SH.bradWalk.t0 - 0.3, stopX = PILLAR.x - PILLAR_R - 0.75;
  const bradOn = T > bradStart - 0.2 && T < SH.kiss.t0;
  brad.root.visible = bradOn;
  X.bradTray.visible = bradOn;
  if (bradOn) {
    let x, z = AISLE, walking = true, ry = PI / 2;
    if (T < tB) { x = Math.min(stopX, -6.0 + (T - bradStart) * ((stopX + 6.0) / (tB - bradStart))); }
    else if (T < S0('S17') + 0.9) { const r = sm((T - tB) / 0.25) * (1 - 0.4 * sm((T - tB - 0.3) / 0.6)); x = stopX - r * 0.22; walking = false; }
    else { const k = T - S0('S17') - 0.9; x = stopX - 0.13 + k * 1.0; z = AISLE + Math.min(1.0, k * 1.2); ry = PI / 2 - (k < 0.8 ? 0.5 : 0); }
    standAt(brad, x, z, ry); if (walking) motion(brad).walk(0.8);
    const bonk = T >= tB && T < tB + 0.35 ? Math.sin((T - tB) / 0.35 * PI) : 0;
    const look = T < W('S15', 'looked') ? null : T < W('S15', 'looked', 1) ? MH() : T < W('S15', 'Slowly') ? NH() : T < tB ? MH() : null;
    // the sunglasses: two fingers on the bridge -> pulled down off his eyes into his hand (eyes WIDE) ... after the bonk: back on
    const tSl = W('S15', 'Slowly') - 0.05, tUp = W('S17', 'sunglasses') - 0.55;
    const reachUp = sm((T - tSl) / 0.45), pullDown = sm((T - tSl - 0.5) / 0.7), backUp = sm((T - tUp) / 0.5), drop = sm((T - tUp - 0.75) / 0.4);
    const inHand = T > tSl + 0.5 && T < tUp + 0.5;
    const trayC = holdPoint(brad, 0.38, 0.35).add(V(0, bonk * 0.08, 0)); X.bradTray.position.copy(trayC); X.bradTray.rotation.set(bonk * 0.2, ry, 0);
    const BH = head(brad), Rb = brad.p.headR, bridge = jw(brad, 'head', [-Rb * 0.55, Rb * 0.8, Rb * 1.0])   /* the right hinge of the frame */, chestHold = jw(brad, 'chest', [-0.12, 0.2, brad.p.shoulderX * 1.25 + 0.2]);
    const tgs = both(brad, trayC, 0.38), gs = sideOf(brad, 'R').dot(bridge.clone().sub(jw(brad, 'chest'))) > 0.02 ? 'R' : 'L';   // whichever hand is on the glasses' side (never across the face)
    X.gSide = X.gSide && T > tSl - 0.1 && T < tUp + 1.3 ? X.gSide : gs;
    const gH = X.gSide, chestHoldS = jw(brad, 'chest', [(gH === 'L' ? 1 : -1) * 0.12, 0.2, brad.p.shoulderX * 1.25 + 0.2]);
    if (T > tSl && T < tUp) tgs[gH] = tgs[gH].clone().lerp(bridge, reachUp).lerp(chestHoldS, pullDown);
    else if (T >= tUp && T < tUp + 1.2) tgs[gH] = chestHoldS.clone().lerp(bridge, backUp).lerp(tgs[gH], drop);
    handsTo(brad, { ...ACT.stand, head: [bonk * -18, 0, 0], spine: [bonk * -8, 0, 0] }, tgs);
    if (X.sg) { X.sg.visible = !inHand; X.sgHand.visible = inHand && X.gSide === 'R'; X.sgHandL.visible = inHand && X.gSide === 'L'; }
    const glassesDown = inHand ? 1 : 0;
    motion(brad).lookAt(look);
    face(brad, T < W('S15', 'looked') ? 'm_cocky' : T < tB ? (glassesDown > 0.5 ? 'm_awkward' : 'm_suspicious') : T < S0('S17') ? 'm_pain' : 'm_cocky');
    if (T > tB && T < tB + 1.4) X.stars.forEach((s, i) => { const a = (T - tB) * 5 + i / 5 * PI * 2; s.position.copy(BH).add(V(Math.cos(a) * Rb * 1.2, Rb * 1.05, Math.sin(a) * Rb * 1.2)); s.material.opacity = 0.9 * (1 - (T - tB) / 1.4); });
  } else if (X.sg) { X.sg.visible = true; X.sgHand.visible = false; X.sgHandL.visible = false; }

  // steam from the warm pancakes
  if (X.plate.visible && T < S0('S09')) X.steam.forEach((s, i) => { const k = ((T * 0.45 + i / 7) % 1); s.position.copy(X.plate.position).add(V(Math.sin(i * 2.3 + T) * 0.12, 0.3 + k * 0.9, Math.cos(i * 1.7) * 0.1)); s.material.opacity = 0.35 * Math.sin(k * PI); });

  // the room: heads turn to her on the way in; the whole cafeteria turns at the kiss
  const crowd = cafe.crowd;
  if (!X.reacted) { X.reacted = 1; X.ex.react(() => (mia.root.visible ? head(mia) : V(-14, 2.5, AISLE)), SH.enter.t0 + 0.3, SH.sitDown.t0 + 1.2, { range: 6.5, exprG: 'curious', exprM: 'curious' });
    X.ex.react(() => head(nick).lerp(head(mia), 0.5), T_KISS - 0.1, S0('S20') - 0.2, { range: 40, exprG: 'starry', exprM: 'curious' }); }
  X.ex.update(t, dt);

  // ================= CAMERAS
  const cheat = (ch, other) => { motion(ch).lookAt(head(other).lerp(studio.camera.position, 0.35)); };
  const N = NH(), Mh = MH(), Th = TH();
  if (sh.id === 'est') {   // wide, chest height across the room: Theo mid-sandwich facing us-ish, Nick's back three-quarter
    camMove(studio, V(3.2, 3.5, 5.3), V(2.9, 3.45, 5.2), V(-0.3, 2.35, 2.6), V(-0.3, 2.35, 2.8), 38, u);   // from the table end, behind Nick's shoulder: Theo's face, mid-bite
  } else if (sh.id === 'enter') {   // from down the aisle: the doors swing, she walks in towards us
    camMove(studio, V(-5.6, 3.3, AISLE + 0.3), V(-6.0, 3.3, AISLE + 0.3), V(-13.5, 2.6, AISLE), V(miaWalkX(SH.pastTeam.t0), 2.6, AISLE), 40, u);
  } else if (sh.id === 'pastTeam') {   // tracking with her along the aisle; the dance table in the foreground, one girl waving
    const x = miaWalkX(t); camMove(studio, V(x + 3.8, 3.2, AISLE + 0.4), V(x + 3.6, 3.2, AISLE + 0.4), V(x, 2.5, AISLE - 1.6), V(x, 2.5, AISLE - 1.5), 42, u);   // ahead of her in the aisle, the dance table on the left
  } else if (sh.id === 'teamWatch') {   // over her shoulder: the dance team watching her walk past - she never looks
    const x = miaWalkX(t); camMove(studio, V(x - 2.6, 3.4, AISLE + 1.4), V(x - 2.2, 3.4, AISLE + 1.4), V(-9.2, 2.4, 1.6), V(-9.0, 2.4, 1.6), 38, u);
  } else if (sh.id === 'sitDown') {   // from behind Theo: she arrives behind Nick and sits right next to him; he freezes
    camMove(studio, V(3.3, 3.9, -0.7), V(3.0, 3.85, -0.5), V(-0.8, 2.5, 4.8), V(-0.7, 2.45, 4.7), 38, u);
  } else if (sh.id === 'quiet') {   // the dance team table, silent, staring
    camMove(studio, V(-3.4, 4.3, 1.7), V(-3.7, 4.25, 1.65), V(-9.3, 2.3, 1.5), V(-9.3, 2.3, 1.5), 36, u);   /* from Nick's side: their staring FACES */
  } else if (sh.id === 'phoneDown') {   // the girl who slowly lowers her phone
    const H2 = head(t2); camMove(studio, H2.clone().add(V(1.9, 0.35, 1.4)), H2.clone().add(V(1.75, 0.3, 1.3)), H2.clone().add(V(-0.2, -0.6, 0.25)), H2.clone().add(V(-0.2, -0.7, 0.3)), 40, u);   // low side angle: the phone coming down to the table
  } else if (sh.id === 'bag' || sh.id === 'warm') {   // the plate comes out of her bag / still warm: steam
    const c = PLATE.clone(); if (sh.id === 'bag') camMove(studio, V(-1.3, 3.05, 1.9), V(-1.25, 3.0, 2.05), c.clone().add(V(-0.35, 0.35, 0.6)), c.clone().add(V(0, 0.3, 0.3)), 38, u);
    else camMove(studio, c.clone().add(V(0.25, 0.95, -1.35)), c.clone().add(V(0.2, 0.85, -1.15)), c.clone().add(V(0, 0.25, 0)), c.clone().add(V(0, 0.25, 0)), 34, u);
  } else if (sh.id === 'noExplain') {   // the three of them: Theo and Nick staring at the plate, she just smiles
    camMove(studio, V(-4.4, 3.2, 3.2), V(-4.1, 3.15, 3.2), V(-0.5, 2.5, 3.2), V(-0.5, 2.5, 3.25), 36, u);
  } else if (sh.id === 'hi' || sh.id === 'iknow') {   // Mia from across the table, 3/4, Nick's shoulder soft at the edge
    camMove(studio, Mh.clone().add(V(1.6, 0.1, -2.1)), Mh.clone().add(V(1.5, 0.1, -1.95)), Mh.clone().add(V(0.1, -0.35, 0)), Mh.clone().add(V(0.1, -0.35, 0)), 34, u); studio.dofAmt = 0.4;   // from Nick's side, in front: her face turned to him
  } else if (sh.id === 'cutting') {   // her hands: the fork cutting tiny pieces
    camMove(studio, PLATE.clone().add(V(-0.9, 1.05, -1.2)), PLATE.clone().add(V(-0.8, 0.95, -1.05)), PLATE.clone().add(V(0, 0.3, 0.05)), PLATE.clone().add(V(0.05, 0.3, 0.05)), 34, u);
  } else if (sh.id === 'open') { ots(studio, mia, nick, u, { side: -1, wide: 1.85 });
  } else if (sh.id === 'feedSelf') {   // Nick from across the table, leaning back from the fork
    camMove(studio, N.clone().add(V(-1.9, -0.05, -1.9)), N.clone().add(V(-1.75, -0.05, -1.75)), N.clone().add(V(-0.1, -0.35, 0)), N.clone().add(V(-0.1, -0.35, 0)), 34, u); studio.dofAmt = 0.4;   // from Mia's side, in front
  } else if (sh.id === 'opened') {   // side-on from the table end: he leans in and takes the bite
    ots(studio, nick, mia, u, { side: 1, wide: 2.4 });   /* over Mia's shoulder: his face as he takes the bite */
  } else if (sh.id === 'theoFrozen') {   // Theo frozen, sandwich in the air; slow push in
    camMove(studio, Th.clone().add(V(-0.45, 0.45, 2.6)), Th.clone().add(V(-0.38, 0.42, 2.15)), Th.clone().add(V(0, -0.45, 0)), Th.clone().add(V(0, -0.4, 0)), 34, u, { ease: (x) => x });   /* clear of Nick's head */
  } else if (sh.id === 'whisper') {   // two tables over: she leans in and whispers; the friend's eyes on them
    const c = head(w1).lerp(head(w2), 0.5); camMove(studio, c.clone().add(V(-2.0, 0.25, 2.7)), c.clone().add(V(-1.8, 0.2, 2.5)), c.clone().add(V(0, -0.35, 0)), c.clone().add(V(0, -0.35, 0)), 36, u);
  } else if (sh.id === 'bradWalk') {   // Brad strolling the aisle with his tray, heads turning to them as he passes
    const B = head(brad); camMove(studio, B.clone().add(V(3.6, 0.1, 0.6)), B.clone().add(V(3.6, 0.1, 0.6)), B.clone().add(V(0, -0.9, -0.3)), B.clone().add(V(0, -0.9, -0.3)), 40, u);   // ahead of him in the aisle
  } else if (sh.id === 'glasses') {   // MCU: the sunglasses slowly come down
    const B = head(brad); camMove(studio, B.clone().add(V(1.2, -0.35, -2.6)), B.clone().add(V(1.1, -0.35, -2.4)), B.clone().add(V(0, -0.35, 0)), B.clone().add(V(0, -0.35, 0)), 32, u);
  } else if (sh.id === 'again') {   // his POV-ish over the shoulder: Mia, chin on her hand, only looking at Nick
    camMove(studio, V(3.2, 3.4, 2.2), V(3.0, 3.35, 2.3), V(-0.3, 2.7, 5.0), V(-0.3, 2.7, 5.1), 40, u);   // from the front: Mia only has eyes for Nick, Brad staring behind them
  } else if (sh.id === 'pillar') {   // wide: he walks, still staring back at them... straight into the pillar
    camMove(studio, V(1.2, 3.1, 0.2), V(1.4, 3.1, 0.3), V(2.6, 2.6, AISLE), V(3.0, 2.6, AISLE), 42, u);
  } else if (sh.id === 'shadesOn') {   // closer: glasses back up with one finger, cool, walks on around it
    const B = head(brad); camMove(studio, B.clone().add(V(2.0, -0.1, 2.2)), B.clone().add(V(2.1, -0.1, 2.1)), B.clone().add(V(0, -0.45, 0)), B.clone().add(V(0.3, -0.45, 0)), 36, u);
  } else if (sh.id === 'kiss') {   // from Theo's side: she stands, bends, kisses his cheek
    camMove(studio, V(-0.45, 3.15, 2.35), V(-0.45, 3.1, 2.5), N.clone().lerp(Mh, 0.4).add(V(0, -0.25, 0)), N.clone().lerp(Mh, 0.4).add(V(0, -0.2, 0)), 34, u); studio.dofAmt = 0.25;
  } else if (sh.id === 'cafeWide') {   // the whole cafeteria frozen, every head turned; she walks out (and looks back once)
    camMove(studio, V(6.5, 5.8, -6.5), V(6.0, 5.6, -6.0), V(-2.0, 1.8, 4.6), V(-3.0, 1.8, 4.8), 46, u);
  } else if (sh.id === 'sandwichDown') {   // the sandwich finally goes down
    const c = onTable(theo, 'L', { out: 0.5, wide: 0, y: TOP + 0.1 }); camMove(studio, c.clone().add(V(1.1, 0.9, 1.0)), c.clone().add(V(0.95, 0.8, 0.85)), c.clone().add(V(0, 0.35, 0)), c.clone().add(V(0, 0.2, 0)), 34, u);
  } else if (sh.id === 'bro' || sh.id === 'sitDown2' || sh.id === 'more') { ots(studio, theo, nick, u, { side: -1, wide: sh.id === 'more' ? 1.75 : 1.6 });
  } else if (sh.id === 'me' || sh.id === 'areSitting') { single(studio, nick, theo, u, { side: 1, angle: 36 });
  } else if (sh.id === 'quietLong') {   // the long silence: side-on two-shot down the table
    camMove(studio, V(4.0, 3.0, 3.0), V(3.7, 2.95, 3.0), V(-0.2, 2.45, 3.0), V(-0.2, 2.45, 3.0), 34, u);
  } else if (gossip) {   // the photo: someone two tables over, at the moment of the kiss - shaky, soft, slightly tilted
    const c = N.clone().lerp(Mh, 0.45); studio.setCamera({ pos: [6.8, 3.0, 2.2], target: c.clone().add(V(0, 0.2, 0)).toArray(), fov: 30, roll: -4 });
    studio.dofAmt = 1.6; if (studio.dof) studio.dof.focus = 1.2;
  }

  if (['hi', 'iknow', 'open'].includes(sh.id)) cheat(mia, nick); if (sh.id === 'feedSelf') cheat(nick, mia);
  if (sh.id === 'opened' || gossip) theo.root.visible = false;   // (he is behind the lens here)
  X.kissScr = null; if (sh.id === 'kiss' && t > T_KISS && t < T_KISS + 1.3) { const p = N.clone().lerp(Mh, nick.p.headR / (nick.p.headR + mia.p.headR)).add(V(0, -nick.p.headR * 0.1, 0)).addScaledVector(fwdOf(nick), nick.p.headR * 0.35).project(studio.camera); X.kissScr = [(p.x + 1) * 960, (1 - p.y) * 540, (t - T_KISS) / 1.3]; }
  // ================= overlay + captions
  const fu = studio.final?.uniforms; let whip = 0;
  if (WHIPS.has(sh.id) && t - sh.t0 < 0.14) whip = (1 - (t - sh.t0) / 0.14) * 0.18;
  const nx = SHOTS[SHOTS.indexOf(sh) + 1]; if (nx && WHIPS.has(nx.id) && sh.t1 - t < 0.1) whip = -(1 - (sh.t1 - t) / 0.1) * 0.18;
  if (fu) { if (fu.uWhip) fu.uWhip.value = whip; if (fu.uGlitch) fu.uGlitch.value = 0; if (fu.uLid) fu.uLid.value = 0; fu.uFade.value = 0; fu.uRewind.value = 0; if (fu.uGrain) fu.uGrain.value = 0; }
  drawOverlay(X.ov, sh, t);
  let txt = '', dlg = false; for (const l of TM.lines) for (const c of l.chunks) if (t >= c.start && t < c.end + 0.12) { txt = c.text; dlg = !!SPEAK[l.id]; }
  txt = txt.replace(/["“”]/g, '').trim(); X.cap.textContent = txt && dlg ? '“' + txt + '”' : txt;
  if (cut) for (const c of Object.values(cast)) motion(c).snapNext = true;
  X.sunMotes.update(studio.camera, t, studio.h || 1080); X.sunMotes.points && (X.sunMotes.points.visible = !gossip && !a.noMotes);
  coverSplits(studio, sh, t, SPLITS, cast);   /* 2026-11-29: extra cuts = frontal face close-ups inside long holds (reference pace) */
  applyBeats(t, BEATS, cast);   /* 2026-11-30: word-timed acting gestures (fx/beats.js) */
  frameGuard(studio);   /* 2026-11-30: reference framing - no extras crowding/blocking the face, heads never cut at the top */
  impactFx(studio, t, IMPACTS, cast);   /* 2026-11-30: impact frames + 2D emanata (fx/impact.js) */
  for (let k = 0; k < (a.warm || 1); k++) studio.render(k ? 0 : dt);
}

// for tests/check_episode.js
export function checkInfo(t) {
  if (!X) return {};
  let sp = null; for (const id in SPEAK) if (t >= S0(id) && t < E0(id)) sp = SPEAK[id];
  const sh = SHOTS.find((s) => t < s.t1);
  const onCam = sh && ['hi', 'iknow', 'open', 'feedSelf', 'bro', 'me', 'sitDown2', 'areSitting', 'more', 'whisper'].includes(sh.id);
  return { speaker: onCam && sp ? X.cast[sp] : null, hands: { entries: () => [...X.hands.entries()] } };
}
export function _dbgGlasses() { const b = X.cast.brad, sg = X.sg; return { sg0: X.sg0, R: b.p.headR, sc: sg?.parent.getWorldScale(V()).toArray(), parent: sg?.parent?.name, kids: sg?.children.map((c) => c.position.toArray().map((v) => +v.toFixed(3))) }; }
export function _dbgReach() { const o = {}; for (const id of ['nick', 't1', 't3', 'theo', 'mia']) { const c = X.cast[id]; const sh = jw(c, 'shoulder_L'), tg = onTable(c, 'L'); o[id] = { arm: +(c.p.upperArm + c.p.foreArm).toFixed(3), d: +sh.distanceTo(tg).toFixed(3), shY: +sh.y.toFixed(2), tgY: +tg.y.toFixed(2), horiz: +Math.hypot(sh.x - tg.x, sh.z - tg.z).toFixed(2), hand: (c.p.handR ?? c.p.hand ?? null) }; } return o; }
export function _dbgGrid() { const out = {}; for (const id of ['nick', 't1', 'theo', 'mia', 'w1']) { const c = X.cast[id], res = []; for (const o of [0.35, 0.45, 0.55, 0.65]) for (const w of [0.2, 0.3, 0.42, 0.55]) { const pose = { ...POSES.sit, spine: [6, 0, 0] }; const tg = onTable(c, 'L', { out: o, wide: w }); const m = reach(c, 'L', tg, pose, { iters: 260 }); res.push(`${o}/${w}:${m.toFixed(2)}`); } out[id] = res.join(' '); } return out; }
export function _dbgNear() { const th = X.cast.theo.root.position, o = []; for (const p of X.ex.people) { const q = p.ch.root.position; const d = Math.hypot(q.x - th.x, q.z - th.z); if (d < 2.6) o.push([p.ch.root.name || p.mode, +q.x.toFixed(2), +q.y.toFixed(2), +q.z.toFixed(2), +d.toFixed(2), p.mode]); } return { theo: th.toArray().map((v) => +v.toFixed(2)), o }; }
