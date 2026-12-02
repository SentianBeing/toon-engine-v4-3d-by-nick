// PART 6 - s83 "What If You Wished Your Crush Was Obsessed With You?"  (2026-11-29)
// Sharpie -> dance practice -> the corkboard -> the men's room -> the library stare -> the gossip page -> Theo's text.
// Rules (memory): reference framing, hands ON things, busy extras, Nick's lidded eyes, Mia's creepy = g_yanStare (no ring eyes),
// subtle engine motes, held looks, checker before stills.
import * as THREE from 'three';
import { buildBeats, applyBeats } from '../fx/beats.js';
import { buildImpacts, impactFx } from '../fx/impact.js';
import { coverSplits, frameGuard } from '../fx/coverage.js';
import TM from './yandere_p6_timing.js';
import { buildDanceStudio, buildMensRoom, buildLibrary, LIB, buildBoardWall } from '../env/yandere_p6_sets.js';
import { buildWBCampus } from '../env/westbrook_rooms.js';
import { buildNickRoom, BED } from '../env/yandere_p3_sets.js';
import { bakeNickRoom, bakePending } from '../fx/baked.js';
import { Extras } from '../env/extras.js';
import { motion, ACT } from '../motion.js';
import { POSES } from '../rig.js';
import { makeSky, sunLight } from '../env/outdoor.js';
import { reach } from '../ik.js';
import { PhoneHold } from '../characters/phonehold.js';
import { fidget, spot as SPOT, side as sideOf, fwd as fwdOf, both, holdPoint, reachable } from '../acting.js';
import { toonMat, toonMesh } from '../toon.js';

const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
const PI = Math.PI, clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const sm = (x) => { x = clamp(x); return x * x * (3 - 2 * x); };
const accel = (u) => 0.62 * u + 0.38 * u * u;
const LN = Object.fromEntries(TM.lines.map((l) => [l.id, l]));
const norm = (s) => s.toLowerCase().replace(/[^a-z0-9']/g, '');
function W(id, w, n = 0) { const l = LN[id]; let k = 0; for (const x of l.words) if (norm(x.w).startsWith(norm(w))) { if (k++ === n) return x.s; } return l.start; }
const S0 = (id) => LN[id].start, E0 = (id) => LN[id].end;
export const TOTAL = TM.duration;
const SPEAK = { U06: 'nick', U07: 'mia', U08: 'nick', U14: 'theo', U15: 'nick', U16: 'theo', U17: 'nick' };
const BEATS = buildBeats(TM, SPEAK); const IMPACTS = buildImpacts(TM, SPEAK);

const DANCE = 0, BOARD = 60, MENS = 120, LIBR = 180, CAMP = 260, ROOM = 360;
const SHOTS = [
  ['sharpie', 0, 'dance'], ['otherArm', W('U01', 'Then') - 0.1, 'dance'], ['forehead', W('U01', 'Then', 1) - 0.1, 'dance'], ['practice', S0('U02') - 0.1, 'dance'],
  ['teamLook', S0('U03') - 0.1, 'dance'], ['nickDoor', W('U03', 'Like') - 0.1, 'dance'],
  ['board1', S0('U04') - 0.15, 'board'], ['board2', W('U04', 'Then') - 0.1, 'board'], ['board3', W('U04', 'Then', 1) - 0.1, 'board'],
  ['follow', S0('U05') - 0.1, 'mens'], ['cantBe', S0('U06') - 0.1, 'mens'], ['illWait', S0('U07') - 0.1, 'mens'], ['either', S0('U08') - 0.1, 'mens'], ['waited', S0('U09') - 0.1, 'mens'],
  ['guy', S0('U10') - 0.1, 'mens'], ['transfer', W('U10', 'He', 1) - 0.1, 'mens'],
  ['library', S0('U11') - 0.15, 'lib'], ['behind', S0('U12') - 0.1, 'lib'], ['time', S0('U13') - 0.1, 'lib'], ['stillThere', S0('U14') - 0.1, 'lib'], ['yeah', S0('U15') - 0.1, 'lib'],
  ['blinking', S0('U16') - 0.1, 'lib'], ['no', S0('U17') - 0.1, 'lib'], ['grab', S0('U18') - 0.1, 'lib'], ['building', W('U18', 'A', 1) - 0.1, 'camp'],
  ['gossip', S0('U19') - 0.15, 'night'], ['theoText', S0('U22') - 0.1, 'night'],
].map(([id, t0, loc]) => ({ id, t0: Math.max(0, t0), loc }));
SHOTS.forEach((s, i) => { s.t1 = i + 1 < SHOTS.length ? SHOTS[i + 1].t0 : TOTAL; });
const SPLITS = { otherArm: [[0, 'miaD', { ang: -0.45, dist: 3.4 }]], sharpie: [[0, 'miaD', { ang: 0.45, dist: 3.4 }]], behind: [[0.4, 'theo'], [0.75, 'theo', { ang: -0.45, dist: 3.0 }]], time: [[0.5, 'theo', { ang: -0.25 }]], building: [[0.5, 'theo']] };   // coverage splits (fx/coverage.js)
export const SHOT_LIST = SHOTS;
const SH = Object.fromEntries(SHOTS.map((s) => [s.id, s]));
const WHIPS = new Set(['board1', 'follow', 'library', 'gossip']);

const MIA = { hair: 'goldCurls', hoops: '#f2b630', outfit: 'blouseCardi', collarBow: '#e0306e', skirtLen: 0.5,
  colors: { hair: '#ffd23a', hairDark: '#e0961a', hairLight: '#fff6b8', hairLine: '#b4680e', top: '#fbf6f2', outer: '#f4a6c6', skirt: '#4a2a5a', pants: '#4a2a5a', accent: '#ffffff', shoe: '#2a1a2e' },
  face: { sultry: 0.62, colorIris: true, irisDark: '#5a1a7a', irisLight: '#e070d8' } };
const MIA_DANCE = { ...MIA, id: 'miaD', outfit: 'teeSkirt', collarBow: null, colors: { ...MIA.colors, top: '#f4a6c6', skirt: '#2a2236', pants: '#2a2236', shoe: '#f4f4f6' } };   // practice clothes: short sleeves (her arms show)
const TEAM = (hair, hairC, top) => ({ hair, outfit: 'teeSkirt', colors: { hair: hairC, top, skirt: '#2a2236', pants: '#2a2236', shoe: '#f4f4f6' } });

// ------------------------------------------------------------------ helpers
let X = null;
function head(ch) { ch.root.updateMatrixWorld(true); return ch.J.head.localToWorld(V(0, ch.p.headR * 0.92, 0)); }
function standAt(ch, x, z, ry, y = 0) { ch.rootY = y; ch.root.position.set(x, y, z); ch.root.rotation.set(0, ry, 0); }
function sitAt(ch, x, z, ry, seat) { const Lg = ch.p.thigh + ch.p.shin + ch.p.ankleH; ch.rootY = seat - Lg; ch.root.position.set(x, ch.rootY, z); ch.root.rotation.set(0, ry, 0); }
const jw = (ch, j, off = [0, 0, 0]) => { ch.root.updateMatrixWorld(true); return ch.J[j].localToWorld(new THREE.Vector3(...off)); };
const RELAX = { ...ACT.stand, ...ACT.relaxed };
const IKP = new Map();
function handsTo(ch, base, targets) {
  const prev = IKP.get(ch), pose = { ...base }, ex = motion(ch).extra;
  if (ex) for (const k of ['spine', 'chest']) pose[k] = (base[k] || [0, 0, 0]).map((v, i) => v + ex[k][i]);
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
const face = (ch, e) => { if (X.expr[ch.root.uuid] !== e) { X.expr[ch.root.uuid] = e; ch.setExpression(e); } };
// the Sharpie "NICK" decals (forearms + forehead), written letter by letter
function sharpieTex(n) { const c = document.createElement('canvas'); c.width = 256; c.height = 96; const g = c.getContext('2d'); g.clearRect(0, 0, 256, 96); g.font = "800 72px 'Permanent Marker', 'Comic Sans MS', 'Fredoka', sans-serif"; g.fillStyle = '#16141c'; g.textBaseline = 'middle';
  g.fillText('NICK'.slice(0, n), 12, 50); if (n >= 4) { g.font = "700 46px 'Fredoka', sans-serif"; g.fillStyle = '#d8202a'; g.fillText('♡', 200, 50); } const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; }
function decal(parent, w, h) { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: -4 })); m.renderOrder = 5; m.userData.keepBasic = true; parent.add(m); m.visible = false; return m; }
const danceA = (st, beat) => { const ph = beat * PI * 2, sw = Math.sin(ph / 2), bo = Math.abs(Math.sin(ph / 2));
  const A = st === 0 ? { shoulder_L: [-40 - 25 * sw, 0, 20], elbow_L: [-90, 0, 0], shoulder_R: [-40 + 25 * sw, 0, -20], elbow_R: [-90, 0, 0] } : st === 1 ? { shoulder_L: [-150 + 12 * sw, 0, 30], elbow_L: [-20, 0, 0], shoulder_R: [-30, 0, -10], elbow_R: [-80, 0, 0] }
    : st === 2 ? { shoulder_L: [-30, 0, 12 + 10 * bo], elbow_L: [-70, 0, 0], shoulder_R: [-30, 0, -12 - 10 * bo], elbow_R: [-70, 0, 0] } : { shoulder_L: [-120 + 30 * bo, 0, 40], elbow_L: [-40, 0, 0], shoulder_R: [-120 + 30 * bo, 0, -40], elbow_R: [-40, 0, 0] };
  return { ...A, spine: [0, 8 * sw, 4 * sw], chest: [4 * bo, 0, -3 * sw], head: [-6 * bo + 3, 6 * Math.sin(ph / 4), 0], hip_L: [-12 * bo, 0, 0], hip_R: [-12 * bo, 0, 0], knee_L: [22 * bo, 0, 0], knee_R: [22 * bo, 0, 0] }; };

// ------------------------------------------------------------------ build
function build(studio) {
  studio.clear(); if (studio.bg) studio.bg.visible = false;
  const sets = { dance: buildDanceStudio(DANCE), board: buildBoardWall(BOARD), mens: buildMensRoom(MENS), lib: buildLibrary(LIBR), camp: buildWBCampus(CAMP, { school: 'WESTBROOK UNIVERSITY', motto: 'EST. 1891', hq: true }), room: bakeNickRoom(buildNickRoom(ROOM)) };
  for (const k in sets) { studio.scene.add(sets[k].root); sets[k].root.visible = false; }
  if (sets.room.duvet) sets.room.duvet.visible = false;
  const nick = studio.add('mc2NoHat', { id: 'nick' }), mia = studio.add('girl', { id: 'mia', ...MIA }), miaD = studio.add('girl', MIA_DANCE), theo = studio.add('theoS74', { id: 'theo' });
  const team = [studio.add('girl', { id: 't1', ...TEAM('ponytail', '#2a1e1a', '#e86aa0') }), studio.add('girl', { id: 't2', ...TEAM('bob', '#c8643a', '#7fd0e8') }), studio.add('girl', { id: 't3', ...TEAM('longStraight', '#1a1418', '#f2c94c') }), studio.add('girl', { id: 't4', ...TEAM('sideBun', '#6b4428', '#5ab08a') })];
  const guy = studio.add('tanner', { id: 'guy', hair: 'short', outfit: 'hoodie', colors: { hair: '#3a2420', top: '#5ab08a', pants: '#2b3350', shoe: '#f2f2f4' } });
  const cast = { nick, mia, miaD, theo, guy, t1: team[0], t2: team[1], t3: team[2], t4: team[3] };
  for (const c of Object.values(cast)) { c.anim = null; c.autoBlink = false; }
  // Sharpie decals on Mia (practice look): forearms + forehead, + the marker
  const R = miaD.p.headR, armR = (miaD.build?.armR || 0.1);
  const decL = decal(miaD.J.elbow_L, 0.3, 0.11), decR = decal(miaD.J.elbow_R, 0.3, 0.11), decF = decal(miaD.J.head, R * 0.9, R * 0.34);
  for (const [d, s] of [[decL, 1], [decR, -1]]) { d.position.set(0, -miaD.p.foreArm * 0.55, 0.19); d.rotation.set(0, 0, PI / 2); d.scale.setScalar(1.3); }
  decF.position.set(0, R * 1.13, R * 1.0); decF.rotation.x = -0.18;   /* just under the bangs, above the brows */
  const sharpie = toonMesh(new THREE.CylinderGeometry(0.03, 0.03, 0.26, 8), toonMat('#16141c'), { outlineScale: 0.4 }); miaD.J.wrist_R.add(sharpie); sharpie.position.set(0, -0.12, 0.06); sharpie.rotation.x = 1.2;
  const TX = [0, 1, 2, 3, 4].map(sharpieTex);
  // props: library books, Theo's stuff, phones
  const bookM = ['#8a2a2a', '#2a4a7a', '#2a6a4a', '#c8a050'];
  const books = []; for (let i = 0; i < 4; i++) { const b = toonMesh(new THREE.BoxGeometry(0.5, 0.12, 0.38), toonMat(bookM[i]), { outlineScale: 0.4 }); studio.scene.add(b); books.push(b); }
  const nickPhone = new PhoneHold(nick, { mode: 'text' });
  // background life
  const exL = new Extras(studio, { seed: 91, cast: Object.values(cast) });
  for (const [ti, list] of [[1, [[-2, -1], [0, -1], [2, 1], [-1, 1]]], [2, [[-1, -1], [1, 1], [0, 1]]], [3, [[-2, -1], [1, -1], [0, 1]]]]) { const [tx, tz] = LIB.tables[ti]; for (const [k, sd] of list) exL.diner([LIBR + tx + k * 1.35, tz + sd * 1.65], sd < 0 ? 0 : PI, { seat: LIB.seat, table: { y: LIB.top, out: 0.62 }, mode: k % 2 ? 'phone' : 'write' }); }
  exL.diner([LIBR + 2.2, 1.65], PI, { seat: LIB.seat, table: { y: LIB.top, out: 0.62 }, mode: 'write' });
  const exC = new Extras(studio, { seed: 92, cast: [theo] }); exC.walk([CAMP - 12, -1.5], [CAMP + 20, -1.5], { phase: 0.5, pair: true }); exC.group([CAMP - 7.5, 1.2], 2); exC.phone([CAMP + 9, 0.5], -0.4);
  // overlays + captions
  let ov = document.getElementById('yov'); if (!ov) { ov = document.createElement('canvas'); ov.id = 'yov'; document.body.appendChild(ov); }
  ov.width = 1920; ov.height = 1080; ov.style.cssText = 'position:fixed;inset:0;width:100vw;height:100vh;z-index:150;pointer-events:none';
  let cap = document.getElementById('cap'); if (!cap) { cap = document.createElement('div'); cap.id = 'cap'; document.body.appendChild(cap); }
  cap.style.cssText = 'position:fixed;left:0;right:0;bottom:7%;text-align:center;z-index:200;font:700 5.2vh Fredoka,sans-serif;color:#fff;-webkit-text-stroke:0.9vh #11142a;paint-order:stroke fill;letter-spacing:0.02em';
  const L0 = { amb: studio.ambient.intensity, ambC: studio.ambient.color.clone(), hemi: studio.hemi?.intensity, hemiC: studio.hemi?.color.clone(), hemiG: studio.hemi?.groundColor.clone(), key: studio.dusk?.key.intensity, keyC: studio.dusk?.key.color.clone(), rim: studio.rim?.intensity, rimC: studio.rim?.color.clone() };
  const sky = makeSky(studio, 'day'); sky.group.visible = false; studio.scene.fog = null; studio.sunDir = null;
  X = { sky, skyMode: null, studio, sets, cast, team, decL, decR, decF, sharpie, TX, books, nickPhone, exL, exC, ov, cap, L0, hands: new Map(), last: 0, expr: {} };
}

function setLight(studio, loc) {
  const L = X.L0;
  studio.ambient.intensity = L.amb; studio.ambient.color.copy(L.ambC);
  if (studio.hemi) { studio.hemi.intensity = L.hemi; studio.hemi.color.copy(L.hemiC); studio.hemi.groundColor.copy(L.hemiG); }
  if (studio.dusk) { studio.dusk.key.intensity = L.key; studio.dusk.key.color.copy(L.keyC); }
  if (studio.rim) { studio.rim.intensity = L.rim; studio.rim.color.copy(L.rimC); }
  if (loc === 'board') { studio.ambient.color.set('#8a7aa8'); studio.ambient.intensity = L.amb * 0.5; if (studio.dusk) { studio.dusk.key.color.set('#ffc88a'); studio.dusk.key.intensity = L.key * 0.6; } }
  else if (loc === 'mens') { studio.ambient.color.set('#e0eef4'); if (studio.dusk) studio.dusk.key.color.set('#f4fbff'); }
  else if (loc === 'lib') { studio.ambient.color.set('#e8dcc8'); studio.ambient.intensity = L.amb * 0.85; if (studio.dusk) studio.dusk.key.color.set('#ffe6c0'); if (studio.rim) studio.rim.color.set('#ffd8a0'); }
  else if (loc === 'night') { studio.ambient.color.set('#3a4478'); studio.ambient.intensity = L.amb * 0.3; if (studio.hemi) { studio.hemi.color.set('#36447e'); studio.hemi.groundColor.set('#06050c'); studio.hemi.intensity = (L.hemi || 0.5) * 0.3; } if (studio.dusk) { studio.dusk.key.color.set('#9ab0ff'); studio.dusk.key.intensity = L.key * 0.25; } }
}

// ------------------------------------------------------------------ overlays
const FONT = "'Fredoka', sans-serif";
function phoneChat(g, t, items, { x = 1180, y = 110, w = 560, h = 860, name = 'Theo 🧢' } = {}) {
  const rr = (X0, Y0, W0, H0, r, f) => { g.beginPath(); g.roundRect(X0, Y0, W0, H0, r); g.fillStyle = f; g.fill(); };
  rr(x - 12, y - 12, w + 24, h + 24, 64, '#14162a'); rr(x, y, w, h, 54, '#f4f6fb'); rr(x, y, w, 120, 54, '#ffffff');
  g.fillStyle = '#5ab08a'; g.beginPath(); g.arc(x + 70, y + 62, 34, 0, 7); g.fill(); g.fillStyle = '#1b2142'; g.font = `700 36px ${FONT}`; g.textAlign = 'left'; g.fillText(name, x + 120, y + 74);
  let by = y + 180; g.fillStyle = '#8a90a8'; g.font = `600 22px ${FONT}`; g.textAlign = 'center'; g.fillText('11:58 PM', x + w / 2, by - 20); g.textAlign = 'left';
  for (const it of items) { const k = (t - it.at) / 0.22; if (k < 0) continue; const s = Math.min(1, 1 - Math.pow(1 - Math.min(1, k), 3) + Math.sin(Math.min(1, k) * PI) * 0.15);
    g.font = `600 30px ${FONT}`; const lines = []; let line = ''; for (const wd of it.text.split(' ')) { if (g.measureText(line + wd).width > w - 140) { lines.push(line.trim()); line = ''; } line += wd + ' '; } lines.push(line.trim());
    const bw = Math.max(...lines.map((l) => g.measureText(l).width)) + 48, bh = 30 + lines.length * 40;
    g.save(); g.translate(x + 36, by); g.scale(s, s); rr(0, 0, bw, bh, 28, '#ffffff'); g.fillStyle = '#1b2142'; lines.forEach((l, i) => g.fillText(l, 24, 46 + i * 40)); g.restore(); by += bh + 22; }
}
function drawOverlay(ov, sh, t, studio) {
  const g = ov.getContext('2d'); g.clearRect(0, 0, ov.width, ov.height);
  if (sh.id === 'waited') { for (let i = 0; i < 4; i++) { const k = ((t - sh.t0) * 0.45 + i * 0.25) % 1; g.save(); g.globalAlpha = 0.85 * Math.sin(k * PI); g.fillStyle = '#ffffff'; g.strokeStyle = '#11142a'; g.lineWidth = 6; g.font = `700 ${56 + i * 6}px sans-serif`; const tx = 1060 + i * 60 + Math.sin(t * 2 + i) * 18, ty = 420 - k * 240; g.strokeText(i % 2 ? '♪' : '♫', tx, ty); g.fillText(i % 2 ? '♪' : '♫', tx, ty); g.restore(); } }
  if (sh.id === 'transfer') { const k = sm((t - sh.t0) / 0.3), st = sm((t - sh.t0 - 0.9) / 0.15); g.save(); g.translate(960, 560 + (1 - k) * 500); g.rotate(-0.04);
    g.fillStyle = '#fbf8ee'; g.fillRect(-300, -360, 600, 720); g.strokeStyle = '#c8c0a8'; g.lineWidth = 4; g.strokeRect(-300, -360, 600, 720); g.fillStyle = '#26304a'; g.textAlign = 'center'; g.font = `800 46px ${FONT}`; g.fillText('TRANSFER REQUEST', 0, -270);
    g.font = `500 30px ${FONT}`; g.textAlign = 'left'; ['Westbrook University  →  ANY OTHER', 'school. literally any.', '', 'Reason:', '"the bathroom."'].forEach((l, i) => g.fillText(l, -250, -180 + i * 52));
    if (st > 0) { g.save(); g.translate(120, 200); g.rotate(-0.25); g.scale(1.6 - 0.6 * st, 1.6 - 0.6 * st); g.globalAlpha = st; g.strokeStyle = '#2a9a5a'; g.lineWidth = 10; g.strokeRect(-170, -60, 340, 120); g.fillStyle = '#2a9a5a'; g.font = `900 64px ${FONT}`; g.textAlign = 'center'; g.fillText('APPROVED', 0, 22); g.restore(); } g.restore(); }
  if (sh.id === 'time') { const lab = t < W('U13', 'Five') ? '1 MINUTE LATER' : t < W('U13', 'Ten') ? '5 MINUTES LATER' : '10 MINUTES LATER'; g.save(); g.fillStyle = 'rgba(17,20,42,0.75)'; g.fillRect(70, 70, 560, 90); g.fillStyle = '#ffffff'; g.font = `800 52px ${FONT}`; g.fillText(lab, 96, 134); g.restore(); }
  if (sh.id === 'gossip') {
    const k = sm((t - sh.t0) / 0.45), sy = (1 - k) * 700, PH = { x: 650, y: 40, w: 620, h: 1000 }, PHOTO = { x: 670, y: 250, w: 580, h: 420 }, rr = (x0, y0, w0, h0, r, f) => { g.beginPath(); g.roundRect(x0, y0 + sy, w0, h0, r); g.fillStyle = f; g.fill(); };
    g.fillStyle = `rgba(8,8,18,${0.86 * k})`; g.fillRect(0, 0, 1920, 1080);
    rr(PH.x - 14, PH.y - 14, PH.w + 28, PH.h + 28, 70, '#05060c'); rr(PH.x, PH.y, PH.w, PH.h, 58, '#101218');
    g.fillStyle = '#9aa0b4'; g.font = `600 24px ${FONT}`; g.textAlign = 'left'; g.fillText('11:41 PM', PH.x + 46, PH.y + 54 + sy);
    g.beginPath(); g.arc(PH.x + 62, PH.y + 140 + sy, 34, 0, 7); g.fillStyle = '#e0306e'; g.fill(); g.fillStyle = '#fff'; g.font = `800 30px ${FONT}`; g.textAlign = 'center'; g.fillText('WU', PH.x + 62, PH.y + 151 + sy);
    g.textAlign = 'left'; g.fillStyle = '#ffffff'; g.font = `700 30px ${FONT}`; g.fillText('westbrook.gossip', PH.x + 112, PH.y + 134 + sy); g.fillStyle = '#9aa0b4'; g.font = `500 22px ${FONT}`; g.fillText('Westbrook University · 1h', PH.x + 112, PH.y + 164 + sy);
    g.save(); g.globalCompositeOperation = 'destination-out'; g.beginPath(); g.roundRect(PHOTO.x, PHOTO.y + sy, PHOTO.w, PHOTO.h, 10); g.fill(); g.restore();
    const by = PHOTO.y + PHOTO.h + sy, likes = Math.round(4000 * sm((t - W('U21', 'Four') + 0.2) / 1.2)) + Math.min(12, Math.max(0, Math.floor((t - W('U21', 'Four')) * 3)));
    g.fillStyle = '#ffffff'; g.font = `500 40px ${FONT}`; g.fillText('♡   💬   ➤', PH.x + 40, by + 62);
    g.font = `700 26px ${FONT}`; g.fillText(`${likes.toLocaleString()} likes`, PH.x + 40, by + 108);
    g.font = `600 28px ${FONT}`; g.fillText('westbrook.gossip', PH.x + 40, by + 152); g.font = `500 27px ${FONT}`; g.fillStyle = '#e8eaf2'; g.fillText('ok is anyone else kinda', PH.x + 280, by + 152); g.fillText('scared of mia now?? 😶', PH.x + 40, by + 190);
    g.fillStyle = '#6a7088'; g.font = `500 24px ${FONT}`; g.fillText('No comments yet.', PH.x + 40, by + 240);
  }
  if (sh.id === 'theoText') phoneChat(g, t, [{ text: 'bro.', at: W('U23', 'bro') }, { text: 'she definitely has a boyfriend.', at: W('U23', 'she') }, { text: "and it's you.", at: W('U23', 'and') }, { text: "and i'm scared for you.", at: W('U23', 'and', 1) }]);
}

// ------------------------------------------------------------------ per frame
const T_GUY = S0('U10');
export default async function (studio, a = {}) {
  const t = a.t || 0;
  if (!X || (a.frame === 0 && X.last > t)) build(studio); await bakePending();
  const dt = Math.max(0, Math.min(0.1, t - X.last)) || 1 / 24; X.last = t;
  const { sets, cast } = X, { nick, mia, miaD, theo, guy } = cast;
  const sh = SHOTS.find((s) => t < s.t1) || SHOTS[SHOTS.length - 1], u = clamp((t - sh.t0) / (sh.t1 - sh.t0)), loc = sh.loc;
  const setOf = { dance: 'dance', board: 'board', mens: 'mens', lib: 'lib', camp: 'camp', night: 'room' }[loc];
  const cut = X.lastShot !== sh.id; X.lastShot = sh.id; if (cut) IKP.clear();
  X.hands.clear(); studio.dofAmt = 0;
  for (const k in sets) sets[k].root.visible = k === setOf || (sh.id === 'gossip' && k === 'lib');
  const skyMode = loc === 'camp' ? 'day' : null;
  if (skyMode !== X.skyMode) { X.skyMode = skyMode; if (skyMode) { X.sky.set(skyMode); X.sky.group.visible = true; } else { X.sky.group.visible = false; studio.scene.fog = null; studio.sunDir = null; } }
  setLight(studio, loc === 'night' && sh.id === 'gossip' ? 'lib' : loc); if (X.skyMode) sunLight(studio, 'day');
  for (const c of Object.values(cast)) { c.root.visible = false; c.lipSync = null; const m = motion(c); m.talk(0); m.listen(0); m.walk(0); m.lookAt(null); m.handsFree = false; m.holding = {}; m.postReach = null; }
  for (const p of X.exL.people) p.forceHidden = !(loc === 'lib' || sh.id === 'gossip'); for (const p of X.exC.people) p.forceHidden = loc !== 'camp';
  X.sharpie.visible = false; for (const b of X.books) b.visible = false; X.nickPhone.visible = false;
  let speaker = null; for (const id in SPEAK) if (t >= S0(id) && t < E0(id)) speaker = SPEAK[id];
  const talk = (who, ch) => { if (speaker === who) { ch.lipSync = TM.envelope[Math.round(t * 24)] || 0; motion(ch).talk(0.5); } else if (speaker) motion(ch).listen(0.5); };
  const show = (...cs) => cs.forEach((c) => { c.root.visible = true; });
  const NH = () => head(nick), MH = () => head(mia), DH = () => head(miaD), TH = () => head(theo);

  // ================================================================ DANCE STUDIO
  // Sharpie letters: left forearm while "on her arm", right on "other arm", forehead on "forehead"
  const letters = (t0) => Math.max(0, Math.min(4, Math.floor((t - t0) / 0.28)));
  const nL = letters(W('U01', 'arm') - 0.2), nR = letters(W('U01', 'other') - 0.1), nF = letters(W('U01', 'forehead') - 0.15);
  for (const [d, n] of [[X.decL, nL], [X.decR, nR], [X.decF, nF]]) { d.visible = n > 0; if (n > 0 && d.material.map !== X.TX[n]) { d.material.map = X.TX[n]; d.material.needsUpdate = true; } }
  if (loc === 'dance') {
    const team = X.team, spots = [[-3.2, -4.0], [3.2, -4.0], [-1.6, -1.8], [1.6, -1.8]];
    const writing = ['sharpie', 'otherArm', 'forehead'].includes(sh.id);
    if (writing) {   // sitting on the bench at the back, writing on herself, totally serious
      show(miaD); sitAt(miaD, DANCE + 0.3, 8.2, PI, 0.95); X.sharpie.visible = true;
      const base = { ...POSES.sit, spine: [8, 0, 0], head: [6, 0, 0] };
      const armL = jw(miaD, 'elbow_L', [0, -miaD.p.foreArm * 0.5, 0.1]), armR = jw(miaD, 'elbow_R', [0, -miaD.p.foreArm * 0.5, 0.1]);
      const scrib = (p) => p.clone().add(V(Math.sin(t * 14) * 0.05, 0.08, Math.cos(t * 11) * 0.03));
      const hold = (sd) => jw(miaD, 'chest', [(sd === 'L' ? 1 : -1) * 0.16, -0.32, miaD.p.shoulderX * 1.2 + 0.5]);   /* forearm across her lap-front, like a page she writes on */   /* forearm raised in front of her face */
      if (sh.id === 'sharpie') handsTo(miaD, base, { L: hold('L'), R: scrib(armL) });
      else if (sh.id === 'otherArm') handsTo(miaD, base, { R: hold('R'), L: scrib(armR) });
      else handsTo(miaD, { ...base, head: [16, 0, 0], spine: [10, 0, 0] }, { R: (() => { const sh = jw(miaD, 'shoulder_R'), L = miaD.p.upperArm + miaD.p.foreArm; return sh.add(V(0, L * 0.72, 0)).addScaledVector(fwdOf(miaD), L * 0.55).addScaledVector(sideOf(miaD, 'R'), -0.08); })(), L: SPOT.hang(miaD, 'L') });   /* raised up in front of her forehead (within her arm's reach); the marker tip meets the forehead */   /* head dips down to meet the marker */
      if (sh.id === 'otherArm') { miaD.J.wrist_L.add(X.sharpie); } else { miaD.J.wrist_R.add(X.sharpie); }
      face(miaD, 'g_sweet'); motion(miaD).lookAt(sh.id === 'forehead' ? DH().addScaledVector(fwdOf(miaD), 3).add(V(0, 0.3, 0)) : sh.id === 'sharpie' ? armL : armR);
    } else {   // practice: the team + Mia (front centre) dance to the count; on "looked at you" everyone stops and turns to the door
      show(miaD, ...team); show(nick);
      const beat = t * 118 / 60, stop = sm((t - W('U03', 'looked') + 0.2) / 0.5);
      standAt(miaD, DANCE, -5.6, PI); motion(miaD).pose(danceA(3, beat)); face(miaD, 'g_happy'); motion(miaD).lookAt(V(DANCE, 3, -9));
      team.forEach((g2, i) => { standAt(g2, DANCE + spots[i][0], spots[i][1], PI + stop * (i % 2 ? 1.6 : 2.2)); const A = danceA(i % 4, beat + i * 0.13); motion(g2).pose(stop > 0.5 ? RELAX : A); if (stop > 0.5) handsTo(g2, RELAX, { L: SPOT.hip(g2, 'L'), R: SPOT.hang(g2, 'R') });
        motion(g2).lookAt(stop > 0.2 ? NH() : head(miaD)); face(g2, stop > 0.3 ? 'g_skeptical' : 'g_happy'); });
      standAt(nick, DANCE + 9.8, 5.5, -PI / 2 - 0.4); const wave = sh.id === 'nickDoor' && t > W('U03', 'weird') - 0.5;
      handsTo(nick, RELAX, { R: wave ? SPOT.wave(nick, 'R', t * 6, 0.12) : SPOT.hang(nick, 'R'), L: SPOT.hang(nick, 'L') });
      face(nick, stop > 0.3 ? 'm_lidNervous' : 'm_lidNeutral'); motion(nick).lookAt(stop > 0.2 ? head(team[2]) : DH());
    }
  }

  // ================================================================ THE CORKBOARD
  // (no characters: slow pans across the pinned sheets, then pull back to reveal the red string)

  // ================================================================ MEN'S ROOM
  if (loc === 'mens') {
    const M = sets.mens, SF = M.stallFront, IN = M.stallIn;
    const doorK = sh.id === 'either' ? 0.75 : sh.id === 'waited' || sh.id === 'guy' || sh.id === 'transfer' ? 0 : sh.id === 'cantBe' || sh.id === 'illWait' ? 0.9 : 0.9;
    M.setStallDoor(doorK);
    M.setEntry(sh.id === 'follow' ? sm((t - sh.t0) / 0.4) * (1 - sm((t - sh.t0 - 2.0) / 0.5)) : sh.id === 'guy' ? sm((t - T_GUY - 0.2) / 0.3) * (1 - sm((t - T_GUY - 1.4) / 0.4)) + sm((t - T_GUY - 2.6) / 0.3) * (1 - sm((t - T_GUY - 3.6) / 0.4)) : 0);
    if (sh.id === 'follow') {   // he walks in toward the stalls; she slips in right behind him
      show(nick, mia); const k = clamp((t - sh.t0) / 2.6);
      const pN = M.entry.clone().lerp(SF.clone().add(V(0.3, 0, 0.4)), k), pM = M.entry.clone().add(V(0.6, 0, 0)).lerp(SF.clone().add(V(1.3, 0, 2.2)), clamp((t - sh.t0 - 0.8) / 2.4));
      standAt(nick, pN.x, pN.z, Math.atan2(SF.x - M.entry.x, SF.z - M.entry.z)); standAt(mia, pM.x, pM.z, Math.atan2(SF.x - M.entry.x, SF.z - M.entry.z)); if (k < 1) motion(nick).walk(1.1); if (t - sh.t0 > 0.5 && t - sh.t0 < 3.1) motion(mia).walk(1.0);
      handsTo(nick, RELAX, { L: SPOT.hang(nick, 'L'), R: SPOT.hang(nick, 'R') }); handsTo(mia, RELAX, { L: SPOT.chest(mia, 'L'), R: SPOT.hang(mia, 'R') });
      face(nick, 'm_lidNeutral'); face(mia, 'g_sweet'); motion(mia).lookAt(NH());
    } else if (['cantBe', 'illWait'].includes(sh.id)) {   // he spins round at the stall door - SHE'S RIGHT THERE
      show(nick, mia); standAt(nick, SF.x + 0.3, SF.z + 0.4, PI * 0.15); standAt(mia, SF.x + 1.3, SF.z + 2.2, PI + 0.4);
      handsTo(nick, RELAX, { L: SPOT.hang(nick, 'L'), R: sh.id === 'cantBe' ? jw(nick, 'chest', [-0.32, 0.15, nick.p.shoulderX * 1.25 + 0.35]) : SPOT.hang(nick, 'R') });
      handsTo(mia, RELAX, { L: SPOT.chest(mia, 'L'), R: SPOT.chest(mia, 'R') });
      talk('nick', nick); talk('mia', mia); face(nick, 'm_lidNervous'); face(mia, speaker === 'mia' ? 'g_talk' : 'g_sweet'); motion(nick).lookAt(MH()); motion(mia).lookAt(NH());
    } else if (sh.id === 'either') {   // from inside the stall, door half open, exasperated
      show(nick, mia); standAt(nick, IN.x + 0.85, IN.z + 1.0, 0.35); standAt(mia, SF.x + 0.8, SF.z + 1.9, PI + 0.3);   /* leaning out at the door gap */
      handsTo(nick, RELAX, { L: V(SF.x + 1.42, 2.5, SF.z - 0.75), R: SPOT.hang(nick, 'R') });   /* the near hand on the door edge */   // hand on the stall door edge
      handsTo(mia, RELAX, { L: SPOT.chest(mia, 'L'), R: SPOT.chest(mia, 'R') });
      talk('nick', nick); face(nick, 'm_lidFlat'); face(mia, 'g_sweet'); motion(nick).lookAt(MH()); motion(mia).lookAt(NH());
    } else {   // she waits right outside the closed stall, humming, swaying; a guy walks in ... and straight back out
      show(mia); standAt(mia, SF.x + 0.15, SF.z + 1.9, PI + Math.sin(t * 1.6) * 0.08);   /* a step back from the door */ const sway = Math.sin(t * 2.2);
      handsTo(mia, { ...RELAX, spine: [0, 0, sway * 3], head: [0, 0, sway * 8] }, { L: SPOT.chest(mia, 'L'), R: SPOT.chest(mia, 'R') });
      face(mia, 'g_wish'); mia.lipSync = 0.12 + Math.max(0, Math.sin(t * 5)) * 0.12; motion(mia).lookAt(V(SF.x, 3.2, SF.z - 0.5));
      if (sh.id === 'guy' || sh.id === 'transfer') {
        const k = t - T_GUY, inK = sm(k / 1.4), outK = sm((k - 2.4) / 1.3), stop = k > 1.4 && k < 2.4;
        const p0 = M.entry.clone(), p1 = M.entry.clone().add(V(-2.4, 0, -1.8)), p = p0.clone().lerp(p1, inK).lerp(p0.clone().add(V(0, 0, 0.6)), outK);
        show(guy); const turning = k > 1.9 ? sm((k - 1.9) / 0.4) : 0; standAt(guy, p.x, p.z, Math.atan2(p1.x - p0.x, p1.z - p0.z) + turning * PI); if (!stop) motion(guy).walk(1.1);
        handsTo(guy, RELAX, { L: SPOT.hang(guy, 'L'), R: SPOT.hang(guy, 'R') }); face(guy, k > 1.3 ? 'm_awkward' : 'm_neutral'); motion(guy).lookAt(k > 1.2 && k < 2.2 ? MH() : null);
        guy.root.visible = k < 3.7;
      }
    }
  }

  // ================================================================ LIBRARY
  if (loc === 'lib' || sh.id === 'gossip') {
    const [tx, tz] = LIB.tables[0], seatX = LIBR + tx - 1.4;
    const nickArrives = sh.id === 'library';
    show(theo, mia, nick);
    sitAt(theo, seatX, tz - 1.65, 0, LIB.seat);
    if (nickArrives) { const k = clamp((t - sh.t0) / 2.4); standAt(nick, seatX + 3.5 - k * 3.5, tz + 2.9, -PI / 2 + k * (PI / 2 + 0.0) * 0 - 0.0); motion(nick).walk(k < 1 ? 1.0 : 0); nick.root.rotation.y = k < 1 ? -PI / 2 : PI; handsTo(nick, RELAX, { R: SPOT.hang(nick, 'R'), L: SPOT.hang(nick, 'L') }); X.books[3].visible = true; X.books[3].position.copy(SPOT.hang(nick, 'R')).add(V(0, 0.08, 0)); X.books[3].rotation.set(PI / 2, nick.root.rotation.y, 0);   /* books tucked in one hand at his side */ face(nick, k < 1 ? 'm_lidNeutral' : 'm_lidNervous'); motion(nick).lookAt(TH()); }
    else { sitAt(nick, seatX, tz + 1.65, PI, LIB.seat); handsTo(nick, { ...POSES.sit, spine: [6, 0, 0] }, { L: onDesk(nick, 'L', LIB.top), R: onDesk(nick, 'R', LIB.top) }); X.books[2].visible = true; X.books[2].position.copy(onDesk(nick, 'L', LIB.top, { wide: 0, dy: 0.06 })); }
    // Theo: reading, oblivious ... then he FEELS it: sweat, eyes darting, never turning round; then grabs everything and bolts
    const fleeing = sh.id === 'grab', fk = fleeing ? t - sh.t0 : 0;
    X.books[0].visible = X.books[1].visible = true;
    const bookC = onDesk(theo, 'L', LIB.top, { out: 0.55, wide: 0, dy: 0.06 });
    if (!fleeing) { X.books[0].position.copy(bookC); X.books[1].position.copy(bookC.clone().add(V(0.55, 0, 0.1))); handsTo(theo, { ...POSES.sit, spine: [10, 0, 0] }, both(theo, bookC.clone().add(V(0, 0.04, 0)), 0.26)); }
    else { const up = sm(fk / 0.5); if (fk < 0.9) { sitAt(theo, seatX, tz - 1.65 - up * 0.3, 0, LIB.seat + up * 0.5); } else { const k = fk - 0.9; standAt(theo, seatX - k * 3.2, tz - 2.4 - k * 0.4, -PI / 2 - 0.2);   /* away from her */ motion(theo).walk(2.6); }
      const hold = holdPoint(theo, 0.36, 0.3); X.books[0].position.copy(hold); X.books[1].position.copy(hold.clone().add(V(0, 0.13, 0))); handsTo(theo, RELAX, both(theo, hold, 0.2)); }
    const scared = ['stillThere', 'blinking', 'no', 'grab'].includes(sh.id) || (sh.id === 'time' && t > W('U13', 'Five'));
    talk('theo', theo); face(theo, fleeing ? 'm_scared' : scared ? (speaker === 'theo' ? 'm_scared' : 'm_worried') : sh.id === 'behind' || sh.id === 'time' ? 'm_awkward' : 'm_content');
    motion(theo).lookAt(scared ? NH() : bookC); if (scared && !fleeing) theo.root.rotation.y += Math.sin(t * 9) * 0.01;
    // Mia: standing right behind him. Not moving. Not blinking.
    standAt(mia, seatX + 0.75, tz - 3.0, -0.25);   /* just off his shoulder: visible over it, staring down at him */ handsTo(mia, RELAX, { L: SPOT.chest(mia, 'L'), R: SPOT.chest(mia, 'R') });
    face(mia, 'g_yanStare'); motion(mia).lookAt(TH()); mia.root.visible = sh.id !== 'library' || t > sh.t0 + 0.0;
    if (sh.id === 'library') mia.root.visible = false;
    talk('nick', nick); if (!nickArrives) { face(nick, speaker === 'nick' ? 'm_lidFlat' : 'm_lidNervous'); motion(nick).lookAt(['yeah', 'no'].includes(sh.id) ? TH() : MH()); }
    sets.lib.setClock(sh.id === 'time' ? (t < W('U13', 'Five') ? 1 : t < W('U13', 'Ten') ? 5 : 10) + (t - sh.t0) * 2 : 0);
    X.exL.update(t, dt);
  }

  // ================================================================ CAMPUS: Theo runs to a different BUILDING
  if (loc === 'camp') {
    show(theo); const k = t - sh.t0; standAt(theo, CAMP - 4 + k * 3.4, 6 - k * 0.8, PI / 2 + 0.25); motion(theo).walk(3.0);
    const hold = holdPoint(theo, 0.36, 0.3); X.books[0].visible = X.books[1].visible = true; X.books[0].position.copy(hold); X.books[1].position.copy(hold.clone().add(V(0, 0.13, 0)));
    handsTo(theo, RELAX, both(theo, hold, 0.2)); face(theo, 'm_scared'); X.exC.update(t, dt);
  }

  // ================================================================ NIGHT: Theo's text (his room)
  if (sh.id === 'theoText') {
    const Rm = sets.room; show(nick); sitAt(nick, ROOM + BED.x + 1.05, BED.z + 0.9, PI / 2 - 0.25, 0.74);
    motion(nick).pose({ ...POSES.sit, chest: [10, 0, 0], head: [10, 0, 0] }); X.nickPhone.visible = true; X.nickPhone.mode = 'text'; X.nickPhone.update(t, dt);
    face(nick, t > W('U23', 'scared') ? 'm_lidNervous' : 'm_lidNeutral');
    if (Rm.lamp) Rm.lamp.setOn(0); if (Rm.clock) Rm.clock.set('11:58'); Rm.update?.(t);
  }

  // ================================================================ CAMERAS
  const D = DH(), N = NH(), T = TH(), Mh = MH();
  const cam = {
    sharpie: () => { const a = jw(miaD, 'elbow_L', [0, -miaD.p.foreArm * 0.5, 0]); camMove(studio, a.clone().add(V(0.6, 1.0, -2.0)), a.clone().add(V(0.5, 0.95, -1.8)), a.clone().lerp(D, 0.4), a.clone().lerp(D, 0.4), 40, u); },   /* low, looking UP: her face over the arm + the marker */
    otherArm: () => { const a = jw(miaD, 'elbow_R', [0, -miaD.p.foreArm * 0.5, 0]); camMove(studio, a.clone().add(V(-0.6, 1.0, -2.0)), a.clone().add(V(-0.5, 0.95, -1.8)), a.clone().lerp(D, 0.4), a.clone().lerp(D, 0.4), 40, u); },
    forehead: () => camMove(studio, D.clone().add(V(0.4, 0.1, -2.6)), D.clone().add(V(0.35, 0.1, -2.3)), D.clone().add(V(0, -0.15, 0)), D.clone().add(V(0, -0.15, 0)), 32, u),
    practice: () => camMove(studio, V(DANCE + 2.2, 3.4, -8.3), V(DANCE + 1.6, 3.35, -8.1), V(DANCE, 2.5, -3.5), V(DANCE, 2.5, -3.3), 46, u),
    teamLook: () => camMove(studio, V(DANCE + 9.3, 3.7, 8.4), V(DANCE + 9.0, 3.65, 8.1), V(DANCE + 0.5, 2.6, -3.5), V(DANCE + 0.8, 2.6, -3.5), 34, u),
    nickDoor: () => camMove(studio, N.clone().add(V(-2.8, -0.1, -1.6)), N.clone().add(V(-2.5, -0.1, -1.45)), N.clone().add(V(0, -0.45, 0)), N.clone().add(V(0, -0.45, 0)), 34, u),
    board1: () => { const p = sets.board.s1; camMove(studio, p.clone().add(V(-0.3, -0.1, 2.6)), p.clone().add(V(-0.1, -0.1, 2.3)), p.clone().add(V(0, 0, 0)), p.clone().add(V(0.1, 0, 0)), 34, u); },
    board2: () => { const p = sets.board.s2; camMove(studio, p.clone().add(V(-0.4, 0, 2.5)), p.clone().add(V(0.1, 0, 2.4)), p.clone(), p.clone().add(V(0.2, 0, 0)), 34, u); },
    board3: () => { const p = sets.board.s3; camMove(studio, p.clone().add(V(-0.2, 0, 2.3)), V(BOARD, 4.6, 8.0), p.clone(), V(BOARD, 4.5, 0.3), 34, u, { ease: (x) => sm(x) }); },
    follow: () => camMove(studio, V(MENS - 3.4, 3.4, 0.6), V(MENS - 3.2, 3.35, 0.4), V(MENS + 2.0, 2.4, 1.5), V(MENS + 1.0, 2.4, -1.0), 40, u),
    cantBe: () => camMove(studio, N.clone().add(V(-0.7, -0.05, 2.8)), N.clone().add(V(-0.6, -0.05, 2.5)), N.clone().add(V(0, -0.4, 0)), N.clone().add(V(0, -0.4, 0)), 34, u),
    illWait: () => { const f = V(Math.sin(mia.root.rotation.y), 0, Math.cos(mia.root.rotation.y)), r = V(-f.z, 0, f.x); camMove(studio, Mh.clone().addScaledVector(f, 1.9).addScaledVector(r, 1.0).add(V(0, 0.1, 0)), Mh.clone().addScaledVector(f, 1.7).addScaledVector(r, 0.9).add(V(0, 0.1, 0)), Mh.clone().add(V(0, -0.35, 0)), Mh.clone().add(V(0, -0.35, 0)), 34, u); },   /* her 3/4 from the open room side */
    either: () => { const d = Mh.clone().sub(N); d.y = 0; d.normalize(); const sd = V(d.z, 0, -d.x); camMove(studio, Mh.clone().addScaledVector(d, 3.0).addScaledVector(sd, -2.3).add(V(0, 0.6, 0)), Mh.clone().addScaledVector(d, 2.8).addScaledVector(sd, -2.2).add(V(0, 0.58, 0)), N.clone().add(V(0, -0.4, 0)), N.clone().add(V(0, -0.4, 0)), 36, u); studio.dofAmt = 0.5; },   /* over her shoulder, wider: him peeking from the stall */
    waited: () => camMove(studio, V(MENS + 0.85, 3.05, sets.mens.stallFront.z + 0.15), V(MENS + 0.8, 3.02, sets.mens.stallFront.z + 0.25), Mh.clone().add(V(0, -0.45, 0)), Mh.clone().add(V(0, -0.45, 0)), 38, u),   /* her profile, humming at the stall */
    guy: () => camMove(studio, V(MENS - 3.0, 3.1, -1.2), V(MENS - 3.1, 3.1, -1.0), V(MENS + 2.8, 2.5, 3.6), V(MENS + 2.6, 2.5, 3.6), 40, u),
    transfer: () => camMove(studio, V(MENS - 3.0, 3.1, -1.0), V(MENS - 3.1, 3.1, -0.9), V(MENS + 3.4, 2.5, 4.2), V(MENS + 3.4, 2.5, 4.2), 40, u),
    library: () => camMove(studio, V(LIBR + 6.5, 4.2, 8.5), V(LIBR + 6.0, 4.1, 8.0), V(LIBR - 1.0, 2.2, 0), V(LIBR - 1.2, 2.2, 0), 42, u),
    behind: () => camMove(studio, V(LIBR - 1.3 + 2.4, 3.2, 4.0), V(LIBR - 1.3 + 2.1, 3.15, 3.7), T.clone().lerp(Mh, 0.5).add(V(0, -0.3, 0)), T.clone().lerp(Mh, 0.5).add(V(0, -0.3, 0)), 34, u),
    time: () => camMove(studio, T.clone().add(V(2.4, -0.15, 1.6)), T.clone().add(V(2.1, -0.15, 1.45)), T.clone().lerp(Mh, 0.35).add(V(0, -0.15, 0)), T.clone().lerp(Mh, 0.35).add(V(0, -0.15, 0)), 34, u, { ease: (x) => x }),
    stillThere: () => camMove(studio, T.clone().add(V(-1.1, 0.3, 2.6)), T.clone().add(V(-1.0, 0.28, 2.35)), T.clone().add(V(0, -0.2, 0)), T.clone().add(V(0, -0.2, 0)), 32, u),
    yeah: () => camMove(studio, N.clone().add(V(-1.0, 0.8, -2.6)), N.clone().add(V(-0.9, 0.75, -2.35)), N.clone().add(V(0, -0.4, 0)), N.clone().add(V(0, -0.4, 0)), 32, u),   /* over Theo's beanie, not into it */
    blinking: () => camMove(studio, T.clone().add(V(1.1, 0.3, 2.4)), T.clone().add(V(1.0, 0.28, 2.15)), T.clone().add(V(0, -0.2, 0)), T.clone().add(V(0, -0.2, 0)), 30, u),
    no: () => camMove(studio, N.clone().add(V(-1.0, 0.8, -2.5)), N.clone().add(V(-0.9, 0.75, -2.25)), N.clone().add(V(0, -0.4, 0)), N.clone().add(V(0, -0.4, 0)), 32, u),
    grab: () => camMove(studio, V(LIBR + 3.5, 3.4, 3.6), V(LIBR + 3.0, 3.35, 3.4), V(LIBR - 1.0, 2.3, -1.8), V(LIBR - 4.0, 2.3, -2.6), 40, u),
    building: () => { const p = theo.root.position; camMove(studio, V(p.x - 2, 3.2, 12), V(p.x + 1, 3.2, 11.5), V(p.x, 2.2, p.z), V(p.x + 1.5, 2.2, p.z), 42, u); },
    gossip: () => { const c = T.clone().lerp(Mh, 0.6); studio.setCamera({ pos: c.clone().add(V(3.0, 0.4, 4.2)).toArray(), target: c.clone().add(V(0, -0.2, 0)).toArray(), fov: 30, roll: 5 }); studio.dofAmt = 1.6; if (studio.dof) studio.dof.focus = 1.1; },
    theoText: () => { const H = N; camMove(studio, H.clone().add(V(2.5, 0.35, 1.3)), H.clone().add(V(2.25, 0.32, 1.15)), H.clone().add(V(0.6, -0.55, -0.6)), H.clone().add(V(0.6, -0.55, -0.6)), 38, u); },   /* front 3/4, framed left of the phone overlay */
  };
  cam[sh.id]?.();
  if (['stillThere', 'blinking', 'yeah', 'no', 'illWait', 'cantBe'].includes(sh.id)) studio.dofAmt = Math.max(studio.dofAmt, 0.4);

  X.exL.cull(studio.camera); X.exC.cull(studio.camera);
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

export function checkInfo(t) {
  if (!X) return {};
  let sp = null; for (const id in SPEAK) if (t >= S0(id) && t < E0(id)) sp = SPEAK[id];
  const sh = SHOTS.find((s) => t < s.t1);
  return { speaker: null, hands: { entries: () => [...X.hands.entries()] }, allow: sh?.id === 'sharpie' ? ['CROSSED miaD.R'] : sh?.id === 'otherArm' ? ['CROSSED miaD.L'] : [] };   // writing on her own other arm crosses the midline on purpose
}
