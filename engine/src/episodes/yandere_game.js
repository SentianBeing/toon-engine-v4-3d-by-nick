// MORNING PHOTOS (2026-12-01): the v9 'Cute Moments' morning-photos beat ONLY, old format, to attach after the study date.
// PART 5 "CUTE MOMENTS" (s87 v9, 2026-11-30): "And honestly? It was amazing." -> the study date (texting is a four, the pickup lines,
// the pillow fight, "you never once looked back", the hoodie) -> three questions (the dance-team tryout, she falls off the bed,
// "Last Tuesday. At 2:14 AM.", "Would you ever leave me?" ... "Good.") -> the morning photos (hundreds of him sleeping).
// All in Nick's room on a WIDER bed (user 2026-11-30), no duvet. Cute and warm until the night game; the unblinking "Good." and the
// photo roll are the only creepy beats. Reference grammar: a cut every ~2 s, every shot moves, faces front, word-timed acting.
// Render: node tools/render_scene.mjs src/episodes/yandere_cute.js <out.mp4> --sec 233.57 --fps 24 --look ref
import * as THREE from 'three';
import { buildBeats, applyBeats } from '../fx/beats.js';
import { buildImpacts, impactFx } from '../fx/impact.js';
import { frameGuard, coverSplits } from '../fx/coverage.js';
import { reachable } from '../acting.js';
import TM from './yandere_cute_timing.js';
import LK from './yandere_lucky_timing.js';   /* 2026-12-01 bridge line: "Mia. In your bedroom. You'd never felt so lucky..." */
import { buildNickRoom, BED } from '../env/yandere_p3_sets.js';
import { buildDanceStudio } from '../env/yandere_p6_sets.js';
import { motion, ACT } from '../motion.js';
import { POSES } from '../rig.js';
import { toonMat, toonMesh } from '../toon.js';
import { glowSprite } from '../env/sets.js';
import * as F from '../cam/framing.js';
import { reach } from '../ik.js';
import { PhoneHold } from '../characters/phonehold.js';

const IKP = new Map();
function handsTo(ch, base, targets) {
  const prev = IKP.get(ch), pose = { ...base };
  for (const sd of Object.keys(targets)) { if (prev?.['shoulder_' + sd]) { pose['shoulder_' + sd] = [...prev['shoulder_' + sd]]; pose['elbow_' + sd] = [...prev['elbow_' + sd]]; } }
  for (const [sd, tg0] of Object.entries(targets)) { const tg = reachable(ch, sd, tg0); reach(ch, sd, tg, pose, { iters: prev ? 45 : 220 }); }
  IKP.set(ch, pose); motion(ch).pose(pose); return pose;
}
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
const PI = Math.PI, clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const sm = (x) => { x = clamp(x); return x * x * (3 - 2 * x); };
const accel = (u) => 0.62 * u + 0.38 * u * u;
const LN = Object.fromEntries(TM.lines.map((l) => [l.id, l]));
const norm = (s) => s.toLowerCase().replace(/[^a-z0-9']/g, '');
function W(id, w, n = 0) { const l = LN[id]; let k = 0; for (const x of l.words) if (norm(x.w).startsWith(norm(w))) { if (k++ === n) return x.s; } return l.start; }
const S0 = (id) => LN[id].start, E0 = (id) => LN[id].end;
const OFF0 = TM.lines.find((l) => l.id === 'C37').start - 0.4, PRE = LK.duration, OFF = OFF0 - PRE;   /* THREE QUESTIONS GAME (C37-C70), opened by the 'lucky' bridge shot (PRE s) */
const LKS = (id) => LK.lines.find((l) => l.id === id).start;
export const TOTAL = TM.lines.find((l) => l.id === 'C70').end + 1.2 - OFF;
const SPEAK = {}; for (const l of TM.lines) { const v = { C05: 1, C07: 1, C09: 1, C11: 1, C13: 1, C15: 1, C18: 1, C20: 1, C30: 1, C36: 1, C38: 1, C40: 1, C43: 1, C45: 1, C47: 1, C54: 1, C56: 1, C59: 1, C61: 1, C63: 1, C68: 1, C70: 1, C74: 1, C76: 1, C87: 1, C89: 1 }[l.id] ? 'mia' : null;
  const n = ['C06', 'C10', 'C14', 'C17', 'C19', 'C24', 'C27', 'C29', 'C31', 'C34', 'C39', 'C42', 'C44', 'C46', 'C48', 'C50', 'C52', 'C58', 'C62', 'C65', 'C67', 'C73', 'C77', 'C83', 'C85'].includes(l.id) ? 'nick' : null; if (v || n) SPEAK[l.id] = v || n; }
const BEATS = buildBeats(TM, SPEAK); const IMPACTS = buildImpacts(TM, SPEAK);

const ROOM = 480, DANCE = 640;
const SHOTS = [
  // ---- A. evening: the study date
  ['est', 0, 'eve'], ['study', S0('C02') - 0.1, 'eve'], ['lasted', S0('C03') - 0.05, 'eve'], ['lying', S0('C04') - 0.08, 'eve'],
  ['four', S0('C05') - 0.1, 'eve'], ['outOf10', S0('C06') - 0.1, 'eve'], ['outOf100', S0('C07') - 0.1, 'eve'], ['phoneUp', S0('C08') - 0.05, 'eve'], ['cool', S0('C09') - 0.08, 'eve'], ['weather', W('C09', 'Like') - 0.08, 'eve'],
  ['supposed', S0('C10') - 0.1, 'eve'], ['anything', S0('C11') - 0.1, 'eve'], ['satUp', S0('C12') - 0.05, 'eve'], ['flirt', S0('C13') - 0.08, 'eve'], ['flirtB', W('C13', 'No') - 0.08, 'eve'],
  ['notDoing', S0('C14') - 0.1, 'eve'], ['probation', S0('C15') - 0.1, 'eve'], ['sighed', S0('C16') - 0.08, 'eve'], ['ticket', S0('C17') + 0.3, 'eve'], ['absolutely', S0('C18') - 0.06, 'eve'],
  ['wifi', S0('C19') - 0.08, 'eve'], ['worse', S0('C20') - 0.1, 'eve'], ['throw', S0('C21') - 0.08, 'eve'], ['throwBack', S0('C22') - 0.05, 'eve'],
  ['looked', S0('C23') - 0.08, 'eve'], ['unfair', S0('C24') - 0.08, 'eve'], ['unfairB', W('C24', 'Every') - 0.08, 'eve'], ['unfairC', W('C24', 'And') - 0.08, 'eve'],
  ['mouth', S0('C25') - 0.08, 'eve'], ['pink', S0('C26') - 0.05, 'eve'], ['wait', S0('C27') - 0.1, 'eve'], ['didWork', S0('C29') - 0.08, 'eve'], ['no', S0('C30') - 0.06, 'eve'], ['worked', S0('C31') - 0.1, 'eve'],
  ['scream', S0('C32') - 0.08, 'eve'], ['wearing', S0('C33') - 0.05, 'eve'], ['mine', S0('C34') - 0.1, 'eve'], ['was', S0('C36') - 0.1, 'eve'],
  // ---- B. night: three questions
  ['game', S0('C37') - 0.3, 'night'], ['rules', S0('C38') - 0.1, 'night'], ['youFirst', S0('C39') - 0.1, 'night'], ['dumbest', S0('C40') - 0.1, 'night'], ['thought', S0('C41') - 0.05, 'night'],
  ['dance', S0('C42') - 0.1, 'night'], ['yeah', S0('C43') - 0.1, 'night'], ['tryout', S0('C44') - 0.1, 'studio'], ['gaspNo', S0('C45') - 0.1, 'night'], ['eleven', S0('C46') - 0.1, 'studio'], ['pulled', W('C46', 'Then') - 0.1, 'studio'],
  ['whatPull', S0('C47') - 0.1, 'night'], ['everything', S0('C48') - 0.1, 'night'], ['laughFall', S0('C49') - 0.08, 'night'], ['floor', W('C49', 'fell') - 0.12, 'night'],
  ['myTurn', S0('C50') - 0.1, 'night'], ['realize', S0('C52') - 0.05, 'night'], ['stopped', S0('C53') - 0.08, 'night'], ['tuesday', S0('C54') - 0.1, 'night'], ['clock214', S0('C56') - 0.08, 'night'],
  ['specific', S0('C57') - 0.1, 'night'], ['remember', S0('C59') - 0.1, 'night'], ['leave', S0('C61') - 0.1, 'night'], ['leaveB', W('C61', 'Would') - 0.08, 'night'], ['what', S0('C62') - 0.1, 'night'],
  ['cantLie', S0('C63') - 0.1, 'night'], ['quiet', S0('C64') - 0.1, 'night'], ['ofCourse', S0('C65') - 0.1, 'night'], ['good', S0('C68') - 0.1, 'night'], ['noBlink', S0('C69') - 0.05, 'night'], ['good2', S0('C70') - 0.1, 'night'],
  // ---- C. morning: the photos
  ['click', S0('C71') - 0.3, 'morn'], ['edge', S0('C72') - 0.05, 'morn'], ['doing', S0('C73') - 0.1, 'morn'], ['docu', S0('C74') - 0.1, 'morn'], ['wild', S0('C76') - 0.08, 'morn'],
  ['give', S0('C77') - 0.1, 'morn'], ['grabPhone', S0('C78') - 0.05, 'morn'], ['another', S0('C79') - 0.05, 'morn'], ['swipe1', S0('C80') - 0.05, 'morn'], ['swipe3', S0('C81') - 0.05, 'morn'],
  ['hundreds', S0('C82') - 0.05, 'morn'], ['hundredsB', W('C82', 'Every') - 0.06, 'morn'], ['slowly', S0('C83') - 0.1, 'morn'], ['when', S0('C85') - 0.08, 'morn'],
  ['pluck', S0('C86') - 0.05, 'morn'], ['cute', S0('C87') - 0.1, 'morn'], ['single', S0('C89') - 0.1, 'morn'],
].map(([id, t0, loc]) => ({ id, t0: Math.max(0, t0), loc })).filter((s) => s.loc === 'night' || s.loc === 'studio');
SHOTS.unshift({ id: 'lucky', t0: OFF0 - PRE, loc: 'night' }, { id: 'luckyB', t0: OFF0 - PRE + 2.2, loc: 'night' }, { id: 'luckyB2', t0: OFF0 - PRE + 3.55, loc: 'night' }, { id: 'luckyC', t0: OFF0 - PRE + 6.25, loc: 'night' });   /* the bridge: she scrolls on his bed in his hoodie, he turns from his desk -> bliss -> 'Yet.' */
SHOTS.forEach((s, i) => { s.t1 = i + 1 < SHOTS.length ? SHOTS[i + 1].t0 : TOTAL + OFF; });
export const SHOT_LIST = SHOTS.map((s) => ({ ...s, t0: Math.max(0, s.t0 - OFF), t1: s.t1 - OFF }));   /* local times for the stills tools */
const SH = Object.fromEntries(SHOTS.map((s) => [s.id, s]));
const WHIPS = new Set([]);   // straight cuts (user 2026-11-30: no blur/glitch transitions)
const SPLITS = {}; globalThis.__noautocut = true; globalThis.__nocampunch = true; globalThis.__autoCutMin = 2.4; globalThis.__autoSkip = /^(wearing|est|lying|four|outOf100|phoneUp|cool|weather|pink|mouth|throw|throwBack|scream|game|floor|clock214|tryout|eleven|pulled|quiet|noBlink|good2|click|edge|another|swipe1|swipe3|hundreds|hundredsB|pluck)$/;   // designed hero shots keep their camera   // a lot of cinematic cuts (user): any shot > 2.4 s gets reaction / new-angle cuts

const MIA = { hair: 'goldCurls', hoops: '#f2b630', outfit: 'blouseCardi', collarBow: '#e0306e', skirtLen: 0.5,
  colors: { hair: '#ffd23a', hairDark: '#e0961a', hairLight: '#fff6b8', hairLine: '#b4680e', top: '#fbf6f2', outer: '#f4a6c6', skirt: '#4a2a5a', pants: '#4a2a5a', accent: '#ffffff', shoe: '#2a1a2e' },
  face: { sultry: 0.62, colorIris: true, irisDark: '#5a1a7a', irisLight: '#e070d8' } };
const MIA_HOODIE = { ...MIA, outfit: 'hoodie', colors: { ...MIA.colors, top: '#f28a2e', accent: '#ffffff', pants: '#4a2a5a' } };   // in HIS orange hoodie

// ------------------------------------------------------------------ props
function throwPillow() { const m = toonMesh(new THREE.SphereGeometry(0.42, 16, 10), toonMat('#f2c94c', { soft: true }), { outlineScale: 0.6 }); m.scale.set(1.2, 0.45, 0.9); return m; }
function hoodDrape() {   // his hoodie pulled over her head (the scream)
  const m = toonMat('#f28a2e'), g = new THREE.Group();
  const dome = toonMesh(new THREE.SphereGeometry(0.62, 24, 16, 0, PI * 2, 0, PI * 0.62), m); g.add(dome);
  const skirt = toonMesh(new THREE.CylinderGeometry(0.56, 0.78, 1.0, 24, 1, true), toonMat('#f28a2e', { side: THREE.DoubleSide }), { outlineScale: 0.7 }); skirt.position.y = -0.58; g.add(skirt);
  for (const s of [-1, 1]) { const sl = toonMesh(new THREE.CylinderGeometry(0.12, 0.13, 0.9, 10), m); sl.position.set(s * 0.62, -0.75, 0.1); sl.rotation.z = s * 0.25; g.add(sl); }
  return g;
}
function folded() { const m = toonMesh(new THREE.BoxGeometry(0.7, 0.1, 0.5), toonMat('#f28a2e', { soft: true }), { outlineScale: 0.5 }); return m; }   // the spare hoodie lying on the bed
function phoneProp() { const g = new THREE.Group(); const b = toonMesh(new THREE.BoxGeometry(0.16, 0.3, 0.03), toonMat('#22242e'), { outlineScale: 0.4 }); g.add(b);
  const sc = new THREE.Mesh(new THREE.PlaneGeometry(0.13, 0.25), new THREE.MeshBasicMaterial({ color: '#cfe2ff' })); sc.position.z = 0.017; g.add(sc); g.screen = sc; return g; }

// ------------------------------------------------------------------ build
let X = null;
function head(ch) { ch.root.updateMatrixWorld(true); return ch.J.head.localToWorld(V(0, ch.p.headR * 0.92, 0)); }
const jw = (ch, j, off = [0, 0, 0]) => { ch.root.updateMatrixWorld(true); return ch.J[j].localToWorld(new THREE.Vector3(...off)); };
function standAt(ch, x, z, ry) { ch.rootY = 0; ch.root.position.set(x, 0, z); ch.root.rotation.set(0, ry, 0); }
function sitAt(ch, x, seat, z, ry) { const Lg = ch.p.thigh + ch.p.shin + ch.p.ankleH; ch.rootY = seat - Lg; ch.root.position.set(x, ch.rootY, z); ch.root.rotation.set(0, ry, 0); }
function lieAt(ch, x, y, zHead) { ch.root.position.set(x, y, zHead); ch.rootY = y; ch.root.rotation.set(-PI / 2, 0, 0); const hz = head(ch).z; ch.root.position.z += zHead - hz; ch.root.updateMatrixWorld(true); }   // head lands exactly on the pillow
const LONGSIT = { ...POSES.sit, knee_L: [0, 0, 0], knee_R: [0, 0, 0] };   // sitting on the bed, legs straight out along the mattress
const CROSS = { ...POSES.sit, hip_L: [-80, 0, -30], hip_R: [-80, 0, 30], knee_L: [110, 0, 0], knee_R: [110, 0, 0] };   // cross-legged for the game

function build(studio) {
  globalThis.__propTweak = 0;   /* OLD proportions (match the Nov 29 Parts 1-9) */
  studio.clear(); if (studio.bg) studio.bg.visible = false; studio.collisions.on = false;   /* no hitboxes */
  const room = buildNickRoom(ROOM, { bedWide: 1.7 }), dance = buildDanceStudio(DANCE);
  room.duvet.visible = false;   // no blanket on the bed for these scenes (user)
  const sets = { room, dance };
  for (const k in sets) { studio.scene.add(sets[k].root); sets[k].root.visible = false; }
  const nick = studio.add('mc2NoHat', { id: 'nick' }), mia = studio.add('girl', { id: 'mia', ...MIA }), miaH = studio.add('girl', { id: 'miaH', ...MIA_HOODIE });
  const cast = { nick, mia, miaH };
  for (const c of Object.values(cast)) { c.anim = null; c.autoBlink = false; c.noEmote = true; }   // hands only where staged (no emote hand layer)
  const pillow = throwPillow(); studio.scene.add(pillow); const hood = hoodDrape(); studio.scene.add(hood); const spare = folded(); studio.scene.add(spare);
  const phone = phoneProp(); studio.scene.add(phone);
  const flash = glowSprite('rgba(255,255,255,1)', 2.2); flash.material.opacity = 0; studio.scene.add(flash);
  const BX = room.bedX, BW = room.bedW, TOP = BED.top + 0.02, HZ = BED.z - 1.7;   // bed centre x, width, mattress top, pillow z
  let ov = document.getElementById('yov'); if (!ov) { ov = document.createElement('canvas'); ov.id = 'yov'; document.body.appendChild(ov); }
  ov.width = 1920; ov.height = 1080; ov.style.cssText = 'position:fixed;inset:0;width:100vw;height:100vh;z-index:150;pointer-events:none';
  let cap = document.getElementById('cap'); if (!cap) { cap = document.createElement('div'); cap.id = 'cap'; document.body.appendChild(cap); }
  cap.style.cssText = 'position:fixed;left:0;right:0;bottom:7%;text-align:center;z-index:200;font:700 5.2vh Fredoka,sans-serif;color:#fff;-webkit-text-stroke:0.9vh #11142a;paint-order:stroke fill;letter-spacing:0.02em';
  const L0 = { amb: studio.ambient.intensity, ambC: studio.ambient.color.clone(), hemi: studio.hemi?.intensity, hemiC: studio.hemi?.color.clone(), hemiG: studio.hemi?.groundColor.clone(), key: studio.dusk?.key.intensity, keyC: studio.dusk?.key.color.clone(), rim: studio.rim?.intensity, rimC: studio.rim?.color.clone() };
  studio.scene.fog = null; studio.sunDir = null;
  X = { studio, sets, cast, pillow, hood, spare, phone, flash, BX, BW, TOP, HZ, ov, cap, L0, photos: null, last: 0, expr: {} };
}

// ------------------------------------------------------------------ helpers
const face = (ch, e) => { if (X.expr[ch.root.uuid] !== e) { X.expr[ch.root.uuid] = e; ch.setExpression(e); } };
function camMove(studio, p0, p1, t0, t1, fov, u, { roll0 = 0, roll1 = 0 } = {}) {
  // CALM (user 2026-11-30: 'snappy zoom, looks like lag'): smooth ease, 40% of the designed travel, gentle roll
  const k = sm(u) * 0.4, r0 = roll0 * 0.5; studio.setCamera({ pos: p0.clone().lerp(p1, k).toArray(), target: t0.clone().lerp(t1, k).toArray(), fov, roll: r0 + (roll1 * 0.5 - r0) * k });
}
// front 3/4 on ch, off the partner's shoulder and swung wide so the partner never blocks the lens
function front(studio, ch, other, u, { ang = 0.7, dist = 3.0, dy = -0.15, tdy = -0.35, fov = 32, push = 0.12, roll = 1, side = 0 } = {}) {
  const H = head(ch), to = head(other).sub(H).setY(0).normalize(), a1 = ang + 0.45;
  const rot = (a) => V(to.x * Math.cos(a) + to.z * Math.sin(a), 0, -to.x * Math.sin(a) + to.z * Math.cos(a));
  // side: LATCHED per shot; picked so the camera is inside the room (never in a wall), then nearest the previous camera (180 rule)
  const key = X.curShot + ':' + (ch.id || ch.root.uuid); let sd = side || X.frontSide?.[key];
  if (!sd) { const cam0 = studio.camera.position.clone().sub(H).setY(0), inside = (q) => { const x = q.x - (Math.abs(q.x - ROOM) < 20 ? ROOM : q.x), m = Math.min(7.6 - Math.abs(x), q.z + 6.2); return Math.abs(q.x - ROOM) < 20 ? m : 9; };
    const pa = H.clone().addScaledVector(rot(a1), dist), pb = H.clone().addScaledVector(rot(-a1), dist), ia = inside(pa), ib = inside(pb);
    sd = ia > 0.4 && ib > 0.4 ? (rot(a1).dot(cam0) > rot(-a1).dot(cam0) ? 1 : -1) : ia > ib ? 1 : -1; (X.frontSide ||= {})[key] = sd; }
  const d = rot(sd * a1), k = sm(u), dd = dist * (1 - push * 0.3 * k);
  studio.setCamera({ pos: H.clone().addScaledVector(d, dd).add(V(0, dy, 0)).toArray(), target: H.clone().add(V(0, tdy, 0)).toArray(), fov, roll: roll * 0.4 }); studio.dofAmt = 0.35;
}
function setLight(studio, kind) {
  const L = X.L0;
  studio.ambient.intensity = L.amb; studio.ambient.color.copy(L.ambC);
  if (studio.hemi) { studio.hemi.intensity = L.hemi; studio.hemi.color.copy(L.hemiC); studio.hemi.groundColor.copy(L.hemiG); }
  if (studio.dusk) { studio.dusk.key.intensity = L.key; studio.dusk.key.color.copy(L.keyC); }
  if (studio.rim) { studio.rim.intensity = L.rim; studio.rim.color.copy(L.rimC); }
  if (kind === 'eve') {   // golden-hour evening: warm lamp + low sun
    studio.ambient.color.set('#f6dcc8'); studio.ambient.intensity = L.amb * 0.85;
    if (studio.hemi) { studio.hemi.color.set('#ffe6c8'); studio.hemi.groundColor.set('#6a4a5a'); }
    if (studio.dusk) { studio.dusk.key.color.set('#ffd8a8'); studio.dusk.key.intensity = L.key * 1.0; }
    if (studio.rim) { studio.rim.color.set('#ff9a7a'); studio.rim.intensity = (L.rim || 0.5) * 1.5; }
  } else if (kind === 'night') {   // cosy night: lamp-lit, blue window, faces readable
    studio.ambient.color.set('#9aa0d8'); studio.ambient.intensity = L.amb * 0.62;
    if (studio.hemi) { studio.hemi.color.set('#6a74b8'); studio.hemi.groundColor.set('#1a1430'); studio.hemi.intensity = (L.hemi || 0.5) * 0.6; }
    if (studio.dusk) { studio.dusk.key.color.set('#ffcf9a'); studio.dusk.key.intensity = L.key * 0.75; }
    if (studio.rim) { studio.rim.color.set('#8fa8ff'); studio.rim.intensity = (L.rim || 0.5) * 1.3; }
  } else if (kind === 'morn') {
    studio.ambient.color.set('#f0e8f0'); studio.ambient.intensity = L.amb * 0.9;
    if (studio.dusk) { studio.dusk.key.color.set('#fff0dc'); studio.dusk.key.intensity = L.key * 1.0; }
    if (studio.rim) { studio.rim.color.set('#ffd2a0'); studio.rim.intensity = (L.rim || 0.5) * 1.2; }
  }
}

// ------------------------------------------------------------------ 2D overlays
const FONT = "'Fredoka', sans-serif";
function scr(v) { const p = v.clone().project(X.studio.camera); return { x: (p.x * 0.5 + 0.5) * 1920, y: (-p.y * 0.5 + 0.5) * 1080, ok: p.z < 1 }; }
function drawOverlay(ov, sh, t) { photosOverlay(ov, sh, t); gameOverlay(ov, sh, t); }   /* photos layer clears + draws, the game cards on top */
/* 2026-12-01 THREE QUESTIONS: a game card, the 0:11 stopwatch on the tryout, a *thud* when she falls off the bed */
function gameOverlay(ov, sh, t) {
  const g = ov.getContext('2d'); const F = "'Fredoka', sans-serif";
  const pop = (q) => { const x = clamp(q); return 1 - Math.pow(1 - x, 3) + Math.sin(x * PI) * 0.15; };
  const card = (x, y, txt, s, bg, fg, size, rot) => { g.save(); g.translate(x, y); g.rotate(rot); g.scale(s, s); g.font = `800 ${size}px ${F}`; const w = g.measureText(txt).width + 60;
    g.fillStyle = '#1b2142'; g.beginPath(); g.roundRect(-w / 2 + 7, -size + 7, w, size * 1.8, 26); g.fill(); g.fillStyle = bg; g.beginPath(); g.roundRect(-w / 2, -size, w, size * 1.8, 26); g.fill();
    g.lineWidth = 7; g.strokeStyle = '#1b2142'; g.stroke(); g.fillStyle = fg; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(txt, 0, -size * 0.1); g.restore(); };
  if (sh.id === 'rules') { const q = t - sh.t0, a = clamp(q * 3) * (1 - clamp((q - 2.2) * 2)); if (a > 0.01) { g.save(); g.globalAlpha = a; card(1690, 92, '3 Qs · no lying ♡', 0.9 + 0.1 * pop(q * 3), '#ffd0e4', '#1b2142', 30, 0.04); g.restore(); } }   /* minimal, in the corner, fades out */
  if (sh.id === 'eleven' || sh.id === 'pulled') { const secs = Math.min(11, Math.floor((t - SH.eleven.t0) * 3.4)); card(1560, 170, `⏱ 0:${String(secs).padStart(2, '0')}`, 1, secs >= 11 ? '#ff6a6a' : '#ffffff', '#1b2142', 62, 0.05); }
  if (sh.id === 'floor') { const q = (t - sh.t0) * 2.2; if (q < 1.4) card(1280, 300, '*thud*', pop(q), '#fff6c0', '#1b2142', 78, 0.12); }
}
function photosOverlay(ov, sh, t) {
  const g = ov.getContext('2d'); g.clearRect(0, 0, ov.width, ov.height);
  const pop = (q) => { const x = clamp(q); return 1 - Math.pow(1 - x, 3) + Math.sin(x * PI) * 0.15; };
  const rr = (x, y, w, h, r, f) => { g.beginPath(); g.roundRect(x, y, w, h, r); g.fillStyle = f; g.fill(); };
  const sticker = (x, y, txt, s, { bg = '#ffd23f', fg = '#1b2142', rot = -0.06, size = 46 } = {}) => { g.save(); g.translate(x, y); g.rotate(rot); g.scale(s, s); g.font = `700 ${size}px ${FONT}`; const w = g.measureText(txt).width + 44;
    g.fillStyle = '#1b2142'; g.beginPath(); g.roundRect(-w / 2 + 6, -size * 0.9 + 6, w, size * 1.6, 22); g.fill(); g.fillStyle = bg; g.beginPath(); g.roundRect(-w / 2, -size * 0.9, w, size * 1.6, 22); g.fill();
    g.lineWidth = 6; g.strokeStyle = '#1b2142'; g.stroke(); g.fillStyle = fg; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(txt, 0, -size * 0.1); g.restore(); };
  const phoneUI = (x, y, w, h) => { rr(x - 12, y - 12, w + 24, h + 24, 60, '#14162a'); rr(x, y, w, h, 50, '#f4f6fb'); };
  const k = t - sh.t0;
  { /* MORNING PHOTOS: 2D beats */
    const heart = (x, y, sc, a = 1) => { g.save(); g.globalAlpha = a; g.translate(x, y); g.scale(sc, sc); g.fillStyle = '#ff5c8a'; g.strokeStyle = '#1b2142'; g.lineWidth = 5;
      g.beginPath(); g.moveTo(0, 18); g.bezierCurveTo(-60, -25, -20, -60, 0, -22); g.bezierCurveTo(20, -60, 60, -25, 0, 18); g.fill(); g.stroke(); g.restore(); };
    const proj = (v) => { const q = v.clone().project(X.studio.camera); return { x: (q.x * 0.5 + 0.5) * 1920, y: (-q.y * 0.5 + 0.5) * 1080, ok: q.z < 1 }; };
    const hd = (ch) => { ch.root.updateMatrixWorld(true); return ch.J.head.localToWorld(new THREE.Vector3(0, ch.p.headR * 0.92, 0)); };
    if (sh.id === 'click' || sh.id === 'edge') { const cl = [S0('C71') + 0.3, W('C71', 'clicking'), S0('C72') + 0.8, W('C72', 'pointing') + 0.4];
      cl.forEach((c, i) => { const q = t - c; if (q > 0 && q < 0.6) sticker(1420 + (i % 2) * 140, 200 + (i % 2) * 70, 'CLICK!', pop(q * 5) * (1 - clamp((q - 0.45) / 0.15)), { bg: '#ffffff', size: 52, rot: i % 2 ? 0.1 : -0.08 }); }); }
    if (sh.id === 'docu') { const a = clamp(k * 3); g.save(); g.globalAlpha = a; rr(70, 820, 780, 120, 18, 'rgba(20,40,24,0.82)'); g.fillStyle = '#9fe08a'; g.font = `700 30px ${FONT}`; g.textAlign = 'left'; g.fillText('🌿 NATURE DOCUMENTARY', 100, 868);
      g.fillStyle = '#ffffff'; g.font = `600 26px ${FONT}`; g.fillText('Episode 1: The Wild Nick', 100, 912); g.restore(); }
    if (sh.id === 'wild') { sticker(1460, 220, 'THE WILD NICK 🦁', pop(k * 3), { bg: '#9fe08a', size: 50, rot: -0.05 });
      if (k > 0.8) sticker(1490, 340, 'RARITY ★★★★★', pop((k - 0.8) * 3), { bg: '#ffffff', size: 40, rot: 0.05 });
      if (t > W('C76', 'Mouth') - 0.1) sticker(1480, 450, 'MOUTH: ALWAYS OPEN', pop((t - W('C76', 'Mouth') + 0.1) * 3), { bg: '#ffd23f', size: 40, rot: -0.04 }); }
    if (sh.id === 'grabPhone' && k > 1.2) sticker(1500, 200, 'DELETE?', pop((k - 1.2) * 3), { bg: '#ff6a6a', fg: '#ffffff', size: 54, rot: 0.06 });
    if (sh.id === 'pluck') { const q = t - W('C86', 'kissed') + 0.05; if (q > 0) { const c = proj(hd(X.cast.mia).lerp(hd(X.cast.nick), 0.55)); if (c.ok) { sticker(c.x + 130, c.y - 160, 'chuu~', pop(q * 3), { bg: '#ffb0d0', size: 52, rot: 0.12 });
      for (let i = 0; i < 6; i++) { const ang = -PI / 2 + (i - 2.5) * 0.45, d = 60 + q * 260; heart(c.x + Math.cos(ang) * d, c.y + Math.sin(ang) * d - 40, 0.7 + 0.2 * (i % 2), clamp(1.4 - q)); } } } }
    if (sh.id === 'single') { const c = proj(hd(X.cast.mia)); if (c.ok) for (let i = 0; i < 4; i++) { const q = ((t * 0.5 + i * 0.25) % 1); heart(c.x - 140 + i * 90, c.y - 170 - q * 150, 0.5, (1 - q) * 0.8); }
      if (k > 1.0) sticker(1560, 200, '📸 1,285', pop((k - 1.0) * 3), { bg: '#ffffff', size: 46, rot: 0.06 }); }
  }
  if (sh.id === 'four') sticker(1500, 220, '4 / 10 ?', pop(k * 3), { bg: '#ffffff', size: 56 });
  else if (sh.id === 'outOf100') sticker(1500, 220, '4 / 100', pop(k * 3), { bg: '#ff6a6a', fg: '#ffffff', size: 62, rot: 0.06 });
  else if (sh.id === 'cool' || sh.id === 'weather') {   // his texts: her selfie ... "cool"
    const x = 1180, y = 120, w = 560, h = 820; phoneUI(x, y, w, h);
    rr(x + w - 330, y + 70, 290, 380, 30, '#ffd6e6'); g.fillStyle = '#ffd23a'; g.beginPath(); g.arc(x + w - 185, y + 220, 80, 0, 7); g.fill(); g.font = '60px sans-serif'; g.fillText('✌️', x + w - 230, y + 400);
    const s = pop((t - W('C09', 'cool') + 0.1) * 4); g.save(); g.translate(x + 40, y + 530); g.scale(s, s); rr(0, -44, 150, 80, 32, '#3a7bff'); g.fillStyle = '#ffffff'; g.font = `600 40px ${FONT}`; g.fillText('cool', 28, 10); g.restore();
    if (sh.id === 'weather') { const q = k; sticker(x + w / 2, y + 690, '☁️ COOL. ☀️', pop(q * 3), { bg: '#bfe6ff', size: 42 }); }
  } else if (sh.id === 'probation') sticker(1480, 210, 'ON PROBATION', pop(k * 3), { bg: '#ffb020', size: 52, rot: -0.08 });
  else if (sh.id === 'ticket' || sh.id === 'absolutely') { if (sh.id === 'absolutely') sticker(1400, 260, '❌', pop(k * 4), { bg: '#ff6a6a', size: 90 }); }
  else if (sh.id === 'wifi') { const q = clamp(k / 1.5); g.save(); g.translate(1520, 260); g.strokeStyle = '#1b2142'; g.lineWidth = 16; g.lineCap = 'round'; for (let i = 0; i < 3; i++) { if (q < i / 3) break; g.beginPath(); g.arc(0, 60, 40 + i * 40, -PI * 0.78, -PI * 0.22); g.stroke(); } g.restore(); }
  else if (sh.id === 'worse') sticker(1440, 230, 'MAKING IT WORSE', pop(k * 3), { bg: '#ff6a6a', fg: '#ffffff', size: 44 });
  else if (sh.id === 'pink') { const c = scr(head(X.cast.mia)); if (c.ok) for (let i = 0; i < 5; i++) { const q = ((t * 0.8 + i * 0.2) % 1); g.globalAlpha = 1 - q; g.font = '54px sans-serif'; g.fillText('💗', c.x - 150 + i * 70, c.y - 160 - q * 150); } g.globalAlpha = 1; }
  else if (sh.id === 'worked') sticker(1460, 230, 'IT WORKED', pop(k * 3), { bg: '#7fe0a0', size: 56, rot: 0.07 });
  else if (sh.id === 'scream') { const c = scr(head(X.cast.mia)); if (c.ok) sticker(c.x + 220, c.y - 200, 'AAAAA!!', pop(k * 4), { bg: '#ffffff', size: 60, rot: 0.1 }); }
  else if (sh.id === 'eleven' || sh.id === 'pulled') sticker(1500, 200, '⏱ 0:11', pop((t - SH.eleven.t0) * 3), { bg: '#ffffff', size: 56 });
  else if (sh.id === 'pulled') {}
  else if (sh.id === 'floor') { const q = t - W('C49', 'fell'); if (q > 0) sticker(1300, 780, 'THUMP', pop(q * 4), { bg: '#ffd23f', size: 60, rot: -0.12 }); }
  else if (['another', 'swipe1', 'swipe3', 'hundreds', 'hundredsB'].includes(sh.id) && X.photos) {   // her camera roll: him sleeping. again. and again.
    const x = 1140, y = 90, w = 600, h = 900; phoneUI(x, y, w, h);
    const n = sh.id === 'another' ? 2 : sh.id === 'swipe1' ? 3 : sh.id === 'swipe3' ? 6 + Math.floor(k * 3) : 60;
    if (n <= 6) { const i = (n - 1) % X.photos.length, sl = clamp((k % 0.9) / 0.25); g.save(); g.beginPath(); g.roundRect(x + 20, y + 120, w - 40, h - 260, 26); g.clip();
      g.drawImage(X.photos[i], x + 20 + (1 - sm(sl)) * (w - 40), y + 120, (w - 40), h - 260); if (i > 0) g.drawImage(X.photos[i - 1], x + 20 - sm(sl) * (w - 40), y + 120, (w - 40), h - 260); g.restore();
      g.fillStyle = '#1b2142'; g.font = `600 30px ${FONT}`; g.textAlign = 'center'; g.fillText(`${n} / 1,284`, x + w / 2, y + h - 60); g.textAlign = 'left'; }
    else { const cols = 4, cw = (w - 60) / cols; g.save(); g.beginPath(); g.roundRect(x + 20, y + 110, w - 40, h - 220, 26); g.clip(); const off = (k * 160) % cw;
      for (let r = -1; r < 7; r++) for (let c = 0; c < cols; c++) g.drawImage(X.photos[(r * cols + c + 64) % X.photos.length], x + 25 + c * cw, y + 115 + r * cw - off, cw - 6, cw - 6); g.restore();
      g.fillStyle = '#1b2142'; g.font = `700 32px ${FONT}`; g.textAlign = 'center'; g.fillText('1,284 photos', x + w / 2, y + h - 52); g.textAlign = 'left'; }
  }
}
// her camera roll: real renders of him asleep from 8 angles (rendered once, the first time the roll is needed)
function makePhotos(studio) {
  const { nick } = X.cast, R = X.sets.room, c = studio.camera, saved = { p: c.position.clone(), q: c.quaternion.clone(), fov: c.fov };
  const vis = Object.values(X.cast).map((ch) => ch.root.visible); for (const ch of Object.values(X.cast)) ch.root.visible = false; nick.root.visible = true;
  lieAt(nick, X.BX + 0.6, X.TOP + 0.18, X.HZ); motion(nick).pose(ACT.lieRest, { snap: true }); face(nick, 'm_sleepy'); nick.root.updateMatrixWorld(true);
  const H = head(nick), out = [];
  const angles = [[0.3, 2.2, 0.5], [-0.8, 1.6, 0.9], [1.0, 1.4, 1.2], [0.1, 2.6, 1.6], [-1.2, 1.2, 0.2], [0.7, 1.9, -0.4], [-0.3, 3.0, 2.4], [1.4, 0.8, 0.8]];
  for (const [ax, ay, az] of angles) { studio.setCamera({ pos: H.clone().add(V(ax, ay, az)).toArray(), target: H.toArray(), fov: 34, roll: (ax * 7) | 0 }); studio.render(0);
    const cv = document.createElement('canvas'); cv.width = 300; cv.height = 420; const g = cv.getContext('2d'); const src = studio.renderer.domElement, sw = src.height * 300 / 420;
    g.drawImage(src, (src.width - sw) / 2, 0, sw, src.height, 0, 0, 300, 420); g.fillStyle = 'rgba(40,50,120,0.18)'; g.fillRect(0, 0, 300, 420); out.push(cv); }
  Object.values(X.cast).forEach((ch, i) => { ch.root.visible = vis[i]; });
  c.position.copy(saved.p); c.quaternion.copy(saved.q); c.fov = saved.fov; c.updateProjectionMatrix();
  return out;
}

// ------------------------------------------------------------------ per frame
export default async function (studio, a = {}) {
  const t = (a.t || 0) + OFF;   /* local -> the shared timeline */
  if (!X || (a.frame === 0 && X.last > t)) build(studio);
  const dt = Math.max(0, Math.min(0.1, t - X.last)) || 1 / 24; X.last = t;
  const { sets, cast } = X, { nick, mia, miaH } = cast, { BX, BW, TOP, HZ } = X;
  const sh = SHOTS.find((s) => t < s.t1) || SHOTS[SHOTS.length - 1], u = clamp((t - sh.t0) / (sh.t1 - sh.t0)), loc = sh.loc; X.curShot = sh.id + "@" + sh.t0.toFixed(2);
  sets.room.root.visible = loc !== 'studio'; sets.dance.root.visible = loc === 'studio';
  setLight(studio, loc === 'studio' ? 'day' : loc);
  const R = sets.room; R.lamp?.setOn?.(loc === 'eve' || loc === 'night' ? 1 : 0); R.clock?.set?.(sh.id === 'clock214' ? '2:14' : loc === 'night' ? '11:48' : loc === 'morn' ? '7:12' : '6:31'); R.update?.(t);
  if (R.coolWin) R.coolWin.intensity = loc === 'night' ? 8 : 0; if (R.morning) R.morning.intensity = loc === 'morn' ? 1.3 : loc === 'eve' ? 0.9 : 0; if (R.sun) R.sun.intensity = 0; if (R.corrFill) R.corrFill.intensity = 0; R.setDoor?.(0);
  studio.dofAmt = 0;
  if (X.miaPh) { X.miaPh.visible = false; } if (X.luckyPhone) X.luckyPhone.visible = false; motion(miaH).lockArm = null;
  for (const c of Object.values(cast)) { c.root.visible = false; c.lipSync = null; const m = motion(c); m.talk(0); m.listen(0); m.walk(0); m.lookAt(null); m.handsFree = true; m.alive = 1; if (c.face) c.face.lookOverride = null; }
  X.pillow.visible = false; X.hood.visible = false; X.spare.visible = false; X.phone.visible = false; X.flash.material.opacity = 0;
  let speaker = null; for (const id in SPEAK) if (t >= S0(id) && t < E0(id)) speaker = SPEAK[id];
  if (sh.id.startsWith('lucky')) speaker = null;   /* narration only (the study-date lines under these global times are NOT spoken here) */
  const M = speaker === 'mia' && t >= S0('C33') && t < S0('C37') ? miaH : mia;   // after the hoodie: she's wearing it for the rest of the evening
  const talk = (who, ch) => { if (speaker === who) { ch.lipSync = TM.envelope[Math.round(t * 24)] || 0; motion(ch).talk(0.55); } else if (speaker) motion(ch).listen(0.6); };
  const show = (...cs) => cs.forEach((c) => { c.root.visible = true; });
  const kneeTop = (ch, sd) => jw(ch, 'knee_' + sd, [0, ch.p.legR * 1.6 + 0.08, 0.05]);

  // ================================================================ A. EVENING: the study date
  if (loc === 'eve') {
    const hoodie = t >= S0('C33') - 0.05;
    const G = hoodie ? miaH : mia;
    const sat = t >= W('C12', 'sat') - 0.1;
    // Nick: sitting at the foot of the bed, legs out, facing her (books + laptop beside him at first)
    sitAt(nick, BX + 0.62, TOP, BED.z + 1.55, PI); motion(nick).pose(LONGSIT); show(nick);
    // Mia: lying on her back scrolling his phone -> sits up against the headboard, legs out
    if (!sat) { lieAt(G, BX - 0.6, TOP + 0.18, HZ); motion(G).pose(ACT.lieRest); }
    else { sitAt(G, BX - 0.6, TOP, HZ + 0.45, 0); motion(G).pose(LONGSIT); }
    show(G);
    const holdPhone = t < S0('C13') + 0.6;
    if (holdPhone) { const H = head(G); X.phone.visible = true;
      const pp = sat || sh.id === 'phoneUp' || sh.id === 'cool' || sh.id === 'weather' ? jw(G, 'chest', [0, 0.25, 0.55]) : H.clone().add(V(0.05, 0.5, 0.55));   // held up over her chest while lying (face stays clear); held up at him on "she held up your phone"
      X.phone.position.copy(pp); X.phone.lookAt(sh.id === 'phoneUp' || sh.id === 'cool' || sh.id === 'weather' ? head(nick) : H);
      handsTo(G, sat ? LONGSIT : ACT.lieRest, { R: pp.clone().add(V(0.06, -0.08, 0)), L: pp.clone().add(V(-0.06, -0.08, 0)) }); }
    else if (sat) handsTo(G, LONGSIT, { R: kneeTop(G, 'R'), L: kneeTop(G, 'L') });
    // the pillow fight: he throws it to her, she throws it straight back, harder
    const tA = W('C21', 'threw') + 0.15, tB = W('C22', 'threw') + 0.1;
    if (t > tA - 0.6 && t < tB + 1.2) { X.pillow.visible = true; const Nh = jw(nick, 'chest', [0, 0.15, 0.45]), Mh = jw(G, 'chest', [0, 0.15, 0.45]);
      let p; if (t < tA) p = Nh; else if (t < tA + 0.55) { const q = (t - tA) / 0.55; p = Nh.clone().lerp(Mh, q); p.y += Math.sin(q * PI) * 0.8; } else if (t < tB) p = Mh; else if (t < tB + 0.35) { const q = (t - tB) / 0.35; p = Mh.clone().lerp(head(nick), q); p.y += Math.sin(q * PI) * 0.35; } else p = head(nick).add(V(0, -0.3, 0.3));
      X.pillow.position.copy(p); X.pillow.rotation.set(t * 6, t * 3, 0);
      if (t < tA + 0.15) handsTo(nick, LONGSIT, { R: Nh.clone().add(V(0.25, 0, 0)), L: Nh.clone().add(V(-0.25, 0, 0)) });
      if (t > tA + 0.4 && t < tB + 0.1) handsTo(G, LONGSIT, { R: Mh.clone().add(V(0.25, 0, 0)), L: Mh.clone().add(V(-0.25, 0, 0)) }); }
    else handsTo(nick, LONGSIT, { R: kneeTop(nick, 'R'), L: kneeTop(nick, 'L') });
    // the hoodie: a spare one on the bed; on "pulled your hoodie over her face" it covers her head, then she's in it
    if (t < S0('C32') - 0.1) { X.spare.visible = true; X.spare.position.set(BX + 0.1, TOP + 0.08, BED.z + 0.2); X.spare.rotation.set(0, 0.4, 0); }
    else if (t < S0('C33') - 0.05) { X.hood.visible = true; const H = head(G); X.hood.position.copy(H).add(V(0, 0.05, 0)); X.hood.rotation.set(0, 0, Math.sin(t * 22) * 0.06); X.hood.scale.setScalar(0.85); handsTo(G, LONGSIT, { R: H.clone().add(V(0.35, -0.25, 0.2)), L: H.clone().add(V(-0.35, -0.25, 0.2)) }); }
    talk('mia', G); talk('nick', nick);
    motion(G).lookAt(!sat ? null : head(nick)); /* lying: head stays straight on the pillow, eyes up at the phone */ motion(nick).lookAt(head(G));
    face(G, { est: 'g_happy', four: 'g_unimpressed', outOf100: 'g_deadpan', cool: 'g_annoyed', weather: 'g_pout', anything: 'g_unimpressed', flirt: 'g_smug', flirtB: 'g_smug', probation: 'g_smug', absolutely: 'g_deadpan', wifi: 'g_deadpan', worse: 'g_xd', throwBack: 'g_xd',
      unfair: 'g_curious', unfairB: 'g_surprised', unfairC: 'g_shy', mouth: 'g_shy', pink: 'g_shy', wait: 'g_shy', didWork: 'g_shy', no: 'g_pout', worked: 'g_shy', wearing: 'g_shy', mine: 'g_teaseWink', was: 'g_teaseWink' }[sh.id] || 'g_smile');
    face(nick, { outOf10: 'm_lidHappy', supposed: 'm_lidNervous', notDoing: 'm_lidFlat', sighed: 'm_lidFlat', ticket: 'm_lidNervous', wifi: 'm_lidNervous', throw: 'm_lidHappy', looked: 'm_lidLove', unfair: 'm_lidLove', unfairB: 'm_lidLove', unfairC: 'm_lidLove',
      wait: 'm_lidHappy', didWork: 'm_cocky', worked: 'm_lidHappy', mine: 'm_lidHappy', was: 'm_lidBlush' }[sh.id] || 'm_lidNeutral');
    // ---- cameras
    const NH = head(nick), GH = head(G), mid = NH.clone().lerp(GH, 0.5);
    if (sh.id === 'est') camMove(studio, V(ROOM + 2.6, 3.6, 3.4), V(ROOM + 2.1, 3.4, 2.8), mid.clone().add(V(0, -0.9, 0)), mid.clone().add(V(0, -0.8, 0)), 40, u, { ease: sm });
    else if (sh.id === 'study' || sh.id === 'lasted') camMove(studio, mid.clone().add(V(2.4, 1.6, 2.6)), mid.clone().add(V(2.1, 1.5, 2.2)), mid.clone().add(V(-0.3, -0.7, -0.3)), mid.clone().add(V(-0.3, -0.65, -0.3)), 38, u);   // high 3/4: both on the bed, books open, her already sprawled
    else if (sh.id === 'lying') camMove(studio, GH.clone().add(V(0.3, 2.6, 2.2)), GH.clone().add(V(0.25, 2.3, 1.9)), GH.clone().add(V(0, -0.1, 0.9)), GH.clone().add(V(0, -0.1, 0.9)), 40, u, { roll0: 4, roll1: 1 });   // overhead on her, phone above her face
    else if (['four', 'outOf100', 'anything', 'probation', 'absolutely', 'unfairB', 'no', 'was', 'flirt'].includes(sh.id)) { if (!sat) camMove(studio, GH.clone().add(V(0.15, 1.7, 0.9)), GH.clone().add(V(0.12, 1.5, 0.78)), GH.clone().add(V(0, 0, 0.05)), GH.clone().add(V(0, 0, 0.05)), 34, u, { roll0: 6, roll1: 4 }); else front(studio, G, nick, u, { ang: 0.2 }); }   // lying: from her side, just above, her face under the phone
    else if (['outOf10', 'supposed', 'notDoing', 'ticket', 'wifi', 'unfair', 'unfairC', 'wait', 'didWork', 'worked', 'mine', 'looked'].includes(sh.id)) front(studio, nick, G, u, { ang: 0.2, dist: sh.id === 'looked' || sh.id === 'unfair' ? 2.6 : 3.0 });
    else if (sh.id === 'phoneUp' || sh.id === 'cool' || sh.id === 'weather') camMove(studio, mid.clone().add(V(-2.6, -0.1, 1.6)), mid.clone().add(V(-2.3, -0.1, 1.4)), mid.clone().add(V(0.6, -0.5, 0)), mid.clone().add(V(0.6, -0.5, 0)), 36, u);   // two-shot, her holding the phone up at him; the chat UI on the right
    else if (sh.id === 'satUp') camMove(studio, GH.clone().add(V(2.2, 0.0, 1.8)), GH.clone().add(V(1.9, 0.0, 1.5)), GH.clone().add(V(0, -0.4, 0)), GH.clone().add(V(0, -0.35, 0)), 36, u);
    else if (sh.id === 'flirtB') front(studio, G, nick, u, { ang: 0.4, dist: 2.4, push: 0.2 });
    else if (sh.id === 'sighed') front(studio, nick, G, u, { ang: 0.9, dist: 3.2 });
    else if (sh.id === 'worse') front(studio, G, nick, u, { ang: 0.6 });
    else if (sh.id === 'throw' || sh.id === 'throwBack') camMove(studio, mid.clone().add(V(3.4, 0.0, 0.4)), mid.clone().add(V(3.0, 0.0, 0.3)), mid.clone().add(V(0, -0.5, 0)), mid.clone().add(V(0, -0.45, 0)), 40, u);   // side-on: the pillow crosses the frame
    else if (sh.id === 'mouth' || sh.id === 'pink') front(studio, G, nick, u, { ang: 0.35, dist: 2.3, push: 0.2, tdy: -0.25 });
    else if (sh.id === 'scream') front(studio, G, nick, u, { ang: 0.5, dist: 2.8 });
    else if (sh.id === 'wearing') front(studio, G, nick, u, { ang: 0.2, dist: 3.2, side: 1 });
    else front(studio, G, nick, u);
  }

  // ================================================================ B. NIGHT: three questions
  if (loc === 'night') {
    const G = miaH;   // still in his hoodie
    if (sh.id.startsWith('lucky')) {   /* 'Mia. In your bedroom. You'd never felt so lucky. She barely left after that. You didn't mind. Yet.' */
      const lt = t - SH.lucky.t0, yetT = LKS('K03') - 0.12, luckyW = LK.lines[0].words?.find((w) => /lucky/i.test(w.w))?.s ?? 3.6, turnK = sm((lt - 2.35) / 0.9);
      /* Mia: lying on his bed in his hoodie, scrolling her phone, one knee up, foot bobbing */
      lieAt(G, BX - 0.15, TOP + 0.18, HZ); motion(G).pose({ ...ACT.lieRest, hip_L: [-55, 0, 6], knee_L: [95 + 8 * Math.sin(lt * 3.1), 0, 0], hip_R: [-6, 0, -4], knee_R: [8, 0, 0] }); show(G);
      /* the phone in BOTH hands, held up over her face, screen to her (arms solved once + locked = steady) */
      if (!X.luckyPhone) { X.luckyPhone = phoneProp(); X.luckyPhone.scale.setScalar(1.3); studio.scene.add(X.luckyPhone); }
      if (!X.luckyOn) { X.luckyLock = null; X.luckyOn = true; }
      X.luckyPhone.visible = true;
      if (!X.luckyLock) { G.root.updateMatrixWorld(true); const R0 = G.p.headR, eye = G.J.head.localToWorld(V(0, R0 * 0.88, R0 * 0.95));
        const P = eye.clone().add(V(0.38, 0.42, 0.62)),   /* lower, toward her chest, off to her left: her face stays clear */ n = eye.clone().sub(P).normalize(), xa = V(1, 0, 0).addScaledVector(n, -n.x).normalize(), ya = new THREE.Vector3().crossVectors(n, xa).normalize();
        X.luckyPhone.position.copy(P); X.luckyPhone.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(xa, ya, n));
        const pose = JSON.parse(JSON.stringify(motion(G).base || {}));
        reach(G, 'L', P.clone().addScaledVector(xa, 0.13).addScaledVector(ya, -0.07).addScaledVector(n, -0.04), pose, { iters: 400 });
        reach(G, 'R', P.clone().addScaledVector(xa, -0.13).addScaledVector(ya, -0.07).addScaledVector(n, -0.04), pose, { iters: 400 });
        X.luckyLock = { L: { sh: [...pose.shoulder_L], el: [...pose.elbow_L] }, R: { sh: [...pose.shoulder_R], el: [...pose.elbow_R] } }; X.luckyEye = eye.clone(); }
      motion(G).lockArm = X.luckyLock;
      if (lt < yetT && G.face) G.face.lookOverride = { x: 0.55, y: 0.35 };   /* only her EYES go to the screen (head stays up: no hair across her face) */
      if (lt >= yetT) { motion(G).lookAt(studio.camera.position.clone()); if (G.face) G.face.lookOverride = null; }   /* 'Yet.' - her eyes leave the phone and find the lens */
      face(G, lt >= yetT ? 'g_obsess' : 'g_happy');
      /* Nick: at his desk, studying; swivels his chair round to look at her */
      const CH = V(ROOM + 4.4, 0, -2.4), ryDesk = PI / 2; let ryBed = Math.atan2(G.root.position.x - CH.x, G.root.position.z - CH.z); while (ryBed < ryDesk) ryBed += PI * 2;
      sitAt(nick, CH.x, 1.27, CH.z, ryDesk + (ryBed - ryDesk) * turnK); show(nick);
      if (X.chairObj === undefined) X.chairObj = sets.room.root.children.find((o) => o.isGroup && Math.abs(o.position.x - 4.4) < 0.01 && Math.abs(o.position.z + 2.4) < 0.01) || null;
      if (X.chairObj) { X.chairY0 ??= X.chairObj.rotation.y; X.chairObj.rotation.y = nick.root.rotation.y; }   /* the desk chair swivels WITH him: seat + backrest locked to his facing (no phasing) */
      if (turnK < 0.08) handsTo(nick, { ...POSES.sit }, { R: V(ROOM + 5.05, 1.84, -2.15), L: V(ROOM + 5.05, 1.84, -2.65) }); else handsTo(nick, { ...POSES.sit }, { R: kneeTop(nick, 'R'), L: kneeTop(nick, 'L') });
      motion(nick).lookAt(turnK < 0.4 ? V(ROOM + 5.1, 2.15, -2.35) : head(G));
      face(nick, turnK < 0.5 ? 'm_lidNeutral' : lt < luckyW + 0.45 ? 'm_lidLove' : 'm_bliss2');   /* focused -> soft -> eyes close in bliss on 'lucky' */
      const NH = head(nick), MH = head(G);
      if (sh.id === 'lucky') { const c = MH.clone().lerp(NH, 0.16).add(V(0, -0.45, 0)); camMove(studio, MH.clone().add(V(0.5, 2.2, 3.5)), MH.clone().add(V(0.45, 2.0, 3.1)), c, c.clone().add(V(0.08, 0, 0)), 54, u, { ease: sm }); studio.dofAmt = 0.15; }   /* her in the foreground on his bed, scrolling; him at the desk behind, back to her */
      else if (sh.id === 'luckyB') { const c = CH.clone().add(V(0.2, 2.05, 0)); camMove(studio, CH.clone().add(V(-1.0, 2.9, 4.6)), CH.clone().add(V(-0.9, 2.8, 4.3)), c, c, 46, u, { ease: sm }); studio.dofAmt = 0.1; }   /* wide side: the whole chair swivel, from the laptop round to the bed */
      else if (sh.id === 'luckyB2') { const f = V(Math.sin(ryBed), 0, Math.cos(ryBed)), sd = V(f.z, 0, -f.x), H0 = V(CH.x, NH.y, CH.z); camMove(studio, H0.clone().addScaledVector(f, 2.3).addScaledVector(sd, 0.35).add(V(0, 0.65, 0)), H0.clone().addScaledVector(f, 1.8).addScaledVector(sd, 0.28).add(V(0, 0.55, 0)), H0.clone().add(V(0, -0.15, 0)), H0.clone().add(V(0, -0.12, 0)), 36, u, { ease: sm }); studio.dofAmt = 0.3; }   /* on his face as he turns: eyes go blissful */
      else { const p0 = MH.clone().add(V(0.2, 2.4, 1.6)), p1 = MH.clone().add(V(0.16, 2.1, 1.35)); camMove(studio, p0, p1, MH.clone().add(V(0, 0.05, -0.2)), MH.clone().add(V(0, 0.05, -0.15)), 50, u, { ease: sm }); studio.dofAmt = 0.3; }   /* above her, from her feet side: her face upright, phone in her hands; on 'Yet.' her eyes flick over to him */
    } else {
    X.luckyOn = false; if (X.chairObj && X.chairY0 !== undefined) X.chairObj.rotation.y = X.chairY0; if (X.miaPh) X.miaPh.visible = false; if (X.luckyPhone) X.luckyPhone.visible = false;
    const fell = sh.id === 'floor' || (sh.id === 'myTurn' && u < 0.35);
    sitAt(nick, BX + 0.6, TOP, BED.z - 0.2, -PI / 2 - 0.35); motion(nick).pose(CROSS); show(nick);
    if (!fell) { sitAt(G, BX - 0.6, TOP, BED.z - 0.7, PI / 2 - 0.35); motion(G).pose(CROSS); }
    else { // on the floor beside the bed, on her back, legs still up on the mattress
      const Lg = G.p.thigh + G.p.shin + G.p.ankleH; G.root.position.set(BX - BW / 2 - 1.1, 0.12, BED.z - 0.6); G.rootY = 0.12; G.root.rotation.set(-PI / 2, -PI / 2, 0); motion(G).pose({ ...ACT.lieRest, hip_L: [-70, 0, 0], hip_R: [-70, 0, 0], knee_L: [50, 0, 0], knee_R: [50, 0, 0] }); }
    show(G);
    if (!fell) handsTo(G, CROSS, { R: kneeTop(G, 'R'), L: kneeTop(G, 'L') });
    handsTo(nick, CROSS, { R: kneeTop(nick, 'R'), L: kneeTop(nick, 'L') });
    talk('mia', G); talk('nick', nick); motion(G).lookAt(head(nick)); motion(nick).lookAt(head(G));
    const creepy = t >= S0('C68') - 0.1;
    if (creepy) { motion(G).alive = 0; }
    face(G, { rules: 'g_happy', dumbest: 'g_curious', yeah: 'g_suspicious', whatPull: 'g_xd', everything: 'g_xd', laughFall: 'g_xd', floor: 'g_xd', stopped: 'g_sweet', tuesday: 'g_dreamy', clock214: 'g_dreamy',
      remember: 'g_yanSweet', leave: 'g_sweet', leaveB: 'g_obsess', cantLie: 'g_obsess', quiet: 'g_yanStare', good: 'g_obsess', noBlink: 'g_obsessStare', good2: 'g_obsessStare' }[sh.id] || 'g_smile');
    face(nick, { youFirst: 'm_lidHappy', thought: 'm_lidNeutral', dance: 'm_lidBlush', everything: 'm_lidFlat', myTurn: 'm_lidHappy', realize: 'm_lidBlush', specific: 'm_lidHappy', what: 'm_puzzled', quiet: 'm_lidNervous', ofCourse: 'm_lidNervous', good: 'm_lidNervous', noBlink: 'm_lidNervous', good2: 'm_lidPanicBlush' }[sh.id] || 'm_lidNeutral');
    const NH = head(nick), GH = head(G), mid = NH.clone().lerp(GH, 0.5);
    if (sh.id === 'game') camMove(studio, mid.clone().add(V(0.3, 1.4, 4.4)), mid.clone().add(V(0.25, 1.2, 3.8)), mid.clone().add(V(0, -0.6, 0)), mid.clone().add(V(0, -0.55, 0)), 38, u, { ease: sm });   // the two of them cross-legged on the bed, lamp-lit
    else if (sh.id === 'laughFall') camMove(studio, mid.clone().add(V(0.2, 0.5, 4.0)), mid.clone().add(V(0.15, 0.45, 3.4)), mid.clone().add(V(0, -0.5, 0)), mid.clone().add(V(0, -0.5, 0)), 36, u);   // two-shot: she doubles over laughing
    else if (sh.id === 'floor') { const H = head(G); camMove(studio, H.clone().add(V(-0.5, 2.2, 0.6)), H.clone().add(V(-0.4, 1.9, 0.5)), H.clone().add(V(0.5, -0.1, 0)), H.clone().add(V(0.5, -0.1, 0)), 40, u, { roll0: -6, roll1: -3 }); }   // overhead: on the floor, legs up on the bed, still laughing
    else if (sh.id === 'clock214') { const c = R.clock.getWorldPosition ? R.clock.getWorldPosition(V()) : V(ROOM + BED.x + 1.95, 1.2, -5.35); camMove(studio, c.clone().add(V(-0.3, 0.35, 1.4)), c.clone().add(V(-0.25, 0.3, 1.1)), c.clone().add(V(0, 0.15, 0)), c.clone().add(V(0, 0.15, 0)), 30, u); studio.dofAmt = 0.5; }
    else if (['quiet'].includes(sh.id)) camMove(studio, mid.clone().add(V(0.0, 0.6, 5.6)), mid.clone().add(V(0.0, 0.5, 4.6)), mid.clone().add(V(0, -0.6, 0)), mid.clone().add(V(0, -0.6, 0)), 34, u, { ease: (x) => x });   // slow creep in: the room goes quiet
    else if (['noBlink', 'good2'].includes(sh.id)) { const d = GH.clone().sub(NH), p0 = NH.clone().addScaledVector(d, 0.3).add(V(0, 0.08, 0)), p1 = NH.clone().addScaledVector(d, 0.42).add(V(0, 0.06, 0)); camMove(studio, p0, p1, GH.clone().add(V(0, -0.12, 0)), GH.clone().add(V(0, -0.12, 0)), sh.id === 'good2' ? 38 : 42, u, { ease: (x) => x }); motion(G).lookAt(studio.camera.position.clone()); }   /* from HIS eye line: she stares straight into the lens, unblinking */
    else if (['youFirst', 'thought', 'dance', 'everything', 'myTurn', 'realize', 'specific', 'what', 'ofCourse'].includes(sh.id)) front(studio, nick, G, u, { ang: 0.2 });
    else front(studio, G, nick, u, { ang: 0.2 });
    }   /* end: the game (non-lucky) */
  }

  // ================================================================ the dance-team tryout (flashback)
  if (loc === 'studio') {
    const D = sets.dance, P0 = D.center ? D.center.clone() : V(DANCE, 0, 0);
    standAt(nick, P0.x, P0.z, 0); show(nick);
    const pulledNow = sh.id === 'pulled';
    if (!pulledNow) { const b = Math.sin(t * 7); motion(nick).pose({ ...ACT.stand, shoulder_L: [-150, 0, 20 + 20 * b], shoulder_R: [-150, 0, -20 + 20 * b], elbow_L: [-20, 0, 0], elbow_R: [-20, 0, 0], spine: [0, 12 * b, 4 * b], hip_L: [-25 * Math.max(0, b), 0, 0], knee_L: [40 * Math.max(0, b), 0, 0] }); face(nick, 'm_determined'); }
    else { motion(nick).pose({ ...ACT.stand, spine: [38, 0, 10], chest: [12, 0, 0], shoulder_R: [-30, 0, -10], elbow_R: [-110, 0, 0], shoulder_L: [10, 0, 10], knee_L: [25, 0, 0], knee_R: [25, 0, 0] }); face(nick, 'm_lidPanicBlush'); }
    const NH = head(nick);
    if (!pulledNow) camMove(studio, NH.clone().add(V(-1.6, -0.6, 4.6)), NH.clone().add(V(-1.2, -0.65, 3.8)), NH.clone().add(V(0, -1.0, 0)), NH.clone().add(V(0, -1.0, 0)), 38, u, { roll0: -3, roll1: 3 });
    else camMove(studio, NH.clone().add(V(0.8, -0.8, 2.6)), NH.clone().add(V(0.7, -0.85, 2.3)), NH.clone().add(V(0, -0.6, 0)), NH.clone().add(V(0, -0.6, 0)), 34, u);
    D.update?.(t);
  }

  // ================================================================ C. MORNING: the photos
  if (loc === 'morn') {
    if (!X.photos && ['another', 'swipe1', 'swipe3', 'hundreds', 'hundredsB'].includes(sh.id)) X.photos = makePhotos(studio);
    const G = mia, upright = t >= S0('C73') - 0.2;
    if (!upright) { lieAt(nick, BX + 0.6, TOP + 0.18, HZ); motion(nick).pose(ACT.lieRest); }
    else { sitAt(nick, BX + 0.6, TOP, HZ + 0.45, 0); motion(nick).pose(LONGSIT); }
    show(nick);
    sitAt(G, BX + 0.6 + 0.95, TOP, HZ + 1.6, -PI / 2 - 0.5); motion(G).pose(POSES.sit); show(G);   // on the edge of the bed, turned to him
    const hasPhone = t < S0('C78') + 0.4 ? 'mia' : t < W('C86', 'plucked') + 0.25 ? 'nick' : 'mia';
    X.phone.visible = true;
    const bedHands = (ch) => { const hp = jw(ch, 'hips'), ry = ch.root.rotation.y, r = V(-Math.cos(ry), 0, Math.sin(ry)); return { R: hp.clone().addScaledVector(r, 0.42).setY(TOP + 0.06), L: hp.clone().addScaledVector(r, -0.42).setY(TOP + 0.06) }; };
    const grip = (ch) => { X.phone.updateMatrixWorld(true); const eA = X.phone.localToWorld(V(0.1, -0.06, -0.02)), eB = X.phone.localToWorld(V(-0.1, -0.06, -0.02)), sR = jw(ch, 'shoulder_R'); const [r, l] = eA.distanceTo(sR) < eB.distanceTo(sR) ? [eA, eB] : [eB, eA]; return { R: r, L: l }; };
    if (hasPhone === 'mia') {   /* her phone, both hands on its edges, the lens on his face (the screen toward her) */
      const pp = jw(G, 'chest', [0, 0.32, 0.5]); X.phone.position.copy(pp); X.phone.lookAt(head(G)); handsTo(G, POSES.sit, grip(G));
      if (upright) handsTo(nick, LONGSIT, bedHands(nick)); }
    else {   /* he grabbed it: held up in both hands, screen to his face, swiping */
      const pp = jw(nick, 'chest', [0, 0.22, 0.48]); X.phone.position.copy(pp); X.phone.lookAt(head(nick)); handsTo(nick, LONGSIT, grip(nick));
      handsTo(G, POSES.sit, { R: kneeTop(G, 'R'), L: kneeTop(G, 'L') }); }
    // the shutter: a white flash on each click
    const clicks = [S0('C71') + 0.3, W('C71', 'clicking'), S0('C72') + 0.8, W('C72', 'pointing') + 0.4];
    X.flash.material.opacity = 0; for (const c of clicks) if (t > c && t < c + 0.12) X.flash.material.opacity = 0.9 * (1 - (t - c) / 0.12);
    X.flash.position.copy(X.phone.position);
    // the pluck + the kiss: she takes the phone back and leans in to his cheek (heads never intersect)
    const kissT = W('C86', 'kissed'), lean = sm((t - kissT + 0.45) / 0.35) * (1 - sm((t - kissT - 0.7) / 0.4));
    if (sh.id === 'pluck') { const k = sm((t - W('C86', 'plucked')) / 0.4); if (k > 0 && hasPhone === 'mia') { const pp = jw(G, 'chest', [0.15, 0.1, 0.45]); X.phone.position.copy(pp); X.phone.lookAt(head(G)); handsTo(G, POSES.sit, { R: grip(G).R, L: kneeTop(G, 'L') }); } }
    talk('mia', G); talk('nick', nick);
    motion(G).lookAt(head(nick)); motion(nick).lookAt(hasPhone === 'nick' ? X.phone.position : head(G));
    { /* body acting (additive gesture layer) */
      const e = (k) => Math.sin(PI * clamp(k));
      const MG = { tease: (k) => ({ spine: [7 * e(k), 6 * e(k), 0], chest: [4 * e(k), 6 * e(k), -5 * e(k)], head: [3 * e(k), -6 * e(k), 15 * e(k)] }),
        giggle: (k) => { const b = Math.abs(Math.sin(k * PI * 7)) * e(k); return { spine: [6 * e(k) + 4 * b, 0, 0], chest: [5 * b, 0, 0], head: [8 * e(k) + 5 * b, 0, 8 * e(k)] }; },
        sweet: (k) => ({ spine: [5 * e(k), 0, 0], head: [6 * e(k), 0, 16 * e(k)], neck: [0, 0, 5 * e(k)] }),
        kiss: (k) => ({ spine: [22 * e(k), 14 * e(k), 0], chest: [10 * e(k), 8 * e(k), 0], head: [10 * e(k), 10 * e(k), 8 * e(k)] }) };
      const NG = { lunge: (k) => ({ spine: [14 * e(k), 0, 0], chest: [8 * e(k), 0, 0] }), recoil: (k) => ({ spine: [-10 * e(k), 0, 0], chest: [-6 * e(k), 0, 0], head: [-8 * e(k), 0, 0] }),
        squint: (k) => ({ head: [8 * e(k), 0, -6 * e(k)] }), frozen: (k) => ({ head: [0, 0, -4 * e(k)] }) };
      const MP = [['C74', 'tease'], ['C76', 'giggle'], ['C87', 'sweet'], ['C89', 'sweet']], NP = [['C73', 'squint'], ['C77', 'lunge'], ['C82', 'recoil'], ['C85', 'frozen']];
      let ma = null, na = null; for (const [id, g] of MP) { const a = S0(id) - 0.08, b = E0(id) + 0.4; if (t >= a && t <= b) { ma = MG[g]((t - a) / (b - a)); break; } }
      if (lean > 0.01) { const kv = MG.kiss(0.5); ma = Object.fromEntries(Object.entries(kv).map(([k, v]) => [k, v.map((x) => x * lean)])); }   /* the lean into the kiss */
      for (const [id, g] of NP) { const a = S0(id) - 0.08, b = E0(id) + 0.5; if (t >= a && t <= b) { na = NG[g]((t - a) / (b - a)); break; } }
      motion(G).beat = ma; motion(nick).beat = na; }
    { const a = head(G), b = head(nick), minD = (G.p.headR + nick.p.headR) * 0.92, d = a.distanceTo(b); if (lean > 0.01 && d < minD) { const o = a.clone().sub(b).setY(0).normalize(); G.root.position.addScaledVector(o, minD - d); } }   /* kiss contact without the heads clipping */
    face(G, { click: 'g_mischief', edge: 'g_mischief', doing: 'g_sly', docu: 'g_teaseWink', wild: 'g_xd', give: 'g_giggle', grabPhone: 'g_giggle', another: 'g_sweet', swipe1: 'g_sweet', swipe3: 'g_sweet', hundreds: 'g_sweet', hundredsB: 'g_sweet', slowly: 'g_yanSweet', when: 'g_yanSweet', pluck: t > kissT - 0.25 && t < kissT + 0.6 ? 'g_kiss' : 'g_yanSweet', cute: 'g_yanSweet', single: 'g_yanLove' }[sh.id] || 'g_smile');
    face(nick, { click: 'm_sleepy', edge: 'm_sleepy', doing: 'm_lidFlat', docu: 'm_lidFlat', wild: 'm_lidFlat', give: 'm_lidHappy', grabPhone: 'm_laugh', another: 'm_lidNeutral', swipe1: 'm_lidNervous', swipe3: 'm_lidNervous', hundreds: 'm_lidPanicBlush', hundredsB: 'm_lidPanicBlush', slowly: 'm_lidNervous', when: 'm_lidNervous', pluck: t > kissT ? 'm_lidPanicBlush' : 'm_lidNervous', cute: 'm_lidPanicBlush', single: 'm_lidPanicBlush' }[sh.id] || 'm_lidNeutral');
    const NH = head(nick), GH = head(G), mid = NH.clone().lerp(GH, 0.5);
    if (sh.id === 'click') camMove(studio, NH.clone().add(V(0.3, 2.3, 0.6)), NH.clone().add(V(0.25, 1.9, 0.5)), NH.clone(), NH.clone(), 36, u, { roll0: 5, roll1: 2 });   // overhead: his eyes open to the shutter
    else if (sh.id === 'edge') camMove(studio, NH.clone().add(V(0.5, 1.5, -0.35)), NH.clone().add(V(0.45, 1.35, -0.3)), GH.clone().add(V(0, -0.3, 0)), GH.clone().add(V(0, -0.3, 0)), 40, u);   // from above his head: her on the edge, phone pointed at him   // from the foot of the bed: her on the edge, phone at his sleeping face
    else if (['doing', 'give', 'grabPhone', 'slowly', 'when'].includes(sh.id)) front(studio, nick, G, u, { ang: 0.2 });
    else if (['another', 'swipe1', 'swipe3', 'hundreds', 'hundredsB'].includes(sh.id)) camMove(studio, NH.clone().add(V(-1.3, -0.2, 1.9)), NH.clone().add(V(-1.1, -0.2, 1.6)), NH.clone().add(V(0.6, -0.45, 0)), NH.clone().add(V(0.6, -0.42, 0)), 34, u);   // on him, the camera roll on the right
    else if (sh.id === 'pluck') front(studio, G, nick, u, { ang: 0.2, dist: 3.0 });
    else if (sh.id === 'single') front(studio, G, nick, u, { ang: 0.3, dist: 2.4, push: 0.2 });
    else front(studio, G, nick, u, { ang: 0.2 });
  }

  // ================= transitions, overlays, captions
  const fu = studio.final?.uniforms; let whip = 0;
  if (WHIPS.has(sh.id) && t - sh.t0 < 0.14) whip = (1 - (t - sh.t0) / 0.14) * 0.18;
  const nx = SHOTS[SHOTS.indexOf(sh) + 1]; if (nx && WHIPS.has(nx.id) && sh.t1 - t < 0.1) whip = -(1 - (sh.t1 - t) / 0.1) * 0.18;
  if (fu) { if (fu.uWhip) fu.uWhip.value = whip; if (fu.uGlitch) fu.uGlitch.value = 0; if (fu.uLid) fu.uLid.value = 0; fu.uFade.value = 0; fu.uRewind.value = 0; if (fu.uGrain) fu.uGrain.value = 0; if (fu.uSat) fu.uSat.value = loc === 'studio' ? 0.75 : studio.satBase ?? fu.uSat.value; }
  if (a.top) { const c = V(X.BX, 1, BED.z); studio.setCamera({ pos: [c.x + 0.01, 10, c.z + 1.5], target: c.toArray(), fov: 55 }); }   /* debug: top-down over the bed */
  drawOverlay(X.ov, sh, t);
  let txt = '', dlg = false; for (const l of TM.lines) for (const c of l.chunks) if (t >= c.start && t < c.end + 0.12) { txt = c.text; dlg = !!SPEAK[l.id]; }
  if (sh.id.startsWith('lucky')) { const lt = t - SH.lucky.t0; txt = ''; dlg = false; for (const l of LK.lines) for (const c of l.chunks) if (lt >= c.start && lt < c.end + 0.12) txt = c.text; }
  txt = txt.replace(/["“”]/g, '').trim(); X.cap.textContent = txt && dlg ? '“' + txt + '”' : txt;
  /* automatic layers OFF for this part (user): no auto jump-cuts, no word-beat face swaps, no frame-guard camera jumps, no impact zooms */
  for (let k = 0; k < (a.warm || 1); k++) studio.render(k ? 0 : dt);
}
