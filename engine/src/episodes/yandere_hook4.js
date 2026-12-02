// HOOK v4 (2026-12-01, user's script): "Mia is on top of you on the couch." - the burrito misdirect.
// Directed "sus" by FRAMING only: tight faces in a dim warm lamp light, nothing below the shoulders, until Theo walks in,
// freezes, backs out - then a smash cut to the wide shot: she's feeding him a giant burrito. Comedy beats, then the turn:
// an hour later she's still sitting on him, not blinking, the wish box, she turns to the lens, rewind.
// Rules (user): faces straight-on when they speak, calm camera (no zoom punches), no auto-cuts / beats / hitboxes,
// hands only where staged, every cut >= ~1.2 s. Inline comments are /* */ only (a // once swallowed live code).
// Render: node tools/render_scene.mjs src/episodes/yandere_hook4.js <out.mp4> --sec <TOTAL> --fps 24 --look ref
import * as THREE from 'three';
import { reachable } from '../acting.js';
import TM from './yandere_hook4_timing.js';
import { buildNickRoom, BED } from '../env/yandere_p3_sets.js';
import { couchProp } from '../env/yandere_p7_sets.js';
import { bakeNickRoom, bakePending } from '../fx/baked.js';
import { motion, ACT } from '../motion.js';
import { POSES } from '../rig.js';
import { toonMat, toonMesh } from '../toon.js';
import { reach } from '../ik.js';

const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
const PI = Math.PI, clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const sm = (x) => { x = clamp(x); return x * x * (3 - 2 * x); };
const LN = Object.fromEntries(TM.lines.map((l) => [l.id, l]));
const norm = (s) => s.toLowerCase().replace(/[^a-z0-9']/g, '');
function W(id, w, n = 0) { const l = LN[id]; let k = 0; for (const x of l.words) if (norm(x.w).startsWith(norm(w))) { if (k++ === n) return x.s; } return l.start; }
const S0 = (id) => LN[id].start, E0 = (id) => LN[id].end;
export const TOTAL = TM.duration;
const SPEAK = { B02: 'mia', B03: 'nick', B04: 'mia', B05: 'nick', B06: 'mia', B12: 'mia', B14: 'nick', B15: 'mia' };

const ROOM = 480;
const SHOTS = [
  ['n1', 0], ['m1', S0('B02') - 0.12], ['n2', S0('B03') - 0.1], ['m2', S0('B04') - 0.1], ['n3', S0('B05') - 0.08], ['m3', S0('B06') - 0.05],
  ['door', S0('B07') - 0.1], ['theo', S0('B08') - 0.05], ['leave', S0('B09') - 0.05],
  ['reveal', S0('B10') - 0.05], ['burrito', S0('B11') + 0.3], ['baby', S0('B12') - 0.1], ['ribs', S0('B14') - 0.1], ['love', S0('B15') - 0.1], ['kindof', S0('B16') - 0.1],
  ['miaName', S0('B17') - 0.1], ['gf', W('B17', 'Somehow') - 0.1], ['problem', S0('B18') - 0.1],
  ['later', S0('B19') - 0.1], ['stare', S0('B20') - 0.05], ['complain', S0('B21') - 0.05], ['box', S0('B22') - 0.05], ['worse', S0('B23') - 0.05], ['backUp', S0('B24') - 0.05],
].map(([id, t0]) => ({ id, t0: Math.max(0, t0) }));
SHOTS.forEach((s, i) => { s.t1 = i + 1 < SHOTS.length ? SHOTS[i + 1].t0 : TOTAL; });
export const SHOT_LIST = SHOTS;
const SUS = new Set(['n1', 'm1', 'n2', 'm2', 'n3', 'm3']), THEO = new Set(['door', 'theo', 'leave']);

const MIA = { hair: 'goldCurls', hoops: '#f2b630', outfit: 'blouseCardi', collarBow: '#e0306e', skirtLen: 0.5,
  colors: { hair: '#ffd23a', hairDark: '#e0961a', hairLight: '#fff6b8', hairLine: '#b4680e', top: '#fbf6f2', outer: '#f4a6c6', skirt: '#4a2a5a', pants: '#4a2a5a', accent: '#ffffff', shoe: '#2a1a2e' },
  face: { sultry: 0.62, colorIris: true, irisDark: '#5a1a7a', irisLight: '#e070d8' } };

let X = null;
const IKP = new Map();
function handsTo(ch, base, targets) {
  const prev = IKP.get(ch), pose = { ...base };
  for (const sd of Object.keys(targets)) { if (prev?.['shoulder_' + sd]) { pose['shoulder_' + sd] = [...prev['shoulder_' + sd]]; pose['elbow_' + sd] = [...prev['elbow_' + sd]]; } }
  for (const [sd, tg0] of Object.entries(targets)) { const tg = reachable(ch, sd, tg0); reach(ch, sd, tg, pose, { iters: prev ? 45 : 220 }); }
  IKP.set(ch, pose); motion(ch).pose(pose); return pose;
}
function head(ch) { ch.root.updateMatrixWorld(true); return ch.J.head.localToWorld(V(0, ch.p.headR * 0.92, 0)); }
const jw = (ch, j, off = [0, 0, 0]) => { ch.root.updateMatrixWorld(true); return ch.J[j].localToWorld(new THREE.Vector3(...off)); };
function standAt(ch, x, z, ry) { ch.rootY = 0; ch.root.position.set(x, 0, z); ch.root.rotation.set(0, ry, 0); }
function sitAt(ch, x, seat, z, ry) { const Lg = ch.p.thigh + ch.p.shin + ch.p.ankleH; ch.rootY = seat - Lg; ch.root.position.set(x, ch.rootY, z); ch.root.rotation.set(0, ry, 0); }
const face = (ch, e) => { if (X.expr[ch.root.uuid] !== e) { X.expr[ch.root.uuid] = e; ch.setExpression(e); } };
function camMove(studio, p0, p1, t0, t1, fov, u, { roll0 = 0, roll1 = 0 } = {}) {
  /* CALM: smooth ease, 40% of the designed travel, gentle roll */
  const k = sm(u) * 0.4, pos = p0.clone().lerp(p1, k), tgt = t0.clone().lerp(t1, k), r0 = roll0 * 0.5;
  studio.setCamera({ pos: pos.toArray(), target: tgt.toArray(), fov, roll: r0 + (roll1 * 0.5 - r0) * k });
}

// ------------------------------------------------------------------ props
function burritoProp() {
  const g = new THREE.Group();
  const tort = toonMesh(new THREE.CylinderGeometry(0.21, 0.21, 0.95, 18), toonMat('#e9c98c'), { outlineScale: 0.6 }); g.add(tort);
  const foil = toonMesh(new THREE.CylinderGeometry(0.225, 0.225, 0.42, 18), toonMat('#c9ced8'), { outlineScale: 0.5 }); foil.position.y = -0.27; g.add(foil);
  for (const [y, s] of [[0.475, 1], [-0.475, 0.9]]) { const cap = toonMesh(new THREE.SphereGeometry(0.21 * s, 14, 8), toonMat(y > 0 ? '#e9c98c' : '#c9ced8')); cap.scale.y = 0.45; cap.position.y = y; g.add(cap); }
  const fill = [['#7a4a2a', 0.07], ['#4f9a4a', 0.045], ['#e85a3a', 0.04], ['#f2d36a', 0.04]];
  fill.forEach(([c, r], i) => { const b = toonMesh(new THREE.SphereGeometry(r, 8, 6), toonMat(c), { outlineScale: 0.3 }); b.position.set(Math.cos(i * 1.7) * 0.09, 0.56, Math.sin(i * 1.7) * 0.09); g.add(b); });
  return g;
}
function chipsProp() { const g = new THREE.Group(); const b = toonMesh(new THREE.BoxGeometry(0.5, 0.62, 0.16), toonMat('#e8402a'), { outlineScale: 0.5 }); g.add(b);
  const l = toonMesh(new THREE.BoxGeometry(0.34, 0.2, 0.02), toonMat('#ffd23a')); l.position.z = 0.09; g.add(l); return g; }

// ------------------------------------------------------------------ build
function build(studio) {
  studio.clear(); if (studio.bg) studio.bg.visible = false;
  studio.collisions.on = false;
  const room = bakeNickRoom(buildNickRoom(ROOM)); studio.scene.add(room.root);
  if (room.duvet?.material) room.duvet.material = toonMat('#26306e');   /* navy duvet (never the orange block) */
  // the room's FRONT wall (no white void behind anyone)
  { let wm = null; room.root.traverse((o) => { if (!wm && o.isMesh && o.geometry?.parameters?.height === 7.2 && o.geometry.parameters.width === 0.3) wm = o.material; });
    const fw = toonMesh(new THREE.BoxGeometry(16, 7.2, 0.3), wm || toonMat('#3a4670'), { outlineScale: 0.3 }); fw.position.set(ROOM, 3.6, 6.45); room.root.attach(fw);
    const post = toonMesh(new THREE.BoxGeometry(1.7, 2.3, 0.04), toonMat('#c8384a'), { outlineScale: 0.5 }); post.position.set(ROOM + 1.6, 4.3, 6.28); room.root.attach(post); }
  // the couch: back to the door (so Theo, in the doorway, only sees the back of it), seats facing the room
  const couch = couchProp('#5a6a8a'); couch.position.set(ROOM - 4.3, 0, 3.2); couch.rotation.y = PI / 2; studio.scene.add(couch);
  const mia = studio.add('girl', { id: 'mia', ...MIA }), nick = studio.add('mc2NoHat', { id: 'nick' }), theo = studio.add('theoS74', { id: 'theo' });
  const cast = { mia, nick, theo };
  for (const c of Object.values(cast)) { c.anim = null; c.autoBlink = false; c.noEmote = true; }
  const burrito = burritoProp(); studio.scene.add(burrito);
  const chips = chipsProp(); studio.scene.add(chips);
  let ov = document.getElementById('yov'); if (!ov) { ov = document.createElement('canvas'); ov.id = 'yov'; document.body.appendChild(ov); }
  ov.width = 1920; ov.height = 1080; ov.style.cssText = 'position:fixed;inset:0;width:100vw;height:100vh;z-index:150;pointer-events:none';
  let cap = document.getElementById('cap'); if (!cap) { cap = document.createElement('div'); cap.id = 'cap'; document.body.appendChild(cap); }
  cap.style.cssText = 'position:fixed;left:0;right:0;bottom:7%;text-align:center;z-index:200;font:700 5.2vh Fredoka,sans-serif;color:#fff;-webkit-text-stroke:0.9vh #11142a;paint-order:stroke fill;letter-spacing:0.02em';
  const L0 = { amb: studio.ambient.intensity, ambC: studio.ambient.color.clone(), hemi: studio.hemi?.intensity, hemiC: studio.hemi?.color.clone(), hemiG: studio.hemi?.groundColor.clone(), key: studio.dusk?.key.intensity, keyC: studio.dusk?.key.color.clone(), rim: studio.rim?.intensity, rimC: studio.rim?.color.clone() };
  studio.scene.fog = null; studio.sunDir = null;
  X = { studio, room, couch, cast, burrito, chips, ov, cap, L0, last: 0, expr: {} };
}

function setLight(studio, kind, dread = 0) {
  const L = X.L0;
  studio.ambient.intensity = L.amb; studio.ambient.color.copy(L.ambC);
  if (studio.hemi) { studio.hemi.intensity = L.hemi; studio.hemi.color.copy(L.hemiC); studio.hemi.groundColor.copy(L.hemiG); }
  if (studio.dusk) { studio.dusk.key.intensity = L.key; studio.dusk.key.color.copy(L.keyC); }
  if (studio.rim) { studio.rim.intensity = L.rim; studio.rim.color.copy(L.rimC); }
  if (kind === 'sus') {   /* dim, warm, a little pink: lamp light only, faces readable */
    studio.ambient.color.set('#c8a0b8'); studio.ambient.intensity = L.amb * 0.55;
    if (studio.hemi) { studio.hemi.color.set('#8a6a9a'); studio.hemi.groundColor.set('#2a1830'); studio.hemi.intensity = (L.hemi || 0.5) * 0.55; }
    if (studio.dusk) { studio.dusk.key.color.set('#ffb88a'); studio.dusk.key.intensity = L.key * 0.8; }
    if (studio.rim) { studio.rim.color.set('#ff8ab0'); studio.rim.intensity = (L.rim || 0.5) * 1.6; }
  } else {   /* cosy lamp-lit evening; dread dims + cools it for the turn */
    studio.ambient.color.set(dread > 0.3 ? '#a8a4d0' : '#f6dcc8'); studio.ambient.intensity = L.amb * (0.85 - 0.35 * dread);
    if (studio.hemi) { studio.hemi.color.set('#ffe6c8'); studio.hemi.groundColor.set('#5a4a6a'); studio.hemi.intensity = (L.hemi || 0.5) * (0.9 - 0.4 * dread); }
    if (studio.dusk) { studio.dusk.key.color.set('#ffd8a8'); studio.dusk.key.intensity = L.key * (1.0 - 0.45 * dread); }
    if (studio.rim) { studio.rim.color.set(dread > 0.3 ? '#ff7a8a' : '#ff9a7a'); studio.rim.intensity = (L.rim || 0.5) * (1.4 + dread); }
  }
}

// ------------------------------------------------------------------ 2D overlays
const FONT = "'Fredoka', sans-serif";
function scr(v) { const p = v.clone().project(X.studio.camera); return { x: (p.x * 0.5 + 0.5) * 1920, y: (-p.y * 0.5 + 0.5) * 1080, ok: p.z < 1 }; }
function drawOverlay(ov, sh, t) {
  const g = ov.getContext('2d'); g.clearRect(0, 0, ov.width, ov.height);
  const { mia, nick, theo } = X.cast; const pop = (q) => { const x = clamp(q); return 1 - Math.pow(1 - x, 3) + Math.sin(x * PI) * 0.15; };
  const sticker = (x, y, txt, s, { bg = '#ffd23f', fg = '#1b2142', rot = -0.06, size = 46 } = {}) => { g.save(); g.translate(x, y); g.rotate(rot); g.scale(s, s); g.font = `700 ${size}px ${FONT}`; const w = g.measureText(txt).width + 44;
    g.fillStyle = '#1b2142'; g.beginPath(); g.roundRect(-w / 2 + 6, -size * 0.9 + 6, w, size * 1.6, 22); g.fill(); g.fillStyle = bg; g.beginPath(); g.roundRect(-w / 2, -size * 0.9, w, size * 1.6, 22); g.fill();
    g.lineWidth = 6; g.strokeStyle = '#1b2142'; g.stroke(); g.fillStyle = fg; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(txt, 0, -size * 0.1); g.restore(); };
  const heart = (x, y, s, a = 1) => { g.save(); g.globalAlpha = a; g.translate(x, y); g.scale(s, s); g.fillStyle = '#ff5c8a'; g.strokeStyle = '#1b2142'; g.lineWidth = 5;
    g.beginPath(); g.moveTo(0, 18); g.bezierCurveTo(-60, -25, -20, -60, 0, -22); g.bezierCurveTo(20, -60, 60, -25, 0, 18); g.fill(); g.stroke(); g.restore(); };
  const q = t - sh.t0;
  if (sh.id === 'theo') { const c = scr(head(theo)); if (c.ok) sticker(c.x + 210, c.y - 170, '...', pop(q * 2.5), { bg: '#ffffff', size: 60 }); }
  else if (sh.id === 'burrito') sticker(1540, 190, '⏱ 5 MIN', pop(q * 3), { bg: '#ffffff', size: 54, rot: 0.06 });
  else if (sh.id === 'miaName') { const c = scr(head(mia)); if (c.ok) sticker(c.x + 330, c.y - 170, 'MIA ✿', pop(q * 3), { bg: '#ffd23f', size: 64, rot: -0.08 }); }
  else if (sh.id === 'gf') { const c = scr(head(mia).lerp(head(nick), 0.5)); if (c.ok) for (let i = 0; i < 7; i++) { const k = ((t * 0.5 + i * 0.14) % 1); heart(c.x - 260 + i * 85, c.y - 220 - k * 200, 0.55, (1 - k) * 0.9); }
    sticker(1500, 180, 'GIRLFRIEND?!', pop((t - W('B17', 'girlfriend')) * 3), { bg: '#ffb0d0', size: 56, rot: 0.05 }); }
  else if (sh.id === 'later') { const a = clamp(q * 3) * (1 - clamp((q - 1.6) * 2)); g.save(); g.globalAlpha = a; sticker(960, 300, '1 HOUR LATER', 1, { bg: '#1b2142', fg: '#ffffff', size: 78, rot: 0 }); g.restore(); }
  else if (sh.id === 'backUp') {   /* VHS rewind */
    for (let i = 0; i < 9; i++) { const y = ((Math.floor(t * 24) * 131 + i * 977) % 1080); g.fillStyle = 'rgba(255,255,255,0.22)'; g.fillRect(0, y, 1920, 4 + (i % 4) * 4); }
    g.font = `700 92px ${FONT}`; g.fillStyle = '#ffffff'; g.strokeStyle = '#11142a'; g.lineWidth = 12; g.textAlign = 'left'; g.strokeText('◀◀ REWIND', 90, 170); g.fillText('◀◀ REWIND', 90, 170);
  }
}

// ------------------------------------------------------------------ per frame
export default async function (studio, a = {}) {
  const t = a.t || 0;
  if (!X || (a.frame === 0 && X.last > t)) build(studio);
  await bakePending();
  const dt = Math.max(0, Math.min(0.1, t - X.last)) || 1 / 24; X.last = t;
  const { room: R, cast } = X, { mia, nick, theo } = cast;
  const sh = SHOTS.find((s) => t < s.t1) || SHOTS[SHOTS.length - 1], u = clamp((t - sh.t0) / (sh.t1 - sh.t0));
  const sus = SUS.has(sh.id), turn = t >= S0('B19') - 0.1;
  const dread = !turn ? 0 : t < S0('B22') ? 0.55 : t < S0('B23') ? 0.35 : 0.8;
  setLight(studio, sus || THEO.has(sh.id) ? 'sus' : 'eve', dread);
  R.root.visible = true;   /* the set is hidden by default */
  R.lamp?.setOn?.(1); R.clock?.set?.(turn ? '9:47' : '8:47'); R.update?.(t);
  if (R.coolWin) R.coolWin.intensity = 4; if (R.morning) R.morning.intensity = 0; if (R.sun) R.sun.intensity = 0; if (R.corrFill) R.corrFill.intensity = 0;
  studio.dofAmt = 0;
  for (const c of Object.values(cast)) { c.root.visible = true; c.lipSync = null; const m = motion(c); m.talk(0); m.listen(0); m.walk(0); m.lookAt(null); m.handsFree = false; m.alive = 1; if (c.face) c.face.lookOverride = null; }
  let speaker = null; for (const id in SPEAK) if (t >= S0(id) && t < E0(id)) speaker = SPEAK[id];
  const talk = (who, ch) => { if (speaker === who) { ch.lipSync = TM.envelope[Math.round(t * 24)] || 0; motion(ch).talk(0.55); } };

  // ---------- NICK: lying on the couch, head on the near armrest (z ~1.5), feet over the far one
  const CX = ROOM - 4.25;
  nick.root.position.set(CX, 1.17, 4.75);   /* the root is at his FEET: head lands on the near armrest (z~1.5), feet inside the couch */ nick.rootY = 1.17; nick.root.rotation.set(-PI / 2, 0, 0);
  motion(nick).pose({ ...ACT.lieRest, ...(sus ? { shoulder_L: [0, 0, 26], shoulder_R: [0, 0, -26] } : {}) });
  // ---------- MIA: side-saddle on his stomach, legs off the couch front, twisted toward his face
  const lean = sus ? 1 : 0.2;   /* after the reveal she sits up straighter: her face reads in the wides */
  const MRY = PI / 2 + 0.62;   /* faces the room, angled toward his head - her face stays open to the front cameras */
  sitAt(mia, CX + 0.3, 1.62, 2.45, MRY);   /* on his stomach (his hips are at z~2.7) */
  // ---------- THEO: only in the door beat
  const doorK = THEO.has(sh.id) ? (sh.id === 'door' ? sm((t - S0('B07')) / 0.7) : sh.id === 'theo' ? 1 : 1 - sm((t - (E0('B09') - 0.9)) / 0.6)) : 0;
  R.setDoor?.(doorK);
  if (THEO.has(sh.id)) {
    const inK = sh.id === 'door' ? sm((t - S0('B07') - 0.25) / 1.0) : sh.id === 'theo' ? 1 : 1 - sm((t - S0('B09')) / 2.4);
    const TP = V(ROOM - 8.9, 0, 3.55).lerp(V(ROOM - 6.9, 0, 3.55), inK);
    standAt(theo, TP.x, TP.z, PI / 2);
    motion(theo).walk(sh.id === 'door' && inK > 0.02 && inK < 0.98 ? 1.2 : sh.id === 'leave' && inK < 0.98 && inK > 0.02 ? 0.5 : 0);
    motion(theo).pose({ ...ACT.handsFront });
    X.chips.visible = true; X.chips.position.copy(jw(theo, 'wrist_R').lerp(jw(theo, 'wrist_L'), 0.5).add(V(0.12, 0.05, 0))); X.chips.rotation.set(0, PI / 2, 0.15);
    const frozen = sh.id !== 'door' || t > S0('B07') + 1.6;
    face(theo, frozen ? 'm_deadpan' : 'm_lidHappy');
    motion(theo).lookAt(head(mia).lerp(head(nick), 0.5));
    if (sh.id === 'theo' && theo.face) theo.face.lookOverride = t > W('B08', 'Mia') - 0.1 ? { x: 0.75, y: -0.1 } : t > W('B08', 'you') - 0.1 ? { x: -0.75, y: -0.25 } : null;   /* eyes slide: you -> Mia */
  } else { theo.root.visible = false; X.chips.visible = false; }

  // ---------- the burrito: hidden through the sus beat (framing hides their hands), then right at his mouth
  const NH = head(nick), MH0 = head(mia);
  const showB = !sus && !THEO.has(sh.id);
  X.burrito.visible = showB;
  const mouth = NH.clone().add(V(0.06, 0.32, 0.05));
  const bdir = MH0.clone().sub(mouth).setY(0).normalize().add(V(0, 0.35, 0)).normalize();   /* points from his mouth toward her hands */
  const bc = mouth.clone().addScaledVector(bdir, turn ? 0.85 : 0.62);
  X.burrito.position.copy(bc); X.burrito.quaternion.setFromUnitVectors(V(0, 1, 0), bdir.clone().negate());
  const handA = bc.clone().addScaledVector(bdir, 0.22).add(V(0, -0.05, 0.16)), handB = bc.clone().addScaledVector(bdir, 0.22).add(V(0, -0.05, -0.16));
  const miaPose = { ...POSES.sit, hip_L: [-84, 0, 10], hip_R: [-80, 0, -4], knee_L: [70, 0, 0], knee_R: [88, 0, 0], spine: [8 + 10 * lean, 12, 0], chest: [4 + 6 * lean, 8, 0], head: [4 * lean, 0, 0] };   /* legs crossed-ish off the edge, a light twist into him */
  if (sus) handsTo(mia, miaPose, { R: jw(nick, 'chest', [-0.14, 0.05, 0.32]), L: jw(nick, 'chest', [0.14, 0.05, 0.32]) });   /* hands down at his chest: out of every sus frame */
  else if (sh.id === 'later' || sh.id === 'stare' || sh.id === 'complain' || sh.id === 'box' || sh.id === 'worse' || sh.id === 'backUp') handsTo(mia, miaPose, { R: handA, L: jw(mia, 'knee_L', [0, mia.p.legR * 1.6 + 0.08, 0.05]) });
  else handsTo(mia, miaPose, { R: handA, L: handB });
  const MH = head(mia);

  // ---------- faces, looks, lip sync
  talk('mia', mia); talk('nick', nick);
  motion(mia).lookAt(sh.id === 'worse' ? studio.camera.position.clone() : NH.clone().add(V(0.3, 0, 0)));
  motion(nick).lookAt(MH.clone().add(V(0.25, 0, 0)));
  const chewing = (sh.id === 'later' || sh.id === 'complain') && !speaker;
  if (chewing) nick.lipSync = 0.15 + 0.3 * Math.abs(Math.sin(t * 7));
  const mF = { n1: 'g_determined', m1: 'g_determined', n2: 'g_determined', m2: 'g_sly', n3: 'g_sly', m3: 'g_determined', door: 'g_determined', theo: 'g_determined', leave: 'g_determined',
    reveal: 'g_happy', burrito: 'g_happy', baby: 'g_smugTease', ribs: 'g_giggle', love: 'g_teaseWink', kindof: 'g_sweet', miaName: 'g_sweet', gf: 'g_happy', problem: 'g_sweet',
    later: 'g_smile', stare: 'g_yanStare', complain: 'g_yanStare', box: 'g_yanStare', worse: 'g_evilE', backUp: 'g_evilE' };
  const nF = { n1: 'm_lidPanicBlush', m1: 'm_lidPanicBlush', n2: 'm_lidPanicBlush', m2: 'm_lidPanicBlush', n3: 'm_tired', m3: 'm_lidPanicBlush', door: 'm_lidPanicBlush', theo: 'm_lidPanicBlush', leave: 'm_lidPanicBlush',
    reveal: 'm_lidNervous', burrito: 'm_lidNervous', baby: 'm_lidNervous', ribs: 'm_lidNervous', love: 'm_lidBlush', kindof: 'm_lidShy', miaName: 'm_lidLove', gf: 'm_lidLove', problem: 'm_lidNervous',
    later: 'm_lidNervous', stare: 'm_lidNervous', complain: 'm_lidNervous', box: 'm_lidNervous', worse: 'm_lidNervous', backUp: 'm_lidNervous' };
  face(mia, mF[sh.id]); face(nick, nF[sh.id]);
  if (sh.id === 'reveal' || sh.id === 'burrito') nick.lipSync = Math.max(nick.lipSync || 0, 0.55);   /* mouth open: the burrito is coming */

  // ---------- CAMERA: straight angles, slow drifts only
  const up = V(0, 1, 0), mid = MH.clone().lerp(NH, 0.5);
  if (sh.id === 'n1' || sh.id === 'n2' || sh.id === 'n3') {   /* his face from above, her hair/shoulder edge at the top of frame */
    const d = sh.id === 'n2' ? 1.25 : 1.6; camMove(studio, NH.clone().add(V(0.55, d, 0.55)), NH.clone().add(V(0.5, d - 0.15, 0.5)), NH.clone().add(V(0, 0.1, 0)), NH.clone().add(V(0, 0.1, 0)), sh.id === 'n2' ? 28 : 32, u, { roll0: 4, roll1: 2 }); studio.dofAmt = 0.5;
  } else if (sh.id === 'm1' || sh.id === 'm2' || sh.id === 'm3') {   /* his point of view: looking up at her face */
    const eye = NH.clone().add(V(0.15, 0.4, 0.1)), d = MH.clone().sub(eye).normalize(); const dist = sh.id === 'm3' ? 0.45 : 0.25;
    camMove(studio, eye.clone().addScaledVector(d, dist), eye.clone().addScaledVector(d, dist + 0.2), MH.clone().add(V(0, -0.05, 0)), MH.clone().add(V(0, -0.05, 0)), sh.id === 'm3' ? 30 : 36, u, { roll0: -6, roll1: -4 }); studio.dofAmt = 0.4;
  } else if (sh.id === 'door') {   /* over the couch back toward the door: Theo walks in */
    const D = V(ROOM - 7.4, 2.6, 3.55); camMove(studio, V(ROOM - 3.2, 3.4, 5.0), V(ROOM - 3.4, 3.35, 4.9), D, D.clone().add(V(0, 0.2, 0)), 34, u); studio.dofAmt = 0.3;
  } else if (sh.id === 'theo') {   /* Theo frozen, eyes sliding */
    const TH = head(theo); camMove(studio, TH.clone().add(V(2.0, -0.15, 0.3)), TH.clone().add(V(1.8, -0.15, 0.28)), TH.clone().add(V(0, -0.3, 0)), TH.clone().add(V(0, -0.3, 0)), 30, u); studio.dofAmt = 0.5;
  } else if (sh.id === 'leave') {   /* from the corner: the couch BACK (her head over it, his feet on the armrest), Theo backing out */
    camMove(studio, V(ROOM - 3.0, 3.7, 6.0), V(ROOM - 3.1, 3.65, 5.95), V(ROOM - 6.6, 2.2, 2.9), V(ROOM - 6.7, 2.2, 2.9), 44, u); studio.dofAmt = 0.1;
  } else if (sh.id === 'reveal') {   /* SMASH CUT: the wide side shot - she's feeding him a giant burrito */
    { const T = MH.clone().lerp(NH, 0.45); camMove(studio, MH.clone().add(V(1.5, -0.7, -3.3)), MH.clone().add(V(1.4, -0.68, -3.1)), T, T, 40, u); studio.dofAmt = 0.15; }
  } else if (sh.id === 'burrito') {   /* insert: the burrito at his face, his face strained */
    const c = bc.clone().lerp(NH, 0.4); camMove(studio, c.clone().add(V(0.9, 0.7, -1.4)), c.clone().add(V(0.8, 0.65, -1.25)), c, c, 32, u); studio.dofAmt = 0.4;
  } else if (['baby', 'love', 'miaName', 'stare'].includes(sh.id)) {   /* Mia: from HIS point of view, looking up at her face */
    const eye = NH.clone().add(V(0.45, 0.35, -0.1)), d = MH.clone().sub(eye).normalize(); const dist = sh.id === 'stare' ? 0.15 : sh.id === 'miaName' ? 0.25 : 0.12;
    camMove(studio, eye.clone().addScaledVector(d, dist), eye.clone().addScaledVector(d, dist + 0.12), MH.clone().add(V(0, -0.08, 0)), MH.clone().add(V(0, -0.08, 0)), sh.id === 'stare' ? 34 : 38, u, { roll0: -5, roll1: -3 }); studio.dofAmt = 0.45;
  } else if (sh.id === 'worse') {   /* she turns to the lens */
    const dir = V(0.5, 0, -0.87).normalize(); camMove(studio, MH.clone().addScaledVector(dir, 1.6).add(V(0, -0.15, 0)), MH.clone().addScaledVector(dir, 1.45).add(V(0, -0.15, 0)), MH.clone().add(V(0, -0.2, 0)), MH.clone().add(V(0, -0.2, 0)), 30, u); studio.dofAmt = 0.5;
  } else if (['ribs', 'kindof', 'problem', 'complain'].includes(sh.id)) {   /* Nick: from her side, above, his face to the lens */
    const dist = sh.id === 'problem' ? 2.1 : 1.8; camMove(studio, NH.clone().add(V(-0.35, dist, 0.15)), NH.clone().add(V(-0.33, dist - 0.18, 0.14)), NH.clone().add(V(0.05, 0.1, 0.1)), NH.clone().add(V(0.05, 0.1, 0.1)), 34, u, { roll0: 2, roll1: 1 }); studio.dofAmt = 0.4;   /* straight above his face (the burrito comes in from the side) */
  } else if (sh.id === 'gf') {   /* cute two-shot */
    camMove(studio, mid.clone().add(V(1.3, 0.45, -2.3)), mid.clone().add(V(1.18, 0.42, -2.1)), mid.clone().add(V(0, -0.15, 0)), mid.clone().add(V(0, -0.15, 0)), 32, u); studio.dofAmt = 0.3;
  } else if (sh.id === 'later') {   /* an hour later: the same wide, dimmer - still sitting on him, watching him chew */
    { const T = MH.clone().lerp(NH, 0.45); camMove(studio, MH.clone().add(V(1.7, -0.6, -3.6)), MH.clone().add(V(1.6, -0.58, -3.4)), T, T, 38, u); studio.dofAmt = 0.15; }
  } else if (sh.id === 'box') {   /* push toward the One Wish Willow box on the nightstand */
    const B = R.box.getWorldPosition(V()); camMove(studio, B.clone().add(V(1.6, 0.6, 2.2)), B.clone().add(V(0.9, 0.35, 1.3)), B.clone().add(V(0, 0.25, 0)), B.clone().add(V(0, 0.2, 0)), 34, u); studio.dofAmt = 0.4;
  } else {   /* backUp: on her, turned to us */
    camMove(studio, MH.clone().add(V(0.75, -0.1, -1.35)), MH.clone().add(V(0.7, -0.1, -1.25)), MH.clone().add(V(0, -0.2, 0)), MH.clone().add(V(0, -0.2, 0)), 30, u); studio.dofAmt = 0.4;
  }
  if (sh.id === 'stare' || sh.id === 'complain') { if (mia.face) mia.face.noBlink = true; } else if (mia.face) mia.face.noBlink = false;

  // ---------- transitions, overlays, captions
  const fu = studio.final?.uniforms;
  if (fu) { if (fu.uWhip) fu.uWhip.value = 0; if (fu.uGlitch) fu.uGlitch.value = 0; if (fu.uLid) fu.uLid.value = 0; fu.uFade.value = sh.id === 'backUp' ? sm((t - sh.t0 - 0.5) / 0.4) : 0; fu.uRewind.value = sh.id === 'backUp' ? 1 : 0; if (fu.uGrain) fu.uGrain.value = 0; }
  drawOverlay(X.ov, sh, t);
  let txt = '', dlg = false; for (const l of TM.lines) for (const c of l.chunks) if (t >= c.start && t < c.end + 0.12) { txt = c.text; dlg = !!SPEAK[l.id]; }
  txt = txt.replace(/["“”]/g, '').trim(); X.cap.textContent = txt && dlg ? '“' + txt + '”' : txt;
  for (let k = 0; k < (a.warm || 1); k++) studio.render(k ? 0 : dt);
}
