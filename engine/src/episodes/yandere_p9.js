// PART 9 (finale) - s83 "What If You Wished Your Crush Was Obsessed With You?"  (2026-11-29)
// Morning: back to the shop ("Four dollars. Plus tax.") -> Theo's dorm, the box shoved into his hands -> Lambo / abs -> "THEO." ->
// "I wish-" ... *snap* from the hallway, a far-away jingle -> the door creaks open: Mia, a broken stick, the widest smile ->
// "What did you wish for?" -> she locks the door -> "You'll find out." -> she BLINKS -> you can't remember why you were scared.
// Grammar (reference): ~2.4 s cuts, push-ins accelerating into the cut, whips on location jumps, held reaction beats.
// Rules: heads in frame (ECU inserts only by design), contact touches, hands ON things, no ring eyes on Nick, alive layer, subtle motes.
import * as THREE from 'three';
import { buildBeats, applyBeats } from '../fx/beats.js';
import { buildImpacts, impactFx } from '../fx/impact.js';
import { frameGuard, coverSplits } from '../fx/coverage.js';
const SPLITS = { d_okayB: [[0, 'nick', { ang: 0.3 }]], d_what: [[0, 'nick', { ang: 0.3 }]] };   // auto frontal cut that keeps Theo's beanie out of the lens
import TM from './yandere_p9_timing.js';
import { buildNickRoom, BED } from '../env/yandere_p3_sets.js';
import { bakeNickRoom, bakePending } from '../fx/baked.js';
import { buildDormExterior } from '../env/yandere_p9_sets.js';
import { buildThrift, wishBox, std } from '../env/yandere_p2_sets.js';
import { motion, ACT } from '../motion.js';
import { POSES } from '../rig.js';
import { reach } from '../ik.js';
import { fidget, spot as SPOT, both, holdPoint, reachable } from '../acting.js';

const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
const PI = Math.PI, clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const sm = (x) => { x = clamp(x); return x * x * (3 - 2 * x); };
const accel = (u) => 0.62 * u + 0.38 * u * u;
const LN = Object.fromEntries(TM.lines.map((l) => [l.id, l]));
const norm = (s) => s.toLowerCase().replace(/[^a-z0-9']/g, '');
function W(id, w, n = 0) { const l = LN[id]; let k = 0; for (const x of l.words) if (norm(x.w).startsWith(norm(w))) { if (k++ === n) return x.s; } return l.start; }
const S0 = (id) => LN[id].start, E0 = (id) => LN[id].end;
function cutAt(id, f) { const l = LN[id], tt = l.start + (l.end - l.start) * f; let b = l.start; for (const x of l.words) if (Math.abs(x.s - tt) < Math.abs(b - tt)) b = x.s; return b - 0.06; }
export const TOTAL = TM.duration + 10.2;   /* + a beat of black, then the silent tag in the shop */
const SPEAK = { X02: 'nick', X04: 'old', X06: 'nick', X07: 'theo', X08: 'nick', X09: 'theo', X11: 'theo', X17: 'mia', X18: 'nick', X20: 'mia' };
const BEATS = buildBeats(TM, SPEAK); const IMPACTS = buildImpacts(TM, SPEAK);

const ROOM = 0, THRIFT = 600, LAWN = 300;
const SHOTS = [
  ['s_run', 0, 'shop'], ['s_runB', 1.55, 'shop'], ['s_need', S0('X02') - 0.1, 'shop'], ['s_slide', S0('X03') - 0.1, 'shop'], ['s_slideB', cutAt('X03', 0.5), 'shop'],
  ['s_four', S0('X04') - 0.1, 'shop'], ['s_tax', W('X04', 'Plus') - 0.08, 'shop'],
  ['d_burst', S0('X05') - 0.15, 'dorm'], ['d_shove', cutAt('X05', 0.55), 'dorm'], ['d_bro', S0('X06') - 0.1, 'dorm'], ['d_broB', cutAt('X06', 0.5), 'dorm'],
  ['d_lambo', S0('X07') - 0.1, 'dorm'], ['d_lamboB', W('X07', 'Like') - 0.08, 'dorm'], ['d_lamboC', W('X07', 'Or', 1) - 0.08, 'dorm'], ['d_theo', S0('X08') - 0.06, 'dorm'], ['d_okay', S0('X09') - 0.1, 'dorm'], ['d_okayB', W('X09', 'Normal') - 0.08, 'dorm'],
  ['d_hold', S0('X10') - 0.1, 'dorm'], ['d_holdB', W('X10', 'Took') - 0.08, 'dorm'], ['d_wish', S0('X11') - 0.12, 'dorm'],
  ['d_heard', S0('X12') - 0.25, 'dorm'], ['d_heardB', W('X12', 'From') - 0.08, 'dorm'], ['d_snap', S0('X13') - 0.3, 'dorm'], ['d_jingle', S0('X14') - 0.1, 'dorm'], ['d_jingleB', cutAt('X14', 0.5), 'dorm'],
  ['d_creak', S0('X15') - 0.1, 'dorm'], ['d_mia', S0('X16') - 0.1, 'dorm'], ['d_miaB', W('X16', 'Holding') - 0.08, 'dorm'], ['d_miaC', W('X16', 'Smiling') - 0.08, 'dorm'], ['d_miaD', cutAt('X16', 0.86), 'dorm'],
  ['d_shop', S0('X17') - 0.1, 'dorm'], ['d_shopB', W('X17', 'The') - 0.08, 'dorm'], ['d_shopC', W('X17', 'so') - 0.08, 'dorm'], ['d_what', S0('X18') - 0.1, 'dorm'], ['d_whatB', W('X18', 'What') - 0.08, 'dorm'],
  ['d_step', S0('X19') - 0.1, 'dorm'], ['d_close', W('X19', 'Closed') - 0.08, 'dorm'], ['d_lock', W('X19', 'Locked') - 0.08, 'dorm'],
  ['d_find', S0('X20') - 0.1, 'dorm'], ['d_findB', W('X20', "You'll") - 0.08, 'dorm'], ['d_blink', S0('X21') - 0.1, 'dorm'], ['d_first', W('X21', 'For') - 0.08, 'dorm'],
  ['d_daze', S0('X22') - 0.1, 'dorm'], ['d_dazeB', cutAt('X22', 0.42), 'dorm'], ['d_couple', cutAt('X22', 0.78), 'dorm'], ['d_out1', S0('X23') - 0.3, 'dorm'], ['d_out2', W('X23', 'And') - 0.08, 'dorm'], ['d_wide', W('X23', 'Comment') - 0.08, 'dorm'], ['d_ext', W('X23', 'and', 1) - 0.3, 'lawn'], ['d_black', TM.duration + 0.4, 'shop'], ['d_tag', TM.duration + 2.0, 'shop'], ['d_tagB', TM.duration + 6.4, 'shop'],
].map(([id, t0, loc]) => ({ id, t0: Math.max(0, t0), loc }));
SHOTS.forEach((s, i) => { s.t1 = i + 1 < SHOTS.length ? SHOTS[i + 1].t0 : TOTAL; });
export const SHOT_LIST = SHOTS;
const SH = Object.fromEntries(SHOTS.map((s) => [s.id, s]));
const WHIPS = new Set(['d_burst', 'd_theo', 'd_snap', 'd_ext']);

const MIA = { hair: 'goldCurls', hoops: '#f2b630', outfit: 'blouseCardi', collarBow: '#e0306e', skirtLen: 0.5,
  colors: { hair: '#ffd23a', hairDark: '#e0961a', hairLight: '#fff6b8', hairLine: '#b4680e', top: '#fbf6f2', outer: '#f4a6c6', skirt: '#4a2a5a', pants: '#4a2a5a', accent: '#ffffff', shoe: '#2a1a2e' },
  face: { sultry: 0.62, colorIris: true, irisDark: '#5a1a7a', irisLight: '#e070d8' } };
const OLD = { id: 'old', build: 'male', glasses: null, hair: 'longPart', outfit: 'flannelTee', beard2d: { color: '#6b4a30', dark: '#3a2414', light: '#a07a52' }, shoe: 'oxford',
  colors: { hair: '#5a3a22', hairDark: '#3a2414', hairLight: '#9a8a7a', top: '#6a7048', graphic: '', outer: '#8a5a32', pants: '#3a3a44', shoe: '#2a1a12' }, face: { eyeR: 0.07, wrinkles: true } };

// ------------------------------------------------------------------ helpers
let X = null;
function head(ch) { ch.root.updateMatrixWorld(true); return ch.J.head.localToWorld(V(0, ch.p.headR * 0.92, 0)); }
function standAt(ch, x, z, ry, y = 0) { ch.rootY = y; ch.root.position.set(x, y, z); ch.root.rotation.set(0, ry, 0); }
function sitAt(ch, x, z, ry, seat) { const Lg = ch.p.thigh + ch.p.shin + ch.p.ankleH; ch.rootY = seat - Lg; ch.root.position.set(x, ch.rootY, z); ch.root.rotation.set(0, ry, 0); }
const jw = (ch, j, off = [0, 0, 0]) => { ch.root.updateMatrixWorld(true); return ch.J[j].localToWorld(new THREE.Vector3(...off)); };
const faceTo = (a, b) => Math.atan2(b.x - a.x, b.z - a.z);
const RELAX = { ...ACT.stand, ...ACT.relaxed };
const IKP = new Map();
function handsTo(ch, base, targets) {
  const prev = IKP.get(ch), pose = { ...base }, ex = motion(ch).extra;
  if (ex) for (const k of ['spine', 'chest']) pose[k] = (base[k] || [0, 0, 0]).map((v, i) => v + ex[k][i]);
  for (const sd of Object.keys(targets)) if (prev?.['shoulder_' + sd]) { pose['shoulder_' + sd] = [...prev['shoulder_' + sd]]; pose['elbow_' + sd] = [...prev['elbow_' + sd]]; }
  for (const [sd, tg0] of Object.entries(targets)) { const tg = fidget(ch, sd, reachable(ch, sd, tg0)); reach(ch, sd, tg, pose, { iters: prev ? 45 : 220 }); X.hands.set(ch.root.uuid + sd, tg.clone()); }
  for (const k of ['spine', 'chest']) { if (base[k]) pose[k] = [...base[k]]; else delete pose[k]; }
  const mo = motion(ch); mo.holding = { ...(mo.holding || {}) }; for (const sd of Object.keys(targets)) mo.holding[sd] = true;
  if (mo.walkSpeed > 0.05) { mo.postReach = { ...(mo.postReach || {}) }; for (const [sd, tg] of Object.entries(targets)) mo.postReach[sd] = tg.clone(); }
  IKP.set(ch, pose); motion(ch).pose(pose); return pose;
}
function camMove(studio, p0, p1, t0, t1, fov, u, { ease = accel, roll0 = 0, roll1 = 0 } = {}) {
  const k = ease(u); studio.setCamera({ pos: p0.clone().lerp(p1, k).toArray(), target: t0.clone().lerp(t1, k).toArray(), fov, roll: roll0 + (roll1 - roll0) * k });
}
const face = (ch, e) => { if (X.expr[ch.root.uuid] !== e) { X.expr[ch.root.uuid] = e; ch.setExpression(e); } };
function stickProp(broken = false) {
  const g = new THREE.Group(), m = std('#a8743a', { rough: 0.8 });
  if (!broken) { const s = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.035, 0.8, 8), m); s.rotation.z = PI / 2; g.add(s); }
  else for (const sd of [-1, 1]) { const s = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.035, 0.38, 8), m); s.rotation.z = PI / 2 + sd * 0.35; s.position.set(sd * 0.22, sd * 0.03, 0); g.add(s);
    const sp = new THREE.Mesh(new THREE.ConeGeometry(0.04, 0.08, 6), std('#e8c890')); sp.position.set(sd * 0.03, 0, 0); sp.rotation.z = -sd * PI / 2; g.add(sp); }
  return g;
}

// ------------------------------------------------------------------ build
function build(studio) {
  studio.clear(); if (studio.bg) studio.bg.visible = false;
  const shop = buildThrift(THRIFT); studio.scene.add(shop.root);
  const lawn = buildDormExterior(LAWN); studio.scene.add(lawn.root); lawn.back = new THREE.Group();
  const room = bakeNickRoom(buildNickRoom(ROOM)); studio.scene.add(room.root); if (room.duvet) room.duvet.visible = true;
  { const wm = new THREE.MeshStandardMaterial({ color: '#7a8a6a', roughness: 0.92 });   /* close Theo's room: right + front walls (one-sided) */
    const rw = new THREE.Mesh(new THREE.PlaneGeometry(13, 7.2), wm); rw.position.set(8, 3.6, 0); rw.rotation.y = -PI / 2; room.root.add(rw);
    const fw = new THREE.Mesh(new THREE.PlaneGeometry(16, 7.2), wm); fw.position.set(0, 3.6, 6.5); fw.rotation.y = PI; room.root.add(fw); }
  /* Theo's room, not Nick's: sage walls */
  room.root.traverse((o) => { if (o.isMesh && o.material?.map && o.geometry?.parameters?.height > 6 && o.material.color) o.material.color.set('#b8c8a0'); });
  const nick = studio.add('mc2NoHat', { id: 'nick' }), mia = studio.add('girl', { id: 'mia', ...MIA }), theo = studio.add('theoS74', { id: 'theo' }), old = studio.add('gupta', OLD);
  const cast = { nick, mia, theo, old };
  for (const c of Object.values(cast)) { c.anim = null; c.autoBlink = false; c.collide = { hands: false }; }
  if (studio.collisions) for (const [a, b] of [['nick', 'theo'], ['nick', 'mia'], ['theo', 'mia']]) studio.collisions.allow(a, b);
  const box = wishBox(); box.scale.setScalar(0.55); studio.scene.add(box);
  const stick = stickProp(false), broken = stickProp(true); studio.scene.add(stick, broken);
  const gun = new THREE.Group(); { const gm = new THREE.MeshStandardMaterial({ color: '#2a2a30', metalness: 0.85, roughness: 0.3 }), wm = new THREE.MeshStandardMaterial({ color: '#5a3a24', roughness: 0.6 });
    const brl = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 0.42, 12), gm); brl.rotation.z = PI / 2; brl.position.set(0.2, 0.05, 0); gun.add(brl);
    const cyl = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.07, 0.13, 12), gm); cyl.rotation.z = PI / 2; cyl.position.set(-0.04, 0.03, 0); gun.add(cyl);
    const frm = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.1, 0.06), gm); frm.position.set(-0.06, 0.05, 0); gun.add(frm);
    const grp = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.22, 0.07), wm); grp.position.set(-0.17, -0.06, 0); grp.rotation.z = -0.35; gun.add(grp); }
  gun.rotation.x = -PI / 2; studio.scene.add(gun);
  const bloodT = (() => { const c = document.createElement('canvas'); c.width = c.height = 512; const g = c.getContext('2d'); let sd = 7; const r = () => (sd = (sd * 16807) % 2147483647) / 2147483647;
    g.fillStyle = 'rgba(110,8,12,0.92)'; g.beginPath(); g.ellipse(250, 260, 120, 80, 0.3, 0, 7); g.fill();
    for (let i = 0; i < 26; i++) { const a = r() * 7, d = 110 + r() * 150, x = 250 + Math.cos(a) * d, y = 260 + Math.sin(a) * d * 0.7, rr = 4 + r() * 22; g.fillStyle = `rgba(${95 + r() * 40},6,10,0.9)`; g.beginPath(); g.ellipse(x, y, rr, rr * (0.6 + r() * 0.5), a, 0, 7); g.fill(); }
    for (let i = 0; i < 8; i++) { const a = r() * 7; g.strokeStyle = 'rgba(100,6,10,0.85)'; g.lineWidth = 3 + r() * 6; g.beginPath(); g.moveTo(250 + Math.cos(a) * 90, 260 + Math.sin(a) * 60); g.lineTo(250 + Math.cos(a) * (180 + r() * 80), 260 + Math.sin(a) * (120 + r() * 50)); g.stroke(); }
    g.fillStyle = 'rgba(255,255,255,0.18)'; g.beginPath(); g.ellipse(220, 235, 40, 14, 0.3, 0, 7); g.fill(); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; })();
  const bloodM = new THREE.MeshPhysicalMaterial({ map: bloodT, color: '#ff3a3a', transparent: true, roughness: 0.06, metalness: 0.0, clearcoat: 1, clearcoatRoughness: 0.04, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2 });
  const blood = new THREE.Group(); studio.scene.add(blood);
  const pool = new THREE.Mesh(new THREE.PlaneGeometry(2.0, 2.0), bloodM); pool.rotation.x = -PI / 2; blood.add(pool);
  const runT = (() => { const c = document.createElement('canvas'); c.width = 128; c.height = 512; const g = c.getContext('2d'); g.fillStyle = 'rgba(140,8,14,0.95)'; g.beginPath(); g.moveTo(40, 0); g.bezierCurveTo(30, 160, 80, 300, 56, 512); g.lineTo(84, 512); g.bezierCurveTo(100, 300, 60, 160, 92, 0); g.closePath(); g.fill(); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; })();
  const run = new THREE.Mesh(new THREE.PlaneGeometry(0.26, 0.6), new THREE.MeshPhysicalMaterial({ map: runT, color: '#ff3a3a', transparent: true, roughness: 0.06, clearcoat: 1, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2 })); run.rotation.x = -PI / 2; blood.add(run); blood.run = run;
  const dripM = new THREE.MeshPhysicalMaterial({ color: '#9a0a12', roughness: 0.05, clearcoat: 1 }); blood.drips = [];
  for (let i = 0; i < 3; i++) { const d = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.012, 1, 8), dripM), b = new THREE.Mesh(new THREE.SphereGeometry(0.03, 10, 8), dripM); studio.scene.add(d, b); blood.drips.push([d, b]); }
  const smokeT = (() => { const c = document.createElement('canvas'); c.width = c.height = 64; const g = c.getContext('2d'), r = g.createRadialGradient(32, 32, 2, 32, 32, 30); r.addColorStop(0, 'rgba(220,220,225,0.55)'); r.addColorStop(1, 'rgba(220,220,225,0)'); g.fillStyle = r; g.fillRect(0, 0, 64, 64); return new THREE.CanvasTexture(c); })();
  const smoke = []; for (let i = 0; i < 7; i++) { const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: smokeT, transparent: true, depthWrite: false })); studio.scene.add(sp); smoke.push(sp); }
  let ov = document.getElementById('yov'); if (!ov) { ov = document.createElement('canvas'); ov.id = 'yov'; document.body.appendChild(ov); }
  ov.width = 1920; ov.height = 1080; ov.style.cssText = 'position:fixed;inset:0;width:100vw;height:100vh;z-index:150;pointer-events:none';
  let cap = document.getElementById('cap'); if (!cap) { cap = document.createElement('div'); cap.id = 'cap'; document.body.appendChild(cap); }
  cap.style.cssText = 'position:fixed;left:0;right:0;bottom:7%;text-align:center;z-index:200;font:700 5.2vh Fredoka,sans-serif;color:#fff;-webkit-text-stroke:0.9vh #11142a;paint-order:stroke fill;letter-spacing:0.02em';
  const L0 = { amb: studio.ambient.intensity, hemi: studio.hemi?.intensity, key: studio.dusk?.key.intensity, rim: studio.rim?.intensity };
  studio.scene.fog = null; studio.sunDir = null;
  studio.scene.traverse((o) => { if (o.isLight && o.castShadow) o.castShadow = false; });
  const hall = new THREE.PointLight('#ffcf8a', 0, 12, 1.4); hall.position.set(ROOM - 9.0, 3.4, 3.5); studio.scene.add(hall);
  X = { studio, shop, room, lawn, gun, smoke, blood, cast, box, stick, broken, hall, ov, cap, L0, hands: new Map(), last: 0, expr: {} };
}
function setLight(studio, loc) {
  const L = X.L0;
  if (loc === 'shop') {   // the bulb is the key; a grey dawn edge from the window
    studio.ambient.color.set('#6a5448'); studio.ambient.intensity = L.amb * 0.5;
    if (studio.hemi) { studio.hemi.color.set('#9a7a5a'); studio.hemi.groundColor.set('#0a0806'); studio.hemi.intensity = (L.hemi || 0.5) * 0.4; }
    if (studio.dusk) { studio.dusk.key.color.set('#ffc890'); studio.dusk.key.intensity = L.key * 0.35; }
    if (studio.rim) { studio.rim.color.set('#a8b8d8'); studio.rim.intensity = (L.rim || 0.5) * 1.2; }
  } else if (loc === 'lawn') {   // the street at night: cool moonlit fill, warm practicals (windows, lamps) do the rest
    studio.ambient.color.set('#2a3458'); studio.ambient.intensity = L.amb * 0.55;
    if (studio.hemi) { studio.hemi.color.set('#4a5a8a'); studio.hemi.groundColor.set('#1a120c'); studio.hemi.intensity = (L.hemi || 0.5) * 0.45; }
    if (studio.dusk) { studio.dusk.key.color.set('#9ab0ff'); studio.dusk.key.intensity = L.key * 0.22; }
    if (studio.rim) { studio.rim.color.set('#ffb070'); studio.rim.intensity = (L.rim || 0.5) * 0.9; }
  } else {   // Theo's room, morning: soft daylight
    studio.ambient.color.set('#c8c8d8'); studio.ambient.intensity = L.amb * 0.9;
    if (studio.hemi) { studio.hemi.color.set('#fff0d8'); studio.hemi.groundColor.set('#4a4038'); studio.hemi.intensity = (L.hemi || 0.5) * 0.8; }
    if (studio.dusk) { studio.dusk.key.color.set('#fff0d8'); studio.dusk.key.intensity = L.key * 0.55; }
    if (studio.rim) { studio.rim.color.set('#ffe0b0'); studio.rim.intensity = (L.rim || 0.5) * 1.0; }
  }
}

// ------------------------------------------------------------------ overlays
const FONT = "'Fredoka', sans-serif";
const LAMBO = new Image(); LAMBO.src = new URL('../assets/lambo.png', import.meta.url).href;   /* the real car in Theo's daydream */
function heart(g, x, y, sc, col, a) { g.save(); g.globalAlpha = a; g.translate(x, y); g.scale(sc, sc); g.fillStyle = col; g.strokeStyle = '#ffffff'; g.lineWidth = 6; g.beginPath(); g.moveTo(0, 22); g.bezierCurveTo(-44, -6, -22, -44, 0, -22); g.bezierCurveTo(22, -44, 44, -6, 0, 22); g.stroke(); g.fill(); g.restore(); }
function word(g, txt, x, y, size, a = 1, rot = 0) { g.save(); g.globalAlpha = a; g.translate(x, y); g.rotate(rot); g.fillStyle = '#fff'; g.strokeStyle = '#11142a'; g.lineWidth = size * 0.16; g.font = `900 ${size}px ${FONT}`; g.textAlign = 'center'; g.strokeText(txt, 0, 0); g.fillText(txt, 0, 0); g.restore(); }
function drawOverlay(ov, sh, t) {
  const g = ov.getContext('2d'); g.clearRect(0, 0, ov.width, ov.height);
  if (['d_lambo', 'd_lamboB'].includes(sh.id)) {   // Theo's daydream bubble: LAMBO, ABS
    const k = sm((t - SH.d_lambo.t0 - 0.3) / 0.4); if (k > 0) { g.save(); g.globalAlpha = k; g.fillStyle = '#ffffff'; g.strokeStyle = '#11142a'; g.lineWidth = 8;
      for (const [x, y, r] of [[1180, 640, 18], [1240, 570, 28]]) { g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); g.stroke(); }
      g.beginPath(); g.ellipse(1490, 330, 390, 205, 0, 0, 7); g.fill(); g.stroke();
      const showAbs = t > W('X07', 'abs') - 0.1;
      if (LAMBO.complete && LAMBO.naturalWidth) { const cw = 430, ch = cw * LAMBO.naturalHeight / LAMBO.naturalWidth; g.drawImage(LAMBO, 1175, 400 - ch, cw, ch); }
      g.fillStyle = '#11142a'; g.font = `900 46px ${FONT}`; g.textAlign = 'center'; g.fillText('LAMBO', 1390, 462);
      if (showAbs) { g.fillStyle = '#f2c09a'; g.strokeStyle = '#11142a'; for (let r = 0; r < 3; r++) for (let c = 0; c < 2; c++) { g.beginPath(); g.roundRect(1630 + c * 56, 240 + r * 58, 50, 52, 14); g.fill(); g.stroke(); }
        g.fillStyle = '#11142a'; g.fillText('ABS', 1686, 440); }
      g.restore(); } }
  if (sh.id === 'd_snap') { const k = (t - S0('X13') + 0.25) / 0.55; if (k > 0 && k < 1) word(g, '*snap*', 960, 470, 130 + 50 * k, 1 - k * k, -0.05); }
  if (sh.id === 'd_jingle' || sh.id === 'd_jingleB') for (let i = 0; i < 5; i++) { const q = ((t - sh.t0) * 0.35 + i / 5) % 1; word(g, i % 2 ? '♪' : '♫', 520 + i * 70 + Math.sin(q * 6 + i) * 30, 760 - q * 420, 48 + i * 4, Math.sin(q * PI) * 0.75); }
  if (sh.id === 'd_creak') { const k = (t - S0('X15')) / 1.4; if (k > 0 && k < 1) word(g, '*creeeak*', 1320, 360, 84, Math.sin(k * PI), 0.04); }
  if (sh.id === 'd_lock') { const k = (t - W('X19', 'Locked')) / 0.6; if (k > 0 && k < 1) word(g, '*click*', 1250, 420, 110 + 30 * k, 1 - k); }
  if (['d_daze', 'd_dazeB', 'd_couple', 'd_out1', 'd_out2', 'd_wide'].includes(sh.id)) {   // the wish takes him: a soft pink haze + drifting hearts
    const k = sm((t - SH.d_daze.t0 - 0.4) / 2.5); g.save(); const vg = g.createRadialGradient(960, 540, 200, 960, 540, 1100); vg.addColorStop(0, 'rgba(255,170,210,0)'); vg.addColorStop(1, `rgba(255,140,200,${0.45 * k})`); g.fillStyle = vg; g.fillRect(0, 0, 1920, 1080); g.restore();
    for (let i = 0; i < 8; i++) { const q = ((t - SH.d_daze.t0) * 0.22 + i / 8) % 1; heart(g, 220 + ((i * 233) % 1500), 980 - q * 900, 0.7 + (i % 3) * 0.3, i % 2 ? '#ff7ab0' : '#ffb0d0', k * Math.sin(q * PI) * 0.8); } }
  if (['d_daze', 'd_dazeB', 'd_couple', 'd_out1', 'd_out2', 'd_wide'].includes(sh.id)) {   /* cinematic: two black bars slide in */
    const k = sm((t - SH.d_daze.t0) / 0.7), bh = 1080 * 0.115 * k; g.save(); g.fillStyle = '#000'; g.fillRect(0, 0, 1920, bh); g.fillRect(0, 1080 - bh, 1920, bh); g.restore(); }
}

// ------------------------------------------------------------------ per frame
export default async function (studio, a = {}) {
  const t = a.t || 0;
  if (!X || (a.frame === 0 && X.last > t)) { build(studio); try { await LAMBO.decode(); } catch (e) {} } await bakePending();
  const dt = Math.max(0, Math.min(0.1, t - X.last)) || 1 / 24; X.last = t;
  const { cast, room: R, shop: SP } = X, { nick, mia, theo, old } = cast;
  const sh = SHOTS.find((s) => t < s.t1) || SHOTS[SHOTS.length - 1], u = clamp((t - sh.t0) / (sh.t1 - sh.t0)), loc = sh.loc;
  const cut = X.lastShot !== sh.id; X.lastShot = sh.id; if (cut) IKP.clear();
  X.hands.clear(); studio.dofAmt = 0;
  SP.root.visible = loc === 'shop'; R.root.visible = loc === 'dorm'; X.lawn.root.visible = loc === 'lawn'; X.lawn.back.visible = loc === 'lawn';
  setLight(studio, loc);
  studio.scene.fog = loc === 'lawn' ? X.lawn.fog : null;
  if (sh.id === 'd_tag' || sh.id === 'd_tagB') {   /* the bulb is dying: hard flicker */
    const n = Math.floor(t * 14), hsh = Math.abs(Math.sin(n * 12.9898) * 43758.5453) % 1, off = hsh < 0.22 ? 0.12 : hsh < 0.32 ? 0.5 : 1;
    if (studio.dusk) studio.dusk.key.intensity *= off; studio.ambient.intensity *= 0.4 + 0.6 * off; if (studio.hemi) studio.hemi.intensity *= 0.4 + 0.6 * off; X.flick = off; }
  for (const c of Object.values(cast)) { c.root.visible = false; c.lipSync = null; const m = motion(c); m.talk(0); m.listen(0); m.walk(0); m.lookAt(null); m.handsFree = false; m.holding = {}; m.postReach = null; }
  X.box.visible = false; X.stick.visible = false; X.broken.visible = false; X.gun.visible = false; X.blood.visible = false; X.blood.drips?.forEach(([d, b]) => { d.visible = b.visible = false; }); X.smoke.forEach((sp) => { sp.visible = false; });
  let speaker = null; for (const id in SPEAK) if (t >= S0(id) && t < E0(id)) speaker = SPEAK[id];
  const env = TM.envelope[Math.round(t * 24)] || 0;
  const talk = (who, ch) => { if (speaker === who) { ch.lipSync = env; motion(ch).talk(0.5); } else if (speaker) motion(ch).listen(0.4); };
  const show = (...cs) => cs.forEach((c) => { c.root.visible = true; });
  const NH = () => head(nick);

  // ================================================================ THE SHOP (dawn): "I need another one." / "Four dollars. Plus tax."
  if (loc === 'shop') {
    SP.update?.(t); SP.flash?.(0);
    if (sh.id === 'd_tag' || sh.id === 'd_tagB' || sh.id === 'd_black') {   /* THE TAG: the old man slumped over his counter, a revolver beside him, smoke curling up */
      show(old); const OP = SP.oldMan, top = SP.counter.y + 0.04;
      { const Lg = old.p.thigh + old.p.shin + old.p.ankleH; old.rootY = SP.stoolSeat.y - Lg; old.root.position.set(OP.x, old.rootY, OP.z); old.root.rotation.set(0, 0.15, 0); }
      const pose = { ...POSES.sit, spine: [34, 0, 4], chest: [26, 0, 2], neck: [14, 0, 0], head: [4, 40, -60], hip_L: [-86, 0, 6], hip_R: [-80, 0, -4], knee_L: [70, 0, 0], knee_R: [84, 0, 0] };
      handsTo(old, pose, { L: V(OP.x - 0.55, top, SP.counter.z - 0.25), R: V(OP.x + 0.75, top, SP.counter.z - 0.05) });
      face(old, 'm_sleepy'); old.lipSync = 0;
      const gp = V(OP.x + 1.0, top + 0.04, SP.counter.z + 0.75); X.gun.visible = true; X.gun.position.copy(gp); X.gun.rotation.set(-PI / 2, 0, 0.6);
      const tip = gp.clone().add(V(Math.cos(0.6) * 0.42, 0.06, -Math.sin(0.6) * 0.42));
      X.smoke.forEach((sp, i) => { const q = ((t - SH.d_tag.t0) * 0.28 + i / 7) % 1; sp.visible = true; sp.position.copy(tip).add(V(Math.sin(q * 6 + i) * 0.06 * (1 + q * 3), q * 1.1, Math.cos(q * 5 + i) * 0.05)); sp.scale.setScalar(0.06 + q * 0.28); sp.material.opacity = Math.sin(q * PI) * 0.7; });
      X.box.visible = true; X.box.position.set(OP.x - 1.1, top + 0.12, SP.counter.z + 0.1); X.box.rotation.set(0, 0.5, 0);
      X.blood.visible = true; X.blood.position.set(OP.x + 0.35, top + 0.012, SP.counter.z - 0.05);
      const edgeZ = SP.counter.z + 0.92, rx = OP.x + 0.55; X.blood.run.visible = false;
      if (false) X.blood.drips.forEach(([d, b], i) => { const L = 0.25 + i * 0.18 + 0.12 * Math.sin(t * 0.9 + i), x = rx - 0.06 + i * 0.06; d.visible = b.visible = true; d.scale.y = L; d.position.set(x, top - L / 2, edgeZ + 0.01); b.position.set(x, top - L - 0.02 - ((t * 0.7 + i * 0.37) % 1) * 0.0, edgeZ + 0.01); });
      X.box.position.set(OP.x - 0.35, top + 0.12, SP.counter.z + 0.45); X.box.rotation.set(0, 0.25, 0);
    } else {
    show(nick, old);
    const OP = SP.oldMan, CP = SP.customer;
    { const Lg = old.p.thigh + old.p.shin + old.p.ankleH; old.rootY = SP.stoolSeat.y - Lg; old.root.position.set(OP.x, old.rootY, OP.z); old.root.rotation.set(0, 0, 0); }
    let np = CP.clone(), nry = PI, nw = 0;
    if (sh.id === 's_run') { const k = sm((t - 0.1) / 2.3); np = SP.door.clone().lerp(CP, k); nry = faceTo(SP.door, CP); nw = k > 0.03 && k < 0.97 ? 1.5 : 0; }
    standAt(nick, np.x, np.z, nry); motion(nick).walk(nw);
    SP.bell.rotation.z = t < 3 ? Math.sin(t * 14) * 0.5 * Math.exp(-t * 1.4) : 0;
    const top = SP.counter.y + 0.04, edge = SP.counter.z + 0.92, sideX = (sd) => np.x + (sd === 'L' ? -0.55 : 0.55);
    // the box slides from the old man to Nick
    const slide = sm((t - SH.s_slide.t0 - 0.3) / 1.2), bp = V(OP.x + 0.2, top + 0.12, SP.counter.z - 0.5).lerp(V(np.x, top + 0.12, edge - 0.35), slide);
    if (t >= SH.s_slide.t0) { X.box.visible = true; X.box.position.copy(bp); X.box.rotation.set(0, PI + 0.2, 0); }
    if (sh.id === 's_run') handsTo(nick, RELAX, { L: SPOT.hang(nick, 'L'), R: SPOT.hang(nick, 'R') });
    else handsTo(nick, { ...ACT.stand, spine: [12, 0, 0], head: [-4, 0, 0] }, { L: V(sideX('L'), top, edge), R: V(sideX('R'), top, edge) });   // palms flat on the counter, panting
    if (sh.id !== 's_run') nick.root.position.y += Math.sin(t * 9) * 0.015;
    // old man: his hand pushes the box across, then rests on it; otherwise hands folded on the counter
    const oh = holdPoint(old, 0.5, 0.25); oh.y = top + 0.03;   /* hands rest ON the counter */
    handsTo(old, { ...POSES.sit, spine: [6, 0, 0], hip_L: [-86, 0, 6], hip_R: [-80, 0, -4], knee_L: [70, 0, 0], knee_R: [84, 0, 0] },
      t >= SH.s_slide.t0 && slide < 1 ? { R: bp.clone().add(V(0.15, 0.1, -0.2)), L: oh.clone().add(V(-0.2, 0, 0)) } : { R: oh.clone().add(V(0.15, 0, 0)), L: oh.clone().add(V(-0.15, 0, 0)) });
    talk('nick', nick); talk('old', old);
    motion(nick).lookAt(sh.id === 's_slide' ? X.box.position : head(old)); motion(old).lookAt(head(nick));
    face(nick, sh.id === 's_run' ? 'm_panic' : 'm_lidNervous'); face(old, sh.id === 's_tax' ? 'm_smug' : 'm_sly');
    }
  }

  // ================================================================ THEO'S DORM
  const bedEdge = V(ROOM + BED.x + 1.05, 0, BED.z + 0.95), TRY = PI / 2 - 0.2;
  const NSP = bedEdge.clone().add(V(1.25, 0, 1.15));   // where Nick stands, in front of Theo
  const doorIn = R.doorPos ? R.doorPos.clone() : V(ROOM - 8, 0, 3.5);
  if (loc === 'dorm') {
    R.update?.(t); if (R.lamp) R.lamp.setOn(0); if (R.morning) R.morning.intensity = 1.2; if (R.clock) R.clock.set('8:14');
    const doorOpen = t < SH.d_shove.t0 ? 1 : t < S0('X15') ? 0 : t < W('X19', 'Closed') ? sm((t - S0('X15')) / 1.8) : (1 - sm((t - W('X19', 'Closed')) / 0.5));
    R.setDoor?.(-doorOpen);   /* swings OUT into the corridor: the leaf never blocks her */ X.hall.intensity = doorOpen * 10;
    show(nick, theo);
    // Theo: on his bed edge
    sitAt(theo, bedEdge.x, bedEdge.z, TRY, 0.74);
    const scared = t >= S0('X12');
    // Nick: bursts in (d_burst) -> stands over Theo; backs off a step once Mia is there
    let np = NSP.clone(), nry = faceTo(NSP, bedEdge), nw = 0;
    if (sh.id === 'd_burst') { const k = sm((t - sh.t0 - 0.1) / 1.6); np = doorIn.clone().add(V(0.9, 0, 0)).lerp(NSP, k); nry = faceTo(np, NSP.clone().add(V(0.5, 0, -0.5))); nw = k > 0.02 && k < 0.98 ? 1.6 : 0; }
    if (scared) { np = NSP.clone().add(V(0.25, 0, -0.35)); nry = faceTo(np, doorIn) * sm((t - S0('X12') - 0.3) / 0.6) + faceTo(NSP, bedEdge) * (1 - sm((t - S0('X12') - 0.3) / 0.6)); }
    standAt(nick, np.x, np.z, nry); motion(nick).walk(nw);
    const TB = holdPoint(theo, 0.42, 0.28);   // in Theo's lap / hands
    // the box: Nick shoves it into Theo's hands (d_shove); Theo holds it until he takes the stick out (d_hold)
    const haveBox = t >= SH.d_shove.t0 + 0.4 && t < SH.d_hold.t0 + 0.6, inNick = sh.id === 'd_burst' || (sh.id === 'd_shove' && t < SH.d_shove.t0 + 0.4);
    if (inNick || haveBox) { X.box.visible = true; X.box.position.copy(inNick ? holdPoint(nick, 0.45, 0.2) : TB.clone().add(V(0, 0.05, 0))); X.box.rotation.set(0, (inNick ? nry : TRY) + PI, 0); }
    // the stick: both hands, horizontal, from "He held the stick"
    const haveStick = t >= SH.d_hold.t0 + 0.5;
    if (haveStick) { const sp = holdPoint(theo, 0.4, t >= S0('X11') ? -0.05 : 0.1).add(V(0, Math.sin(t * 20) * (scared ? 0.006 : 0), 0)); X.stick.visible = true; X.stick.position.copy(sp); X.stick.rotation.set(0, TRY, 0); }
    // --- Theo's hands
    if (['d_lambo', 'd_lamboB', 'd_lamboC'].includes(sh.id)) handsTo(theo, { ...POSES.sit, spine: [-6, 0, 0], head: [-10, 0, 0] }, { L: X.box.position.clone().add(V(0, 0.1, 0.15)), R: jw(theo, 'chest', [-0.55, 0.45, 0.35]) });   // one hand up, dreaming
    else if (sh.id === 'd_okay' || sh.id === 'd_okayB') { const up = sm((t - SH.d_okay.t0) / 0.25); handsTo(theo, { ...POSES.sit, spine: [-10 * up, 0, 0] }, { L: X.box.position.clone().add(V(0, 0.1, 0.15)).lerp(jw(theo, 'chest', [0.4, 0.5, 0.4]), up * 0.6), R: jw(theo, 'chest', [-0.45, 0.5, 0.4]) }); }
    else if (haveStick) { const sp = X.stick.position; handsTo(theo, { ...POSES.sit, spine: [6, 0, 0], head: [t >= S0('X11') && !scared ? 6 : 0, 0, 0] }, { L: sp.clone().add(V(0, 0, 0)).addScaledVector(V(Math.cos(TRY), 0, -Math.sin(TRY)), 0.22), R: sp.clone().addScaledVector(V(Math.cos(TRY), 0, -Math.sin(TRY)), -0.22) }); }
    else if (haveBox) handsTo(theo, { ...POSES.sit, spine: [6, 0, 0] }, both(theo, X.box.position.clone().add(V(0, 0.08, 0)), 0.2));
    else handsTo(theo, { ...POSES.sit, spine: [4, 0, 0] }, { L: jw(theo, 'knee_L', [0, theo.p.legR * 1.6 + 0.08, 0.05]), R: jw(theo, 'knee_R', [0, theo.p.legR * 1.6 + 0.08, 0.05]) });
    // --- Nick's hands
    if (inNick) handsTo(nick, { ...ACT.stand, spine: [8, 0, 0] }, both(nick, X.box.position.clone().add(V(0, 0.08, 0)), 0.2));
    else if (['d_bro', 'd_broB', 'd_theo'].includes(sh.id) || (sh.id === 'd_shove' && t >= SH.d_shove.t0 + 0.4)) handsTo(nick, { ...ACT.stand, spine: [14, 0, 0] }, both(nick, X.box.position.clone().add(V(0, 0.12, 0)), 0.24));   // hands on the box, pushing it at him
    else if (scared) handsTo(nick, RELAX, { L: SPOT.hang(nick, 'L'), R: jw(theo, 'shoulder_R', [0, -0.06, 0]).lerp(SPOT.hang(nick, 'R'), ['d_daze', 'd_dazeB', 'd_couple', 'd_out1', 'd_out2', 'd_wide', 'd_ext'].includes(sh.id) ? 1 : 0.0) });   // grabs Theo's shoulder
    else handsTo(nick, RELAX, { L: SPOT.hang(nick, 'L'), R: SPOT.hang(nick, 'R') });
    talk('nick', nick); talk('theo', theo);
    // --- Mia: from "The door creaked open" in the doorway; steps in, closes + locks it, comes closer
    if (t >= S0('X15') + 0.6) {
      show(mia);
      const step = sm((t - S0('X19')) / 1.4), mp0 = doorIn.clone().add(V(0.6, 0, 0)), mp1 = doorIn.clone().add(V(1.9, 0, -0.6));
      let mp = mp0.clone().lerp(mp1, step), mry = faceTo(mp, NH());
      const atDoor = t >= W('X19', 'Closed') - 0.2 && t < S0('X20') - 0.2;   // turned to the door: closing + locking it
      const advance = sm((t - S0('X20')) / 4), mp2 = mp1.clone().lerp(np.clone().add(V(-1.6, 0, 0.5)), advance * 0.55);
      if (t >= S0('X20')) mp = mp2;
      if (atDoor) mry = faceTo(mp, doorIn.clone().add(V(0, 0, 0)));
      standAt(mia, mp.x, mp.z, mry); if ((step > 0.03 && step < 0.97) || (advance > 0.03 && advance < 0.97 && t < S0('X21'))) motion(mia).walk(0.7);
      const knob = R.knob ? R.knob.getWorldPosition(V()) : doorIn.clone().add(V(0.2, 2.2, -1.0));
      const bp = holdPoint(mia, 0.32, 0.22); X.broken.visible = true; X.broken.position.copy(bp); X.broken.rotation.set(0, mry, 0);
      if (atDoor) { X.broken.position.copy(holdPoint(mia, 0.25, 0.4)); handsTo(mia, RELAX, { R: knob, L: X.broken.position.clone().add(V(0, 0, 0)) }); }
      else handsTo(mia, { ...RELAX, spine: [2, 0, 0] }, both(mia, bp.clone().add(V(0, 0.02, 0)), 0.2));
      talk('mia', mia);
      const blinkT = W('X21', 'blinked'), blinking = t > blinkT - 0.05 && t < blinkT + 0.28;
      face(mia, blinking ? 'g_wish' : t >= blinkT ? 'g_sweet' : t >= S0('X20') ? 'g_yanSweet' : atDoor ? 'g_yanStare' : t >= S0('X17') ? 'g_yanSweet' : 'g_yanLove');
      motion(mia).lookAt(atDoor ? knob : NH());
      if (t >= S0('X22')) face(mia, 'g_lovestruck');
    }
    // faces + looks (Nick + Theo)
    face(theo, ['d_lambo', 'd_lamboB', 'd_lamboC'].includes(sh.id) ? 'm_happy' : sh.id === 'd_okay' || sh.id === 'd_okayB' ? 'm_awkward' : sh.id === 'd_wish' ? 'm_sleepSmile' : scared ? (t >= S0('X16') ? 'm_scared' : 'm_worried') : t >= SH.d_shove.t0 ? 'm_puzzled' : 'm_content');
    const dazed = t >= S0('X22');
    if (dazed) motion(nick).lookAt(head(mia));
    face(nick, dazed ? (t > S0('X22') + 0.55 ? 'm_lidLove' : 'm_lidBlush') : ['d_theo', 'd_lamboC', 'd_okayB'].includes(sh.id) ? 'm_grumpy' : sh.id === 'd_burst' ? 'm_panic' : 'm_lidNervous');
    const doorLook = doorIn.clone().add(V(0.6, 2.4, 0));
    motion(theo).lookAt(scared ? (t >= S0('X15') + 0.6 ? (t >= SH.d_couple.t0 ? (Math.floor((t - SH.d_couple.t0) / 0.32) % 2 ? NH() : head(mia)) : head(mia)) : doorLook) : t >= SH.d_hold.t0 + 0.5 ? X.stick.position : NH());   /* the couple: Theo's head snaps back and forth */
    if (t >= SH.d_couple.t0) { face(theo, 'm_worried'); motion(theo).snapNext = Math.floor((t - SH.d_couple.t0) / 0.32) !== X.lastFlip; X.lastFlip = Math.floor((t - SH.d_couple.t0) / 0.32); }
    if (!dazed) motion(nick).lookAt(scared ? (t >= S0('X15') + 0.6 ? head(mia) : doorLook) : head(theo).add(V(0, 0.9, 0)));   /* eyes on Theo, head less tipped: the face stays readable under the bangs */
  }

  // ================================================================ CAMERAS
  const fr = (ch, H, ang, d, dy) => { const ry = ch.root.rotation.y + ang; return H.clone().add(V(Math.sin(ry) * d, dy, Math.cos(ry) * d)); };
  const nickFront = (a, d0, d1) => { const N = head(nick), T = head(theo), d = T.clone().sub(N).setY(0).normalize(), sd = V(d.z, 0, -d.x), dir = d.clone().multiplyScalar(Math.cos(a)).addScaledVector(sd, Math.sin(a));
    camMove(studio, N.clone().addScaledVector(dir, d0).add(V(0, 0.05, 0)), N.clone().addScaledVector(dir, d1).add(V(0, 0.05, 0)), N.clone().add(V(0, -0.3, 0)), N.clone().add(V(0, -0.3, 0)), 34, u); };
  const single = (ch, ang, d0, d1, dy = 0.1, tdy = -0.45, fov = 35, o = {}, H0 = null) => { const H = H0 || head(ch); d0 *= 1.12; d1 *= 1.12; tdy += 0.3; fov += 2; camMove(studio, fr(ch, H, ang, d0, dy), fr(ch, H, ang + (o.drift || 0.04), d1, dy * 0.95), H.clone().add(V(0, tdy, 0)), H.clone().add(V(0, tdy, 0)), fov, u, o); };
  const two = (A, B, side, d0, d1, dy = 0.3, tdy = -0.6, fov = 38, o = {}) => { const c = head(A).lerp(head(B), 0.5), d = head(B).sub(head(A)).setY(0).normalize(), pr = V(d.z, 0, -d.x).multiplyScalar(side); camMove(studio, c.clone().addScaledVector(pr, d0).add(V(0, dy, 0)), c.clone().addScaledVector(pr, d1).add(V(0, dy, 0)), c.clone().add(V(0, tdy, 0)), c.clone().add(V(0, tdy, 0)), fov, u, o); };
  const ots = (fg, bg, back = 2.2, side = 0.9, fov = 32, o = {}) => { const F = head(fg), Bh = head(bg), d = Bh.clone().sub(F).setY(0).normalize(), sd = V(d.z, 0, -d.x), p = F.clone().addScaledVector(d, -back).addScaledVector(sd, side).add(V(0, 0.2, 0)); camMove(studio, p, p.clone().addScaledVector(d, 0.25), Bh.clone().add(V(0, -0.55, 0)), Bh.clone().add(V(0, -0.5, 0)), fov, u, o); };
  const door = doorIn.clone().add(V(0.6, 0, 0));
  /* along a character's eyeline: camera sits between them and what they look at (their face, not the back of the head) */
  const eye = (ch, toward, ang, d0, d1, tdy = -0.2, fov = 36, o = {}) => { const H = head(ch), dir = toward.clone().sub(H).setY(0).normalize(), r = Math.atan2(dir.x, dir.z) + ang; const P = (d) => H.clone().add(V(Math.sin(r) * d, 0.1, Math.cos(r) * d)); camMove(studio, P(d0), P(d1), H.clone().add(V(0, tdy, 0)), H.clone().add(V(0, tdy, 0)), fov, u, o); };
  const cam = {
    s_run: () => { const C = SP.customer; camMove(studio, V(THRIFT - 4.2, 3.8, 1.2), V(THRIFT - 3.6, 3.6, 1.8), C.clone().add(V(1.2, 2.2, 2.6)), C.clone().add(V(0, 2.4, 0.4)), 38, u); },
    s_runB: () => single(nick, 1.0, 3.6, 3.4, 0.05, -0.45, 36),
    s_need: () => single(nick, 0.35, 3.6, 3.3, 0.05, -0.45, 34),
    s_slide: () => { const B = X.box.position; camMove(studio, B.clone().add(V(1.8, 0.35, 0.9)), B.clone().add(V(1.4, 0.3, 0.7)), B.clone().add(V(0, 0.1, 0)), B.clone().add(V(0, 0.1, 0)), 32, u, { ease: (x) => x }); studio.dofAmt = 0.4; },
    s_slideB: () => single(old, 0.35, 3.6, 3.3, 0.1, -0.5, 34),
    s_four: () => single(old, 0.45, 3.6, 3.2, 0.05, -0.45, 34),
    s_tax: () => single(old, 0.35, 3.0, 2.6, 0.05, -0.35, 32, { ease: (x) => x }),
    d_burst: () => { const p = V(ROOM + 2.8, 3.6, 3.6); camMove(studio, p, p.clone().add(V(-0.3, -0.1, -0.3)), head(nick).add(V(0, -0.8, 0)), head(nick).add(V(0, -0.8, 0)), 40, u); },
    d_shove: () => two(nick, theo, 1, 5.4, 5.0, 0.4, -0.75, 38),
    d_bro: () => nickFront(0.4, 3.4, 3.0),   /* in front of Nick, swung off Theo: his face as he leans in */
    d_broB: () => single(theo, 0.5, 4.7, 4.4, 0.25, -0.75, 38),   /* wide enough for Nick's head too */
    d_lambo: () => single(theo, 0.45, 3.8, 3.5, 0.15, -0.45, 35),
    d_lamboB: () => single(theo, 0.6, 3.5, 3.3, 0.1, -0.45, 34),
    d_lamboC: () => single(nick, -0.5, 3.4, 3.1, 0.05, -0.42, 34),
    d_okayB: () => single(nick, -0.3, 3.5, 3.3, 0.05, -0.42, 34),
    d_jingleB: () => { camMove(studio, door.clone().add(V(3.0, 2.2, -0.2)), door.clone().add(V(2.6, 2.2, -0.15)), door.clone().add(V(0, 2.0, 0)), door.clone().add(V(0, 2.0, 0)), 34, u, { ease: (x) => x }); },
    d_miaD: () => eye(theo, head(mia), 0.35, 3.6, 3.2),
    d_shopC: () => single(mia, 0.0, 3.0, 2.7, 0.08, -0.35, 32, { ease: (x) => x }),
    d_whatB: () => single(mia, -0.2, 3.5, 3.2, 0.1, -0.42, 34),
    d_out1: () => single(mia, 0.05, 3.2, 2.8, 0.08, -0.35, 32, { ease: (x) => x }),
    d_out2: () => eye(theo, head(mia), 0.35, 3.8, 3.5, -0.2, 36, { ease: (x) => x }),   /* Theo, eyes darting between them */
    d_theo: () => nickFront(-0.4, 3.0, 2.5),   /* the THEO. shout: his face, full on (impact frame) */
    d_okay: () => single(theo, 0.4, 3.8, 3.6, 0.1, -0.45, 35),
    d_hold: () => { const S = X.stick.visible ? X.stick.position : holdPoint(theo, 0.4, 0.1); const ry = theo.root.rotation.y; camMove(studio, S.clone().add(V(Math.sin(ry + 0.6) * 1.6, 0.35, Math.cos(ry + 0.6) * 1.6)), S.clone().add(V(Math.sin(ry + 0.6) * 1.3, 0.3, Math.cos(ry + 0.6) * 1.3)), S.clone().add(V(0, 0.15, 0)), S.clone().add(V(0, 0.2, 0)), 34, u, { ease: (x) => x }); studio.dofAmt = 0.4; },
    d_holdB: () => two(nick, theo, 1, 5.0, 4.6, 0.35, -0.7, 38),
    d_wish: () => single(theo, 0.35, 3.6, 3.0, 0.05, -0.4, 33, { ease: (x) => x }),
    d_heard: () => two(nick, theo, 1, 5.2, 5.0, 0.35, -0.7, 38, { ease: (x) => x }),
    d_heardB: () => { camMove(studio, door.clone().add(V(4.4, 2.6, -0.6)), door.clone().add(V(3.8, 2.5, -0.5)), door.clone().add(V(0, 2.2, 0)), door.clone().add(V(0, 2.2, 0)), 34, u, { ease: (x) => x }); },
    d_snap: () => { camMove(studio, door.clone().add(V(3.2, 2.4, -0.4)), door.clone().add(V(2.6, 2.35, -0.3)), door.clone().add(V(0, 2.2, 0)), door.clone().add(V(0, 2.2, 0)), 32, u, { ease: (x) => x }); },
    d_jingle: () => two(nick, theo, 1, 4.4, 4.0, 0.25, -0.6, 36, { ease: (x) => x }),
    d_creak: () => { camMove(studio, door.clone().add(V(3.6, 1.6, -1.0)), door.clone().add(V(3.2, 1.6, -0.8)), door.clone().add(V(0, 2.2, 0)), door.clone().add(V(0, 2.2, 0)), 36, u, { ease: (x) => x }); },
    d_mia: () => ots(nick, mia, 2.6, 1.3, 30),
    d_miaB: () => { const B = X.broken.position, ry = mia.root.rotation.y; camMove(studio, B.clone().add(V(Math.sin(ry) * 1.3, 0.2, Math.cos(ry) * 1.3)), B.clone().add(V(Math.sin(ry) * 1.05, 0.2, Math.cos(ry) * 1.05)), B.clone(), B.clone(), 32, u, { ease: (x) => x }); studio.dofAmt = 0.4; },
    d_miaC: () => single(mia, 0.1, 3.4, 2.8, 0.1, -0.35, 32, { ease: (x) => x }),
    d_shop: () => single(mia, 0.3, 3.7, 3.4, 0.1, -0.45, 35),
    d_shopB: () => two(nick, theo, 1, 4.2, 3.9, 0.25, -0.6, 36),
    d_what: () => single(nick, -0.5, 3.6, 3.3, 0.85, -0.62, 34),   /* from above Theo's beanie */
    d_step: () => ots(nick, mia, 3.0, 1.2, 34),
    d_close: () => { const K = R.knob ? R.knob.getWorldPosition(V()) : door.clone().add(V(0, 2.2, 0)); camMove(studio, K.clone().add(V(2.4, 0.6, 1.2)), K.clone().add(V(2.1, 0.55, 1.0)), K.clone().add(V(0, 0.4, 0)), K.clone().add(V(0, 0.4, 0)), 36, u); },
    d_lock: () => { const K = R.knob ? R.knob.getWorldPosition(V()) : door.clone().add(V(0, 2.2, 0)); camMove(studio, K.clone().add(V(1.2, 0.15, 0.5)), K.clone().add(V(1.0, 0.12, 0.4)), K, K, 30, u, { ease: (x) => x }); studio.dofAmt = 0.5; },
    d_find: () => single(mia, 0.15, 3.6, 3.1, 0.1, -0.42, 34, { ease: (x) => x }),
    d_findB: () => two(nick, theo, 1, 4.6, 4.3, 1.1, -0.95, 36),   /* high, over Mia's head (her hair filled the lens) */
    d_blink: () => single(mia, 0.0, 2.0, 1.75, 0.05, 0.02, 26, { ease: (x) => x }),   /* deliberate ECU on her eyes: the blink */
    d_first: () => single(mia, 0.1, 3.4, 3.1, 0.1, -0.4, 34, { ease: (x) => x }),
    d_daze: () => eye(nick, head(mia), 0.16, 3.5, 3.2, 0.12, 34, { ease: (x) => x }),   /* tighter, whole head + hair in frame, eyeline to her */
    d_dazeB: () => eye(mia, head(nick), -0.25, 4.0, 3.5, -0.35, 36, { ease: (x) => x }),
    d_couple: () => { const M = head(mia), N2 = head(nick), d = N2.clone().sub(M).setY(0).normalize(), r = Math.atan2(d.x, d.z) - 1.25, c = M.clone().lerp(N2, 0.5), P = (k) => M.clone().add(V(Math.sin(r) * k, 0.4, Math.cos(r) * k)); camMove(studio, P(5.8), P(5.3), c.clone().add(V(0, -0.7, 0)), c.clone().add(V(0, -0.7, 0)), 40, u, { ease: (x) => x }); },   /* both faces + Theo between them */
    d_wide: () => { const c = head(nick).lerp(head(mia), 0.5); camMove(studio, c.clone().add(V(2.4, 1.6, 6.6)), c.clone().add(V(2.7, 1.9, 7.4)), c.clone().add(V(0, -0.9, 0)), c.clone().add(V(0, -1.0, 0)), 40, u, { ease: (x) => x }); },
    d_ext: () => { const Wn = X.lawn.theoWindow, F = X.lawn.front; camMove(studio, Wn.clone().add(V(0.3, 0.1, 3.8)), V(F.x + 6, 17, F.z + 58), Wn.clone(), V(F.x, 21, F.z - 20), 40, u, { ease: (x) => x * x * (3 - 2 * x) }); },
    d_black: () => { const O = head(old); camMove(studio, O.clone().add(V(2.4, 1.0, 4.8)), O.clone().add(V(2.4, 1.0, 4.8)), O.clone().add(V(0.3, -0.5, 0)), O.clone().add(V(0.3, -0.5, 0)), 34, u); },
    d_tag: () => { const G = X.gun.position.clone(), F = G.clone().lerp(X.blood.position, 0.4); camMove(studio, G.clone().add(V(0.9, 0.45, 1.5)), G.clone().add(V(0.6, 0.35, 1.05)), G.clone().add(V(-0.1, 0.05, 0)), G.clone().add(V(-0.1, 0.05, 0)), 40, u, { ease: (x) => x, roll0: -1, roll1: 1 }); studio.dofAmt = 3.2; },   /* sharp: gun + blood; the old man soft behind */
    d_tagB: () => { const bx = X.box, n = V(Math.sin(bx.rotation.y), 0, Math.cos(bx.rotation.y)), L = bx.localToWorld(bx.label.clone()); camMove(studio, L.clone().addScaledVector(n, 1.6).add(V(0.15, 0.2, 0)), L.clone().addScaledVector(n, 0.55).add(V(0.02, 0.05, 0)), L.clone().add(V(0, 0.02, 0)), L.clone(), 32, u, { ease: (x) => x * x * (3 - 2 * x) }); studio.dofAmt = 0.8; },   /* the end: the wish box */
    d_endOld: () => { const c = head(nick).lerp(head(mia), 0.5); camMove(studio, c.clone().add(V(2.4, 1.4, 6.4)), c.clone().add(V(3.0, 2.6, 9.0)), c.clone().add(V(0, -0.8, 0)), c.clone().add(V(0, -1.0, 0)), 40, u, { ease: sm }); },
  };
  cam[sh.id]?.();
  { const far = loc === 'lawn' ? 600 : 200; if (studio.camera.far !== far) { studio.camera.far = far; studio.camera.updateProjectionMatrix(); } }

  const fu = studio.final?.uniforms; let whip = 0;
  if (WHIPS.has(sh.id) && t - sh.t0 < 0.14) whip = (1 - (t - sh.t0) / 0.14) * 0.18;
  const nx = SHOTS[SHOTS.indexOf(sh) + 1]; if (nx && WHIPS.has(nx.id) && sh.t1 - t < 0.1) whip = -(1 - (sh.t1 - t) / 0.1) * 0.18;
  if (fu) { if (fu.uWhip) fu.uWhip.value = whip; if (fu.uGlitch) fu.uGlitch.value = 0; if (fu.uLid) fu.uLid.value = 0; fu.uFade.value = sh.id === 'd_black' ? 1 : sh.id === 'd_tag' ? 1 - sm((t - SH.d_tag.t0) / 0.6) : sh.id === 'd_tagB' ? sm((t - (TOTAL - 1.1)) / 1.0) : sh.id === 'd_ext' ? sm((t - (SH.d_ext.t1 - 0.5)) / 0.45) : 0; fu.uRewind.value = 0; if (fu.uGrain) fu.uGrain.value = 0; }
  drawOverlay(X.ov, sh, t);
  let txt = '', dlg = false; for (const l of TM.lines) for (const c of l.chunks) if (t >= c.start && t < c.end + 0.12) { txt = c.text; dlg = !!SPEAK[l.id]; }
  txt = txt.replace(/["“”]/g, '').trim(); X.cap.textContent = txt && dlg ? '“' + txt + '”' : txt;
  /* the outro CTA is styled like the reference's: plain bold white Poppins, soft shadow, no outline */
  const outro = t >= S0('X23') - 0.05;
  if (X.capOutro !== outro) { X.capOutro = outro; X.cap.style.cssText = outro
    ? 'position:fixed;left:0;right:0;bottom:6.5%;text-align:center;z-index:200;font:600 4.6vh Poppins,sans-serif;color:#fff;text-shadow:0 0.25vh 0.9vh rgba(0,0,0,0.75),0 0 0.3vh rgba(0,0,0,0.6);letter-spacing:0'
    : 'position:fixed;left:0;right:0;bottom:7%;text-align:center;z-index:200;font:700 5.2vh Fredoka,sans-serif;color:#fff;-webkit-text-stroke:0.9vh #11142a;paint-order:stroke fill;letter-spacing:0.02em'; }
  if (cut) for (const c of Object.values(cast)) motion(c).snapNext = true;
  coverSplits(studio, sh, t, SPLITS, cast);
  applyBeats(t, BEATS, cast);   /* 2026-11-30: word-timed acting gestures (fx/beats.js) */
  frameGuard(studio);   /* 2026-11-30: reference framing - no extras crowding/blocking the face, heads never cut at the top */
  impactFx(studio, t, IMPACTS, cast);   /* 2026-11-30: impact frames + 2D emanata (fx/impact.js) */
  for (let k = 0; k < (a.warm || 1); k++) studio.render(k ? 0 : dt);
}

export function checkInfo() { if (!X) return {}; return { speaker: null, hands: { entries: () => [...X.hands.entries()] } }; }
