// Camp episode kit: builds every set + the cast once, and gives the chapter files small helpers for blocking,
// cameras (reference language: medium / medium-wide, low + high angles, light Dutch, always drifting),
// ghost FX that follow Zoe anywhere, and 2D overlays (phone texts, camp map, day counter, labels).
import * as THREE from 'three';
import { buildCampExterior, buildCabinInterior, trophyProp, crownProp, cashProp, crossProp, duffelProp } from '../../env/camp.js';
import { buildCreek, buildDiningHall, buildShed, buildBusLot, confessionBox, cardProp, openCard, flashlight, pillowProp, flagProp, bottleProp, roleCard, chairProp, bootProp, schoolBus, ambulance } from '../../env/camp2.js';
import { makeCar } from '../../env/sets.js';
import { Crowd3D } from '../../env/crowd3d.js';
import { makeGhost, setGhostOpacity } from '../../fx/ghost.js';
import { setExpr, walkCycle, over, clamp01, ease, seg } from '../../director.js';
import { POSES, applyPose, fitShins, blendPoses } from '../../rig.js';
import { CAST, createPerson } from '../../characters/person.js';
import { FACTORY } from '../../studio.js';
import { toonMat, toonMesh, canvasTex, inkPath, rand, resetSeed } from '../../toon.js';
import { glowSprite } from '../../env/sets.js';

export const PI = Math.PI, D = THREE.MathUtils.degToRad, V = (x, y, z) => new THREE.Vector3(x, y, z);
export const sm = x => x * x * (3 - 2 * x);
export const OX = { ext: 0, cabin: 300, creek: 400, dining: 500, shed: 600, bus: 700 };

// ---------------------------------------------------------------- poses
export const P = {
  ...POSES,
  stand: { head: [3, 0, 2], neck: [2, 0, 0] },
  kneel: { hip_L: [-78, 0, 6], hip_R: [-78, 0, -6], knee_L: [150, 0, 0], knee_R: [150, 0, 0], ankle_L: [40, 0, 0], ankle_R: [40, 0, 0], spine: [-4, 0, 0], chest: [4, 0, 0], neck: [-6, 0, 0], head: [-16, 0, 6], shoulder_L: [-52, -40, 22], elbow_L: [-118, 0, 0], shoulder_R: [-52, 40, -22], elbow_R: [-118, 0, 0] },
  crossUp: { shoulder_R: [-82, 0, -50], elbow_R: [-48, 0, 0], wrist_R: [10, 0, 0], shoulder_L: [6, 0, 8], elbow_L: [-20, 0, 0], chest: [-6, 0, 0], neck: [4, 0, 0], head: [12, 0, 0] },
  talkL: { shoulder_L: [-35, 0, 12], elbow_L: [-70, 0, 0], head: [2, 0, 4] },
  talkR: { shoulder_R: [-35, 0, -12], elbow_R: [-70, 0, 0], head: [2, 0, -4] },
  bothOut: { shoulder_L: [-40, 0, 30], elbow_L: [-50, 0, 0], shoulder_R: [-40, 0, -30], elbow_R: [-50, 0, 0], head: [-2, 0, 0] },
  pointR: { shoulder_R: [-88, 0, -6], elbow_R: [-4, 0, 0], head: [0, -10, 0] },
  phoneUp: { shoulder_R: [-80, 0, -10], elbow_R: [-60, 0, 0], head: [-2, 0, 0] },
  phoneHold: { shoulder_R: [-38, 0, 14], elbow_R: [-100, 0, 0], shoulder_L: [-38, 0, -14], elbow_L: [-100, 0, 0], head: [16, 0, 0] },
  holdCard: { shoulder_R: [-50, 0, 8], elbow_R: [-80, 0, 0], head: [16, 0, 0] },
  holdCard2: { shoulder_R: [-55, 0, 8], elbow_R: [-75, 0, 0], shoulder_L: [-55, 0, -8], elbow_L: [-75, 0, 0], head: [20, 0, 0] },
  armsUp: { shoulder_L: [-160, 0, 40], shoulder_R: [-160, 0, -40], head: [-14, 0, 0], spine: [-6, 0, 0] },
  cheer: POSES.cheer,
  laughBend: { spine: [12, 0, 0], chest: [10, 0, 0], head: [-14, 0, 0], shoulder_L: [-20, 0, -4], shoulder_R: [-20, 0, 4], elbow_L: [-90, 0, 0], elbow_R: [-90, 0, 0] },
  slump: { head: [24, 0, 0], neck: [10, 0, 0], chest: [10, 0, 0], shoulder_L: [8, 0, -2], shoulder_R: [8, 0, 2] },
  proud: { head: [-6, 0, 0], chest: [-6, 0, 0], shoulder_L: [6, 0, 10], shoulder_R: [6, 0, -10] },
  shrug: POSES.shrug, crossArms: POSES.crossArms, handsHips: POSES.handsHips, facepalm: POSES.facepalm, shy: POSES.shy,
  run: { hip_L: [-50, 0, 0], knee_L: [40, 0, 0], hip_R: [35, 0, 0], knee_R: [70, 0, 0], shoulder_L: [40, 0, 6], elbow_L: [-80, 0, 0], shoulder_R: [-50, 0, -6], elbow_R: [-90, 0, 0], spine: [12, 0, 0] },
  runB: { hip_R: [-50, 0, 0], knee_R: [40, 0, 0], hip_L: [35, 0, 0], knee_L: [70, 0, 0], shoulder_R: [40, 0, -6], elbow_R: [-80, 0, 0], shoulder_L: [-50, 0, 6], elbow_L: [-90, 0, 0], spine: [12, 0, 0] },
  sitGround: { hip_L: [-85, 0, 14], hip_R: [-85, 0, -14], knee_L: [60, 0, 0], knee_R: [60, 0, 0], spine: [-6, 0, 0], shoulder_L: [-30, 0, -6], shoulder_R: [-30, 0, 6], elbow_L: [-60, 0, 0], elbow_R: [-60, 0, 0] },
  mapHold: { shoulder_L: [-45, 0, -20], elbow_L: [-70, 0, 0], shoulder_R: [-45, 0, 20], elbow_R: [-70, 0, 0], head: [22, 0, 0] },
  float: { hip_L: [-14, 0, 4], hip_R: [-4, 0, -4], knee_L: [26, 0, 0], knee_R: [12, 0, 0], shoulder_L: [0, 0, 18], shoulder_R: [0, 0, -18], elbow_L: [-20, 0, 0], elbow_R: [-20, 0, 0] },
  grabArm: { shoulder_R: [-75, 0, -20], elbow_R: [-30, 0, 0], head: [6, 0, 0], chest: [6, 0, 0] },
  wave: POSES.wave,
  pillowThrow: { shoulder_R: [-170, 0, -10], elbow_R: [-60, 0, 0], shoulder_L: [-30, 0, 20], elbow_L: [-40, 0, 0], spine: [-8, 0, 0], head: [-6, 0, 0] },
  shake: { shoulder_R: [-60, 0, -8], elbow_R: [-20, 0, 0], head: [4, 0, 0] },
  sleep: { head: [0, 0, 20], shoulder_L: [-10, 0, 10], shoulder_R: [-10, 0, -10] },
};

// ---------------------------------------------------------------- cast specs (reused rigs, recoloured)
const bean = (iris = '#3a2418', top = '#6a4a30', extra = {}) => ({ eyeType: 'bean', eyeR: 0.1, eyeX: 0.26, iris, irisTop: top, browY: 0.08, browLen: 0.11, mouthW: 0.12, mouthY: -0.45, ...extra });
const anime = (dark, light, extra = {}) => ({ eyeType: 'anime', irisDark: dark, irisLight: light, lashes: true, eyeR: 0.09, eyeX: 0.28, blushDefault: 0.4, ...extra });
export const CAMP_CAST = {
  theo: { ...CAST.theo, face: bean('#2a1a14', '#5a3a28', { freckles: true }) },
  mason: { id: 'mason', name: 'Mason Pike', role: 'hockey captain', build: 'tall', hair: 'quiff', outfit: 'jacket', shoe: 'sneaker',
    colors: { hair: '#c99a4a', top: '#b8282e', accent: '#ffffff', pants: '#2a3348', shoe: '#f2f2f4', print: 'PIKE' }, face: bean('#1c3a5a', '#3a6a9a', { browLen: 0.14 }) },
  dana: { id: 'dana', name: 'Counselor Dana', role: 'counselor', build: 'femaleTall', hair: 'ponytail', outfit: 'polo', cap: true, shoe: 'sneaker',
    colors: { hair: '#6b4428', top: '#2f6e45', pants: '#c9a777', cap: '#2f6e45', capBrim: '#24583a', shoe: '#6a4428' }, face: anime('#2a1a14', '#7a4a2a', { blushDefault: 0.3 }) },
  director: { id: 'director', name: 'Camp Director', role: 'Mr. Hollis', build: 'big', hair: 'baldRing', outfit: 'flannel', glasses: '#2b2a33', shoe: 'oxford',
    colors: { hair: '#a9a9b2', top: '#b8382e', shirt: '#f2ead8', pants: '#5a4a3a', shoe: '#3a2418' }, face: { eyeR: 0.075, eyeX: 0.26, wrinkles: true, mustache: '#a9a9b2', mouthW: 0.1 } },
  brooke: { id: 'brooke', name: 'Brooke', role: 'cheer team', build: 'femaleTall', hair: 'ponytail', outfit: 'teeSkirt', skirtLen: 0.5, shoe: 'sneaker',
    colors: { hair: '#f2d27a', top: '#e63b2b', skirt: '#f6f4ef', accent: '#ffffff', shoe: '#ffffff' }, face: anime('#1a3a5a', '#4a9ad8', { blushDefault: 0.5 }) },
  cheer1: { id: 'cheer1', name: 'Cheer girl', role: '', build: 'female', hair: 'bob', outfit: 'teeSkirt', skirtLen: 0.5, shoe: 'sneaker',
    colors: { hair: '#3a2420', top: '#e63b2b', skirt: '#f6f4ef', shoe: '#ffffff' }, face: anime('#2a1a14', '#8a5a3a') },
  cheer2: { id: 'cheer2', name: 'Cheer girl', role: '', build: 'female', hair: 'long', outfit: 'teeSkirt', skirtLen: 0.5, shoe: 'sneaker',
    colors: { hair: '#14111a', top: '#f6f4ef', skirt: '#e63b2b', shoe: '#ffffff' }, face: anime('#2a1a14', '#7a4a2a') },
  kayla: { id: 'kayla', name: 'Kayla', role: "Mason's crew", build: 'female', hair: 'long', outfit: 'tee', shoe: 'sneaker',
    colors: { hair: '#2b1a14', top: '#7b5cc4', pants: '#2a3348', shoe: '#f2f2f4' }, face: anime('#2a1a14', '#8a5a3a'), earrings: '#f2b33d' },
  tyler: { id: 'tyler', name: 'Tyler', role: "Mason's best friend", build: 'stocky', hair: 'buzz', outfit: 'jacket', shoe: 'sneaker',
    colors: { hair: '#3a2a20', top: '#b8282e', accent: '#ffffff', pants: '#2a3348', shoe: '#1a1a20', print: '22' }, face: bean('#2a1a14', '#5a3a28') },
  bandKid: { id: 'bandKid', name: 'Band kid', role: 'your team', build: 'female', hair: 'bob', outfit: 'tee', glasses: '#3a2a20', shoe: 'sneaker',
    colors: { hair: '#5a3424', top: '#f2c94c', pants: '#3a4a7a', shoe: '#f2f2f4' }, face: anime('#2a1a14', '#8a5a3a') },
  grassGuy: { id: 'grassGuy', name: 'Allergic to grass', role: 'your team', build: 'lanky', hair: 'spiky', outfit: 'tee', shoe: 'sneaker',
    colors: { hair: '#e0c27a', top: '#43a85a', pants: '#c9a777', shoe: '#f2f2f4' }, face: bean('#2a3a2a', '#5a7a4a') },
};

function zoeBow(ch) {   // red cheer bow on the back of her head ("just the outline of a red bow")
  const g = new THREE.Group(), m = toonMat('#e2342a');
  for (const s of [-1, 1]) { const l = toonMesh(new THREE.ConeGeometry(0.16, 0.34, 4).rotateZ(s * PI / 2), m, { outlineScale: 1 }); l.position.x = s * 0.17; l.scale.z = 0.45; g.add(l); }
  g.add(toonMesh(new THREE.SphereGeometry(0.08, 10, 8), m, { outlineScale: 1 }));
  g.position.set(0, ch.p.headR * 0.92 + 0.38, -0.36); g.rotation.x = -0.5; ch.J.head.add(g); return g;
}

// ---------------------------------------------------------------- world
export function buildWorld(studio) {
  for (const k in CAMP_CAST) { const spec = CAMP_CAST[k]; FACTORY[k] = (o = {}) => createPerson({ ...spec, ...o }); }
  const sets = { ext: buildCampExterior(OX.ext), cabin: buildCabinInterior(OX.cabin), creek: buildCreek(OX.creek), dining: buildDiningHall(OX.dining), shed: buildShed(OX.shed), bus: buildBusLot(OX.bus) };
  for (const k in sets) studio.scene.add(sets[k].root);
  if (studio.bg) studio.bg.visible = false;
  const C = {};
  C.mc = studio.add('nerd', { id: 'mc' });
  C.zoe = studio.add('cheerleader', { id: 'zoe', pompoms: false, headband: false }); makeGhost(C.zoe, { opacity: 0.8, tint: '#d4e4ff', aura: 0 });
  C.zoeA = studio.add('cheerleader', { id: 'zoeA', pompoms: false, headband: false });
  C.zoeC = studio.add('cheerleader_casual', { id: 'zoeC', headband: false });
  for (const k in CAMP_CAST) C[k] = studio.add(k, { id: k });
  for (const ch of Object.values(C)) { ch.anim = null; ch.root.visible = false; ch.key = ch.key || Math.random().toString(36).slice(2); }
  // Zoe at the very end: the old orange hoodie over her shoulders + a forehead bandage
  { const ch = C.zoeC, hood = new THREE.Group(), om = toonMat('#f39a3c');
    const back = toonMesh(new THREE.BoxGeometry(0.95, 0.75, 0.12), om, { outlineScale: 1 }); back.position.set(0, -0.32, -0.22); hood.add(back);
    for (const s of [-1, 1]) { const sl = toonMesh(new THREE.CylinderGeometry(0.1, 0.12, 0.75, 10), om, { outlineScale: 1 }); sl.position.set(s * 0.36, -0.5, 0.12); sl.rotation.x = 0.25; hood.add(sl); }
    const hd = toonMesh(new THREE.SphereGeometry(0.3, 14, 10, 0, PI * 2, 0, PI / 2), om, { outlineScale: 1 }); hd.position.set(0, -0.02, -0.28); hd.rotation.x = -1.9; hood.add(hd);
    ch.J.chest.add(hood); hood.position.set(0, ch.p.torsoLen * 0.62, 0); ch.hood = hood;
    const band = toonMesh(new THREE.BoxGeometry(0.36, 0.16, 0.05), toonMat('#f4f1ea'), { outlineScale: 0.8 }); band.position.set(0.16, ch.p.headR * 0.92 + 0.12, ch.p.headR * 1.08); band.rotation.set(-0.5, 0.25, 0.15); ch.J.head.add(band); ch.band = band; }
  const Pr = {
    cross: crossProp(), trophy: trophyProp(), crown: crownProp(), cash: cashProp(5), duffel: duffelProp('#2f4f8f'), box: confessionBox(), card: cardProp(), card2: cardProp(),
    flash: [flashlight(), flashlight(), flashlight(), flashlight()], phone: null, pillow: pillowProp(), flagR: flagProp('#e2493c'), flagB: flagProp('#3f7fd6'), bottle: bottleProp(),
    chair: chairProp(), boot: bootProp(), ambulance: ambulance(), car: makeCar('#c9d6e8').g, mapProp: null, roles: [], tray: null,
  };
  // paper map (prop) + phone
  Pr.mapProp = new THREE.Mesh(new THREE.PlaneGeometry(0.9, 0.65), new THREE.MeshBasicMaterial({ map: canvasTex(360, 260, (ctx, w, h) => drawMap(ctx, w, h, 0)), side: THREE.DoubleSide }));
  Pr.phone = (() => { const g = new THREE.Group(); g.add(toonMesh(new THREE.BoxGeometry(0.14, 0.28, 0.02), toonMat('#dfe4ee'), { outlineScale: 0.5 }));
    const lens = new THREE.Mesh(new THREE.CircleGeometry(0.022, 16), new THREE.MeshBasicMaterial({ color: '#15161e', side: THREE.DoubleSide })); lens.position.set(-0.035, 0.1, -0.012); lens.rotation.y = PI; g.add(lens);
    const rec = glowSprite('rgba(255,70,60,0.95)', 0.09); rec.position.set(0.035, 0.1, -0.02); g.add(rec); const sc = new THREE.Mesh(new THREE.PlaneGeometry(0.12, 0.25), new THREE.MeshBasicMaterial({ color: '#8ec3ef' })); sc.position.z = 0.012; g.add(sc); g.userData.screen = sc; g.scale.setScalar(2.1); return g; })();
  for (let i = 0; i < 12; i++) Pr.roles.push(roleCard(i < 3 ? 'MAFIA' : '?', i < 3 ? '#8a1e2b' : '#2a3157'));
  for (const k in Pr) { const o = Pr[k]; if (Array.isArray(o)) o.forEach(x => { studio.scene.add(x); x.visible = false; }); else if (o && o.isObject3D) { studio.scene.add(o); o.visible = false; } }
  // ghost light that follows Zoe anywhere (aura glows, floor ring, motes)
  const G = { glow: [glowSprite('rgba(150,200,255,0.34)', 4.2), glowSprite('rgba(190,220,255,0.3)', 2.6)], motes: [], ring: null };
  G.ring = new THREE.Mesh(new THREE.PlaneGeometry(3.2, 3.2), new THREE.MeshBasicMaterial({ map: canvasTex(256, 256, (ctx, w, h) => { const g = ctx.createRadialGradient(128, 128, 20, 128, 128, 128); g.addColorStop(0, 'rgba(150,200,255,0.5)'); g.addColorStop(0.6, 'rgba(120,180,255,0.22)'); g.addColorStop(1, 'rgba(120,180,255,0)'); ctx.fillStyle = g; ctx.fillRect(0, 0, w, h); }), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending }));
  G.ring.rotation.x = -PI / 2; G.ring.renderOrder = 2; studio.scene.add(G.ring); G.glow.forEach(g => studio.scene.add(g));
  resetSeed(77); const mt = glowSprite('rgba(200,230,255,1)', 0.14);
  for (let i = 0; i < 18; i++) { const m = mt.clone(); m.material = mt.material.clone(); m.userData = { a: rand() * PI * 2, r: 0.5 + rand() * 1.0, o: rand(), s: 0.08 + rand() * 0.09 }; studio.scene.add(m); G.motes.push(m); }
  // crowds (seniors) for each place
  const kids = ['kidTeeM', 'kidHoodM', 'kidTeeF', 'kidSkirtF', 'kidJacketF', 'kidTeeM', 'kidTeeF'];
  const pick = a => a[Math.floor(rand() * a.length)];
  const crowds = {};
  // day: assembly in front of the stage (director speech) facing the stage
  resetSeed(31); const asm = []; const ST = sets.ext.stage.position;
  for (let r = 0; r < 5; r++) for (let i = 0; i < 12 + r * 2; i++) { const a = PI * 0.12 + i / (11 + r * 2) * PI * 0.76, rr = 5.6 + r * 1.2; const x = Math.cos(a) * rr * 1.25 + (rand() - 0.5) * 0.4, z = ST.z + 2.0 + Math.sin(a) * rr + (rand() - 0.5) * 0.4; asm.push({ x, z, variant: pick(kids), facing: Math.atan2(ST.x - x, ST.z - z) - PI, expr: rand() < 0.5 ? 'smile' : 'neutral' }); }
  crowds.assembly = new Crowd3D(asm, { posture: 'stand', seed: 8 }); sets.ext.root.add(crowds.assembly.group);
  // bonfire ring (finale/Mafia): standing ring south of the fire, facing the stage
  resetSeed(12); const bf = [], BF = sets.ext.bonfire;
  for (let ring = 0; ring < 4; ring++) { const r = 5.4 + ring * 1.3, n = 13 + ring * 4; for (let i = 0; i < n; i++) { const a = PI * 0.08 + (i / (n - 1)) * PI * 0.84 + (ring % 2) * 0.04; const x = BF.x + Math.cos(a) * r * 1.2 + (rand() - 0.5) * 0.35, z = BF.z + Math.sin(a) * r + (rand() - 0.5) * 0.35; bf.push({ x, z, variant: pick(kids), facing: Math.atan2(ST.x - x, ST.z - z) - PI, expr: 'smile' }); } }
  crowds.bonfire = new Crowd3D(bf, { posture: 'stand', seed: 4 }); sets.ext.root.add(crowds.bonfire.group);
  // hike: a line of kids with flashlights on the creek's south bank
  resetSeed(14); const hk = []; for (let i = 0; i < 14; i++) { const x = OX.creek - 7 + i * 0.95 + (rand() - 0.5) * 0.3, z = 3.6 + (i % 3) * 0.9 + rand() * 0.4; hk.push({ x, z, variant: pick(kids), facing: Math.atan2(OX.creek - x, 0 - z) - PI + (rand() - 0.5) * 0.3, expr: 'neutral' }); }
  crowds.hike = new Crowd3D(hk, { posture: 'stand', seed: 9 }); sets.creek.root.add(crowds.hike.group);
  // dining hall: seated campers along the benches (named cast seats left free by the chapters' hide lists)
  resetSeed(15); const dn = [];
  for (let tb = 0; tb < 3; tb++) for (const s of [-1, 1]) for (let k = 0; k < 7; k++) { const z = -3.9 + k * 1.3; const p = sets.dining.seat(tb, s, z); dn.push({ key: `${tb},${s},${k}`, x: p.x, z: p.z, variant: pick(kids), facing: (s > 0 ? -PI / 2 : PI / 2) + PI, expr: rand() < 0.5 ? 'smile' : 'neutral' }); }
  crowds.dining = new Crowd3D(dn, { posture: 'sit', seatY: 0.95, seed: 11 }); sets.dining.root.add(crowds.dining.group);
  // field (games): scattered kids on the south lawn
  resetSeed(16); const fl = []; for (let i = 0; i < 26; i++) { const x = -16 + rand() * 26, z = 15 + rand() * 12; fl.push({ x, z, variant: pick(kids), facing: rand() * PI * 2, expr: 'smile' }); }
  crowds.field = new Crowd3D(fl, { posture: 'stand', seed: 13 }); sets.ext.root.add(crowds.field.group);
  // bus lot: kids with bags near the buses
  resetSeed(17); const bl = []; for (let i = 0; i < 30; i++) { const x = OX.bus - 14 + rand() * 26, z = -1 + rand() * 9; bl.push({ x, z, variant: pick(kids), facing: rand() * PI * 2, expr: 'smile' }); }
  crowds.bus = new Crowd3D(bl, { posture: 'stand', seed: 21 }); sets.bus.root.add(crowds.bus.group);
  for (const k in crowds) crowds[k].group.visible = false;
  const fwd = new THREE.Vector3(), tmp = new THREE.Vector3();
  for (const k in crowds) crowds[k].visibleIf = (p) => {
    const cam = studio.camera; cam.getWorldDirection(fwd); tmp.set(p.x - cam.position.x, 2.0 - cam.position.y, p.z - cam.position.z);
    const along = tmp.dot(fwd), focus = studio.dof ? studio.dof.pass.uniforms.uFocus.value : 6;
    if (along < -0.5 || along > focus - 0.9) return true;
    const lat = Math.sqrt(Math.max(0, tmp.lengthSq() - along * along));
    return lat > 0.75 + along * 0.18;
  };
  const O = makeOverlays();
  return { sets, C, Pr, G, crowds, O };
}

// camp map (2D): cabins, lake, boathouse, archery, 20 clue dots; route drawn up to k (0..1)
export const CLUES = [[0.18, 0.3], [0.26, 0.22], [0.36, 0.18], [0.48, 0.16], [0.6, 0.2], [0.72, 0.17], [0.82, 0.26], [0.86, 0.4], [0.8, 0.52], [0.72, 0.6], [0.62, 0.66], [0.5, 0.72], [0.4, 0.8], [0.3, 0.76], [0.2, 0.7], [0.14, 0.6], [0.2, 0.5], [0.3, 0.46], [0.42, 0.42], [0.54, 0.44]];
export function drawMap(ctx, w, h, k, { found = 0 } = {}) {
  ctx.fillStyle = '#f4e8c8'; ctx.fillRect(0, 0, w, h);
  ctx.fillStyle = '#9fd0f0'; ctx.beginPath(); ctx.ellipse(w * 0.5, h * 0.04, w * 0.55, h * 0.14, 0, 0, 7); ctx.fill();
  ctx.fillStyle = '#2a4a6a'; ctx.font = `900 ${Math.round(h * 0.06)}px Nunito, Arial`; ctx.fillText('LAKE', w * 0.46, h * 0.09);
  for (let i = 0; i < 26; i++) { ctx.fillStyle = '#7ab070'; const x = (i * 97 % 100) / 100 * w, y = h * (0.85 + (i % 3) * 0.05); ctx.beginPath(); ctx.moveTo(x, y - h * 0.06); ctx.lineTo(x - h * 0.03, y); ctx.lineTo(x + h * 0.03, y); ctx.fill(); }
  const lbl = (t, x, y) => { ctx.fillStyle = '#5a3a20'; ctx.font = `700 ${Math.round(h * 0.04)}px Nunito, Arial`; ctx.fillText(t, x * w, y * h); };
  lbl('BOATHOUSE', 0.68, 0.24); lbl('CABINS', 0.42, 0.32); lbl('ARCHERY', 0.12, 0.66); lbl('MESS', 0.24, 0.44);
  CLUES.forEach(([x, y], i) => { ctx.fillStyle = i < found ? '#43a85a' : '#e2493c'; ctx.beginPath(); ctx.arc(x * w, y * h, h * 0.018, 0, 7); ctx.fill(); });
  if (k > 0) { ctx.strokeStyle = '#2a3a8a'; ctx.lineWidth = Math.max(2, h * 0.012); ctx.lineCap = 'round'; ctx.setLineDash([h * 0.03, h * 0.015]); ctx.beginPath(); const n = (CLUES.length) * k; for (let i = 0; i <= Math.floor(n) && i < CLUES.length; i++) { const [x, y] = CLUES[i]; i ? ctx.lineTo(x * w, y * h) : ctx.moveTo(x * w, y * h); } const fi = Math.floor(n); if (fi < CLUES.length - 1) { const [x0, y0] = CLUES[fi], [x1, y1] = CLUES[fi + 1], f = n - fi; ctx.lineTo((x0 + (x1 - x0) * f) * w, (y0 + (y1 - y0) * f) * h); } ctx.stroke(); ctx.setLineDash([]); }
  inkPath(ctx, [[4, 4], [w - 4, 4], [w - 4, h - 4], [4, h - 4]], { width: 5, color: '#5a3a20', close: true });
}

// ---------------------------------------------------------------- DOM overlays
function makeOverlays() {
  let root = document.getElementById('ov'); if (root) root.remove();
  root = document.createElement('div'); root.id = 'ov'; document.body.appendChild(root);
  const css = document.createElement('style'); css.textContent = `
    #ov > div { position:absolute; pointer-events:none; opacity:0; }
    #ov .phone { left: 50%; top: 8%; width: 30vh; height: 60vh; margin-left: -15vh; background:#14151e; border-radius: 4vh; border: 1.4vh solid #0b0b12; box-shadow: 0 2vh 0 rgba(0,0,0,.45); overflow:hidden; }
    #ov .phone .bar { height: 7vh; background:#22242f; color:#fff; font: 800 2.2vh Nunito, sans-serif; display:flex; align-items:center; justify-content:center; }
    #ov .phone .msgs { padding: 1.5vh; display:flex; flex-direction:column; gap: 1.2vh; }
    #ov .phone .m { max-width: 80%; padding: 1.1vh 1.6vh; border-radius: 2vh; font: 700 2.05vh Nunito, sans-serif; line-height:1.25; }
    #ov .phone .in { background:#e2e4ec; color:#20232f; align-self:flex-start; } #ov .phone .out { background:#4b7bf0; color:#fff; align-self:flex-end; }
    #ov .phone.static .msgs { filter: blur(0.3vh) contrast(1.3); }
    #ov .days { left: 50%; top: 40%; transform: translate(-50%,-50%); text-align:center; font-family: Nunito, sans-serif; font-weight: 900; color:#fff; -webkit-text-stroke: .35vh #1b2142; text-shadow: 0 .9vh 0 #1b2142; }
    #ov .days .a { font-size: 6vh; letter-spacing: .05em; } #ov .days .b { font-size: 22vh; color:#ffd23f; line-height: 1; }
    #ov .game { left: 50%; top: 22%; transform: translate(-50%,-50%); text-align:center; font-family: Nunito, sans-serif; font-weight: 900; color:#fff; -webkit-text-stroke: .3vh #1b2142; text-shadow: 0 .8vh 0 #1b2142; }
    #ov .game .a { font-size: 5.5vh; color:#ffd23f; } #ov .game .b { font-size: 10vh; }
    #ov .map { left: 50%; top: 50%; width: 92vh; height: 66vh; margin: -36vh 0 0 -46vh; border-radius: 1vh; box-shadow: 0 1.5vh 0 rgba(0,0,0,.4); }
    #ov .static { inset: 0; mix-blend-mode: screen; }
    #ov .live { inset: 0; }
    #ov .live .frame { position:absolute; inset: 0; border: 1.2vh solid #0b0b12; border-radius: 2.2vh; box-shadow: inset 0 0 0 .3vh rgba(255,255,255,.25); }
    #ov .live .badge { position:absolute; left: 4vh; top: 4vh; display:flex; gap: 1.2vh; align-items:center; font: 900 3.2vh Nunito, sans-serif; color:#fff; }
    #ov .live .badge .l { background:#e2342a; padding: .6vh 1.6vh; border-radius: 1vh; letter-spacing: .06em; } #ov .live .badge .v { background: rgba(0,0,0,.55); padding: .6vh 1.4vh; border-radius: 1vh; }
    #ov .live .who { position:absolute; right: 4vh; top: 4vh; display:flex; gap: 1vh; align-items:center; font: 800 2.8vh Nunito, sans-serif; color:#fff; background: rgba(0,0,0,.55); padding: .6vh 1.6vh .6vh .6vh; border-radius: 4vh; }
    #ov .live .who i { width: 4vh; height: 4vh; border-radius: 50%; background:#3a6cc9; display:inline-block; border: .3vh solid #fff; }
    #ov .live .cm { position:absolute; left: 4vh; bottom: 24vh; display:flex; flex-direction:column; gap: .9vh; font: 800 2.7vh Nunito, sans-serif; color:#fff; text-shadow: 0 .2vh .6vh rgba(0,0,0,.9); }
    #ov .live .cm div b { color:#9ec5ff; margin-right: .8vh; }
    #ov .live .hearts { position:absolute; right: 6vh; bottom: 20vh; width: 10vh; height: 40vh; }
    #ov .live .hearts span { position:absolute; left: 50%; bottom: 0; font-size: 4vh; }
    #ov .hud { right: 2.6vh; top: 5vh; width: 36vh; padding: 1.8vh 2vh 2vh; border-radius: 2.2vh; background: rgba(24,18,40,.86); border: .35vh solid rgba(255,210,63,.75);
      box-shadow: 0 .9vh 0 rgba(0,0,0,.35); color:#fff; font-family: Nunito, sans-serif; }
    #ov .hud .h { font-weight: 900; font-size: 2.6vh; letter-spacing: .12em; color:#ffd23f; margin-bottom: 1.2vh; display:flex; justify-content:space-between; align-items:center; }
    #ov .hud .r { margin-top: 1.1vh; } #ov .hud .lb { display:flex; justify-content:space-between; font-weight: 800; font-size: 2.3vh; }
    #ov .hud .lb b { font-weight: 900; color:#fff; } #ov .hud .bar { margin-top: .6vh; height: 1.6vh; border-radius: 1vh; background: rgba(255,255,255,.14); overflow:hidden; }
    #ov .hud .bar i { display:block; height:100%; border-radius: 1vh; background:#7fe0a0; }
    #ov .hud .pips { display:flex; gap: .8vh; flex-wrap: wrap; margin-top: .5vh; } #ov .hud .pip { font-weight: 900; font-size: 2.1vh; padding: .35vh 1.1vh; border-radius: 1vh; background: rgba(226,52,42,.9); }
    #ov .hud .pip.out { background: rgba(255,255,255,.12); color: rgba(255,255,255,.45); text-decoration: line-through; }
    #ov .hud .big { font-weight: 900; font-size: 5vh; line-height: 1; text-align:center; margin-top: .4vh; color:#fff; }
    #ov .cta { left: 50%; bottom: 24%; transform: translateX(-50%); padding: 1.6vh 4vh; border-radius: 6vh; background:#e2342a; color:#fff; font: 900 5vh Nunito, sans-serif; box-shadow: 0 1vh 0 #8a1a14; }
  `; document.head.appendChild(css);
  const el = (cls, html = '') => { const d = document.createElement('div'); d.className = cls; d.innerHTML = html; root.appendChild(d); return d; };
  const O = {
    phone: el('phone', '<div class="bar">Unknown</div><div class="msgs"></div>'),
    days: el('days', '<div class="a">DAYS UNTIL THE BONFIRE</div><div class="b">4</div>'),
    game: el('game', '<div class="a">GAME ONE</div><div class="b">THE SCAVENGER HUNT</div>'),
    map: el('map', '<canvas width="920" height="660" style="width:100%;height:100%;border-radius:1vh"></canvas>'),
    cta: el('cta', '🔔 SUBSCRIBE'),
    hud: el('hud', ''),
    live: el('live', '<div class="frame"></div><div class="badge"><span class="l">● LIVE</span><span class="v">👁 <em>212</em></span></div><div class="who"><i></i>mason_pike</div><div class="cm"></div><div class="hearts"></div>'),
    hideAll() { for (const k of ['phone', 'days', 'game', 'map', 'cta', 'live', 'hud']) { O[k].style.opacity = 0; O[k].style.transform = O[k]._t || ''; } },
    setMsgs(list, shown = 1e9) { const m = O.phone.querySelector('.msgs'); const key = JSON.stringify(list.slice(0, shown)); if (m._k === key) return; m._k = key; m.innerHTML = list.slice(0, shown).map(([who, t]) => `<div class="m ${who}">${t}</div>`).join(''); },
    // live stream overlay: viewers count, comments that arrive one by one, floating hearts
    liveSet(viewers, comments, t, t0) { O.live.style.opacity = 1; O.live.querySelector('em').textContent = viewers;
      const shown = comments.filter(c => t >= t0 + c[0]).slice(-5); const key = shown.length + '|' + viewers;
      const cm = O.live.querySelector('.cm'); if (cm._k !== key) { cm._k = key; cm.innerHTML = shown.map(c => `<div><b>${c[1]}</b>${c[2]}</div>`).join(''); }
      const hz = O.live.querySelector('.hearts'); if (!hz.children.length) hz.innerHTML = Array.from({ length: 7 }, () => '<span>❤️</span>').join('');
      [...hz.children].forEach((h, i) => { const k = ((t - t0) * 0.45 + i / 7) % 1; h.style.transform = `translate(${Math.sin(k * 9 + i) * 3 - 2}vh, ${-k * 38}vh) scale(${0.6 + 0.6 * Math.sin(k * Math.PI)})`; h.style.opacity = Math.sin(k * Math.PI) * 0.95; }); },
    // side HUD card (top-right): {title, icon, rows:[{label, val, max, color} | {label, text} | {pips:[[txt,out]]} | {big}]}
    // slides in from the right at t0 (only when the shot starts there), fades over the last part if `out` given
    hudSet(spec, t, t0, out = 1e9) {
      const k = Math.min(1, Math.max(0, (t - t0) / 0.3)) * (1 - Math.min(1, Math.max(0, (t - out) / 0.3))), e = 1 - (1 - k) ** 3;
      O.hud.style.opacity = e; O.hud.style.transform = `translateX(${(1 - e) * 8}vh)`;
      const html = `<div class="h"><span>${spec.title}</span><span>${spec.icon || ''}</span></div>` + spec.rows.map(r =>
        r.pips ? `<div class="r"><div class="lb"><span>${r.label || ''}</span><b>${r.text || ''}</b></div><div class="pips">${r.pips.map(([x, o]) => `<span class="pip ${o ? 'out' : ''}">${x}</span>`).join('')}</div></div>`
        : r.big ? `<div class="big">${r.big}</div>`
        : r.max ? `<div class="r"><div class="lb"><span>${r.label}</span><b>${r.vtxt ?? Math.round(r.val) + ' / ' + r.max}</b></div><div class="bar"><i style="width:${Math.min(100, r.val / r.max * 100).toFixed(1)}%;background:${r.color || '#7fe0a0'}"></i></div></div>`
        : `<div class="r"><div class="lb"><span>${r.label}</span><b>${r.text}</b></div></div>`).join('');
      if (O.hud._h !== html) { O.hud._h = html; O.hud.innerHTML = html; } },
    mapDraw(k, found) { const c = O.map.querySelector('canvas'); drawMap(c.getContext('2d'), c.width, c.height, k, { found }); },
  };
  O.days._t = 'translate(-50%,-50%)'; O.game._t = 'translate(-50%,-50%)'; O.cta._t = 'translateX(-50%)';
  O.hideAll();
  return O;
}

// ---------------------------------------------------------------- kit (helpers bound to the world)
export function makeKit(studio, W, ctx) {
  const { sets, C, Pr, G, crowds, O } = W;
  const all = Object.values(C);
  const blob = (ch) => ch.root.children.find(o => o.material === studio.shadowMat);
  const legLen = ch => ch.p.thigh + ch.p.shin + ch.p.ankleH;
  const K = {
    sets, C, Pr, G, crowds, O, V, P,
    stage(name, mode = null) {
      for (const k in sets) sets[k].root.visible = k === name;
      const S = sets[name]; if (mode && S.setMode) S.setMode(mode); studio.scene.background = S.bg; K.cur = S;
      for (const ch of all) ch.root.visible = false;
      for (const k in Pr) { const o = Pr[k]; if (Array.isArray(o)) o.forEach(x => x.visible = false); else if (o && o.isObject3D) o.visible = false; }
      for (const k in crowds) crowds[k].group.visible = false;
  const fwd = new THREE.Vector3(), tmp = new THREE.Vector3();
  for (const k in crowds) crowds[k].visibleIf = (p) => {
    const cam = studio.camera; cam.getWorldDirection(fwd); tmp.set(p.x - cam.position.x, 2.0 - cam.position.y, p.z - cam.position.z);
    const along = tmp.dot(fwd), focus = studio.dof ? studio.dof.pass.uniforms.uFocus.value : 6;
    if (along < -0.5 || along > focus - 0.9) return true;
    const lat = Math.sqrt(Math.max(0, tmp.lengthSq() - along * along));
    return lat > 0.75 + along * 0.18;
  };
      G.ring.visible = false; G.glow.forEach(g => g.visible = false); G.motes.forEach(m => m.visible = false);
      Pr.card.scale.setScalar(1); Pr.card2.scale.setScalar(1); Pr.box.scale.setScalar(1); Pr.trophy.scale.setScalar(1); Pr.flagR.scale.setScalar(1);
      return S;
    },
    crowd(name, on = true) { crowds[name].group.visible = on; return crowds[name]; },
    put(ch, at, rot = 0, pose = P.stand, { y = 0, idle = 1, t = 0 } = {}) {
      const p = at.p ? at.p : at; ch.root.visible = true; ch.root.position.set(p.x, 0, p.z); ch.root.rotation.set(0, rot, 0);
      ch.rootY = y + (p.y || 0); const b = blob(ch); if (b) b.visible = ch !== C.zoe && Math.abs(ch.rootY) < 0.05;
      if (ch._fit) { fitShins(ch, 0, 0); ch._fit = null; }
      const sway = idle ? { chest: [Math.sin(t * 1.6 + ch.key.length) * 1.2 * idle, 0, 0], head: [Math.sin(t * 0.9) * 1.5 * idle, Math.sin(t * 0.5 + ch.key.length) * 3 * idle, 0] } : {};
      const ps = typeof pose === 'string' ? P[pose] : pose;
      const out = { ...ps }; for (const k in sway) out[k] = (ps[k] || [0, 0, 0]).map((v, i) => v + sway[k][i]);
      ch.basePose = out; applyPose(ch.J, out); ch.J.root.position.y = ch.rootY; return ch;
    },
    sit(ch, at, rot, seatY = 0.95, extra = {}, t = 0) {
      const p = at.p ? at.p : at; ch.root.visible = true; ch.root.position.set(p.x, 0, p.z); ch.root.rotation.set(0, rot, 0);
      // feet reach the floor only if the shins need <= 1.35x; a high seat (bunk, windowsill) = legs dangle
      const dangle = (seatY - ch.p.ankleH - 0.06) / ch.p.shin > 1.35, fy = dangle ? 0 : seatY;
      if (ch._fit !== fy) { fitShins(ch, fy, fy ? 1 : 0); ch._fit = fy; }
      ch.rootY = (p.y || 0) + seatY - legLen(ch); const b = blob(ch); if (b) b.visible = false;
      const base = dangle ? over(P.sit, { hip_L: [-80, 0, 6], hip_R: [-80, 0, -6], knee_L: [70, 0, 0], knee_R: [70, 0, 0], ankle_L: [20, 0, 0], ankle_R: [20, 0, 0] }) : P.sit;
      const pose = over(base, { head: [2 + Math.sin(t * 0.9) * 1.5, Math.sin(t * 0.5) * 3, 0], ...extra });
      ch.basePose = pose; applyPose(ch.J, pose); ch.J.root.position.y = ch.rootY; return ch;
    },
    // lying on the back: head at `head` (world), feet toward dir (yaw)
    lie(ch, head, yaw, pose = {}, up = 0.0) {
      ch.root.visible = true; const q = new THREE.Quaternion().setFromEuler(new THREE.Euler(-PI / 2, yaw, 0, 'YXZ'));
      ch.root.quaternion.copy(q); const hh = legLen(ch) + ch.p.pelvisH + ch.p.torsoLen + ch.p.neckLen + ch.p.headR * 0.92;
      const dir = new THREE.Vector3(0, 0, 1).applyAxisAngle(V(0, 1, 0), yaw); ch.root.position.set(head.x + dir.x * hh, 0, head.z + dir.z * hh);
      const b = blob(ch); if (b) b.visible = false;
      const ps = over({ hip_L: [-6, 0, 4], hip_R: [-4, 0, -4], shoulder_L: [-10, 0, 10], shoulder_R: [-10, 0, -10] }, pose);
      ch.rootY = head.y + up; ch.basePose = ps; applyPose(ch.J, ps); ch.root.position.y = ch.rootY; return ch;
    },
    walk(ch, a, b, t0, t1, t, { hz = 6, extra = {}, rot = null, bob = 0.035, run = false } = {}) {
      const k = clamp01((t - t0) / (t1 - t0)), A = a.p || a, B = b.p || b;
      const pos = A.clone().lerp(B, k), dir = B.clone().sub(A);
      ch.root.visible = true; ch.root.position.set(pos.x, 0, pos.z); ch.root.rotation.set(0, rot ?? Math.atan2(dir.x, dir.z), 0);
      if (ch._fit) { fitShins(ch, 0, 0); ch._fit = null; }
      const moving = k > 0 && k < 1;
      ch.rootY = (A.y || 0) + (moving ? Math.abs(Math.cos(t * hz)) * (run ? 0.09 : bob) : 0); const bl = blob(ch); if (bl) bl.visible = ch !== C.zoe;
      const cyc = run ? blendPoses(P.run, P.runB, (Math.sin(t * hz) + 1) / 2) : walkCycle(t, hz);
      const pose = moving ? over(cyc, extra) : over(P.stand, extra);
      ch.basePose = pose; applyPose(ch.J, pose); ch.J.root.position.y = ch.rootY; return k;
    },
    look(ch, target, k = 1, limit = 70) {
      const p = ch.root.position, d = (target.p || target).clone().sub(p);
      const q = ch.root.quaternion.clone().invert(); d.applyQuaternion(q);
      let a = THREE.MathUtils.radToDeg(Math.atan2(d.x, d.z)) * k; a = THREE.MathUtils.clamp(a, -limit, limit);
      const pose = { ...ch.basePose }; pose.neck = [(pose.neck || [0, 0, 0])[0], (pose.neck || [0, 0, 0])[1] + a * 0.35, (pose.neck || [0, 0, 0])[2]]; pose.head = [(pose.head || [0, 0, 0])[0], (pose.head || [0, 0, 0])[1] + a * 0.65, (pose.head || [0, 0, 0])[2]];
      ch.basePose = pose; applyPose(ch.J, pose); ch.J.root.position.y = ch.rootY;
    },
    expr: (ch, e) => setExpr(ctx, ch, e),
    head(ch, up = 0) { const v = new THREE.Vector3(); ch.root.updateMatrixWorld(true); ch.J.head.getWorldPosition(v); v.y += ch.p.headR * 0.92 + up; return v; },
    face(ch) { return K.head(ch, -0.22); },
    chest(ch) { const v = new THREE.Vector3(); ch.root.updateMatrixWorld(true); ch.J.chest.getWorldPosition(v); return v; },
    fwd(ch) { return new THREE.Vector3(0, 0, 1).applyQuaternion(ch.root.quaternion).setY(0).normalize(); },
    hand(ch, s = 'R') { const v = new THREE.Vector3(); ch.root.updateMatrixWorld(true); ch.J['wrist_' + s].getWorldPosition(v); return v; },
    hold(prop, ch, s = 'R', off = [0, -0.1, 0.06], rot = [0, 0, 0]) { const w = ch.J['wrist_' + s]; ch.root.updateMatrixWorld(true); prop.visible = true; const m = w.matrixWorld.clone().multiply(new THREE.Matrix4().compose(V(...off), new THREE.Quaternion().setFromEuler(new THREE.Euler(...rot)), V(1, 1, 1))); m.decompose(prop.position, prop.quaternion, new THREE.Vector3()); },
    holdW(prop, ch, s = 'R', off = [0, 0, 0], rotW = [0, 0, 0]) { ch.root.updateMatrixWorld(true); prop.visible = true; ch.J['wrist_' + s].getWorldPosition(prop.position); prop.position.add(V(...off)); prop.rotation.set(rotW[0], rotW[1], rotW[2], 'YXZ'); },
    ghost(ch, t, k = 1, floorY = 0) {   // aura + floor ring + motes around the ghost
      const p = ch.root.position; G.ring.visible = k > 0.01; G.ring.position.set(p.x, floorY + 0.05, p.z); G.ring.material.opacity = k * (0.85 + 0.15 * Math.sin(t * 2.2));
      const hy = K.head(ch).y; G.glow[0].position.set(p.x, hy - 1.3, p.z); G.glow[1].position.set(p.x, hy - 0.5, p.z);
      G.glow.forEach((g, i) => { g.visible = k > 0.01; g.material.opacity = k * (0.75 + 0.25 * Math.sin(t * 1.7 + i)); });
      G.motes.forEach(m => { m.visible = k > 0.01; const u = (t * 0.12 + m.userData.o) % 1; m.position.set(p.x + Math.cos(m.userData.a + t * 0.4) * m.userData.r, floorY + 0.3 + u * 3.4, p.z + Math.sin(m.userData.a + t * 0.4) * m.userData.r); m.scale.setScalar(m.userData.s); m.material.opacity = k * Math.sin(u * PI) * 0.9; });
      setGhostOpacity(ch, 0.8 * k);
    },
    // ---------------- cameras ----------------
    // small drifts / push-ins are amplified (MOVE x) so the camera feels livelier, like the reference; big deliberate moves stay as written
    cam: (p, tg, fov = 40, roll = 0, p2 = null, tg2 = null, fov2 = null, roll2 = null) => { const A = x => x.toArray ? x.toArray() : x, MOVE = 1.6;
      const amp = (a, b) => { if (!b) return A(a); a = A(a); b = A(b); const d = Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]); return d > 0 && d < 1.2 ? a.map((v, i) => v + (b[i] - v) * MOVE) : b; };
      const f2 = fov2 ?? fov, r2 = roll2 ?? roll;
      return [{ u: 0, pos: A(p), target: A(tg), fov, roll }, { u: 1, pos: amp(p, p2), target: amp(tg, tg2), fov: fov + (f2 - fov) * (Math.abs(f2 - fov) < 6 ? 1.5 : 1), roll: roll + (r2 - roll) * 1.5 }]; },
    // orbit framing around a point: yaw (deg, 0 = +Z), pitch (deg), dist, push (dist delta over the shot), drift (yaw delta)
    orbit(tg, yaw, pitch, dist, { fov = 40, roll = 0, push = 0.3, drift = 3, rollEnd = null, tg2 = null } = {}) {
      const T = tg.toArray ? tg : V(...tg), T2 = tg2 ? (tg2.toArray ? tg2 : V(...tg2)) : T;
      const pos = (yw, d, c) => { const y = D(yw), p = D(pitch); return [c.x + d * Math.sin(y) * Math.cos(p), c.y + d * Math.sin(p), c.z + d * Math.cos(y) * Math.cos(p)]; };
      return [{ u: 0, pos: pos(yaw, dist, T), target: T.toArray(), fov, roll }, { u: 1, pos: pos(yaw + drift, dist - push, T2), target: T2.toArray(), fov, roll: rollEnd ?? roll }];
    },
    // medium single on a character: frames head + chest, yaw relative to the character's facing
    med(ch, { yaw = 25, pitch = 4, dist = 3.6, fov = 38, up = -0.45, roll = 0, push = 0.25, drift = 3 } = {}) {
      const f = K.face(ch).add(V(0, up, 0)), fy = THREE.MathUtils.radToDeg(Math.atan2(K.fwd(ch).x, K.fwd(ch).z));
      return K.orbit(f, fy + yaw, pitch, dist, { fov, roll, push, drift });
    },
    two(a, b, { side = 1, extra = 1.0, h = 0.4, fov = 40, tY = -0.4, push = 0.3, roll = 0, bias = 0.5, swing = 0 } = {}) {
      const fa = K.face(a), fb = K.face(b), mid = fa.clone().lerp(fb, bias), ab = fb.clone().sub(fa); ab.y = 0;
      const sep = Math.max(1.2, ab.length()), n = new THREE.Vector3(-ab.z, 0, ab.x).normalize().multiplyScalar(side).applyAxisAngle(V(0, 1, 0), D(swing));
      const d = (sep * 0.5 + 1.3) / Math.tan(D(fov) / 2) * 0.62 + extra, tg = mid.clone().add(V(0, tY, 0));
      return K.cam(mid.clone().addScaledVector(n, d).add(V(0, h, 0)), tg, fov, roll, mid.clone().addScaledVector(n, d - push).add(V(0, h, 0)), tg, fov, roll);
    },
    ots(a, b, { d = 3.2, fov = 38, h = 0.2, side = 0.55, push = 0.2, roll = 0, tY = -0.35, back = 1.1 } = {}) {   // over a's shoulder onto b
      const fa = K.face(a), fb = K.face(b), dir = fb.clone().sub(fa).setY(0).normalize(), right = new THREE.Vector3().crossVectors(dir, V(0, 1, 0)).normalize();
      const p0 = fa.clone().addScaledVector(dir, -back).addScaledVector(right, side).add(V(0, h, 0)), tg = fb.clone().add(V(0, tY, 0));
      return K.cam(p0, tg, fov, roll, p0.clone().addScaledVector(dir, push), tg, fov, roll);
    },
    // ---------------- labels ----------------
    tag(c, key, ch, text, sub, t0, cls = '', up = 0.75, rot = 0) { c.labels.push({ key, at: () => K.head(ch, ch.p.headR + up), text, sub, t0, cls, rot }); },
    screenTag(c, key, nx, ny, text, sub, t0, cls = '', rot = 0) { c.labels.push({ key, at: () => new THREE.Vector3(nx, ny, 0.5).unproject(studio.camera), text, sub, t0, cls, rot }); },
    worldTag(c, key, pos, text, sub, t0, cls = '', rot = 0) { c.labels.push({ key, at: () => pos, text, sub, t0, cls, rot }); },
    legLen, all,
  };
  return K;
}

// 2D explainer beat as a shot: the full-screen 2D canvas covers the 3D view for line `id` (subtitles/tags stay on top).
// t0 gets a hair of offset so it wins over a 3D shot registered for the same line.
export function flat2D(K, shot, H, R2, id) {
  shot(H.T(id) + 0.0005, { flat: id, cam: K.cam([300, 3, 5], [300, 2, 0], 40, 0), ease: (x) => x, setup(c) { K.stage('cabin'); R2.show(true); }, update(c, u, t) { R2.draw(id, t); } });
}
