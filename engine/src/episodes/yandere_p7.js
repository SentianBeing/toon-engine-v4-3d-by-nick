// PART 7 - s83 "What If You Wished Your Crush Was Obsessed With You?"  (2026-11-29)
// "That's when you noticed the little things." -> "Stay." -> brownies -> her mom's call -> Mia on his couch. "I'll call you back."
// Rules (memory): reference framing, hands ON things, alive (engine ALIVE layer), Nick's lidded eyes, Mia's creepy = g_yanStare /
// g_yanSnap (no ring eyes), subtle engine motes, checker before stills.
import * as THREE from 'three';
import { buildBeats, applyBeats } from '../fx/beats.js';
import { buildImpacts, impactFx } from '../fx/impact.js';
import { coverSplits, frameGuard } from '../fx/coverage.js';
import TM from './yandere_p7_timing.js';
import { buildMiaApt, couchProp } from '../env/yandere_p7_sets.js';
import { buildDanceStudio } from '../env/yandere_p6_sets.js';
import { buildNickRoom, BED } from '../env/yandere_p3_sets.js';
import { bakeNickRoom, bakePending } from '../fx/baked.js';
import { motion, ACT } from '../motion.js';
import { POSES } from '../rig.js';
import { reach } from '../ik.js';
import { fidget, spot as SPOT, side as sideOf, fwd as fwdOf, both, holdPoint, reachable } from '../acting.js';
import { toonMat, toonMesh } from '../toon.js';
import { PhoneHold } from '../characters/phonehold.js';
import { glowSprite } from '../env/sets.js';

const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
const PI = Math.PI, clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const sm = (x) => { x = clamp(x); return x * x * (3 - 2 * x); };
const accel = (u) => 0.62 * u + 0.38 * u * u;
const LN = Object.fromEntries(TM.lines.map((l) => [l.id, l]));
const norm = (s) => s.toLowerCase().replace(/[^a-z0-9']/g, '');
function W(id, w, n = 0) { const l = LN[id]; let k = 0; for (const x of l.words) if (norm(x.w).startsWith(norm(w))) { if (k++ === n) return x.s; } return l.start; }
const S0 = (id) => LN[id].start, E0 = (id) => LN[id].end;
export const TOTAL = TM.duration;
const SPEAK = { V05: 'nick', V06: 'mia', V08: 'mia', V10: 'mia', V12: 'phone', V13: 'phone', V15: 'nick' };
const BEATS = buildBeats(TM, SPEAK); const IMPACTS = buildImpacts(TM, SPEAK);

const APT = 0, DANCE = 80, ROOM = 160;
const SHOTS = [
  ['little', 0, 'aptDay'], ['cilantro', S0('V02') - 0.1, 'aptDay'], ['everything', W('V02', 'Now') - 0.1, 'aptDay'],
  ['dark', S0('V03') - 0.1, 'aptDark'], ['hours', W('V03', 'For') - 0.1, 'aptDark'], ['quit', S0('V04') - 0.1, 'dance'],
  ['why', S0('V05') - 0.15, 'aptEve'], ['because', S0('V06') - 0.1, 'aptEve'], ['grab', S0('V07') - 0.1, 'aptEve'], ['lower', W('V07', 'Her') - 0.1, 'aptEve'],
  ['stay', S0('V08') - 0.2, 'aptEve'], ['smiling', S0('V09') - 0.1, 'aptEve'], ['brownies', S0('V10') - 0.1, 'aptEve'],
  ['call', S0('V11') - 0.15, 'room'], ['mom1', S0('V12') - 0.1, 'room'], ['mom2', S0('V13') - 0.1, 'room'], ['lookOver', S0('V14') - 0.1, 'room'], ['smile', W('V14', 'Staring') - 0.1, 'room'],
  ['callback', S0('V15') - 0.15, 'room'],
].map(([id, t0, loc]) => ({ id, t0: Math.max(0, t0), loc }));
SHOTS.forEach((s, i) => { s.t1 = i + 1 < SHOTS.length ? SHOTS[i + 1].t0 : TOTAL; });
const SPLITS = { little: [[0, 'nick', { ang: 0.3 }]], quit: [[0.5, 'mia']], smiling: [[0.5, 'mia', { ang: -0.45 }]], brownies: [[0.5, 'nick', { ang: -0.4 }]], mom1: [[0.35, 'nick'], [0.7, 'nick', { ang: -0.35, dist: 3.1 }]], mom2: [[0.35, 'nick', { ang: 0.4 }], [0.7, 'mia']], smile: [[0.5, 'mia', { ang: -0.25 }]], callback: [[0.5, 'nick', { ang: -0.45 }]] };   // coverage splits (fx/coverage.js)
export const SHOT_LIST = SHOTS;
const SH = Object.fromEntries(SHOTS.map((s) => [s.id, s]));
const WHIPS = new Set(['quit', 'call']);

const MIA = { hair: 'goldCurls', hoops: '#f2b630', outfit: 'blouseCardi', collarBow: '#e0306e', skirtLen: 0.5,
  colors: { hair: '#ffd23a', hairDark: '#e0961a', hairLight: '#fff6b8', hairLine: '#b4680e', top: '#fbf6f2', outer: '#f4a6c6', skirt: '#4a2a5a', pants: '#4a2a5a', accent: '#ffffff', shoe: '#2a1a2e' },
  face: { sultry: 0.62, colorIris: true, irisDark: '#5a1a7a', irisLight: '#e070d8' } };
const TEAM = (hair, hairC, top) => ({ hair, outfit: 'teeSkirt', colors: { hair: hairC, top, skirt: '#2a2236', pants: '#2a2236', shoe: '#f4f4f6' } });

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
const danceA = (st, beat) => { const ph = beat * PI * 2, sw = Math.sin(ph / 2), bo = Math.abs(Math.sin(ph / 2));
  const A = st % 2 === 0 ? { shoulder_L: [-40 - 25 * sw, 0, 20], elbow_L: [-90, 0, 0], shoulder_R: [-40 + 25 * sw, 0, -20], elbow_R: [-90, 0, 0] } : { shoulder_L: [-120 + 30 * bo, 0, 40], elbow_L: [-40, 0, 0], shoulder_R: [-120 + 30 * bo, 0, -40], elbow_R: [-40, 0, 0] };
  return { ...A, spine: [0, 8 * sw, 4 * sw], chest: [4 * bo, 0, -3 * sw], head: [-6 * bo + 3, 6 * Math.sin(ph / 4), 0], hip_L: [-12 * bo, 0, 0], hip_R: [-12 * bo, 0, 0], knee_L: [22 * bo, 0, 0], knee_R: [22 * bo, 0, 0] }; };
function bowl(color, food) { const g = new THREE.Group(); const b = toonMesh(new THREE.CylinderGeometry(0.28, 0.2, 0.18, 20), toonMat(color), { outlineScale: 0.45 }); b.position.y = 0.09; g.add(b);
  const f = toonMesh(new THREE.SphereGeometry(0.24, 16, 10), toonMat(food), { outlineScale: 0.3 }); f.scale.y = 0.35; f.position.y = 0.2; g.add(f);
  const leaves = []; for (let i = 0; i < 16; i++) { const l = toonMesh(new THREE.CircleGeometry(0.035, 5), toonMat('#3a9a3a', { side: THREE.DoubleSide }), { outlineScale: 0 }); l.rotation.x = -PI / 2; l.position.set((Math.random() - 0.5) * 0.36, 0.27, (Math.random() - 0.5) * 0.36); g.add(l); leaves.push(l); }
  g.leaves = leaves; return g; }

// ------------------------------------------------------------------ build
function build(studio) {
  studio.clear(); if (studio.bg) studio.bg.visible = false;
  const sets = { apt: buildMiaApt(APT), dance: buildDanceStudio(DANCE), room: (globalThis.__oldfmt ? buildNickRoom(ROOM) : bakeNickRoom(buildNickRoom(ROOM))) };
  for (const k in sets) { studio.scene.add(sets[k].root); sets[k].root.visible = false; }
  if (sets.room.duvet) sets.room.duvet.visible = false;
  const roomCouch = couchProp('#5a6a8a'); roomCouch.position.set(ROOM + 4.6, 0, 4.4); roomCouch.rotation.y = PI / 2; studio.scene.add(roomCouch);   // seats face the right wall
  const nick = studio.add('mc2NoHat', { id: 'nick' }), mia = studio.add('girl', { id: 'mia', ...MIA });
  const team = [studio.add('girl', { id: 't1', ...TEAM('ponytail', '#2a1e1a', '#e86aa0') }), studio.add('girl', { id: 't2', ...TEAM('bob', '#c8643a', '#7fd0e8') }), studio.add('girl', { id: 't3', ...TEAM('longStraight', '#1a1418', '#f2c94c') })];
  const cast = { nick, mia, t1: team[0], t2: team[1], t3: team[2] };
  for (const c of Object.values(cast)) { c.anim = null; c.autoBlink = false; }
  // props: cilantro bunch, three bowls, the brownie plate, phone
  const herb = new THREE.Group(); for (let i = 0; i < 9; i++) { const st = toonMesh(new THREE.CylinderGeometry(0.012, 0.012, 0.34, 5), toonMat('#5aa04a'), { outlineScale: 0 }); st.position.set((i - 4) * 0.02, -0.12, 0); st.rotation.z = (i - 4) * 0.06; herb.add(st); const lf = toonMesh(new THREE.SphereGeometry(0.06, 8, 6), toonMat('#3a9a3a'), { outlineScale: 0.3 }); lf.position.set((i - 4) * 0.035, 0.08 + (i % 3) * 0.03, 0); herb.add(lf); }
  mia.J.wrist_R.add(herb); herb.position.set(0, -0.14, 0.05); herb.visible = false;
  const bowls = [bowl('#f4f4f6', '#e8c070'), bowl('#7fd0e8', '#f6e0e8'), bowl('#f2c94c', '#d8963e')]; bowls.forEach((b, i) => { b.position.set(APT - 9 + 1.0, 1.8, -3.2 + i * 0.85); studio.scene.add(b); });
  const flakes = []; for (let i = 0; i < 26; i++) { const f = toonMesh(new THREE.CircleGeometry(0.03, 5), toonMat('#3a9a3a', { side: THREE.DoubleSide }), { outlineScale: 0 }); studio.scene.add(f); f.visible = false; flakes.push(f); }
  const plate = new THREE.Group(); { const p = toonMesh(new THREE.CylinderGeometry(0.42, 0.36, 0.05, 24), toonMat('#f6f6f8'), { outlineScale: 0.4 }); plate.add(p); for (let i = 0; i < 6; i++) { const b = toonMesh(new THREE.BoxGeometry(0.2, 0.1, 0.2), toonMat('#5a3220'), { outlineScale: 0.35 }); b.position.set(((i % 3) - 1) * 0.22, 0.08, (Math.floor(i / 3) - 0.5) * 0.24); b.rotation.y = i * 0.3; plate.add(b); } }
  studio.scene.add(plate);
  const phone = new THREE.Group(); { const b = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.4, 0.03), new THREE.MeshStandardMaterial({ color: '#1a1c22', roughness: 0.3, metalness: 0.5 })); phone.add(b); const s = new THREE.Mesh(new THREE.PlaneGeometry(0.17, 0.35), new THREE.MeshBasicMaterial({ color: '#9ab8ff' })); s.position.z = 0.017; phone.add(s); phone.screen = s; }
  studio.scene.add(phone);
  const sparks = []; for (let i = 0; i < 8; i++) { const s = glowSprite('rgba(255,236,170,1)', 0.25); s.material.opacity = 0; studio.scene.add(s); sparks.push(s); }
  // overlays + captions
  let ov = document.getElementById('yov'); if (!ov) { ov = document.createElement('canvas'); ov.id = 'yov'; document.body.appendChild(ov); }
  ov.width = 1920; ov.height = 1080; ov.style.cssText = 'position:fixed;inset:0;width:100vw;height:100vh;z-index:150;pointer-events:none';
  let cap = document.getElementById('cap'); if (!cap) { cap = document.createElement('div'); cap.id = 'cap'; document.body.appendChild(cap); }
  cap.style.cssText = 'position:fixed;left:0;right:0;bottom:7%;text-align:center;z-index:200;font:700 5.2vh Fredoka,sans-serif;color:#fff;-webkit-text-stroke:0.9vh #11142a;paint-order:stroke fill;letter-spacing:0.02em';
  const L0 = { amb: studio.ambient.intensity, ambC: studio.ambient.color.clone(), hemi: studio.hemi?.intensity, hemiC: studio.hemi?.color.clone(), hemiG: studio.hemi?.groundColor.clone(), key: studio.dusk?.key.intensity, keyC: studio.dusk?.key.color.clone(), rim: studio.rim?.intensity, rimC: studio.rim?.color.clone() };
  studio.scene.fog = null; studio.sunDir = null;
  const doorLight = new THREE.SpotLight('#ffcf8a', 0, 18, 0.5, 0.6, 1.4); doorLight.position.set(APT + 7.2, 4.0, 7.4); doorLight.target.position.set(APT + 3.2, 1.0, -3.0); studio.scene.add(doorLight, doorLight.target);
  X = { doorLight, studio, sets, cast, team, roomCouch, herb, bowls, flakes, plate, phone, sparks, ov, cap, L0, hands: new Map(), last: 0, expr: {} };
}

function setLight(studio, loc, k = 0) {
  const L = X.L0;
  studio.ambient.intensity = L.amb; studio.ambient.color.copy(L.ambC);
  if (studio.hemi) { studio.hemi.intensity = L.hemi; studio.hemi.color.copy(L.hemiC); studio.hemi.groundColor.copy(L.hemiG); }
  if (studio.dusk) { studio.dusk.key.intensity = L.key; studio.dusk.key.color.copy(L.keyC); }
  if (studio.rim) { studio.rim.intensity = L.rim; studio.rim.color.copy(L.rimC); }
  const dark = (amt) => { studio.ambient.color.set('#3a4478'); studio.ambient.intensity = L.amb * (0.6 + 0.4 * (1 - amt));   /* night, but faces stay readable (reference) */ if (studio.hemi) { studio.hemi.color.set('#36447e'); studio.hemi.groundColor.set('#06050c'); studio.hemi.intensity = (L.hemi || 0.5) * 0.5; } if (studio.dusk) { studio.dusk.key.color.set('#c4cfff'); studio.dusk.key.intensity = L.key * 0.75; } if (studio.rim) { studio.rim.color.set('#6f88ff'); studio.rim.intensity = (L.rim || 0.5) * 1.2; } };
  if (loc === 'aptDark' || loc === 'room') dark(1);
  else if (loc === 'aptEve') { studio.ambient.color.set('#e8c8c0'); studio.ambient.intensity = L.amb * (0.85 - 0.55 * k); if (studio.dusk) { studio.dusk.key.color.set(k > 0.5 ? '#c8a8ff' : '#ffd2a8'); studio.dusk.key.intensity = L.key * (0.95 - 0.6 * k); } if (studio.rim) { studio.rim.color.set(k > 0.5 ? '#ff4a6a' : '#ffb88a'); studio.rim.intensity = (L.rim || 0.5) * (1.2 + k * 1.4); } }
  else if (loc === 'aptDay') { studio.ambient.color.set('#f2e8e8'); if (studio.dusk) studio.dusk.key.color.set('#fff2e2'); }
}

// ------------------------------------------------------------------ overlays
const FONT = "'Fredoka', sans-serif";
function drawOverlay(ov, sh, t, k) {
  const g = ov.getContext('2d'); g.clearRect(0, 0, ov.width, ov.height);
  if (X.loveScr) {   // in love: soft 2D hearts drifting up between them (pop in, sway, fade)
    const [cx, cy0, k0] = X.loveScr, cy = cy0 + 60, heart = (x, y, sc, col, a) => { g.save(); g.globalAlpha = a; g.translate(x, y); g.scale(sc, sc); g.fillStyle = col; g.strokeStyle = '#ffffff'; g.lineWidth = 6; g.beginPath(); g.moveTo(0, 22); g.bezierCurveTo(-44, -6, -22, -44, 0, -22); g.bezierCurveTo(22, -44, 44, -6, 0, 22); g.stroke(); g.fill(); g.restore(); };
    const fadeIn = Math.min(1, k0 / 0.6);
    for (let i = 0; i < 9; i++) { const q = ((k0 * 0.32 + i / 9) % 1), sway = Math.sin(k0 * 2.2 + i * 1.7) * 38, x = cx + (i % 3 - 1) * 90 + sway, y = cy - q * 330 + (i % 2) * 30;
      heart(x, y, (0.85 + (i % 3) * 0.35) * (0.6 + 0.4 * Math.min(1, q * 4)), ['#ff5a8a', '#ff8ab0', '#ff3d7a'][i % 3], fadeIn * Math.sin(q * PI) * 0.95); }
    for (let i = 0; i < 5; i++) { const q = ((k0 * 0.5 + i / 5) % 1); g.save(); g.globalAlpha = fadeIn * Math.sin(q * PI) * 0.9; g.fillStyle = '#fff2c8'; g.font = `700 ${26 + i * 4}px sans-serif`; g.fillText('✦', cx - 160 + i * 80 + Math.sin(k0 * 3 + i) * 20, cy - 40 - q * 200); g.restore(); }
  }
  if (sh.id === 'hours') { g.save(); g.fillStyle = 'rgba(17,20,42,0.75)'; g.fillRect(70, 70, 520, 90); g.fillStyle = '#ffffff'; g.font = `800 52px ${FONT}`; g.fillText('3 HOURS LATER', 96, 134); g.restore(); }
  if (k > 0.01) { const gr = g.createRadialGradient(960, 540, 300, 960, 540, 1100); gr.addColorStop(0, 'rgba(120,0,20,0)'); gr.addColorStop(1, `rgba(90,0,20,${0.75 * k})`); g.fillStyle = gr; g.fillRect(0, 0, 1920, 1080); }
  if (sh.id === 'brownies') { for (let i = 0; i < 6; i++) { const q = ((t - sh.t0) * 0.8 + i / 6) % 1; g.save(); g.globalAlpha = Math.sin(q * PI); g.fillStyle = '#fff2b0'; g.font = `700 ${40 + i * 4}px sans-serif`; g.fillText('✦', 760 + Math.cos(i * 1.7) * 280, 600 - q * 220 + Math.sin(i) * 60); g.restore(); } }
  if (['call', 'mom1', 'mom2', 'lookOver', 'smile', 'callback'].includes(sh.id)) {   // the call card
    const incoming = sh.id === 'call' && t < S0('V12') - 0.4, secs = Math.max(0, Math.floor(t - S0('V12') + 1));
    g.save(); const x = 70, y = 70, w = 470, h = 120; g.fillStyle = 'rgba(20,22,42,0.85)'; g.beginPath(); g.roundRect(x, y, w, h, 28); g.fill();
    g.fillStyle = '#e8a0b8'; g.beginPath(); g.arc(x + 60, y + 60, 38, 0, 7); g.fill(); g.fillStyle = '#fff'; g.font = `800 34px ${FONT}`; g.textAlign = 'center'; g.fillText('M', x + 60, y + 72);
    g.textAlign = 'left'; g.fillStyle = '#fff'; g.font = `700 34px ${FONT}`; g.fillText("Mia's Mom", x + 116, y + 56); g.fillStyle = incoming ? '#5ad08a' : '#b8bed0'; g.font = `600 26px ${FONT}`; g.fillText(incoming ? 'incoming call...' : `0:${String(secs).padStart(2, '0')}`, x + 116, y + 94); g.restore(); }
}

// ------------------------------------------------------------------ per frame
export default async function (studio, a = {}) {
  const t = a.t || 0;
  if (!X || (a.frame === 0 && X.last > t)) build(studio); await bakePending();
  const dt = Math.max(0, Math.min(0.1, t - X.last)) || 1 / 24; X.last = t;
  const { sets, cast } = X, { nick, mia } = cast;
  const sh = SHOTS.find((s) => t < s.t1) || SHOTS[SHOTS.length - 1], u = clamp((t - sh.t0) / (sh.t1 - sh.t0)), loc = sh.loc;
  const setOf = { aptDay: 'apt', aptDark: 'apt', aptEve: 'apt', dance: 'dance', room: 'room' }[loc];
  const cut = X.lastShot !== sh.id; X.lastShot = sh.id; if (cut) { IKP.clear(); X.nickPh?.unfreeze(); }
  X.hands.clear(); studio.dofAmt = 0;
  for (const k in sets) sets[k].root.visible = k === setOf;
  X.roomCouch.visible = setOf === 'room';
  // the "Stay." darkness: everything dims + goes red for a beat
  const stayK = (t > W('V07', 'Her') ? sm((t - W('V07', 'Her')) / 1.6) * 0.45 : 0) + (sh.id === 'stay' ? 0.55 : 0) - (t > S0('V09') ? sm((t - S0('V09')) / 0.25) : 0);
  const sk = clamp(stayK);
  setLight(studio, loc, sk);
  if (setOf === 'apt') sets.apt.setMode(loc === 'aptDay' ? 'day' : loc === 'aptDark' ? 'dark' : 'eve');
  for (const c of Object.values(cast)) { c.root.visible = false; c.lipSync = null; const m = motion(c); m.talk(0); m.listen(0); m.walk(0); m.lookAt(null); m.handsFree = false; m.holding = {}; m.postReach = null; m.lockArm = null; }
  X.doorLight.intensity = loc === 'aptDark' ? 40 : 0;
  X.herb.visible = false; for (const b of X.bowls) b.visible = setOf === 'apt'; for (const f of X.flakes) f.visible = false; X.plate.visible = false; X.phone.visible = false; for (const s of X.sparks) s.material.opacity = 0;
  let speaker = null; for (const id in SPEAK) if (t >= S0(id) && t < E0(id)) speaker = SPEAK[id];
  const talk = (who, ch) => { if (speaker === who) { ch.lipSync = TM.envelope[Math.round(t * 24)] || 0; motion(ch).talk(0.5); } else if (speaker) motion(ch).listen(0.5); };
  const show = (...cs) => cs.forEach((c) => { c.root.visible = true; });
  const NH = () => head(nick), MH = () => head(mia);
  const A = sets.apt;

  // ================================================================ APARTMENT - day: the cilantro
  if (loc === 'aptDay') {
    show(mia, nick);
    standAt(mia, APT - 9 + 2.4, -2.4, -PI / 2);   // at the counter
    X.herb.visible = true;
    const k = t - SH.cilantro.t0, target = SH.everything && t > SH.everything.t0 ? Math.min(2, Math.floor((t - SH.everything.t0) / 0.7)) : 0;
    const bw = X.bowls[target].position.clone().add(V(0.1, 0.55, 0)), shake = Math.sin(t * 16) * 0.04;
    handsTo(mia, RELAX, sh.id === 'little' ? { R: X.bowls[0].position.clone().add(V(0.2, 0.42, 0)), L: V(APT - 9 + 1.25, 1.84, -1.6) } : { R: bw.add(V(0, shake, 0)), L: V(APT - 9 + 1.25, 1.84, -1.6) });
    face(mia, 'g_sweet'); mia.lipSync = 0.1 + Math.max(0, Math.sin(t * 5)) * 0.1; motion(mia).lookAt(X.bowls[target].position.clone().add(V(0, 0.3, 0)));
    // green flakes fall from her hand onto the bowls
    if (sh.id !== 'little') X.flakes.forEach((f, i) => { const q = ((t * 1.3 + i / X.flakes.length) % 1); const src = X.herb.getWorldPosition(V()); f.visible = true; f.position.copy(src).add(V(Math.sin(i * 2.1) * 0.12, -q * 0.55, Math.cos(i * 1.3) * 0.12)); f.rotation.set(q * 6 + i, i, q * 3); });
    X.bowls.forEach((b, i) => b.leaves.forEach((l, j) => { l.visible = i < target || (i === target && j < (t - (SH.everything?.t0 || 0)) * 30 % 17) || (sh.id === 'cilantro' && i === 0 && j < k * 6); }));
    // Nick at the door, watching, puzzled
    standAt(nick, APT + 4.0, 3.5, -PI * 0.75); handsTo(nick, RELAX, { L: SPOT.hang(nick, 'L'), R: SPOT.hang(nick, 'R') }); face(nick, 'm_lidNeutral'); motion(nick).lookAt(MH());
  }
  // ================================================================ APARTMENT - dark: she sits in it. For hours.
  if (loc === 'aptDark') {
    show(mia, nick); sitAt(mia, A.couchSeat(1).x, A.couchSeat(1).z, 0, 0.95);
    handsTo(mia, { ...POSES.sit, spine: [2, 0, 0] }, { L: jw(mia, 'knee_L', [0, mia.p.legR * 1.6 + 0.08, 0.05]), R: jw(mia, 'knee_R', [0, mia.p.legR * 1.6 + 0.08, 0.05]) });
    face(mia, 'g_yanStare'); motion(mia).lookAt(MH().add(V(0, 0, 5)));
    standAt(nick, APT + 6.8, 5.6, PI + 0.6); handsTo(nick, RELAX, { L: SPOT.hang(nick, 'L'), R: V(APT + 7.6, 2.6, 6.4) }); face(nick, 'm_lidNervous'); motion(nick).lookAt(MH());   // a hand on the light switch by the door
    nick.root.visible = sh.id === 'dark';
  }
  // ================================================================ DANCE STUDIO: practice goes on without her (a gap in the line)
  if (loc === 'dance') {
    const spots = [[-3.2, -4.0], [3.2, -4.0], [-1.6, -1.8]]; const beat = t * 118 / 60;
    X.team.forEach((g2, i) => { show(g2); standAt(g2, DANCE + spots[i][0], spots[i][1], PI); motion(g2).pose(danceA(i, beat + i * 0.13)); face(g2, i === 2 && u > 0.5 ? 'g_sad' : 'g_happy'); motion(g2).lookAt(i === 2 && u > 0.5 ? V(DANCE + 1.6, 2.6, -1.8) : V(DANCE, 3, -9)); });
  }
  // ================================================================ APARTMENT - evening: why'd you quit / Stay. / brownies
  if (loc === 'aptEve') {
    show(mia, nick);
    const seatN = A.couchSeat(2), seatM = A.couchSeat(1);
    const cuddle = ['why', 'because'].includes(sh.id) ? sm((t - SH.why.t0 - 0.2) / 0.8) : 0;
    sitAt(mia, seatM.x + 0.22 * cuddle, seatM.z, 0.25 - 0.3 * cuddle, 0.95);
    const standing = ['grab', 'lower', 'stay', 'smiling', 'brownies'].includes(sh.id), up = sh.id === 'grab' ? sm((t - SH.grab.t0 - 0.1) / 0.6) : standing ? 1 : 0;
    const knees = (ch) => ({ L: jw(ch, 'knee_L', [0, ch.p.legR * 1.6 + 0.08, 0.05]), R: jw(ch, 'knee_R', [0, ch.p.legR * 1.6 + 0.08, 0.05]) });
    if (up <= 0) { sitAt(nick, seatN.x, seatN.z, -0.25, 0.95); handsTo(nick, { ...POSES.sit, spine: [6, 0, 0] }, knees(nick)); }
    else { const Lg = nick.p.thigh + nick.p.shin + nick.p.ankleH; nick.rootY = (0.95 - Lg) * (1 - up); nick.root.position.set(seatN.x - 0.15 * up, nick.rootY, seatN.z + 0.95 * up); nick.root.rotation.set(0, -0.35 * up, 0); motion(nick).pose(up > 0.5 ? RELAX : POSES.sit); }
    // the grab: ONE contact point both arms can reach - her LEFT hand (the side toward him) closes on his RIGHT wrist
    const grabbed = standing && t > W('V07', 'grabbed') - 0.05 && sh.id !== 'brownies';
    if (up > 0) {
      const mSh = jw(mia, 'shoulder_L'), nHang = SPOT.hang(nick, 'R'), dir = nHang.clone().sub(mSh).normalize(), P = mSh.clone().addScaledVector(dir, (mia.p.upperArm + mia.p.foreArm) * 0.86);
      X.grabP = P;
      handsTo(nick, RELAX, { R: grabbed ? P.clone().addScaledVector(dir, 0.07) : nHang, L: SPOT.hang(nick, 'L') });
      if (grabbed) handsTo(mia, { ...POSES.sit, spine: [8, 0, 0] }, { L: P.clone().addScaledVector(dir, -0.03), R: knees(mia).R });
    }
    if (!grabbed) {
      if (sh.id === 'brownies') { const pp = holdPoint(mia, 0.35, 0.1).add(V(0, Math.sin(t * 7) * 0.02, 0)); X.plate.visible = true; X.plate.position.copy(pp); handsTo(mia, { ...POSES.sit, spine: [-4, 0, 0] }, both(mia, pp.clone().add(V(0, 0.04, 0)), 0.36)); X.sparks.forEach((s2, i) => { const q = ((t - sh.t0) * 0.9 + i / 8) % 1; s2.position.copy(pp).add(V(Math.cos(i * 2.2) * 0.5, 0.2 + q * 0.6, Math.sin(i * 2.2) * 0.3)); s2.material.opacity = Math.sin(q * PI) * 0.8; }); }
      else if (cuddle > 0) {   // head on his shoulder: a lean + tilt toward him; her hands folded on his arm / her knee
        handsTo(mia, { ...POSES.sit, spine: [6, 0, -16 * cuddle], chest: [0, 0, -8 * cuddle], head: [0, 0, -18 * cuddle] }, { L: jw(nick, 'elbow_R', [0, -0.05, 0.08]).lerp(knees(mia).L, 1 - cuddle), R: knees(mia).R });
        // hitbox: heads touch, never pass through each other
        const MHn = head(mia), NHn = head(nick), minD = (mia.p.headR + nick.p.headR) * 1.02, gap = MHn.distanceTo(NHn);
        if (gap < minD) { const out = MHn.clone().sub(NHn); out.y = 0; out.normalize(); mia.root.position.addScaledVector(out, minD - gap); }
      }
      else handsTo(mia, { ...POSES.sit, spine: [6, 0, 0] }, knees(mia));
    }
    talk('nick', nick); talk('mia', mia);
    face(nick, sh.id === 'why' ? 'm_lidBlush' : sh.id === 'because' ? 'm_lidNervous' : ['grab', 'lower', 'stay'].includes(sh.id) ? 'm_lidNervous' : sh.id === 'brownies' ? 'm_lidFlat' : 'm_lidNervous');
    face(mia, ['why', 'because'].includes(sh.id) ? 'g_bliss2' : sh.id === 'lower' ? 'g_yanStare' : sh.id === 'stay' ? 'g_yanSnap' : ['smiling', 'brownies'].includes(sh.id) ? 'g_happy' : 'g_sweet');
    motion(mia).lookAt(cuddle > 0 ? MH().add(V(0.2, -0.6, 3.0)) : NH()); motion(nick).lookAt(cuddle > 0 ? NH().add(V(-0.9, -0.7, 3.0)) : MH());   /* cuddling: eyes shut, face turned out to us */
  }
  // ================================================================ NICK'S ROOM, night: the call
  if (loc === 'room') {
    show(nick, mia);
    const R0 = sets.room; if (R0.lamp) R0.lamp.setOn(0); if (R0.clock) R0.clock.set('11:47'); R0.update?.(t);
    standAt(nick, ROOM + 1.6, -3.6, PI * 0.9);   // by the window, back to the room
    /* 2026-12-01 (user): expressive call. Phone hand taken literally (no busy-hand rub / fidget / emote drift = no flailing elbow), the phone
       travels up to his ear (no pop), a face + a free-hand gesture per line, and a lowered phone on "I'll call you back". */
    const mo = motion(nick); mo.busy = 0; mo.beat = null;
    const ear = jw(nick, 'head', [-nick.p.headR * 1.12, nick.p.headR * 0.7, nick.p.headR * 0.1]), held = holdPoint(nick, 0.42, 0.0);   /* up in front of his face so we read him reading it */
    const tUp = S0('V12') - 0.75, up = sm((t - tUp) / 0.4) * (1 - sm((t - (E0('V15') + 0.25)) / 0.5));
    /* one PhoneHold, solved once per shot / mode and LOCKED (no per-frame IK = no elbow shiver): in front of his face, then at his ear */
    if (!X.nickPh) { X.nickPh = new PhoneHold(nick, { mode: 'speaker' }); X.nickPh.freeze = true; X.nickPh.earY = 0.5; }
    X.phone.visible = false; X.nickPh.visible = true; X.nickPh.look = false; X.nickPh.mode = up > 0.5 ? 'call' : 'speaker';
    const pp = X.nickPh.update(t, dt).C;
    const tWrong = W('V12', 'wasn'), tMaam = W('V13', 'me') + 0.2, tDog = W('V13', 'dog');
    let fc = 'm_lidNeutral', L = SPOT.hang(nick, 'L');
    if (t < tUp) { fc = t < S0('V11') + 1.0 ? 'm_puzzled' : 'm_awkward'; L = pp.clone().addScaledVector(sideOf(nick, 'L'), 0.1).add(V(0, -0.06, 0)); }   // both hands on the buzzing phone: "...Mia's mom?"
    else if (t < W('V12', 'seen')) fc = 'm_lidNeutral';
    else if (t < tWrong - 0.15) { fc = 'm_puzzled'; mo.beat = { head: [0, 0, 7], neck: [0, 0, 3] }; }   // head tilt: "have you seen Mia?"
    else if (t < E0('V12') + 0.5) { fc = 'm_worried'; L = SPOT.neckBack(nick, 'L').add(V(0, Math.sin(t * 8) * 0.03, 0)); mo.beat = { spine: [5, 0, 0], head: [6, 0, 0] }; }   // "she wasn't right" - rubs his neck
    else if (t < tMaam - 0.1) fc = 'm_worried';
    else if (t < tDog - 0.15) { fc = 'm_puzzled'; L = jw(nick, 'head', [nick.p.headR * 0.35, -nick.p.headR * 0.95, nick.p.headR * 0.75]); mo.beat = { head: [0, 0, -6] }; }   // hand to chin: "ma'am?"
    else if (t < S0('V14') + 0.4) { fc = 'm_scared'; mo.beat = { spine: [0, -10 * sm((t - tDog) / 0.6), 0], head: [0, -18 * sm((t - tDog) / 0.6), 0] }; }   // the dog... slowly looks over his shoulder
    const looking = ['lookOver', 'smile', 'callback'].includes(sh.id) && t > S0('V14') + 0.4;
    if (looking) { fc = sh.id === 'callback' ? (t < E0('V15') ? 'm_lidNervous' : 'm_scared') : 'm_scared'; L = sh.id === 'callback' ? SPOT.chest(nick, 'L') : SPOT.hang(nick, 'L'); }
    handsTo(nick, RELAX, { L });
    face(nick, fc); talk('nick', nick);
    motion(nick).lookAt(sh.id === 'callback' ? MH().lerp(studio.camera.position, 0.85) : looking ? MH() : up < 0.5 ? pp.clone().lerp(studio.camera.position, 0.3) : V(ROOM + 2, 3.9, -8));   /* callback: eyes flick between her and us - his face stays readable */
    // Mia on HIS couch, in the dark, staring at the wall. Smiling at nothing.
    const seat = X.roomCouch.localToWorld(V(0, 0, 0.05)); sitAt(mia, seat.x, seat.z, PI / 2, 0.95);
    handsTo(mia, { ...POSES.sit, spine: [0, 0, 0] }, { L: jw(mia, 'knee_L', [0, mia.p.legR * 1.6 + 0.08, 0.05]), R: jw(mia, 'knee_R', [0, mia.p.legR * 1.6 + 0.08, 0.05]) });
    face(mia, 'g_yanStare'); motion(mia).lookAt(V(ROOM + 8, MH().y, seat.z));
    if (sh.id === 'call' || sh.id === 'mom1') mia.root.visible = false;   // revealed on "You looked over"
  }

  // ================================================================ CAMERAS
  const N = NH(), Mh = MH();
  const cam = {
    little: () => camMove(studio, N.clone().add(V(0.9, 0.3, 1.6)), N.clone().add(V(0.8, 0.28, 1.4)), Mh.clone().add(V(0, -0.5, 0)), Mh.clone().add(V(0, -0.5, 0)), 40, u),
    cilantro: () => camMove(studio, Mh.clone().add(V(-1.9, 0.25, -1.4)), Mh.clone().add(V(-1.7, 0.22, -1.25)), Mh.clone().add(V(0, -0.45, -0.2)), Mh.clone().add(V(0, -0.47, -0.2)), 36, u),   /* her profile at the counter + the bowls */
    everything: () => { const b = X.bowls[1].position; camMove(studio, b.clone().add(V(0.5, 1.5, 2.9)), b.clone().add(V(0.45, 1.4, 2.6)), b.clone().add(V(0, 0.1, -0.1)), b.clone().add(V(0, 0.1, -0.1)), 38, u); },   /* down the row of bowls */
    dark: () => camMove(studio, Mh.clone().add(V(1.6, 0.6, 4.2)), Mh.clone().add(V(1.4, 0.55, 3.8)), Mh.clone().add(V(0, -0.6, 0)), Mh.clone().add(V(0, -0.55, 0)), 40, u),   /* the door light falls on her, sitting there */
    hours: () => camMove(studio, Mh.clone().add(V(0.4, 0.0, 3.0)), Mh.clone().add(V(0.3, 0.0, 2.6)), Mh.clone().add(V(0, -0.35, 0)), Mh.clone().add(V(0, -0.35, 0)), 34, u, { ease: (x) => x }),
    quit: () => camMove(studio, V(DANCE + 1.2, 3.4, -8.3), V(DANCE + 0.8, 3.35, -8.1), V(DANCE, 2.5, -3.0), V(DANCE, 2.5, -2.8), 46, u),
    why: () => { const c = N.clone().lerp(Mh, 0.5); camMove(studio, c.clone().add(V(0.5, 0.5, 6.6)), c.clone().add(V(0.4, 0.46, 6.2)), c.clone().add(V(0, -0.4, 0)), c.clone().add(V(0, -0.4, 0)), 38, u); },   /* two-shot on the couch: both heads fully in frame */
    because: () => { const c = N.clone().lerp(Mh, 0.6); camMove(studio, c.clone().add(V(0.35, 0.4, 5.4)), c.clone().add(V(0.25, 0.37, 5.0)), c.clone().add(V(0, -0.3, 0)), c.clone().add(V(0, -0.3, 0)), 36, u); },   /* closer two-shot, still heads-in */
    grab: () => { const P = X.grabP || Mh, c = N.clone().lerp(Mh, 0.5); camMove(studio, c.clone().add(V(-0.2, 0.0, 6.2)), c.clone().add(V(-0.15, 0.0, 5.8)), c.clone().lerp(P, 0.45), c.clone().lerp(P, 0.45), 40, u); },   /* medium two-shot: his face, her face, the grip - all in frame */
    lower: () => { const c = N.clone().lerp(Mh, 0.5); camMove(studio, c.clone().add(V(-0.6, 0.0, 7.4)), c.clone().add(V(-0.5, 0.0, 6.4)), c.clone().add(V(-0.3, -1.25, 0)), c.clone().add(V(-0.3, -1.2, 0)), 38, u, { ease: (x) => x }); },   /* two-shot: BOTH heads in frame */
    stay: () => camMove(studio, Mh.clone().add(V(0.15, -0.05, 1.45)), Mh.clone().add(V(0.12, -0.05, 1.25)), Mh.clone().add(V(0, -0.1, 0)), Mh.clone().add(V(0, -0.1, 0)), 30, u, { roll0: 0, roll1: -3 }),
    smiling: () => { const c = N.clone().lerp(Mh, 0.5); camMove(studio, c.clone().add(V(-1.3, 0.1, 5.8)), c.clone().add(V(-1.15, 0.08, 5.4)), c.clone().add(V(0, -0.55, 0)), c.clone().add(V(0, -0.5, 0)), 38, u); },   /* two-shot: BOTH heads in frame */
    brownies: () => { const c = N.clone().lerp(Mh, 0.5); camMove(studio, c.clone().add(V(-1.3, 0.1, 6.0)), c.clone().add(V(-1.15, 0.08, 5.6)), c.clone().add(V(0, -0.55, 0)), c.clone().add(V(0, -0.5, 0)), 38, u); },   /* two-shot: BOTH heads in frame */
    call: () => camMove(studio, N.clone().add(V(0.9, 0.1, -2.9)), N.clone().add(V(0.8, 0.1, -2.6)), N.clone().add(V(0, -0.5, 0)), N.clone().add(V(0, -0.5, 0)), 36, u),
    mom1: () => camMove(studio, N.clone().add(V(0.8, 0.1, -2.7)), N.clone().add(V(0.7, 0.1, -2.4)), N.clone().add(V(0, -0.35, 0)), N.clone().add(V(0, -0.35, 0)), 32, u),
    mom2: () => camMove(studio, N.clone().add(V(0.6, 0.1, -2.6)), N.clone().add(V(0.5, 0.1, -2.3)), N.clone().add(V(0, -0.3, 0)), N.clone().add(V(0, -0.3, 0)), 30, u, { ease: (x) => x }),
    lookOver: () => { const d = Mh.clone().sub(N); d.y = 0; d.normalize(); const sd = V(d.z, 0, -d.x); camMove(studio, N.clone().addScaledVector(d, -1.4).addScaledVector(sd, 0.8).add(V(0, 0.35, 0)), N.clone().addScaledVector(d, -1.25).addScaledVector(sd, 0.75).add(V(0, 0.32, 0)), Mh.clone().add(V(0, -0.5, 0)), Mh.clone().add(V(0, -0.45, 0)), 34, u); studio.dofAmt = 0.4; },
    smile: () => camMove(studio, Mh.clone().add(V(2.2, 0.05, -0.6)), Mh.clone().add(V(1.9, 0.05, -0.5)), Mh.clone().add(V(0, -0.25, 0)), Mh.clone().add(V(0, -0.25, 0)), 32, u, { ease: (x) => x }),
    callback: () => camMove(studio, N.clone().add(V(0.7, 0.1, -2.5)), N.clone().add(V(0.6, 0.1, -2.2)), N.clone().add(V(0, -0.3, 0)), N.clone().add(V(0, -0.3, 0)), 30, u),
  };
  cam[sh.id]?.();
  if (['lower', 'smiling', 'brownies'].includes(sh.id)) motion(mia).lookAt(NH().lerp(studio.camera.position, 0.4));
  if (['call', 'mom1', 'mom2'].includes(sh.id) && t > S0('V12') - 0.35) motion(nick).lookAt(V(ROOM + 2, 3.9, -8).lerp(studio.camera.position, 0.3));

  X.loveScr = null; if (['why', 'because'].includes(sh.id)) { const c = NH().lerp(MH(), 0.75).add(V(0, 0.95, 0)).project(studio.camera); X.loveScr = [(c.x + 1) * 960, (1 - c.y) * 540, t - SH.why.t0]; }
  const fu = studio.final?.uniforms; let whip = 0;
  if (WHIPS.has(sh.id) && t - sh.t0 < 0.14) whip = (1 - (t - sh.t0) / 0.14) * 0.18;
  const nx = SHOTS[SHOTS.indexOf(sh) + 1]; if (nx && WHIPS.has(nx.id) && sh.t1 - t < 0.1) whip = -(1 - (sh.t1 - t) / 0.1) * 0.18;
  if (fu) { if (fu.uWhip) fu.uWhip.value = whip; if (fu.uGlitch) fu.uGlitch.value = sh.id === 'stay' ? 0.25 * Math.max(0, Math.sin(t * 30)) : 0; if (fu.uLid) fu.uLid.value = 0; fu.uFade.value = 0; fu.uRewind.value = 0; if (fu.uGrain) fu.uGrain.value = 0; }
  drawOverlay(X.ov, sh, t, sh.id === 'stay' || sh.id === 'lower' ? sk : 0);
  let txt = '', dlg = false; for (const l of TM.lines) for (const c of l.chunks) if (t >= c.start && t < c.end + 0.12) { txt = c.text; dlg = !!SPEAK[l.id]; }
  txt = txt.replace(/["“”]/g, '').trim(); X.cap.textContent = txt && dlg ? '“' + txt + '”' : txt;
  if (cut) for (const c of Object.values(cast)) motion(c).snapNext = true;
  if (!globalThis.__oldfmt) coverSplits(studio, sh, t, SPLITS, cast);   /* 2026-11-29: extra cuts = frontal face close-ups inside long holds (reference pace) */
  if (!globalThis.__oldfmt) applyBeats(t, BEATS, cast);   /* 2026-11-30: word-timed acting gestures (fx/beats.js) */
  if (!globalThis.__oldfmt) frameGuard(studio);   /* 2026-11-30: reference framing - no extras crowding/blocking the face, heads never cut at the top */
  if (!globalThis.__oldfmt) impactFx(studio, t, IMPACTS, cast);   /* 2026-11-30: impact frames + 2D emanata (fx/impact.js) */
  for (let k = 0; k < (a.warm || 1); k++) studio.render(k ? 0 : dt);
}

export function checkInfo(t) { if (!X) return {}; return { speaker: null, hands: { entries: () => [...X.hands.entries()] } }; }
