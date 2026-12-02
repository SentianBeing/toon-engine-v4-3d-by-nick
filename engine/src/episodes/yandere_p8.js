// PART 8 - s83 "What If You Wished Your Crush Was Obsessed With You?"  (2026-11-29)
// The One Wish Willow hotline -> the real Mia, very far away -> "Who were you talking to?" -> the hug -> the mirror: "Help me."
// Reference grammar (memory: reference-analysis): mostly push-ins that accelerate into the cut, small roll drift, whips on
// location jumps, held reaction beats. Rules: heads always in frame, contact really touches, hands ON things, no ring eyes,
// Nick's lidded eyes, alive layer, subtle motes.
import * as THREE from 'three';
import { buildBeats, applyBeats } from '../fx/beats.js';
import { buildImpacts, impactFx } from '../fx/impact.js';
import { coverSplits, frameGuard } from '../fx/coverage.js';
import { Reflector } from 'three/addons/objects/Reflector.js';
import TM from './yandere_p8_timing.js';
import { buildNickRoom, BED } from '../env/yandere_p3_sets.js';
import { bakeNickRoom, bakePending } from '../fx/baked.js';
import { couchProp } from '../env/yandere_p7_sets.js';
import { wishBox, std, glow, B } from '../env/yandere_p2_sets.js';
import { motion, ACT } from '../motion.js';
import { POSES } from '../rig.js';
import { reach } from '../ik.js';
import { fidget, spot as SPOT, side as sideOf, fwd as fwdOf, both, holdPoint, reachable } from '../acting.js';
import { toonMat, toonMesh } from '../toon.js';
import { PhoneHold } from '../characters/phonehold.js';

const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
const PI = Math.PI, clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const sm = (x) => { x = clamp(x); return x * x * (3 - 2 * x); };
const accel = (u) => 0.62 * u + 0.38 * u * u;
const LN = Object.fromEntries(TM.lines.map((l) => [l.id, l]));
const norm = (s) => s.toLowerCase().replace(/[^a-z0-9']/g, '');
function W(id, w, n = 0) { const l = LN[id]; let k = 0; for (const x of l.words) if (norm(x.w).startsWith(norm(w))) { if (k++ === n) return x.s; } return l.start; }
const S0 = (id) => LN[id].start, E0 = (id) => LN[id].end;
export const TOTAL = TM.duration + 4.5;   /* + the heavy held glance after "Help me." */
const SPEAK = { W02: 'phone', W05: 'phone', W06: 'nick', W07: 'phone', W09: 'phone', W10: 'nick', W12: 'phone', W14: 'miaR', W16: 'phone', W19: 'mia', W20: 'nick', W22: 'mia', W27: 'refl' };
const BEATS = buildBeats(TM, SPEAK); const IMPACTS = buildImpacts(TM, SPEAK);

const ROOM = 0, VOID = 120;
function cutAt(id, f) { const l = LN[id], tt = l.start + (l.end - l.start) * f; let b = l.start; for (const x of l.words) if (Math.abs(x.s - tt) < Math.abs(b - tt)) b = x.s; return b - 0.06; }
const SHOTS = [
  ['trash', 0], ['number', W('W01', 'On') - 0.1], ['ring', S0('W02') - 0.1], ['ringB', cutAt('W02', 0.5)], ['hold', S0('W03') - 0.1], ['holdB', S0('W03') + 2.1], ['pickup', S0('W04') - 0.1], ['magical', S0('W05') - 0.1],
  ['undo', S0('W06') - 0.1], ['noUndo', S0('W07') - 0.1], ['noUndoB', cutAt('W07', 0.55)], ['typing', S0('W08') - 0.1], ['reading', S0('W09') - 0.1], ['readingB', cutAt('W09', 0.36)], ['readingC', cutAt('W09', 0.7)], ['realMia', S0('W10') - 0.1], ['paused', S0('W11') - 0.1],
  ['sayHi', S0('W12') - 0.1], ['sayHiB', cutAt('W12', 0.55)], ['click', S0('W13') - 0.1], ['clickB', cutAt('W13', 0.5)], ['void', S0('W14') - 0.15], ['voidB', cutAt('W14', 0.5)], ['click2', S0('W15') - 0.05], ['ourTime', S0('W16') - 0.1], ['ourTimeB', cutAt('W16', 0.35)], ['ourTimeC', cutAt('W16', 0.7)], ['hungUp', S0('W17') - 0.1],
  ['turn', S0('W18') - 0.1], ['doorway', W('W18', 'Mia') - 0.1], ['doorwayB', cutAt('W18', 0.75)], ['who', S0('W19') - 0.1], ['laptop', S0('W20') - 0.1], ['smiled', S0('W21') - 0.1], ['haveMe', S0('W22') - 0.1],
  ['hug', S0('W23') - 0.1], ['mirrorLook', W('W23', 'looked') - 0.1], ['reflect', S0('W24') - 0.1], ['crying', S0('W25') - 0.1], ['cryingB', cutAt('W25', 0.55)], ['mouthing', S0('W26') - 0.1], ['mouthingB', S0('W27') - 0.15], ['glance', E0('W27') + 0.7], ['glanceB', E0('W27') + 2.9],
].map(([id, t0]) => ({ id, t0: Math.max(0, t0) }));
SHOTS.forEach((s, i) => { s.t1 = i + 1 < SHOTS.length ? SHOTS[i + 1].t0 : TOTAL; s.base = s.id.replace(/[BC]$/, ''); });
const BASE = {}; for (const s of SHOTS) { if (!BASE[s.base]) BASE[s.base] = { id: s.base, t0: s.t0, t1: s.t1 }; else BASE[s.base].t1 = s.t1; }
const SPLITS = { ourTime: [[0, 'nick', { ang: -0.25, dist: 3.6 }]], ourTimeB: [[0, 'nick', { ang: -0.3, dist: 3.4 }]], ourTimeC: [[0, 'nick', { ang: -0.4, dist: 3.2 }]], hungUp: [[0, 'nick', { ang: 0, dist: 4.0 }]], haveMe: [[0, 'mia', { ang: -0.35 }]], pickup: [[0.55, 'nick']], magical: [[0.5, 'nick', { ang: -0.35 }]], realMia: [[0.5, 'nick', { ang: 0.4 }]] };   // coverage splits (fx/coverage.js)
export const SHOT_LIST = SHOTS;
const SH = Object.fromEntries(SHOTS.map((s) => [s.id, s]));
/* 2026-12-01 pacing (user): back and forth along the room, always FACING the way he walks, turning through the camera at each end.
   paceAt(t, tRef, speed, turnSecs, xRef) -> he is at xRef walking +x at time tRef. n = legs walked (for face changes). */
const PACE = { xa: ROOM - 1.4, xb: ROOM + 2.7, z: 1.2 }, SP_X = ROOM + 1.0;
function paceAt(t, tRef, v, turn, xRef) {
  const Lg = PACE.xb - PACE.xa, Tl = Lg / v, C = 2 * (Tl + turn), q = (t - tRef) + (xRef - PACE.xa) / v; let s = ((q % C) + C) % C; const n = Math.floor(q / C) * 2;
  if (s < Tl) return { x: PACE.xa + v * s, ry: PI / 2, spd: v, n };
  s -= Tl; if (s < turn) return { x: PACE.xb, ry: PI / 2 - PI * sm(s / turn), spd: 0, n: n + 1 };
  s -= turn; if (s < Tl) return { x: PACE.xb - v * s, ry: -PI / 2, spd: v, n: n + 1 };
  s -= Tl; return { x: PACE.xa, ry: -PI / 2 + PI * sm(s / turn), spd: 0, n: n + 2 };
}
const READ_X = paceAt(SH.realMia.t0, SH.reading.t0, 1.15, 0.5, SP_X).x;
const WHIPS = new Set(['void', 'click2']);
const MIRROR = { x: ROOM + 4.4, y: 2.6, z: 2.0, w: 1.7, h: 3.8 };

const MIA = { hair: 'goldCurls', hoops: '#f2b630', outfit: 'blouseCardi', collarBow: '#e0306e', skirtLen: 0.5,
  colors: { hair: '#ffd23a', hairDark: '#e0961a', hairLight: '#fff6b8', hairLine: '#b4680e', top: '#fbf6f2', outer: '#f4a6c6', skirt: '#4a2a5a', pants: '#4a2a5a', accent: '#ffffff', shoe: '#2a1a2e' },
  face: { sultry: 0.62, colorIris: true, irisDark: '#5a1a7a', irisLight: '#e070d8' } };

// ------------------------------------------------------------------ helpers
let X = null;
function head(ch) { ch.root.updateMatrixWorld(true); return ch.J.head.localToWorld(V(0, ch.p.headR * 0.92, 0)); }
function standAt(ch, x, z, ry, y = 0) { ch.rootY = y; ch.root.position.set(x, y, z); ch.root.rotation.set(0, ry, 0); }
function sitAt(ch, x, z, ry, seat) { const Lg = ch.p.thigh + ch.p.shin + ch.p.ankleH; ch.rootY = seat - Lg; ch.root.position.set(x, ch.rootY, z); ch.root.rotation.set(0, ry, 0); }
const jw = (ch, j, off = [0, 0, 0]) => { ch.root.updateMatrixWorld(true); return ch.J[j].localToWorld(new THREE.Vector3(...off)); };
const RELAX = { ...ACT.stand, ...ACT.relaxed };
const IKP = new Map();
function handsTo(ch, base, targets, raw = '') {   /* raw: sides taken literally (phone at the ear: no fidget / reach fallback / emote drift) */
  const prev = IKP.get(ch), pose = { ...base }, ex = motion(ch).extra;
  if (ex) for (const k of ['spine', 'chest']) pose[k] = (base[k] || [0, 0, 0]).map((v, i) => v + ex[k][i]);
  for (const sd of Object.keys(targets)) if (prev?.['shoulder_' + sd]) { pose['shoulder_' + sd] = [...prev['shoulder_' + sd]]; pose['elbow_' + sd] = [...prev['elbow_' + sd]]; }
  for (const [sd, tg0] of Object.entries(targets)) { const tg = raw.includes(sd) ? tg0.clone() : fidget(ch, sd, reachable(ch, sd, tg0)); reach(ch, sd, tg, pose, { iters: prev ? 45 : 220, step0: prev ? 3 : 24 }); X.hands.set(ch.root.uuid + sd, tg.clone()); }
  for (const k of ['spine', 'chest']) { if (base[k]) pose[k] = [...base[k]]; else delete pose[k]; }
  const mo = motion(ch); mo.holding = { ...(mo.holding || {}) }; for (const sd of Object.keys(targets)) mo.holding[sd] = true;
  if (mo.walkSpeed > 0.05 || raw) { mo.postReach = { ...(mo.postReach || {}) }; for (const [sd, tg] of Object.entries(targets)) if (mo.walkSpeed > 0.05 || raw.includes(sd)) mo.postReach[sd] = tg.clone(); mo.postReachAlways = !!raw; }   /* phone hand: re-grabbed after breathing / sway */
  IKP.set(ch, pose); motion(ch).pose(pose); return pose;
}
function camMove(studio, p0, p1, t0, t1, fov, u, { ease = accel, roll0 = 0, roll1 = 0 } = {}) {
  const k = ease(u); studio.setCamera({ pos: p0.clone().lerp(p1, k).toArray(), target: t0.clone().lerp(t1, k).toArray(), fov, roll: roll0 + (roll1 - roll0) * k });
}
const face = (ch, e) => { if (X.expr[ch.root.uuid] !== e) { X.expr[ch.root.uuid] = e; ch.setExpression(e); } };

// ------------------------------------------------------------------ build
function build(studio) {
  studio.clear(); if (studio.bg) studio.bg.visible = false;
  const room = (globalThis.__oldfmt ? buildNickRoom(ROOM) : bakeNickRoom(buildNickRoom(ROOM))); studio.scene.add(room.root); room.root.visible = true; if (room.duvet) room.duvet.visible = false;
  { const wm = new THREE.MeshStandardMaterial({ color: '#5f6e9e', roughness: 0.92 });   /* close the room: right + front walls, one-sided (cameras outside see through) */
    const rw = new THREE.Mesh(new THREE.PlaneGeometry(13, 7.2), wm); rw.position.set(ROOM + 8, 3.6, 0); rw.rotation.y = -PI / 2; room.root.add(rw);
    const fw = new THREE.Mesh(new THREE.PlaneGeometry(16, 7.2), wm); fw.position.set(ROOM, 3.6, 6.5); fw.rotation.y = PI; room.root.add(fw); }
  const couch = couchProp('#5a6a8a'); couch.position.set(ROOM + 4.6, 0, 4.6); couch.rotation.y = PI / 2; studio.scene.add(couch);
  // the standing mirror on the right wall (a real reflector)
  const mirror = new Reflector(new THREE.PlaneGeometry(MIRROR.w, MIRROR.h), { textureWidth: 1024, textureHeight: 2048, color: 0xb8c4d0, clipBias: 0.003 });
  mirror.position.set(MIRROR.x, MIRROR.y, MIRROR.z); mirror.rotation.y = -PI / 2; studio.scene.add(mirror);
  const frame = new THREE.Group(); frame.position.set(MIRROR.x + 0.06, MIRROR.y, MIRROR.z); studio.scene.add(frame);
  const fm = std('#8a5a3a', { rough: 0.5 }); B(frame, 0.12, MIRROR.h + 0.3, 0.16, fm, 0, 0, -MIRROR.w / 2 - 0.08); B(frame, 0.12, MIRROR.h + 0.3, 0.16, fm, 0, 0, MIRROR.w / 2 + 0.08); B(frame, 0.12, 0.16, MIRROR.w + 0.3, fm, 0, MIRROR.h / 2 + 0.08, 0); B(frame, 0.12, 0.16, MIRROR.w + 0.3, fm, 0, -MIRROR.h / 2 - 0.08, 0); B(frame, 0.06, MIRROR.h, MIRROR.w, fm, 0.06, 0, 0); for (const zz of [-1, 1]) B(frame, 0.9, 0.12, 0.14, fm, 0.25, -MIRROR.y + 0.06, zz * MIRROR.w * 0.42);
  // the void where the real Mia is: endless dark blue, a cold pool of light, drifting dust
  const voidG = new THREE.Group(); voidG.position.x = VOID; studio.scene.add(voidG);
  const sky = new THREE.Mesh(new THREE.SphereGeometry(40, 32, 16), new THREE.MeshBasicMaterial({ side: THREE.BackSide, map: (() => { const c = document.createElement('canvas'); c.width = 16; c.height = 256; const g = c.getContext('2d'), gr = g.createLinearGradient(0, 0, 0, 256); gr.addColorStop(0, '#020208'); gr.addColorStop(0.55, '#0c1230'); gr.addColorStop(1, '#03040a'); g.fillStyle = gr; g.fillRect(0, 0, 16, 256); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; })() }));
  voidG.add(sky);
  const pool = new THREE.Mesh(new THREE.CircleGeometry(3.2, 48), new THREE.MeshBasicMaterial({ color: '#4a6aa8', transparent: true, opacity: 0.35 })); pool.rotation.x = -PI / 2; pool.position.y = 0.01; voidG.add(pool);
  const spot = new THREE.SpotLight('#9ab8ff', 60, 30, 0.35, 0.8, 1.2); spot.position.set(0, 14, 1); spot.target.position.set(0, 0, 0); voidG.add(spot, spot.target);
  // cast
  const nick = studio.add('mc2NoHat', { id: 'nick' }), mia = studio.add('girl', { id: 'mia', ...MIA }), refl = studio.add('girl', { id: 'refl', ...MIA }), miaR = studio.add('girl', { id: 'miaR', ...MIA });
  const cast = { nick, mia, refl, miaR };
  for (const c of Object.values(cast)) { c.anim = null; c.autoBlink = false; c.collide = { hands: false }; }   /* hands may touch: no arm push-outs */
  // THE MIRROR TRICK: while the reflector renders, the real Mia is swapped for her reflection double (which can cry)
  const before = mirror.onBeforeRender;
  mirror.onBeforeRender = function (r, s, c, ...rest) { const mv = mia.root.visible; refl.root.visible = mv; mia.root.visible = false; before.call(this, r, s, c, ...rest); mia.root.visible = mv; refl.root.visible = false; };
  // props
  const box = wishBox(); box.scale.setScalar(0.55); studio.scene.add(box);
  const phone = new THREE.Group(); { const b2 = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.4, 0.03), new THREE.MeshStandardMaterial({ color: '#1a1c22', roughness: 0.3, metalness: 0.5 })); phone.add(b2); const sc = new THREE.Mesh(new THREE.PlaneGeometry(0.17, 0.35), new THREE.MeshBasicMaterial({ color: '#9ab8ff' })); sc.position.z = 0.017; phone.add(sc); }
  studio.scene.add(phone);
  const tears = []; for (const s of [-1, 1]) { const t = toonMesh(new THREE.SphereGeometry(0.035, 8, 6), toonMat('#9fdcff'), { outlineScale: 0 }); t.scale.y = 1.6; refl.J.head.add(t); t.position.set(s * refl.p.headR * 0.35, refl.p.headR * 0.62, refl.p.headR * 0.93); t.visible = false; tears.push(t); }
  // overlays + captions
  let ov = document.getElementById('yov'); if (!ov) { ov = document.createElement('canvas'); ov.id = 'yov'; document.body.appendChild(ov); }
  ov.width = 1920; ov.height = 1080; ov.style.cssText = 'position:fixed;inset:0;width:100vw;height:100vh;z-index:150;pointer-events:none';
  let cap = document.getElementById('cap'); if (!cap) { cap = document.createElement('div'); cap.id = 'cap'; document.body.appendChild(cap); }
  cap.style.cssText = 'position:fixed;left:0;right:0;bottom:7%;text-align:center;z-index:200;font:700 5.2vh Fredoka,sans-serif;color:#fff;-webkit-text-stroke:0.9vh #11142a;paint-order:stroke fill;letter-spacing:0.02em';
  const L0 = { amb: studio.ambient.intensity, ambC: studio.ambient.color.clone(), hemi: studio.hemi?.intensity, hemiC: studio.hemi?.color.clone(), hemiG: studio.hemi?.groundColor.clone(), key: studio.dusk?.key.intensity, keyC: studio.dusk?.key.color.clone(), rim: studio.rim?.intensity, rimC: studio.rim?.color.clone() };
  studio.scene.fog = null; studio.sunDir = null; studio.scene.traverse((o) => { if (o.isLight && o.castShadow) o.castShadow = false; });
  if (studio.collisions) for (const [x, y] of [['nick', 'mia'], ['nick', 'refl'], ['mia', 'refl']]) studio.collisions.allow(x, y);
  const hall = new THREE.PointLight('#ffcf8a', 0, 12, 1.4); hall.position.set(ROOM - 9.0, 3.4, 3.5); studio.scene.add(hall);
  X = { studio, room, couch, mirror, mframe: frame, voidG, cast, box, phone, tears, hall, ov, cap, L0, hands: new Map(), last: 0, expr: {} };
  X.nickPh = new PhoneHold(nick, { mode: 'speaker' }); X.nickPh.visible = false; X.nickPh.freeze = true; X.nickPh.earY = 0.5;   /* arm solved once per shot, then locked */   /* 2026-12-01: on speaker, held in front of his face */
}

function setLight(studio, loc) {
  const L = X.L0;
  studio.ambient.intensity = L.amb; studio.ambient.color.copy(L.ambC);
  if (studio.hemi) { studio.hemi.intensity = L.hemi; studio.hemi.color.copy(L.hemiC); studio.hemi.groundColor.copy(L.hemiG); }
  if (studio.dusk) { studio.dusk.key.intensity = L.key; studio.dusk.key.color.copy(L.keyC); }
  if (studio.rim) { studio.rim.intensity = L.rim; studio.rim.color.copy(L.rimC); }
  // night room: the desk lamp + laptop glow keep faces readable (cool window fill, warm key)
  studio.ambient.color.set(loc === 'void' ? '#2a3a78' : '#6a72a8'); studio.ambient.intensity = L.amb * (loc === 'void' ? 0.35 : 0.85);
  if (studio.hemi) { studio.hemi.color.set('#ffd8b0'); studio.hemi.groundColor.set('#1a1830'); studio.hemi.intensity = (L.hemi || 0.5) * 0.5; }
  if (studio.dusk) { studio.dusk.key.color.set(loc === 'void' ? '#a8c0ff' : '#ffd8b0'); studio.dusk.key.intensity = L.key * (loc === 'void' ? 0.5 : 0.4); }
  if (studio.rim) { studio.rim.color.set('#7a9aff'); studio.rim.intensity = (L.rim || 0.5) * 1.3; }
}

// ------------------------------------------------------------------ overlays
const FONT = "'Fredoka', sans-serif";

/* 2026-12-01 (user): a 2D phone pops up on screen whenever a voice plays FROM the phone - a live sound wave on the envelope.
   The real Mia (W14) is only heard through it: the caller turns into "...Mia?" in pink, the wave glitches. */
function phone2D(g, t) {
  const ids = Object.keys(SPEAK).filter((id) => SPEAK[id] === 'phone' || SPEAK[id] === 'miaR');
  let k = 0, who = 'phone';
  for (const id of ids) { const a = LN[id].start, b = LN[id].end, q = Math.min(sm((t - a + 0.3) / 0.25), 1 - sm((t - b - 0.15) / 0.25)); if (q > k) { k = q; who = SPEAK[id]; } }
  if (k <= 0.01) return;
  const env = TM.envelope[Math.round(t * 24)] || 0, mia = who === 'miaR';
  const w = 300, h = 600, x = 1560, y = 250, s = 0.6 + 0.4 * (1 - Math.pow(1 - k, 3)) + Math.sin(Math.min(1, k) * PI) * 0.06;
  g.save(); g.globalAlpha = Math.min(1, k * 1.5); g.translate(x + w / 2, y + h / 2); g.rotate(0.05); g.scale(s, s); g.translate(-w / 2, -h / 2);
  g.fillStyle = 'rgba(0,0,0,0.35)'; g.beginPath(); g.roundRect(10, 14, w, h, 46); g.fill();
  g.fillStyle = '#11142a'; g.beginPath(); g.roundRect(0, 0, w, h, 46); g.fill(); g.lineWidth = 6; g.strokeStyle = '#ffffff'; g.stroke();
  const sc = g.createLinearGradient(0, 30, 0, h - 30); sc.addColorStop(0, mia ? '#3a1030' : '#1e2a5a'); sc.addColorStop(1, mia ? '#120610' : '#0e1230');
  g.fillStyle = sc; g.beginPath(); g.roundRect(16, 18, w - 32, h - 36, 34); g.fill();
  g.fillStyle = '#000'; g.beginPath(); g.roundRect(w / 2 - 40, 26, 80, 18, 9); g.fill();
  g.fillStyle = mia ? '#ff6ab0' : '#f2c94c'; g.beginPath(); g.arc(w / 2, 140, 54, 0, 7); g.fill();
  g.fillStyle = mia ? '#fff' : '#5a2a8a'; g.textAlign = 'center'; g.font = `800 52px ${FONT}`; g.fillText(mia ? '?' : '✨', w / 2, 158);
  const jit = mia ? (Math.random() - 0.5) * 6 : 0;
  g.fillStyle = '#ffffff'; g.font = `700 30px ${FONT}`; g.fillText(mia ? '...Mia?' : 'One Wish Willow', w / 2 + jit, 238);
  g.fillStyle = mia ? '#ff9ad0' : '#9fe0b8'; g.font = `600 22px ${FONT}`; g.fillText('🔊 speaker', w / 2, 272);
  for (let i = 0; i < 11; i++) {   // the live wave
    const ph = t * (mia ? 23 : 15) + i * 1.7, a = (0.25 + 0.75 * Math.abs(Math.sin(ph) * Math.cos(ph * 0.37 + i))) * Math.min(1, env * 3.2 + 0.08), bh = 10 + a * 150;
    g.fillStyle = mia ? (i % 2 ? '#ff6ab0' : '#ffb0d8') : (i % 2 ? '#7fd0e8' : '#bfefff'); g.beginPath(); g.roundRect(42 + i * 20, 400 - bh / 2 + (mia ? (Math.random() - 0.5) * 8 * env : 0), 12, bh, 6); g.fill(); }
  g.fillStyle = '#e8403a'; g.beginPath(); g.arc(w / 2, h - 90, 36, 0, 7); g.fill(); g.fillStyle = '#fff'; g.font = `800 30px ${FONT}`; g.fillText('✆', w / 2, h - 80);
  g.restore(); g.textAlign = 'left';
}
function drawOverlay(ov, sh, t) {
  const g = ov.getContext('2d'); g.clearRect(0, 0, ov.width, ov.height);
  if (X.mpov) {   /* we are looking through the mirror: wooden frame, glass sheen, cold vignette */
    g.save(); const vg = g.createRadialGradient(960, 540, 300, 960, 540, 1100); vg.addColorStop(0, 'rgba(10,14,40,0)'); vg.addColorStop(1, 'rgba(10,14,40,0.55)'); g.fillStyle = vg; g.fillRect(0, 0, 1920, 1080);
    g.globalAlpha = 0.05; g.fillStyle = '#ffffff'; g.beginPath(); g.moveTo(300, 0); g.lineTo(520, 0); g.lineTo(140, 1080); g.lineTo(-80, 1080); g.fill(); g.beginPath(); g.moveTo(620, 0); g.lineTo(680, 0); g.lineTo(300, 1080); g.lineTo(240, 1080); g.fill(); g.globalAlpha = 1;
    g.lineWidth = 46; g.strokeStyle = '#6a4228'; g.strokeRect(23, 23, 1874, 1034); g.lineWidth = 8; g.strokeStyle = '#3a2214'; g.strokeRect(46, 46, 1828, 988); g.lineWidth = 4; g.strokeStyle = '#a8784a'; g.strokeRect(6, 6, 1908, 1068); g.restore(); }
  if (sh.id === 'number') {   // the back of the box
    const k = sm((t - sh.t0) / 0.3); g.save(); g.translate(960, 560 + (1 - k) * 400); g.rotate(-0.03);
    g.fillStyle = '#ffcf5a'; g.fillRect(-380, -300, 760, 600); g.strokeStyle = '#8a5a1a'; g.lineWidth = 8; g.strokeRect(-380, -300, 760, 600);
    g.fillStyle = '#5a2a8a'; g.textAlign = 'center'; g.font = `900 64px ${FONT}`; g.fillText('One Wish Willow ✨', 0, -200);
    g.fillStyle = '#26304a'; g.font = `600 34px ${FONT}`; g.fillText('One wish per person. Lifetime.', 0, -110); g.fillText('All wishes are FINAL. No refunds. No undos. ♡', 0, -60);
    g.fillStyle = '#c8302a'; g.font = `800 44px ${FONT}`; g.fillText('Customer Service', 0, 40); g.fillStyle = '#26304a'; g.font = `900 64px ${FONT}`; g.fillText('1-800-WILLOWS', 0, 120);
    g.font = `500 26px ${FONT}`; g.fillStyle = '#6a5a3a'; g.fillText('(we are always open)', 0, 180); g.restore(); }
  const callIds = ['ring', 'hold', 'pickup', 'magical', 'undo', 'noUndo', 'typing', 'reading', 'realMia', 'paused', 'sayHi', 'click', 'void', 'click2', 'ourTime', 'hungUp'];
  phone2D(g, t);
  if (callIds.includes(sh.id)) {   // call card
    const onHold = t < S0('W04') + 1.2, ended = t > S0('W17') + 0.2, secs = onHold ? Math.floor((t - S0('W02')) * (t > S0('W03') ? 600 : 1)) : 2400 + Math.floor(t - S0('W04'));
    const mm = Math.floor(secs / 60), ss = secs % 60;
    g.save(); const x = 70, y = 70, w = 520, h = 120; g.fillStyle = 'rgba(20,22,42,0.85)'; g.beginPath(); g.roundRect(x, y, w, h, 28); g.fill();
    g.fillStyle = '#f2c94c'; g.beginPath(); g.arc(x + 60, y + 60, 38, 0, 7); g.fill(); g.fillStyle = '#5a2a8a'; g.font = `800 34px ${FONT}`; g.textAlign = 'center'; g.fillText('✨', x + 60, y + 72);
    g.textAlign = 'left'; g.fillStyle = '#fff'; g.font = `700 32px ${FONT}`; g.fillText('One Wish Willow', x + 116, y + 54); g.fillStyle = ended ? '#ff6a6a' : onHold ? '#f2c94c' : '#5ad08a'; g.font = `600 26px ${FONT}`;
    g.fillText(ended ? 'Call ended  40:43' : onHold ? `On hold ♪  ${mm}:${String(ss).padStart(2, '0')}` : `${mm}:${String(ss).padStart(2, '0')}`, x + 116, y + 94); g.restore(); }
  if (sh.id === 'hold') { { const b = 0.75 + 0.25 * Math.abs(Math.sin(t * 6)); g.save(); g.globalAlpha = b; g.fillStyle = 'rgba(17,20,42,0.8)'; g.beginPath(); g.roundRect(1290, 180, 250, 84, 20); g.fill(); g.fillStyle = '#ffd23a'; g.font = `900 52px ${FONT}`; g.fillText('▶▶ x16', 1312, 240); g.restore(); }   /* fast-forward: 40 minutes of pacing */
    const k = (t - sh.t0); g.save(); g.fillStyle = 'rgba(17,20,42,0.75)'; g.fillRect(1290, 70, 560, 90); g.fillStyle = '#ffffff'; g.font = `800 50px ${FONT}`; g.fillText(k < 2.2 ? '20 MINUTES LATER' : '40 MINUTES LATER', 1316, 132); g.restore();
    for (let i = 0; i < 4; i++) { const q = ((k * 0.5 + i * 0.25) % 1); g.save(); g.globalAlpha = 0.8 * Math.sin(q * PI); g.fillStyle = '#fff'; g.strokeStyle = '#11142a'; g.lineWidth = 6; g.font = `700 ${54 + i * 6}px sans-serif`; const tx = 330 + i * 80, ty = 620 - q * 240; g.strokeText(i % 2 ? '♪' : '♫', tx, ty); g.fillText(i % 2 ? '♪' : '♫', tx, ty); g.restore(); } }
  if (sh.id === 'typing') { for (let i = 0; i < 3; i++) { const q = ((t - sh.t0) * 2.4 + i / 3) % 1; g.save(); g.globalAlpha = Math.sin(q * PI); g.fillStyle = '#fff'; g.strokeStyle = '#11142a'; g.lineWidth = 8; g.font = `800 ${46 + i * 6}px ${FONT}`; const tx = 1250 + i * 150, ty = 300 + i * 60 - q * 40; g.strokeText('clack', tx, ty); g.fillText('clack', tx, ty); g.restore(); } }
  if (sh.id === 'click' || sh.id === 'click2') { const k = (t - (sh.id === 'click' ? W('W13', 'click') : S0('W15'))) / 0.5; if (k > 0 && k < 1) { g.save(); g.globalAlpha = 1 - k; g.fillStyle = '#fff'; g.strokeStyle = '#11142a'; g.lineWidth = 10; g.font = `900 ${110 + 40 * k}px ${FONT}`; g.textAlign = 'center'; g.strokeText('*click*', 1320, 360); g.fillText('*click*', 1320, 360); g.restore(); } }
}

// ------------------------------------------------------------------ per frame
export default async function (studio, a = {}) {
  const t = a.t || 0;
  if (!X || (a.frame === 0 && X.last > t)) build(studio); await bakePending();
  const dt = Math.max(0, Math.min(0.1, t - X.last)) || 1 / 24; X.last = t;
  const { cast, room: R } = X, { nick, mia, refl, miaR } = cast;
  const sh = SHOTS.find((s) => t < s.t1) || SHOTS[SHOTS.length - 1], u = clamp((t - sh.t0) / (sh.t1 - sh.t0));
  const bs = BASE[sh.base], loc = 'room';   /* 2026-12-01 (user): no void cut-away - the real Mia is only a voice from the phone */
  const cut = X.lastShot !== sh.id; X.lastShot = sh.id; if (cut) { IKP.clear(); X.nickPh?.unfreeze(); }
  X.hands.clear(); studio.dofAmt = 0;
  R.root.visible = loc === 'room'; X.mframe.visible = loc === 'room'; X.couch.visible = loc === 'room'; X.mirror.visible = loc === 'room'; X.voidG.visible = loc === 'void';
  setLight(studio, loc);
  for (const c of Object.values(cast)) { c.root.visible = false; c.lipSync = null; const m = motion(c); m.talk(0); m.listen(0); m.walk(0); m.lookAt(null); m.handsFree = false; m.holding = {}; m.postReach = null; m.lockArm = null; }
  X.box.visible = false; X.phone.visible = false; X.nickPh.visible = false; X.mpov = false; X.tears.forEach((tr) => { tr.visible = false; });
  let speaker = null; for (const id in SPEAK) if (t >= S0(id) && t < E0(id)) speaker = SPEAK[id];
  const env = TM.envelope[Math.round(t * 24)] || 0;
  const talk = (who, ch) => { if (speaker === who) { ch.lipSync = env; motion(ch).talk(0.5); } else if (speaker) motion(ch).listen(0.4); };
  const show = (...cs) => cs.forEach((c) => { c.root.visible = true; });
  const NH = () => head(nick), MH = () => head(mia);
  if (R.lamp) R.lamp.setOn(1); if (R.clock) R.clock.set(t < S0('W03') ? '11:58' : t < S0('W04') ? '12:18' : '12:39'); R.update?.(t);
  if (R.setDoor) R.setDoor(sh.t0 >= SH.doorway.t0 ? 1 : 0);
  X.hall.intensity = sh.t0 >= SH.doorway.t0 && loc === 'room' ? 14 : 0;

  // ================================================================ NICK: the trash -> the call -> the room
  const bedEdge = V(ROOM + BED.x + 1.05, 0, BED.z + 0.9);
  const phoneEar = () => jw(nick, 'head', [-nick.p.headR * 1.12, nick.p.headR * 0.68, nick.p.headR * 0.12]);
  const PACE_STOP = SH.pickup.t0;   /* he stops on the cut to the pickup */
  if (loc === 'room') {
    show(nick);
    if (bs.id === 'trash' || bs.id === 'number') {   // bent over the trash can, digging the crumpled box out
      const bin = R.bin; standAt(nick, bin.x - 1.15, bin.z + 0.2, PI / 2 - 0.15);
      const dig = bs.id === 'trash' ? sm((t - bs.t0 - 0.4) / 1.4) : 1, boxP = bin.clone().add(V(0, -0.35 + dig * 1.3, 0)).lerp(holdPoint(nick, 0.4, 0.35), bs.id === 'number' ? 1 : sm((t - bs.t0 - 2.2) / 0.8));
      X.box.visible = true; X.box.position.copy(boxP); X.box.rotation.set(0.3, nick.root.rotation.y + PI, 0.1);
      handsTo(nick, { ...RELAX, spine: [28 * (1 - sm((t - bs.t0 - 2.2) / 0.8)), 0, 0] }, both(nick, boxP.clone().add(V(0, 0.15, 0)), 0.22));
      face(nick, 'm_lidNervous'); motion(nick).lookAt(boxP);
    } else if (['ring', 'hold', 'pickup', 'magical', 'undo', 'noUndo', 'typing', 'reading', 'realMia', 'paused', 'sayHi', 'click', 'void', 'click2', 'ourTime', 'hungUp'].includes(bs.id)) {
      /* 2026-12-01 (user): the call, re-directed. Phone hand taken literally (no busy-hand rub / fidget / emote drift = no flailing elbow);
         nervous dialing on the bed; on hold = a comedic fast-forward of him pacing the whole room (always facing where he walks, spinning
         round to us at each end); pickup = he freezes and lights up; reading = tense pacing for real (no sideways slide); a face per line. */
      const mo = motion(nick); mo.busy = 0; mo.beat = null;
      const sink = ['ourTime', 'hungUp'].includes(bs.id), sitting = bs.id === 'ring' || sink;
      const W8 = (id, w, n) => W(id, w, n);
      let P = null;   /* pacing state */
      if (bs.id === 'hold' || (bs.id === 'pickup' && t < PACE_STOP)) P = paceAt(t, PACE_STOP, 3.3, 0.15, SP_X);
      else if (bs.id === 'reading') P = paceAt(t, SH.reading.t0, 1.15, 0.5, SP_X);
      if (sitting) sitAt(nick, bedEdge.x, bedEdge.z, PI / 2 - 0.25, 0.74);
      else if (P) { standAt(nick, P.x, PACE.z, P.ry); mo.walk(P.spd); }
      else if (bs.id === 'pickup') { const k = sm((t - PACE_STOP) / 0.22); standAt(nick, SP_X, PACE.z, PI / 2 + (0.2 - PI / 2) * k); }
      else standAt(nick, bs.id === 'magical' || bs.id === 'undo' || bs.id === 'noUndo' || bs.id === 'typing' ? SP_X : READ_X, PACE.z, 0.2);
      if (X.px == null || cut) X.px = nick.root.position.x; X.px += (nick.root.position.x - X.px) * Math.min(1, dt * 5);
      const ear = phoneEar();   /* AFTER he is placed this frame (a stale ear = the arm reaching for last frame's head) */
      const hy = head(nick).y; if (X.hy == null || cut) X.hy = hy; X.hy += (hy - X.hy) * Math.min(1, dt * 4);
      // the phone: at his ear (lowered on the hang-up)
      const lower = bs.id === 'hungUp' ? sm((t - bs.t0 - 0.2) / 0.6) : 0;
      const spk = !P;   /* standing / sitting = on speaker, phone in front of his face (PhoneHold); pacing = at his ear */
      X.phone.visible = false; const pp = ear.clone().lerp(jw(nick, 'knee_R', [0, nick.p.legR * 1.6 + 0.15, 0.1]), lower); X.phone.position.copy(pp); X.phone.lookAt(NH()); X.phone.rotateY(PI / 2 * (1 - lower));
      const R = pp.clone().add(V(0, -0.12, 0));
      // base body + the free (left) hand, per beat
      let base = RELAX, L = SPOT.hang(nick, 'L'), fc = 'm_lidNervous', look = V(ROOM + 2.4, 2.4, 9);
      const sitB = (extra = {}) => ({ ...POSES.sit, ...extra });
      if (bs.id === 'ring') {   // dialing: knee bouncing, rubbing his neck, then drumming the knee
        const bounce = Math.sin(t * 19) * 9, sit = POSES.sit;
        base = sitB({ spine: [12, 0, 0], hip_R: [(sit.hip_R?.[0] || 0) - Math.abs(bounce) * 0.5, sit.hip_R?.[1] || 0, sit.hip_R?.[2] || 0], ankle_R: [(sit.ankle_R?.[0] || 0) + bounce, 0, 0] });
        if (sh.id === 'ring') { L = SPOT.neckBack(nick, 'L').add(V(0, Math.sin(t * 8) * 0.035, 0)); fc = t < S0('W02') + 0.6 ? 'm_nervous' : 'm_lidNervous'; look = V(ROOM + 1, 0.4, 2); }
        else { L = SPOT.knee(nick, 'L').add(V(0, Math.max(0, Math.sin(t * 15)) * 0.05, 0)); fc = t < W8('W02', 'Please') - 0.1 ? 'm_worried' : 'm_ache'; look = V(ROOM + 2, 2.6, 2);
          if (t > W8('W02', 'Please') - 0.1) mo.beat = { head: [-10 * sm((t - W8('W02', 'Please')) / 0.3), 0, 0], spine: [-6, 0, 0] }; }   // head drops back: "please hold"
      } else if (P) {   // pacing (hold = fast-forward comedy, reading = tense)
        const fast = bs.id !== 'reading', legN = Math.floor(P.n);
        base = { ...RELAX, spine: [fast ? 10 : 6, 0, 0], chest: [fast ? 6 : 3, 0, 0] }; L = null;
        fc = fast ? (sh.id === 'hold' ? (legN % 2 ? 'm_awkward' : 'm_nervous') : (legN % 2 ? 'm_fluster' : 'm_ache'))
          : sh.id === 'reading' ? 'm_lidNervous' : sh.id === 'readingB' ? 'm_worried' : (t < W8('W09', 'Nice') ? 'm_worried' : 'm_ache');
        look = null;
      } else if (bs.id === 'pickup') {   // "Finally!" - stops dead, bolts upright, lights up
        const k = sm((t - PACE_STOP - 0.1) / 0.25); base = { ...RELAX, spine: [-8 * k, 0, 0], chest: [-6 * k, 0, 0], head: [-6 * k, 0, 0] };
        fc = t < PACE_STOP + 0.1 ? 'm_ache' : t < PACE_STOP + 1.3 ? 'm_starry' : 'm_lidHappy'; L = SPOT.chest(nick, 'L').lerp(SPOT.hang(nick, 'L'), 1 - k * 0.8);
        look = NH().add(V(0.6, -0.2, 3));
      } else if (bs.id === 'magical') { fc = t < W8('W05', 'magical') ? 'm_lidHappy' : 'm_awkward'; L = SPOT.chest(nick, 'L'); look = NH().add(V(0.8, -0.1, 3)); }
      else if (bs.id === 'undo') {   // pleading, open palm, leaning in
        const k = sm((t - bs.t0 - 0.2) / 0.4); fc = 'm_nervous'; L = holdPoint(nick, 0.32, 0.25).addScaledVector(sideOf(nick, 'L'), 0.25).lerp(SPOT.hang(nick, 'L'), 1 - k);
        mo.beat = { spine: [7 * k, 0, 0], head: [t > W8('W06', 'undo') ? 6 : 0, 0, 0] }; look = NH().add(V(0.4, -0.3, 3));
      } else if (bs.id === 'noUndo') {   // hope draining -> hand to his head
        if (sh.id === 'noUndo') { fc = t < W8('W07', 'no') ? 'm_puzzled' : 'm_ache'; L = SPOT.hang(nick, 'L'); }
        else { fc = 'm_ache'; L = SPOT.headScratch(nick, 'L').add(V(0, Math.sin(t * 9) * 0.025, 0)); mo.beat = { head: [10, 0, -6], spine: [6, 0, 0] }; }
        look = NH().add(V(0.6, -0.5, 3));
      } else if (bs.id === 'typing') {   // impatient: hand on hip, tapping
        fc = 'm_lidFlat'; L = SPOT.hip(nick, 'L'); base = { ...RELAX, ankle_L: [Math.max(0, Math.sin(t * 13)) * -14, 0, 0] }; look = NH().add(V(1.2, 0.3, 3));
      } else if (bs.id === 'realMia') {   // angry: "That's not HER."
        fc = 'm_annoyed'; L = jw(nick, 'chest', [0.32, 0.1, nick.p.shoulderX * 1.25 + 0.3]); mo.beat = { spine: [t > W8('W10', 'HER') - 0.05 && t < W8('W10', 'HER') + 0.5 ? 9 : 4, 0, 0] }; look = NH().add(V(0.3, -0.2, 3));
      } else if (bs.id === 'paused') { fc = 'm_puzzled'; L = SPOT.hang(nick, 'L'); look = NH().add(V(1.0, 0, 3)); }
      else if (bs.id === 'sayHi') { fc = t < W8('W12', 'hi') - 0.2 ? 'm_worried' : 'm_scared'; L = SPOT.chest(nick, 'L'); look = NH().add(V(0.5, -0.1, 3)); }
      else if (['click', 'void', 'click2'].includes(bs.id)) {   // both hands on the phone, pulling it close, listening hard (her voice only from the phone)
        fc = bs.id === 'click2' ? 'm_teary' : bs.id === 'void' ? (sh.id === 'void' ? 'm_scared' : 'm_teary') : t < W8('W13', 'faintly') ? 'm_worried' : 'm_scared'; L = X.phC ? X.phC.clone().addScaledVector(sideOf(nick, 'L'), 0.11).add(V(0, -0.04, 0)) : SPOT.chest(nick, 'L'); mo.beat = { head: [6, 0, -8], spine: [5, 0, 0] }; look = NH().add(V(-0.6, -0.4, 3));
      } else if (sink) {   // sunk on the bed
        base = sitB({ spine: [10, 0, 0], head: [2, 0, 0] }); L = SPOT.knee(nick, 'L');
        fc = sh.id === 'ourTime' ? 'm_sad' : sh.id === 'ourTimeB' ? 'm_teary' : sh.id === 'ourTimeC' ? 'm_ache' : 'm_teary'; look = V(ROOM - 3, 1.9, 3);
      }
      const tg = {}; if (L) tg.L = L;
      handsTo(nick, base, tg, 'R');
      talk('nick', nick); face(nick, fc); mo.lookAt(look);
      X.nickPh.mode = spk ? 'speaker' : 'call'; X.nickPh.visible = true; X.nickPh.look = false; X.phC = X.nickPh.update(t, dt).C;   /* one PhoneHold for both: at the ear while pacing, in front of his face otherwise */
      if (spk) { mo.lookAt(X.phC.clone().lerp(studio.camera.position, 0.6)); if (nick.face) nick.face.lookOverride = { x: 0, y: -0.3 }; }   /* head UP (face readable), eyes flick down to the screen */
    } else {   // the room: he turns - she's in the doorway; she comes to him; the hug; the mirror
      const doorP = R.doorPos.clone().add(V(0.9, 0, 0)), NP = V(ROOM + 1.6, 0, 2.0);
      const toMirror = ['hug', 'mirrorLook', 'reflect', 'crying', 'mouthing', 'glance'].includes(bs.id), turnK = bs.id === 'turn' ? sm((t - bs.t0 - 0.2) / 0.7) : 1;
      const ry0 = 0.2, ryD = Math.atan2(R.doorPos.x - NP.x, R.doorPos.z - NP.z); let dR = ryD - ry0; while (dR > PI) dR -= 2 * PI; while (dR < -PI) dR += 2 * PI;
      const ryM = Math.atan2(mia.root.position.x - NP.x, mia.root.position.z - NP.z);
      standAt(nick, NP.x, NP.z, toMirror ? Math.atan2(MIRROR.x - NP.x, MIRROR.z - NP.z) : bs.id === 'turn' ? ry0 + dR * turnK : ryM);
      handsTo(nick, RELAX, { L: SPOT.hang(nick, 'L'), R: bs.id === 'laptop' ? SPOT.wave(nick, 'R', 0, 0.0).lerp(SPOT.hang(nick, 'R'), 0.55) : SPOT.hang(nick, 'R') });
      talk('nick', nick); face(nick, bs.id === 'laptop' ? 'm_lidNervous' : toMirror ? (['crying', 'mouthing', 'glance'].includes(bs.id) ? 'm_lidNervous' : 'm_lidBlush') : 'm_lidNervous');
      // Mia: in the doorway (backlit) -> walks over -> hugs him from behind, chin on his shoulder
      show(mia);
      if (!toMirror) {
        const walk = sm((t - S0('W19')) / (E0('W22') + 0.3 - S0('W19'))), mp = doorP.clone().lerp(NP.clone().add(V(-1.4, 0, 0.4)), walk);
        standAt(mia, mp.x, mp.z, Math.atan2(NP.x - mp.x, NP.z - mp.z)); if (walk > 0 && walk < 1) motion(mia).walk(0.9);
        handsTo(mia, RELAX, { L: SPOT.chest(mia, 'L'), R: walk > 0 ? SPOT.hang(mia, 'R') : V(R.doorPos.x + 0.35, 2.6, R.doorPos.z + 1.0) });   // a hand on the door frame
        talk('mia', mia); face(mia, bs.id === 'doorway' ? 'g_yanStare' : 'g_sweet'); motion(mia).lookAt(NH()); motion(nick).lookAt(MH());
      } else {
        const fN = V(Math.sin(nick.root.rotation.y), 0, Math.cos(nick.root.rotation.y)), sN = V(fN.z, 0, -fN.x);   // sN = his LEFT
        const hugK = bs.id === 'hug' ? sm((t - bs.t0) / 0.8) : 1;
        const mp = NP.clone().addScaledVector(fN, -0.42).addScaledVector(sN, 0.8 * hugK + 0.3 * (1 - hugK));
        standAt(mia, mp.x, mp.z, nick.root.rotation.y + 0.25);
        // hitbox: her head beside his (chin on his shoulder), never inside it
        const MHn = MH(), NHn = NH(), minD = (mia.p.headR + nick.p.headR) * 1.0, gap = MHn.distanceTo(NHn); if (gap < minD) { const out = MHn.clone().sub(NHn); out.y = 0; out.normalize(); mia.root.position.addScaledVector(out, minD - gap); }
        const waist = (sd) => jw(nick, 'spine', [(sd === 'L' ? 1 : -1) * nick.p.shoulderX * 1.05, 0.25, nick.p.shoulderX * 0.35]);
        handsTo(mia, { ...RELAX, spine: [10, 0, 0], head: [6, 0, -8] }, { R: waist('L'), L: waist('R').lerp(SPOT.chest(mia, 'L'), 0.35) });
        const gl = bs.id === 'glance' ? sm((t - bs.t0 - 0.5) / 0.9) : 0;
        face(mia, bs.id === 'glance' ? 'g_yanSweet' : 'g_dreamy'); motion(mia).lookAt(NHn.clone().addScaledVector(fN, 2).addScaledVector(sN, bs.id === 'glance' ? 0.8 : 0));
        motion(nick).lookAt(V(MIRROR.x, MIRROR.y + 0.2, MIRROR.z).lerp(MHn.clone().add(V(0, -0.1, 0)), gl));
        // the reflection double: same place + pose, but from "for one second" it cries and mouths "Help me"
        refl.rootY = mia.rootY; refl.root.position.copy(mia.root.position); refl.root.rotation.copy(mia.root.rotation);
        handsTo(refl, { ...RELAX, spine: [10, 0, 0], head: [6, 0, -8] }, { R: waist('L'), L: waist('R').lerp(SPOT.chest(refl, 'L'), 0.35) });
        const cry = t > W('W25', 'one') - 0.1;
        face(refl, cry ? 'g_teary' : 'g_dreamy'); motion(refl).lookAt(cry ? V(MIRROR.x, MIRROR.y + 0.4, MIRROR.z) : NHn.clone().addScaledVector(fN, 2));
        X.tears.forEach((tr) => { tr.visible = cry; tr.position.y = refl.p.headR * (0.62 - 0.25 * (((t * 0.6) % 1))); });
        if (['reflect', 'crying', 'mouthing'].includes(bs.id)) { mia.root.visible = false; refl.root.visible = true; X.mirror.visible = false; X.mframe.visible = false; X.mpov = true; }
        if (t > S0('W26')) refl.lipSync = t > S0('W27') ? env : Math.max(0, Math.sin(t * 7)) * 0.35;   // silently mouthing ... then "Help me."
      }
    }
  }
  // ================================================================ THE VOID: the real Mia, very far away
  if (loc === 'void') {
    show(miaR); standAt(miaR, VOID + Math.sin(t * 0.4) * 0.2, Math.cos(t * 0.3) * 0.2, 0.2 + Math.sin(t * 0.7) * 0.8);
    handsTo(miaR, { ...RELAX, spine: [4, 0, 0] }, both(miaR, holdPoint(miaR, 0.3, 0.15), 0.16));   // hands clasped at her chest, lost
    talk('miaR', miaR); face(miaR, speaker === 'miaR' ? 'g_crying' : 'g_teary'); motion(miaR).lookAt(head(miaR).add(V(Math.sin(t * 1.3) * 3, 0.5, 3)));
  }

  // ================================================================ CAMERAS (reference grammar: push in, accelerate into the cut, a touch of roll)
  const N = NH(), Mh = MH(), mirrorPt = (p) => V(2 * MIRROR.x - p.x, p.y, p.z);
  const fr = (ch, H, ang, d, dy) => { const ry = ch.root.rotation.y + ang; return H.clone().add(V(Math.sin(ry) * d, dy, Math.cos(ry) * d)); };
  /* single: char, angle (+ = toward their left), dist0, dist1, height, target drop, fov, opts, centre */
  const single = (ch, ang, d0, d1, dy = 0.1, tdy = -0.45, fov = 35, o = {}, H0 = null) => { const H = H0 || head(ch); d0 *= 1.12; d1 *= 1.12; tdy += 0.3; fov += 2; camMove(studio, fr(ch, H, ang, d0, dy), fr(ch, H, ang + (o.drift || 0.04), d1, dy * 0.95), H.clone().add(V(0, tdy, 0)), H.clone().add(V(0, tdy, 0)), fov, u, o); };
  const singleRy = (ry, H, ang, d0, d1, dy = 0.1, tdy = -0.45, fov = 35, o = {}) => { d0 *= 1.12; d1 *= 1.12; tdy += 0.3; fov += 2; const p = (a, d, y) => H.clone().add(V(Math.sin(ry + a) * d, y, Math.cos(ry + a) * d)); camMove(studio, p(ang, d0, dy), p(ang + (o.drift || 0.04), d1, dy * 0.95), H.clone().add(V(0, tdy, 0)), H.clone().add(V(0, tdy, 0)), fov, u, o); };
  const NM = N.clone().lerp(Mh, 0.5);
  const into = (back, side, up, tgt, fov, o) => { const fN = V(Math.sin(nick.root.rotation.y), 0, Math.cos(nick.root.rotation.y)), sN = V(fN.z, 0, -fN.x); const p = N.clone().addScaledVector(fN, -back).addScaledVector(sN, side).add(V(0, up, 0)); camMove(studio, p, p.clone().addScaledVector(fN, back * 0.12), tgt, tgt, fov, u, o); };
  /* inside the mirror: camera on the glass plane, looking straight out at them */
  const mpov = (H, tdy, d0, d1, fov, o = {}) => { const p0 = V(H.x + d0, H.y + 0.1, H.z), p1 = V(H.x + d1, H.y + 0.08, H.z); p0.x = Math.min(p0.x, ROOM + 7.7); p1.x = Math.min(p1.x, ROOM + 7.7); camMove(studio, p0, p1, H.clone().add(V(0, tdy, 0)), H.clone().add(V(0, tdy, 0)), fov, u, o); };
  const cam = {
    trash: () => single(nick, 1.0, 4.6, 4.1, -0.2, -1.1, 40, { roll1: -1 }),
    number: () => single(nick, 1.0, 4.1, 4.0, -0.2, -1.1, 40),
    ring: () => single(nick, 0.45, 4.0, 3.6, 0.15, -0.5, 36, { roll1: 1 }),
    ringB: () => single(nick, -0.75, 3.6, 3.4, 0.05, -0.4, 34),
    hold: () => singleRy(0.1, V(ROOM + 0.65, X.hy ?? N.y, PACE.z), 0, 6.6, 6.2, 0.35, -1.15, 46, { ease: (x) => x }),   /* wide: he zips across the whole room, head always in frame */
    holdB: () => { const y = X.hy ?? N.y, c = V(ROOM + 0.8, y - 1.0, PACE.z); camMove(studio, V(ROOM - 4.2, y + 0.55, PACE.z + 4.6), V(ROOM - 4.0, y + 0.5, PACE.z + 4.3), c, c, 44, u, { ease: (x) => x }); },   /* from the corner, still pacing */
    pickup: () => singleRy(0.2, V(SP_X, X.hy ?? N.y, PACE.z), 0.35, 3.8, 3.4, 0.05, -0.42, 34),   /* he walks in and stops dead */
    magical: () => single(nick, -0.5, 3.7, 3.35, 0.1, -0.42, 34, { roll1: -1.5 }),
    undo: () => single(nick, 0.85, 3.6, 3.3, 0.0, -0.4, 34),
    noUndo: () => single(nick, 0.15, 4.6, 3.7, 0.15, -0.45, 35),
    noUndoB: () => single(nick, -0.6, 3.5, 3.35, 0.05, -0.4, 34),
    typing: () => single(nick, 0.6, 3.7, 3.45, 0.1, -0.45, 34),
    reading: () => singleRy(0.15, V(ROOM + 0.65, X.hy ?? N.y, PACE.z), 0, 5.6, 5.2, 0.25, -1.0, 44, { ease: (x) => x }),
    readingB: () => singleRy(0.2, V(X.px, X.hy ?? N.y, PACE.z), -0.3, 4.3, 4.1, 0.1, -0.55, 38, { ease: (x) => x }),   /* tracking with him */
    readingC: () => singleRy(0.2, V(X.px, X.hy ?? N.y, PACE.z), 0.35, 3.9, 3.7, 0.1, -0.5, 36, { ease: (x) => x }),
    realMia: () => single(nick, 0.1, 3.9, 3.2, 0.05, -0.42, 34, { roll0: 1, roll1: -1 }),
    paused: () => single(nick, -0.2, 4.0, 3.4, 0.1, -0.42, 34, { ease: (x) => x }),
    sayHi: () => single(nick, 0.5, 3.6, 3.3, 0.05, -0.42, 34),
    sayHiB: () => single(nick, -0.45, 3.5, 3.3, 0.05, -0.4, 34),
    click: () => single(nick, 0.0, 3.8, 3.2, 0.05, -0.4, 34, { ease: (x) => x }),
    clickB: () => single(nick, 0.75, 3.5, 3.35, 0.05, -0.4, 34),
    voidOld: () => { const H = head(miaR); camMove(studio, V(VOID + 4.5, 5.5, 6.5), V(VOID + 2.6, 3.6, 3.8), H.clone().add(V(0, -0.8, 0)), H.clone().add(V(0, -0.5, 0)), 40, u, { ease: (x) => x, roll0: -3, roll1: 2 }); },
    void: () => single(nick, 0.25, 3.4, 2.9, 0.05, -0.5, 34, { ease: (x) => x }),   /* her voice from the phone: we stay on him */
    voidB: () => single(nick, -0.3, 3.0, 2.7, 0.05, -0.45, 32, { ease: (x) => x }),
    voidBOld: () => single(miaR, 0.3, 3.6, 3.1, 0.15, -0.42, 34, { ease: (x) => x, roll0: 2, roll1: -2 }),
    click2: () => single(nick, 0.0, 3.3, 3.2, 0.05, -0.4, 34),
    ourTime: () => single(nick, 0.12, 4.6, 4.2, -0.65, -0.45, 40),   /* below his eye line: the face under the slump */
    ourTimeB: () => single(nick, -0.2, 3.7, 3.5, -0.7, -0.4, 34),
    ourTimeC: () => single(nick, 0.3, 3.7, 3.35, -0.8, -0.4, 34),
    hungUp: () => single(nick, 0.0, 4.2, 3.8, -0.8, -0.45, 36),
    turn: () => { const p = N.clone().add(V(1.0, 0.15, 4.4)); camMove(studio, p, p.clone().add(V(0.1, 0, 0.3)), N.clone().add(V(0, -0.55, 0)), N.clone().add(V(0, -0.55, 0)), 36, u); },
    doorway: () => { const d = Mh.clone().sub(N).setY(0).normalize(), sd = V(d.z, 0, -d.x), p = N.clone().addScaledVector(d, -2.6).addScaledVector(sd, -1.5).add(V(0, 0.25, 0)); camMove(studio, p, p.clone().addScaledVector(d, 0.25), Mh.clone().add(V(0, -1.0, 0)), Mh.clone().add(V(0, -0.8, 0)), 30, u); },
    doorwayB: () => single(mia, 0.15, 3.8, 3.3, 0.1, -0.45, 34, { ease: (x) => x }),
    who: () => single(mia, 0.4, 3.7, 3.4, 0.1, -0.45, 35),
    laptop: () => single(nick, -0.4, 3.6, 3.35, 0.05, -0.42, 34),
    smiled: () => single(mia, -0.3, 3.6, 3.3, 0.1, -0.42, 34),
    haveMe: () => { const d = Mh.clone().sub(N).setY(0).normalize(), sd = V(d.z, 0, -d.x), p = N.clone().addScaledVector(d, -2.4).addScaledVector(sd, -1.2).add(V(0, 0.25, 0)); camMove(studio, p, p.clone().addScaledVector(d, 0.3), Mh.clone().lerp(N, 0.3).add(V(0, -0.7, 0)), Mh.clone().lerp(N, 0.3).add(V(0, -0.6, 0)), 34, u); },
    haveMeOld: () => { const d = Mh.clone().sub(N).setY(0).normalize(), pr = V(d.z, 0, -d.x); if (pr.z < 0) pr.negate(); pr.addScaledVector(d, -0.45).normalize(); camMove(studio, NM.clone().addScaledVector(pr, 5.8).add(V(0, 0.3, 0)), NM.clone().addScaledVector(pr, 5.4).add(V(0, 0.28, 0)), NM.clone().add(V(0, -0.6, 0)), NM.clone().add(V(0, -0.6, 0)), 40, u); },
    hug: () => single(mia, 0.3, 3.5, 3.2, 0.2, -0.35, 38, {}, NM),
    mirrorLook: () => single(nick, 0.55, 3.4, 3.2, 0.1, -0.45, 35, {}, N.clone().lerp(Mh, 0.4)),
    reflect: () => mpov(NM, -0.7, 5.6, 5.2, 36),
    crying: () => mpov(NM, -0.35, 4.6, 4.1, 34, { ease: (x) => x }),
    cryingB: () => mpov(Mh.clone().lerp(N, 0.3), 0.15, 4.6, 4.2, 34, { ease: (x) => x }),
    mouthing: () => mpov(Mh.clone().addScaledVector(Mh.clone().sub(N).setY(0).normalize(), 0.45), -0.42, 3.6, 3.2, 30, { ease: (x) => x }),
    glance: () => single(mia, 0.3, 3.8, 3.4, 0.2, -0.35, 37, { ease: (x) => x }, NM),   /* he turns from the mirror to her */
    glanceB: () => single(mia, 0.2, 3.3, 2.9, 0.1, -0.25, 33, { ease: (x) => x }, Mh.clone().lerp(N, 0.4)),   /* slow push: she is happy. heavy */
    mouthingB: () => mpov(Mh.clone().addScaledVector(Mh.clone().sub(N).setY(0).normalize(), 0.3), -0.4, 3.0, 2.7, 27, { ease: (x) => x }),
  };
  cam[sh.id]?.();
  if (a.mf) single(mia, a.mf - 1, 4, 4, 0.1, -0.45, 36);
  if (a.top) { const c = NM; studio.setCamera({ pos: [c.x + 0.01, c.y + 7, c.z], target: c.toArray(), fov: 40 }); }

  const fu = studio.final?.uniforms; let whip = 0;
  if (WHIPS.has(sh.id) && t - sh.t0 < 0.14) whip = (1 - (t - sh.t0) / 0.14) * 0.18;
  const nx = SHOTS[SHOTS.indexOf(sh) + 1]; if (nx && WHIPS.has(nx.id) && sh.t1 - t < 0.1) whip = -(1 - (sh.t1 - t) / 0.1) * 0.18;
  if (fu) { if (fu.uWhip) fu.uWhip.value = whip; if (fu.uGlitch) fu.uGlitch.value = 0; if (fu.uLid) fu.uLid.value = 0; fu.uFade.value = bs.id === 'glance' ? sm((t - (TOTAL - 1.3)) / 1.1) : 0; fu.uRewind.value = 0; if (fu.uGrain) fu.uGrain.value = 0; }
  drawOverlay(X.ov, bs, t);
  let txt = '', dlg = false; for (const l of TM.lines) for (const c of l.chunks) if (t >= c.start && t < c.end + 0.12) { txt = c.text; dlg = !!SPEAK[l.id]; }
  txt = txt.replace(/["“”]/g, '').trim(); X.cap.textContent = txt && dlg ? '“' + txt + '”' : txt;
  if (cut) for (const c of Object.values(cast)) motion(c).snapNext = true;
  if (!globalThis.__oldfmt) coverSplits(studio, sh, t, SPLITS, cast);   /* 2026-11-29: extra cuts = frontal face close-ups inside long holds (reference pace) */
  if (!globalThis.__oldfmt) applyBeats(t, BEATS, cast);   /* 2026-11-30: word-timed acting gestures (fx/beats.js) */
  if (!globalThis.__oldfmt) frameGuard(studio);   /* 2026-11-30: reference framing - no extras crowding/blocking the face, heads never cut at the top */
  if (!globalThis.__oldfmt) impactFx(studio, t, IMPACTS, cast);   /* 2026-11-30: impact frames + 2D emanata (fx/impact.js) */
  for (let k = 0; k < (a.warm || 1); k++) studio.render(k ? 0 : dt);
}

export function checkInfo() { if (!X) return {}; return { speaker: null, hands: { entries: () => [...X.hands.entries()] } }; }
