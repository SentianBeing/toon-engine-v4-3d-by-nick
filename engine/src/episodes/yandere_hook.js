// HOOK - s83 "What If You Wished Your Crush Was Obsessed With You?" (2026-11-28)
// 3 AM, the MC's dorm. Horror direction: cold moonlight key through the window, warm hallway light leaking under the door,
// violet under-light on Mia for the smile beats, a near-black room. Mia never blinks (face.noBlink) and holds perfectly still
// (motion.life 0) until she speaks. Two GLITCH TELEPORTS (studio uGlitch + frame-flicker between positions + static/impact SFX):
//   1) after "You open your eyes": she's standing far away by the door -> glitch -> sitting on the edge of his bed
//   2) on "I wanted to": glitch -> standing over him, bent down to his face
// plus a subliminal 0.4 s dead-eyed flash on "I'm always... right here", a slow crane pull-out, and a VHS rewind on "Let's back up".
// Render: node tools/render_scene.mjs src/episodes/yandere_hook.js <out.mp4> --sec 66.5 --fps 24 --look ref
import * as THREE from 'three';
import TM from './yandere_timing.js';
import { buildBeats, applyBeats } from '../fx/beats.js';
/* 2026-11-30 acting beats: Mia gestures on her cue words + reacts to Nick; Nick is the POV camera, so he never gets a beat */
const BEATS = buildBeats(TM, { H09: 'nickPOV', H10: 'mia', H12: 'mia', H13: 'nickPOV', H14: 'mia', H15: 'nickPOV', H16: 'mia', H18: 'mia' });
import { buildDorm } from '../env/dorm.js';
import { motion } from '../motion.js';
import { Cloth, bodyColliders } from '../fx/cloth.js';
import { reach } from '../ik.js';
import { POSES } from '../rig.js';
import { toonMat, toonMesh, canvasTex } from '../toon.js';
import { box, cyl, at, glowSprite } from '../env/sets.js';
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

// ------------------------------------------------------------------ shot list (t0 = cut time)
const SHOTS = [
  ['A', 0], ['B', S0('H02') - 0.15], ['C', S0('H03') - 0.1], ['D', E0('H03') + 0.05], ['E', S0('H04') - 0.05], ['F', S0('H05') - 0.06],
  ['G', S0('H06') - 0.06], ['H', S0('H07') - 0.06], ['I', S0('H08') - 0.1], ['J', S0('H09') - 0.1], ['K', S0('H10') - 0.08], ['L', S0('H11') - 0.08],
  ['M', S0('H12') - 0.08], ['M2', W('H12', "it's") - 0.1], ['N', S0('H13') - 0.08], ['N2', W('H13', 'fourth') - 0.05], ['O', S0('H14') - 0.05],
  ['P', S0('H15') - 0.08], ['Q', S0('H16') - 0.06], ['R', S0('H17') - 0.08], ['S', S0('H18') - 0.08], ['T', S0('H19') - 0.08], ['T2', S0('H20') - 0.06],
  ['U', S0('H21') - 0.1], ['V', S0('H22') - 0.08], ['X', S0('H23') - 0.1],
].map(([id, t0]) => ({ id, t0: Math.max(0, t0) }));
SHOTS.forEach((s, i) => { s.t1 = i + 1 < SHOTS.length ? SHOTS[i + 1].t0 : TOTAL; });
const SH = Object.fromEntries(SHOTS.map((s) => [s.id, s]));
export const GLITCH = [[W('H18', 'always') + 0.05, 0.42, 0.6]];   // [start, length, strength] - one subliminal flash, no teleports
// HIS BLINKS (POV). Every blink marked 'creep' moves her a little closer along the bed edge while his eyes are shut:
// she never moves on screen - she just keeps being closer each time he opens his eyes.
export const BLINKS = [
  [SH.F.t0 - 0.06, 1], [SH.H.t0 - 0.06, 1], [17.6, 1], [SH.K.t0 - 0.06, 1], [24.2, 1], [SH.M2.t0 - 0.06, 1], [27.0, 0], [27.35, 0],   // a nervous double blink
  [31.4, 1], [SH.O.t0 - 0.06, 1], [35.9, 1], [SH.Q.t0 - 0.08, 1], [SH.T2.t0 + 0.3, 0], [SH.T2.t0 + 0.62, 0], [SH.T2.t0 + 2.2, 0],
].map(([t, c]) => ({ t, c }));
const NCREEP = BLINKS.filter((b) => b.c).length;

const MIA = { hair: 'goldCurls', hoops: '#f2b630', outfit: 'blouseCardi', collarBow: '#e0306e', skirtLen: 0.5,
  colors: { hair: '#ffd23a', hairDark: '#e0961a', hairLight: '#fff6b8', hairLine: '#b4680e', top: '#fbf6f2', outer: '#f4a6c6', skirt: '#4a2a5a', pants: '#4a2a5a', accent: '#ffffff', shoe: '#2a1a2e' },
  face: { sultry: 0.48, colorIris: true, irisDark: '#5a1a7a', irisLight: '#e070d8' } };

// ------------------------------------------------------------------ props
function toothbrush() {
  const g = new THREE.Group();
  const handle = toonMesh(new THREE.CylinderGeometry(0.016, 0.02, 0.32, 10), toonMat('#7fd0e8', { soft: true }), { outlineScale: 0.5 }); handle.position.y = -0.1; g.add(handle);
  const neck = toonMesh(new THREE.CylinderGeometry(0.011, 0.015, 0.08, 8), toonMat('#7fd0e8', { soft: true }), { outlineScale: 0.5 }); neck.position.y = -0.3; g.add(neck);
  const head = toonMesh(new THREE.BoxGeometry(0.034, 0.075, 0.02), toonMat('#7fd0e8'), { outlineScale: 0.5 }); head.position.set(0, -0.37, 0.004); g.add(head);
  const bristle = toonMesh(new THREE.BoxGeometry(0.03, 0.066, 0.03), toonMat('#ffffff', { soft: true }), { outlineScale: 0.5 }); bristle.position.set(0, -0.37, 0.028); g.add(bristle);
  g.tip = new THREE.Object3D(); g.tip.position.set(0, -0.37, 0.045); g.add(g.tip);
  return g;
}
function trashWithStick() {
  const g = new THREE.Group();
  const bin = toonMesh(new THREE.CylinderGeometry(0.42, 0.34, 0.9, 24, 1, true), toonMat('#3a4058', { side: THREE.DoubleSide, soft: true })); bin.position.y = 0.45; g.add(bin);
  g.add(at(cyl(0.34, 0.34, 0.03, '#2a2e40'), 0, 0.02, 0));
  const paper = toonMesh(new THREE.IcosahedronGeometry(0.16, 0), toonMat('#e8e4da', { soft: true }), { outlineScale: 0.6 }); paper.position.set(-0.12, 0.72, 0.05); g.add(paper);
  const paper2 = toonMesh(new THREE.IcosahedronGeometry(0.12, 0), toonMat('#d8dce8', { soft: true }), { outlineScale: 0.6 }); paper2.position.set(0.15, 0.7, -0.1); g.add(paper2);
  // the snapped willow stick: two pieces in a V, splintered ends, a tiny tag
  const wood = toonMat('#8a6a3a', { soft: true });
  for (const [s, rz] of [[-1, 0.5], [1, -0.7]]) { const p = toonMesh(new THREE.CylinderGeometry(0.018, 0.024, 0.42, 8), wood, { outlineScale: 0.55 }); p.position.set(s * 0.1, 0.9, 0.08); p.rotation.set(0.3, 0, rz); g.add(p); }
  const tagTex = canvasTex(256, 160, (ctx, w, h) => { ctx.fillStyle = '#f4ead2'; ctx.fillRect(0, 0, w, h); ctx.strokeStyle = '#6a4a2a'; ctx.lineWidth = 8; ctx.strokeRect(6, 6, w - 12, h - 12); ctx.fillStyle = '#3a2a1a'; ctx.font = 'bold 54px Fredoka, sans-serif'; ctx.textAlign = 'center'; ctx.fillText('ONE', w / 2, 70); ctx.fillText('WISH', w / 2, 128); });
  const tag = toonMesh(new THREE.BoxGeometry(0.2, 0.13, 0.008), [0, 0, 0, 0, 1, 1].map((i) => i ? toonMat('#ffffff', { map: tagTex }) : toonMat('#f4ead2')), { outlineScale: 0.5 }); tag.position.set(0.02, 0.82, 0.24); tag.rotation.set(-0.3, 0.2, 0.15); g.add(tag);
  const glow = glowSprite('rgba(255,214,120,1)', 1.1); glow.position.set(0, 0.92, 0.1); glow.material.opacity = 0; g.add(glow); g.glow = glow;
  return g;
}

// ------------------------------------------------------------------ build
let X = null;
function build(studio) {
  studio.clear(); if (studio.bg) studio.bg.visible = false;
  const dorm = buildDorm(0); studio.scene.add(dorm.root); dorm.root.visible = true;
  if (dorm.tylerBlanket) dorm.tylerBlanket.visible = false;                      // the other bed is empty tonight
  dorm.clock.set('3:00');
  dorm.clock.userData.p0 = dorm.clock.position.clone(); dorm.clock.userData.r0 = dorm.clock.rotation.y;   // original spot (every shot except the clock shot)
  // cast
  const nate = studio.add('mc2NoHat', { id: 'mc' });
  const mia = studio.add('girl', { id: 'mia', ...MIA });
  for (const c of [nate, mia]) { c.anim = null; c.autoBlink = false; }
  mia.face.noBlink = true;                                                       // she never blinks
  const M = { nate: motion(nate), mia: motion(mia) };
  const NB = { x: -2.4, z: -3.95 };
  const lie = (ch, B, a) => {
    const Lg = ch.p.thigh + ch.p.shin + ch.p.ankleH, H = V(B.x, 0.95, B.z + 2.05 - Lg), ang = -PI / 2 * (1 - a);
    const root = H.clone().add(V(0, -Lg * Math.cos(ang), -Lg * Math.sin(ang)));
    ch.root.position.set(root.x, root.y, root.z); ch.rootY = root.y; ch.root.rotation.set(ang, 0, 0);
  };
  lie(nate, NB, 0); M.nate.pose('lieRest', { snap: true });
  const brush = toothbrush(); brush.position.set(0, -0.1, 0.03); brush.rotation.set(-1.2, 0, 0); mia.J.wrist_R.add(brush);
  // Mia's three places
  const mLg = mia.p.thigh + mia.p.shin + mia.p.ankleH;
  const PLACES = {
    door: { p: V(-6.3, 0, 1.7), ry: Math.atan2(-2.4 + 6.3, -5.0 - 1.7), y: 0 },                     // far side of the room, in front of the door, facing the bed
    sit: { p: V(-1.66, 0.76 - mLg, -3.1), ry: PI * 0.86, y: 0.76 - mLg },                           // on the edge of his bed, beside his chest
    bend: { p: V(-1.66, 0.76 - mLg, -2.9), ry: PI * 0.86, y: 0.76 - mLg },   // on the edge of his bed from the start; creeps up toward his head between blinks
  };
  // live duvet over him (reference-style puffy cloth)
  const duvetTex = canvasTex(512, 512, (ctx, w, h) => {
    ctx.fillStyle = '#2a3266'; ctx.fillRect(0, 0, w, h); ctx.strokeStyle = 'rgba(15,20,60,0.35)'; ctx.lineWidth = 3;
    for (let i = 1; i < 6; i++) { ctx.beginPath(); ctx.moveTo(0, i * h / 6); ctx.lineTo(w, i * h / 6); ctx.stroke(); }
    ctx.fillStyle = '#c9cde6'; ctx.fillRect(0, h * 0.055, w, h * 0.05);
  });
  const cloth = new Cloth({ nx: 30, nz: 40, w: 2.3, l: 3.05, origin: V(NB.x, 1.75, NB.z - 0.6), thick: 0.1, mat: toonMat('#ffffff', { map: duvetTex, side: THREE.DoubleSide, soft: true }) });
  const bedCol = [
    { type: 'box', min: V(NB.x - 0.8, 0.375, NB.z - 2.15), max: V(NB.x + 0.8, 0.725, NB.z + 2.15) },
    { type: 'box', min: V(NB.x - 0.9, 0, NB.z - 2.25), max: V(NB.x + 0.9, 0.4, NB.z + 2.25) },
    { type: 'box', min: V(NB.x - 0.55, 0.73, NB.z - 2.05), max: V(NB.x + 0.55, 0.93, NB.z - 1.45) }];
  cloth.colliders = [...bodyColliders(nate, 0.02), ...bedCol]; cloth.settle(360); studio.scene.add(cloth.mesh);
  // ---- spooky light rig: moon key through the window, hallway light under the door, violet under-key for Mia
  const moon = new THREE.SpotLight('#b4c4ff', 0, 22, 0.55, 0.35, 1.0); moon.position.set(0.3, 6.4, -6.2); moon.target.position.set(-2.2, 0.6, -3.4);
  moon.castShadow = true; moon.shadow.mapSize.set(2048, 2048); moon.shadow.bias = -0.0006; moon.shadow.normalBias = 0.02; moon.shadow.camera.near = 0.5; moon.shadow.camera.far = 22;
  moon.map = paneCookie(); studio.scene.add(moon, moon.target);
  const beam = moonBeam(V(0.1, 5.2, -6.3), V(-2.1, 0.75, -3.5), 2.4); studio.scene.add(beam);
  const motes = addMotes(studio.scene, { count: 260, box: 6, color: '#cdd8ff', size: 22, opacity: 0.55, seed: 83 });
  const hall = new THREE.PointLight('#ffc88a', 0, 7, 1.4); hall.position.set(-7.4, 0.35, 2.4); studio.scene.add(hall);
  const strip = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.05, 1.9), new THREE.MeshBasicMaterial({ color: '#ffd9a0' })); strip.position.set(-7.86, 0.03, 2.4); studio.scene.add(strip);
  const stripGlow = glowSprite('rgba(255,200,130,1)', 2.2); stripGlow.position.set(-7.6, 0.2, 2.4); stripGlow.material.opacity = 0.35; studio.scene.add(stripGlow);
  const under = new THREE.SpotLight('#c7a0ff', 0, 5, 0.55, 0.7, 1.4); studio.scene.add(under, under.target);
  // trash bin with the snapped stick (the "you asked for it" insert)
  const trash = trashWithStick(); trash.position.set(3.9, 0, 0.9); studio.scene.add(trash);
  // captions
  let cap = document.getElementById('cap'); if (!cap) { cap = document.createElement('div'); cap.id = 'cap'; document.body.appendChild(cap); }
  cap.style.cssText = 'position:fixed;left:0;right:0;bottom:7%;text-align:center;z-index:200;font:700 5.2vh Fredoka,sans-serif;color:#fff;-webkit-text-stroke:0.9vh #11142a;paint-order:stroke fill;letter-spacing:0.02em';
  X = { studio, dorm, nate, mia, M, NB, lie, PLACES, brush, cloth, bedCol, moon, beam, motes, hall, under, trash, cap, last: 0, expr: {}, ik: {}, place: null };
}

// ------------------------------------------------------------------ helpers
const head = (ch) => { ch.root.updateMatrixWorld(true); return ch.J.head.localToWorld(V(0, ch.p.headR * 0.92, 0)); };
const mouth = (ch) => { ch.root.updateMatrixWorld(true); const R = ch.p.headR; return ch.J.head.localToWorld(V(0, R * 0.92 - R * 0.45, R * 0.98)); };
const jp = (ch, j) => { const p = V(); ch.J[j].getWorldPosition(p); return p; };
const face = (ch, e) => { if (X.expr[ch.root.uuid] !== e) { X.expr[ch.root.uuid] = e; ch.setExpression(e); } };
function camMove(studio, p0, p1, t0, t1, fov, u, { ease = accel, roll0 = 0, roll1 = 0, shake = 0, t = 0, fov1 = null } = {}) {
  const k = ease(u), pos = p0.clone().lerp(p1, k), tgt = t0.clone().lerp(t1, k);
  if (shake) { pos.x += Math.sin(t * 13.1) * shake; pos.y += Math.sin(t * 17.3 + 1) * shake * 0.7; }
  studio.setCamera({ pos: pos.toArray(), target: tgt.toArray(), fov: fov1 == null ? fov : fov + (fov1 - fov) * k, roll: roll0 + (roll1 - roll0) * k });
  return pos;
}
function lookSpooky(studio) {   // ONE key (the moon through the window, with real shadows); everything else is a faint blue fill
  studio.ambient.color.set('#3a4478'); studio.ambient.intensity = 0.2;
  if (studio.hemi) { studio.hemi.color.set('#36447e'); studio.hemi.groundColor.set('#06050c'); studio.hemi.intensity = 0.14; }
  if (studio.dusk) { studio.dusk.key.intensity = 0; }
  if (studio.rim) { studio.rim.color.set('#6f88ff'); studio.rim.intensity = 0.38; }
}
// window-pane cookie for the moon key: the light lands on the bed/floor as four panes with soft crossbars (painted)
function paneCookie() {
  return canvasTex(512, 512, (ctx, w, h) => {
    ctx.fillStyle = '#000'; ctx.fillRect(0, 0, w, h);
    const g = ctx.createRadialGradient(w / 2, h / 2, w * 0.05, w / 2, h / 2, w * 0.5); g.addColorStop(0, '#ffffff'); g.addColorStop(0.75, '#dfe6ff'); g.addColorStop(1, '#000000');
    ctx.fillStyle = g; ctx.fillRect(w * 0.12, h * 0.12, w * 0.76, h * 0.76);
    ctx.fillStyle = 'rgba(0,0,0,0.85)'; ctx.fillRect(w * 0.48, 0, w * 0.04, h); ctx.fillRect(0, h * 0.48, w, h * 0.04);   // crossbars
    ctx.filter = 'blur(6px)'; ctx.drawImage(ctx.canvas, 0, 0);
  });
}
// painted moonbeam: a soft streaky light shaft (flat painted gradient planes crossing along the beam = the 2D light layer)
function moonBeam(from, to, width) {
  const tex = canvasTex(256, 1024, (ctx, w, h) => {
    const g = ctx.createLinearGradient(0, 0, 0, h); g.addColorStop(0, 'rgba(190,205,255,0.9)'); g.addColorStop(0.7, 'rgba(160,180,255,0.35)'); g.addColorStop(1, 'rgba(160,180,255,0)');
    ctx.fillStyle = g; ctx.fillRect(0, 0, w, h);
    ctx.globalCompositeOperation = 'destination-in'; const e = ctx.createLinearGradient(0, 0, w, 0); e.addColorStop(0, 'rgba(0,0,0,0)'); e.addColorStop(0.3, 'rgba(0,0,0,1)'); e.addColorStop(0.7, 'rgba(0,0,0,1)'); e.addColorStop(1, 'rgba(0,0,0,0)'); ctx.fillStyle = e; ctx.fillRect(0, 0, w, h);
    ctx.globalCompositeOperation = 'destination-out'; for (let i = 0; i < 14; i++) { ctx.fillStyle = `rgba(0,0,0,${0.15 + Math.random() * 0.3})`; ctx.fillRect(Math.random() * w, 0, 4 + Math.random() * 16, h); }   // brushy streaks
  });
  const grp = new THREE.Group(), L = from.distanceTo(to);
  const mat = new THREE.MeshBasicMaterial({ map: tex, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, opacity: 0.16 });
  for (let i = 0; i < 3; i++) { const m = new THREE.Mesh(new THREE.PlaneGeometry(width, L), mat); m.position.y = -L / 2; m.rotation.y = i * PI / 3; m.userData.noInk = true; m.userData.noCast = true; grp.add(m); }
  grp.position.copy(from); grp.quaternion.setFromUnitVectors(V(0, -1, 0), to.clone().sub(from).normalize());
  grp.mat = mat; return grp;
}
function setPlace(ch, P, M) {
  ch.root.position.copy(P.p); ch.rootY = P.y; ch.root.rotation.set(0, P.ry, 0);
}
const glitchAt = (t) => { let g = 0; for (const [a, d, s] of GLITCH) if (t >= a && t < a + d) { const u = (t - a) / d; g = Math.max(g, s * (u < 0.15 ? u / 0.15 : 1 - sm((u - 0.6) / 0.4))); } return g; };

// ------------------------------------------------------------------ per frame
export default async function (studio, a = {}) {
  const tR = a.t || 0;
  /* TIME FREEZE (2026-11-29): from "So how did your crush end up..." the world stops (characters, blanket, dust) and drains to grey,
     while the camera keeps moving; then the zoom onto the waste bin. Scene logic runs on the frozen clock, camera + captions on the real one. */
  const shR = SHOTS.find((s) => tR < s.t1) || SHOTS[SHOTS.length - 1], FZ = ['U', 'V'].includes(shR.id), t = FZ ? SH.U.t0 : tR;
  if (!X || (a.frame === 0 && X.last > tR)) build(studio);
  const dt = FZ ? 0 : Math.max(0, Math.min(0.1, tR - X.last)) || 1 / 24; X.last = tR;
  const { nate, mia, M, NB, PLACES, cloth, dorm, brush } = X;
  const sh = shR, u = clamp((tR - sh.t0) / (sh.t1 - sh.t0));
  lookSpooky(studio);
  if (X.lamp0 == null) X.lamp0 = X.dorm.lamp.position.clone();
  if (sh.id === 'A') X.dorm.lamp.position.set(-0.6, 1.0, -5.35); else X.dorm.lamp.position.copy(X.lamp0).add(['U', 'V', 'X'].includes(sh.id) ? V() : V(-0.9, 0, -0.5));   /* further from Mia's head in the POV shots */
  const ck = X.dorm.clock; if (sh.id === 'A') { ck.position.set(-1.25, 1.0, -4.85); ck.rotation.y = Math.atan2(-2.4 + 1.25, -5.3 + 4.85); } else { ck.position.copy(ck.userData.p0); ck.rotation.y = ck.userData.r0; }   // clock shot only: turned to face his eyes
  ck.children.forEach((o) => { if (o.isSprite) o.material.opacity = sh.id === 'A' ? 0.12 : 0.35; });   // clock shot only: lamp out of his sightline
  const G = glitchAt(t), frame = Math.round(t * 24);

  // ================= MIA: where is she (teleports flicker between places during a glitch)
  const place = 'bend';
  if (place !== X.place) { setPlace(mia, PLACES[place], M.mia); X.place = place; X.snapPose = true; }
  let crept = 0; for (const b of BLINKS) if (b.c && t >= b.t + 0.07) crept++;                       // moves while his lids are shut
  const cr = crept / NCREEP; mia.root.position.z = -2.9 - 1.1 * cr;
  const TW = a.tw ?? 0;   // pose yaw on this rig is mirrored vs lookAt: no extra twist, the look-at alone turns her face to his eyes
  const mm = M.mia; mm.talk(0); mm.breath = 0; mm.life = 0;                       // perfectly still unless speaking
  const tilt = (t >= W('H11', 'tilts') && t < S0('H13')) ? 24 : (t >= S0('H18') && t < E0('H18')) ? 10 : 0;   // the head tilt (springs in)
  const NM = mouth(nate);
  if (place === 'door') mm.pose({ ...POSES.idle, shoulder_L: [-4, 0, 6], shoulder_R: [-8, 0, -6], elbow_R: [-25, 0, 0], head: [8, 0, 6] }, { snap: X.snapPose });
  else if (place === 'sit') mm.pose({ ...POSES.sit, spine: [6, 26 * TW, 0], chest: [10, 20 * TW, 0], shoulder_L: [-30, 0, 8], elbow_L: [-50, 0, 0], shoulder_R: [-44, 0, -6], elbow_R: [-70, 0, 0], head: [14, 12 * TW, tilt] }, { snap: X.snapPose });
  else {
    const pose = { ...POSES.sit, spine: [4 + 14 * cr, 0, 0], chest: [4 + 10 * cr, 0, 0], neck: [2 + 3 * cr, 0, 0], head: [6, 0, tilt], /* leans further in as she creeps closer */ shoulder_L: [-20, 0, 10], elbow_L: [-30, 0, 0], shoulder_R: [-40, 0, -8], elbow_R: [-60, 0, 0] };
    // "Shh": the toothbrush comes up to his lips (IK on her right hand, eased in), and stays there through "go back to sleep"
    const tPress = S0('H16') - 0.15, tOff = E0('H18') + 0.4;
    if (t >= tPress && t < tOff) {
      const k = sm((t - tPress) / 0.45) * (1 - sm((t - tOff + 0.4) / 0.4));
      mia.root.updateMatrixWorld(true);
      const tgt = NM.clone().add(V(0.07, 0.17, 0.05));                              // hand above/beside his mouth so the brush head rests on the lips
      const ik = JSON.parse(JSON.stringify(pose)); reach(mia, 'R', tgt, ik, { iters: 160 });
      pose.shoulder_R = pose.shoulder_R.map((v, i) => v + (ik.shoulder_R[i] - v) * k); pose.elbow_R = pose.elbow_R.map((v, i) => v + (ik.elbow_R[i] - v) * k);
    }
    mm.pose(pose, { snap: X.snapPose });
  }
  X.snapPose = false;
  const R0 = nate.p.headR; nate.root.updateMatrixWorld(true); const eye = nate.J.head.localToWorld(V(0, R0 * 0.92, R0 * 1.15));
  mm.lookAt(eye);
  const miaTalk = ['H10', 'H12', 'H14', 'H16', 'H18'].some((id) => t >= S0(id) && t < E0(id));
  if (miaTalk) { mm.talk(0.25); mm.life = 0.4; }
  mia.lipSync = miaTalk ? (TM.envelope[frame] || 0) : null;
  // Mia face: sultry stillness -> the too-wide smile -> obsessed hearts -> sweet whisper -> dead stare
  const subl = t >= W('H18', 'always') && t < W('H18', 'always') + 0.45;
  const mf = t < SH.E.t0 ? 'g_yanStare' : t < SH.H.t0 ? 'g_sultry' : t < SH.I.t0 + 0.5 ? 'g_yanStare' : t < S0('H10') ? 'g_sultry'
    : t < S0('H11') ? 'g_sultrySmile' : t < SH.M2.t0 ? 'g_sultry' : t < S0('H13') ? 'g_yanLove' : t < S0('H14') ? 'g_sultry'
    : t < S0('H15') ? 'g_sultrySmile' : t < S0('H16') ? 'g_yanStare' : t < S0('H18') ? 'g_yanSweet' : subl ? 'g_yanCreepy'
    : t < E0('H18') - 0.6 ? 'g_yanSweet' : t < S0('H21') ? 'g_yanStare' : 'g_yanStare';
  face(mia, mf);
  brush.visible = place !== 'door';

  // ================= MC: asleep -> eyes snap open -> propped up -> pushed back down by the toothbrush
  const tOpen = W('H03', 'open'), tProp = S0('H09') - 0.05, tDown = S0('H17');
  let up = 0;
  if (t >= tProp) up = 0.3 * sm((t - tProp) / 0.28);
  if (t >= S0('H13')) up = 0.3 + 0.12 * sm((t - S0('H13')) / 0.25);
  if (t >= tDown) up = 0.42 * (1 - sm((t - tDown) / 0.6));
  X.lie(nate, NB, up);
  const mN = M.nate; mN.alive = 0; mN.breath = 1; mN.breathRate = 1; mN.talk(0);
  mN.pose(t < tOpen ? 'lieRest' : 'lieGrip');
  if (t > tOpen && t < S0('H09')) { mN.breath = 2.6; mN.breathRate = 2.2; }
  if (t > S0('H19')) { mN.breath = 1.3; mN.breathRate = 1.4; }
  mN.lookAt(t >= tOpen + 0.2 ? head(mia) : null);
  const mcTalk = ['H09', 'H13', 'H15'].some((id) => t >= S0(id) && t < E0(id));
  if (mcTalk) mN.talk(0.6);
  nate.lipSync = mcTalk ? (TM.envelope[frame] || 0) : null;
  const nf = t < tOpen ? 'm_sleepy' : t < SH.D.t0 ? 'm_shocked' : t < SH.E.t0 ? 'm_scared' : t < S0('H09') ? 'm_panic' : t < E0('H09') ? 'm_shocked'
    : t < S0('H13') ? 'm_nervous' : t < E0('H13') ? 'm_panic' : t < S0('H15') ? 'm_scared' : t < E0('H15') ? 'm_annoyed' : t < S0('H19') ? 'm_awkward'
    : t < S0('H21') ? 'm_scared' : 'm_nervous';
  const preFZ = FZ || t > SH.U.t0 - 0.45;   /* the expression + head turn land just BEFORE the freeze, so the frozen frame holds them */
  face(nate, preFZ ? 'm_lidPanicBlush' : nf);
  if (preFZ) mN.lookAt(head(nate).add(V(-1.0, 3.6, 1.6)));   /* frozen: his flustered, panicked face turned up to us */

  // ================= lights + props
  const fu = studio.final?.uniforms;
  X.moon.intensity = 55; X.hall.intensity = 1.6; X.beam.mat.opacity = 0.13 + 0.02 * Math.sin(t * 0.7);
  const miaH = head(mia);
  X.under.position.copy(miaH.clone().add(V(0, -0.9, 0)).lerp(head(nate), 0.25)); X.under.target.position.copy(miaH);
  const underOn = ['H', 'G', 'S', 'T'].includes(sh.id) || subl;
  X.under.intensity += ((underOn ? 5 : 0) - X.under.intensity) * Math.min(1, dt * 6);
  dorm.setLamp(0); dorm.clock.set('3:00', Math.floor(t * 2) % 2 === 0);
  X.trash.glow.material.opacity = sh.id === 'V' ? 0.35 + 0.25 * Math.sin(tR * 6) : 0;

  // ================= cloth
  cloth.unpinAll();
  cloth.colliders = [...bodyColliders(nate, 0.02), ...(place === 'sit' ? bodyColliders(mia, 0.02) : []), ...X.bedCol];
  if (!FZ) { const n = Math.max(3, Math.round(dt * 72)); for (let k = 0; k < n; k++) cloth.step(1 / 72, 12, t); }
  cloth.update();

  // ================= camera
  const NH = head(nate), MH = miaH, shake = G * 0.06;
  mia.root.updateMatrixWorld(true); const hq = new THREE.Quaternion(); mia.J.head.getWorldQuaternion(hq);
  const gz = V(0, 0, 1).applyQuaternion(hq).setY(0); if (gz.lengthSq() < 1e-4) gz.set(Math.sin(PLACES[place].ry), 0, Math.cos(PLACES[place].ry)); gz.normalize();
  const rt = V(-gz.z, 0, gz.x);

  // POV: through HIS eyes (handheld breathing sway), looking at her face
  const pov = (fov0, fov1, { roll0 = 0, roll1 = 0, dy = -0.1, sway = 1 } = {}) => {
    X.isPov = true;
    const k = sm(u), sw = V(Math.sin(t * 1.3) * 0.012, Math.sin(t * 1.9 + 1) * 0.01, 0).multiplyScalar(sway);
    studio.setCamera({ pos: eye.clone().add(sw).toArray(), target: MH.clone().add(V(0, dy, 0)).toArray(), fov: fov0 + (fov1 - fov0) * k, roll: roll0 + (roll1 - roll0) * k });
  };
  const MF = (d, s2, h) => MH.clone().addScaledVector(gz, d).addScaledVector(rt, s2).add(V(0, h, 0));   // a point in front of HER face
  X.isPov = false;
  switch (sh.id) {
    case 'A': { const c = dorm.clock.position.clone().add(V(0, 0.12, 0)); studio.setCamera({ pos: eye.toArray(), target: c.toArray(), fov: 34 - 4 * sm(u), roll: -6 }); X.isPov = true; break; }   // half-asleep glance at the clock
    case 'B': pov(52, 46, { roll0: 6, roll1: 3, dy: -0.12, sway: 0.5 }); break;   // eyes shut... flutters show gold hair right over him
    case 'C': { const up = nate.J.head.localToWorld(V(0, nate.p.headR * 0.92, 3)); const dk = sm((t - tOpen - 0.5) / 1.2); studio.setCamera({ pos: eye.toArray(), target: up.lerp(PLACES.door.p.clone().add(V(0, 1.8, 0)), dk * 0.35).toArray(), fov: 46, roll: 4 - 3 * dk }); X.isPov = true; break; }   // eyes open on the ceiling. nobody.
    case 'D': { const up = nate.J.head.localToWorld(V(0, nate.p.headR * 0.92, 3)), k = sm(u * 1.3); studio.setCamera({ pos: eye.toArray(), target: up.lerp(MH.clone().add(V(0, -0.1, 0)), k).toArray(), fov: 48 - 6 * k, roll: 3 - 5 * k }); X.isPov = true; break; }   // his eyes find her. she was already there.
    case 'E': pov(46, 40, { roll0: -2, roll1: -4 }); break;   // she's just... sitting there
    case 'F': { const win = V(0, 4.6, -6.5); studio.setCamera({ pos: eye.toArray(), target: MH.clone().add(V(0, -0.1, 0)).lerp(win, 0.3 * Math.sin(u * PI)).toArray(), fov: 50, roll: -4 }); X.isPov = true; break; }   // his eyes dart to the dark room and back
    case 'G': pov(46, 40, { roll0: 3, roll1: 4 }); break;
    case 'G_old': camMove(studio, MF(1.9, 0.55, -0.15), MF(1.55, 0.45, -0.12), MH.clone().add(V(0, -0.2, 0)), MH.clone().add(V(0, -0.18, 0)), 30, u, { roll0: 4, roll1: 5 }); break;   // not moving
    case 'H': pov(40, 30, { roll0: -2, roll1: -5, dy: -0.14 }); break;
    case 'H_old': camMove(studio, MF(1.35, 0.25, -0.12), MF(1.0, 0.18, -0.1), MH.clone().add(V(0, -0.08, 0)), MH.clone().add(V(0, -0.07, 0)), 28, u, { roll0: -2, roll1: -6 }); break;   // smiling
    case 'I': { const hp = jp(mia, 'wrist_R'); studio.setCamera({ pos: eye.toArray(), target: hp.lerp(MH, 0.25 - 0.15 * sm(u)).toArray(), fov: 30 - 4 * sm(u), roll: 3 }); break; }   // his eyes drop to her hand
    case 'I_old': { const hp = jp(mia, 'wrist_R'); camMove(studio, hp.clone().addScaledVector(gz, 0.75).addScaledVector(rt, 0.3).add(V(0, 0.3, 0)), hp.clone().addScaledVector(gz, 0.55).addScaledVector(rt, 0.2).add(V(0, 0.22, 0)), hp.clone().add(V(0, -0.12, 0)), hp.clone().add(V(0, -0.14, 0)), 30, u, { roll0: 3, roll1: 1 }); break; }
    case 'J': pov(42, 38, { roll0: 4, roll1: -3, sway: 3 }); break;   // his line, through his eyes: she just watches
    case 'N': pov(40, 44, { roll0: -3, roll1: 2, sway: 3 }); break;
    case 'P': pov(58, 54, { roll0: 6, roll1: 3, sway: 4, dy: -0.12 }); break;
    case 'JNP_old': camMove(studio, NH.clone().add(V(-0.85, 1.2, 0.95)), NH.clone().add(V(-0.65, 1.0, 0.75)), NH.clone().add(V(0, -0.05, 0.05)), NH.clone().add(V(0, -0.04, 0.05)), 30, u, { roll0: sh.id === 'P' ? -4 : 2, roll1: sh.id === 'P' ? -6 : 3, shake: sh.id === 'P' ? 0.012 : 0, t }); break;
    case 'K': case 'M': pov(44, 38, { roll0: 1, roll1: 0 }); break;
    case 'K_old': camMove(studio, MF(1.55, -0.45, -0.08), MF(1.25, -0.35, -0.07), MH.clone().add(V(0, -0.1, 0)), MH.clone().add(V(0, -0.09, 0)), 28, u, { roll0: 2, roll1: 0 }); break;
    case 'L': pov(40, 36, { roll0: 0, roll1: -10 }); break;
    case 'L_old': camMove(studio, MF(1.35, -0.3, -0.05), MF(1.2, -0.25, -0.04), MH.clone().add(V(0, -0.06, 0)), MH.clone().add(V(0, -0.06, 0)), 28, u, { roll0: 0, roll1: -12, ease: sm }); break;   // she tilts, the frame tilts the other way
    case 'M2': pov(34, 30, { roll0: -6, roll1: -8 }); break;
    case 'M2_old': camMove(studio, MF(1.05, -0.2, -0.05), MF(0.88, -0.15, -0.04), MH.clone().add(V(0, -0.05, 0)), MH.clone().add(V(0, -0.05, 0)), 26, u, { roll0: -8, roll1: -10 }); break;
    case 'N2': studio.setCamera({ pos: eye.toArray(), target: V(0, 4.6, -6.5).lerp(MH, 0.15 * (1 - sm(u))).toArray(), fov: 40 - 6 * sm(u), roll: 2 }); X.isPov = true; break;   // he glances at the window: fourth floor
    case 'O': {   // glitch #2: she's suddenly right over him - his POV looking up at her face
      pov(60, 54, { roll0: 10, roll1: 6, dy: -0.12 }); break;
      camMove(studio, NH.clone().add(V(-0.35, 0.5, 0.35)), NH.clone().add(V(-0.3, 0.58, 0.3)), MH.clone().add(V(0, -0.08, 0)), MH.clone().add(V(0, -0.07, 0)), 34, u, { roll0: 14, roll1: 10, shake, t }); break; }
    case 'Q': pov(64, 58, { roll0: -3, roll1: -5, dy: -0.06 }); break;
    case 'Q_old': camMove(studio, MF(1.2, 0.35, -0.3), MF(0.95, 0.28, -0.25), MH.clone().add(V(0, -0.15, 0)), MH.clone().add(V(0, -0.14, 0)), 28, u, { roll0: -3, roll1: -5 }); break;
    case 'R': pov(62, 58, { roll0: 4, roll1: 6, dy: -0.2 }); break;   // the brush pressed to his lips, right under the lens
    case 'R_old': { const m = NM.clone().lerp(MH, 0.25); camMove(studio, m.clone().add(V(-1.25, 0.15, 0.55)), m.clone().add(V(-0.95, 0.12, 0.42)), m, m, 30, u, { roll0: 2, roll1: 4 }); break; }   // profile: brush on his lips
    case 'S': pov(58, 46, { roll0: -2, roll1: -7, dy: -0.12 }); break;
    case 'S_old': camMove(studio, MF(1.6, 0.35, -0.15), MF(0.95, 0.15, -0.08), MH.clone().add(V(0, -0.08, 0)), MH.clone().add(V(0, -0.07, 0)), 28, u, { ease: sm, roll0: -2, roll1: -7, shake, t }); break;   // the long whisper: slow push to an extreme close-up
    case 'T': pov(34, 26, { dy: -0.12, sway: 0.4 }); break;
    case 'T_old': { const e = MH.clone().add(V(0, -0.05, 0)); camMove(studio, MF(0.85, 0.06, -0.06), MF(0.62, 0.03, -0.06), e, e, 24, u, { ease: sm, roll0: 0, roll1: 1 }); break; }   // her eyes. no blink.
    case 'T2': pov(44, 52, { dy: -0.12, sway: 2.5 }); break;   // he can't look away
    case 'T2_old': camMove(studio, NH.clone().add(V(-0.55, 0.95, 0.6)), NH.clone().add(V(-0.4, 0.8, 0.5)), NH.clone().add(V(0, -0.04, 0.05)), NH.clone().add(V(0, -0.04, 0.05)), 28, u, { roll0: 5, roll1: 7 }); break;
    case 'U': camMove(studio, NH.clone().add(V(-1.1, 3.4, 1.9)), V(-1.4, 7.0, -1.2), NH.clone().lerp(MH, 0.5), V(-2.2, 0.6, -4.3), 34, u, { ease: sm, roll0: 0, roll1: 25, fov1: 46 }); break;   // crane up and away, spinning slowly
    case 'V': { const c = X.trash.position.clone().add(V(0, 0.85, 0.1)); camMove(studio, c.clone().add(V(0.6, 0.75, 1.25)), c.clone().add(V(0.4, 0.5, 0.85)), c, c, 30, u, { roll0: -4, roll1: -2 }); break; }
    case 'X': { const k = sm(u * 1.4); camMove(studio, NH.clone().add(V(0.5, 2.2, 1.6)), NH.clone().add(V(2.6, 4.2, 5.4)), NH, V(-2.0, 1.0, -3.0), 36, k, { ease: (x) => x, roll0: -10, roll1: 20 }); break; }   // rewinding out of the room
  }

  nate.J.head.visible = true; nate.root.visible = sh.id === 'U' || sh.id === 'X';   // the whole hook is through his eyes; we only see him in the pull-out at the end
  if (X.isPov && place !== 'door') { X.under.position.copy(eye.clone().lerp(MH, 0.35).add(V(0, -0.35, 0))); X.under.target.position.copy(MH); X.under.intensity = 4.2 * Math.min(1, (eye.distanceTo(MH) / 2.3) ** 2);  /* dimmer as she gets close */ X.under.color.set('#d6ccff'); }
  // ================= post: glitch / rewind / fade
  if (fu) {
    if (fu.uGlitch) fu.uGlitch.value = G;
    fu.uVig.value = 0.5;
    let lid = 0; const tw = W('H03', 'open');
    if (sh.id === 'A') lid = 0.3 + 0.08 * Math.sin(t * 3.1);                                                       // half-asleep
    if (sh.id === 'B') { const f = Math.max(0, Math.sin((t - SH.B.t0) * 2.6)) ** 6; lid = 1 - 0.42 * f * sm((t - SH.B.t0) / 0.6); }   // lids flutter: glimpses of her over him
    if (sh.id === 'C') lid = 1 - sm((t - tOpen + 0.05) / 0.35);
    for (const b of BLINKS) { const d = t - b.t; if (d > -0.07 && d < 0.2) lid = Math.max(lid, d < 0 ? 1 + d / 0.07 : d < 0.07 ? 1 : 1 - (d - 0.07) / 0.13); }   // close 0.07 s, shut ~2 frames, open 0.13 s
    if (sh.id === 'S') { const ta = W('H18', 'always'); lid = t < ta ? 0.55 * sm((t - S0('H18') - 0.6) / 2.2) + 0.08 * Math.sin(t * 2.2) * sm((t - S0('H18') - 0.6) / 2.2) : 0; }   // getting sleepy... then wide awake
    if (fu.uLid) fu.uLid.value = clamp(lid);
    fu.uRewind.value = sh.id === 'X' ? sm(u * 2) * 0.9 : 0;
    { const base = studio.satBase || (studio.refLook ? 1.1 : 1), g = FZ ? sm((tR - SH.U.t0) / 0.45) : 0; fu.uSat.value = base * (1 - 0.82 * g); X.freezeK = g; }
    fu.uFlash.value = G > 0.6 ? 0.04 : 0;
    fu.uFade.value = t > TOTAL - 0.6 ? sm((t - (TOTAL - 0.6)) / 0.5) : t < 0.35 ? 1 - t / 0.35 : 0;
  }

  // ================= captions
  let txt = '', dlg = false; for (const l of TM.lines) for (const c of l.chunks) if (tR >= c.start && tR < c.end + 0.12) { txt = c.text; dlg = (l.quotes || []).length > 0; }
  txt = txt.replace(/["“”]/g, '').trim(); X.cap.textContent = txt && dlg ? '“' + txt + '”' : txt;   /* RULE: spoken dialogue is always in quotes */

  applyBeats(t, BEATS, { mia: X.mia });
  for (let k = 0; k < (a.warm || 1); k++) { dorm.update(t); X.motes.update(studio.camera, t, studio.h || 1080); studio.render(k ? 0 : dt); }   /* dt = 0 while frozen */
}
