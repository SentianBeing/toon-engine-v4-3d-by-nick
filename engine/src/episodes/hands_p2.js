// PART 2 - "It started on her birthday." -> "This is the saddest superpower I've ever seen."  (2 AM Hands, 2026-11-26)
// Same direction grammar as part 1 (cut on phrases, moving cameras that accelerate into the cut, inserts, whips on
// location changes, snap-zooms on pain beats, camera on the speaker). Pain gags land on the exact word.
// Render: node tools/render_scene.mjs src/episodes/hands_p2.js <out.mp4> --sec 71.54 --fps 24 --look ref
import * as THREE from 'three';
import TM from './hands_p2_timing.js';
import { buildDorm, buildAvaRoom } from '../env/dorm.js';
import { buildWBCafeteria, buildWBClassroom, tray } from '../env/westbrook_rooms.js';
import { buildBathroom, buildBrowBar, cakeProp, balloon, bannerProp, plateProp, forkProp, toothbrushProp, projectorScreen } from '../env/hands_sets.js';
import { tableBox, at, box } from '../env/sets.js';
import { Crowd3D } from '../env/crowd3d.js';
import { KIDS } from '../env/westbrook.js';
import { motion, ACT } from '../motion.js';
import { reach, handPos, lookQuat, faceSpot } from '../ik.js';
import { POSES } from '../rig.js';
import { toonMat, rand, resetSeed, canvasTex } from '../toon.js';
import { phoneProp } from '../characters/person.js';
import { makeHandsUI } from './hands_ui.js';

const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
const PI = Math.PI, clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const sm = (x) => { x = clamp(x); return x * x * (3 - 2 * x); };
const accel = (u) => 0.62 * u + 0.38 * u * u;
const ryan = (u) => 0.25 * u + 0.75 * u * u * u;
const LN = Object.fromEntries(TM.lines.map((l) => [l.id, l]));
const norm = (s) => s.toLowerCase().replace(/[^a-z0-9']/g, '');
function W(id, w, n = 0) { const l = LN[id]; let k = 0; for (const x of l.words) if (norm(x.w) === norm(w)) { if (k++ === n) return x.s; } throw new Error('word ' + w + ' #' + n + ' not in ' + id); }
const S0 = (id) => LN[id].start, E0 = (id) => LN[id].end;
export const TOTAL = TM.duration;

const PARTY = 80, CAFE = 320, BATH = 400, BROW = 480, CLASS = 560;
const SHOTS = [
  ['B1', 0, 'party'], ['B2', W('N02', 'she') - 0.1, 'party'], ['B3', W('N02', 'closed') - 0.08, 'party'], ['B4', W('N02', 'i') - 0.12, 'party'],
  ['B5', S0('N03') - 0.1, 'party'], ['B6', W('N03', 'you') - 0.06, 'party'], ['B7', W('N03', 'you', 1) - 0.06, 'party'],
  ['B8', S0('N04') - 0.1, 'bath'], ['B9', W('N04', 'when') - 0.06, 'bath'], ['B10', W('N04', 'you', 2) - 0.06, 'bath'], ['B11', S0('N05') - 0.1, 'bath'],
  ['B12', S0('N06') - 0.1, 'bath'], ['B13', W('N06', 'day') + 0.5, 'bath'],
  ['B14', S0('N07') - 0.1, 'cafe'], ['B15', W('N07', 'toe') - 0.25, 'cafe'], ['B16', W('N07', 'leg') - 0.02, 'cafe'], ['B17', W('N07', 'across') - 0.08, 'cafe'], ['B18', W('N07', 'you') - 0.08, 'cafe'], ['B18b', W('N07', 'chair') + 0.1, 'cafe'],
  ['B19', S0('N08') - 0.1, 'brow'], ['B20', W('N08', 'eyebrows') - 0.06, 'brow'], ['B21', W('N08', 'you') - 0.08, 'class'], ['B22', W('N08', 'you', 1) - 0.06, 'class'],
  ['B23', W('N08', 'in', 2) - 0.08, 'class'], ['B24', S0('N09') - 0.1, 'class'],
  ['B25', S0('N10') - 0.12, 'dormE'], ['B26', W('N10', 'whatever') - 0.08, 'brow'], ['B26b', W('N10', 'you') - 0.06, 'dormE'],
  ['B27', S0('N11') - 0.1, 'dormE'], ['B28', W('N11', 'you') - 0.08, 'dormE'], ['B29', W('N11', 'and') - 0.06, 'avaN'], ['B30', W('N11', 'you', 1) - 0.08, 'dormE'],
  ['B31', W('N11', 'tyler') - 0.08, 'dormE'], ['B32', S0('N12') - 0.1, 'dormE'], ['B32n', W('N12', 'he') - 0.04, 'dormE'], ['B32b', W('N12', 'this') - 0.14, 'dormE'], ['B33', E0('N12') + 0.06, 'dormE'],
].map(([id, t0, loc]) => ({ id, t0: Math.max(0, t0), loc }));
SHOTS.forEach((s, i) => { s.t1 = i + 1 < SHOTS.length ? SHOTS[i + 1].t0 : TOTAL; });
const SETOF = { party: 'avaRm', avaN: 'avaRm', bath: 'bath', cafe: 'cafe', brow: 'brow', class: 'class', dormE: 'dorm' };

// ------------------------------------------------------------------ helpers
let X = null;
function head(ch) { ch.root.updateMatrixWorld(true); return ch.J.head.localToWorld(V(0, ch.p.headR * 0.92, 0)); }
const jp = (ch, j) => { const p = V(); ch.J[j].getWorldPosition(p); return p; };
const face = (ch, e) => { if (X.expr[ch.root.uuid] !== e) { X.expr[ch.root.uuid] = e; ch.setExpression(e); } };
function sitAt(ch, x, seat, z, ry) { const Lg = ch.p.thigh + ch.p.shin + ch.p.ankleH; ch.rootY = seat - Lg; ch.root.position.set(x, ch.rootY, z); ch.root.rotation.set(0, ry, 0); }
function standAt(ch, x, z, ry) { ch.rootY = 0; ch.root.position.set(x, 0, z); ch.root.rotation.set(0, ry, 0); }
function camMove(studio, p0, p1, t0, t1, fov, u, { ease = accel, roll0 = 0, roll1 = 0, shake = 0, t = 0, fov1 } = {}) {
  const k = ease(u), pos = p0.clone().lerp(p1, k), tgt = t0.clone().lerp(t1, k);
  if (shake) { pos.x += Math.sin(t * 31.1) * shake + Math.sin(t * 13.3) * shake * 0.6; pos.y += Math.sin(t * 27.3 + 1) * shake * 0.7; }
  studio.setCamera({ pos: pos.toArray(), target: tgt.toArray(), fov: fov1 ? fov + (fov1 - fov) * k : fov, roll: roll0 + (roll1 - roll0) * k });
  return pos;
}
function offTarget(pos, subj, side, fov) {
  const d = subj.clone().sub(pos), dist = d.length(), right = V().crossVectors(d.clone().normalize(), V(0, 1, 0)).normalize();
  return subj.clone().add(right.multiplyScalar(-side * Math.tan((fov * PI / 180) / 2) * dist * (16 / 9)));
}
function ikArms(ch, key, targets, { iters = 40, elbowDown = true } = {}) {
  const m = ch.motion, pose = X.ik[key] || JSON.parse(JSON.stringify({ ...m.base }));
  for (const [s, tg] of Object.entries(targets)) reach(ch, s, tg, pose, { iters: X.ik[key] ? iters : 220, elbowDown });
  X.ik[key] = pose; const g = {}; for (const s of Object.keys(targets)) { g['shoulder_' + s] = pose['shoulder_' + s]; g['elbow_' + s] = pose['elbow_' + s]; }
  return g;
}
function front(ch, dist, side = 0, up = 0) {   // a point in front of ch's face: dist forward, side (+ = his left as seen from camera... = camera right), up
  const ry = ch.root.rotation.y, f = V(Math.sin(ry), 0, Math.cos(ry)), r = V(Math.cos(ry), 0, -Math.sin(ry));
  return head(ch).add(f.multiplyScalar(dist)).add(r.multiplyScalar(side)).add(V(0, up, 0));
}
const hold = (m, g) => m.gesture(g, { hold: 1 / 24 * 1.5 });
function propAt(ch, prop, side, aim, off = V()) { const pos = handPos(ch, side, V()).add(off); prop.position.copy(pos); prop.quaternion.copy(lookQuat(pos, aim)); prop.visible = true; return pos; }
function stickAt(ch, prop, side, dir, off = V()) { const pos = handPos(ch, side, V()).add(off); prop.position.copy(pos); prop.quaternion.setFromUnitVectors(V(0, 1, 0), dir.clone().normalize()); prop.visible = true; return pos; }
function seg(m, a, b) { const d = b.clone().sub(a), L = d.length(); m.position.copy(a).add(b).multiplyScalar(0.5); m.scale.set(1, L, 1); m.quaternion.setFromUnitVectors(V(0, 1, 0), d.normalize()); m.visible = true; }
function lookNight(studio, lamp) {
  studio.ambient.color.set(lamp ? '#c8bcc8' : '#8a94c8'); studio.ambient.intensity = lamp ? 0.62 : 0.55;
  if (studio.hemi) { studio.hemi.color.set(lamp ? '#ffd8b0' : '#5060a0'); studio.hemi.groundColor.set('#1a1430'); studio.hemi.intensity = lamp ? 0.6 : 0.45; }
  if (studio.dusk) { studio.dusk.key.color.set(lamp ? '#ffe2c4' : '#c8d2ff'); studio.dusk.key.intensity = lamp ? 1.0 : 0.7; }
  if (studio.rim) { studio.rim.color.set('#8fa8ff'); studio.rim.intensity = 0.75; }
}
function lookWarm(studio, k = 1) {
  studio.ambient.color.set('#eadce6'); studio.ambient.intensity = 0.6 * k + 0.05;
  if (studio.hemi) { studio.hemi.color.set('#fff0e6'); studio.hemi.groundColor.set('#5a4060'); studio.hemi.intensity = 0.58 * k; }
  if (studio.dusk) { studio.dusk.key.color.set('#fff0e2'); studio.dusk.key.intensity = 1.15 * k; }
  if (studio.rim) { studio.rim.color.set('#ff9fd0'); studio.rim.intensity = 0.7; }
}
function lookDay(studio, warm = false) {
  studio.ambient.color.set('#ffffff'); studio.ambient.intensity = 0.7;
  if (studio.hemi) { studio.hemi.color.set(warm ? '#fff2e0' : '#f2f6ff'); studio.hemi.groundColor.set('#b8a890'); studio.hemi.intensity = 0.62; }
  if (studio.dusk) { studio.dusk.key.color.set(warm ? '#ffe8c8' : '#fff2de'); studio.dusk.key.intensity = 1.2; }
  if (studio.rim) { studio.rim.color.set(warm ? '#ffd9a0' : '#cfe4ff'); studio.rim.intensity = 0.65; }
}
const env = (t) => TM.envelope[Math.round(t * 24)] || 0;
const towards = (px, pz, tx, tz) => Math.atan2(tx - px, tz - pz);

// ------------------------------------------------------------------ build
function build(studio) {
  studio.clear(); if (studio.bg) studio.bg.visible = false;
  const sets = { avaRm: buildAvaRoom(PARTY), dorm: buildDorm(0), cafe: buildWBCafeteria(CAFE), bath: buildBathroom(BATH), brow: buildBrowBar(BROW), class: buildWBClassroom(CLASS) };
  for (const k in sets) studio.scene.add(sets[k].root);
  { const u0 = sets.avaRm.update; sets.avaRm.update = (t) => { u0(t); const f = X ? X.flick ?? 1 : 1; sets.avaRm.fairy.forEach((g) => { g.material.opacity *= f; }); }; }
  const nateN = studio.add('mc2NoHat', { id: 'nateN' });
  const nateD = studio.add('mc2NoHat', { id: 'nateD', colors: { hoodie: '#4a6fa8', hoodieDark: '#3a5888', hoodieLine: '#22355a', string: '#e9e9ee', aglet: '#e9e9ee' } });
  const avaL = studio.add('girl', { id: 'avaL', colors: { hair: '#2e2346', top: '#f0b8cc', skirt: '#5a5f88', pants: '#5a5f88' } });
  const avaH = studio.add('girl', { id: 'avaH', outfit: 'hoodie', colors: { hair: '#2e2346', top: '#f28a2e', pants: '#2b3350', skirt: '#2b3350', accent: '#ffffff' } });
  const tyler = studio.add('tanner', { id: 'tyler', colors: { hair: '#2a2024', top: '#5a6a86', topDark: '#465570', print: '', pants: '#3a3f4e', shoe: '#1d1d24' }, face: { anim: true, eyeR: 0.085, browLen: 0.15, browY: 0.1, eyeType: 'dot' } });
  const thr = studio.add('girl', { id: 'threader', hair: 'bob', colors: { hair: '#2a1a1a', top: '#ffffff', skirt: '#d64f86', pants: '#d64f86', ribbon: '#d64f86' } });
  const prof = studio.add('gupta', { id: 'prof' });
  const cast = { nateN, nateD, avaL, avaH, tyler, thr, prof };
  for (const c of Object.values(cast)) { c.anim = null; c.autoBlink = false; }
  const M = {}; for (const k in cast) M[k] = motion(cast[k]);
  // ---- party dressing (Ava's room)
  const party = new THREE.Group(); studio.scene.add(party);
  const tb = tableBox(2.6, 1.4, 1.55, '#f4f1ea', '#c9a07a'); tb.position.set(PARTY - 3.4, 0, 0.6); party.add(tb);
  const cake = cakeProp(); cake.light.intensity = 0.5; cake.light.distance = 1.6; cake.position.set(PARTY - 3.4, 1.55, 0.62); party.add(cake);
  const plates = [0, 1, 2].map((i) => { const p = plateProp(false); p.position.set(PARTY - 2.35, 1.55 + i * 0.035, 1.05); party.add(p); return p; });
  const banner = bannerProp(); banner.position.set(PARTY - 2.0, 5.2, -5.9); party.add(banner);
  const balloons = []; resetSeed(21);
  for (const [bx, bz] of [[-6.2, -5.2], [-5.6, -5.4], [-6.4, -4.6], [5.6, -5.2], [6.2, -4.8], [-6.3, 4.4], [-5.7, 4.8]]) { const b = balloon(['#e86aa0', '#f2c94c', '#7bb0e8', '#7bd86a', '#ffffff'][balloons.length % 5]); b.position.set(PARTY + bx, 3.6 + rand() * 0.7, bz); b.ph = rand() * 6; party.add(b); balloons.push(b); }
  const people = []; const spots = [[-5.5, -0.2], [-5.7, 1.5], [-4.5, -1.5], [-2.3, -1.6], [-1.2, -0.5], [-6.3, 0.6]];
  for (const [x, z] of spots) people.push({ x, z, variant: KIDS[Math.floor(rand() * KIDS.length)], facing: towards(x, z, -3.4, 0.6), expr: 'smile', chat: rand() < 0.5 });
  const partyCrowd = new Crowd3D(people, { posture: 'stand', seed: 23 }); partyCrowd.group.position.x = PARTY; studio.scene.add(partyCrowd.group);
  // ---- props
  const nPlate = plateProp(true), fork = forkProp(), brush = toothbrushProp(), aPhone = phoneProp(), chips = new THREE.Group();
  aPhone.scale.setScalar(1.25); fork.scale.setScalar(1.3); brush.scale.setScalar(1.2);
  { const bowl = new THREE.Mesh(new THREE.SphereGeometry(0.22, 16, 10, 0, PI * 2, PI / 2, PI / 2), toonMat('#e2342a', { side: THREE.DoubleSide })); bowl.rotation.x = PI; chips.add(bowl); for (let i = 0; i < 8; i++) { const c = new THREE.Mesh(new THREE.CircleGeometry(0.05, 6), toonMat('#f2c94c', { side: THREE.DoubleSide })); c.position.set((i % 3 - 1) * 0.08, 0.02, (Math.floor(i / 3) - 1) * 0.08); c.rotation.set(-PI / 2 + (i % 2) * 0.4, 0, i); chips.add(c); } }
  const trayP = tray(true); studio.scene.add(nPlate, fork, brush, aPhone, chips, trayP);
  const thread = [0, 1].map(() => { const m = new THREE.Mesh(new THREE.CylinderGeometry(0.009, 0.009, 1, 5), new THREE.MeshBasicMaterial({ color: '#ffffff' })); studio.scene.add(m); return m; });
  const screen = projectorScreen(); screen.position.set(CLASS, 4.2, -8.8); screen.scale.setScalar(1.25); studio.scene.add(screen);
  { const cover = new THREE.Mesh(new THREE.PlaneGeometry(12.8, 3.9), toonMat('#f3ecd8', { soft: true })); cover.position.set(0, 0.15, -0.04); cover.scale.setScalar(1 / 1.25); screen.add(cover); }
  sets.cafe.crowd.setHidden(['t5_0_-1']);
  // condiment cart in the aisle (its front leg is what she stubs): napkins, ketchup, mustard, straws
  const legX = CAFE - 4.0, legZ = -0.6, cart = tableBox(1.0, 0.8, 1.15, '#d8dde4', '#8a8f9a'); cart.position.set(legX - 0.3, 0, legZ + 0.2); studio.scene.add(cart);
  { const nb = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.18, 0.2), toonMat('#ffffff')); nb.position.set(legX - 0.5, 1.24, legZ + 0.2); cart.parent.add(nb);
    for (const [dx, c] of [[-0.1, '#d8302a'], [0.05, '#f2c94c']]) { const b = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.06, 0.26, 10), toonMat(c)); b.position.set(legX + dx, 1.28, legZ + 0.25); cart.parent.add(b); } }
  // the guy who thinks Nate is possessed: stands up with a cross held high
  const crossGuy = studio.add('jake', { id: 'crossGuy', outfit: 'tee', hair: 'curly', colors: { top: '#3f7fd6', pants: '#2b2b33', hair: '#1d1a22', shoe: '#f2f2f4' } }); crossGuy.anim = null; crossGuy.autoBlink = false; M.crossGuy = motion(crossGuy);
  const cross = new THREE.Group(); cross.add(at(box(0.05, 0.78, 0.1, '#8a5a32', { ol: 0.6 }), 0, 0.2, 0)); cross.add(at(box(0.05, 0.1, 0.46, '#8a5a32', { ol: 0.6 }), 0, 0.38, 0)); studio.scene.add(cross);
  const mkTxt = (draw, w, h, res = 200) => new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: canvasTex(Math.round(w * res), Math.round(h * res), draw), transparent: true, depthWrite: false }));
  const qMarks = [0, 1, 2, 3].map(() => { const m = mkTxt((ctx, w, h) => { ctx.font = '900 150px Arial Black, Arial'; ctx.textAlign = 'center'; ctx.lineWidth = 16; ctx.strokeStyle = '#1b2142'; ctx.strokeText('?', w / 2, h * 0.82); ctx.fillStyle = '#ffffff'; ctx.fillText('?', w / 2, h * 0.82); }, 0.55, 0.8); studio.scene.add(m); return m; });
  const bubble = mkTxt((ctx, w, h) => { ctx.fillStyle = '#ffffff'; ctx.strokeStyle = '#1b2142'; ctx.lineWidth = 18; const r = 100; ctx.beginPath(); ctx.roundRect(10, 10, w - 20, h * 0.74, r); ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(w * 0.2, h * 0.74 + 6); ctx.lineTo(w * 0.15, h - 12); ctx.lineTo(w * 0.32, h * 0.74 + 6); ctx.closePath(); ctx.fill(); ctx.stroke(); ctx.fillStyle = '#ffffff'; ctx.fillRect(w * 0.19, h * 0.74 - 8, w * 0.12, 18);
    ctx.fillStyle = '#1b2142'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; let fs = 90; do { ctx.font = `700 ${fs}px Fredoka, Arial`; fs -= 2; } while (ctx.measureText('face is that bad or what?').width > w * 0.84); ctx.fillText('did he just realise his', w / 2, h * 0.27); ctx.fillText('face is that bad or what?', w / 2, h * 0.51); }, 2.6, 1.0, 400); studio.scene.add(bubble);
  const extras = { cart, crossGuy, cross, qMarks, bubble };
  // ---- overlays
  const ui = makeHandsUI();
  let cap = document.getElementById('cap'); if (!cap) { cap = document.createElement('div'); cap.id = 'cap'; document.body.appendChild(cap); }
  cap.style.cssText = 'position:fixed;left:0;right:0;bottom:7%;text-align:center;z-index:200;font:700 5.2vh Fredoka,sans-serif;color:#fff;-webkit-text-stroke:0.9vh #11142a;paint-order:stroke fill;letter-spacing:0.02em';
  X = { legX, legZ, extras, studio, sets, cast, M, party, cake, plates, balloons, partyCrowd, nPlate, fork, brush, aPhone, chips, trayP, thread, screen, ui, cap, last: 0, expr: {}, ik: {}, once: {} };
  for (const k in M) M[k].update(1 / 24);
}

// ------------------------------------------------------------------ per frame
export default async function (studio, a = {}) {
  const t = a.t || 0;
  if (!X || (a.frame === 0 && X.last > t)) build(studio);
  const dt = Math.max(0, Math.min(0.1, t - X.last)) || 1 / 24; X.last = t;
  const { sets, cast, M, ui } = X;
  const { nateN, nateD, avaL, avaH, tyler, thr, prof } = cast;
  const sh = SHOTS.find((s) => t < s.t1) || SHOTS[SHOTS.length - 1], u = clamp((t - sh.t0) / (sh.t1 - sh.t0)), k = t - sh.t0;
  const loc = sh.loc, set = SETOF[loc];
  for (const n in sets) sets[n].root.visible = n === set;
  X.party.visible = X.partyCrowd.group.visible = loc === 'party'; X.extras.cart.visible = loc === 'cafe'; X.screen.visible = loc === 'class';
  const on = { nateN: loc === 'party' || loc === 'bath' || loc === 'dormE', nateD: loc === 'cafe' || loc === 'class', avaL: loc === 'party' || loc === 'brow' || loc === 'avaN', avaH: loc === 'cafe', tyler: loc === 'party' || loc === 'dormE', thr: loc === 'brow', prof: loc === 'class' };
  for (const n in cast) cast[n].root.visible = !!on[n];
  for (const p of [X.nPlate, X.fork, X.brush, X.aPhone, X.chips, X.trayP, ...X.thread, X.extras.cross, X.extras.bubble, ...X.extras.qMarks]) p.visible = false; X.extras.crossGuy.root.visible = false; X.brush.scale.setScalar(1);
  for (const c of Object.values(cast)) { c.lipSync = null; c.motion.talk(0); c.motion.walk(0); c.motion.lookAt(null); c.motion.breath = 1; c.motion.breathRate = 1; }
  ui.hide();
  const fu = studio.final?.uniforms; if (fu) { if (fu.uFrost) fu.uFrost.value = 0; if (fu.uFlash) fu.uFlash.value = 0; }

  // ==================================================================================== PARTY (Ava's room, night, fairy lights + candles)
  if (loc === 'party') {
    const blowT = W('N02', 'candles') + 0.12, out = t >= blowT;
    lookWarm(studio, out ? 0.95 : 0.8); sets.avaRm.lamp.setOn(0.35);
    const flick = t > W('N02', 'feel') && t < W('N02', 'feel') + 0.7 ? (Math.sin(t * 60) > 0 ? 0.3 : 1) : 1;   // the wish lands: lights stutter
    X.flick = flick; sets.avaRm.lamp.setOn(0.35 * (0.6 + 0.4 * flick));
    X.cake.set(out ? 0 : 1, t, t - blowT);
    X.balloons.forEach((b) => { b.position.y += Math.sin(t * 0.9 + b.ph) * 0.002; b.rotation.z = Math.sin(t * 0.7 + b.ph) * 0.08; });
    standAt(avaL, PARTY - 3.4, -0.4, 0); standAt(tyler, PARTY - 5.4, 2.5, towards(-5.4, 2.5, -3.4, 0.6)); standAt(nateN, PARTY - 1.3, 1.25, towards(-1.3, 1.25, -3.4, 0.4));
    const mA = M.avaL, mN = M.nateN, mT = M.tyler, AH = head(avaL), NH = head(nateN);
    // Ava: leans in and blows (cheeks), straightens, closes her eyes, hands clasped, mouths the wish
    if (t < blowT + 0.3) { const lean = sm((t - (blowT - 0.9)) / 0.4); mA.pose({ ...ACT.stand, spine: [14 * lean, 0, 0], chest: [10 * lean, 0, 0], head: [8 * lean, 0, 0], shoulder_L: [-20, 0, 8], shoulder_R: [-20, 0, -8], elbow_L: [-30, 0, 0], elbow_R: [-30, 0, 0] }); }
    else mA.pose({ ...ACT.stand, shoulder_L: [-46, 0, -22], shoulder_R: [-46, 0, 22], elbow_L: [-118, 0, 0], elbow_R: [-118, 0, 0], head: [-6, 0, 0] });   // hands clasped under the chin
    const wishing = t >= W('N02', 'closed') && t < S0('N03') + 0.3;
    if (t >= W('N02', 'i') && t < E0('N02')) { avaL.lipSync = env(t); mA.talk(0.3); }
    face(avaL, t < W('N02', 'blew') - 0.1 ? 'g_happy' : t < blowT + 0.15 ? 'g_kiss' : t < W('N02', 'closed') ? 'g_smile' : wishing ? 'g_wish' : t < W('N03', 'you') ? 'g_giggle' : 'g_happy');
    if (!wishing) mA.lookAt(t > S0('N03') ? NH : null);
    // crowd: cheering, then laughing on "Everyone laughed"
    X.partyCrowd.setExpr(() => (t >= S0('N03') - 0.1 ? 'laugh' : 'smile'));
    for (const p of X.partyCrowd.people) p.hop = t >= S0('N03') - 0.1 && t < S0('N03') + 1.6 ? 0.04 : 0;
    // Tyler: phone out filming
    mT.pose({ ...ACT.stand, shoulder_R: [-80, 0, -10], elbow_R: [-60, 0, 0] }); mT.lookAt(AH); face(tyler, t >= S0('N03') ? 'm_laugh' : 'm_smile');
    if (t >= S0('N03')) { mT.breath = 2.6; mT.breathRate = 5; }
    // Nate: plate + fork; laughs, then three slices (bites on "three", "slices", "cake")
    const plateAt = jp(nateN, 'chest').add(V(0.0, -0.05, 0)).add(V(Math.sin(nateN.root.rotation.y), 0, Math.cos(nateN.root.rotation.y)).multiplyScalar(0.55));
    mN.pose({ ...ACT.stand }); mN.lookAt(t < W('N03', 'you') ? AH : null);
    const bites = [W('N03', 'three'), W('N03', 'slices'), W('N03', 'cake')].map((x) => x - 0.12);
    const mouth = faceSpot(nateN, 'mouth').add(V(Math.sin(nateN.root.rotation.y), 0, Math.cos(nateN.root.rotation.y)).multiplyScalar(0.12));
    let fk = plateAt.clone().add(V(0.05, 0.12, 0)); for (const b of bites) { const q = t - b; if (q > -0.18 && q < 0.4) fk = plateAt.clone().add(V(0.05, 0.12, 0)).lerp(mouth, q < 0 ? sm((q + 0.18) / 0.18) : 1 - sm((q - 0.12) / 0.28)); }
    const g = ikArms(nateN, 'party', { L: plateAt.clone().add(V(0, -0.06, 0)), R: fk }, { iters: 50 }); hold(mN, g);
    X.nPlate.visible = true; X.nPlate.position.copy(plateAt); X.nPlate.quaternion.identity(); X.nPlate.slice.visible = true;
    propAt(nateN, X.fork, 'R', mouth.clone().add(V(0, 0.4, 0)), V(0, 0.08, 0));
    const ate = bites.filter((b) => t > b + 0.15).length; X.plates.forEach((p, i) => { p.visible = i < ate; });
    face(nateN, t < W('N03', 'you') ? 'm_smile' : t < W('N03', 'you', 1) ? 'm_laugh' : bites.some((b) => t > b - 0.05 && t < b + 0.25) ? 'm_happy' : 'm_content');
    if (t >= W('N03', 'you') && t < W('N03', 'you', 1)) { mN.breath = 3; mN.breathRate = 5.5; }
    if (t > W('N03', 'you', 1)) nateN.lipSync = bites.some((b) => t > b + 0.1 && t < b + 0.6) ? 0.3 + 0.3 * Math.sin(t * 24) : null;   // chewing
  }
  // ==================================================================================== BATHROOM (morning)
  if (loc === 'bath') {
    lookDay(studio, true);
    const mk = sets.bath.marks.mirror.p; standAt(nateN, mk.x, mk.z, PI);
    const mN = M.nateN, NH = head(nateN), mouth = faceSpot(nateN, 'mouth').add(V(0, 0, -0.12));
    const tBF = W('N04', 'brain'), tDrop = W('N04', 'dropped') + 0.05;
    const frozen = t >= tBF;
    mN.pose({ ...ACT.stand, head: [frozen ? -10 : 6, 0, 0] });
    if (t < tBF) {   // sleepy brushing: hand scrubs side to side at the mouth
      const g = ikArms(nateN, 'brush', { R: mouth.clone().add(V(-0.24 + Math.sin(t * 15) * 0.05, -0.06 + Math.sin(t * 30) * 0.012, -0.1)) }, { iters: 40 }); hold(mN, g);
      { const d = mouth.clone().sub(handPos(nateN, 'R')); d.y = 0; stickAt(nateN, X.brush, 'R', d, V(0, 0.04, 0)); }
      face(nateN, 'm_sleepy');
    } else {
      // brain freeze: both hands to the temples, toothbrush falls on "dropped"
      const tL = faceSpot(nateN, 'cheek', 1).add(V(0, 0.3, 0)), tR = faceSpot(nateN, 'cheek', -1).add(V(0, 0.3, 0));
      if (t < tDrop) { const g = ikArms(nateN, 'freeze', { R: mouth.clone().add(V(-0.22, -0.16, -0.2)), L: tL }); hold(mN, g); const d = mouth.clone().sub(handPos(nateN, 'R')); d.y = 0; stickAt(nateN, X.brush, 'R', d, V(0, 0.04, 0)); }
      else { if (t < S0('N05')) { const g = ikArms(nateN, 'freeze2', { R: tR, L: tL }); hold(mN, g); }
        const q = t - tDrop, b = sets.bath.basin.clone().add(V(0.15, 0.05, 0)); if (!X.dropFrom) X.dropFrom = handPos(nateN, 'R');
        const fall = clamp(q / 0.45), p = X.dropFrom.clone().lerp(b, fall); p.y = X.dropFrom.y + (b.y - X.dropFrom.y) * fall * fall + (q > 0.45 ? Math.abs(Math.sin((q - 0.45) * 14)) * 0.06 * Math.exp(-(q - 0.45) * 6) : 0);
        X.brush.visible = true; X.brush.position.copy(p); X.brush.rotation.set(fall * 2.4 + (q > 0.45 ? 1.5 : 0), 0, fall * 1.2); }
      face(nateN, t < tBF + 0.35 ? 'm_shocked' : t < S0('N05') ? 'm_pain' : t < S0('N06') ? 'm_puzzled' : 'm_stunned');
      if (fu?.uFrost) fu.uFrost.value = clamp((t - tBF) / 0.25) * (1 - clamp((t - S0('N05') - 0.6) / 1.4)) * 0.9;
      if (t < S0('N05')) { mN.breath = 2.5; mN.breathRate = 6; }
      if (t >= S0('N05') && t < S0('N06')) { const g = ikArms(nateN, 'look', { R: NH.clone().add(V(0.2, -0.75, -0.5)), L: NH.clone().add(V(-0.2, -0.75, -0.5)) }); hold(mN, g); mN.lookAt(NH.clone().add(V(0, -0.9, -0.6))); }   // stares at his empty hands
      if (t >= S0('N06')) { const g = ikArms(nateN, 'phone', { R: NH.clone().add(V(0.12, -0.95, -0.55)) }); hold(mN, g); propAt(nateN, X.aPhone, 'R', NH, V(0, 0.1, 0)); mN.lookAt(X.aPhone.position); }
    }
  }
  // ==================================================================================== CAFETERIA (lunch): toe stub -> Nate screams across the room
  if (loc === 'cafe') {
    lookDay(studio, false);
    const tToe = W('N07', 'toe') + 0.02, legX = X.legX, legZ = X.legZ, pathZ = legZ - 0.32;
    const walkX = Math.max(legX + 0.22, legX + 0.22 + (tToe - t) * 1.05);
    standAt(avaH, walkX, pathZ, -PI / 2);
    const mA = M.avaH; const hit = t >= tToe;
    mA.walk(hit ? 0 : 1.05);
    if (hit) { const q = t - tToe; avaH.rootY = Math.abs(Math.sin(q * 9)) * 0.14 * Math.exp(-q * 1.2); avaH.root.position.y = avaH.rootY; mA.pose({ ...ACT.stand, hip_R: [-40, 0, 0], knee_R: [80, 0, 0], spine: [10, 0, 0], head: [10, 0, 6] }); }
    else mA.pose({ ...ACT.stand });
    const ch = jp(avaH, 'chest'), fwd = V(-1, 0, 0), trayPos = ch.clone().add(fwd.clone().multiplyScalar(0.55)).add(V(0, -0.42, 0));
    if (hit) { trayPos.y += Math.sin((t - tToe) * 20) * 0.05 * Math.exp(-(t - tToe) * 3); }
    X.trayP.visible = true; X.trayP.position.copy(trayPos); X.trayP.rotation.set(hit ? Math.sin((t - tToe) * 17) * 0.15 * Math.exp(-(t - tToe) * 2) : 0, PI / 2, 0);
    const g = ikArms(avaH, 'tray', { L: trayPos.clone().add(V(0.06, 0.03, 0.47)), R: trayPos.clone().add(V(0.06, 0.03, -0.47)) }, { iters: 40 }); hold(mA, g);
    face(avaH, !hit ? 'g_happy' : t < tToe + 0.25 ? 'g_shocked' : 'g_pain');
    // Nate at the far table (t5): eats, then screams and goes over backwards off the bench
    const NS = V(CAFE + 9, 0, 3 - 1.65), tScream = W('N07', 'screamed'), tFall = W('N07', 'fell') - 0.05;
    sitAt(nateD, NS.x, 0.95, NS.z, 0);
    const mN = M.nateD, atTable = { ...POSES.sit, shoulder_L: [-52, 0, -12], shoulder_R: [-52, 0, 12], elbow_L: [-56, 0, 0], elbow_R: [-56, 0, 0] };
    mN.pose(atTable);
    if (t >= tScream - 0.1) { mN.pose({ ...POSES.sit, shoulder_L: [-30, 0, 40], shoulder_R: [-30, 0, -40], elbow_L: [-90, 0, 0], elbow_R: [-90, 0, 0], hip_R: [-110, 0, 0], knee_R: [40, 0, 0], head: [-14, 0, 0] }); nateD.lipSync = 0.85 + Math.sin(t * 30) * 0.15; }
    if (t >= tFall) { const q = sm((t - tFall) / 0.42), Lg = nateD.p.thigh + nateD.p.shin + nateD.p.ankleH, ang = -1.35 * q, hip = V(NS.x, 0.95 - 0.55 * q, NS.z - 0.5 * q);
      const rp = hip.add(V(0, -Lg * Math.cos(ang), -Lg * Math.sin(ang))); nateD.root.position.copy(rp); nateD.rootY = rp.y; nateD.root.rotation.set(ang, 0, 0); mN.pose({ ...POSES.sit, hip_L: [-120, 0, 10], hip_R: [-130, 0, -10], knee_L: [30, 0, 0], knee_R: [20, 0, 0], shoulder_L: [-150, 0, 40], shoulder_R: [-150, 0, -40], elbow_L: [-20, 0, 0], elbow_R: [-20, 0, 0] }); }
    face(nateD, t < tScream - 0.1 ? 'm_happy' : t < tFall + 0.5 ? 'm_scream' : 'm_pain'); if (t >= tScream - 0.1) nateD.lipSync = null;
    if (sh.id === 'B18' && !X.once.cafeGlare) { X.once.cafeGlare = 1; sets.cafe.crowd.glareAt(V(9, 2.0, 1.35), tScream + 0.15, { speed: 0.03, jitter: 0.3, expr: 'shocked' }); }
    if ((sh.id === 'B18' || sh.id === 'B18b') && t >= tFall + 0.3) for (const p of sets.cafe.crowd.people) p.glareExpr = ['ooh', 'stare', 'shocked', 'ooh'][p.idx % 4];   // ...what?
    if (sh.id === 'B18' || sh.id === 'B18b') {
      const cg = X.extras.crossGuy, mC = M.crossGuy, up = sm((t - tFall - 0.3) / 0.3), back = sm((t - tFall - 0.25) / 0.25); cg.root.visible = true;
      const gx = CAFE + 4.6 - 0.3 * back, gz = -0.5 - 0.1 * back; standAt(cg, gx, gz, Math.atan2(NS.x - gx, NS.z - gz));   // was walking past; recoils a step
      mC.pose({ ...ACT.stand, spine: [6 * back, 0, 0], head: [4 * back, 0, 0], shoulder_R: [-10 - 68 * up, 0, -8 * up], elbow_R: [-6 * up, 0, 0], shoulder_L: [-10 - 62 * up, 0, 22 * up], elbow_L: [-105 * up, 0, 0], hip_L: [-8 * back, 0, 0], knee_L: [12 * back, 0, 0] });
      if (up > 0.5) mC.gesture({ shoulder_R: [-78 + Math.sin(t * 24) * 4, Math.sin(t * 17) * 3, -8] }, { hold: 1 / 24 * 1.5 });   // trembling, cross thrust at him
      face(cg, up < 0.4 ? 'm_shocked' : Math.floor(t * 6) % 3 ? 'm_horror' : 'm_panic'); mC.lookAt(head(nateD));
      const hp = handPos(cg, 'R'); X.extras.cross.visible = up > 0.15; X.extras.cross.position.copy(hp).add(V(0, 0.02, 0)); X.extras.cross.rotation.set(0, Math.atan2(NS.x - gx, NS.z - gz) + PI / 2, Math.sin(t * 20) * 0.07);
      const q = sm((t - tFall - 0.5) / 0.3); [[7.7, 4.0], [10.1, 2.9], [11.6, 3.6], [1.35, 1.35]].forEach(([x, z], i) => { const m = X.extras.qMarks[i]; m.visible = q > 0; m.position.set(CAFE + x, 2.75 + Math.sin(t * 5 + i) * 0.04, z); m.scale.setScalar(q * (0.9 + 0.1 * Math.sin(t * 6 + i))); m.quaternion.copy(studio.camera.quaternion); });
    }
    if (t < SHOTS.find((s) => s.id === 'B18').t0) sets.cafe.crowd.resetGlare?.();
  }
  // ==================================================================================== BROW BAR (afternoon)
  if (loc === 'brow') {
    lookDay(studio, true);
    const cp = sets.brow.marks.chair.p, Lg = avaL.p.thigh + avaL.p.shin + avaL.p.ankleH, ang = -0.62, hip = V(cp.x, 1.25, cp.z - 0.05);
    const rp = hip.clone().add(V(0, -Lg * Math.cos(ang), -Lg * Math.sin(ang))); avaL.root.position.copy(rp); avaL.rootY = rp.y; avaL.root.rotation.set(ang, 0, 0);
    const mA = M.avaL; mA.pose({ ...POSES.sit, hip_L: [-62, 0, 4], hip_R: [-62, 0, -4], knee_L: [30, 0, 0], knee_R: [30, 0, 0], shoulder_L: [-6, 0, 6], shoulder_R: [-6, 0, -6], elbow_L: [-40, 0, 0], elbow_R: [-40, 0, 0], head: [4, 0, 0] });
    const tp = sets.brow.marks.threader.p; standAt(thr, cp.x + 1.75, cp.z - 0.6, -PI / 2 - 0.35);
    const mT = M.thr; mT.pose({ ...ACT.stand, spine: [14, 0, 0], chest: [8, 0, 0], head: [16, 0, 0] });
    const brow = faceSpot(avaL, 'forehead').add(V(0.14, -0.04, 0.03)), pull = Math.sin(t * 9) * 0.05;
    const hL = brow.clone().add(V(0.3 + pull, 0.22, 0.12)), hR = brow.clone().add(V(-0.05 - pull, 0.32, 0.22));
    const g = ikArms(thr, 'thread', { L: hL, R: hR }, { iters: 40 }); hold(mT, g); mT.lookAt(brow);
    const a1 = handPos(thr, 'L'), a2 = handPos(thr, 'R'); seg(X.thread[0], a1, brow); seg(X.thread[1], brow, a2);
    const yank = Math.max(0, Math.sin(t * 9)) > 0.85;
    face(avaL, yank ? 'g_pain' : 'g_uncomfortable'); face(thr, 'g_neutral');
    if (yank) mA.gesture({ head: [-2, 0, 6] }, { hold: 0.08 });
  }
  // ==================================================================================== CLASSROOM (the presentation)
  if (loc === 'class') {
    lookDay(studio, false);
    standAt(nateD, CLASS + 1.4, -6.3, -0.2); standAt(prof, CLASS - 6.6, -5.4, 1.0);
    const mN = M.nateD, mP = M.prof, NH = head(nateD), tYell = W('N08', 'oh');
    const yelling = t >= tYell - 0.15 && t < E0('N08') - 1.6;
    if (t < tYell - 0.15) {
      const beat = t < W('N08', 'middle') ? 0 : t < W('N08', 'presentation') ? 1 : 2;   // gesture changes on the narration's stresses
      mN.pose({ ...ACT.stand, ...[ACT.explain, { shoulder_L: [-70, 40, 10], elbow_L: [-10, 0, 0], shoulder_R: [-20, 0, -8], elbow_R: [-35, 0, 0] }, ACT.explain2][beat] });
      mN.lookAt(beat === 1 ? X.screen.position : V(CLASS + (Math.sin(t * 0.8) * 3), 2.4, 2)); mN.talk(0.5); nateD.lipSync = 0.2 + 0.3 * Math.abs(Math.sin(t * 9)); face(nateD, beat === 2 ? 'm_proud' : 'm_smile'); }
    else if (t < S0('N09') - 0.2) {
      const eL = faceSpot(nateD, 'eyes').add(V(0.16, 0.18, 0.12)), eR = faceSpot(nateD, 'eyes').add(V(-0.16, 0.18, 0.12));
      mN.pose({ ...ACT.stand, spine: [12, 0, 0], chest: [8, 0, 0], head: [-14, 0, 0], shoulder_L: [-112, 0, 34], shoulder_R: [-112, 0, -34], elbow_L: [-128, 0, 0], elbow_R: [-128, 0, 0] });
      if (yelling) { mN.breath = 3; mN.breathRate = 6; }
      face(nateD, yelling ? 'm_scream' : 'm_embarrassed'); if (yelling) nateD.lipSync = null;
    } else face(nateD, 'm_sad');
    if (t >= S0('N09') - 0.2) { mN.pose({ ...ACT.stand, ...ACT.handsFront, head: [16, 0, 0], spine: [6, 0, 0] }); }
    mP.pose(t > tYell + 0.4 ? { ...ACT.stand, ...ACT.crossArms } : { ...ACT.stand, ...ACT.handChin }); mP.lookAt(NH);
    face(prof, t < tYell ? 'm_neutral' : t < tYell + 0.4 ? 'm_shocked' : 'm_unimpressed');
    const tLaugh = W('N08', 'in', 2) - 0.1, CONF = (sets.class.crowd.people.find((p) => p.key === 'r2c2') || sets.class.crowd.people.find((p) => p.key === 'r2c0'))?.key;
    if (t >= tLaugh) { for (const p of sets.class.crowd.people) { const conf = p.key === CONF; p.glareExpr = conf ? 'stare' : (Math.floor(t * 3 + p.idx) % 5 === 0 ? 'happyBlink' : 'laugh'); p.expr = p.glareExpr; p.hop = conf ? 0 : 0.07; } }
    if (sh.id === 'B23' && t >= tLaugh + 0.35) { const cp = sets.class.crowd.people.find((p) => p.key === CONF); if (cp) { const b = X.extras.bubble, q = sm((t - tLaugh - 0.35) / 0.25); b.visible = true; b.position.set(CLASS + cp.x + 1.75, 3.75, cp.z); b.scale.setScalar(2.0 * (0.4 + 0.6 * q)); b.quaternion.copy(studio.camera.quaternion); } }
    if (sh.id === 'B22' && !X.once.classGlare) { X.once.classGlare = 1; sets.class.crowd.glareAt(V(1.4, 2.5, -6.3), tYell + 0.1, { speed: 0.02, jitter: 0.25, expr: 'shocked' }); for (const p of sets.class.crowd.people) p.glareExpr = ['shocked', 'ooh', 'stare'][p.idx % 3]; }
  }
  // ==================================================================================== DORM (evening): the deal / the fork / Tyler
  if (loc === 'dormE') {
    lookNight(studio, 1); sets.dorm.setLamp(1); if (sets.dorm.moon) sets.dorm.moon.intensity = 0.12; sets.dorm.clock.set('9:14', Math.floor(t * 2) % 2 === 0);
    sitAt(nateN, -1.5, 0.78, -3.3, PI / 2); sitAt(tyler, 1.9, 0.78, -3.3, -PI / 2);
    const mN = M.nateN, mT = M.tyler, NH = head(nateN), TH = head(tyler);
    const kneeL = jp(nateN, 'knee_L').add(V(-0.05, 0.12, 0.0));
    const sitBase = { ...POSES.sit, shoulder_L: [-22, 0, 4], shoulder_R: [-22, 0, -4], elbow_L: [-52, 0, 0], elbow_R: [-52, 0, 0] };
    mN.pose(sitBase);
    // Tyler: chips on his lap, watching
    mT.pose({ ...POSES.sit, shoulder_L: [-30, 0, -6], elbow_L: [-70, 0, 0], shoulder_R: [-20, 0, -4], elbow_R: [-60, 0, 0] }); mT.lookAt(NH);
    const lap = jp(tyler, 'hips').add(V(-0.55, 0.32, 0)); X.chips.visible = true; X.chips.position.copy(lap);
    if (t >= S0('N11') + 5) { const munch = (t * 1.3) % 1 < 0.45; const g = ikArms(tyler, 'chip', { R: munch ? faceSpot(tyler, 'mouth').add(V(-0.12, 0, 0)) : lap.clone().add(V(0, 0.1, 0)) }); hold(mT, g); tyler.lipSync = munch ? null : 0.25 + 0.2 * Math.sin(t * 22); }
    const tySpeak = (t >= S0('N12') && t < W('N12', 'he')) || (t >= W('N12', 'this') && t < E0('N12'));
    if (tySpeak) { tyler.lipSync = env(t); mT.talk(0.4); }
    if (t >= S0('N12') - 0.05 && t < S0('N12') + 0.6) mT.gesture({ ...POSES.sit, ...ACT.explain, hip_L: POSES.sit.hip_L, hip_R: POSES.sit.hip_R, knee_L: POSES.sit.knee_L, knee_R: POSES.sit.knee_R, head: [-6, 0, 8] }, { hold: 1 / 24 * 1.5 });   // "Bro," - open palm
    if (t >= W('N12', 'saddest') - 0.08 && t < W('N12', 'superpower') - 0.05) mT.gesture({ shoulder_R: [-62, 0, 22], elbow_R: [-120, 0, 0], head: [6, 0, 4] }, { hold: 1 / 24 * 1.5 });   // hand to his chest: "saddest"
    if (t >= W('N12', 'superpower') - 0.05 && t < E0('N12')) { const g = ikArms(tyler, 'present', { R: X.fork.visible ? X.fork.position.clone().lerp(jp(tyler, 'shoulder_R'), 0.55) : NH }); hold(mT, { ...g, elbow_R: [-20, 0, 0] }); }   // palm toward the fork
    if (t >= E0('N12') - 0.3) mT.gesture({ head: [4, Math.sin(t * 6) * 13, 0] }, { hold: 1 / 24 * 1.5 });   // slow head shake
    face(tyler, t < S0('N12') ? 'm_unimpressed' : t < W('N12', 'this') ? 'm_deadpan' : 'm_sad');
    // Nate
    const tStab1 = W('N11', 'fork') + 0.05, tStab2 = W('N11', 'tried') - 0.05;
    const forkUp = t >= S0('N11') - 0.1;
    if (forkUp) {
      let tgt = NH.clone().add(V(0.45, -0.45, -0.25));                       // fork raised, staring at it
      for (const ts of [tStab1, tStab2, tStab2 + 0.45]) { const q = t - ts; if (q > -0.25 && q < 0.35) tgt = tgt.clone().lerp(kneeL.clone().add(V(0, 0.18, 0)), q < 0 ? sm((q + 0.25) / 0.2) : 1 - sm((q - 0.1) / 0.25)); }
      if (t >= W('N11', 'you') - 0.1) { const g2 = ikArms(nateN, 'lhand', { L: kneeL }); hold(mN, g2); }
      const g = ikArms(nateN, 'fork', { R: tgt }, { iters: 50 }); hold(mN, g);
      const fdir = [tStab1, tStab2, tStab2 + 0.45].some((ts) => t > ts - 0.25 && t < ts + 0.35) ? V(0, -1, 0.15) : V(0.2, 1, 0.1); stickAt(nateN, X.fork, 'R', fdir, V(0, 0.05, 0));
      const stabbed = [tStab1, tStab2, tStab2 + 0.45].some((ts) => t > ts && t < ts + 0.5);
      face(nateN, stabbed ? 'm_pain' : t < S0('N11') + 1.2 ? 'm_determined' : t < tStab1 ? 'm_nervous' : t < S0('N12') ? 'm_ache' : t < W('N12', 'this') ? 'm_awkward' : 'm_sad');
      if (t >= S0('N12')) mN.lookAt(t < W('N12', 'he') ? TH : t < W('N12', 'seen') ? X.fork.position.clone() : TH);   // looks at the fork while judged, back up on "seen"
      if (t >= W('N12', 'this')) mN.breath = 1.6;
      if (stabbed) mN.gesture({ chest: [-8, 0, 0], head: [-12, 0, 6] }, { hold: 0.12 });
    } else {
      face(nateN, t < W('N10', 'whatever') ? 'm_deadpan' : 'm_pain');
      if (sh.id === 'B26b') mN.gesture({ spine: [-6, 0, 0], head: [-10, 0, 8], shoulder_L: [-40, 0, 20], elbow_L: [-100, 0, 0] }, { hold: 1 / 24 * 1.5 });   // flinches with her
      mN.lookAt(sh.id === 'B25' ? V(-1.0, 1.2, 0.5) : null);
    }
  }
  // ==================================================================================== AVA'S ROOM (night): feels nothing
  if (loc === 'avaN') {
    lookWarm(studio); sets.avaRm.lamp.setOn(0.45);
    sitAt(avaL, PARTY, 0.76, -1.4, 0); const mA = M.avaL, AH = head(avaL);
    mA.pose({ ...POSES.sit, head: [10, 0, 0] });
    const c = jp(avaL, 'chest').add(V(0, 0.22, 0.42)); const g = ikArms(avaL, 'room', { R: c }); hold(mA, g);
    propAt(avaL, X.aPhone, 'R', AH, V(0, 0.1, 0)); face(avaL, 'g_content');
    if (Math.floor(t * 2.2) !== X.scroll) { X.scroll = Math.floor(t * 2.2); mA.gesture({ elbow_R: [g.elbow_R[0] - 5, 0, 0] }, { hold: 0.08 }); }
  }

  // ==================================================================================== CAMERA
  const st = studio;
  const H = (c) => head(c);
  switch (sh.id) {
    case 'B1': camMove(st, V(PARTY - 1.2, 4.3, 6.8), V(PARTY - 1.6, 4.0, 5.9), V(PARTY - 3.4, 2.0, 0.0), V(PARTY - 3.4, 2.1, 0.0), 44, u, { roll0: -1.5, roll1: 0 }); break;   // establishing: Ava + cake centred, guests around
    case 'B2': { const c = X.cake.position.clone().add(V(0, 0.5, 0)), AH = H(avaL); camMove(st, c.clone().add(V(0.5, 0.15, 1.6)), c.clone().add(V(0.35, 0.2, 1.25)), c.clone().lerp(AH, 0.55), c.clone().lerp(AH, 0.6), 34, u, { roll0: 2, roll1: 0.5 }); break; }   // low over the candles
    case 'B3': { const AH = H(avaL); camMove(st, AH.clone().add(V(0.45, -0.1, 2.3)), AH.clone().add(V(0.32, -0.08, 1.85)), AH.clone().add(V(0, -0.2, 0)), AH.clone().add(V(0, -0.15, 0)), 30, u, { roll0: -1, roll1: 0 }); break; }
    case 'B4': { const AH = H(avaL); camMove(st, AH.clone().add(V(-0.2, 0.0, 2.3)), AH.clone().add(V(-0.12, 0.0, 1.8)), AH.clone().add(V(0, -0.08, 0)), AH.clone().add(V(0, -0.06, 0)), 28, u, { ease: (x) => x, roll0: 0, roll1: -2.5 });
      if (fu?.uFlash && t > W('N02', 'feel') && t < W('N02', 'feel') + 0.3) fu.uFlash.value = 0.25 * (1 - (t - W('N02', 'feel')) / 0.3); break; }   // slow magical push
    case 'B5': camMove(st, V(PARTY - 2.4, 3.3, 6.2), V(PARTY - 2.6, 3.1, 5.5), V(PARTY - 3.4, 2.2, 0.4), V(PARTY - 3.4, 2.25, 0.4), 46, u, { roll0: 1.5, roll1: -1, shake: 0.01, t }); break;
    case 'B6': { const NH = H(nateN); camMove(st, front(nateN, 2.1, 0.5, -0.1), front(nateN, 1.7, 0.4, -0.08), NH.clone().add(V(0, -0.2, 0)), NH.clone().add(V(0, -0.15, 0)), 30, u, { roll0: 2, roll1: 3 }); break; }
    case 'B7': { const NH = H(nateN); camMove(st, front(nateN, 2.8, 0.9, 0.0), front(nateN, 2.3, 0.75, -0.05), NH.clone().add(V(0, -0.5, 0)), NH.clone().add(V(0, -0.42, 0)), 34, u, { roll0: -1, roll1: 1 }); break; }
    case 'B8': { const NH = H(nateN); camMove(st, NH.clone().add(V(0.35, 0.1, -1.75)), NH.clone().add(V(0.25, 0.08, -1.5)), NH.clone().add(V(0, -0.2, 0)), NH.clone().add(V(0, -0.18, 0)), 36, u, { roll0: 1, roll1: 0 }); break; }   // from the mirror
    case 'B9': { const NH = H(nateN), ks = sm(k / 0.16); const p = NH.clone().add(V(0.4 - ks * 0.12, 0.0, -3.3 + ks * 0.55)); st.setCamera({ pos: p.toArray(), target: NH.clone().add(V(0, -0.22, 0)).toArray(), fov: 34 - ks * 3, roll: ks * 4 }); if (t > W('N04', 'brain')) { const s = 0.03 * Math.exp(-(t - W('N04', 'brain')) * 2); const c = st.camera; c.position.x += Math.sin(t * 41) * s; c.position.y += Math.sin(t * 37) * s; } break; }   // snap-zoom + shake
    case 'B10': { const b = sets.bath.basin.clone(); camMove(st, b.clone().add(V(-2.3, 0.95, 0.45)), b.clone().add(V(-2.0, 0.9, 0.42)), b.clone().add(V(0.05, 0.72, 0.4)), b.clone().add(V(0.05, 0.62, 0.38)), 52, u, { roll0: -3, roll1: -1 }); X.brush.scale.setScalar(1.5); break; }   // insert from the side: frozen hand, the brush tumbles into the sink
    case 'B11': { const NH = H(nateN); camMove(st, NH.clone().add(V(-0.5, -0.05, -2.0)), NH.clone().add(V(-0.38, -0.05, -1.65)), NH.clone().add(V(0, -0.3, 0)), NH.clone().add(V(0, -0.25, 0)), 32, u, { roll0: -2, roll1: -3.5 }); break; }
    case 'B12': { const NH = H(nateN), p0 = NH.clone().add(V(-0.3, -0.05, -2.3)), p1 = NH.clone().add(V(-0.22, -0.05, -2.0)); camMove(st, p0, p1, offTarget(p0, NH.clone().add(V(0, -0.15, 0)), 0.4, 32), offTarget(p1, NH.clone().add(V(0, -0.12, 0)), 0.4, 32), 32, u, { roll0: 1, roll1: 2 });
      ui.story(k, { x: -42, dimOn: 0.25, capAt: W('N06', 'first') - sh.t0 }); break; }
    case 'B13': { const NH = H(nateN); camMove(st, NH.clone().add(V(0.1, 0.0, -1.5)), NH.clone().add(V(0.06, 0.0, -1.2)), NH.clone().add(V(0, -0.1, 0)), NH.clone().add(V(0, -0.08, 0)), 28, u, { ease: ryan }); break; }
    case 'B14': { const AH = H(avaH); camMove(st, AH.clone().add(V(-3.4, -0.55, -1.0)), AH.clone().add(V(-3.0, -0.55, -0.9)), AH.clone().add(V(0, -0.7, 0)), AH.clone().add(V(0, -0.7, 0)), 36, u, { roll0: 1, roll1: 0 }); break; }   // tracks her walk
    case 'B15': { const leg = V(X.legX, 0.35, X.legZ); camMove(st, leg.clone().add(V(-0.9, 0.3, -1.55)), leg.clone().add(V(-0.75, 0.25, -1.3)), leg.clone().add(V(0.15, -0.05, -0.3)), leg.clone().add(V(0.12, -0.05, -0.3)), 34, u, { roll0: 3, roll1: 1, shake: t > W('N07', 'toe') ? 0.02 : 0, t }); break; }   // floor insert: foot meets leg
    case 'B16': { const AH = H(avaH); camMove(st, AH.clone().add(V(-1.6, -0.1, 1.5)), AH.clone().add(V(-1.3, -0.08, 1.2)), AH.clone().add(V(0, -0.25, 0)), AH.clone().add(V(0, -0.2, 0)), 32, u, { roll0: -3, roll1: -5, shake: 0.012, t }); break; }
    case 'B17': { const pan = ryan(u), a0 = V(CAFE - 5.0, 2.4, -2.2), a1 = V(CAFE + 9, 2.4, 1.6); const pos = V(CAFE + 2.0, 3.2, 8.5); st.setCamera({ pos: pos.toArray(), target: a0.clone().lerp(a1, pan).toArray(), fov: 40 - pan * 12, roll: Math.sin(pan * PI) * 3 }); if (fu?.uWhip) fu.uWhip.value = Math.sin(pan * PI) * 0.12; break; }   // whip-pan across the room
    case 'B18b': { const c = V(CAFE + 4.45, 2.35, -0.55); camMove(st, c.clone().add(V(3.1, -1.0, 0.55)), c.clone().add(V(2.7, -0.95, 0.45)), c.clone().add(V(0, 0.15, 0)), c.clone().add(V(0, 0.18, 0)), 46, u, { roll0: -4, roll1: -6, shake: 0.008, t }); break; }   // low angle: 'begone, demon'
    case 'B18': { const c0 = V(CAFE + 9, 2.2, 1.2); camMove(st, c0.clone().add(V(3.6, 0.5, 0.9)), c0.clone().add(V(4.3, 0.7, 0.7)), c0.clone().add(V(0, 0.1, 0)), c0.clone().add(V(0, -0.6, -0.5)), 42, u, { roll0: 2, roll1: -3, shake: t > W('N07', 'screamed') ? 0.02 : 0, t }); break; }
    case 'B19': { const AH = H(avaL); camMove(st, AH.clone().add(V(2.4, 0.9, 3.3)), AH.clone().add(V(2.0, 0.8, 2.8)), AH.clone().add(V(0, -0.4, 0)), AH.clone().add(V(0, -0.35, 0)), 38, u, { roll0: -1.5, roll1: 0 }); break; }
    case 'B20': case 'B26': { const AH = H(avaL); camMove(st, AH.clone().add(V(-0.75, 0.6, 1.5)), AH.clone().add(V(-0.6, 0.5, 1.2)), AH.clone().add(V(0.05, 0.1, 0)), AH.clone().add(V(0.05, 0.12, 0)), 30, u, { roll0: 4, roll1: 2.5, shake: 0.004, t }); break; }   // brow close-up
    case 'B21': camMove(st, V(CLASS + 4.2, 3.4, 1.0), V(CLASS + 3.6, 3.3, 0.2), V(CLASS - 0.2, 2.6, -6.8), V(CLASS - 0.1, 2.6, -6.8), 42, u, { roll0: 1, roll1: 0 }); break;
    case 'B22': { const NH = H(nateD), ks = sm(k / 0.14); const p = NH.clone().add(V(0.5 - ks * 0.2, -0.05, 2.9 - ks * 0.8)); st.setCamera({ pos: p.toArray(), target: NH.clone().add(V(0, -0.28, 0)).toArray(), fov: 34 - ks * 3, roll: -3 + Math.sin(t * 29) * 1.2 }); const c = st.camera; c.position.x += Math.sin(t * 43) * 0.02; c.position.y += Math.sin(t * 39) * 0.02; break; }
    case 'B23': { const NH = H(nateD); nateD.root.visible = false; camMove(st, NH.clone().add(V(0.15, 0.05, 0.1)), NH.clone().add(V(0.1, 0.02, 0.45)), V(CLASS - 0.4, 1.9, 4.5), V(CLASS - 0.2, 2.0, 4.5), 50, u, { roll0: -2, roll1: 1.5, shake: 0.004, t }); break; }   // his POV: thirty people cracking up
    case 'B24': { const NH = H(nateD); camMove(st, NH.clone().add(V(0.3, 0.0, 2.6)), NH.clone().add(V(0.22, 0.0, 2.2)), NH.clone().add(V(0, -0.2, 0)), NH.clone().add(V(0, -0.15, 0)), 30, u); ui.grade(k, { stampAt: W('N09', 'c') - sh.t0 }); break; }
    case 'B25': { const NH = H(nateN); camMove(st, NH.clone().add(V(2.4, 0.4, 1.3)), NH.clone().add(V(1.7, 0.25, 0.9)), NH.clone().add(V(0, -0.35, 0)), NH.clone().add(V(0, -0.2, 0)), 32, u, { ease: (x) => x, roll0: 0, roll1: -2 }); break; }
    case 'B26b': { const NH = H(nateN); camMove(st, NH.clone().add(V(1.5, 0.05, 0.6)), NH.clone().add(V(1.25, 0.04, 0.5)), NH.clone().add(V(0, -0.12, 0)), NH.clone().add(V(0, -0.1, 0)), 30, u, { roll0: -4, roll1: -2.5, shake: 0.004, t }); break; }   // mirrors the brow close-up
    case 'B27': { const NH = H(nateN); camMove(st, NH.clone().add(V(2.1, -0.15, -0.8)), NH.clone().add(V(1.7, -0.12, -0.65)), NH.clone().add(V(0.3, -0.3, -0.15)), NH.clone().add(V(0.3, -0.28, -0.15)), 30, u, { ease: ryan }); break; }
    case 'B28': case 'B30': { const NH = H(nateN), mid = NH.clone().add(V(0.3, -0.6, 0)); camMove(st, mid.clone().add(V(3.0, 0.5, 1.9)), mid.clone().add(V(2.6, 0.45, 1.6)), mid, mid.clone().add(V(0, 0.08, 0)), 38, u, { roll0: sh.id === 'B28' ? 1 : -1, roll1: sh.id === 'B28' ? -1 : 1.5, shake: [W('N11', 'fork'), W('N11', 'tried')].some((x) => t > x + 0.05 && t < x + 0.3) ? 0.025 : 0, t }); break; }
    case 'B29': { const AH = H(avaL); camMove(st, AH.clone().add(V(-0.45, -0.05, 2.1)), AH.clone().add(V(-0.35, -0.04, 1.75)), AH.clone().add(V(0, -0.15, 0)), AH.clone().add(V(0, -0.12, 0)), 30, u, { roll0: 1, roll1: 2 }); break; }
    case 'B31': { const TH = H(tyler); camMove(st, TH.clone().add(V(-3.0, -0.2, 1.0)), TH.clone().add(V(-1.6, -0.1, 0.45)), TH.clone().add(V(0, -0.35, 0)), TH.clone().add(V(0, -0.15, 0)), 34, u, { ease: ryan, fov1: 30 }); break; }
    case 'B32': { const TH = H(tyler), NH = H(nateN); const p0 = NH.clone().add(V(-0.75, 0.42, 1.15)), p1 = NH.clone().add(V(-0.62, 0.38, 1.0)); camMove(st, p0, p1, TH.clone().add(V(0, -0.18, 0)), TH.clone().add(V(0, -0.14, 0)), 32, u, { roll0: -1, roll1: 0 }); break; }   // over Nate's shoulder: "Bro,"
    case 'B32n': { const NH = H(nateN); camMove(st, NH.clone().add(V(2.9, 0.15, 1.05)), NH.clone().add(V(2.7, 0.12, 0.95)), NH.clone().add(V(0, -0.42, 0)), NH.clone().add(V(0, -0.38, 0)), 30, u, { roll0: 1, roll1: 0 }); break; }   // listener reaction in the gap
    case 'B32b': { const TH = H(tyler); camMove(st, TH.clone().add(V(-1.75, -0.02, 0.5)), TH.clone().add(V(-1.25, -0.02, 0.34)), TH.clone().add(V(0, -0.1, 0)), TH.clone().add(V(0, -0.06, 0)), 30, u, { roll0: 1.5, roll1: 3 }); break; }   // slow push on the verdict
    case 'B33': { const NH = H(nateN), TH = H(tyler), mid = NH.clone().lerp(TH, 0.5); camMove(st, mid.clone().add(V(0, 0.5, 4.4)), mid.clone().add(V(0, 0.45, 3.9)), mid.clone().add(V(0, -0.5, 0)), mid.clone().add(V(0, -0.45, 0)), 38, u, { roll0: 0, roll1: -1 }); break; }
  }
  // whips on location changes
  if (sh.id !== 'B17') {
    let whip = 0; const i = SHOTS.indexOf(sh), prev = SHOTS[i - 1], nx = SHOTS[i + 1];
    const chg = (A, B) => A && B && SETOF[A.loc] !== SETOF[B.loc];
    if (chg(prev, sh) && k < 0.14) whip = (1 - k / 0.14) * 0.18 * (i % 2 ? 1 : -1);
    if (chg(sh, nx) && sh.t1 - t < 0.1) whip = -(1 - (sh.t1 - t) / 0.1) * 0.18 * (i % 2 ? -1 : 1);
    if (fu?.uWhip) fu.uWhip.value = whip;
  }
  let txt = ''; for (const l of TM.lines) for (const c of l.chunks) if (t >= c.start && t < c.end + 0.12) txt = c.text;
  X.cap.textContent = txt.replace(/["“”]/g, '');
  for (let w = 0; w < (a.warm || 1); w++) { sets[set].update(t); if (loc === 'party') X.partyCrowd.update(t); st.render(w ? 0 : dt); }
}
