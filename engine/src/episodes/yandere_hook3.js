// NEW HOOK - s83 "What If You Wished Your Crush Was Obsessed With You?"  (2026-11-30)
// "Mia kisses you on the cheek in the middle of the hallway." -> ... -> "Let's back up..."
// Movie-level direction on the engine's reference grammar: a cut every ~2 s, every shot moves (push-ins speeding into the cut,
// slight dutch roll), dialogue = speaker 3/4 + OTS reverse, impact frames + 2D emanata on the beats, whips between places.
// Arc: sweet rom-com (warm hallway) -> the 'one problem' smash zoom -> clingy montage (hall / lab / cafeteria) -> HORROR beat at
// 6 AM (sun through the window, vertigo dolly-zoom reveal, unblinking ECU, jump cut to her at the bedside) -> guilt push into the
// One Wish Willow box -> VHS rewind on "Let's back up...".
// Render: node tools/render_scene.mjs src/episodes/yandere_hook2.js <out.mp4> --sec 91.72 --fps 24 --look ref
import * as THREE from 'three';
import { buildBeats, applyBeats } from '../fx/beats.js';
import { buildImpacts, impactFx } from '../fx/impact.js';
import { frameGuard, coverSplits } from '../fx/coverage.js';
import { reachable, spot } from '../acting.js';
import TM from './yandere_hook3_timing.js';
import { buildWBHallway } from '../env/westbrook.js';
import { tray } from '../env/westbrook_rooms.js';
import { buildLab } from '../env/lab.js';
import { Crowd3D } from '../env/crowd3d.js';
import { KIDS } from '../env/westbrook.js';
import { Extras } from '../env/extras.js';
import { buildCafeHQ } from '../env/cafe_hq.js';
import { buildNickRoom, BED } from '../env/yandere_p3_sets.js';
import { bakeNickRoom, bakePending } from '../fx/baked.js';
import { PhoneHold } from '../characters/phonehold.js';
import { motion, ACT } from '../motion.js';
import { POSES } from '../rig.js';
import { toonMat, toonMesh, rand, resetSeed, canvasTex } from '../toon.js';
import { Cloth, bodyColliders } from '../fx/cloth.js';
import * as F from '../cam/framing.js';
import { reach } from '../ik.js';
import { headFwd } from '../fx/coverage.js';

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
export const TOTAL = TM.duration;
const SPEAK = { K05: 'mia', K07: 'mia', K08: 'nick', K09: 'mia', K11: 'mia', K14: 'nick', K15: 'mia', K28: 'mia', K29: 'nick', K30: 'mia', K37: 'mia', K39: 'mia' };
const SPLITS = {};   // every hook shot is designed by hand
const BEATS = buildBeats(TM, SPEAK); const IMPACTS = buildImpacts(TM, SPEAK);

const HALL = 0, LAB = 160, CAFE = 320, ROOM = 480;
const SHOTS = [
  // ---- the hallway: the kiss, the banter
  ['laugh', 0, 'hall'], ['miaWalk', 1.6, 'hall'], ['kiss', W('K01', 'cheek') - 1.35, 'hall'], ['frozen', W('K01', 'cheek') + 0.7, 'hall'],
  ['miaName', S0('K02') - 0.08, 'hall'], ['popular', S0('K03') + 0.75, 'hall'], ['crush', S0('K04') - 0.05, 'hall'], ['stops', S0('K04a') - 0.08, 'hall'], ['drops', W('K04b', 'drops') - 0.35, 'hall'],
  ['morning', S0('K05') - 0.12, 'hall'], ['terrible', S0('K07') - 0.1, 'hall'], ['wow', S0('K08') - 0.1, 'hall'], ['notBad', S0('K09') - 0.1, 'hall'], ['collar', S0('K10') - 0.08, 'hall'],
  ['myType', S0('K11') - 0.1, 'hall'], ['rollEyes', S0('K12') - 0.08, 'hall'], ['smiling', S0('K13') - 0.05, 'hall'], ['annoying', S0('K14') - 0.12, 'hall'], ['loveIt', S0('K15') - 0.1, 'hall'],
  ['youDo', S0('K16') - 0.08, 'hall'], ['couple', S0('K18') - 0.05, 'hall'],
  // ---- one problem: the clingy montage
  ['problem', S0('K19') - 0.05, 'hall'], ['side', S0('K20') - 0.05, 'hall'], ['toClass', S0('K22') - 0.05, 'hall'], ['waits', S0('K23') - 0.05, 'hall'],
  ['missU', S0('K24') - 0.1, 'lab'], ['missUB', W('K24', 'sitting') - 0.08, 'lab'],
  ['lunch', S0('K25') - 0.1, 'cafe'], ['fourFeet', S0('K26') - 0.05, 'cafe'], ['grabIns', W('K27', 'grabs') - 0.55, 'cafe'], ['where', S0('K28') - 0.1, 'cafe'], ['napkin', S0('K29') - 0.12, 'cafe'], ['comeWith', S0('K30') - 0.1, 'cafe'],
  // ---- 6 AM: the horror beat
  ['wake', S0('K31') - 0.35, 'room'], ['sun', W('K31', 'sun') - 0.1, 'room'], ['edge', S0('K32') - 0.08, 'room'], ['still', S0('K33') - 0.05, 'room'], ['smile', S0('K34') - 0.05, 'room'],
  ['noBlink', S0('K36') - 0.05, 'room'], ['whisper', S0('K37') - 0.18, 'room'], ['missWake', S0('K39') - 0.1, 'room'],
  ['window', S0('K40') - 0.1, 'room'], ['lock', S0('K41') - 0.08, 'room'], ['complain', S0('K42') - 0.1, 'room'], ['becauseYou', S0('K44') - 0.06, 'room'], ['worse', S0('K45') - 0.06, 'room'], ['backUp', S0('K46') - 0.08, 'room'],
].map(([id, t0, loc]) => ({ id, t0: Math.max(0, t0), loc }));
SHOTS.forEach((s, i) => { s.t1 = i + 1 < SHOTS.length ? SHOTS[i + 1].t0 : TOTAL; });
export const SHOT_LIST = SHOTS;
const SH = Object.fromEntries(SHOTS.map((s) => [s.id, s]));
const WHIPS = new Set([]);   // straight cuts (user 2026-11-30: no blur/glitch transitions)   // clean straight cuts (user: no blur / glitch transitions)

const MIA = { hair: 'goldCurls', hoops: '#f2b630', outfit: 'blouseCardi', collarBow: '#e0306e', skirtLen: 0.5,
  colors: { hair: '#ffd23a', hairDark: '#e0961a', hairLight: '#fff6b8', hairLine: '#b4680e', top: '#fbf6f2', outer: '#f4a6c6', skirt: '#4a2a5a', pants: '#4a2a5a', accent: '#ffffff', shoe: '#2a1a2e' },
  face: { sultry: 0.62, colorIris: true, irisDark: '#5a1a7a', irisLight: '#e070d8' } };

// ------------------------------------------------------------------ props
function napkinBox() { const g = new THREE.Group(); const b = toonMesh(new THREE.BoxGeometry(0.34, 0.26, 0.2), toonMat('#c8ccd4'), { outlineScale: 0.5 }); b.position.y = 0.13; g.add(b);
  const n = toonMesh(new THREE.BoxGeometry(0.22, 0.12, 0.02), toonMat('#ffffff'), { outlineScale: 0.3 }); n.position.set(0, 0.3, 0); g.add(n); return g; }
function classDoor() { const g = new THREE.Group(); const d = toonMesh(new THREE.BoxGeometry(0.12, 4.6, 2.1), toonMat('#9a6a42'), { outlineScale: 0.7 }); d.position.y = 2.3; g.add(d);
  const w = toonMesh(new THREE.BoxGeometry(0.14, 1.0, 0.55), toonMat('#bfe0f0'), { outlineScale: 0.4 }); w.position.set(0, 3.3, 0.45); g.add(w);
  const fr = toonMesh(new THREE.BoxGeometry(0.16, 4.9, 2.4), toonMat('#e8e2d6'), { outlineScale: 0.6 }); fr.position.set(-0.04, 2.45, 0); fr.scale.set(1, 1, 1); g.add(fr); fr.renderOrder = -1;
  const sign = toonMesh(new THREE.BoxGeometry(0.14, 0.5, 1.1), toonMat('#1b2142'), { outlineScale: 0.4 }); sign.position.set(0, 5.25, 0); g.add(sign); return g; }
function chainLock() { const g = new THREE.Group(), metal = toonMat('#c8c8d0', { soft: true });
  const bolt = toonMesh(new THREE.BoxGeometry(0.06, 0.22, 0.36), metal, { outlineScale: 0.4 }); bolt.position.set(0.1, 2.9, 1.7); g.add(bolt);
  for (let i = 0; i < 7; i++) { const l = toonMesh(new THREE.TorusGeometry(0.035, 0.012, 6, 10), metal, { outlineScale: 0.2 }); l.position.set(0.11, 3.35 - Math.sin(i / 6 * PI) * 0.12, 1.45 + i * 0.07); l.rotation.y = i % 2 ? PI / 2 : 0; g.add(l); }
  return g; }

// ------------------------------------------------------------------ build
let X = null;
function head(ch) { ch.root.updateMatrixWorld(true); return ch.J.head.localToWorld(V(0, ch.p.headR * 0.92, 0)); }
const jw = (ch, j, off = [0, 0, 0]) => { ch.root.updateMatrixWorld(true); return ch.J[j].localToWorld(new THREE.Vector3(...off)); };
function standAt(ch, x, z, ry) { ch.rootY = 0; ch.root.position.set(x, 0, z); ch.root.rotation.set(0, ry, 0); }
function sitAt(ch, x, seat, z, ry) { const Lg = ch.p.thigh + ch.p.shin + ch.p.ankleH; ch.rootY = seat - Lg; ch.root.position.set(x, ch.rootY, z); ch.root.rotation.set(0, ry, 0); }
const faceTo = (a, b) => Math.atan2(b.x - a.x, b.z - a.z);

function build(studio) {
  studio.clear(); if (studio.bg) studio.bg.visible = false;
  const sets = { hall: buildWBHallway(HALL, { college: true, walkers: false, crowdSkip: () => true }), lab: buildLab(LAB), cafe: buildCafeHQ(CAFE), room: bakeNickRoom(buildNickRoom(ROOM)) };
  for (const k in sets) { studio.scene.add(sets[k].root); sets[k].root.visible = false; }
  const mia = studio.add('girl', { id: 'mia', ...MIA }), nick = studio.add('mc2NoHat', { id: 'nick' }), theo = studio.add('theoS74', { id: 'theo' });
  theo.anim = null; theo.autoBlink = false; theo.noEmote = true;
  studio.collisions.on = false;   // THIS episode only: no hitboxes (they bent arms / wiggled hands); the engine default is untouched
  const cast = { mia, nick };
  for (const c of Object.values(cast)) { c.anim = null; c.autoBlink = false; }
  const miaPhone = new PhoneHold(mia, { mode: 'text' }), nickPhone = new PhoneHold(nick, { mode: 'text' });
  const nap = napkinBox(); nap.position.set(CAFE - 2.6, 1.76, 2.3); studio.scene.add(nap);
  const trN = tray(true); trN.position.set(CAFE, 1.76, 2.42); studio.scene.add(trN); const trA = tray(true); trA.position.set(CAFE + 1.35, 1.76, 2.42); studio.scene.add(trA);
  const door = classDoor(); door.position.set(HALL + 4.55, 0, -3.0); door.rotation.y = 0; studio.scene.add(door);
  const lock = chainLock(); sets.room.knob.parent.add(lock);
  // the blue cloth duvet from Part 3 (the orange block duvet is hidden)
  sets.room.duvet.visible = false;
  // the room's FRONT wall (it was open: shots toward Mia looked into a white void). Same navy plaster as the other walls.
  { let wm = null; sets.room.root.traverse((o) => { if (!wm && o.isMesh && o.geometry?.parameters?.height === 7.2 && o.geometry.parameters.width === 0.3) wm = o.material; });
    const fw = toonMesh(new THREE.BoxGeometry(16, 7.2, 0.3), wm || toonMat('#3a4670'), { outlineScale: 0.3 }); fw.position.set(ROOM, 3.6, 6.45); studio.scene.add(fw); sets.room.root.attach(fw);
    const post = toonMesh(new THREE.BoxGeometry(1.7, 2.3, 0.04), toonMat('#c8384a'), { outlineScale: 0.5 }); post.position.set(ROOM - 1.6, 4.3, 6.28); sets.room.root.attach(post);
    const shelf = toonMesh(new THREE.BoxGeometry(2.4, 0.12, 0.6), toonMat('#8a6a4c'), { outlineScale: 0.5 }); shelf.position.set(ROOM + 2.6, 3.4, 6.0); sets.room.root.attach(shelf);
    for (let i = 0; i < 5; i++) { const b = toonMesh(new THREE.BoxGeometry(0.16, 0.5 + (i % 3) * 0.08, 0.4), toonMat(['#2a5ad8', '#f2c23a', '#3a9a5a', '#d8402a', '#e8e2d6'][i]), { outlineScale: 0.4 }); b.position.set(ROOM + 1.8 + i * 0.22, 3.72 + (i % 3) * 0.04, 6.0); sets.room.root.attach(b); } }
  const duvetTex = canvasTex(512, 512, (ctx, w, h) => { ctx.fillStyle = '#26306e'; ctx.fillRect(0, 0, w, h); ctx.strokeStyle = 'rgba(15,20,60,0.35)'; ctx.lineWidth = 3;
    for (let i = 1; i < 6; i++) { ctx.beginPath(); ctx.moveTo(0, i * h / 6); ctx.lineTo(w, i * h / 6); ctx.stroke(); }
    ctx.fillStyle = '#e2a53a'; ctx.fillRect(0, h * 0.055, w, h * 0.05); ctx.fillStyle = '#1d2659'; ctx.fillRect(0, 0, w, h * 0.03); });
  const NB = { x: ROOM + BED.x, z: BED.z };
  const cloth = new Cloth({ nx: 30, nz: 40, w: 2.3, l: 3.05, origin: V(NB.x, 1.75, NB.z - 0.85), thick: 0.1, mat: toonMat('#ffffff', { map: duvetTex, side: THREE.DoubleSide, soft: true }) });
  const bedCol = [{ type: 'box', min: V(NB.x - 0.85, 0.375, NB.z - 2.15), max: V(NB.x + 0.85, 0.725, NB.z + 2.15) }, { type: 'box', min: V(NB.x - 0.95, 0, NB.z - 2.25), max: V(NB.x + 0.95, 0.4, NB.z + 2.25) },
    { type: 'box', min: V(NB.x - 0.55, 0.73, NB.z - 2.05), max: V(NB.x + 0.55, 0.93, NB.z - 1.45) }];
  const cloth0 = cloth.p.slice(); cloth.colliders = bedCol; cloth.settle(300); studio.scene.add(cloth.mesh);
  // background life
  const exHall = new Extras(studio, { seed: 21, cast: [mia, nick], keepOut: [[-1.2, -16, 3.4, 9]] });
  // only 4-5 people (user 2026-11-30), each doing something: a whispering pair, a girl on her phone at the lockers, a guy at his locker (+ the book guy)
  const wg = exHall.group([2.6, -6.0], 2); if (wg) { const P = [[4.35, -3.9], [3.55, -4.55]]; wg.members.forEach((m, i) => { const [x, z] = P[i], [ox, oz] = P[1 - i]; m.root.position.set(x, 0, z); m.root.rotation.set(0, Math.atan2(ox - x, oz - z), 0); const pp = exHall.people.find((q) => q.ch === m); if (pp) { pp.x = x; pp.z = z; } }); wg.x = 3.95; wg.z = -2.72; } exHall.lean([-4.4, -2.4], PI / 2, { phone: true }); exHall.phone([-4.2, 2.6], PI / 2 + 0.6);   // the whispering pair is down the hall behind the kiss
  { const ex0 = exHall.ex.bind(exHall); exHall.ex = (ch, name) => { if (ch.__react) return; ex0(ch, name); }; }   // reacting extras keep their shocked face (no per-frame tug-of-war)
  exHall.walk([-3.3, -17], [-3.3, -6], { speed: 1.0 }); exHall.walk([3.8, -19], [3.8, -9], { speed: 0.9, pair: true });   // students walking past far down the hall (soft focus)
  exHall.react(() => head(mia), W('K01', 'cheek') + 0.1, S0('K05'), { range: 30, exprG: 'surprised', exprM: 'shocked' });
  // his locker: a door that opens out into the hall + a dark interior
  const locker = new THREE.Group(); { const door = new THREE.Group(); const pl = toonMesh(new THREE.BoxGeometry(0.05, 3.55, 0.8), toonMat('#2f6fd6'), { outlineScale: 0.6 }); pl.position.set(0, 1.78, 0.4); door.add(pl);
    for (let i = 0; i < 3; i++) { const v = toonMesh(new THREE.BoxGeometry(0.06, 0.04, 0.4), toonMat('#1d3f8a')); v.position.set(-0.01, 3.0 - i * 0.09, 0.4); door.add(v); }
    const hd = toonMesh(new THREE.BoxGeometry(0.08, 0.3, 0.1), toonMat('#c9ced8')); hd.position.set(-0.04, 1.85, 0.68); door.add(hd);
    door.position.set(4.96, 0.26, -0.75); locker.add(door); locker.door = door;
    const back = new THREE.Mesh(new THREE.PlaneGeometry(0.78, 3.5), new THREE.MeshBasicMaterial({ color: '#141a2c' })); back.rotation.y = -PI / 2; back.position.set(4.992, 0.26 + 1.78, -0.35); locker.add(back);
    const bk = toonMesh(new THREE.BoxGeometry(0.02, 0.5, 0.36), toonMat('#e84a3a')); bk.position.set(4.985, 2.5, -0.3); bk.rotation.y = 0; locker.add(bk); }
  studio.scene.add(locker);
  for (const c of [mia, nick]) c.noEmote = true;   // hands go exactly where they are staged (no emote hand layer in the hook)
  globalThis.__noautocut = true; globalThis.__nocampunch = true;   // every cut is designed; no auto jump-cuts, no snap-zoom/shake
  const nerdy = studio.add('nerd', { id: 'nerdEx' }); nerdy.anim = null; nerdy.isExtra = true; nerdy.noGuard = true; standAt(nerdy, -3.9, -1.6, PI / 2 - 0.3);   // the nerd at the left lockers, holding his books
  const booky = exHall.make(false); standAt(booky, -1.4, -10.5, 0.1); motion(booky).pose({ ...ACT.handsFront }, { snap: true });
  const books = new THREE.Group(); for (let i = 0; i < 4; i++) { const b = toonMesh(new THREE.BoxGeometry(0.55, 0.09, 0.4), toonMat(['#d8402a', '#2a5ad8', '#f2c23a', '#3a9a5a'][i]), { outlineScale: 0.4 }); b.position.y = i * 0.095; b.rotation.y = (i - 1.5) * 0.12; books.add(b); }
  studio.scene.add(books);
  resetSeed(31); const labKids = [];
  for (const bx of [-5, 0, 5]) for (const sx of [-0.9, 0.9]) labKids.push({ x: bx + sx, z: -3.5 - 1.15, variant: KIDS[Math.floor(rand() * KIDS.length)], facing: 0, expr: rand() < 0.5 ? 'smile' : 'neutral', chat: rand() < 0.5 });
  for (const bx of [-5, 5]) for (const sx of [-0.9, 0.9]) labKids.push({ x: bx + sx, z: 0.5 - 1.15, variant: KIDS[Math.floor(rand() * KIDS.length)], facing: 0, expr: rand() < 0.5 ? 'smile' : 'neutral', chat: rand() < 0.5 });
  const labCrowd = new Crowd3D(labKids, { posture: 'sit', seatY: 1.25, seed: 33 }); labCrowd.group.position.x = LAB; studio.scene.add(labCrowd.group);
  const exCafe = new Extras(studio, { seed: 57, cast: [mia, nick] }); exCafe.n = 500;   // BUG FIX: both Extras named people ex0, ex1.. -> the cafe ones replaced the hall ones in studio.characters, so the hall extras never updated (frozen faces/poses)
  { const TBL = [[-9, -4], [0, -4], [9, -4], [-9, 3], [0, 3], [9, 3], [-9, 9], [0, 9], [9, 9]];
    const SEATS = { 0: [[-1, -1], [1, -1], [0, 1], [2, 1]], 1: [[-2, -1], [0, -1], [2, -1], [-1, 1], [1, 1]], 2: [[-2, -1], [1, -1], [0, 1]], 3: [[-2, -1], [0, -1], [1, 1], [-1, 1]], 4: [[2, 1]],
      5: [[-1, 1], [1, 1], [1, -1], [-2, -1]], 6: [[-1, -1], [1, -1], [0, 1], [2, 1], [-2, -1]], 7: [[-2, 1], [0, 1], [2, 1], [-2, -1], [1, -1]], 8: [[-2, -1], [0, -1], [1, 1], [2, -1]] };
    for (const [ti, list] of Object.entries(SEATS)) for (const [k, sd] of list) { const [tx, tz] = TBL[ti]; exCafe.diner([CAFE + tx + k * 1.35, tz + sd * 1.65], sd < 0 ? 0 : PI, { table: { y: 1.75, out: 0.62 } }); } }
  // overlays + captions
  let ov = document.getElementById('yov'); if (!ov) { ov = document.createElement('canvas'); ov.id = 'yov'; document.body.appendChild(ov); }
  ov.width = 1920; ov.height = 1080; ov.style.cssText = 'position:fixed;inset:0;width:100vw;height:100vh;z-index:150;pointer-events:none';
  let cap = document.getElementById('cap'); if (!cap) { cap = document.createElement('div'); cap.id = 'cap'; document.body.appendChild(cap); }
  cap.style.cssText = 'position:fixed;left:0;right:0;bottom:7%;text-align:center;z-index:200;font:700 5.2vh Fredoka,sans-serif;color:#fff;-webkit-text-stroke:0.9vh #11142a;paint-order:stroke fill;letter-spacing:0.02em';
  const L0 = { amb: studio.ambient.intensity, ambC: studio.ambient.color.clone(), hemi: studio.hemi?.intensity, hemiC: studio.hemi?.color.clone(), hemiG: studio.hemi?.groundColor.clone(), key: studio.dusk?.key.intensity, keyC: studio.dusk?.key.color.clone(), rim: studio.rim?.intensity, rimC: studio.rim?.color.clone() };
  studio.scene.fog = null; studio.sunDir = null;
  X = { studio, theo, nerdy, locker, whisper: wg?.members?.[0], sets, cast, booky, books, cloth, cloth0, bedCol, miaPhone, nickPhone, nap, trN, trA, door, lock, exHall, exCafe, labCrowd, ov, cap, L0, last: 0, expr: {} };
}

// ------------------------------------------------------------------ helpers
const face = (ch, e) => { if (X.expr[ch.root.uuid] !== e) { X.expr[ch.root.uuid] = e; ch.setExpression(e); } };
function camMove(studio, p0, p1, t0, t1, fov, u, { roll0 = 0, roll1 = 0, fov1 } = {}) {
  // CALM (user 2026-11-30: 'snappy zoom, looks like lag'): smooth ease, 40% of the designed travel, gentle roll
  const k = sm(u) * 0.4, pos = p0.clone().lerp(p1, k), tgt = t0.clone().lerp(t1, k), r0 = roll0 * 0.5;
  studio.setCamera({ pos: pos.toArray(), target: tgt.toArray(), fov: fov1 ? fov + (fov1 - fov) * k : fov, roll: r0 + (roll1 * 0.5 - r0) * k });
}
function ots(studio, spk, lis, u, o = {}) { F.ots(studio, spk, lis, u, { side: o.side ?? 1, wide: o.wide ?? 1.5 }); }
// front 3/4 on ch, swung AWAY from the other character so they never block the lens (hook staging is tight)
function front(studio, ch, other, u, { ang = 0.7, dist = 3.0, dy = -0.15, tdy = -0.35, fov = 32, push = 0.12, roll = 1 } = {}) {
  // they look at each other, so the face points at the partner: the camera sits off the partner's shoulder, swung ang + 0.45 rad wide
  const H = head(ch), to = head(other).sub(H).setY(0).normalize(), a1 = ang + 0.45;
  const rot = (a) => V(to.x * Math.cos(a) + to.z * Math.sin(a), 0, -to.x * Math.sin(a) + to.z * Math.cos(a));
  const cam0 = studio.camera.position.clone().sub(H).setY(0), d = rot(a1).dot(cam0) > rot(-a1).dot(cam0) ? rot(a1) : rot(-a1), k = sm(u), dd = dist * (1 - push * 0.3 * k);   // keep the side nearer the previous camera (180 rule)
  studio.setCamera({ pos: H.clone().addScaledVector(d, dd).add(V(0, dy, 0)).toArray(), target: H.clone().add(V(0, tdy, 0)).toArray(), fov, roll: roll * 0.4 }); studio.dofAmt = 0.35;
}
function single(studio, spk, lis, u, o = {}) { F.single(studio, spk, lis, u, { side: o.side ?? 1, size: o.size || 'MCU', angle: o.angle ?? (lis === X.cast.mia ? 58 : 38), push: (o.push ?? 0.1) * 0.3, roll: 0.4 }); }
function setLight(studio, kind, k = 0) {
  const L = X.L0;
  studio.ambient.intensity = L.amb; studio.ambient.color.copy(L.ambC);
  if (studio.hemi) { studio.hemi.intensity = L.hemi; studio.hemi.color.copy(L.hemiC); studio.hemi.groundColor.copy(L.hemiG); }
  if (studio.dusk) { studio.dusk.key.intensity = L.key; studio.dusk.key.color.copy(L.keyC); }
  if (studio.rim) { studio.rim.intensity = L.rim; studio.rim.color.copy(L.rimC); }
  if (kind === 'cafe') {
    studio.ambient.color.set('#fff0dc'); studio.ambient.intensity = L.amb * 0.55;
    if (studio.hemi) { studio.hemi.color.set('#fff4e4'); studio.hemi.groundColor.set('#8a7464'); studio.hemi.intensity = (L.hemi || 0.5) * 0.6; }
    if (studio.dusk) { studio.dusk.key.color.set('#ffeed8'); studio.dusk.key.intensity = L.key * 0.45; }
    if (studio.rim) { studio.rim.color.set('#ffc890'); studio.rim.intensity = (L.rim || 0.5) * 1.3; }
  } else if (kind === 'lab') { if (studio.dusk) studio.dusk.key.color.set('#f4f6ff'); }
  else if (kind === 'room') {   // 6 AM: low sunrise through the window, cool shadows; k = the dread (0..1) dims and cools the room
    studio.ambient.color.set(k > 0.5 ? '#b8b4d8' : '#f0e4e0'); studio.ambient.intensity = L.amb * (0.8 - 0.35 * k);
    if (studio.hemi) { studio.hemi.color.set('#ffe8d0'); studio.hemi.groundColor.set('#5a4a6a'); studio.hemi.intensity = (L.hemi || 0.5) * (0.9 - 0.4 * k); }
    if (studio.dusk) { studio.dusk.key.color.set('#ffd8a8'); studio.dusk.key.intensity = L.key * (1.0 - 0.45 * k); }
    if (studio.rim) { studio.rim.color.set(k > 0.5 ? '#ff7a8a' : '#ffb070'); studio.rim.intensity = (L.rim || 0.5) * (1.4 + k); }
  }
}

// ------------------------------------------------------------------ 2D overlays (stickers / UI)
const FONT = "'Fredoka', sans-serif";
function scr(v) { const p = v.clone().project(X.studio.camera); return { x: (p.x * 0.5 + 0.5) * 1920, y: (-p.y * 0.5 + 0.5) * 1080, ok: p.z < 1 }; }
function drawOverlay(ov, sh, t) {
  const g = ov.getContext('2d'); g.clearRect(0, 0, ov.width, ov.height);
  const { mia, nick } = X.cast; const k = (t - sh.t0) / (sh.t1 - sh.t0), pop = (q) => { const x = clamp(q); return 1 - Math.pow(1 - x, 3) + Math.sin(x * PI) * 0.15; };
  const sticker = (x, y, txt, s, { bg = '#ffd23f', fg = '#1b2142', rot = -0.06, size = 46 } = {}) => { g.save(); g.translate(x, y); g.rotate(rot); g.scale(s, s); g.font = `700 ${size}px ${FONT}`; const w = g.measureText(txt).width + 44;
    g.fillStyle = '#1b2142'; g.beginPath(); g.roundRect(-w / 2 + 6, -size * 0.9 + 6, w, size * 1.6, 22); g.fill(); g.fillStyle = bg; g.beginPath(); g.roundRect(-w / 2, -size * 0.9, w, size * 1.6, 22); g.fill();
    g.lineWidth = 6; g.strokeStyle = '#1b2142'; g.stroke(); g.fillStyle = fg; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(txt, 0, -size * 0.1); g.restore(); };
  const heart = (x, y, s, a = 1) => { g.save(); g.globalAlpha = a; g.translate(x, y); g.scale(s, s); g.fillStyle = '#ff5c8a'; g.strokeStyle = '#1b2142'; g.lineWidth = 5;
    g.beginPath(); g.moveTo(0, 18); g.bezierCurveTo(-60, -25, -20, -60, 0, -22); g.bezierCurveTo(20, -60, 60, -25, 0, 18); g.fill(); g.stroke(); g.restore(); };
  if (sh.id === 'kiss') {   // "chuu~" + a burst of hearts at the contact point
    const tk = t - W('K01', 'cheek') + 0.1; if (tk > 0) { const c = scr(head(mia).lerp(head(nick), 0.55)); if (c.ok) { sticker(c.x + 120, c.y - 150, 'chuu~', pop(tk * 3), { bg: '#ffb0d0', rot: 0.12, size: 52 });
      for (let i = 0; i < 6; i++) { const a = -PI / 2 + (i - 2.5) * 0.45, d = 60 + tk * 260; heart(c.x + Math.cos(a) * d, c.y + Math.sin(a) * d - 40, 0.7 + 0.2 * (i % 2), clamp(1.4 - tk)); } } }
  } else if (sh.id === 'drops') {
    const q = t - W('K04b', 'drops') - 0.15; if (q > 0) sticker(1250, 760, 'THUD!', pop(q * 4), { bg: '#ffffff', size: 70, rot: 0.1 });
  } else if (sh.id === 'stops') {
    const q = t - sh.t0; sticker(1560, 170, '...', pop(q * 2.5), { bg: '#ffffff', size: 60, rot: -0.05 });
  } else if (sh.id === 'miaName') {   // name sticker
    const c = scr(head(mia)); if (c.ok) sticker(c.x + 330, c.y - 160, 'MIA ✿', pop((t - sh.t0) * 3), { bg: '#ffd23f', size: 64, rot: -0.08 });
  } else if (sh.id === 'crush') {
    const c = scr(head(nick)); if (c.ok) for (let i = 0; i < 4; i++) { const q = ((t * 0.7 + i * 0.25) % 1); heart(c.x - 120 + i * 80, c.y - 160 - q * 160, 0.6, 1 - q); }
    sticker(1580, 160, '2 YEARS', pop((t - sh.t0) * 3), { bg: '#ffffff', size: 44, rot: 0.06 });
  } else if (sh.id === 'couple') {
    const c = scr(head(mia).lerp(head(nick), 0.5)); if (c.ok) for (let i = 0; i < 7; i++) { const q = ((t * 0.5 + i * 0.14) % 1); heart(c.x - 260 + i * 85, c.y - 200 - q * 200, 0.55, (1 - q) * 0.9); }
  } else if (sh.id === 'toClass') {   // the montage checklist
    const items = ['CHEM', 'BIO', 'STATS']; items.forEach((w, i) => { const q = (t - sh.t0) - i * 0.5; if (q > 0) sticker(1560, 220 + i * 120, '✓ ' + w, pop(q * 3), { bg: '#7fe0a0', size: 44, rot: 0.04 * (i - 1) }); });
  } else if (sh.id === 'waits') {   // ticking wait timer
    const m = Math.floor(30 + (t - sh.t0) * 9), s2 = Math.floor(((t - sh.t0) * 540) % 60); sticker(1540, 190, `⏱ 0:${String(m).padStart(2, '0')}:${String(s2).padStart(2, '0')}`, pop((t - sh.t0) * 3), { bg: '#ffffff', size: 48 });
  } else if (sh.id === 'missU' || sh.id === 'missUB') {   // his phone: "miss u" x3 from the girl sitting right there
    const x = 150, y = 130, w = 540, h = 800, tt = t - SH.missU.t0, rr = (X0, Y0, W0, H0, r, f) => { g.beginPath(); g.roundRect(X0, Y0, W0, H0, r); g.fillStyle = f; g.fill(); };
    rr(x - 12, y - 12, w + 24, h + 24, 60, '#14162a'); rr(x, y, w, h, 50, '#f4f6fb'); rr(x, y, w, 116, 50, '#ffffff');
    g.fillStyle = '#ffd23a'; g.beginPath(); g.arc(x + 66, y + 60, 32, 0, 7); g.fill(); g.fillStyle = '#1b2142'; g.font = `700 34px ${FONT}`; g.textAlign = 'left'; g.fillText('Mia 🌸', x + 112, y + 72);
    g.fillStyle = '#7fd08a'; g.font = `600 22px ${FONT}`; g.fillText('online · 0.5 m away', x + 114, y + 100);
    ['miss u', 'miss u 🥺', 'missss uuu', 'where r u'].forEach((m, i) => { const q = tt - 0.3 - i * 0.7; if (q < 0) return; const s = pop(q * 4), by = y + 190 + i * 120;
      g.save(); g.translate(x + 40, by); g.scale(s, s); rr(0, -40, 34 + m.length * 19, 74, 30, '#ffffff'); g.fillStyle = '#1b2142'; g.font = `600 34px ${FONT}`; g.fillText(m, 20, 10); g.restore(); });
  } else if (sh.id === 'fourFeet') {   // the measuring line: 4 FT
    const a = scr(jw(nick, 'chest', [0, 0, 0])), b = scr(jw(mia, 'chest', [0, 0, 0])); if (a.ok && b.ok) { const q = sm((t - sh.t0) / 0.5); g.save(); g.strokeStyle = '#ffd23f'; g.lineWidth = 8; g.setLineDash([22, 16]);
      g.beginPath(); g.moveTo(b.x, b.y); g.lineTo(b.x + (a.x - b.x) * q, b.y + (a.y - b.y) * q); g.stroke(); g.restore(); sticker((a.x + b.x) / 2, Math.min(a.y, b.y) - 90, '4 FT', pop((t - sh.t0) * 2.5), { size: 56 }); }
  } else if (sh.id === 'window') {   // fourth floor
    sticker(1500, 240, '4TH FLOOR', pop((t - sh.t0) * 3), { bg: '#ffffff', size: 54, rot: 0.05 });
    g.save(); g.strokeStyle = '#ffffff'; g.lineWidth = 8; for (let i = 0; i < 4; i++) { const yy = 400 + i * 120, q = sm((t - sh.t0) * 3 - i * 0.3); g.globalAlpha = q; g.beginPath(); g.moveTo(1500, yy); g.lineTo(1500 + 60, yy + 40); g.lineTo(1440, yy + 40); g.closePath(); g.stroke(); } g.restore();
  } else if (sh.id === 'lock') {
    const q = t - W('K41', 'key'); if (q > -0.3) sticker(1460, 300, 'NO KEY.', pop((q + 0.3) * 3), { bg: '#ff6a6a', fg: '#ffffff', size: 60, rot: -0.1 });
  } else if (sh.id === 'backUp') {   // VHS rewind
    g.fillStyle = 'rgba(0,0,0,0.18)'; for (let i = 0; i < 9; i++) { resetSeed(Math.floor(t * 24) * 13 + i); const y = rand() * 1080; g.fillStyle = 'rgba(255,255,255,0.22)'; g.fillRect(0, y, 1920, 4 + rand() * 14); }
    g.font = `700 92px ${FONT}`; g.fillStyle = '#ffffff'; g.strokeStyle = '#11142a'; g.lineWidth = 12; g.textAlign = 'left'; g.strokeText('◀◀ REWIND', 90, 170); g.fillText('◀◀ REWIND', 90, 170);
  }
}

// ------------------------------------------------------------------ per frame
export default async function (studio, a = {}) {
  const t = a.t || 0;
  if (!X || (a.frame === 0 && X.last > t)) build(studio);
  await bakePending();
  const dt = Math.max(0, Math.min(0.1, t - X.last)) || 1 / 24; X.last = t;
  const { sets, cast } = X, { mia, nick } = cast;
  const sh = SHOTS.find((s) => t < s.t1) || SHOTS[SHOTS.length - 1], u = clamp((t - sh.t0) / (sh.t1 - sh.t0));
  const set = sh.loc;
  for (const n in sets) sets[n].root.visible = n === set;
  X.labCrowd.group.visible = set === 'lab'; X.door.visible = set === 'hall' && t >= S0('K19'); X.locker.visible = false; X.nap.visible = X.trN.visible = X.trA.visible = set === 'cafe';
  for (const p of X.exHall.people) p.ch.root.visible = set === 'hall'; if (X.nerdy) X.nerdy.root.visible = set === 'hall';
  const dread = set === 'room' ? (t < S0('K32') ? 0 : t < S0('K42') ? 0.6 : t < S0('K45') ? 0.25 : sm((t - S0('K45')) / 1.2) * 0.9) : 0;
  setLight(studio, set === 'cafe' ? 'cafe' : set === 'lab' ? 'lab' : set === 'room' ? 'room' : 'day', dread);
  if (set === 'hall' && t < S0('K05')) { if (studio.dusk) { studio.dusk.key.color.set('#ffe6cc'); studio.dusk.key.intensity *= 1.1; } if (studio.rim) { studio.rim.color.set('#ff9ac8'); studio.rim.intensity = (X.L0.rim || 0.5) * 1.9; } }   // warm key + pink rim for the kiss
  studio.dofAmt = 0;
  for (const c of Object.values(cast)) { c.root.visible = false; c.lipSync = null; const m = motion(c); m.talk(0); m.listen(0); m.walk(0); m.lookAt(null); m.handsFree = false; m.alive = 1; if (c.face) c.face.lookOverride = null; }
  X.theo.root.visible = false; X.theo.lipSync = null;
  X.miaPhone.visible = false; X.nickPhone.visible = false;
  let speaker = null; for (const id in SPEAK) if (t >= S0(id) && t < E0(id)) speaker = SPEAK[id];
  const talk = (who, ch) => { if (speaker === who) { ch.lipSync = TM.envelope[Math.round(t * 24)] || 0; motion(ch).talk(0.55); } else if (speaker) motion(ch).listen(0.6); };
  const show = (...cs) => cs.forEach((c) => { c.root.visible = true; });
  const cheat = (ch, other, kk = 0.28) => motion(ch).lookAt(head(other).lerp(studio.camera.position.clone(), kk));

  // ================================================================ HALLWAY
  if (set === 'hall') {
    // NEW OPENING (user direction 2026-11-30): Nick + Theo laughing together, straight-on; Mia walks up from behind (smooth, real
    // stride), kisses his cheek ("chuu~" + hearts), Theo's eyes go wide behind them; the hall turns, a kid drops his books.
    const NP = V(1.0, 0, 0.0), TP = V(2.65, 0, -0.05);          // Nick and Theo, a V opening to the camera (camera looks down the hall, -z)
    const kissT = W('K01', 'cheek');
    if (['laugh', 'miaWalk', 'kiss', 'frozen', 'miaName', 'popular', 'crush', 'stops', 'drops'].includes(sh.id)) {
      X.locker.visible = false;
      const theo = X.theo; theo.root.visible = true;
      const turnN = sm((t - kissT + 0.7) / 0.45), nRy = 0.5 * (1 - turnN) + 0.28 * turnN, tRy = -0.5;   // facing each other, 3/4 to the lens; Nick turns front as she arrives
      standAt(nick, NP.x, NP.z, nRy); standAt(theo, TP.x, TP.z, tRy); show(nick, mia);
      const nF = V(Math.sin(nRy), 0, Math.cos(nRy)), nR = V(-Math.cos(nRy), 0, Math.sin(nRy));   // Nick's forward / his right (screen-left)
      // --- the laugh: both laughing at Theo's joke, shoulders bouncing, looking at each other (until she kisses him)
      const laughing = t < kissT - 0.2, bob = (ph) => Math.abs(Math.sin(t * 8.5 + ph));
      if (laughing) {
        motion(nick).pose({ ...ACT.stand, spine: [3 + 4 * bob(0), 0, 0], chest: [2 * bob(0.3), 0, 0], head: [-4 + 5 * bob(0.2), 0, 3] }); IKP.delete(nick);
        motion(theo).pose({ ...ACT.stand, spine: [5 + 5 * bob(1.1), 0, 0], chest: [3 * bob(1.4), 0, 0], head: [-6 + 6 * bob(1.3), 0, -4] });
        motion(nick).lookAt(head(theo).add(V(0, 0, 1.6))); motion(theo).lookAt(head(nick).add(V(0, 0, 1.6))); /* at each other, cheated to the lens (fixed points) */ face(nick, 'm_xd'); face(theo, 'm_xd');   // the angular > < laugh (open D mouth, blush)
        nick.lipSync = null; theo.lipSync = null;
      } else {
        nick.lipSync = null; theo.lipSync = null;
        motion(nick).pose({ ...ACT.stand }); IKP.delete(nick);
        const shock = sm((t - kissT - 0.05) / 0.25);   // Theo: eyes wide open, recoils, jaw drops
        motion(theo).pose({ ...ACT.stand, spine: [-8 * shock, 0, 0], head: [-6 * shock, 0, 0], shoulder_L: [-20 * shock, 0, -10 * shock], shoulder_R: [-20 * shock, 0, 10 * shock], elbow_L: [-40 * shock, 0, 0], elbow_R: [-40 * shock, 0, 0] });
        motion(theo).lookAt(head(nick).lerp(head(mia), 0.5).add(V(0, 0, 2.0))); /* stares at them, cheated to the lens (his wide eyes read) */ face(theo, t > kissT + 0.05 ? 'm_panic' : 'm_xd');
      }
      // --- Mia: from far down the hall, straight up behind Nick at an even pace, eases into her stop at his right shoulder
      const MK = V(NP.x + 0.74, 0, NP.z - 0.45), M0 = V(-0.1, 0, -9.0);   // she comes up behind his left shoulder (screen-right), facing the lens
      const T0 = 0.0, T1 = kissT - 0.45, path = (tt) => { const q = clamp((tt - T0) / (T1 - T0)), a = q < 0.82 ? q / 0.82 * 0.9 : 0.9 + 0.1 * (1 - Math.pow(1 - (q - 0.82) / 0.18, 2)); return M0.clone().lerp(MK, a); };
      const mp = path(t), gs = path(t).distanceTo(path(t - 1 / 24)) * 24, walking = t < T1;
      const finRy = -0.45;   // body 3/4 to the lens, her head turns into his (near) cheek -> her face stays to camera, hair behind her   // turned into his cheek, cheated to the lens   // into his cheek, cheated to the lens
      standAt(mia, mp.x, mp.z, walking ? faceTo(mp, MK) : finRy);
      motion(mia).walk(walking && gs > 0.15 ? gs : 0);
      const tip = sm((t - kissT + 0.45) / 0.3) * (1 - sm((t - kissT - 0.75) / 0.4));
      mia.rootY = 0.12 * tip;
      if (walking) { motion(mia).pose({ ...ACT.stand }); IKP.delete(mia); }
      else if (t < kissT + 0.9) handsTo(mia, { ...ACT.stand, spine: [8 * tip, 0, 0], chest: [5 * tip, 0, 0], head: [5 * tip, 0, 6 * tip] }, { R: jw(nick, 'shoulder_L', [0, -0.12, 0.08]), L: jw(mia, 'chest', [0.06, -0.16, 0.26]) });
      else handsTo(mia, { ...ACT.stand }, { R: jw(nick, 'elbow_L', [0, 0.12, 0.05]), L: jw(mia, 'chest', [0.06, -0.18, 0.26]) });   // stays hooked on his arm
      motion(mia).lookAt(walking ? head(nick) : t < kissT + 0.9 ? head(nick).addScaledVector(nR, -0.15).add(V(0, -0.12, 0)) : sh.id === 'miaName' || sh.id === 'popular' ? studio.camera.position.clone() : head(nick));
      if (!laughing) motion(nick).lookAt(t < kissT + 1.8 ? studio.camera.position.clone().add(V(0, 0.3, 0)) : head(mia).add(V(0, 0, 1.6)));   // looks at her, cheated to the lens   // frozen, eyes front
      face(mia, t > kissT - 0.25 && t < kissT + 0.6 ? 'g_kiss' : t < kissT ? 'g_mischief' : sh.id === 'miaName' ? 'g_sweet' : sh.id === 'popular' ? 'g_proud' : 'g_happy');
      if (!laughing) face(nick, t > kissT + 0.05 ? 'm_lidPanicBlush' : 'm_lidNeutral');
      const MH = head(mia), NH = head(nick), TH = head(theo), duo = NH.clone().lerp(TH, 0.5), mid = MH.clone().lerp(NH, 0.5);
      // CAMERA: straight angles, slow drifts only (camMove = smooth ease, 40% travel)
      if (sh.id === 'laugh') { camMove(studio, duo.clone().add(V(-0.2, -0.45, 5.4)), duo.clone().add(V(-0.2, -0.45, 4.6)), duo.clone().add(V(-0.2, -0.55, -1.0)), duo.clone().add(V(-0.2, -0.55, -1.0)), 34, u); studio.dofAmt = 0.35; }   // the two laughing, Mia far behind them (soft)
      else if (sh.id === 'miaWalk') { const P0 = V(-1.4, 2.55, 1.4); camMove(studio, P0, P0.clone().add(V(-0.1, 0, 0.15)), MH.clone().add(V(0, -0.45, 0)), MH.clone().add(V(0, -0.45, 0)), 26, u); studio.dofAmt = 0.5; }   // fixed spot beside the pair, the lens PANS with her as she walks up (never passes through anyone)   // tracking ahead of her: her grin, the hall soft behind
      else if (sh.id === 'kiss') { const M = MK.clone().lerp(NP, 0.5).setY(NH.y - 0.15).add(V(0.35, 0, 0)); camMove(studio, M.clone().add(V(-0.35, -0.3, 4.3)), M.clone().add(V(-0.32, -0.3, 3.9)), M.clone().add(V(0, -0.3, 0)), M.clone().add(V(0, -0.28, 0)), 34, u); studio.dofAmt = 0.45; }   // straight-on two-shot, Theo wide-eyed behind
      else if (sh.id === 'frozen') { const d = V(nF.x * 0.6, 0, 1).normalize(); camMove(studio, NH.clone().addScaledVector(d, 2.3).add(V(0, -0.2, 0)), NH.clone().addScaledVector(d, 2.0).add(V(0, -0.2, 0)), NH.clone().add(V(0, -0.3, 0)), NH.clone().add(V(0, -0.3, 0)), 30, u); studio.dofAmt = 0.5; }
      else if (sh.id === 'miaName') { camMove(studio, MH.clone().add(V(-0.3, -0.15, 2.3)), MH.clone().add(V(-0.28, -0.15, 2.05)), MH.clone().add(V(0, -0.35, 0)), MH.clone().add(V(0, -0.35, 0)), 30, u); studio.dofAmt = 0.5; }
      else if (sh.id === 'popular') { camMove(studio, mid.clone().add(V(0.4, -0.4, 6.6)), mid.clone().add(V(0.4, -0.38, 6.0)), mid.clone().add(V(0.6, -1.0, -1.5)), mid.clone().add(V(0.6, -0.95, -1.5)), 40, u); studio.dofAmt = 0.15; }   // wide: the three of them, the hall turning to stare
      else if (sh.id === 'crush') { const d = V(0.35, 0, 1).normalize(); camMove(studio, NH.clone().addScaledVector(d, 2.2).add(V(0, -0.2, 0)), NH.clone().addScaledVector(d, 1.95).add(V(0, -0.2, 0)), NH.clone().add(V(0, -0.3, 0)), NH.clone().add(V(0, -0.3, 0)), 30, u); studio.dofAmt = 0.45; }
      else if (sh.id === 'stops') { const G = X.whisper ? head(X.whisper) : V(4.0, 2.3, -4.2); camMove(studio, V(-0.6, 2.6, -1.6), V(-0.55, 2.55, -2.0), G.clone().add(V(0, -0.4, 0)), G.clone().add(V(0, -0.4, 0)), 34, u); }   // the whispering pair goes silent, staring
      else if (sh.id === 'drops') { const B = X.booky; const h = head(B); camMove(studio, h.clone().add(V(1.4, -0.4, 5.6)), h.clone().add(V(1.2, -0.6, 5.0)), h.clone().add(V(0, -0.8, 0)), h.clone().add(V(0, -1.25, 0.3)), 40, u); }   // follow the books down
    } else if (['morning', 'terrible', 'wow', 'notBad', 'collar', 'myType', 'rollEyes', 'smiling', 'annoying', 'loveIt'].includes(sh.id)) {
      // face to face by his locker. Every line: the SPEAKER's face, 3/4, the listener out of the way (both cameras on the hall side)
      X.locker.visible = true; X.locker.door.rotation.y = 0;
      const NB = V(1.2, 0, 0.0), d0 = V(-1.25, 0, -0.65).normalize();
      const close = sm((t - S0('K10') + 0.1) / 0.6);   // she steps in to fix his collar and stays close
      const MP = NB.clone().addScaledVector(d0, 1.42 - 0.4 * close);
      standAt(nick, NB.x, NB.z, faceTo(NB, MP)); standAt(mia, MP.x, MP.z, faceTo(MP, NB)); show(nick, mia);
      talk('mia', mia); talk('nick', nick);
      { const dd = head(nick).sub(head(mia)).setY(0).normalize(), rM = V(-dd.z, 0, dd.x), rN = rM.clone().negate();   // camera-side perpendiculars (F.single side +1 for Mia, -1 for Nick)
        motion(mia).lookAt(head(nick).addScaledVector(rM, 0.85)); motion(nick).lookAt(head(mia).addScaledVector(rM, 0.85)); }   // FIXED cheat points: faces open to the lens, no snapping
      const collar = sm((t - S0('K10') - 0.15) / 0.45) * (1 - sm((t - S0('K11') - 0.9) / 0.5));
      if (collar > 0.01) handsTo(mia, { ...ACT.stand, spine: [4 * collar, 0, 0] }, { R: jw(nick, 'neck', [-0.15, -0.1, 0.2 + 0.02 * Math.sin(t * 9) * collar]), L: jw(nick, 'neck', [0.15, -0.1, 0.2]) });
      else handsTo(mia, { ...ACT.stand }, { R: jw(mia, 'hip_R', [-0.3, -0.25, 0.12]), L: jw(mia, 'hip_L', [0.3, -0.25, 0.12]) });
      motion(nick).pose({ ...ACT.stand }); IKP.delete(nick);   // arms relaxed at his sides
      if (sh.id === 'rollEyes') { nick.face && (nick.face.lookOverride = { x: 0.15, y: 0.95 }); }
      if (collar > 0.2) { motion(mia).lookAt(jw(nick, 'neck', [0, -0.1, 0.25])); }
      face(mia, sh.id === 'morning' ? 'g_mischief' : sh.id === 'terrible' ? 'g_smugTease' : sh.id === 'notBad' ? 'g_sly' : sh.id === 'collar' ? 'g_sweet' : sh.id === 'myType' ? 'g_teaseWink' : sh.id === 'loveIt' ? 'g_teaseWink' : 'g_giggle');
      face(nick, sh.id === 'wow' ? 'm_lidFlat' : sh.id === 'collar' || sh.id === 'myType' ? 'm_lidBlush' : sh.id === 'rollEyes' ? 'm_lidFlat' : sh.id === 'smiling' || sh.id === 'annoying' ? 'm_lidHappy' : 'm_lidNeutral');
      const sMia = (size, angle, push = 0.12) => F.single(studio, mia, nick, u, { side: 1, size, angle, push: push * 0.3, roll: 0.4 });
      const sNick = (size, angle, push = 0.12) => F.single(studio, nick, mia, u, { side: -1, size, angle, push: push * 0.3, roll: 0.4 });
      if (sh.id === 'morning') sMia('MCU', 52);
      else if (sh.id === 'terrible') sMia('CU', 48, 0.18);
      else if (sh.id === 'wow') sNick('MCU', 52);
      else if (sh.id === 'notBad') sMia('MCU', 52, 0.15);
      else if (sh.id === 'collar') sMia('MCU', 52, 0.12);   // her face + her hands at his collar
      else if (sh.id === 'myType') sMia('CU', 48, 0.15);
      else if (sh.id === 'rollEyes') sNick('CU', 48, 0.1);
      else if (sh.id === 'smiling') sNick('MCU', 52);
      else if (sh.id === 'annoying') sNick('MCU', 52);
      else sMia('MCU', 52, 0.15);
    } else if (['youDo', 'couple', 'problem', 'side', 'ever', 'toClass'].includes(sh.id)) {
      // walking down the hall together, her arm hooked in his
      const tw = t - SH.youDo.t0, z = -9 + tw * 1.05, np = V(0.55, 0, z), mp = V(-0.45, 0, z - 0.05);
      standAt(nick, np.x, np.z, 0); standAt(mia, mp.x, mp.z, 0.08); show(nick, mia); motion(nick).walk(1.05); motion(mia).walk(1.05);
      handsTo(mia, { ...ACT.stand }, { R: jw(nick, 'elbow_L', [0, 0, 0.05]), L: jw(nick, 'shoulder_L', [0.02, -0.25, 0.1]).lerp(jw(nick, 'elbow_L', [0, 0, 0.05]), 0.5) });
      handsTo(nick, { ...ACT.stand }, { R: jw(nick, 'hip_R', [-0.34, -0.25, 0.08]) });
      motion(mia).lookAt(head(nick).add(V(0, 0, 1.2))); motion(nick).lookAt(sh.id === 'couple' || sh.id === 'youDo' ? head(mia) : V(np.x, 3.2, z + 8));   // her gaze cheated to the lens (her hair hides a profile)
      face(mia, sh.id === 'problem' ? 'g_dreamy' : 'g_happy');   /* at school she is only clingy-cute: the scary face is saved for the room */ face(nick, sh.id === 'couple' ? 'm_lidLove' : sh.id === 'problem' ? 'm_lidNervous' : sh.id === 'youDo' ? 'm_lidBlush' : 'm_lidFlat');
      const MH = head(mia), NH = head(nick), mid = MH.clone().lerp(NH, 0.5);
      if (sh.id === 'youDo') camMove(studio, mid.clone().add(V(1.0, -0.9, 6.0)), mid.clone().add(V(0.95, -0.92, 5.4)), mid.clone().add(V(0, -1.0, 0)), mid.clone().add(V(0, -1.0, 0)), 34, u, { roll0: 1, roll1: 0 });   // walking toward camera
      else if (sh.id === 'couple') camMove(studio, mid.clone().add(V(1.5, -0.6, 3.4)), mid.clone().add(V(1.3, -0.58, 3.0)), mid.clone().add(V(0, -0.8, 0)), mid.clone().add(V(0, -0.78, 0)), 34, u, { roll0: -2, roll1: -0.5 });
      else if (sh.id === 'problem') { camMove(studio, NH.clone().add(V(0.2, -0.3, 2.9)), NH.clone().add(V(0.15, -0.32, 2.5)), NH.clone().add(V(0, -0.35, 0)), NH.clone().add(V(0, -0.35, 0)), 32, u, { ease: sm }); }   // his face: slow push (no smash zoom)
      else if (sh.id === 'side') camMove(studio, mid.clone().add(V(3.4, -0.7, 1.0)), mid.clone().add(V(3.4, -0.7, 1.0)), mid.clone().add(V(0, -0.9, 0.3)), mid.clone().add(V(0, -0.9, 0.3)), 36, u);   // dolly alongside
      else if (sh.id === 'ever') { const hp = jw(nick, 'elbow_L', [0, 0, 0.05]), c = hp.clone().lerp(mid, 0.4); camMove(studio, c.clone().add(V(-0.3, -0.1, 3.0)), c.clone().add(V(-0.25, -0.1, 2.5)), c.clone(), c.clone(), 32, u); studio.dofAmt = 0.4; }   // in front of them: her arm locked on his, both faces   // insert: her hand locked on his arm
      else camMove(studio, V(0.1, 3.8, z + 7.5), V(0.1, 3.9, z + 7.0), mid.clone().add(V(0, -0.9, 0)), mid.clone().add(V(0, -0.9, 0)), 42, u);
    } else {   // waits: she leans by his classroom door, staring at it. Not moving.
      standAt(mia, 4.0, -0.9, -PI / 2 + 0.35); show(mia); motion(mia).alive = 0.25;   // leaning on the lockers right next to his classroom door
      handsTo(mia, { ...ACT.stand }, { R: jw(mia, 'chest', [-0.08, -0.18, 0.28]), L: jw(mia, 'chest', [0.08, -0.18, 0.28]) });
      motion(mia).lookAt(V(3.2, 3.3, -3.2)); face(mia, 'g_dreamy');   /* waiting, lovesick - not scary (yet) */
      const MH = head(mia), fw = V(Math.sin(mia.root.rotation.y), 0, Math.cos(mia.root.rotation.y)), sd = V(fw.z, 0, -fw.x), cp = MH.clone().addScaledVector(fw, 2.2).addScaledVector(sd, -0.9).add(V(0, -0.35, 0)); camMove(studio, cp, cp.clone().addScaledVector(fw, -0.35), MH.clone().add(V(0, -0.4, 0)), MH.clone().add(V(0, -0.38, 0)), 34, u, { roll0: -2, roll1: -1 });   // her face, dreamy, waiting at his door
    }
    X.exHall.update(t, dt); sets.hall.crowd?.update?.(t);
    { // CROWD REACTION (user 2026-11-30): after the kiss everyone turns their whole body to the couple, surprised; the pair whispers while staring
      const kT = W('K01', 'cheek'), C = head(nick).lerp(head(mia), 0.5), live = t < S0('K05');
      X.exHall.people.forEach((p, i) => { const ch = p.ch; if (!ch.root.visible || p.walker) return; const k = live ? sm((t - kT - 0.15 - (i % 4) * 0.12) / 0.45) : 0;
        if (k > 0) { if (p.ry0 == null) p.ry0 = ch.root.rotation.y; const want = Math.atan2(C.x - ch.root.position.x, C.z - ch.root.position.z); let d = want - p.ry0; d = Math.atan2(Math.sin(d), Math.cos(d)); ch.root.rotation.y = p.ry0 + d * k; } } );
      if (X.whisper && live && t > kT + 0.6) { const g = X.exHall.groups.find((q) => q.members.includes(X.whisper)); if (g) g.members.forEach((m, i) => { motion(m).pose(i === 0 ? { ...ACT.stand, spine: [6, 0, i ? -8 : 8], shoulder_R: [-75, 0, 28], elbow_R: [-118, 0, 0] } : { ...ACT.stand, spine: [6, 0, -8], head: [4, 0, -10] }); m.lipSync = i === 0 ? Math.max(0, Math.sin(t * 13) * 0.5) : null; }); }   // hand to her mouth, whispering, eyes on the couple
      if (!live) X.exHall.people.forEach((p) => { p.frozen = false; });
      const fx = (ch, e) => { ch.__react = true; if (ch.expression !== e) ch.setExpression(e); };
      if (!live || t <= kT + 0.15) X.exHall.people.forEach((p) => { p.ch.__react = false; });
      if (live && t > kT + 0.15) X.exHall.people.forEach((p, i) => { const ch = p.ch; if (!ch.root.visible || p.walker || ch === X.booky) return;
        fx(ch, ch.girl ? (i % 2 ? 'g_shocked' : 'g_surprised') : 'shocked'); motion(ch).lookAt(C); ch.lipSync = null;
        const isW = X.whisper && X.exHall.groups.some((g) => g.members.includes(ch) && g.members.includes(X.whisper));
        if (isW && ch === X.whisper) motion(ch).pose({ ...ACT.stand, spine: [-6, 0, 6], shoulder_R: [-78, 0, 30], elbow_R: [-122, 0, 0] });        // hand to her mouth
        else if (isW) motion(ch).pose({ ...ACT.stand, spine: [-8, 0, -6], shoulder_R: [-70, 18, 10], elbow_R: [-8, 0, 0] });                     // points at them
        else if (p.kind === 'phone' || p.hold) { p.frozen = true; motion(ch).pose({ ...ACT.stand, spine: [-7, 0, 0], shoulder_L: [-30, 0, -8], elbow_L: [-70, 0, 0], shoulder_R: [-4, 0, 6], elbow_R: [-10, 0, 0] }); }   // phone lowered, gaping
        else motion(ch).pose({ ...ACT.stand, spine: [-7, 0, 0], head: [-4, 0, 0] }); });   // leaning back, staring
      if (globalThis.__dbgCrowd) console.log('CHECK crowd t=' + t.toFixed(2) + ' ' + X.exHall.people.map((p) => (p.kind || '?') + ':' + p.ch.expression + (p.ch.root.visible ? '' : '(hidden)')).join(' '));
      const N = X.nerdy; N.root.visible = true; motion(N).lookAt(t > kT ? C : V(-3.9, 2.6, -6)); { const e = t > kT + 0.15 && live ? 'shocked' : 'neutral'; if (N._e !== e) { N._e = e; N.setExpression?.(e); } }   /* nerd: jaw drop + recoil, books to his chest */
      motion(N).pose(t > kT + 0.15 && live ? { ...ACT.handsFront, spine: [-12, 0, 0], head: [-8, 0, 0], shoulder_L: [-40, 0, -14], shoulder_R: [-40, 0, 14] } : { ...ACT.handsFront }); }
    // the dropped books: in his hands until "drops", then they tumble to the floor
    { const B = X.booky; B.root.visible = true; const hp = jw(B, 'chest', [0, -0.35, 0.42]), td = W('K04b', 'drops'), k = clamp((t - td) / 0.45);
      if (t < td) { X.books.position.copy(hp); X.books.rotation.set(0, 0.15, 0); face(B, 'm_neutral'); }
      else { const fl = V(hp.x + 0.2 * k, Math.max(0.05, hp.y - 4.9 * Math.pow(t - td, 2) * 4), hp.z + 0.35 * k); X.books.position.copy(fl); X.books.rotation.set(1.2 * k, 0.15 + 0.6 * k, 0.4 * k); face(B, 'm_stunned'); }
      X.books.children.forEach((b, i) => { b.position.x = t > td ? (i - 1.5) * 0.25 * k : 0; b.rotation.z = t > td ? (i % 2 ? 0.5 : -0.4) * k : 0; });
      X.books.visible = true; B.root.position.set(-1.4, 0, -10.5); B.root.rotation.set(0, 0.1, 0); motion(B).lookAt(head(mia)); }
  }
  if (set !== 'hall' && X.books) { X.books.visible = false; X.booky.root.visible = false; }

  // ================================================================ LAB: "miss u" from 0.5 m away
  if (set === 'lab') {
    sitAt(nick, LAB - 0.9, 1.25, -0.65, 0); sitAt(mia, LAB + 0.9, 1.25, -0.65, 0); show(nick, mia);
    X.miaPhone.visible = true; X.miaPhone.mode = 'text'; X.miaPhone.update(t, dt); X.nickPhone.visible = true; X.nickPhone.mode = 'text'; X.nickPhone.update(t, dt);
    motion(mia).lookAt(sh.id === 'missUB' ? head(nick) : X.miaPhone.position || head(nick)); motion(nick).lookAt(sh.id === 'missUB' ? head(mia) : null);
    face(mia, sh.id === 'missUB' ? 'g_sweet' : 'g_smile'); face(nick, sh.id === 'missUB' ? 'm_lidFlat' : 'm_lidNeutral');
    const NH = head(nick), MH = head(mia), mid = NH.clone().lerp(MH, 0.5);
    if (sh.id === 'missU') camMove(studio, mid.clone().add(V(-1.4, -0.3, 4.6)), mid.clone().add(V(-1.2, -0.32, 4.0)), mid.clone().add(V(-1.25, -0.75, 0)), mid.clone().add(V(-1.2, -0.72, 0)), 34, u);   // both of them right of frame, his phone UI on the left
    else camMove(studio, mid.clone().add(V(-0.6, -0.2, 3.4)), mid.clone().add(V(-0.55, -0.2, 3.0)), mid.clone().add(V(-0.95, -0.5, 0)), mid.clone().add(V(-0.9, -0.48, 0)), 34, u, { roll0: 1.5, roll1: 3 });   // she's RIGHT there
    X.labCrowd.update(t);
  }

  // ================================================================ CAFETERIA: the napkin
  if (set === 'cafe') {
    // she sits; he gets up and walks BEHIND her chair toward the napkins (left) -> she grabs his wrist as he passes
    sitAt(mia, CAFE, 0.95, 1.35, 0); show(mia, nick);
    const gT = W('K25', 'grab'), grabT = W('K27', 'grabs'), grabbed = t > grabT;
    const up = sm((t - gT + 0.1) / 0.6), walkU = clamp((t - gT - 0.4) / (grabT - gT - 0.35));
    const G = V(CAFE - 0.32, 1.95, 0.78);   // the grab point: his wrist, her hand
    if (up < 0.5) sitAt(nick, CAFE + 1.35, 0.95, 1.35, 0);
    else { const x = CAFE + 1.2 - (1.2 + 0.55) * sm(walkU); standAt(nick, x, 0.42, grabbed ? -PI / 2 + 0.5 * sm((t - grabT) / 0.35) : -PI / 2); }
    motion(nick).walk(up > 0.5 && walkU > 0.02 && walkU < 0.98 && !grabbed ? 1.75 / Math.max(0.3, grabT - gT - 0.35) * 1.4 : 0);   // matches his root speed
    if (grabbed) handsTo(mia, { ...POSES.sit, spine: [4, -14, 0], chest: [0, -10, 0] }, { R: G.clone().add(V(0.02, 0.02, 0.04)), L: V(CAFE + 0.3, 1.82, 2.15) });
    else handsTo(mia, { ...POSES.sit, spine: [5, 0, 0] }, { L: V(CAFE + 0.3, 1.82, 2.2), R: V(CAFE - 0.3, 1.82, 2.15) });
    if (up < 0.5) handsTo(nick, { ...POSES.sit, spine: [5, 0, 0] }, { L: V(CAFE + 1.65, 1.82, 2.15), R: V(CAFE + 1.05, 1.82, 2.2) });
    else if (grabbed) handsTo(nick, { ...ACT.stand }, { L: G, R: spot.hang(nick, 'R') });   // his arm caught back
    else { motion(nick).pose({ ...ACT.stand }); IKP.delete(nick); }
    talk('mia', mia); talk('nick', nick);
    motion(mia).lookAt(grabbed || sh.id === 'fourFeet' ? head(nick) : head(nick)); motion(nick).lookAt(grabbed ? head(mia) : X.nap.position);
    face(mia, sh.id === 'where' ? 'g_pout' : sh.id === 'comeWith' ? 'g_happy' : grabbed ? 'g_pout' : 'g_smile');   /* clingy pout, not menace */
    face(nick, sh.id === 'napkin' ? 'm_lidNervous' : grabbed ? 'm_lidPanicBlush' : 'm_lidNeutral');
    // 'I'll come with you': she stays seated, still holding his wrist, beaming up at him
    const NH = head(nick), MH = head(mia), mid = NH.clone().lerp(MH, 0.5);
    if (sh.id === 'lunch') camMove(studio, V(CAFE - 6.5, 4.6, 7.8), V(CAFE - 5.6, 4.3, 7.0), mid.clone().add(V(0, -1.2, 0)), mid.clone().add(V(0, -1.0, 0)), 40, u, { roll0: -2, roll1: -0.5 });
    else if (sh.id === 'fourFeet') camMove(studio, mid.clone().add(V(-0.4, 0.4, 6.2)), mid.clone().add(V(-0.35, 0.35, 5.8)), mid.clone().add(V(0, -1.0, 0)), mid.clone().add(V(0, -1.0, 0)), 38, u);   // wide side: the gap, measured
    else if (sh.id === 'grabIns') { const c = G.clone(); camMove(studio, c.clone().add(V(0.25, 0.4, 1.7)), c.clone().add(V(0.22, 0.38, 1.5)), c.clone().add(V(0.1, 0, 0)), c.clone().add(V(0.1, 0, 0)), 30, u, { ease: (x) => 1 - Math.pow(1 - x, 3) }); studio.dofAmt = 0.5; }   // INSERT: her hand clamps his wrist
    else if (sh.id === 'grab') { camMove(studio, mid.clone().add(V(-0.6, -0.5, 3.6)), mid.clone().add(V(-0.5, -0.5, 3.2)), mid.clone().add(V(0, -0.8, 0)), mid.clone().add(V(0, -0.8, 0)), 34, u); studio.dofAmt = 0.25; }   // across the table: he passes behind her chair...
    else if (sh.id === 'grabFace') { camMove(studio, MH.clone().add(V(-2.0, -0.25, 0.45)), MH.clone().add(V(-1.75, -0.25, 0.4)), MH.clone().add(V(0, -0.35, 0)), MH.clone().add(V(0, -0.35, 0)), 30, u); studio.dofAmt = 0.45; }   // her face, up at him, not letting go
    else if (sh.id === 'where') { camMove(studio, MH.clone().add(V(-1.9, -0.25, 0.75)), MH.clone().add(V(-1.65, -0.25, 0.65)), MH.clone().add(V(0, -0.3, 0)), MH.clone().add(V(0, -0.3, 0)), 30, u); studio.dofAmt = 0.5; }   // her pout, up at him
    else if (sh.id === 'napkin') { camMove(studio, NH.clone().add(V(0.3, -1.0, 1.7)), NH.clone().add(V(0.28, -0.98, 1.5)), NH.clone().add(V(0, -0.35, 0)), NH.clone().add(V(0, -0.35, 0)), 30, u); studio.dofAmt = 0.5; }   // his face: '...Napkin.'
    else { camMove(studio, MH.clone().add(V(-1.9, -0.25, 0.8)), MH.clone().add(V(-1.65, -0.25, 0.7)), MH.clone().add(V(0, -0.35, 0)), MH.clone().add(V(0, -0.35, 0)), 30, u); studio.dofAmt = 0.5; }   // her face: 'I'll come with you.'
    X.exCafe.update(t, dt); X.exCafe.cull?.(studio.camera); sets.cafe.crowd?.update?.(t);
  }

  // ================================================================ 6 AM: HIS ROOM
  if (set === 'room') {
    const R = sets.room; R.lamp?.setOn?.(0); R.clock?.set?.('6:00'); R.update?.(t); R.setDoor?.(0);
    if (R.coolWin) R.coolWin.intensity = 0; if (R.morning) R.morning.intensity = 1.2 * (1 - 0.4 * dread); if (R.sun) R.sun.intensity = 0; if (R.corrFill) R.corrFill.intensity = 0;
    if (R.laptop) R.laptop.material.color.set('#2a2c34');
    const lying = ['wake', 'sun', 'edge', 'still', 'smile', 'stare', 'noBlink', 'whisper', 'terror', 'missWake'].includes(sh.id), sittingUp = ['complain', 'becauseYou', 'worse', 'backUp', 'window', 'lock'].includes(sh.id);
    // Nick
    if (lying) { nick.root.position.set(ROOM + BED.x, 0.95, BED.z + 2.05); nick.rootY = 0.95; nick.root.rotation.set(-PI / 2, 0, 0); M(nick).pose({ ...ACT.lieRest });
      motion(nick).lookAt(sh.id === 'wake' || sh.id === 'sun' ? V(ROOM + 2, 4.5, -6) : head(mia)); }
    else { sitAt(nick, ROOM + BED.x, BED.top + 0.25, BED.z + 0.6, PI / 2 + 0.4); nick.root.rotation.set(0, PI / 2 + 0.4, 0); motion(nick).lookAt(sh.id === 'becauseYou' ? R.box.getWorldPosition(V()) : head(mia)); }
    show(nick);
    face(nick, sh.id === 'wake' ? 'm_sleepy' : sh.id === 'sun' ? 'm_lidNeutral' : ['edge', 'still', 'smile', 'stare', 'noBlink'].includes(sh.id) ? 'm_lidNervous' : ['whisper', 'terror', 'missWake'].includes(sh.id) ? 'm_lidPanicBlush' : sh.id === 'complain' ? 'm_lidNervous' : sh.id === 'becauseYou' ? 'm_sad' : 'm_lidNervous');
    // Mia: at the edge of the room, perfectly still (no breathing, no sway) ... then at the bedside
    const atEdge = ['edge', 'still', 'smile', 'stare', 'noBlink', 'wake', 'sun'].includes(sh.id), bedside = ['whisper', 'terror', 'missWake'].includes(sh.id);
    const EP = V(ROOM + BED.x + 0.6, 0, 5.3), BP = V(ROOM + BED.x + 1.35, 0, BED.z - 0.3);
    if (atEdge && sh.id !== 'wake') { standAt(mia, EP.x, EP.z, PI); show(mia); motion(mia).alive = 0; motion(mia).life = 0; }
    else if (bedside) { standAt(mia, BP.x, BP.z, faceTo(BP, head(nick))); show(mia); motion(mia).alive = 0.2; }
    else if (sittingUp) { sitAt(mia, ROOM + BED.x - 0.55, BED.top + 0.25, BED.z + 1.9, faceTo(V(ROOM + BED.x - 0.55, 0, BED.z + 1.9), head(nick)) + 0.6); show(mia); }   // turned a little to the lens
    if (!(atEdge && sh.id !== 'wake')) motion(mia).life = 1;
    if (mia.root.visible) {
      if (bedside) handsTo(mia, { ...ACT.stand, spine: [12, 0, 0], chest: [6, 0, 0] }, { R: V(ROOM + BED.x + 0.75, BED.top + 0.08, BED.z - 0.4), L: V(ROOM + BED.x + 0.85, BED.top + 0.08, BED.z + 0.2) });   // leaning over him, hands on the mattress
      else if (sittingUp) handsTo(mia, { ...POSES.sit }, { R: jw(nick, 'wrist_L', [0, -0.05, 0]), L: jw(mia, 'knee_L', [0, mia.p.legR * 1.6 + 0.08, 0.05]) });
      else handsTo(mia, { ...ACT.stand }, { R: jw(mia, 'chest', [-0.1, -0.22, 0.27]), L: jw(mia, 'chest', [0.1, -0.22, 0.27]) });   // hands folded in front, perfectly still
      motion(mia).lookAt(sh.id === 'worse' || sh.id === 'backUp' ? studio.camera.position.clone() : head(nick));
      face(mia, sh.id === 'edge' || sh.id === 'still' ? 'g_yanCreepy' : sh.id === 'smile' ? 'g_yanLove' : sh.id === 'stare' || sh.id === 'noBlink' ? 'g_yanStare' : bedside ? 'g_yanSweet' : sh.id === 'complain' ? 'g_sweet' : sh.id === 'worse' || sh.id === 'backUp' ? 'g_yanCreepy' : 'g_yanSweet');
      if (sh.id === 'whisper' || sh.id === 'missWake') talk('mia', mia);
    }
    if (sittingUp) handsTo(nick, { ...POSES.sit, spine: [8, 0, 0] }, { L: jw(nick, 'knee_L', [0, nick.p.legR * 1.6 + 0.08, 0.05]), R: jw(nick, 'knee_R', [0, nick.p.legR * 1.6 + 0.08, 0.05]) });
    const NH = head(nick), MH = mia.root.visible ? head(mia) : NH, W0 = R.window ? R.window.clone() : V(ROOM + 2, 3.9, -6.5);
    if (sh.id === 'wake') camMove(studio, NH.clone().add(V(0.4, 3.4, 0.9)), NH.clone().add(V(0.35, 2.8, 0.75)), NH.clone(), NH.clone(), 36, u, { roll0: 6, roll1: 2 });   // overhead: his eyes open
    else if (sh.id === 'sun') camMove(studio, W0.clone().add(V(-3.2, -1.0, 4.4)), W0.clone().add(V(-2.8, -0.9, 3.9)), W0.clone().add(V(0, -0.3, 0)), W0.clone().add(V(-0.4, -0.6, 0)), 40, u);   // the sunrise through the window
    else if (sh.id === 'edge') { camMove(studio, NH.clone().add(V(0.7, 1.25, -1.1)), NH.clone().add(V(0.6, 1.15, -0.8)), MH.clone().add(V(0, -1.0, 0)), MH.clone().add(V(0, -0.8, 0)), 34, u, { ease: sm }); studio.dofAmt = 0.2; }   // over his head down the room: she's standing at the far wall
    else if (sh.id === 'still') camMove(studio, MH.clone().add(V(0.0, -1.4, -6.4)), MH.clone().add(V(0.0, -1.4, -6.0)), MH.clone().add(V(0, -1.6, 0)), MH.clone().add(V(0, -1.6, 0)), 40, u);   // full figure, dead centre, symmetric
    else if (sh.id === 'smile') camMove(studio, MH.clone().add(V(0.0, -0.25, -3.0)), MH.clone().add(V(0.0, -0.25, -2.6)), MH.clone().add(V(0, -0.35, 0)), MH.clone().add(V(0, -0.35, 0)), 32, u);
    else if (sh.id === 'stare') camMove(studio, MH.clone().add(V(0.0, -0.05, -2.2)), MH.clone().add(V(0.0, -0.05, -1.9)), MH.clone().add(V(0, -0.1, 0)), MH.clone().add(V(0, -0.1, 0)), 28, u);
    else if (sh.id === 'noBlink') camMove(studio, MH.clone().add(V(0.0, 0.08, -1.7)), MH.clone().add(V(0.0, 0.08, -1.45)), MH.clone().add(V(0, 0.08, 0)), MH.clone().add(V(0, 0.08, 0)), 22, u, { ease: (x) => x });   // ECU on the unblinking eyes, slow creep
    else if (sh.id === 'whisper') { camMove(studio, NH.clone().add(V(0.25, 0.95, -0.55)), NH.clone().add(V(0.3, 0.95, -0.45)), MH.clone().add(V(0, -0.15, 0)), MH.clone().add(V(0, -0.12, 0)), 36, u, { roll0: -3, roll1: -2 }); studio.dofAmt = 0.3; }   // from just above his pillow: her face, leaning over him
    else if (sh.id === 'terror') { const m = NH.clone().lerp(MH, 0.45).add(V(0, 0.2, 0)), p0 = NH.clone().add(V(-0.6, 2.9, 2.6)), p1 = NH.clone().add(V(-0.5, 2.6, 2.2)); camMove(studio, p0, p1, m, m, 42, u, { roll0: 3, roll1: 6 }); studio.dofAmt = 0.3; }   // from the foot of the bed: her looming over his terrified face   // straight down on his face: wide awake now
    else if (sh.id === 'missWake') { const dv = NH.clone().sub(MH).normalize(); camMove(studio, MH.clone().addScaledVector(dv, 1.45).add(V(0, 0.1, 0)), MH.clone().addScaledVector(dv, 1.25).add(V(0, 0.1, 0)), MH.clone().add(V(0, -0.15, 0)), MH.clone().add(V(0, -0.15, 0)), 30, u); studio.dofAmt = 0.45; }   // her face, from his side, looking down at him
    else if (sh.id === 'window') { camMove(studio, W0.clone().add(V(-1.3, -0.4, 2.6)), W0.clone().add(V(-0.8, -0.8, 1.6)), W0.clone().add(V(0, -1.0, -2.0)), W0.clone().add(V(0, -2.2, -2.0)), 36, u, { ease: sm }); }   // creep to the glass, tilt down: a long way down
    else if (sh.id === 'lock') { const d = R.knob.getWorldPosition(V()); camMove(studio, d.clone().add(V(1.6, 0.5, -0.9)), d.clone().add(V(1.3, 0.45, -0.7)), d.clone().add(V(0, 0.75, -0.3)), d.clone().add(V(0, 0.75, -0.3)), 30, u); studio.dofAmt = 0.4; }   // deadbolt + chain: still locked
    else if (sh.id === 'complain') { const m = NH.clone().lerp(MH, 0.5); camMove(studio, m.clone().add(V(3.4, -0.2, 0.6)), m.clone().add(V(3.0, -0.22, 0.5)), m.clone().add(V(0, -0.45, 0)), m.clone().add(V(0, -0.43, 0)), 36, u); }   // front two-shot on the bed else if (false) { const m = NH.clone().lerp(MH, 0.5); camMove(studio, m.clone().add(V(2.4, -0.3, 2.6)), m.clone().add(V(2.1, -0.32, 2.3)), m.clone().add(V(0, -0.55, 0)), m.clone().add(V(0, -0.52, 0)), 34, u); }
    else if (sh.id === 'becauseYou') { const B = R.box.getWorldPosition(V()); camMove(studio, NH.clone().add(V(1.6, -0.3, 1.8)), B.clone().add(V(0.6, 0.45, 1.1)), NH.clone().add(V(0, -0.3, 0)), B.clone().add(V(0, 0.15, 0)), 34, u, { ease: sm }); }   // from his guilty face across to the box on the nightstand
    else if (sh.id === 'worse') front(studio, mia, nick, u, { ang: 0.45, dist: 2.6, push: 0.25, roll: 2 });   // she turns to US
    else { F.single(studio, mia, nick, u, { side: 1, size: 'CU', angle: 8, push: -0.2 }); }
  }

  // the cloth duvet: tucked under his chin while lying, gathered at his waist once he sits up
  { const inRoom = set === 'room', prevShot = X.prevShot, cut = prevShot !== sh.id; X.prevShot = sh.id; X.cloth.mesh.visible = inRoom;
    if (inRoom) { const lyingNow = nick.root.rotation.x < -1;
      X.cloth.colliders = [...bodyColliders(nick, 0.02), ...X.bedCol];
      const pinMid = (q0, q1, fn) => { X.cloth.unpinAll(); const n = X.cloth.nx; for (let i = Math.round(q0 * (n - 1)); i <= Math.round(q1 * (n - 1)); i++) { const q = (i / (n - 1) - q0) / (q1 - q0); X.cloth.pins.set(i, () => fn(q)); } };
      if (lyingNow) { const nk = jw(nick, 'neck'), sL = jw(nick, 'shoulder_L'), sR = jw(nick, 'shoulder_R'), w = sL.clone().sub(sR); pinMid(0.18, 0.82, (q) => sR.clone().addScaledVector(w, -0.45 + 1.9 * q).setY(nk.y + 0.42 + Math.sin(q * PI) * 0.05).setZ(nk.z + 0.12)); }
      else { const hp = jw(nick, 'hips'), hl = jw(nick, 'hip_L'), hr = jw(nick, 'hip_R'), w = hl.clone().sub(hr); pinMid(0.2, 0.8, (q) => hr.clone().addScaledVector(w, -0.9 + 2.8 * q).setY(hp.y + 0.45).setZ(hp.z + 0.2)); }
      if (cut && X.wasLying !== lyingNow) { X.cloth.p.set(X.cloth0); X.cloth.q.set(X.cloth0); X.clothFresh = 1; }
      X.wasLying = lyingNow;
      if (cut || X.clothFresh === 1) { X.clothFresh = cut ? 1 : 0; X.cloth.settle(cut ? 60 : 260); }
      else { const n = Math.max(3, Math.round(dt * 72)); for (let k = 0; k < n; k++) X.cloth.step(1 / 72, 12, t); }
      X.cloth.update(); } }
  // ================= transitions, overlays, captions
  const fu = studio.final?.uniforms; let whip = 0;
  if (WHIPS.has(sh.id) && t - sh.t0 < 0.14) whip = (1 - (t - sh.t0) / 0.14) * 0.18;
  const nx = SHOTS[SHOTS.indexOf(sh) + 1]; if (nx && WHIPS.has(nx.id) && sh.t1 - t < 0.1) whip = -(1 - (sh.t1 - t) / 0.1) * 0.18;
  if (fu) { if (fu.uWhip) fu.uWhip.value = whip; if (fu.uGlitch) fu.uGlitch.value = 0; if (fu.uLid) fu.uLid.value = 0; fu.uFade.value = sh.id === 'backUp' ? sm((t - sh.t0 - 0.9) / 0.4) : 0; fu.uRewind.value = sh.id === 'backUp' ? 1 : 0; if (fu.uGrain) fu.uGrain.value = 0; }
  drawOverlay(X.ov, sh, t);
  let txt = '', dlg = false; for (const l of TM.lines) for (const c of l.chunks) if (t >= c.start && t < c.end + 0.12) { txt = c.text; dlg = !!SPEAK[l.id]; }
  txt = txt.replace(/["“”]/g, '').trim(); X.cap.textContent = txt && dlg ? '“' + txt + '”' : txt;
  /* automatic layers OFF (user 2026-11-30): no auto-cuts, no word-beats/face swaps, no frame-guard camera jumps, no impact zooms */
  for (let k = 0; k < (a.warm || 1); k++) studio.render(k ? 0 : dt);
}
const M = (ch) => motion(ch);
