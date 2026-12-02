// PART 3 - s83 "What If You Wished Your Crush Was Obsessed With You?"  (2026-11-29)
// "That night, you sat on your bed..." -> Mia: "Between two and six."
// Rules (memory): reference framing, narrate-by-action blocking, hands always ON something (IK, self-collision safe),
// held look beats, alive + expressive acting, motivated light (lamp -> phone glow -> sodium lamp in the rain -> morning sun).
// Render: node tools/render_scene.mjs src/episodes/yandere_p3.js <out.mp4> --sec 84.2 --fps 24 --look ref
import * as THREE from 'three';
import { buildBeats, applyBeats } from '../fx/beats.js';
import { buildImpacts, impactFx } from '../fx/impact.js';
import { coverSplits, frameGuard } from '../fx/coverage.js';
import TM from './yandere_p3_timing.js';
import { buildNickRoom, buildLawn, BED } from '../env/yandere_p3_sets.js';
import { bakeNickRoom, bakePending } from '../fx/baked.js';
import { Extras } from '../env/extras.js';
import { motion, ACT } from '../motion.js';
import { POSES } from '../rig.js';
import { makeSky, sunLight } from '../env/outdoor.js';
import { glowSprite } from '../env/sets.js';
import * as F from '../cam/framing.js';
import { reach } from '../ik.js';
import { PhoneHold } from '../characters/phonehold.js';
import { spot as SPOT, reachable } from '../acting.js';
import { Cloth, bodyColliders } from '../fx/cloth.js';
import { toonMat, canvasTex } from '../toon.js';

const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
const PI = Math.PI, clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const sm = (x) => { x = clamp(x); return x * x * (3 - 2 * x); };
const accel = (u) => 0.62 * u + 0.38 * u * u;
const LN = Object.fromEntries(TM.lines.map((l) => [l.id, l]));
const norm = (s) => s.toLowerCase().replace(/[^a-z0-9']/g, '');
function W(id, w, n = 0) { const l = LN[id]; let k = 0; for (const x of l.words) if (norm(x.w).startsWith(norm(w))) { if (k++ === n) return x.s; } return l.start; }
const S0 = (id) => LN[id].start, E0 = (id) => LN[id].end;
export const TOTAL = TM.duration;
const SPEAK = { R05: 'nick', R11: 'text', R13: 'text', R15: 'text', R17: 'text', R23: 'mia', R25: 'mia', R26: 'nick', R27: 'mia', R29: 'mia' };
const BEATS = buildBeats(TM, SPEAK); const IMPACTS = buildImpacts(TM, SPEAK);

const ROOM = 0, LAWN = 300;
const SHOTS = [
  ['bedLaugh', 0, 'night'], ['text', S0('R02') - 0.1, 'night'], ['read', S0('R03') - 0.1, 'night'], ['hold', S0('R04') - 0.15, 'night'], ['wish', S0('R05') - 0.1, 'night'],
  ['snap', S0('R06') - 0.12, 'night'], ['jingle', S0('R07') - 0.1, 'night'], ['nothing', S0('R08') - 0.1, 'night'], ['trash', S0('R09') - 0.1, 'night'], ['sleep', W('R09', 'went') - 0.1, 'dark'],
  ['clock', S0('R10') - 0.25, 'dark'], ['grope', W('R10', 'at') - 0.1, 'dark'], ['hi1', S0('R11') - 0.1, 'dark'], ['hi2', S0('R13') - 0.1, 'dark'], ['hi3', S0('R15') - 0.1, 'dark'], ['outside', S0('R17') - 0.1, 'dark'],
  ['window', S0('R18') - 0.15, 'dark'], ['lawnPush', S0('R19') - 0.05, 'lawn'], ['lawnWide', W('R19', 'No') - 0.1, 'lawn'], ['stare', W('R19', 'Just') - 0.1, 'lawn'], ['wave', S0('R20') - 0.1, 'lawn'],
  ['frozen', W('R20', 'Slowly') - 0.05, 'lawn'], ['knock', S0('R21') - 0.2, 'morning'], ['pancakes', S0('R22') - 0.1, 'morning'], ['plate', W('R22', 'Your') - 0.1, 'morning'],
  ['goodMorning', S0('R23') - 0.1, 'morning'], ['breakfast', S0('R25') - 0.1, 'morning'], ['cantCook', S0('R26') - 0.1, 'morning'], ['learned', S0('R27') - 0.1, 'morning'],
  ['smiled', S0('R28') - 0.1, 'morning'], ['twoSix', S0('R29') - 0.1, 'morning'], ['realize', E0('R29') + 0.15, 'morning'],
].map(([id, t0, loc]) => ({ id, t0: Math.max(0, t0), loc }));
SHOTS.forEach((s, i) => { s.t1 = i + 1 < SHOTS.length ? SHOTS[i + 1].t0 : TOTAL; });
const SPLITS = { realize: [[0, 'nick', { ang: 0.25, dist: 3.3 }]], wish: [[0.5, 'nick', { ang: -0.3 }]], jingle: [[0.5, 'nick']], knock: [[0.55, 'nick', { ang: -0.25 }]], plate: [[0.5, 'mia']] };   // coverage splits (fx/coverage.js)
export const SHOT_LIST = SHOTS;
const SH = Object.fromEntries(SHOTS.map((s) => [s.id, s]));
const WHIPS = new Set(['lawnPush', 'knock']);

const MIA = { hair: 'goldCurls', hoops: '#f2b630', outfit: 'blouseCardi', collarBow: '#e0306e', skirtLen: 0.5,
  colors: { hair: '#ffd23a', hairDark: '#e0961a', hairLight: '#fff6b8', hairLine: '#b4680e', top: '#fbf6f2', outer: '#f4a6c6', skirt: '#4a2a5a', pants: '#4a2a5a', accent: '#ffffff', shoe: '#2a1a2e' },
  face: { sultry: 0.62, colorIris: true, irisDark: '#5a1a7a', irisLight: '#e070d8' } };
const MIA_WET = { ...MIA, id: 'miaWet', outfit: 'teeSkirt', collarBow: null,   // soaked: no jacket, darker wet curls
  colors: { ...MIA.colors, hair: '#c89a2a', hairDark: '#8a5a12', hairLight: '#e8c868', top: '#e8eaf0', skirt: '#3a2448' } };

// ------------------------------------------------------------------ helpers
let X = null;
function head(ch) { ch.root.updateMatrixWorld(true); return ch.J.head.localToWorld(V(0, ch.p.headR * 0.92, 0)); }
function standAt(ch, x, z, ry, y = 0) { ch.rootY = y; ch.root.position.set(x, y, z); ch.root.rotation.set(0, ry, 0); }
function sitAt(ch, x, seat, z, ry) { const Lg = ch.p.thigh + ch.p.shin + ch.p.ankleH; ch.rootY = seat - Lg; ch.root.position.set(x, ch.rootY, z); ch.root.rotation.set(0, ry, 0); }
const faceTo = (a, b) => Math.atan2(b.x - a.x, b.z - a.z);
const IKP = new Map();
function handsTo(ch, base, targets) {
  const prev = IKP.get(ch), pose = { ...base };
  for (const sd of Object.keys(targets)) if (prev?.['shoulder_' + sd]) { pose['shoulder_' + sd] = [...prev['shoulder_' + sd]]; pose['elbow_' + sd] = [...prev['elbow_' + sd]]; }
  for (const [sd, tg0] of Object.entries(targets)) { const tg = reachable(ch, sd, tg0); reach(ch, sd, tg, pose, { iters: prev ? 45 : 220 }); }
  IKP.set(ch, pose); motion(ch).pose(pose); return pose;
}
const jw = (ch, j, off = [0, 0, 0]) => { ch.root.updateMatrixWorld(true); return ch.J[j].localToWorld(new THREE.Vector3(...off)); };
const hang = (ch, sd) => jw(ch, 'hip_' + sd, [(sd === 'L' ? 1 : -1) * ch.p.shoulderX * 1.35, -ch.p.thigh * 0.3, 0.1]);
const knee = (ch, sd) => jw(ch, 'knee_' + sd, [0, ch.p.legR * 1.6 + 0.08, 0.05]);
const fwdOf = (ch) => V(Math.sin(ch.root.rotation.y), 0, Math.cos(ch.root.rotation.y));
function camMove(studio, p0, p1, t0, t1, fov, u, { ease = accel, roll0 = 0, roll1 = 0 } = {}) {
  const k = ease(u); studio.setCamera({ pos: p0.clone().lerp(p1, k).toArray(), target: t0.clone().lerp(t1, k).toArray(), fov, roll: roll0 + (roll1 - roll0) * k });
}
const single = (studio, spk, lis, u, o = {}) => F.single(studio, spk, lis, u, { side: o.side ?? 1, size: o.size || 'MCU', angle: o.angle ?? 38, push: o.push ?? 0.07 });
const ots = (studio, spk, lis, u, o = {}) => F.ots(studio, spk, lis, u, { side: o.side ?? 1, wide: o.wide ?? 1.25 });
function stickProp() { const g = new THREE.Group(); const m = new THREE.MeshStandardMaterial({ color: '#a8743a', roughness: 0.8 });
  const a = new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.032, 0.42, 8), m); a.position.y = 0.21; const b = a.clone(); b.position.y = -0.21; g.add(a, b); g.halves = [a, b];
  const leaf = new THREE.Mesh(new THREE.SphereGeometry(0.05, 8, 6), new THREE.MeshStandardMaterial({ color: '#5ab04a' })); leaf.scale.set(1.6, 0.6, 1); leaf.position.y = 0.44; a.add(leaf); leaf.position.y = 0.23; return g; }
function phoneProp() { const g = new THREE.Group(); const b = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.4, 0.03), new THREE.MeshStandardMaterial({ color: '#1a1c22', roughness: 0.3, metalness: 0.5 })); g.add(b);
  const s = new THREE.Mesh(new THREE.PlaneGeometry(0.18, 0.36), new THREE.MeshBasicMaterial({ color: '#cfe0ff', toneMapped: false })); s.position.z = 0.017; g.add(s); g.screen = s; return g; }
export function pancakePlate() {
  const g = new THREE.Group(); const plate = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.36, 0.05, 28), new THREE.MeshStandardMaterial({ color: '#f6f6f8', roughness: 0.25 })); g.add(plate);
  for (let i = 0; i < 4; i++) { const p = new THREE.Mesh(new THREE.CylinderGeometry(0.3 - i * 0.008, 0.31 - i * 0.008, 0.07, 24), new THREE.MeshStandardMaterial({ color: i % 2 ? '#d8963e' : '#e2a44a', roughness: 0.7 })); p.position.y = 0.06 + i * 0.07; p.castShadow = true; g.add(p); }
  const cv = document.createElement('canvas'); cv.width = 256; cv.height = 256; const c = cv.getContext('2d'); c.clearRect(0, 0, 256, 256); c.font = '900 78px Fredoka, Arial'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.lineJoin = 'round'; c.lineWidth = 16; c.strokeStyle = 'rgba(150,110,70,0.7)'; c.strokeText('N.C.', 128, 132); c.lineWidth = 11; c.strokeStyle = '#fffaf2'; c.strokeText('N.C.', 128, 128); c.fillStyle = '#ffffff'; c.fillText('N.C.', 128, 128);
  const tx = new THREE.CanvasTexture(cv); tx.colorSpace = THREE.SRGBColorSpace; const top = new THREE.Mesh(new THREE.PlaneGeometry(0.5, 0.5), new THREE.MeshStandardMaterial({ map: tx, transparent: true, roughness: 0.4 })); top.rotation.x = -PI / 2; top.position.y = 0.335; top.scale.setScalar(1.15); g.add(top);
  const syrup = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.24, 0.012, 24), new THREE.MeshStandardMaterial({ color: '#9a4a12', roughness: 0.1, transparent: true, opacity: 0.6 })); syrup.position.y = 0.32; g.add(syrup);
  const st = new THREE.Mesh(new THREE.SphereGeometry(0.06, 12, 10), new THREE.MeshStandardMaterial({ color: '#d8202a', roughness: 0.35 })); st.scale.set(1, 1.2, 1); st.position.set(0.17, 0.37, -0.1); g.add(st);
  return g;
}

function build(studio) {
  studio.clear(); if (studio.bg) studio.bg.visible = false;
  const sets = { room: bakeNickRoom(buildNickRoom(ROOM)), lawn: buildLawn(LAWN) };
  for (const k in sets) studio.scene.add(sets[k].root);
  const nick = studio.add('mc2NoHat', { id: 'nick' }), mia = studio.add('girl', { id: 'mia', ...MIA }), miaWet = studio.add('girl', MIA_WET);
  const cast = { nick, mia, miaWet };
  for (const c of Object.values(cast)) { c.anim = null; c.autoBlink = false; }
  const M = {}; for (const k in cast) M[k] = motion(cast[k]);
  const stick = stickProp(); studio.scene.add(stick);
  const phone = phoneProp(); studio.scene.add(phone);
  const nickPhone = new PhoneHold(nick, { mode: 'text' }); studio._nickPhone = nickPhone;   // a real hold: phone in front of the chest, screen to his eyes, thumbs on it
  const plate = pancakePlate(); studio.scene.add(plate);
  const phoneLight = new THREE.PointLight('#b8d0ff', 0, 5, 2); studio.scene.add(phoneLight);
  const sparks = []; for (let i = 0; i < 14; i++) { const s = glowSprite('rgba(255,230,160,1)', 0.25); s.material.opacity = 0; studio.scene.add(s); sparks.push(s); }
  sets.room.duvet.visible = false;
  const duvetTex = canvasTex(512, 512, (ctx, w, h) => { ctx.fillStyle = '#26306e'; ctx.fillRect(0, 0, w, h); ctx.strokeStyle = 'rgba(15,20,60,0.35)'; ctx.lineWidth = 3;
    for (let i = 1; i < 6; i++) { ctx.beginPath(); ctx.moveTo(0, i * h / 6); ctx.lineTo(w, i * h / 6); ctx.stroke(); }
    ctx.fillStyle = '#e2a53a'; ctx.fillRect(0, h * 0.055, w, h * 0.05); ctx.fillStyle = '#1d2659'; ctx.fillRect(0, 0, w, h * 0.03); });
  const NB = { x: ROOM + BED.x, z: BED.z };
  const cloth = new Cloth({ nx: 30, nz: 40, w: 2.3, l: 3.05, origin: V(NB.x, 1.75, NB.z - 0.85), thick: 0.1, mat: toonMat('#ffffff', { map: duvetTex, side: THREE.DoubleSide, soft: true }) });
  const bedCol = [{ type: 'box', min: V(NB.x - 0.85, 0.375, NB.z - 2.15), max: V(NB.x + 0.85, 0.725, NB.z + 2.15) }, { type: 'box', min: V(NB.x - 0.95, 0, NB.z - 2.25), max: V(NB.x + 0.95, 0.4, NB.z + 2.25) },
    { type: 'box', min: V(NB.x - 0.55, 0.73, NB.z - 2.05), max: V(NB.x + 0.55, 0.93, NB.z - 1.45) }];
  const cloth0 = cloth.p.slice(); cloth.colliders = bedCol; cloth.settle(300); studio.scene.add(cloth.mesh);
  const exC = new Extras(studio, { seed: 91, cast: [mia, nick] }); exC.walk([ROOM - 12.9, -3], [ROOM - 12.9, 11], { phase: 0.15, pair: true });
  let ov = document.getElementById('yov'); if (!ov) { ov = document.createElement('canvas'); ov.id = 'yov'; document.body.appendChild(ov); }
  ov.width = 1920; ov.height = 1080; ov.style.cssText = 'position:fixed;inset:0;width:100vw;height:100vh;z-index:150;pointer-events:none';
  let cap = document.getElementById('cap'); if (!cap) { cap = document.createElement('div'); cap.id = 'cap'; document.body.appendChild(cap); }
  cap.style.cssText = 'position:fixed;left:0;right:0;bottom:7%;text-align:center;z-index:200;font:700 5.2vh Fredoka,sans-serif;color:#fff;-webkit-text-stroke:0.9vh #11142a;paint-order:stroke fill;letter-spacing:0.02em';
  const L0 = { amb: studio.ambient.intensity, ambC: studio.ambient.color.clone(), hemi: studio.hemi?.intensity, hemiC: studio.hemi?.color.clone(), hemiG: studio.hemi?.groundColor.clone(), key: studio.dusk?.key.intensity, keyC: studio.dusk?.key.color.clone(), rim: studio.rim?.intensity, rimC: studio.rim?.color.clone() };
  const sky = makeSky(studio, 'rain'); sky.group.visible = false; studio.scene.fog = null; studio.sunDir = null;
  X = { nickPhone, cloth, cloth0, bedCol, sky, skyMode: null, studio, sets, cast, M, stick, phone, plate, phoneLight, sparks, exC, ov, cap, L0, last: 0, expr: {} };
}
const face = (ch, e) => { if (X.expr[ch.root.uuid] !== e) { X.expr[ch.root.uuid] = e; ch.setExpression(e); } };
function setLight(studio, mode) {
  const L = X.L0;
  studio.ambient.intensity = L.amb; studio.ambient.color.copy(L.ambC);
  if (studio.hemi) { studio.hemi.intensity = L.hemi; studio.hemi.color.copy(L.hemiC); studio.hemi.groundColor.copy(L.hemiG); }
  if (studio.dusk) { studio.dusk.key.intensity = L.key; studio.dusk.key.color.copy(L.keyC); }
  if (studio.rim) { studio.rim.intensity = L.rim; studio.rim.color.copy(L.rimC); }
  if (mode === 'night') {   // the desk lamp is the key: warm, cosy, lonely; cool window light behind
    studio.ambient.color.set('#8a7aa8'); studio.ambient.intensity = L.amb * 0.42;
    if (studio.hemi) { studio.hemi.color.set('#ffd8b0'); studio.hemi.groundColor.set('#2a2440'); studio.hemi.intensity = (L.hemi || 0.5) * 0.45; }
    if (studio.dusk) { studio.dusk.key.color.set('#ffd2a0'); studio.dusk.key.intensity = L.key * 0.45; }
    if (studio.rim) { studio.rim.color.set('#7a9aff'); studio.rim.intensity = (L.rim || 0.5) * 1.4; }
  } else if (mode === 'dark') {   // 2 AM: almost black, blue window light, the phone screen is the only key on his face
    studio.ambient.color.set('#3a4478'); studio.ambient.intensity = L.amb * 0.22;
    if (studio.hemi) { studio.hemi.color.set('#36447e'); studio.hemi.groundColor.set('#06050c'); studio.hemi.intensity = (L.hemi || 0.5) * 0.25; }
    if (studio.dusk) { studio.dusk.key.color.set('#9ab0ff'); studio.dusk.key.intensity = L.key * 0.12; }
    if (studio.rim) { studio.rim.color.set('#6f88ff'); studio.rim.intensity = (L.rim || 0.5) * 1.1; }
  } else if (mode === 'lawn') {
    studio.ambient.color.set('#4a5a8a'); studio.ambient.intensity = L.amb * 0.35;
    if (studio.hemi) { studio.hemi.color.set('#6a7ab8'); studio.hemi.groundColor.set('#141826'); studio.hemi.intensity = (L.hemi || 0.5) * 0.4; }
    if (studio.rim) { studio.rim.color.set('#ffa850'); studio.rim.intensity = (L.rim || 0.5) * 1.8; }
  } else if (mode === 'morning') {   // soft cool morning in the room, warm sun down the corridor
    studio.ambient.color.set('#e8e4f0'); studio.ambient.intensity = L.amb * 0.85;
    if (studio.hemi) { studio.hemi.color.set('#fff4e6'); studio.hemi.groundColor.set('#6a5a7a'); }
    if (studio.dusk) { studio.dusk.key.color.set('#fff0dc'); studio.dusk.key.intensity = L.key * 0.9; }
    if (studio.rim) { studio.rim.color.set('#ffd2a0'); studio.rim.intensity = (L.rim || 0.5) * 1.2; }
  }
}
const FONT = "'Fredoka', sans-serif";
function phoneUI(g, t, items, { x = 1180, y = 120, w = 560, h = 840, typing = '', readAt = null, dim = 0 } = {}) {
  const rr = (X0, Y0, W0, H0, r, f) => { g.beginPath(); g.roundRect(X0, Y0, W0, H0, r); g.fillStyle = f; g.fill(); };
  const pop = (k) => { const q = clamp(k); return 1 - Math.pow(1 - q, 3) + Math.sin(q * PI) * 0.15; };
  rr(x - 12, y - 12, w + 24, h + 24, 64, '#14162a'); rr(x, y, w, h, 54, '#f4f6fb'); rr(x, y, w, 120, 54, '#ffffff');
  g.fillStyle = '#ffd23a'; g.beginPath(); g.arc(x + 70, y + 62, 34, 0, 7); g.fill(); g.fillStyle = '#1b2142'; g.font = `700 36px ${FONT}`; g.textAlign = 'left'; g.fillText('Mia 🌸', x + 120, y + 74);
  let by = y + 170;
  for (const it of items) { const k = (t - it.at) / 0.22; if (k < 0) continue; const s = pop(k), mine = it.mine;
    if (it.stamp) { g.fillStyle = '#8a90a8'; g.font = `600 22px ${FONT}`; g.textAlign = 'center'; g.fillText(it.stamp, x + w / 2, by); g.textAlign = 'left'; by += 30; }
    g.save(); g.translate(mine ? x + w - 40 : x + 40, by + 30); g.scale(s, s); const tw = Math.max(90, g.measureText ? 22 * it.text.length + 40 : 200);
    g.font = `600 34px ${FONT}`; const mw = g.measureText(it.text).width + 48; rr(mine ? -mw : 0, -34, mw, 70, 30, mine ? '#4a7af0' : '#ffffff'); g.fillStyle = mine ? '#ffffff' : '#1b2142'; g.fillText(it.text, (mine ? -mw : 0) + 24, 12); g.restore(); by += 96; }
  if (readAt !== null && t > readAt) { g.fillStyle = '#8a90a8'; g.font = `600 22px ${FONT}`; g.textAlign = 'right'; g.fillText('Read 9:41 PM', x + w - 44, by - 10); g.textAlign = 'left'; }
  rr(x + 30, y + h - 110, w - 60, 80, 40, '#ffffff'); g.fillStyle = '#1b2142'; g.font = `500 30px ${FONT}`; g.fillText(typing + (Math.floor(t * 3) % 2 ? '|' : ''), x + 60, y + h - 60);
  if (dim > 0) { g.fillStyle = `rgba(0,0,0,${dim})`; g.beginPath(); g.roundRect(x, y, w, h, 54); g.fill(); }
}
function drawOverlay(ov, sh, t, studio) {
  const g = ov.getContext('2d'); g.clearRect(0, 0, ov.width, ov.height);
  if (sh.id === 'text') {   // types "hey 🙂", deletes it, types "hey", sends
    const k = t - sh.t0, a = 'hey 🙂', b = 'hey'; let typing = '', sent = [];
    if (k < 0.5) typing = a.slice(0, Math.floor(k / 0.5 * a.length)); else if (k < 0.85) typing = a.slice(0, Math.max(0, a.length - Math.floor((k - 0.5) / 0.35 * a.length))); else if (k < 1.2) typing = b.slice(0, Math.floor((k - 0.85) / 0.35 * b.length)); else sent = [{ text: 'hey', mine: true, at: sh.t0 + 1.25, stamp: 'Today 9:41 PM' }];
    phoneUI(g, t, sent, { typing });
  } else if (sh.id === 'read') phoneUI(g, t, [{ text: 'hey', mine: true, at: 0, stamp: 'Today 9:41 PM' }], { readAt: sh.t0 + 0.25, dim: clamp((t - sh.t0 - 1.2) / 0.8) * 0.55 });
  else if (['hi1', 'hi2', 'hi3', 'outside'].includes(sh.id)) {
    const items = [{ text: 'hey', mine: true, at: 0, stamp: 'Yesterday 9:41 PM' }, { text: 'hi', at: S0('R11'), stamp: '2:14 AM' }, { text: 'hi', at: S0('R13') }, { text: 'hi', at: S0('R15') }, { text: "i'm outside.", at: S0('R17'), stamp: '2:15 AM' }];
    const big = sh.id === 'outside' ? 1 : 0; phoneUI(g, t, items, { x: 1200 - big * 40, y: 110 });
  }
  if (sh.id === 'snap') { const k = (t - S0('R06')) / 0.5; if (k > 0 && k < 1) { g.save(); g.globalAlpha = 1 - k; g.fillStyle = '#fff6d0'; g.font = `900 ${120 + 80 * k}px ${FONT}`; g.textAlign = 'center'; g.fillText('SNAP!', 960, 300 - 60 * k); g.restore(); } }
  if (sh.id === 'jingle') { for (let i = 0; i < 5; i++) { const k = ((t - sh.t0) * 0.35 + i * 0.2) % 1; g.save(); g.globalAlpha = 0.55 * Math.sin(k * PI); g.fillStyle = '#ffe8b0'; g.font = `700 ${50 + i * 6}px sans-serif`; g.fillText(i % 2 ? '♪' : '♫', 1050 + i * 70 + Math.sin(t * 2 + i) * 20, 560 - k * 260); g.restore(); } }
}

// ------------------------------------------------------------------ per frame
export default async function (studio, a = {}) {
  const t = a.t || 0;
  if (!X || (a.frame === 0 && X.last > t)) build(studio); await bakePending();
  const dt = Math.max(0, Math.min(0.1, t - X.last)) || 1 / 24; X.last = t;
  const { sets, cast, M } = X, { nick, mia, miaWet } = cast, R = sets.room, LW = sets.lawn;
  const sh = SHOTS.find((s) => t < s.t1) || SHOTS[SHOTS.length - 1], u = clamp((t - sh.t0) / (sh.t1 - sh.t0));
  const mode = sh.loc, inRoom = mode !== 'lawn', cut = X.lastShot !== sh.id; X.lastShot = sh.id;
  if (cut) IKP.clear();   // a fresh IK solve every cut - never carry a twisted arm over from another pose
  R.root.visible = inRoom; LW.root.visible = !inRoom;
  for (const p of X.exC.people) p.ch.root.visible = mode === 'morning';
  const skyMode = mode === 'lawn' ? 'rain' : null;
  if (skyMode !== X.skyMode) { X.skyMode = skyMode; if (skyMode) { X.sky.set(skyMode); X.sky.group.visible = true; } else { X.sky.group.visible = false; studio.scene.fog = null; studio.sunDir = null; } }
  setLight(studio, mode); if (X.skyMode) { sunLight(studio, 'rain'); if (studio.dusk) studio.dusk.key.intensity *= 0.4; }
  studio.dofAmt = 0;
  for (const c of Object.values(cast)) { c.root.visible = false; c.lipSync = null; const m = motion(c); m.talk(0); m.listen(0); m.walk(0); m.lookAt(null); m.handsFree = true; if (c.face) c.face.lookOverride = null; nick.root.rotation.x = 0; }
  X.stick.visible = false; X.phone.visible = false; X.nickPhone.visible = false; X.plate.visible = false; X.phoneLight.intensity = 0; for (const s of X.sparks) s.material.opacity = 0;
  let speaker = null; for (const id in SPEAK) if (t >= S0(id) && t < E0(id)) speaker = SPEAK[id];
  const talk = (who, ch) => { if (speaker === who) { ch.lipSync = TM.envelope[Math.round(t * 24)] || 0; motion(ch).talk(0.5); } else if (speaker && speaker !== 'text') motion(ch).listen(0.6); };
  const show = (...cs) => cs.forEach((c) => { c.root.visible = true; });
  // room light state
  R.lamp.setOn(mode === 'night' ? (sh.id === 'wish' && t > W('R05', 'whole') && t < W('R05', 'whole') + 0.35 ? 0.25 + 0.75 * (Math.sin(t * 60) > 0 ? 1 : 0) : 1) : 0);
  R.coolWin.intensity = mode === 'morning' ? 0 : mode === 'dark' ? 18 : 10; R.morning.intensity = mode === 'morning' ? 1.6 : 0; R.sun.intensity = mode === 'morning' ? 22 : 0; R.corrFill.intensity = mode === 'morning' ? 3 : 0;
  R.laptop.material.color.set(mode === 'morning' ? '#2a2c34' : '#6a8ad8');
  R.clock.set(mode === 'morning' ? '7:02' : mode === 'dark' ? (t >= S0('R16') ? '2:15' : t >= S0('R10') - 0.3 ? '2:14' : '2:13') : '9:41');
  R.setDoor(sh.id === 'knock' ? sm((t - W('R21', 'door') - 0.35) / 0.8) : mode === 'morning' ? 1 : 0);
  R.pushCurtain(sh.id === 'window' ? sm((t - sh.t0 - 0.9) / 0.5) : 0);

  R.update(t); LW.update(t);
  const bedEdge = V(ROOM + BED.x + 1.05, 0, BED.z + 0.9), NHd = () => head(nick);

  // ================================================================ NIGHT: on the edge of the bed under the lamp
  if (mode === 'night') {
    sitAt(nick, bedEdge.x, 0.74, bedEdge.z, PI / 2 - 0.25); show(nick);
    const f = fwdOf(nick), chest = () => jw(nick, 'chest', [0, 0.1, nick.p.shoulderX * 1.2]);
    const base = { ...POSES.sit, spine: [6, 0, 0] };
    if (sh.id === 'bedLaugh') {   // the stick in his hand, a small embarrassed laugh, a shake of the head, rubs the back of his neck
      X.stick.visible = true; const k = t - sh.t0, rub = k > 1.6;
      handsTo(nick, { ...base, head: [0, 10 * Math.sin(k * 7) * (k < 1.4 ? 1 : 0), 0] }, { R: knee(nick, 'R').addScaledVector(f, 0.15).add(V(0, 0.25, 0)), L: rub ? jw(nick, 'head', [nick.p.headR * 0.5, -nick.p.headR * 0.55, -nick.p.headR * 0.55]) : knee(nick, 'L') });
      nick.lipSync = k < 1.4 ? Math.max(0, Math.sin(k * 14)) * 0.5 : null; face(nick, k < 1.4 ? 'm_laugh' : 'm_awkward');
      motion(nick).lookAt(k < 1.4 ? jw(nick, 'wrist_R') : null);
    } else if (sh.id === 'text' || sh.id === 'read') {   // texting with both thumbs; on read: the screen dims, the phone goes down to the bed, a sigh
      const drop = sh.id === 'read' ? sm((t - sh.t0 - 1.3) / 0.45) : 0;
      if (drop < 0.5) { M.nick.pose({ ...base, chest: [10, 0, 0], head: [10, 0, 0] }); X.nickPhone.visible = true; X.nickPhone.mode = 'text'; X.nickPhone.update(t, dt); X.phoneLight.position.copy(X.nickPhone.phone.getWorldPosition(V())).addScaledVector(f, 0.25); X.phoneLight.intensity = 0.9; }
      else { X.phone.visible = true; X.phone.position.copy(bedEdge).add(V(-0.7, 0.76, 0.3)); X.phone.rotation.set(-PI / 2, 0, 0.6); handsTo(nick, { ...base, chest: [10, 0, 0], head: [5, 0, 0] }, { L: knee(nick, 'L'), R: knee(nick, 'R') }); motion(nick).lookAt(X.phone.position); }
      face(nick, sh.id === 'text' ? 'm_nervous' : drop > 0.3 ? 'm_sad' : 'm_neutral');
    } else if (sh.id === 'hold' || sh.id === 'wish' || sh.id === 'snap') {   // the stick held across both hands at the chest; sits up straight; SNAP
      const sit = sm((t - SH.hold.t0 - 0.6) / 0.6), snap = t > S0('R06') - 0.05 ? sm((t - S0('R06') + 0.05) / 0.12) : 0;
      const c = chest().addScaledVector(f, 0.2).add(V(0, -0.05, 0)), side = V(f.z, 0, -f.x);
      X.stick.visible = true; X.stick.position.copy(c); X.stick.rotation.set(0, 0, 0); X.stick.lookAt(c.clone().add(side)); X.stick.rotateX(PI / 2);
      X.stick.halves[0].rotation.x = -snap * 0.5; X.stick.halves[1].rotation.x = snap * 0.5; X.stick.halves[0].position.y = 0.21 + snap * 0.02; X.stick.halves[1].position.y = -0.21 - snap * 0.02;
      handsTo(nick, { ...base, spine: [6 - 10 * sit, 0, 0], chest: [-4 * sit, 0, 0] }, { L: c.clone().addScaledVector(side, 0.32 + snap * 0.05), R: c.clone().addScaledVector(side, -0.32 - snap * 0.05) });
      motion(nick).lookAt(sh.id === 'wish' ? c.clone().add(V(0, 0.5, 0)).addScaledVector(f, 0.6) : c); talk('nick', nick);
      face(nick, sh.id === 'hold' ? 'm_awkward' : sh.id === 'snap' ? 'm_lidNervous' : t > W('R05', 'whole') ? 'm_determined' : 'm_hopeful' in {} ? 'm_bashful' : 'm_bashful');
      if (snap > 0) X.sparks.forEach((s, i) => { const k = clamp((t - S0('R06')) / 0.9), a = i / X.sparks.length * PI * 2; s.position.copy(c).add(V(Math.cos(a) * k * 0.6, Math.sin(a) * k * 0.5 + k * 0.2, Math.sin(a * 1.7) * k * 0.3)); s.material.opacity = (1 - k) * 0.9; });
    } else if (sh.id === 'jingle' || sh.id === 'nothing') {   // he freezes, looks at the window... nothing. a shrug
      X.stick.visible = true; const c = chest().addScaledVector(f, 0.2), side = V(f.z, 0, -f.x); X.stick.position.copy(c); X.stick.lookAt(c.clone().add(side)); X.stick.rotateX(PI / 2); X.stick.halves[0].rotation.x = -0.5; X.stick.halves[1].rotation.x = 0.5;
      const shrug = sh.id === 'nothing' ? Math.sin(clamp((t - sh.t0 - 0.2) / 0.9) * PI) : 0;
      handsTo(nick, { ...base, chest: [0, 0, 0], shoulder_L: [0, 0, 0], head: [-4, 0, 0] }, { L: c.clone().addScaledVector(side, 0.38).add(V(0, shrug * 0.15, 0)).addScaledVector(f, shrug * 0.1), R: c.clone().addScaledVector(side, -0.38).add(V(0, shrug * 0.15, 0)).addScaledVector(f, shrug * 0.1) });
      motion(nick).lookAt(sh.id === 'jingle' ? R.window.clone() : t - sh.t0 < 0.4 ? R.window.clone() : c);
      face(nick, sh.id === 'jingle' ? 'm_puzzled' : 'm_lidFlat');
    } else if (sh.id === 'trash') {   // tosses the halves into the bin, reaches over and clicks the lamp off
      const k = t - sh.t0, toss = sm(k / 0.55), fly = clamp((k - 0.35) / 0.55);
      const bin = R.bin.clone(), start = chest().addScaledVector(f, 0.3);
      if (fly < 1) { X.stick.visible = true; X.stick.position.copy(start.clone().lerp(bin, fly)).add(V(0, Math.sin(fly * PI) * 1.2, 0)); X.stick.rotation.set(fly * 9, fly * 4, 0); }
      const lampP = R.lamp.position.clone().add(V(0, 0.5, 0)), reachL = sm((k - 1.0) / 0.4) * (1 - sm((k - 1.6) / 0.3));
      handsTo(nick, { ...base }, { R: k < 0.6 ? start.clone().addScaledVector(f, toss * 0.4).add(V(0, toss * 0.4, 0)) : knee(nick, 'R'), L: knee(nick, 'L').lerp(lampP, reachL) });
      motion(nick).lookAt(k < 0.9 ? bin : lampP); face(nick, 'm_sad');
      if (k > 1.35) R.lamp.setOn(0);
    }
    const NH = head(nick);
    if (sh.id === 'bedLaugh') camMove(studio, NH.clone().add(V(3.6, -0.6, 2.0)), NH.clone().add(V(3.1, -0.58, 1.7)), NH.clone().add(V(0, -0.6, 0)), NH.clone().add(V(0, -0.6, 0)), 34, u);
    else if (sh.id === 'text') camMove(studio, NH.clone().addScaledVector(f, 3.1).add(V(0, -0.35, 0)).addScaledVector(V(f.z, 0, -f.x), -0.8), NH.clone().addScaledVector(f, 2.7).add(V(0, -0.33, 0)).addScaledVector(V(f.z, 0, -f.x), -0.7), NH.clone().add(V(0, -0.7, 0)), NH.clone().add(V(0, -0.7, 0)), 34, u);   // over his shoulder onto the phone
    else if (sh.id === 'read') camMove(studio, NH.clone().add(V(3.6, -1.0, 1.3)), NH.clone().add(V(3.0, -0.98, 1.05)), NH.clone().add(V(0, -0.45, 0)), NH.clone().add(V(0, -0.45, 0)), 32, u, { ease: (x) => x * x });
    else if (sh.id === 'hold') camMove(studio, NH.clone().add(V(4.4, -0.9, 1.6)), NH.clone().add(V(4.0, -0.85, 1.4)), NH.clone().add(V(0, -0.9, 0)), NH.clone().add(V(0, -0.85, 0)), 34, u);
    else if (sh.id === 'wish') camMove(studio, NH.clone().add(V(4.0, -0.55, 1.5)), NH.clone().add(V(3.0, -0.5, 1.1)), NH.clone().add(V(0, -0.6, 0)), NH.clone().add(V(0, -0.55, 0)), 32, u, { ease: (x) => x });
    else if (sh.id === 'snap') { camMove(studio, NH.clone().addScaledVector(f, 3.7).add(V(0, -0.6, 0)).addScaledVector(V(f.z, 0, -f.x), 0.5), NH.clone().addScaledVector(f, 3.4).add(V(0, -0.58, 0)).addScaledVector(V(f.z, 0, -f.x), 0.45), NH.clone().add(V(0, -0.65, 0)), NH.clone().add(V(0, -0.65, 0)), 34, u); studio.dofAmt = 0.3; }
    else if (sh.id === 'jingle') camMove(studio, NH.clone().add(V(-0.6, 0.15, 2.4)), NH.clone().add(V(-0.4, 0.2, 1.6)), R.window.clone().add(V(0, -0.3, 0)), R.window.clone().add(V(0, -0.3, 0)), 34, u, { ease: sm });   // behind him toward the rainy window
    else if (sh.id === 'nothing') camMove(studio, V(ROOM + 5.5, 4.8, 5.2), V(ROOM + 5.1, 4.6, 4.8), V(ROOM - 2.4, 1.6, -3.2), V(ROOM - 2.4, 1.6, -3.2), 40, u);
    else if (sh.id === 'trash') camMove(studio, V(ROOM + 3.2, 3.2, 4.2), V(ROOM + 2.8, 3.1, 3.8), V(ROOM - 0.6, 1.6, -2.4), V(ROOM - 0.9, 1.5, -2.8), 38, u);
  }

  // ================================================================ 2 AM: in bed, the phone
  if (mode === 'dark') {
    const Lg = nick.p.thigh + nick.p.shin + nick.p.ankleH;
    const lying = ['sleep', 'clock', 'grope'].includes(sh.id), hiS = ['hi1', 'hi2', 'hi3'].includes(sh.id);
    if (lying) {
      nick.root.position.set(ROOM + BED.x, 0.95, BED.z + 2.05); nick.rootY = 0.95; nick.root.rotation.set(-PI / 2, 0, 0); show(nick);
      const up = sh.id === 'hi1' || sh.id === 'hi2' || sh.id === 'hi3', grope = sh.id === 'grope' ? sm((t - sh.t0 - 0.3) / 0.8) : 0;
      const NH = head(nick), phAbove = NH.clone().add(V(0.15, 0.75, 1.15));
      if (up) { X.phone.visible = true; X.phone.position.copy(phAbove); X.phone.lookAt(NH); X.phone.screen.material.color.set('#e0ecff'); X.phoneLight.position.copy(X.phone.position).add(V(0, -0.3, 0.1)); X.phoneLight.intensity = 0.7; }
      else if (sh.id === 'clock' || sh.id === 'grope') { X.phone.visible = true; X.phone.position.copy(R.phoneSpot).add(V(0, 0.02, 0)); X.phone.rotation.set(-PI / 2, 0, 0.3); const buzz = sh.id === 'clock' && (t - S0('R10') + 0.25) % 0.8 < 0.35; X.phone.position.x += buzz ? Math.sin(t * 90) * 0.012 : 0; X.phone.screen.material.color.set(buzz || sh.id === 'grope' ? '#e0ecff' : '#202432'); X.phoneLight.position.copy(X.phone.position).add(V(0, 0.4, 0)); X.phoneLight.intensity = buzz ? 1.4 : 0.5; }
      const pB = { ...ACT.lieRest };
      if (up) handsTo(nick, pB, { L: X.phone.position.clone().add(V(0.1, -0.12, 0)), R: X.phone.position.clone().add(V(-0.1, -0.12, 0)) });
      else if (sh.id === 'grope') handsTo(nick, pB, { R: jw(nick, 'spine', [-0.22, 0.0, nick.p.shoulderX]), L: jw(nick, 'spine', [0.22, 0.05, nick.p.shoulderX]).lerp(R.phoneSpot.clone().add(V(0, 0.08, 0)), grope) });   /* the nightstand is on his left */
      if (sh.id === 'grope' && grope > 0.95) { const hp = jw(nick, 'wrist_L', [0, -0.12, 0.05]), back = sm((t - sh.t0 - 1.2) / 0.8); X.phone.position.copy(hp); X.phone.lookAt(head(nick)); }   // picked up: it's in his hand
      else handsTo(nick, pB, { L: jw(nick, 'spine', [0.22, 0.05, nick.p.shoulderX * 1.0]), R: jw(nick, 'spine', [-0.22, 0.0, nick.p.shoulderX * 1.0]) });   // hands resting on his belly, under the duvet
      motion(nick).lookAt(up ? X.phone.position : sh.id === 'grope' ? R.phoneSpot : null);
      face(nick, sh.id === 'sleep' ? 'm_sleepy' : sh.id === 'clock' ? 'm_sleepy' : sh.id === 'grope' ? 'm_tired' in {} ? 'm_sleepy' : 'm_sleepy' : sh.id === 'hi1' ? 'm_sleepy' : sh.id === 'hi2' ? 'm_puzzled' : 'm_nervous');
      const H0 = head(nick);
      if (sh.id === 'sleep') camMove(studio, H0.clone().add(V(2.4, 3.4, 2.6)), H0.clone().add(V(2.0, 2.9, 2.2)), H0.clone().add(V(0, -0.3, 1.0)), H0.clone().add(V(0, -0.3, 1.0)), 38, u);
      else if (sh.id === 'clock') { const c = R.clock.position.clone().add(V(ROOM, 0.12, 0)); camMove(studio, c.clone().add(V(0.4, 0.25, 1.3)), c.clone().add(V(0.3, 0.2, 1.0)), c.clone().add(V(-0.1, 0, 0)), c.clone().add(V(-0.1, 0, 0)), 34, u); studio.dofAmt = 0.6; }
      else if (sh.id === 'grope') camMove(studio, H0.clone().add(V(2.6, 2.6, 3.2)), H0.clone().add(V(2.3, 2.4, 2.8)), H0.clone().add(V(0.7, -0.2, -0.3)), H0.clone().add(V(0.5, -0.1, 0)), 36, u);
      else { const d = sh.id === 'hi1' ? 3.2 : sh.id === 'hi2' ? 2.7 : 2.3; camMove(studio, H0.clone().add(V(0.7, d, 1.0)), H0.clone().add(V(0.62, d * 0.9, 0.9)), H0.clone().add(V(0, 0, 0.35)), H0.clone().add(V(0, 0, 0.35)), 34, u); studio.dofAmt = 0.4; }
    } else if (sh.id === 'outside' || hiS) {
      // awake now: he has swung round to sit on the edge of the bed (feet on the floor, the duvet left behind on the bed),
      // phone in both hands, its glow on his face: sleepy -> confused -> uneasy; on "i'm outside" he shoots up to standing
      const stand = sh.id === 'outside' ? sm((t - sh.t0 - 0.05) / 0.35) : 0;
      if (stand < 0.5) { sitAt(nick, bedEdge.x, 0.74, bedEdge.z, PI / 2 - 0.25); M.nick.pose({ ...POSES.sit, spine: [8, 0, 0], chest: [8, 0, 0] }); }
      else { standAt(nick, bedEdge.x + 0.7, bedEdge.z + 0.2, PI / 2 - 0.25); M.nick.pose({ ...ACT.stand, chest: [-6, 0, 0] }); }
      show(nick); X.nickPhone.visible = true; X.nickPhone.mode = 'text'; X.nickPhone.update(t, dt);
      const ph = X.nickPhone.phone.getWorldPosition(V()), NH = head(nick), f = fwdOf(nick);
      X.phoneLight.position.copy(ph).addScaledVector(f, 0.45).add(V(0, 0.2, 0)); X.phoneLight.intensity = 0.35;
      face(nick, sh.id === 'hi1' ? 'm_sleepy' : sh.id === 'hi2' ? 'm_puzzled' : sh.id === 'hi3' ? 'm_nervous' : 'm_lidNervous');
      const dd = sh.id === 'hi1' ? 3.4 : sh.id === 'hi2' ? 3.0 : sh.id === 'hi3' ? 3.1 : 3.4, side = V(f.z, 0, -f.x);
      camMove(studio, NH.clone().addScaledVector(f, dd).addScaledVector(side, -0.7).add(V(0, -0.95, 0)), NH.clone().addScaledVector(f, dd * 0.88).addScaledVector(side, -0.62).add(V(0, -0.92, 0)), NH.clone().add(V(0, -0.5, 0)), NH.clone().add(V(0, -0.48, 0)), 34, u);   // low front 3/4: looking UP into the face lit by the screen (he looks down at the phone)   // front 3/4, chest-height: face in the screen glow + the phone in his hands
    } else if (sh.id === 'window') {   // he crosses to the window, his hand pushes the curtain aside
      const k = sm((t - sh.t0) / 1.0), p = V(ROOM + BED.x + 1.2, 0, BED.z + 1.2).lerp(V(ROOM + 2.6, 0, -5.1), k); standAt(nick, p.x, p.z, k < 1 ? faceTo(p, V(ROOM + 2.6, 0, -6)) : PI); show(nick); motion(nick).walk(k > 0.02 && k < 0.97 ? 1.1 : 0);
      const cur = V(ROOM + 3.4 + 0.9 * sm((t - sh.t0 - 0.9) / 0.5), 3.4, -6.15);
      if (t - sh.t0 > 0.75) handsTo(nick, { ...ACT.stand }, { R: cur, L: hang(nick, 'L') }); else { IKP.delete(nick); handsTo(nick, { ...ACT.stand }, { L: hang(nick, 'L'), R: hang(nick, 'R') }); }
      motion(nick).lookAt(R.window.clone().add(V(0, -1.5, -3))); face(nick, 'm_nervous');
      const NH = head(nick); camMove(studio, NH.clone().add(V(-1.4, 0.2, 3.2)), NH.clone().add(V(-1.0, 0.15, 2.4)), R.window.clone().add(V(0, -0.4, 0)), R.window.clone().add(V(0.1, -0.5, 0)), 36, u);
    }
  }

  // ================================================================ THE LAWN, 2 AM: she stands in the rain under the lamp, staring up at his window
  if (mode === 'lawn') {
    LW.flash(Math.max(0, Math.exp(-(t - (W('R19', 'jacket') + 0.1)) * 7) * (t > W('R19', 'jacket') + 0.1 ? 1 : 0)));
    const MP = LW.miaSpot, NS = LW.nickSpot;
    standAt(miaWet, MP.x, MP.z, faceTo(MP, V(NS.x, 0, NS.z))); show(miaWet);
    standAt(nick, NS.x, NS.z, 0, NS.y); show(nick);
    const MH = head(miaWet); motion(miaWet).lookAt(head(nick));
    const waveK = sh.id === 'wave' || sh.id === 'frozen' ? sm((t - SH.wave.t0 - 0.2) / 0.6) : 0;
    const handUp = SPOT.wave(miaWet, 'R', (t - SH.wave.t0) * 3.6, 0.26);   // a real, slow wave: arm up, hand swinging side to side
    handsTo(miaWet, { ...ACT.stand, head: [-14, 0, 4] }, { R: hang(miaWet, 'R').lerp(handUp, waveK), L: hang(miaWet, 'L') });
    face(miaWet, sh.id === 'frozen' ? 'g_yanCreepy' : 'g_yanStare');
    handsTo(nick, { ...ACT.stand, head: [8, 0, 0] }, { L: V(LW.window.x + 1.35, LW.window.y - 0.3, LW.window.z - 0.55), R: hang(nick, 'R') }); motion(nick).lookAt(MH); face(nick, sh.id === 'frozen' ? 'm_lidNervous' : 'm_lidNervous');

    const NH = head(nick);
    if (sh.id === 'lawnPush') camMove(studio, NH.clone().add(V(-0.85, 0.3, -1.3)), NH.clone().add(V(-0.7, 0.2, -0.9)), MH.clone().add(V(0, -1.0, 0)), MH.clone().add(V(0, -0.7, 0)), 34, u, { ease: sm });   // over his shoulder, through the rainy glass, down to her
    else if (sh.id === 'lawnWide') camMove(studio, V(LAWN + 7.5, 1.4, 20), V(LAWN + 6.6, 1.5, 18.4), V(LAWN + 0.2, 6.0, -4), V(LAWN + 0.2, 6.3, -4), 40, u);   // low wide: her under the lamp, his lit window above
    else if (sh.id === 'stare') camMove(studio, MH.clone().add(V(0.45, -0.75, -2.9)), MH.clone().add(V(0.35, -0.7, -2.5)), MH.clone().add(V(0, -0.15, 0)), MH.clone().add(V(0, -0.1, 0)), 30, u, { ease: (x) => x });   // low close: looking up, wet hair
    else if (sh.id === 'wave') camMove(studio, MH.clone().add(V(1.0, -0.9, -4.0)), MH.clone().add(V(0.9, -0.85, -3.6)), MH.clone().add(V(0.55, -0.1, 0)), MH.clone().add(V(0.55, -0.05, 0)), 38, u);   /* her right (waving) side: the arm against the sky */
    else if (sh.id === 'frozen') { camMove(studio, V(LAWN + 1.6, 4.0, 8.0), V(LAWN + 1.5, 4.2, 7.4), NH.clone().add(V(0, -0.4, 0)), NH.clone().add(V(0, -0.4, 0)), 22, u); }   // up at the glass: him frozen behind the rain
    LW.updateRain(t, studio.camera.position);
  }

  // ================================================================ 7 AM: the door
  if (mode === 'morning') {
    const NP = V(ROOM - 7.05, 0, 2.98), MPc = V(ROOM - 9.9, 0, 3.55);
    let np = NP.clone();
    if (sh.id === 'knock') { const k = sm((t - W('R21', 'knocked') - 0.2) / 1.2); np = V(ROOM - 3.4, 0, 1.0).lerp(NP, k); motion(nick).walk(k > 0.02 && k < 0.97 ? 1.0 : 0); }
    standAt(nick, np.x, np.z, sh.id === 'knock' && t < W('R21', 'knocked') + 1.3 ? faceTo(np, NP.clone().add(V(-1, 0, 0))) : -PI / 2); show(nick);
    const doorOpen = sh.id !== 'knock' || t > W('R21', 'door') + 0.4;
    standAt(mia, MPc.x, MPc.z, PI / 2); mia.root.visible = doorOpen;
    // Mia: the plate held in both hands at her chest, a sweet tilt of the head
    const MH0 = head(mia), mf = V(1, 0, 0), plateP = jw(mia, 'chest', [0, -0.15, mia.p.shoulderX * 1.2 + 0.32]);
    X.plate.visible = doorOpen; X.plate.position.copy(plateP); X.plate.rotation.set(0, PI / 2, 0);
    handsTo(mia, { ...ACT.stand, head: [0, 0, sh.id === 'goodMorning' || sh.id === 'learned' ? 10 : 4] }, { L: plateP.clone().add(V(-0.05, -0.04, -0.34)), R: plateP.clone().add(V(-0.05, -0.04, 0.34)) });
    talk('mia', mia); talk('nick', nick); motion(mia).lookAt(head(nick));
    face(mia, sh.id === 'smiled' ? (u < 0.5 ? 'g_yanSweet' : 'g_yanCreepy') : sh.id === 'twoSix' ? 'g_yanSweet' : speaker === 'mia' ? 'g_talk' : 'g_sweet');
    // Nick: rumpled, sleepless; hand on the door frame / door edge
    const frame = V(ROOM - 7.6, 2.35, 2.55);
    const knob = R.knob.getWorldPosition(V()), opening = sm((t - W('R21', 'door') - 0.35) / 0.8);
    if (sh.id === 'knock') handsTo(nick, { ...ACT.stand, chest: [6, 0, 0] }, { L: jw(nick, 'shoulder_L').distanceTo(knob) < 1.05 && opening < 0.3 ? knob : hang(nick, 'L'), R: hang(nick, 'R') });   /* turns the knob and pulls; lets go as it swings */
    else handsTo(nick, { ...ACT.stand, chest: [4, 0, 0], spine: [0, 0, -5] }, { R: V(ROOM - 7.62, 3.0, 2.32), L: hang(nick, 'L') });   /* leaning in the doorway: right hand up on the jamb at head height */
    const look = sh.id === 'realize' ? sm((t - sh.t0 - 0.3) / 0.6) : 0;
    motion(nick).lookAt(look > 0.3 ? R.clock.position.clone().add(V(ROOM, 0.1, 0)) : head(mia));
    face(nick, sh.id === 'cantCook' ? 'm_skeptical' : sh.id === 'realize' ? (look > 0.5 ? 'm_lidNervous' : 'm_lidNervous') : sh.id === 'twoSix' ? 'm_lidNervous' : 'm_sleepy');
    const MH = head(mia), NH = head(nick);
    if (sh.id === 'knock') camMove(studio, V(ROOM - 2.2, 3.0, 5.4), V(ROOM - 2.6, 2.95, 5.0), V(ROOM - 7.8, 2.4, 3.4), V(ROOM - 7.8, 2.4, 3.5), 38, u);   // on the door, he shuffles in and opens it
    else if (sh.id === 'pancakes') { ots(studio, mia, nick, u, { side: 1, wide: 1.15 }); }
    else if (sh.id === 'breakfast') F.single(studio, mia, nick, u, { side: 1, size: 'MCU', angle: 24, push: 0.08 });
    else if (sh.id === 'plate') { const p = X.plate.position; camMove(studio, p.clone().add(V(0.55, 1.3, 0.2)), p.clone().add(V(0.45, 1.1, 0.15)), p.clone().add(V(0, 0.25, 0)), p.clone().add(V(0, 0.25, 0)), 32, u); studio.dofAmt = 0.6; }
    else if (sh.id === 'goodMorning' || sh.id === 'learned') { if (sh.id === 'learned') ots(studio, mia, nick, u, { side: 1, wide: 0.9 }); else F.single(studio, mia, nick, u, { side: 1, size: 'MCU', angle: 22, push: 0.08 }); }
    else if (sh.id === 'cantCook') single(studio, nick, mia, u, { side: 1, angle: 14 });
    else if (sh.id === 'smiled') F.single(studio, mia, nick, u, { side: 1, size: 'CU', angle: 8, push: 0.12 });
    else if (sh.id === 'twoSix') F.single(studio, mia, nick, u, { side: 1, size: 'CU', angle: 14, push: 0.05 });
    else if (sh.id === 'realize') single(studio, nick, mia, u, { side: 1, angle: 26, push: 0.12 });
    X.exC.update(t, dt);
  }

  X.cloth.mesh.visible = inRoom;
  if (inRoom) {
    const inBed = ['sleep', 'clock', 'grope'].includes(sh.id);
    X.cloth.colliders = inBed ? [...bodyColliders(nick, 0.02), ...X.bedCol] : X.bedCol;
    // tucked in like the reference: the duvet's top edge is held up under his chin across his shoulders (arms underneath);
    // propped up on the headboard it gathers at his waist
    const pinMid = (q0, q1, fn) => { X.cloth.unpinAll(); const n = X.cloth.nx; for (let i = Math.round(q0 * (n - 1)); i <= Math.round(q1 * (n - 1)); i++) { const q = (i / (n - 1) - q0) / (q1 - q0); X.cloth.pins.set(i, () => fn(q)); } };
    if (inBed && ['sleep', 'clock', 'grope'].includes(sh.id)) { const nk = jw(nick, 'neck'), sL = jw(nick, 'shoulder_L'), sR = jw(nick, 'shoulder_R'), w = sL.clone().sub(sR); pinMid(0.18, sh.id === 'grope' ? 0.55 : 0.82, (q) => sR.clone().addScaledVector(w, -0.45 + 1.9 * q).setY(nk.y + 0.42 - Math.sin(q * PI) * -0.05).setZ(nk.z + 0.12)); }
    else if (inBed) { const hp = jw(nick, 'hips'), hl = jw(nick, 'hip_L'), hr = jw(nick, 'hip_R'), w = hl.clone().sub(hr); pinMid(0.2, 0.8, (q) => hr.clone().addScaledVector(w, -0.9 + 2.8 * q).setY(hp.y + 0.45).setZ(hp.z + 0.2)); }
    else X.cloth.unpinAll();
    if (cut && inBed && !X.wasInBed) { X.cloth.p.set(X.cloth0); X.cloth.q.set(X.cloth0); }   // getting into bed: the duvet drops over him from above
    X.wasInBed = inBed;
    if (cut || X.clothFresh === 1) { X.clothFresh = cut ? 1 : 0; X.cloth.settle(cut ? 30 : 260); }
    else { const n = Math.max(3, Math.round(dt * 72)); for (let k = 0; k < n; k++) X.cloth.step(1 / 72, 12, t); }
    X.cloth.update();
  }
  // ================= transitions, overlays, captions
  const fu = studio.final?.uniforms; let whip = 0;
  if (WHIPS.has(sh.id) && t - sh.t0 < 0.14) whip = (1 - (t - sh.t0) / 0.14) * 0.18;
  const nx = SHOTS[SHOTS.indexOf(sh) + 1]; if (nx && WHIPS.has(nx.id) && sh.t1 - t < 0.1) whip = -(1 - (sh.t1 - t) / 0.1) * 0.18;
  if (fu) { if (fu.uWhip) fu.uWhip.value = whip; if (fu.uGlitch) fu.uGlitch.value = 0; if (fu.uLid) fu.uLid.value = 0; fu.uFade.value = 0; fu.uRewind.value = 0; if (fu.uGrain) fu.uGrain.value = 0; }
  drawOverlay(X.ov, sh, t, studio);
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

// for tests/check_episode.js: who should be on camera speaking at time t
export function checkInfo(t) {
  if (!X) return {};
  let sp = null; for (const id in SPEAK) if (t >= S0(id) && t < E0(id)) sp = SPEAK[id];
  return { speaker: sp === 'nick' ? X.cast.nick : sp === 'mia' ? X.cast.mia : null };
}
