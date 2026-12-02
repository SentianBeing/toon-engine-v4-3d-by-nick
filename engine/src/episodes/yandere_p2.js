// PART 2 - s83 "What If You Wished Your Crush Was Obsessed With You?"  (2026-11-28)
// "Then came the party." -> the old man: "Plus tax."
// Rules (memory): reference framing (chest-height, MCU singles, OTS with a soft foreground, establishing wide per place),
// scene blocking = narrate by ACTION (scene-blocking), extras alive + spaced (background-life), outdoor key = sun/moon (sky preset),
// dialogue subtitles in quotes. Sets: env/yandere_p2_sets.js.
// Render: node tools/render_scene.mjs src/episodes/yandere_p2.js <out.mp4> --sec 70.24 --fps 24 --look ref
import * as THREE from 'three';
import { buildBeats, applyBeats } from '../fx/beats.js';
import { buildImpacts, impactFx } from '../fx/impact.js';
import { frameGuard, coverSplits } from '../fx/coverage.js';
import { reachable } from '../acting.js';
import TM from './yandere_p2_timing.js';
import { buildParty, buildHouse, buildStreet, buildThrift, buildBoat, wishBox } from '../env/yandere_p2_sets.js';
import { Extras } from '../env/extras.js';
import { motion, ACT } from '../motion.js';
import { POSES } from '../rig.js';
import { canvasTex } from '../toon.js';
import { makeSky, sunLight } from '../env/outdoor.js';
import * as F from '../cam/framing.js';
import { reach, faceSpot } from '../ik.js';

// hands always land on something real (user rule): IK onto the target each frame, warm-started
const IKP = new Map();
function handsTo(ch, base, targets) {
  const prev = IKP.get(ch), pose = { ...base };
  for (const sd of Object.keys(targets)) if (prev?.['shoulder_' + sd]) { pose['shoulder_' + sd] = [...prev['shoulder_' + sd]]; pose['elbow_' + sd] = [...prev['elbow_' + sd]]; }
  for (const [sd, tg0] of Object.entries(targets)) { const tg = reachable(ch, sd, tg0); reach(ch, sd, tg, pose, { iters: prev ? 45 : 220 }); }
  IKP.set(ch, pose); motion(ch).pose(pose); return pose;
}
const hang = (ch, sd) => jw(ch, 'hip_' + sd, [(sd === 'L' ? 1 : -1) * ch.p.shoulderX * 1.35, -ch.p.thigh * 0.3, 0.1]);   // hand hanging relaxed beside the thigh
const pocket = (ch, sd) => jw(ch, 'spine', [(sd === 'L' ? 1 : -1) * 0.13, ch.p.pelvisH * 0.3, ch.p.shoulderX * 0.95]);   // hoodie front pocket
const jw = (ch, j, off = [0, 0, 0]) => { ch.root.updateMatrixWorld(true); return ch.J[j].localToWorld(new THREE.Vector3(...off)); };

const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
const PI = Math.PI, clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const sm = (x) => { x = clamp(x); return x * x * (3 - 2 * x); };
const accel = (u) => 0.62 * u + 0.38 * u * u;
const LN = Object.fromEntries(TM.lines.map((l) => [l.id, l]));
const norm = (s) => s.toLowerCase().replace(/[^a-z0-9']/g, '');
function W(id, w, n = 0) { const l = LN[id]; let k = 0; for (const x of l.words) if (norm(x.w).startsWith(norm(w))) { if (k++ === n) return x.s; } return l.start; }
const S0 = (id) => LN[id].start, E0 = (id) => LN[id].end;
export const TOTAL = TM.duration;
const SPEAK = { Q14: 'old', Q20: 'nick', Q21: 'old', Q22: 'nick', Q23: 'old', Q25: 'old' };
const SPLITS = { leave: [[0.45, 'nick', { ang: 0.25 }]] };   // coverage splits (fx/coverage.js)
const BEATS = buildBeats(TM, SPEAK); const IMPACTS = buildImpacts(TM, SPEAK);

const PARTY = 0, HOUSE = 200, STREET = 400, THRIFT = 600, BOAT = 800;
const SHOTS = [
  ['house', 0, 'house'], ['courage', S0('Q02') - 0.1, 'party'], ['across', S0('Q03') - 0.1, 'party'], ['reveal', S0('Q04') - 0.1, 'party'],
  ['nickSees', W('Q04', 'guy') - 0.05, 'party'], ['jaw', S0('Q05') - 0.1, 'party'], ['boat', S0('Q06') - 0.1, 'boat'], ['shades', S0('Q07') - 0.1, 'party'],
  ['night', S0('Q08') - 0.1, 'party'], ['moon', E0('Q08') + 0.05, 'party'], ['lookBack', S0('Q09') - 0.1, 'party'], ['leave', S0('Q09') + 1.0, 'party'],
  ['rainWide', S0('Q10') - 0.15, 'street'], ['rainTrack', W('Q10', 'it') - 0.05, 'street'], ['duck', S0('Q11') - 0.1, 'street'], ['shops', S0('Q12') - 0.1, 'street'],
  ['enter', S0('Q13') - 0.1, 'thrift'], ['old1', S0('Q14') - 0.1, 'thrift'], ['nickR', E0('Q14') - 0.05, 'thrift'], ['boxIns', S0('Q15') - 0.1, 'thrift'],
  ['logo', S0('Q16') - 0.1, 'thrift'], ['tag', S0('Q17') - 0.1, 'thrift'], ['tiny', S0('Q18') - 0.1, 'thrift'], ['disc', S0('Q19') - 0.1, 'thrift'],
  ['howMuch', S0('Q20') - 0.1, 'thrift'], ['four', S0('Q21') - 0.1, 'thrift'], ['stick', S0('Q22') - 0.1, 'thrift'], ['wish', S0('Q23') - 0.1, 'thrift'],
  ['lookUp', S0('Q24') - 0.1, 'thrift'], ['tax', S0('Q25') - 0.1, 'thrift'], ['end', E0('Q25') + 0.35, 'thrift'],
].map(([id, t0, loc]) => ({ id, t0: Math.max(0, t0), loc }));
SHOTS.forEach((s, i) => { s.t1 = i + 1 < SHOTS.length ? SHOTS[i + 1].t0 : TOTAL; });
export const SHOT_LIST = SHOTS;
const SH = Object.fromEntries(SHOTS.map((s) => [s.id, s]));
const WHIPS = new Set(['boat', 'shades', 'rainWide', 'enter']);

const MIA = { hair: 'goldCurls', hoops: '#f2b630', outfit: 'blouseCardi', collarBow: '#e0306e', skirtLen: 0.5,
  colors: { hair: '#ffd23a', hairDark: '#e0961a', hairLight: '#fff6b8', hairLine: '#b4680e', top: '#fbf6f2', outer: '#f4a6c6', skirt: '#4a2a5a', pants: '#4a2a5a', accent: '#ffffff', shoe: '#2a1a2e' },
  face: { sultry: 0.62, colorIris: true, irisDark: '#5a1a7a', irisLight: '#e070d8' } };
// the shopkeeper (user's design): older, long brown hair (grey at the temples), curly brown beard, no glasses, relaxed + chill, layered (tee + open flannel)
const OLD = { id: 'old', build: 'male', glasses: null, hair: 'longPart', outfit: 'flannelTee', beard2d: { color: '#6b4a30', dark: '#3a2414', light: '#a07a52' }, shoe: 'oxford',
  colors: { hair: '#5a3a22', hairDark: '#3a2414', hairLight: '#9a8a7a', top: '#6a7048', graphic: '', outer: '#8a5a32', pants: '#3a3a44', shoe: '#2a1a12' }, face: { eyeR: 0.07, wrinkles: true } };

// ------------------------------------------------------------------ build
let X = null;
function head(ch) { ch.root.updateMatrixWorld(true); return ch.J.head.localToWorld(V(0, ch.p.headR * 0.92, 0)); }
function standAt(ch, x, z, ry, y = 0) { ch.rootY = y; ch.root.position.set(x, y, z); ch.root.rotation.set(0, ry, 0); }
const faceTo = (a, b) => Math.atan2(b.x - a.x, b.z - a.z);
function cupFor(ch) {
  const g = new THREE.Group(), c = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.07, 0.22, 14), new THREE.MeshToonMaterial({ color: '#d8262e' })); c.position.y = 0.11; g.add(c);
  const r = new THREE.Mesh(new THREE.CylinderGeometry(0.102, 0.102, 0.03, 14), new THREE.MeshToonMaterial({ color: '#f4f4f4' })); r.position.y = 0.205; g.add(r);
  ch.J.wrist_R.add(g); g.position.set(0, -0.12, 0.07); return g;
}
function newspaper() {
  const t = canvasTex(512, 384, (ctx, w, h) => { ctx.fillStyle = '#e8e2d2'; ctx.fillRect(0, 0, w, h); ctx.fillStyle = '#1a1a1a'; ctx.font = '900 44px Georgia, serif'; ctx.textAlign = 'center'; ctx.fillText('THE DAILY GAZETTE', w / 2, 52); ctx.fillRect(20, 64, w - 40, 3);
    ctx.font = '800 30px Georgia, serif'; ctx.fillText('STORM TO LAST ALL WEEK', w / 2, 104); ctx.fillStyle = '#7a7a7a'; ctx.fillRect(24, 122, 200, 130);
    ctx.fillStyle = '#4a4a4a'; for (let c = 0; c < 2; c++) for (let i = 0; i < 16; i++) ctx.fillRect(c === 0 ? 236 : 24, (c === 0 ? 124 : 264) + i * 8, c === 0 ? 250 : w - 48, 3);
    for (let i = 0; i < 12; i++) ctx.fillRect(24 + (i % 2) * 240, 290 + Math.floor(i / 2) * 14, 220, 3); });
  t.colorSpace = THREE.SRGBColorSpace;
  const m = new THREE.Mesh(new THREE.PlaneGeometry(1.8, 1.3, 8, 4), new THREE.MeshStandardMaterial({ map: t, roughness: 0.9, side: THREE.DoubleSide }));
  const p = m.geometry.attributes.position; for (let i = 0; i < p.count; i++) p.setZ(i, -0.08 * Math.cos(p.getX(i) / 0.9 * PI / 2) + 0.03 * Math.sin(p.getY(i) * 3)); m.geometry.computeVertexNormals();
  m.castShadow = true; return m;
}

function build(studio) {
  studio.clear(); if (studio.bg) studio.bg.visible = false;
  const sets = { party: buildParty(PARTY), house: buildHouse(HOUSE), street: buildStreet(STREET), thrift: buildThrift(THRIFT), boat: buildBoat(BOAT) };
  for (const k in sets) studio.scene.add(sets[k].root);
  const nick = studio.add('mc2NoHat', { id: 'nick' }), mia = studio.add('girl', { id: 'mia', ...MIA }), brad = studio.add('bradS74', { id: 'brad' }), old = studio.add('gupta', OLD);
  const cast = { nick, mia, brad, old };
  for (const c of Object.values(cast)) { c.anim = null; c.autoBlink = false; }
  const M = {}; for (const k in cast) M[k] = motion(cast[k]);
  const miaCup = cupFor(mia), bradCup = cupFor(brad);
  const paper = newspaper(); studio.scene.add(paper);
  const box = wishBox(); box.position.set(THRIFT + 2.7, 2.22, -1.45); box.rotation.y = -0.3; studio.scene.add(box);
  // ---- party life: dancing groups along his path, people with cups talking, two on the sofa, one on the phone by the wall
  const exP = new Extras(studio, { seed: 52, cast: [nick, mia, brad], minGap: 1.6, keepOut: [[-11.5, 4.6, -7.0, 7.4], [-7.6, 1.8, -2.8, 4.8], [-3.2, -1.0, 1.6, 2.2], [3.4, -5.2, 8.8, -1.8]] });
  exP.dance([-5.6, 6.8], 3); exP.dance([-9.0, 0.5], 2); exP.dance([-1.6, 4.9], 3); exP.dance([-5.2, -1.4], 2); exP.dance([3.0, 4.6], 3); exP.dance([9.6, 2.0], 2);
  const gA = exP.group([10.2, -1.6], 2), gB = exP.group([-0.4, -6.4], 3); for (const g of [gA, gB]) if (g) g.members.forEach((c, i) => { if (i % 2 === 0) exP.cup(c); });
  exP.sit([-10.0, -5.3], 0, { seat: 1.45 }); exP.sit([-7.4, -5.3], 0, { seat: 1.45, phone: true });
  exP.lean([12.2, 5.6], -PI / 2, { phone: true });
  // the pair that dances out of the line to reveal Mia + Brad
  const clear = exP.dance([2.4, -0.9], 2);
  // ---- outside the house: two on the lawn with cups, one on the phone
  const exH = new Extras(studio, { seed: 61, cast: [nick], keepOut: [[-1.5, 0, 5.5, 40], [-6, 9, 6, 21]] });
  const gH = exH.group([-8.5, 6.5], 2); if (gH) gH.members.forEach((c) => exH.cup(c)); exH.phone([7.5, 5.5], -0.6); exH.dance([-17, 22.5], 3); exH.dance([-27, 22.0], 2); exH.group([-14, 9.0], 3);
  // overlays + captions
  let ov = document.getElementById('yov'); if (!ov) { ov = document.createElement('canvas'); ov.id = 'yov'; document.body.appendChild(ov); }
  ov.width = 1920; ov.height = 1080; ov.style.cssText = 'position:fixed;inset:0;width:100vw;height:100vh;z-index:150;pointer-events:none';
  let cap = document.getElementById('cap'); if (!cap) { cap = document.createElement('div'); cap.id = 'cap'; document.body.appendChild(cap); }
  cap.style.cssText = 'position:fixed;left:0;right:0;bottom:7%;text-align:center;z-index:200;font:700 5.2vh Fredoka,sans-serif;color:#fff;-webkit-text-stroke:0.9vh #11142a;paint-order:stroke fill;letter-spacing:0.02em';
  const L0 = { amb: studio.ambient.intensity, ambC: studio.ambient.color.clone(), hemi: studio.hemi?.intensity, hemiC: studio.hemi?.color.clone(), hemiG: studio.hemi?.groundColor.clone(), key: studio.dusk?.key.intensity, keyC: studio.dusk?.key.color.clone(), rim: studio.rim?.intensity, rimC: studio.rim?.color.clone() };
  const sky = makeSky(studio, 'night'); sky.group.visible = false; studio.scene.fog = null; studio.sunDir = null;
  X = { sky, skyMode: null, studio, sets, cast, M, miaCup, bradCup, paper, box, exP, exH, clear, ov, cap, L0, last: 0, expr: {} };
}

// ------------------------------------------------------------------ helpers
const face = (ch, e) => { if (X.expr[ch.root.uuid] !== e) { X.expr[ch.root.uuid] = e; ch.setExpression(e); } };
function camMove(studio, p0, p1, t0, t1, fov, u, { ease = accel, roll0 = 0, roll1 = 0, fov1 } = {}) {
  const k = ease(u), pos = p0.clone().lerp(p1, k), tgt = t0.clone().lerp(t1, k);
  studio.setCamera({ pos: pos.toArray(), target: tgt.toArray(), fov: fov1 ? fov + (fov1 - fov) * k : fov, roll: roll0 + (roll1 - roll0) * k });
}
const ots = (studio, spk, lis, u, o = {}) => F.ots(studio, spk, lis, u, { side: o.side ?? 1, wide: o.wide ?? 1.25 });
const single = (studio, spk, lis, u, o = {}) => F.single(studio, spk, lis, u, { side: o.side ?? 1, size: o.size || 'MCU', angle: o.angle ?? 38 });
const partyFog = new THREE.Fog('#1c1026', 16, 60), thriftFog = new THREE.Fog('#120c0a', 9, 30);
function setLight(studio, loc) {
  const L = X.L0;
  studio.ambient.intensity = L.amb; studio.ambient.color.copy(L.ambC);
  if (studio.hemi) { studio.hemi.intensity = L.hemi; studio.hemi.color.copy(L.hemiC); studio.hemi.groundColor.copy(L.hemiG); }
  if (studio.dusk) { studio.dusk.key.intensity = L.key; studio.dusk.key.color.copy(L.keyC); }
  if (studio.rim) { studio.rim.intensity = L.rim; studio.rim.color.copy(L.rimC); }
  if (loc === 'party') {   // dark room, warm pink key on faces, cyan rim, the practicals do the rest
    studio.ambient.color.set('#6a4a8a'); studio.ambient.intensity = L.amb * 0.42;
    if (studio.hemi) { studio.hemi.color.set('#ff9ad8'); studio.hemi.groundColor.set('#1a1030'); studio.hemi.intensity = (L.hemi || 0.5) * 0.45; }
    if (studio.dusk) { studio.dusk.key.color.set('#ffd0dc'); studio.dusk.key.intensity = L.key * 0.6; }
    if (studio.rim) { studio.rim.color.set('#3fd8ff'); studio.rim.intensity = (L.rim || 0.5) * 2.2; }
  } else if (loc === 'house') {
    studio.ambient.color.set('#5a6aa8'); studio.ambient.intensity = L.amb * 0.5;
    if (studio.rim) { studio.rim.color.set('#ff6ac0'); studio.rim.intensity = (L.rim || 0.5) * 1.6; }
  } else if (loc === 'street') {   // rainy night: cool moon-ish key, sodium rim
    studio.ambient.color.set('#4a5a8a'); studio.ambient.intensity = L.amb * 0.45;
    if (studio.hemi) { studio.hemi.color.set('#6a7ab8'); studio.hemi.groundColor.set('#141826'); studio.hemi.intensity = (L.hemi || 0.5) * 0.5; }
    if (studio.rim) { studio.rim.color.set('#ffa850'); studio.rim.intensity = (L.rim || 0.5) * 2.0; }
  } else if (loc === 'thrift') {   // the bulb is the key: almost no fill, a cool edge from the window
    studio.ambient.color.set('#5a4440'); studio.ambient.intensity = L.amb * 0.38;
    if (studio.hemi) { studio.hemi.color.set('#8a6a50'); studio.hemi.groundColor.set('#0a0806'); studio.hemi.intensity = (L.hemi || 0.5) * 0.3; }
    if (studio.dusk) { studio.dusk.key.color.set('#ffc890'); studio.dusk.key.intensity = L.key * 0.3; }
    if (studio.rim) { studio.rim.color.set('#7aa0ff'); studio.rim.intensity = (L.rim || 0.5) * 1.3; }
  }
}
const flashEnv = (t, t0) => { const k = t - t0; if (k < 0 || k > 0.7) return 0; return Math.exp(-k * 7) * (k < 0.08 || (k > 0.14 && k < 0.22) ? 1 : 0.35); };
const LIGHTNING = [W('Q10', 'raining') + 0.1, W('Q12', 'closed') + 0.4, W('Q24', 'looked'), E0('Q25') + 0.5];

// ------------------------------------------------------------------ overlays
const FONT = "'Fredoka', sans-serif";
function star(g, x, y, s, a = 1) { g.save(); g.globalAlpha = a; g.translate(x, y); g.fillStyle = '#ffffff'; g.shadowColor = '#fff6c0'; g.shadowBlur = 30; g.beginPath(); for (let i = 0; i < 8; i++) { const r = i % 2 ? s * 0.22 : s, an = i * PI / 4 - PI / 2; g.lineTo(Math.cos(an) * r, Math.sin(an) * r); } g.closePath(); g.fill(); g.restore(); }
function scr(v, cam) { const p = v.clone().project(cam); return [(p.x + 1) / 2 * 1920, (1 - p.y) / 2 * 1080, p.z < 1]; }
function drawOverlay(ov, sh, t, studio) {
  const g = ov.getContext('2d'); g.clearRect(0, 0, ov.width, ov.height);
  const cam = studio.camera, { brad, old } = X.cast;
  if (sh.id === 'jaw') {   // the jawline glint
    const j = brad.J.head.localToWorld(V(brad.p.headR * 0.35, -brad.p.headR * 0.75, brad.p.headR * 0.55)), [x, y, ok] = scr(j, cam), k = (t - W('Q05', 'jawline')) / 0.6;
    if (ok && k > 0 && k < 1) star(g, x, y, 70 * Math.sin(k * PI), Math.sin(k * PI));
  }
  if (sh.id === 'shades') {   // glint off the lenses as he pushes them up
    const j = brad.J.head.localToWorld(V(-brad.p.headR * 0.3, 0.02, brad.p.headR * 0.95)), [x, y, ok] = scr(j, cam), k = (t - W('Q07', 'indoors')) / 0.5;
    if (ok && k > 0 && k < 1) star(g, x, y, 60 * Math.sin(k * PI), Math.sin(k * PI));
  }
  if (sh.id === 'logo' || sh.id === 'tag') { for (let i = 0; i < 5; i++) { const k = ((t * 0.9 + i * 0.23) % 1); star(g, 360 + ((i * 397) % 1200), 220 + ((i * 271) % 600), 34 * Math.sin(k * PI), Math.sin(k * PI) * 0.9); } }
  if (sh.id === 'tag') {   // the commercial: each word pops in on its beat
    const pop = (k) => { const x = clamp(k); return x <= 0 ? 0 : 1 - Math.pow(1 - x, 3) + Math.sin(x * PI) * 0.25; };
    const words = [['ONE', 'Q17', 'ONE', 0, 400, 190, '#e8304a'], ['WISH', 'Q17', 'WISH', 0, 820, 190, '#f28a2e'], ['WILLOW!', 'Q17', 'WILLOW', 0, 1390, 190, '#3fa84a'],
      ['Snap it.', 'Q17', 'Snap', 0, 520, 880, '#2f7fd6'], ['Wish it.', 'Q17', 'Wish', 1, 960, 880, '#9a4ad0'], ['Get it!', 'Q17', 'Get', 0, 1400, 880, '#e8304a']];
    g.textAlign = 'center'; g.textBaseline = 'middle';
    for (const [txt, id, w, n, x, y, col] of words) { const k = pop((t - W(id, w, n)) / 0.22); if (k <= 0) continue; g.save(); g.translate(x, y); g.scale(k, k); g.rotate(Math.sin(x) * 0.08);
      g.font = `800 ${y < 500 ? 128 : 104}px ${FONT}`; g.lineWidth = 22; g.strokeStyle = '#2a1a4a'; g.strokeText(txt, 0, 0); g.fillStyle = col; g.fillText(txt, 0, 0); g.restore(); }
  }
  if (sh.id === 'disc') { const a = clamp((t - sh.t0) / 0.4) * 0.25; g.fillStyle = `rgba(0,0,0,${a})`; g.fillRect(0, 0, 1920, 1080); }
  if (sh.id === 'lookUp' || sh.id === 'tax') {   // the glasses glint
    const j = old.J.head.localToWorld(V(-old.p.headR * 0.28, -0.02, old.p.headR * 0.98)), [x, y, ok] = scr(j, cam), k = (t - W('Q24', 'up') - 0.15) / 0.45;
    if (ok && k > 0 && k < 1) star(g, x, y, 55 * Math.sin(k * PI), Math.sin(k * PI));
  }
}

// ------------------------------------------------------------------ per frame
export default async function (studio, a = {}) {
  const t = a.t || 0;
  if (!X || (a.frame === 0 && X.last > t)) build(studio);
  const dt = Math.max(0, Math.min(0.1, t - X.last)) || 1 / 24; X.last = t;
  const { sets, cast, M } = X, { nick, mia, brad, old } = cast;
  const sh = SHOTS.find((s) => t < s.t1) || SHOTS[SHOTS.length - 1], u = clamp((t - sh.t0) / (sh.t1 - sh.t0));
  const loc = sh.loc;
  for (const n in sets) sets[n].root.visible = n === loc;
  for (const p of X.exP.people) p.ch.root.visible = loc === 'party';
  for (const p of X.exH.people) p.ch.root.visible = loc === 'house';
  X.paper.visible = loc === 'thrift'; X.box.visible = loc === 'thrift';
  const skyMode = loc === 'house' ? 'night' : loc === 'street' ? 'rain' : loc === 'boat' ? 'sunset' : null;
  if (skyMode !== X.skyMode) { X.skyMode = skyMode; if (skyMode) { X.sky.set(skyMode); X.sky.group.visible = true; } else { X.sky.group.visible = false; studio.sunDir = null; } }
  setLight(studio, loc);
  if (X.skyMode) sunLight(studio, X.skyMode);
  if (loc === 'house' || loc === 'street') { if (studio.dusk) studio.dusk.key.intensity *= 0.45; studio.ambient.intensity *= 0.8; }
  if (loc === 'party') studio.scene.fog = partyFog; else if (loc === 'thrift') studio.scene.fog = thriftFog; else if (!skyMode) studio.scene.fog = null;
  studio.dofAmt = 0;
  for (const c of Object.values(cast)) { c.root.visible = false; c.lipSync = null; const m = motion(c); m.talk(0); m.listen(0); m.walk(0); m.lookAt(null); m.handsFree = true; if (c.face) c.face.lookOverride = null; }
  X.miaCup.visible = X.bradCup.visible = loc === 'party';
  let speaker = null; for (const id in SPEAK) if (t >= S0(id) && t < E0(id)) speaker = SPEAK[id];
  const talk = (who, ch) => { if (speaker === who) { ch.lipSync = TM.envelope[Math.round(t * 24)] || 0; motion(ch).talk(0.55); } else if (speaker) motion(ch).listen(0.6); };
  const show = (...cs) => cs.forEach((c) => { c.root.visible = true; });
  let flash = 0; for (const lt of LIGHTNING) flash = Math.max(flash, flashEnv(t, lt));

  // ================================================================ THE HOUSE (exterior)
  if (loc === 'house') {
    const z = 24 - (t - sh.t0) * 1.3, xo = z > 15 ? 5.4 : 5.4 - (15 - z) * 0.5; standAt(nick, HOUSE + xo, z, z > 15 ? PI : PI - 0.46);   /* up the drive, round the fountain, toward the door */ show(nick); motion(nick).walk(1.2); face(nick, 'm_nervous');
    M.nick.pose('stand');
    camMove(studio, V(HOUSE + 16, 26, 74), V(HOUSE + 7, 5.2, 34), V(HOUSE, 9, -2), V(HOUSE + 1, 6.5, 0), 42, u, { ease: sm, roll0: 0, roll1: 1.2 });   // crane down the lamp-lined drive onto the mansion   // crane down onto the house + him walking up
    X.exH.update(t, dt); sets.house.update(t);
  }

  // ================================================================ THE PARTY
  if (loc === 'party') {
    const MP = V(5.0, 0, -3.4), BP = V(6.9, 0, -3.5);
    standAt(mia, MP.x, MP.z, faceTo(MP, BP) + 0.35); standAt(brad, BP.x, BP.z, faceTo(BP, MP) - 0.3);
    show(mia, brad, nick);
    // Mia + Brad: laughing together over cups (she touches his arm, laughs with her head back); he holds court
    const laughB = Math.sin(t * 1.3) > -0.2;
    const mBase = { ...ACT.stand, shoulder_R: [-30, 0, -6], elbow_R: [-95, 0, 0], shoulder_L: [4, 0, 6], elbow_L: [-14, 0, 0], head: laughB ? [-8, 0, 6] : [2, 0, 3] };
    const bArm = jw(brad, 'shoulder_R').lerp(jw(brad, 'elbow_R'), 0.55), bArm2 = jw(brad, 'shoulder_L').lerp(jw(brad, 'elbow_L'), 0.55), near = bArm.distanceTo(head(mia)) < bArm2.distanceTo(head(mia)) ? bArm : bArm2;
    if (laughB && (sh.id !== 'jaw' && sh.id !== 'shades')) handsTo(mia, mBase, { L: near }); else { IKP.delete(mia); M.mia.pose(mBase); }
    const pocket = jw(brad, 'hip_L', [0.1, -0.15, 0.22]);
    if (sh.id !== 'shades' && sh.id !== 'jaw') handsTo(brad, { ...ACT.stand, shoulder_R: [-30, 0, -8], elbow_R: [-95, 0, 0], chest: [-4, 0, 0] }, { L: pocket });
    mia.lipSync = laughB ? Math.max(0, Math.sin(t * 9)) * 0.45 : null; brad.lipSync = !laughB ? Math.max(0, Math.sin(t * 11)) * 0.5 : Math.max(0, Math.sin(t * 7)) * 0.3;
    motion(mia).lookAt(head(brad)); motion(brad).lookAt(head(mia).lerp(V(0, 4, 4), 0.15));
    face(mia, laughB ? 'g_xd' : 'g_happy'); face(brad, laughB ? 'm_smug' : 'm_cocky' in {} ? 'm_cocky' : 'm_smug');
    // Nick: door -> the courage beat -> walking through the party -> sees them -> leaves
    let np = V(-10.7, 0, 6.0), nry = PI / 2, nw = 0;
    const path = (k) => V(-10.4, 0, 6.0).lerp(V(0.4, 0, 0.6), k);
    if (sh.id === 'courage') {
      nry = PI / 2 + 0.2;
      const b = t - sh.t0;   // breath in, fix the hair, clench a fist
      if (b < 0.8) { standAt(nick, -10.7, 6.0, PI / 2 + 0.2); handsTo(nick, { ...ACT.stand, chest: [-8 * Math.sin(clamp(b / 0.8) * PI), 0, 0] }, { L: hang(nick, 'L'), R: hang(nick, 'R') }); }
      else if (b < 1.5) { standAt(nick, -10.7, 6.0, PI / 2 + 0.2); const hk = Math.sin(clamp((b - 0.8) / 0.7) * PI); handsTo(nick, { ...ACT.stand, head: [4, 0, -4] }, { R: jw(nick, 'head', [-nick.p.headR * 0.78, nick.p.headR * (0.7 + 0.12 * hk), nick.p.headR * (0.35 - 0.15 * hk)]) }); }
      else { standAt(nick, -10.7, 6.0, PI / 2 + 0.2); handsTo(nick, { ...ACT.stand, head: [-4, 0, 0] }, { R: jw(nick, 'chest', [-0.05, 0.25, 0.42]) }); }
      face(nick, b < 1.5 ? 'm_nervous' : 'm_determined');
    } else if (sh.id === 'across') {
      const k = clamp((t - sh.t0) / 5.2); np = path(k); nry = faceTo(V(-10.4, 0, 6), V(0.4, 0, 0.6)); nw = 1.2; M.nick.pose('stand'); face(nick, 'm_nervous'); motion(nick).lookAt(head(mia));
    } else if (sh.id === 'reveal' || sh.id === 'nickSees' || sh.id === 'jaw' || sh.id === 'shades' || sh.id === 'night' || sh.id === 'moon') {
      np = path(1); nry = faceTo(np, MP.clone().lerp(BP, 0.5)); M.nick.pose(sh.id === 'reveal' ? 'stand' : { ...ACT.stand, chest: [5, 0, 0], shoulder_L: [8, 0, 3], shoulder_R: [8, 0, -3] });
      motion(nick).lookAt(head(mia));
      face(nick, sh.id === 'reveal' ? (u < 0.45 ? 'm_happy' : 'm_lidNervous') : sh.id === 'nickSees' ? (u < 0.4 ? 'm_lidNervous' : 'm_sad') : sh.id === 'night' ? 'm_lidFlat' : 'm_sad');
    } else if (sh.id === 'lookBack' || sh.id === 'leave') {
      const tTurn = SH.leave.t0 + 0.1, k = clamp((t - tTurn - 0.2) / (SH.leave.t1 - tTurn)), turn = sm((t - tTurn) / 0.5);   // a beat: he looks at her, sad... then turns
      np = path(1).lerp(V(-6.5, 0, 3.6), sm(k) * 0.75); const away = faceTo(path(1), V(-6.5, 0, 3.6)), toward = faceTo(path(1), MP);
      nry = toward + (away - toward) * turn; nw = turn > 0.6 ? 1.0 : 0; handsTo(nick, { ...ACT.stand, chest: [6 + 4 * (1 - turn), 0, 0], head: [8 * (1 - turn), 0, -5 * (1 - turn)] }, { L: hang(nick, 'L'), R: hang(nick, 'R') }); motion(nick).lookAt(turn < 0.4 ? head(mia) : null); face(nick, turn < 0.4 ? 'm_sadSoft' in {} ? 'm_sad' : 'm_sad' : 'm_sad');
    }
    standAt(nick, np.x, np.z, nry); motion(nick).walk(nw);
    // the dancing pair in front of the island drifts aside for the reveal
    if (X.clear) { const k = sm((t - SH.reveal.t0 + 0.25) / 0.9); X.clear.members.forEach((c, i) => { c.root.position.z = -0.9 + (i ? 0.75 : -0.75) * 0 + Math.cos(i * PI) * 0.75 + k * 3.6 + (i ? 0.75 : 0) * 0; c.root.position.x = 2.4 + (i ? 0.75 : -0.75) + k * (i ? 1.2 : -0.6); }); }
    // cameras
    const NH = head(nick), MH = head(mia), BH = head(brad), MB = MH.clone().lerp(BH, 0.5);
    if (sh.id === 'courage') { studio.setCamera({ pos: NH.clone().add(V(3.0, -0.45, -0.9)).toArray(), target: NH.clone().add(V(0, -0.55, 0)).toArray(), fov: 32, roll: -1 }); studio.dofAmt = 0.45; }
    else if (sh.id === 'across') { const d = V(0.86, 0, -0.52); const p = NH.clone().addScaledVector(d, -2.4).add(V(-0.35, -0.2, -0.75)); studio.setCamera({ pos: p.toArray(), target: NH.clone().addScaledVector(d, 4).add(V(0, -0.8, 0)).toArray(), fov: 38, roll: 1.5 * Math.sin(t * 2) }); studio.dofAmt = 0.25; }   // follow behind his shoulder
    else if (sh.id === 'reveal') { const d = MB.clone().sub(NH).setY(0).normalize(), r = V(-d.z, 0, d.x); camMove(studio, NH.clone().addScaledVector(d, -1.5).addScaledVector(r, 0.85).add(V(0, -0.2, 0)), NH.clone().addScaledVector(d, -1.2).addScaledVector(r, 0.85).add(V(0, -0.22, 0)), MB.clone().add(V(0, -0.6, 0)), MB.clone().add(V(0, -0.6, 0)), 32, u); studio.dofAmt = 0.9; }
    else if (sh.id === 'nickSees') single(studio, nick, mia, u, { side: -1 });
    else if (sh.id === 'jaw') { const d = MH.clone().sub(BH).setY(0).normalize(), r = V(-d.z, 0, d.x); camMove(studio, BH.clone().addScaledVector(r, -2.9).addScaledVector(d, 0.5).add(V(0, -1.05, 0)), BH.clone().addScaledVector(r, -2.3).addScaledVector(d, 0.4).add(V(0, -0.95, 0)), BH.clone().add(V(0, -0.35, 0)), BH.clone().add(V(0, -0.3, 0)), 30, u, { ease: (x) => x * x }); studio.dofAmt = 0.6; M.brad.pose({ ...ACT.stand, shoulder_R: [-30, 0, -8], elbow_R: [-95, 0, 0], head: [-12, 0, 0], chest: [-6, 0, 0] }); face(brad, 'm_smug'); brad.lipSync = null; motion(brad).lookAt(BH.clone().add(r.clone().multiplyScalar(-5)).add(V(0, 1.2, 0))); }
    else if (sh.id === 'shades') {
      const k = sm((t - W('Q07', 'sunglasses') + 0.25) / 0.35) * (1 - sm((t - W('Q07', 'indoors') - 0.4) / 0.4));
      const rest = jw(brad, 'hip_L', [0.1, -0.15, 0.22]), bridge = faceSpot(brad, 'eyes').add(V(0, 0.02, 0)); handsTo(brad, { ...ACT.stand, shoulder_R: [-30, 0, -8], elbow_R: [-95, 0, 0], head: [-6 * k, 0, 0] }, { L: rest.lerp(bridge, k) }); face(brad, 'm_smug'); brad.lipSync = null;
      motion(brad).lookAt(studio.camera.position.clone().lerp(head(mia), 0.6));
      { const dn = head(nick).sub(BH).setY(0).normalize().applyAxisAngle(V(0, 1, 0), 0.85); camMove(studio, BH.clone().addScaledVector(dn, 3.9).add(V(0, -0.55, 0)), BH.clone().addScaledVector(dn, 3.5).add(V(0, -0.52, 0)), BH.clone().add(V(0, -0.7, 0)), BH.clone().add(V(0, -0.66, 0)), 32, u); studio.dofAmt = 0.55; }
    }
    else if (sh.id === 'night') { F.single(studio, nick, mia, u, { side: -1, size: 'CU', angle: 22, push: 0.02, roll: 0 }); }
    else if (sh.id === 'moon') { const w = X.sets.party.moonWin; camMove(studio, w.clone().add(V(0.6, -0.4, 6.0)), w.clone().add(V(0.5, -0.35, 5.2)), w.clone().add(V(0, 0, 0)), w.clone(), 30, u); }
    else if (sh.id === 'lookBack') { single(studio, nick, mia, u, { side: -1, angle: 30 }); studio.dofAmt = 0.6; }
    else if (sh.id === 'leave') { ots(studio, nick, mia, u, { side: -1, wide: 1.7 }); studio.dofAmt = 0.9; }
    X.exP.update(t, dt); sets.party.update(t);
    for (const c of X.clear ? X.clear.members : []) c.root.visible = true;
  }

  // ================================================================ BRAD'S BOAT (cutaway)
  if (loc === 'boat') {
    const B = sets.boat; sets.boat.update(t); B.root.updateMatrixWorld(true);
    const bow = B.boat.localToWorld(V(0, 1.47, -4.6)); standAt(brad, bow.x, bow.z, PI - 0.5, bow.y); brad.root.rotation.z = B.boat.rotation.z; show(brad);
    handsTo(brad, { ...ACT.stand, hip_L: [0, 0, 8], hip_R: [0, 0, -8], head: [-10, 0, 0], chest: [-6, 0, 0] }, { L: jw(brad, 'hip_L', [brad.p.shoulderX * 1.2, 0.18, 0.0]), R: jw(brad, 'hip_R', [-brad.p.shoulderX * 1.2, 0.18, 0.0]) });   // hands on hips, chin up
    face(brad, 'm_smug'); motion(brad).lookAt(V(BOAT - 20, 7, -40));
    const BHd = head(brad); camMove(studio, V(BOAT - 7.5, 1.4, -13.5), V(BOAT - 6.4, 1.6, -12.2), BHd.clone().add(V(0, -1.4, 0)), BHd.clone().add(V(0, -1.1, 0)), 36, u, { roll0: -4, roll1: -2 });
  }

  // ================================================================ RAINY STREET
  if (loc === 'street') {
    const S = sets.street; S.update(t); S.flash(flash);
    const ox = STREET; let np, nw = 1.15, nry = PI / 2;
    if (sh.id === 'rainWide') np = V(ox - 20.5 + (t - sh.t0) * 1.1, 0, -5.4);
    else if (sh.id === 'rainTrack') np = V(ox - 18.6 + (t - sh.t0) * 1.1, 0, -5.4);
    else if (sh.id === 'duck') { const k = (t - sh.t0); np = V(ox - 12 + k * 2.0, 0, -5.4); nw = 2.0; }   // he spots the light and hurries
    else { const k = clamp((t - W('Q12', 'closed') - 0.2) / 1.6); np = V(ox - 1.5, 0, -5.4).lerp(V(ox + 3.2, 0, -8.8), sm(k)); nw = k > 0 && k < 1 ? 1.6 : 0; nry = k > 0 ? faceTo(V(ox - 1.5, 0, -5.4), V(ox + 3.2, 0, -8.8)) : PI / 2; if (k >= 1) nick.root.visible = false; }
    standAt(nick, np.x, np.z, nry); show(nick); if (sh.id === 'shops' && t > W('Q12', 'closed') + 1.85) nick.root.visible = false;
    motion(nick).walk(nw); handsTo(nick, { ...ACT.stand, chest: [12, 0, 0], head: [10, 0, 0] }, { L: jw(nick, 'shoulder_R').lerp(jw(nick, 'elbow_R'), 0.45).add(V(0, 0, 0)).addScaledVector(V(Math.sin(nry), 0, Math.cos(nry)), 0.18), R: jw(nick, 'shoulder_L').lerp(jw(nick, 'elbow_L'), 0.45).addScaledVector(V(Math.sin(nry), 0, Math.cos(nry)), 0.18) });   // hunched, arms wrapped round himself
    face(nick, 'm_sad');
    const NH = head(nick);
    if (sh.id === 'rainWide') camMove(studio, V(ox - 13, 3.2, 9), V(ox - 13.6, 3.1, 8.2), V(ox - 19, 3.0, -5.5), V(ox - 18.6, 3.0, -5.5), 36, u);
    else if (sh.id === 'rainTrack') { studio.setCamera({ pos: NH.clone().add(V(0.4, -0.5, 4.4)).toArray(), target: NH.clone().add(V(0.2, -0.7, 0)).toArray(), fov: 32, roll: 0.5 }); studio.dofAmt = 0.5; }
    else if (sh.id === 'duck') { const H = head(nick); camMove(studio, H.clone().add(V(3.4, 0.25, 3.0)), H.clone().add(V(2.8, 0.2, 2.6)), H.clone().add(V(0, -0.45, 0)), H.clone().add(V(0.5, -0.45, 0)), 36, u); }   /* 2026-11-30: tracking ahead of him from the street side (the lamp post no longer blocks him) */   // down the row: one window glowing
    else {   // establishing: the three shopfronts. pan thrift -> laundromat -> closed-down shop -> settle on the thrift door
      const tl = W('Q12', 'laundromat'), tc = W('Q12', 'closed'), te = tc + 0.9;
      const xs = t < tl ? -11 * sm((t - sh.t0) / (tl - sh.t0)) : t < tc ? -11 + 22 * sm((t - tl) / (tc - tl)) : 11 - 9 * sm((t - tc) / (te - tc + 0.6));
      camMove(studio, V(ox + xs * 0.55, 3.6, 13), V(ox + xs * 0.55, 3.5, 11.5), V(ox + xs, 4.6, -10), V(ox + xs, 4.4, -10), 40, clamp((t - sh.t0) / 4.5), { ease: (x) => x });
    }
    S.updateRain(t, studio.camera.position);
  }

  // ================================================================ THRIFT SHOP
  if (loc === 'thrift') {
    const S = sets.thrift; S.update(t); S.flash(flash);
    const OP = S.oldMan, CP = S.customer;
    { const Lg = old.p.thigh + old.p.shin + old.p.ankleH; old.rootY = S.stoolSeat.y - Lg; old.root.position.set(OP.x, old.rootY, OP.z); old.root.rotation.set(0, 0, 0); } show(old, nick);   // sitting on his stool, leaning back
    // Nick: steps in dripping (bell swings), then at the counter
    let np = CP.clone(), nry = PI, nw = 0;
    if (sh.id === 'enter') { const k = sm((t - sh.t0 - 0.2) / 2.6); np = S.door.clone().lerp(CP, k); nry = faceTo(S.door, CP); nw = k > 0.03 && k < 0.97 ? 1.0 : 0; }
    standAt(nick, np.x, np.z, nry); motion(nick).walk(nw);
    const bk = t - SH.enter.t0; S.bell.rotation.z = bk > 0 && bk < 2.5 ? Math.sin(bk * 14) * 0.5 * Math.exp(-bk * 1.6) : 0;
    // Nick's business (never idle floating hands): wet + cold arms hugged as he comes in, hands in his hoodie pocket while he
    // listens, scratches the back of his head when confused, leans on the counter to ask, gestures at the box on "For a stick?"
    { const fx = V(Math.sin(nry), 0, Math.cos(nry)), cx = np.x, top = S.counter.y + 0.04, edge = S.counter.z + 0.92;
      const sideX = (sd) => cx + (sd === 'L' ? -1 : 1) * 0.55 * (nry > PI / 2 ? 1 : -1);   // he faces -z: his left is -x
      if (sh.id === 'enter') handsTo(nick, { ...ACT.stand, chest: [8, 0, 0], head: [6, 0, 0] }, { L: jw(nick, 'shoulder_R').lerp(jw(nick, 'elbow_R'), 0.45).addScaledVector(fx, 0.2), R: jw(nick, 'shoulder_L').lerp(jw(nick, 'elbow_L'), 0.45).addScaledVector(fx, 0.2) });
      else if (sh.id === 'nickR') handsTo(nick, { ...ACT.stand, head: [4, 0, 8] }, { L: pocket(nick, 'L'), R: jw(nick, 'head', [-nick.p.headR * 0.55, nick.p.headR * 0.35, -nick.p.headR * 0.55]) });
      else if (sh.id === 'howMuch' || sh.id === 'four') handsTo(nick, { ...ACT.stand, spine: [8, 0, 0] }, { L: V(sideX('L'), top, edge), R: V(sideX('R'), top, edge) });
      else if (sh.id === 'stick') { const g = Math.sin(clamp((t - sh.t0) / 1.5) * PI); handsTo(nick, { ...ACT.stand, spine: [6, 0, 0], head: [0, 0, 6] }, { L: V(sideX('L'), top, edge), R: V(sideX('R'), top, edge).lerp(X.box.position.clone().add(V(-0.35, 0.5, 0.5)), g * 0.8) }); }
      else handsTo(nick, { ...ACT.stand, spine: sh.id === 'lookUp' || sh.id === 'tax' ? [-6, 0, 0] : [0, 0, 0] }, { L: pocket(nick, 'L'), R: pocket(nick, 'R') });
    }
    talk('nick', nick); talk('old', old);
    motion(nick).lookAt(sh.id === 'boxIns' || sh.id === 'logo' || sh.id === 'tag' || sh.id === 'tiny' || sh.id === 'disc' ? X.box.position.clone().add(V(0, 0.3, 0)) : head(old));
    face(nick, sh.id === 'enter' ? 'm_sad' : sh.id === 'nickR' || sh.id === 'old1' ? 'm_puzzled' : sh.id === 'stick' ? 'm_skeptical' : sh.id === 'lookUp' || sh.id === 'tax' || sh.id === 'end' ? 'm_lidNervous' : 'm_neutral');
    // the old man: hidden behind the newspaper; it comes down on "He finally looked up."
    const low = sm((t - W('Q24', 'looked') + 0.15) / 0.7) * 0.6 + sm((t - S0('Q25') + 0.1) / 0.6) * 0.75 + (t > S0('Q23') ? 0.08 * sm((t - W('Q23', 'wish')) / 0.5) : 0);
    const OH = head(old), fwd = V(0, 0, 1);
    X.paper.position.copy(OH).addScaledVector(fwd, 0.85).add(V(0, -0.18 - low * 0.95, 0)); X.paper.rotation.set(-0.12 - low * 0.35, 0, 0); X.paper.updateMatrixWorld(true);
    handsTo(old, { ...POSES.sit, spine: [-6, 0, 0], chest: [-4, 0, 0], hip_L: [-86, 0, 6], hip_R: [-80, 0, -4], knee_L: [70, 0, 0], knee_R: [84, 0, 0] }, { L: X.paper.localToWorld(V(0.82, -0.25, -0.05)), R: X.paper.localToWorld(V(-0.82, -0.25, -0.05)) });
    motion(old).lookAt(low > 0.3 ? head(nick) : OH.clone().add(V(0, -0.6, 2)));
    face(old, t >= S0('Q25') - 0.1 ? 'm_smug' : low > 0.3 ? 'm_sly' : 'm_content');
    const NH = head(nick), BX = X.box.position.clone(), LB = X.box.localToWorld(X.box.label.clone());
    const lab = (dx, dy, dist, fov) => { const n = V(Math.sin(X.box.rotation.y), 0, Math.cos(X.box.rotation.y)); const tg = LB.clone().add(V(dx, dy, 0)); return [tg.clone().addScaledVector(n, dist), tg]; };
    if (sh.id === 'enter') { camMove(studio, V(THRIFT - 4.6, 3.9, 5.4), V(THRIFT - 4.1, 3.8, 5.0), V(THRIFT + 1.2, 2.4, -1.2), V(THRIFT + 0.9, 2.4, -1.4), 38, u); }
    else if (sh.id === 'four') { camMove(studio, OH.clone().add(V(-2.3, 0.1, 3.4)), OH.clone().add(V(-2.1, 0.1, 3.1)), OH.clone().add(V(0.1, -0.6, 0)), OH.clone().add(V(0.1, -0.6, 0)), 34, u); studio.dofAmt = 0.4; }
    else if (sh.id === 'old1' || sh.id === 'wish') { const P0 = OH.clone().add(V(1.9, -0.3, 3.9)), P1 = OH.clone().add(V(1.75, -0.3, 3.5)); camMove(studio, P0, P1, OH.clone().add(V(-0.2, -0.6, 0)), OH.clone().add(V(-0.2, -0.6, 0)), 34, u); studio.dofAmt = 0.4; }
    else if (sh.id === 'nickR' || sh.id === 'stick') single(studio, nick, old, u, { side: 1 });
    else if (sh.id === 'howMuch') single(studio, nick, old, u, { side: -1 });
    else if (sh.id === 'boxIns') { camMove(studio, BX.clone().add(V(1.6, 1.0, 2.2)), BX.clone().add(V(1.2, 0.8, 1.7)), BX.clone().add(V(0, 0.35, 0)), BX.clone().add(V(0, 0.3, 0)), 34, u, { ease: sm }); studio.dofAmt = 0.5; }
    else if (sh.id === 'logo' || sh.id === 'tag') { const [p0, t0] = lab(0, 0.05, 1.25), [p1, t1] = lab(0, 0.05, 1.05); camMove(studio, p0, p1, t0, t1, 30, u, { ease: sm }); }
    else if (sh.id === 'tiny') { const [p0, t0] = lab(0, 0.02, 1.0), [p1, t1] = lab(0, -0.2, 0.42); camMove(studio, p0, p1, t0, t1, 30, u, { ease: sm }); }
    else if (sh.id === 'disc') { const [p0, t0] = lab(-0.14, -0.232, 0.3), [p1, t1] = lab(0.14, -0.232, 0.28); camMove(studio, p0, p1, t0, t1, 30, u, { ease: (x) => x }); }
    else if (sh.id === 'lookUp') { const P0 = OH.clone().add(V(1.2, -0.2, 2.6)), P1 = OH.clone().add(V(0.85, -0.2, 1.95)); camMove(studio, P0, P1, OH.clone().add(V(0, -0.3, 0)), OH.clone().add(V(0, -0.25, 0)), 30, u, { ease: (x) => x * (0.6 + 0.4 * x) }); }
    else if (sh.id === 'tax') { const P0 = OH.clone().add(V(0.85, -0.2, 1.95)), P1 = OH.clone().add(V(0.7, -0.2, 1.7)); camMove(studio, P0, P1, OH.clone().add(V(0, -0.25, 0)), OH.clone().add(V(0, -0.25, 0)), 30, u, { ease: (x) => x }); }
    else if (sh.id === 'end') { camMove(studio, V(THRIFT - 3.6, 3.9, 5.6), V(THRIFT - 3.9, 4.1, 6.2), V(THRIFT, 2.6, -2.0), V(THRIFT, 2.7, -2.0), 40, u); }
  }

  // ================= transitions, overlays, captions
  const fu = studio.final?.uniforms; let whip = 0;
  if (WHIPS.has(sh.id) && t - sh.t0 < 0.14) whip = (1 - (t - sh.t0) / 0.14) * 0.18;
  const nx = SHOTS[SHOTS.indexOf(sh) + 1]; if (nx && WHIPS.has(nx.id) && sh.t1 - t < 0.1) whip = -(1 - (sh.t1 - t) / 0.1) * 0.18;
  if (fu) { if (fu.uWhip) fu.uWhip.value = whip; if (fu.uGlitch) fu.uGlitch.value = 0; if (fu.uLid) fu.uLid.value = 0; fu.uFade.value = 0; fu.uRewind.value = 0; if (fu.uGrain) fu.uGrain.value = 0; }
  drawOverlay(X.ov, sh, t, studio);
  let txt = '', dlg = false; for (const l of TM.lines) for (const c of l.chunks) if (t >= c.start && t < c.end + 0.12) { txt = c.text; dlg = !!SPEAK[l.id]; }
  if (sh.id === 'tag') txt = '';   // the words pop on screen instead
  txt = txt.replace(/["“”]/g, '').trim(); X.cap.textContent = txt && dlg ? '“' + txt + '”' : txt;
  if (X.skyMode) X.sky.update(studio.camera, t);
  coverSplits(studio, sh, t, SPLITS, cast);
  applyBeats(t, BEATS, cast);   /* 2026-11-30: word-timed acting gestures (fx/beats.js) */
  frameGuard(studio);   /* 2026-11-30: reference framing - no extras crowding/blocking the face, heads never cut at the top */
  impactFx(studio, t, IMPACTS, cast);   /* 2026-11-30: impact frames + 2D emanata (fx/impact.js) */
  for (let k = 0; k < (a.warm || 1); k++) studio.render(k ? 0 : dt);
}
