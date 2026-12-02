// HOOK v5 (2026-12-01, user's script): "You wake up. Your head is pounding." - tied to his own bed with her pink hair ties.
// Directed through NICK'S EYES (POV, eyelids flutter open, the head throbs), with only two cuts out to a high side angle on his
// face for his lines. Mia sits side-saddle on his stomach (implied, PG-13: hands on his chest, nothing below the shoulders in the
// close-ups). Beats: wake -> she's on you -> you can't move your hands -> look up: wrists tied to the headboard rail with PINK
// scrunchies (insert) -> "Morning, baby." -> "why am I tied up?" -> giggle -> "I was going to class!" (he strains, the rail rattles)
// -> GLITCH: her face flickers yandere, the light drops cold -> she leans down over the lens -> heart-eyed whisper -> she never
// blinks -> the One Wish Willow box on the nightstand -> rewind.
// OLD FORMAT / CLASSIC (user 2026-12-01): old proportions, no alive sway, no busy hands, no fidget, no emote, no beats, no auto cuts,
// no impact zooms, no frame guard, no AO bake. Arms tied = solved ONCE and locked (no elbow shiver). Inline comments: /* */ only.
// Render: node tools/render_scene.mjs src/episodes/yandere_hook5.js <out.mp4> --sec <TOTAL> --fps 24 --look ref
globalThis.__propTweak = 0; globalThis.__noautocut = true; globalThis.__noemote = true; globalThis.__noreact = true; globalThis.__nocampunch = true; globalThis.__oldfmt = true; globalThis.__classic = true; globalThis.__noao = true;
import * as THREE from 'three';
import TM from './yandere_hook5_timing.js';
import { buildNickRoom, BED } from '../env/yandere_p3_sets.js';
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
const SPEAK = { T06: 'mia', T07: 'nick', T08: 'mia', T09: 'nick', T10: 'mia', T12: 'mia' };

const ROOM = 480;
const SHOTS = [
  ['wake', 0], ['see', S0('T02') - 0.2], ['tug', S0('T03') - 0.1], ['lookUp', S0('T04') - 0.1], ['ties', S0('T05') - 0.15],
  ['baby', S0('T06') - 0.3], ['why', S0('T07') - 0.15], ['giggle', S0('T08') - 0.45], ['class', S0('T09') - 0.1], ['glitch', S0('T10') - 0.15],
  ['lean', S0('T11') - 0.1], ['whisper', S0('T12') - 0.2], ['noblink', S0('T13') - 0.1], ['wish', S0('T14') - 0.1], ['backUp', S0('T15') - 0.05],
].map(([id, t0]) => ({ id, t0: Math.max(0, t0) }));
SHOTS.forEach((s, i) => { s.t1 = i + 1 < SHOTS.length ? SHOTS[i + 1].t0 : TOTAL; });
export const SHOT_LIST = SHOTS;
const POV = new Set(['wake', 'see', 'tug', 'baby', 'giggle', 'glitch', 'lean', 'whisper', 'noblink']);

const MIA = { hair: 'goldCurls', hoops: '#f2b630', outfit: 'blouseCardiPants', collarBow: '#e0306e',   /* fitted pants: clean when she kneels astride him */
  colors: { hair: '#ffd23a', hairDark: '#e0961a', hairLight: '#fff6b8', hairLine: '#b4680e', top: '#fbf6f2', outer: '#f4a6c6', skirt: '#4a2a5a', pants: '#4a2a5a', accent: '#ffffff', shoe: '#2a1a2e' },
  face: { sultry: 0.62, colorIris: true, irisDark: '#5a1a7a', irisLight: '#e070d8' } };

/* the bed: headboard panel at world z ROOM+BED.z-2.28 (= -5.88), top at y 1.7; a turned wooden rail across its face = what he's tied to */
const CX = ROOM + BED.x, HBZ = BED.z - 2.28, RAIL = { y: 1.45, z: HBZ + 0.12 }, POSTX = 1.12;   /* two tall bedposts at the headboard corners */
const NY = 1.02, NZ = HBZ + 0.55 + 3.25;   /* root = his FEET; head centre lands ~0.55 in front of the headboard */
const TIE = { L: V(CX + POSTX, RAIL.y, RAIL.z), R: V(CX - POSTX, RAIL.y, RAIL.z) };   /* ropes pull each wrist out to its post (his LEFT = +x: face-up, head to -z) */

let X = null;
const IKP = new Map();
function handsTo(ch, base, targets) {   /* Mia's hands on his chest: warm-started, small steps (no hopping) */
  const prev = IKP.get(ch), pose = { ...base };
  for (const sd of Object.keys(targets)) { if (prev?.['shoulder_' + sd]) { pose['shoulder_' + sd] = [...prev['shoulder_' + sd]]; pose['elbow_' + sd] = [...prev['elbow_' + sd]]; } }
  for (const [sd, tg] of Object.entries(targets)) reach(ch, sd, tg, pose, { iters: prev ? 45 : 220, step0: prev ? 3 : 24 });
  IKP.set(ch, pose); motion(ch).pose(pose); return pose;
}
function head(ch) { ch.root.updateMatrixWorld(true); return ch.J.head.localToWorld(V(0, ch.p.headR * 0.92, 0)); }
const jw = (ch, j, off = [0, 0, 0]) => { ch.root.updateMatrixWorld(true); return ch.J[j].localToWorld(new THREE.Vector3(...off)); };
function sitAt(ch, x, seat, z, ry) { const Lg = ch.p.thigh + ch.p.shin + ch.p.ankleH; ch.rootY = seat - Lg; ch.root.position.set(x, ch.rootY, z); ch.root.rotation.set(0, ry, 0); }
const face = (ch, e) => { if (X.expr[ch.root.uuid] !== e) { X.expr[ch.root.uuid] = e; ch.setExpression(e); } };
function camMove(studio, p0, p1, t0, t1, fov, u, { roll0 = 0, roll1 = 0, ease = sm } = {}) {
  const k = ease(u), pos = p0.clone().lerp(p1, k), tgt = t0.clone().lerp(t1, k);
  studio.setCamera({ pos: pos.toArray(), target: tgt.toArray(), fov, roll: roll0 + (roll1 - roll0) * k });
}

// ------------------------------------------------------------------ build
function build(studio) {
  studio.clear(); if (studio.bg) studio.bg.visible = false;
  studio.collisions.on = false;
  const room = buildNickRoom(ROOM); studio.scene.add(room.root);
  if (room.duvet) room.duvet.visible = false;   /* no blanket between them (it would cut through both) */
  { let wm = null; room.root.traverse((o) => { if (!wm && o.isMesh && o.geometry?.parameters?.height === 7.2 && o.geometry.parameters.width === 0.3) wm = o.material; });
    const fw = toonMesh(new THREE.BoxGeometry(16, 7.2, 0.3), wm || toonMat('#3a4670'), { outlineScale: 0.3 }); fw.position.set(ROOM, 3.6, 6.45); room.root.attach(fw); }
  // the bed frame he's tied to: two tall turned bedposts with ball finials at the headboard corners
  const wood = toonMat('#4a3022');
  for (const sx of [-1, 1]) { const p = toonMesh(new THREE.CylinderGeometry(0.075, 0.085, 2.3, 14), wood, { outlineScale: 0.5 }); p.position.set(CX + sx * POSTX, 1.15, RAIL.z - 0.04); studio.scene.add(p);
    const ball = toonMesh(new THREE.SphereGeometry(0.13, 14, 10), wood, { outlineScale: 0.5 }); ball.position.set(CX + sx * POSTX, 2.36, RAIL.z - 0.04); studio.scene.add(ball); }
  // PROPER restraints: her pink hair tie as a cuff on each wrist (fluffy scrunchie), a real STEEL CHAIN of interlocking links pulled
  // taut out to the bedpost, a steel cuff round the post with a pink HEART PADLOCK hanging off it
  const steel = new THREE.MeshStandardMaterial({ color: '#cfd4de', metalness: 0.85, roughness: 0.28, envMapIntensity: 1.2 });
  const pinkFluff = new THREE.MeshStandardMaterial({ color: '#ff6aa8', roughness: 0.95 });
  const linkG = new THREE.TorusGeometry(0.042, 0.012, 8, 18); linkG.scale(1, 1.55, 1);
  const scrunchie = () => { const g = new THREE.Group(); for (let i = 0; i < 10; i++) { const b = new THREE.Mesh(new THREE.SphereGeometry(0.052, 10, 8), pinkFluff); const a = i / 10 * PI * 2; b.position.set(Math.cos(a) * 0.1, (i % 2 ? 0.015 : -0.015), Math.sin(a) * 0.1); b.scale.set(1, 0.8, 1.15); g.add(b); }
    const core = new THREE.Mesh(new THREE.TorusGeometry(0.1, 0.035, 8, 24), pinkFluff); core.rotation.x = PI / 2; g.add(core); return g; };
  const heartLock = () => { const g = new THREE.Group(); const sh = new THREE.Shape(); sh.moveTo(0, -0.09); sh.bezierCurveTo(-0.13, 0.0, -0.08, 0.1, 0, 0.045); sh.bezierCurveTo(0.08, 0.1, 0.13, 0.0, 0, -0.09);
    const body = new THREE.Mesh(new THREE.ExtrudeGeometry(sh, { depth: 0.04, bevelEnabled: true, bevelSize: 0.008, bevelThickness: 0.008, bevelSegments: 2 }), new THREE.MeshStandardMaterial({ color: '#ff3d86', metalness: 0.5, roughness: 0.3 })); body.position.z = -0.02; g.add(body);
    const hole = new THREE.Mesh(new THREE.CircleGeometry(0.012, 10), new THREE.MeshBasicMaterial({ color: '#3a0a1a' })); hole.position.set(0, -0.02, 0.03); g.add(hole);
    const shackle = new THREE.Mesh(new THREE.TorusGeometry(0.04, 0.009, 8, 16, PI), steel); shackle.position.y = 0.06; g.add(shackle); return g; };
  const ties = {};
  for (const sd of ['L', 'R']) {
    const wrist = scrunchie(); const wristRing = new THREE.Mesh(new THREE.TorusGeometry(0.05, 0.012, 8, 16), steel);
    const postCuff = new THREE.Mesh(new THREE.TorusGeometry(0.105, 0.022, 10, 26), steel); postCuff.rotation.x = PI / 2; postCuff.position.set(TIE[sd].x, RAIL.y, RAIL.z - 0.04);
    const lock = heartLock(); lock.position.set(TIE[sd].x + Math.sign(TIE[sd].x - CX) * 0.02, RAIL.y - 0.16, RAIL.z + 0.08);
    const links = []; for (let i = 0; i < 36; i++) { const l = new THREE.Mesh(linkG, steel); l.castShadow = true; links.push(l); studio.scene.add(l); }
    for (const m of [wrist, wristRing, postCuff, lock]) studio.scene.add(m);
    ties[sd] = { wrist, wristRing, postCuff, lock, links };
  }
  const rail = { position: new THREE.Vector3(CX, RAIL.y, RAIL.z) };   /* (kept for the rattle offset) */
  const mia = studio.add('girl', { id: 'mia', ...MIA }), nick = studio.add('mc2NoHat', { id: 'nick' });
  const cast = { mia, nick };
  for (const c of Object.values(cast)) { c.anim = null; c.noEmote = true; }
  let ov = document.getElementById('yov'); if (!ov) { ov = document.createElement('canvas'); ov.id = 'yov'; document.body.appendChild(ov); }
  ov.width = 1920; ov.height = 1080; ov.style.cssText = 'position:fixed;inset:0;width:100vw;height:100vh;z-index:150;pointer-events:none';
  let cap = document.getElementById('cap'); if (!cap) { cap = document.createElement('div'); cap.id = 'cap'; document.body.appendChild(cap); }
  cap.style.cssText = 'position:fixed;left:0;right:0;bottom:7%;text-align:center;z-index:200;font:700 5.2vh Fredoka,sans-serif;color:#fff;-webkit-text-stroke:0.9vh #11142a;paint-order:stroke fill;letter-spacing:0.02em';
  const L0 = { amb: studio.ambient.intensity, ambC: studio.ambient.color.clone(), hemi: studio.hemi?.intensity, hemiC: studio.hemi?.color.clone(), hemiG: studio.hemi?.groundColor.clone(), key: studio.dusk?.key.intensity, keyC: studio.dusk?.key.color.clone(), rim: studio.rim?.intensity, rimC: studio.rim?.color.clone() };
  studio.scene.fog = null; studio.sunDir = null;
  X = { studio, room, rail, ties, cast, ov, cap, L0, last: 0, expr: {}, armLock: null };
}

function setLight(studio, dread) {   /* lamp-lit night, warm + a little pink; dread (0..1) drops it cold with a red rim */
  const L = X.L0;
  studio.ambient.color.set(dread > 0.3 ? '#9a98c8' : '#c8a0b8'); studio.ambient.intensity = L.amb * (0.55 - 0.2 * dread);
  if (studio.hemi) { studio.hemi.color.set(dread > 0.3 ? '#6a6aa0' : '#8a6a9a'); studio.hemi.groundColor.set('#2a1830'); studio.hemi.intensity = (L.hemi || 0.5) * (0.6 - 0.2 * dread); }
  if (studio.dusk) { studio.dusk.key.color.set(dread > 0.3 ? '#d8c8ff' : '#ffb88a'); studio.dusk.key.intensity = L.key * (0.45 - 0.18 * dread); }
  if (studio.rim) { studio.rim.color.set(dread > 0.3 ? '#ff4a6a' : '#ff8ab0'); studio.rim.intensity = (L.rim || 0.5) * (0.8 + 0.9 * dread); }
}

// ------------------------------------------------------------------ 2D overlays
const FONT = "'Fredoka', sans-serif";
function drawOverlay(ov, sh, t) {
  const g = ov.getContext('2d'); g.clearRect(0, 0, ov.width, ov.height);
  if (sh.id === 'wake' || sh.id === 'see') {   /* the head pounding: a dark-red throb at the edges on each heartbeat */
    const beat = Math.pow(Math.max(0, Math.sin(t * PI * 1.4)), 6), fade = sh.id === 'see' ? 1 - sm((t - sh.t0) / 1.2) : 1, a = (0.25 + 0.45 * beat) * fade;
    const vg = g.createRadialGradient(960, 540, 260, 960, 540, 1150); vg.addColorStop(0, 'rgba(60,0,10,0)'); vg.addColorStop(1, `rgba(60,0,12,${a})`); g.fillStyle = vg; g.fillRect(0, 0, 1920, 1080);
  }
  if (sh.id === 'glitch') {   /* RGB tear bars across the frame on the flicker */
    const k = t - S0('T10'); if ((k > -0.1 && k < 0.45) || (k > 1.55 && k < 1.8)) for (let i = 0; i < 7; i++) { const y = (Math.floor(t * 24) * 97 + i * 211) % 1080; g.fillStyle = i % 2 ? 'rgba(255,40,90,0.22)' : 'rgba(40,220,255,0.18)'; g.fillRect(0, y, 1920, 6 + (i % 3) * 10); }
  }
  if (sh.id === 'backUp') {   /* VHS rewind */
    for (let i = 0; i < 9; i++) { const y = ((Math.floor(t * 24) * 131 + i * 977) % 1080); g.fillStyle = 'rgba(255,255,255,0.22)'; g.fillRect(0, y, 1920, 4 + (i % 4) * 4); }
    g.font = `700 92px ${FONT}`; g.fillStyle = '#ffffff'; g.strokeStyle = '#11142a'; g.lineWidth = 12; g.textAlign = 'left'; g.strokeText('◀◀ REWIND', 90, 170); g.fillText('◀◀ REWIND', 90, 170);
  }
}

// ------------------------------------------------------------------ per frame
export default async function (studio, a = {}) {
  const t = a.t || 0;
  if (!X || (a.frame === 0 && X.last > t)) build(studio);
  const dt = Math.max(0, Math.min(0.1, t - X.last)) || 1 / 24; X.last = t;
  const { room: R, cast } = X, { mia, nick } = cast;
  const sh = SHOTS.find((s) => t < s.t1) || SHOTS[SHOTS.length - 1], u = clamp((t - sh.t0) / (sh.t1 - sh.t0));
  const dread = t < S0('T10') - 0.1 ? 0 : t < S0('T12') - 0.2 ? 1 : t < S0('T13') - 0.1 ? 0.55 : 1;
  setLight(studio, dread);
  R.root.visible = true; R.lamp?.setOn?.(1); R.clock?.set?.('3:12'); R.update?.(t);
  if (R.coolWin) R.coolWin.intensity = 4; if (R.morning) R.morning.intensity = 0; if (R.sun) R.sun.intensity = 0; if (R.corrFill) R.corrFill.intensity = 0;
  studio.dofAmt = 0;
  for (const c of Object.values(cast)) { c.root.visible = true; c.lipSync = null; const m = motion(c); m.talk(0); m.listen(0); m.walk(0); m.lookAt(null); m.handsFree = false; m.beat = null; if (c.face) c.face.lookOverride = null; }
  let speaker = null; for (const id in SPEAK) if (t >= S0(id) && t < E0(id)) speaker = SPEAK[id];
  const talk = (who, ch) => { if (speaker === who) { ch.lipSync = TM.envelope[Math.round(t * 24)] || 0; motion(ch).talk(0.5); } };

  // ---------- NICK: flat on his back, head on the pillow, both wrists tied to the headboard rail (arms solved ONCE, then locked)
  nick.root.position.set(CX, NY, NZ); nick.rootY = NY; nick.root.rotation.set(-PI / 2, 0, 0);
  const base = { ...ACT.lieRest };
  motion(nick).pose(base);
  if (!X.armLock) { const p = JSON.parse(JSON.stringify(base)); const WT = (sd) => TIE[sd].clone().add(V(-Math.sign(TIE[sd].x - CX) * 0.42, -0.08, 0.1));   /* hands stop short of the posts: a run of chain pulls each arm out */
    reach(nick, 'L', WT('L'), p, { iters: 400 }); reach(nick, 'R', WT('R'), p, { iters: 400 });
    X.armLock = { L: { sh: [...p.shoulder_L], el: [...p.elbow_L] }, R: { sh: [...p.shoulder_R], el: [...p.elbow_R] } }; }
  /* straining against the ties: short sharp pulls (tug = "won't move", class = "I was going to class!") */
  const strain = sh.id === 'tug' ? sm((t - W('T03', 'hands') + 0.1) / 0.2) * (1 - sm((t - E0('T03') - 0.2) / 0.3)) : sh.id === 'class' ? sm((t - S0('T09') + 0.05) / 0.15) * (1 - sm((t - E0('T09')) / 0.4)) : 0;
  const pull = strain * Math.max(0, Math.sin(t * 17)), pullL = pull * 9, pullR = strain * Math.max(0, Math.sin(t * 17 + 1.3)) * 9;
  const LK = X.armLock;
  motion(nick).lockArm = { L: { sh: [LK.L.sh[0] + pullL, LK.L.sh[1], LK.L.sh[2]], el: [LK.L.el[0] - pullL * 1.4, LK.L.el[1], LK.L.el[2]] }, R: { sh: [LK.R.sh[0] + pullR, LK.R.sh[1], LK.R.sh[2]], el: [LK.R.el[0] - pullR * 1.4, LK.R.el[1], LK.R.el[2]] } };
  if (strain > 0.01) motion(nick).beat = { head: [0, 0, Math.sin(t * 9) * 10 * strain], neck: [-6 * strain, 0, 0] };
  // ---------- the restraints: scrunchie cuff on the wrist -> steel chain (interlocking links, taut, jolts when he pulls) -> post cuff + heart lock
  for (const sd of ['L', 'R']) {
    const w = jw(nick, 'wrist_' + sd), el = jw(nick, 'elbow_' + sd), T = X.ties[sd], fa = w.clone().sub(el).normalize();
    const wc = w.clone().addScaledVector(fa, -0.05); T.wrist.position.copy(wc); T.wrist.quaternion.setFromUnitVectors(V(0, 1, 0), fa);
    const pp = V(TIE[sd].x, RAIL.y, RAIL.z - 0.04), a0 = wc.clone().addScaledVector(fa, 0.13), a1 = pp.clone().add(V(-Math.sign(TIE[sd].x - CX) * 0.105, 0, 0));
    T.wristRing.position.copy(a0); T.wristRing.quaternion.setFromUnitVectors(V(0, 0, 1), fa);
    const d = a1.clone().sub(a0), len = d.length(), dir = d.clone().normalize(), n = Math.min(T.links.length, Math.max(1, Math.round(len / 0.072)));
    const side = new THREE.Vector3().crossVectors(dir, V(0, 1, 0)).normalize(), sag = 0.02 * (1 - strain);
    for (let i = 0; i < T.links.length; i++) { const l = T.links[i]; l.visible = i < n; if (i >= n) continue;
      const k = (i + 0.5) / n, p = a0.clone().addScaledVector(dir, len * k).add(V(0, -sag * Math.sin(k * PI) + pull * 0.008 * Math.sin(i * 1.7 + t * 30), 0));
      l.position.copy(p); l.quaternion.setFromUnitVectors(V(0, 1, 0), dir); if (i % 2) l.rotateY(PI / 2); }
    T.lock.rotation.set(0, 0, Math.sin(t * 2.1 + (sd === 'L' ? 0 : 1)) * 0.12 + pull * 0.25 * Math.sin(t * 25));   /* the heart lock swings */
  }

  // ---------- MIA: ON TOP of him - kneeling astride his hips, facing his face; leans down over him (hands on his chest -> on the pillow)
  const lean = (sh.id === 'lean' ? sm((t - S0('T11')) / 1.6) : sh.id === 'whisper' ? 0.5 : ['noblink', 'backUp'].includes(sh.id) ? 1 : sh.id === 'glitch' ? 0.2 : 0) * (X.leanCap ?? 1);
  const MZ = NZ - 2.2;   /* her hips over his */
  mia.root.position.set(CX, X.miaY ?? 0.2, MZ); mia.root.rotation.set(0, PI, 0); mia.rootY = X.miaY ?? 0.2;   /* faces -z: his face */
  const kneel = { hip_L: [-38, 0, 30], hip_R: [-38, 0, -30], knee_L: [118, 0, 0], knee_R: [118, 0, 0], ankle_L: [30, 0, 0], ankle_R: [30, 0, 0] };
  const miaPose = { ...POSES.sit, ...kneel, spine: [14 + 6 * lean, 0, 0], chest: [8 + 4 * lean, 0, 0], head: [8 + 6 * lean, 0, 6 * Math.sin(t * 0.6) * (1 - lean)] };   /* small lean: her hair never curtains the lens */
  const handT = { R: jw(nick, 'chest', [-0.16, 0.05, 0.34]), L: jw(nick, 'chest', [0.16, 0.05, 0.34]) };   /* hands flat on his chest (she props herself on him as she leans) */
  if (sh.id === 'whisper') { const k = sm((t - S0('T12') + 0.1) / 0.7), R0 = nick.p.headR; handT.R = handT.R.clone().lerp(jw(nick, 'head', [-R0 * 0.85, R0 * 0.55, R0 * 0.45]), k); }   /* "let me take care of you": her hand comes up to cup his cheek */
  handsTo(mia, miaPose, handT);
  { const kn = Math.min(jw(mia, 'knee_L').y, jw(mia, 'knee_R').y), want = BED.top + 0.12; X.miaY = (X.miaY ?? 0.2) + (want - kn) * 0.6; }   /* settle her knees ON the mattress */
  const NH = head(nick), MH = head(mia);
  const eye = NH.clone().add(V(0, nick.p.headR * 0.95, 0.02));   /* his eyes (he lies face-up: +y is out of his face) */
  { const dd = eye.distanceTo(MH), need = mia.p.headR * 1.9; X.leanCap = clamp((X.leanCap ?? 1) + (dd < need ? -0.06 : 0.01), 0.15, 1); }   /* her face stops just above his - never through the lens */

  // ---------- faces, looks, lip sync
  talk('mia', mia); talk('nick', nick);
  motion(mia).lookAt(eye.clone());
  if (sh.id === 'lookUp' || sh.id === 'ties') motion(nick).lookAt(V(CX, RAIL.y, RAIL.z)); else motion(nick).lookAt(MH.clone());
  const gk = t - S0('T10'), glitchy = sh.id === 'glitch' && ((gk > -0.1 && gk < 0.45) || (gk > 1.55 && gk < 1.8));
  const mF = { wake: 'g_obsess', see: 'g_obsess', tug: 'g_obsess', lookUp: 'g_obsess', ties: 'g_obsess', baby: 'g_obsessHeart', why: 'g_obsess', giggle: 'g_obsessGiggle', class: 'g_obsess',
    glitch: glitchy ? (Math.floor(t * 14) % 2 ? 'g_yanSnap' : 'g_obsessStare') : 'g_obsessStare', lean: 'g_obsessStare', whisper: 'g_obsessHeart', noblink: 'g_obsessStare', wish: 'g_obsessStare', backUp: 'g_obsess' };
  const nF = { wake: 'm_lidNervous', see: 'm_lidNervous', tug: 'm_fluster', lookUp: 'm_lidPanicBlush', ties: 'm_lidPanicBlush', baby: 'm_lidPanicBlush', why: 'm_lidPanicBlush', giggle: 'm_lidPanicBlush',
    class: 'm_fluster', glitch: 'm_scared', lean: 'm_scared', whisper: 'm_lidPanicBlush', noblink: 'm_scared', wish: 'm_scared', backUp: 'm_scared' };
  if (sh.id === 'whisper') {   /* the whisper, beat by beat: lovesick -> heart eyes on 'tonight' -> eyes close in bliss on the pause -> hollow obsessed stare on 'never want to go' */
    const wT = W('T12', 'tonight'), wS = W('T12', 'so'), wG = W('T12', 'go');
    mF.whisper = t < wT - 0.05 ? 'g_obsess' : t < wT + 0.45 ? 'g_obsessHeart' : t < wS - 0.05 ? 'g_bliss2' : t < wG - 0.1 ? 'g_obsessStare' : 'g_obsessHeart';
    const tilt = 12 * sm((t - S0('T12')) / 1.0) * (1 - sm((t - wT - 0.3) / 0.6)) - 10 * sm((t - wT - 0.3) / 0.6) * (1 - sm((t - wS + 0.1) / 0.5));
    const dip = 4 * Math.sin(clamp((t - wT + 0.1) / 0.5) * PI), leanIn = 3 * sm((t - wG + 0.35) / 0.4);
    motion(mia).beat = { head: [dip + leanIn, 0, tilt], neck: [0, 0, tilt * 0.4], chest: [leanIn * 0.4, 0, 0] };
  }
  face(mia, mF[sh.id]); face(nick, nF[sh.id]);
  if (mia.face) mia.face.noBlink = ['glitch', 'lean', 'whisper', 'noblink', 'wish', 'backUp'].includes(sh.id);   /* she hasn't blinked once */
  nick.J.head.visible = !POV.has(sh.id);   /* his eyes-view: his own head out of the lens (body + chained arms stay) */
  mia.J.head.visible = !(sh.id === 'why' || sh.id === 'class');   /* HER eyes-view for his lines: her own head (and hair) out of the lens */

  // ---------- CAMERA
  const toM = MH.clone().sub(eye).normalize();
  const fu = studio.final?.uniforms; let lid = 0, glitch = 0, rew = 0, fade = 0;
  /* POV = the lens AT his eyes with a wider lens (medium shot of her: face, shoulders, hands on his chest); her lean brings her closer */
  const MC = jw(mia, 'chest'), aimM = (k) => MH.clone().lerp(MC, k);
  const pov = (fov, k0, k1, o = {}) => { const p = eye.clone().add(V(0, 0.06, 0)).addScaledVector(toM, 0.12).add(o.jit || V()); camMove(studio, p, p.clone().addScaledVector(toM, o.push || 0), aimM(k0), aimM(k1), fov, u, o); };
  if (sh.id === 'wake') {   /* eyes flutter open on a blurred, pounding frame: her shape above him */
    const q = t - sh.t0; lid = q < 0.5 ? 1 : q < 1.3 ? 1 - 0.65 * sm((q - 0.5) / 0.8) : q < 1.6 ? 0.35 + 0.6 * sm((q - 1.3) / 0.3) : 0.95 - 0.8 * sm((q - 1.6) / 1.4);
    pov(62, 0.4, 0.32, { roll0: 8, roll1: 5 }); studio.dofAmt = 1.0;
  } else if (sh.id === 'see') {   /* focus: Mia, sitting on him, looking down, sweet */
    lid = Math.max(0, 0.15 - (t - sh.t0) * 0.3);
    pov(60, 0.36, 0.3, { roll0: 5, roll1: 3, push: 0.1 }); studio.dofAmt = 0.3;
  } else if (sh.id === 'tug') {   /* he tries to lift his hands: the POV jerks against the ties, she just watches */
    const j = strain * Math.sin(t * 23) * 0.05;
    pov(58, 0.33, 0.33, { jit: V(j, j * 0.4, 0), roll0: 3 + j * 40, roll1: 2 - j * 40 }); studio.dofAmt = 0.3;
  } else if (sh.id === 'lookUp') {   /* the reveal: low from the wall side, at the headboard - his arms pulled out to both posts, chained */
    const c = V(CX + 0.15, 1.5, HBZ + 0.45);
    camMove(studio, V(CX - 2.7, 2.0, HBZ + 1.5), V(CX - 2.5, 1.95, HBZ + 1.4), c.clone().add(V(0, 0.25, 0.2)), c.clone().add(V(0, 0.25, 0.2)), 50, u); studio.dofAmt = 0.15;
  } else if (sh.id === 'ties') {   /* insert: the pink hair-tie cuff, the chain, the heart padlock on the post */
    const c = jw(nick, 'wrist_R').lerp(V(TIE.R.x, RAIL.y - 0.05, RAIL.z), 0.6);
    camMove(studio, c.clone().add(V(-0.35, 0.3, 0.85)), c.clone().add(V(-0.3, 0.26, 0.72)), c, c, 32, u); studio.dofAmt = 0.5;
  } else if (sh.id === 'baby' || sh.id === 'giggle') {   /* POV on her: "Morning, baby." / the giggle */
    pov(sh.id === 'baby' ? 52 : 50, 0.28, 0.24, { roll0: -4, roll1: -2, push: 0.08 }); studio.dofAmt = 0.35;
  } else if (sh.id === 'why' || sh.id === 'class') {   /* out of his head, from the open (wall) side, high: his face, arms up to the headboard, Mia behind */
    const toN = NH.clone().sub(MH).normalize(), herEye = MH.clone().addScaledVector(toN, mia.p.headR * 0.85);
    if (sh.id === 'why') { const c = NH.clone().add(V(0, 0.2, -0.05)); camMove(studio, herEye, herEye.clone().addScaledVector(toN, 0.12), c, c, 44, u, { roll0: 3, roll1: 1 }); studio.dofAmt = 0.3; }   /* HER eyes: his face (upright), panicking up at her, her hands on his chest */   /* profile two-shot: his face up, hers down */
    else { const c = NH.clone().add(V(0, 0.1, -0.35)); const p = herEye.clone().add(V(0, 0.35, 0.25)); camMove(studio, p, p.clone().add(V(0, -0.04, -0.05)), c, c, 62, u, { roll0: -2, roll1: 0 }); studio.dofAmt = 0.15; }   /* her eyes, wider: he strains, both chains jolt */   /* wider: he strains, the chains jolt */
  } else if (sh.id === 'glitch') {   /* POV: her face glitches, the light drops cold; a slow push */
    glitch = glitchy ? 0.6 : 0.05;
    pov(46, 0.18, 0.12, { push: 0.15, ease: (x) => x }); studio.dofAmt = 0.4;
  } else if (sh.id === 'whisper') {   /* her WHOLE face, centred with room around it: a slow push-in, a gentle roll */
    pov(64 - 6 * u, 0.14, 0.12, { jit: toM.clone().multiplyScalar(-0.4), ease: (x) => x, roll0: -3, roll1: 2 }); studio.dofAmt = 0.35;   /* pulled back: forehead to chin always in frame */
  } else if (sh.id === 'lean' || sh.id === 'noblink') {   /* she leans down over the lens: her face fills the frame because SHE comes closer */
    { const f0 = sh.id === 'lean' ? 56 : sh.id === 'whisper' ? 52 : 49, f1 = sh.id === 'lean' ? 52 : sh.id === 'whisper' ? 49 : 46; pov(f0 + (f1 - f0) * u, 0.24, 0.22, { ease: (x) => x, roll0: -2, roll1: 2 }); studio.dofAmt = 0.45; }   /* she comes closer: a slow zoom onto her face */
    if (sh.id === 'noblink') glitch = 0.03;
  } else if (sh.id === 'wish') {   /* the One Wish Willow box on the nightstand, in the lamp light */
    const B = R.box.getWorldPosition(V()); camMove(studio, B.clone().add(V(1.5, 0.55, 1.9)), B.clone().add(V(0.85, 0.32, 1.15)), B.clone().add(V(0, 0.25, 0)), B.clone().add(V(0, 0.2, 0)), 34, u); studio.dofAmt = 0.45;
  } else {   /* backUp: her face, sweet again, to the lens - rewind */
    pov(44, 0.12, 0.1); studio.dofAmt = 0.4;
    rew = 1; fade = sm((t - sh.t0 - 0.6) / 0.45);
  }
  if (fu) { if (fu.uWhip) fu.uWhip.value = 0; if (fu.uGlitch) fu.uGlitch.value = glitch; if (fu.uLid) fu.uLid.value = lid; fu.uFade.value = fade; fu.uRewind.value = rew; if (fu.uGrain) fu.uGrain.value = 0; }

  // ---------- overlays + captions
  drawOverlay(X.ov, sh, t);
  let txt = '', dlg = false; for (const l of TM.lines) for (const c of l.chunks) if (t >= c.start && t < c.end + 0.12) { txt = c.text; dlg = !!SPEAK[l.id]; }
  txt = txt.replace(/["“”]/g, '').trim(); X.cap.textContent = txt && dlg ? '“' + txt + '”' : txt;
  for (let k = 0; k < (a.warm || 1); k++) studio.render(k ? 0 : dt);
}
