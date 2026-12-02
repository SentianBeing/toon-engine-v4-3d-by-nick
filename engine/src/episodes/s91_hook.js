// s91 HOOK (2026-12-02): "Emma, stop. Stop stop stop." - hour 14 in a dead elevator, red emergency light, oven-hot.
// PG-13 by design: the "undressing" is SOUND ONLY - the camera stays on Nick (hands slammed over his eyes) through the rustle /
// zipper / soft thump; the only insert is the pink hoodie landing on the floor. Reveal: a plain white tank top -> she laughs.
// CLASSIC: old proportions, no sway / fidget / emote / beats / autocuts / impact / AO. Arms that hold a pose are solved ONCE and
// locked (no elbow shiver). Inline comments: /* */ only.
// Render: node tools/render_scene.mjs src/episodes/s91_hook.js <out.mp4> --sec <TOTAL> --fps 24 --look ref
globalThis.__propTweak = 0; globalThis.__noautocut = true; globalThis.__noemote = true; globalThis.__noreact = true; globalThis.__nocampunch = true; globalThis.__oldfmt = true; globalThis.__classic = true; globalThis.__noao = true;
import * as THREE from 'three';
import TM from './s91_hook_timing.js';
import { motion, ACT } from '../motion.js';
import { toonMat, toonMesh } from '../toon.js';
import { reach } from '../ik.js';
import { EXPRESSIONS } from '../face.js';
import { EMMA_HOODIE, EMMA_TANK } from '../tests/s91_cast.js';
import * as F from '../cam/framing.js';

const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
const PI = Math.PI, clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const sm = (x) => { x = clamp(x); return x * x * (3 - 2 * x); };
const lerp = (a, b, k) => a + (b - a) * k;
const LN = Object.fromEntries(TM.lines.map((l) => [l.id, l]));
const norm = (s) => s.toLowerCase().replace(/[^a-z0-9']/g, '');
function W(id, w, n = 0) { const l = LN[id]; let k = 0; for (const x of l.words) if (norm(x.w).startsWith(norm(w))) { if (k++ === n) return x.s; } return l.start; }
const S0 = (id) => LN[id].start, E0 = (id) => LN[id].end;
export const TOTAL = TM.duration;
const SPEAK = { H01: 'nick', H02: 'emma', H03: 'nick', H04: 'emma', H09: 'emma', H10: 'nick', H11: 'emma', H12: 'nick', H16: 'emma', H17: 'nick', H18: 'emma', H19: 'nick', H20: 'emma', H21: 'nick' };

/* episode faces (hot + sweaty variants of the stock girl set) */
Object.assign(EXPRESSIONS, {
  e_hot: { ...EXPRESSIONS.g_irritated, sweat: true, blushOval: 0.6 },
  e_flat: { ...EXPRESSIONS.g_unimpressed, sweat: true, blushOval: 0.5 },   /* no ring eyes */
  e_hotTired: { ...EXPRESSIONS.g_sigh, sweat: true, blushOval: 0.6 },
  n_hands: { ...EXPRESSIONS.m_lidCringe, sweat: false, bigSweat: true },
  n_handsTalk: { ...EXPRESSIONS.m_lidFlat, bigSweat: true },
  n_redEars: { ...EXPRESSIONS.m_lidPanicBlush, blushOval: 1.3 },
});

const SHOTS = [
  ['stop', 0], ['off', S0('H02') - 0.15], ['cant', S0('H03') - 0.1], ['faint', S0('H04') - 0.1], ['slam', S0('H05') - 0.1],
  ['sounds', S0('H06') - 0.25], ['heap', S0('H08') - 0.1], ['look', S0('H09') - 0.25], ['pull', S0('H13') - 0.15], ['reveal', S0('H14') - 0.3],
  ['stare', S0('H15') - 0.1], ['what', S0('H16') - 0.15], ['resp', S0('H17') - 0.12], ['bruh', S0('H18') - 0.12], ['hundred', S0('H19') - 0.1],
  ['ears', S0('H20') - 0.12], ['oven', S0('H21') - 0.12], ['hour', S0('H22') - 0.2], ['mom', S0('H23') - 0.12], ['back', S0('H24') - 0.2],
].map(([id, t0]) => ({ id, t0: Math.max(0, t0) }));
SHOTS.forEach((s, i) => { s.t1 = i + 1 < SHOTS.length ? SHOTS[i + 1].t0 : TOTAL; });
export const SHOT_LIST = SHOTS;

/* ---- the elevator (car centre on the floor at the origin; door wall at +z) */
const EW = 7.2, ED = 7.0, EH = 6.2;   /* cheated big (chibi heads); walls between lens and actors hide per shot (wild walls) */
const NICK_P = V(-1.25, 0, -1.6), EMMA_P = V(0.75, 0, 0.4), STEP = 1.3;   /* she steps STEP toward him to pull his hands down */

let X = null;
const jw = (ch, j, off = [0, 0, 0]) => { ch.root.updateMatrixWorld(true); return ch.J[j].localToWorld(new THREE.Vector3(...off)); };
function head(ch) { ch.root.updateMatrixWorld(true); return ch.J.head.localToWorld(V(0, ch.p.headR * 0.92, 0)); }
const face = (ch, e) => { const k = ch.root.uuid; if (X.expr[k] !== e) { X.expr[k] = e; ch.setExpression(e); } };
const flat = (v) => V(v.x, 0, v.z).normalize();
const rotY = (v, a) => V(v.x * Math.cos(a) + v.z * Math.sin(a), v.y, -v.x * Math.sin(a) + v.z * Math.cos(a));
function cam(studio, p0, p1, t0, t1, fov0, fov1, u, ease = sm) {
  const k = ease(u); const p = p0.clone().lerp(p1, k), tg = t0.clone().lerp(t1, k);
  /* keep the lens inside the car */
  studio.setCamera({ pos: p.toArray(), target: tg.toArray(), fov: lerp(fov0, fov1, k) });
}

function buildCar(studio) {
  const g = new THREE.Group(); studio.scene.add(g);
  const steel = toonMat('#a7adb6'), steelD = toonMat('#7d838e'), floorM = toonMat('#3b3a44'), trim = toonMat('#c9ced6');
  const box = (w, h, d, m, x, y, z, o = 0.4) => { const b = toonMesh(new THREE.BoxGeometry(w, h, d), m, { outlineScale: o }); b.position.set(x, y, z); g.add(b); return b; };
  box(EW, 0.1, ED, floorM, 0, -0.05, 0, 0.2);                                   /* rubber floor */
  box(EW, 0.1, ED, toonMat('#8e939c'), 0, EH + 0.05, 0, 0.2);                   /* ceiling */
  const wallL = new THREE.Group(), wallR = new THREE.Group(), wallB = new THREE.Group(), wallD = new THREE.Group(); g.add(wallL, wallR, wallB, wallD);
  const wb = (grp, w, h, d, m, x, y, z, o = 0.4) => { const b = toonMesh(new THREE.BoxGeometry(w, h, d), m, { outlineScale: o }); b.position.set(x, y, z); grp.add(b); return b; };
  wb(wallL, 0.1, EH, ED, steel, -EW / 2 - 0.05, EH / 2, 0); wb(wallR, 0.1, EH, ED, steel, EW / 2 + 0.05, EH / 2, 0);   /* side walls */
  wb(wallB, EW, EH, 0.1, steel, 0, EH / 2, -ED / 2 - 0.05);                           /* back wall */
  /* brushed panel seams */
  for (const x of [-1.2, 1.2]) wb(wallB, 0.03, EH, 0.02, steelD, x, EH / 2, -ED / 2 + 0.01, 0);
  for (const z of [-1.15, 1.15]) { wb(wallL, 0.02, EH, 0.03, steelD, -EW / 2 + 0.01, EH / 2, z, 0); wb(wallR, 0.02, EH, 0.03, steelD, EW / 2 - 0.01, EH / 2, z, 0); }
  /* handrails on three walls */
  const rail = (grp, len, x, z, ry) => { const r = toonMesh(new THREE.CylinderGeometry(0.05, 0.05, len, 10), trim, { outlineScale: 0.4 }); r.rotation.set(0, ry, PI / 2); r.position.set(x, 1.75, z); grp.add(r); };
  rail(wallB, EW - 0.8, 0, -ED / 2 + 0.14, 0); rail(wallL, ED - 1.2, -EW / 2 + 0.14, -0.3, PI / 2); rail(wallR, ED - 1.2, EW / 2 - 0.14, -0.3, PI / 2);
  /* door wall: two steel leaves with a centre seam, frame */
  wb(wallD, EW / 2 - 0.02, EH - 0.5, 0.08, steel, -EW / 4, (EH - 0.5) / 2, ED / 2 + 0.04); wb(wallD, EW / 2 - 0.02, EH - 0.5, 0.08, steel, EW / 4, (EH - 0.5) / 2, ED / 2 + 0.04);
  wb(wallD, EW, 0.5, 0.1, steelD, 0, EH - 0.25, ED / 2 + 0.05); wb(wallD, 0.04, EH - 0.5, 0.03, toonMat('#2c2f36'), 0, (EH - 0.5) / 2, ED / 2 - 0.01, 0);
  /* floor display above the door: dead, two red dashes */
  const dc = document.createElement('canvas'); dc.width = 256; dc.height = 96; const dg = dc.getContext('2d'); dg.fillStyle = '#120708'; dg.fillRect(0, 0, 256, 96); dg.fillStyle = '#ff3a2a'; dg.font = '700 64px monospace'; dg.textAlign = 'center'; dg.fillText('- -', 128, 70);
  const dt = new THREE.CanvasTexture(dc); dt.colorSpace = THREE.SRGBColorSpace;
  const disp = new THREE.Mesh(new THREE.PlaneGeometry(0.9, 0.34), new THREE.MeshBasicMaterial({ map: dt })); disp.position.set(0, EH - 0.25, ED / 2 - 0.005); disp.rotation.y = PI; wallD.add(disp);
  /* button panel on the right wall by the door */
  wb(wallR, 0.04, 1.6, 0.55, toonMat('#c3c8d0'), EW / 2 - 0.02, 2.3, ED / 2 - 0.7, 0.3);
  for (let i = 0; i < 8; i++) { const b = new THREE.Mesh(new THREE.CircleGeometry(0.06, 16), new THREE.MeshBasicMaterial({ color: i === 7 ? '#d23a2a' : '#5b5f68' })); b.position.set(EW / 2 - 0.045, 2.85 - Math.floor(i / 2) * 0.3, ED / 2 - 0.7 + (i % 2 ? 0.12 : -0.12)); b.rotation.y = -PI / 2; wallR.add(b); }
  /* ceiling light panel (dead) + the RED EMERGENCY LIGHT in the back-right corner */
  const ceil = g.children[1]; box(2.4, 0.04, 1.8, toonMat('#5e6068'), 0, EH - 0.02, -0.1, 0.2);
  const em = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.2, 0.2), new THREE.MeshBasicMaterial({ color: '#ff2a1a' })); em.position.set(EW / 2 - 0.4, EH - 0.45, -ED / 2 + 0.16); wallB.add(em);
  wb(wallB, 0.6, 0.08, 0.26, steelD, EW / 2 - 0.4, EH - 0.31, -ED / 2 + 0.16, 0.2);
  const red = new THREE.PointLight('#ff3a2a', 9, 16, 1.1); red.position.set(EW / 2 - 0.5, EH - 0.8, -ED / 2 + 0.5); g.add(red);
  return { root: g, em, red, walls: { L: wallL, R: wallR, B: wallB, D: wallD }, ceil };
}

function buildHeap() {   /* her pink zip hoodie, dropped in a soft pile */
  const g = new THREE.Group(), pink = toonMat(EMMA_HOODIE.colors.top), pinkD = toonMat('#d9879f');
  const blob = (r, sx, sy, sz, x, y, z, m = pink) => { const b = toonMesh(new THREE.SphereGeometry(r, 16, 12), m, { outlineScale: 0.5 }); b.scale.set(sx, sy, sz); b.position.set(x, y, z); g.add(b); };
  blob(0.3, 1.25, 0.35, 1.0, 0, 0.08, 0); blob(0.22, 1.1, 0.4, 0.9, 0.18, 0.15, 0.08, pinkD); blob(0.2, 1.0, 0.45, 1.0, -0.2, 0.14, -0.06);
  const sl = toonMesh(new THREE.CapsuleGeometry(0.08, 0.42, 6, 12), pink, { outlineScale: 0.5 }); sl.rotation.set(PI / 2, 0, 0.9); sl.position.set(0.3, 0.07, 0.28); g.add(sl);
  const st = toonMesh(new THREE.CylinderGeometry(0.008, 0.008, 0.3, 6), toonMat('#ffffff'), { outlineScale: 0.3 }); st.rotation.set(PI / 2.4, 0, 0.3); st.position.set(-0.05, 0.2, 0.18); g.add(st);
  return g;
}

function build(studio) {
  studio.clear(); if (studio.bg) studio.bg.visible = false; studio.collisions && (studio.collisions.on = false);
  studio.scene.fog = null; studio.sunDir = null;
  const car = buildCar(studio);
  const heap = buildHeap(); heap.visible = false; studio.scene.add(heap);
  const nick = studio.add('mc2NoHat', { id: 'nick' });
  const emmaH = studio.add('girl', { id: 'emmaH', ...EMMA_HOODIE }), emmaT = studio.add('girl', { id: 'emmaT', ...EMMA_TANK });
  for (const c of [nick, emmaH, emmaT]) { c.anim = null; c.noEmote = true; }
  let ov = document.getElementById('yov'); if (!ov) { ov = document.createElement('canvas'); ov.id = 'yov'; document.body.appendChild(ov); }
  ov.width = 1920; ov.height = 1080; ov.style.cssText = 'position:fixed;inset:0;width:100vw;height:100vh;z-index:150;pointer-events:none';
  let cap = document.getElementById('cap'); if (!cap) { cap = document.createElement('div'); cap.id = 'cap'; document.body.appendChild(cap); }
  cap.style.cssText = 'position:fixed;left:0;right:0;bottom:7%;text-align:center;z-index:200;font:700 5.2vh Fredoka,sans-serif;color:#fff;-webkit-text-stroke:0.9vh #11142a;paint-order:stroke fill;letter-spacing:0.02em';
  const L0 = { amb: studio.ambient.intensity, hemi: studio.hemi?.intensity, key: studio.dusk?.key.intensity, rim: studio.rim?.intensity };
  X = { studio, car, heap, nick, emmaH, emmaT, ov, cap, L0, last: 0, expr: {}, cover: null, ik: new Map() };
}

function setLight(studio, t) {   /* power out: only the red emergency light + a warm bounce; slow, faint pulse of the lamp */
  const L = X.L0, pulse = 0.92 + 0.08 * Math.sin(t * 2.2);
  studio.ambient.color.set('#ffcabd'); studio.ambient.intensity = L.amb * 0.66;   /* faces stay readable: warm-neutral base, red is the ACCENT */
  if (studio.hemi) { studio.hemi.color.set('#ffb8a6'); studio.hemi.groundColor.set('#4a1c26'); studio.hemi.intensity = (L.hemi || 0.6) * 0.8; }
  if (studio.dusk) { studio.dusk.key.color.set('#ffc4a4'); studio.dusk.key.intensity = (L.key || 1) * 0.8; }
  if (studio.rim) { studio.rim.color.set('#ff4636'); studio.rim.intensity = (L.rim || 0.5) * 1.15; }
  X.car.red.intensity = 9 * pulse; X.car.em.material.color.setRGB(1, 0.16 * pulse, 0.1);
}

/* arm helper: warm-started IK toward a world target, blended with the rest pose by k (no hopping, no shiver) */
function armTo(ch, pose, sd, target, k, iters = 40) {
  const key = ch.root.uuid + sd, prev = X.ik.get(key), p = { ...pose };
  p['shoulder_' + sd] = [...(prev ? prev.sh : pose['shoulder_' + sd] || [0, 0, 0])]; p['elbow_' + sd] = [...(prev ? prev.el : pose['elbow_' + sd] || [0, 0, 0])];   /* own copies: never mutate ACT.stand */
  reach(ch, sd, target, p, { iters: prev ? iters : 220, step0: prev ? 3 : 24 });
  X.ik.set(key, { sh: [...p['shoulder_' + sd]], el: [...p['elbow_' + sd]] });
  const r0 = pose['shoulder_' + sd] || [0, 0, 0], e0 = pose['elbow_' + sd] || [0, 0, 0];
  pose['shoulder_' + sd] = p['shoulder_' + sd].map((v, i) => lerp(r0[i], v, k)); pose['elbow_' + sd] = p['elbow_' + sd].map((v, i) => lerp(e0[i], v, k));
}

// ------------------------------------------------------------------ 2D overlays
const FONT = "'Fredoka', sans-serif";
function drawOverlay(ov, sh, t) {
  const g = ov.getContext('2d'); g.clearRect(0, 0, 1920, 1080);
  /* the heat: a faint warm-red edge glow, breathing */
  const a = 0.1 + 0.03 * Math.sin(t * 1.7), vg = g.createRadialGradient(960, 540, 380, 960, 540, 1180);
  vg.addColorStop(0, 'rgba(120,10,0,0)'); vg.addColorStop(1, `rgba(110,12,4,${a})`); g.fillStyle = vg; g.fillRect(0, 0, 1920, 1080);
  if (sh.id === 'hour' || sh.id === 'mom') {   /* small corner tag */
    const k = sm((t - S0('H22')) / 0.4);
    g.globalAlpha = k; g.fillStyle = 'rgba(17,20,42,0.82)'; g.beginPath(); g.roundRect(70, 70, 330, 96, 22); g.fill();
    g.font = `700 60px ${FONT}`; g.fillStyle = '#ff6a4a'; g.textAlign = 'left'; g.fillText('HOUR 14', 104, 140); g.globalAlpha = 1;
  }
  if (sh.id === 'back') {   /* VHS rewind */
    for (let i = 0; i < 9; i++) { const y = ((Math.floor(t * 24) * 131 + i * 977) % 1080); g.fillStyle = 'rgba(255,255,255,0.22)'; g.fillRect(0, y, 1920, 4 + (i % 4) * 4); }
    g.font = `700 92px ${FONT}`; g.fillStyle = '#ffffff'; g.strokeStyle = '#11142a'; g.lineWidth = 12; g.textAlign = 'left'; g.strokeText('◀◀ REWIND', 90, 170); g.fillText('◀◀ REWIND', 90, 170);
  }
}

// ------------------------------------------------------------------ per frame
export default async function (studio, a = {}) {
  const t = a.t || 0;
  if (!X || (a.frame === 0 && X.last > t)) build(studio);
  const dt = Math.max(0, Math.min(0.1, t - X.last)) || 1 / 24; X.last = t;
  const { nick, emmaH, emmaT, heap } = X;
  const sh = SHOTS.find((s) => t < s.t1) || SHOTS[SHOTS.length - 1], u = clamp((t - sh.t0) / (sh.t1 - sh.t0));
  setLight(studio, t); studio.dofAmt = 0;

  /* which Emma: the hoodie until the zipper, the tank top after (she is off-screen in between) */
  const tank = t >= W('H07', 'zipper');
  const emma = tank ? emmaT : emmaH; emmaH.root.visible = !tank; emmaT.root.visible = tank;
  for (const c of [nick, emmaH, emmaT]) { c.lipSync = null; const m = motion(c); m.talk(0); m.listen(0); m.walk(0); m.lookAt(null); m.handsFree = false; m.beat = null; m.lockArm = null; if (c.face) c.face.lookOverride = null; }
  let speaker = null; for (const id in SPEAK) if (t >= S0(id) && t < E0(id)) speaker = SPEAK[id];
  const talk = (who, ch) => { if (speaker === who) { ch.lipSync = TM.envelope[Math.round(t * 24)] || 0; motion(ch).talk(0.5); } };

  // ---------- placement: Nick pressed into the back-left corner, Emma facing him
  const dNE = flat(EMMA_P.clone().sub(NICK_P));
  nick.root.position.copy(NICK_P); nick.rootY = 0; nick.root.rotation.set(0, Math.atan2(dNE.x, dNE.z), 0);
  const tPull0 = W('H13', 'pulls'), stepK = sm((t - (tPull0 - 1.0)) / 0.85);   /* she walks in to pull his hands down, and stays close after */
  const EP = EMMA_P.clone().addScaledVector(dNE, -STEP * stepK);
  for (const e of [emmaH, emmaT]) { e.root.position.copy(EP); e.rootY = 0; e.root.rotation.set(0, Math.atan2(-dNE.x, -dNE.z), 0); }
  if (stepK > 0.02 && stepK < 0.98) motion(emmaT).walk(1.1);

  // ---------- NICK's arms: palms up "stop" -> slam over his eyes (solved once, locked, blended) -> pulled down by her
  const nPose = { ...ACT.stand };
  const restS = { L: nPose.shoulder_L || [0, 0, 7], R: nPose.shoulder_R || [0, 0, -7] }, restE = { L: nPose.elbow_L || [0, 0, 0], R: nPose.elbow_R || [0, 0, 0] };
  if (!X.cover) {
    motion(nick).pose(nPose); nick.root.updateMatrixWorld(true);
    const R0 = nick.p.headR, solve = (pts) => { const p = JSON.parse(JSON.stringify(nPose)); for (const sd of ['L', 'R']) reach(nick, sd, pts[sd], p, { iters: 400 }); return { L: { sh: [...p.shoulder_L], el: [...p.elbow_L] }, R: { sh: [...p.shoulder_R], el: [...p.elbow_R] } }; };
    /* over the eyes: wrists just in front of each eye (his left = +x local) */
    const eyes = { L: jw(nick, 'head', [R0 * 0.36, R0 * 0.82, R0 * 1.12]), R: jw(nick, 'head', [-R0 * 0.36, R0 * 0.82, R0 * 1.12]) };
    /* "stop": palms out at chest height, in front of him */
    const stop = { L: jw(nick, 'chest', [0.28, 0.42, 0.62]), R: jw(nick, 'chest', [-0.28, 0.42, 0.62]) };
    X.cover = { eyes: solve(eyes), stop: solve(stop) };
  }
  const tSlam = W('H05', 'slam'), tPull = W('H13', 'pulls'), tStopEnd = S0('H05') - 0.2;
  const kStop = t < tStopEnd ? sm((t - 0.3) / 0.35) * (1 - sm((t - (tStopEnd - 0.5)) / 0.5)) * (t < S0('H04') ? 1 : 0.6) : 0;
  const kCover = sm((t - (tSlam - 0.05)) / 0.18) * (1 - sm((t - (tPull + 0.15)) / 0.9));
  {
    const C = X.cover, lock = {};
    for (const sd of ['L', 'R']) {
      let s = restS[sd].map((v, i) => lerp(v, C.stop[sd].sh[i], kStop)), e = restE[sd].map((v, i) => lerp(v, C.stop[sd].el[i], kStop));
      s = s.map((v, i) => lerp(v, C.eyes[sd].sh[i], kCover)); e = e.map((v, i) => lerp(v, C.eyes[sd].el[i], kCover));
      lock[sd] = { sh: s, el: e };
    }
    motion(nick).pose(nPose); motion(nick).lockArm = lock;
  }
  /* trembling while blind (she says "you were shaking"), flinches on each sound */
  if (kCover > 0.5) {
    const fl = (w) => Math.exp(-Math.pow((t - w) / 0.12, 2));
    const flinch = fl(W('H06', 'rustling')) + fl(W('H07', 'zipper')) * 1.3 + fl(W('H08', 'hits'));
    motion(nick).beat = { head: [-6 * flinch + 1.2 * Math.sin(t * 31), 2 * Math.sin(t * 23), 1.5 * Math.sin(t * 27)], neck: [-3 * flinch, 0, 0], chest: [-2 * flinch, 0, 0] };
  }

  // ---------- EMMA: fanning herself + hand on her zipper (hoodie); reaching his wrists (pull); pointing at his ear
  const ePose = { ...ACT.stand };
  motion(emma).pose(ePose); emma.root.updateMatrixWorld(true);
  const NH = head(nick), EH0 = head(emma), eR = emma.p.headR;
  if (!tank) {
    const fan = t < S0('H05') ? sm((t - S0('H02') + 0.2) / 0.3) : 0;
    if (fan > 0.01) armTo(emma, ePose, 'L', jw(emma, 'head', [eR * 1.05, -eR * 0.15 + 0.06 * Math.sin(t * 15), eR * 0.55]), fan, 30);   /* fanning her face */
    const zip = t < S0('H05') ? sm((t - W('H02', 'coming') + 0.3) / 0.35) : 0;
    if (zip > 0.01) armTo(emma, ePose, 'R', jw(emma, 'chest', [-0.02, 0.36 - 0.05 * sm((t - W('H04', 'take')) / 0.5), 0.3]), zip, 30);   /* hand ON the zipper pull at her collar; tugs it down a little */
  } else {
    const kp = sm((t - (tPull - 0.45)) / 0.4) * (1 - sm((t - (tPull + 1.15)) / 0.45));
    if (kp > 0.01) { for (const sd of ['L', 'R']) armTo(emma, ePose, sd, jw(nick, 'wrist_' + (sd === 'L' ? 'R' : 'L')), kp, 40); ePose.spine = [10 * kp, 0, 0]; }   /* grabs his wrists (her left -> his right) */
    const kpt = sm((t - S0('H20') + 0.1) / 0.3) * (1 - sm((t - E0('H20') - 0.25) / 0.35));
    if (kpt > 0.01) { const ear = jw(nick, 'head', [-nick.p.headR * 1.0, nick.p.headR * 0.85, 0]); armTo(emma, ePose, 'R', jw(emma, 'shoulder_R').lerp(ear, 0.62), kpt, 40); }   /* points at his (red) ear */
  }
  motion(emma).pose(ePose);

  // ---------- the hoodie heap: drops to the floor at her feet on "hits the floor"
  const tDrop = W('H08', 'hits') - 0.18, heapP = EMMA_P.clone().addScaledVector(dNE, -0.25).add(rotY(dNE, PI / 2).multiplyScalar(0.55));
  heap.visible = t >= tDrop; { const k = clamp((t - tDrop) / 0.32), y = 1.5 * (1 - k * k); heap.position.set(heapP.x, y, heapP.z); const sq = k >= 1 ? 1 + 0.25 * Math.exp(-(t - tDrop - 0.32) * 14) * Math.cos((t - tDrop) * 40) : 1; heap.scale.set(1 / Math.sqrt(sq), k < 1 ? 1.25 : sq > 1 ? 1 / sq : 1, 1 / Math.sqrt(sq)); heap.rotation.y = 0.6; }

  // ---------- looks, faces, lip sync
  talk('nick', nick); talk('emma', emma);
  if (kCover < 0.5) motion(nick).lookAt(EH0.clone());
  motion(emma).lookAt(sh.id === 'reveal' || sh.id === 'stare' ? NH.clone().add(V(0, -0.1, 0)) : NH.clone());
  const nF = { stop: 'm_lidPanicBlush', off: 'm_lidPanicBlush', cant: 'm_lidPanicBlush', faint: 'm_lidShock', slam: t < tSlam ? 'm_lidShock' : 'n_hands', sounds: 'n_hands', heap: 'n_hands',
    look: (t >= S0('H10') && t < E0('H10') + 0.2) || t >= S0('H12') ? 'n_handsTalk' : 'n_hands', pull: t < tPull + 0.9 ? 'n_handsTalk' : 'm_lidShock', reveal: 'm_lidShock', stare: 'm_lidShock',
    what: 'n_redEars', resp: 'n_redEars', bruh: 'm_lidNervous', hundred: 'm_lidNervous', ears: 'n_redEars', oven: 'm_lidDeadpan', hour: 'm_lidTired', mom: 'm_lidTired', back: 'm_lidTired' };
  const tLaugh = W('H15', 'then');
  const eF = { stop: 'e_hot', off: 'e_hot', cant: 'e_hot', faint: 'e_flat', slam: 'e_flat', sounds: 'e_flat', heap: 'e_flat', look: 'g_smug', pull: 'g_smug', reveal: 'g_curious',
    stare: t < tLaugh ? 'g_curious' : 'g_laugh', what: t < W('H16', 'entire') ? 'g_laugh' : 'g_smug', resp: 'g_smug', bruh: 'g_smug', hundred: 'g_sly', ears: 'g_mischief', oven: 'g_giggle', hour: 'e_hotTired', mom: 'e_hotTired', back: 'e_hotTired' };
  face(nick, nF[sh.id]); face(emma, eF[sh.id]);
  if (sh.id === 'stare' && t >= tLaugh) motion(emma).beat = { chest: [6 + 4 * Math.sin(t * 18), 0, 0], head: [5 + 4 * Math.sin(t * 18 + 0.5), 0, 4] };   /* laughing */
  if (sh.id === 'what' && t < W('H16', 'entire')) motion(emma).beat = { chest: [4 + 3 * Math.sin(t * 16), 0, 0], head: [3 + 3 * Math.sin(t * 16 + 0.5), 0, 3] };
  if (sh.id === 'mom') motion(nick).beat = { head: [8 * sm((t - S0('H23') - 0.3) / 0.5), 0, 0], chest: [4 * sm((t - S0('H23') - 0.3) / 0.5), 0, 0] };   /* the sigh */
  nick.J.head.visible = true; nick.root.visible = sh.id !== 'reveal';   /* his POV for the reveal: his whole body out of the lens */

  // ---------- CAMERA: shared reference framing (cam/framing.js); any wall between the lens and the actors hides (wild walls)
  const side = rotY(dNE, PI / 2), toE = dNE, toN = dNE.clone().negate();
  let fade = 0, rew = 0;
  switch (sh.id) {
    case 'stop': fade = t < 0.25 ? 1 : t < 0.55 ? (Math.floor(t * 24) % 2 ? 0.75 : 0.2) : 0;   /* the red lamp flickers on */
      F.ots(studio, nick, emma, u, { side: 1, wide: 1.2 }); break;
    case 'off': F.ots(studio, emma, nick, u, { side: -1, wide: 1.2 }); break;
    case 'cant': F.single(studio, nick, emma, u, { side: 1, angle: 30, fov: 30 }); break;
    case 'faint': F.single(studio, emma, nick, u, { side: -1, angle: 30, fov: 28 }); break;
    case 'slam': F.single(studio, nick, emma, u, { side: -1, angle: 62, fov: 30, push: 0.05 }); break;
    case 'sounds': F.single(studio, nick, emma, u, { side: -1, angle: 62, fov: 26, push: 0.1 }); break;
    case 'heap': { const p0 = heapP.clone().addScaledVector(side, -2.2).addScaledVector(toN, 0.6).add(V(0, 0.75, 0)); cam(studio, p0, p0.clone().addScaledVector(side, 0.15), heapP.clone().add(V(0, 0.45, 0)), heapP.clone().add(V(0, 0.25, 0)), 40, 38, u); studio.dofAmt = 0.3; break; }   /* low: the pink hoodie lands by her sneakers */
    case 'look': F.single(studio, nick, emma, u, { side: -1, angle: 62, fov: 30 }); break;
    case 'pull': F.two(studio, nick, emma, u, { side: -1, size: 'MS', fov: 34 }); break;   /* her hands come in and pull his down */
    case 'reveal': {   /* HIS eyes: Emma in the tank top (medium, head in frame); tilt down to the hoodie heap on "her hoodie" */
      const eye = NH.clone().addScaledVector(toE, -0.55).add(V(0, -0.35, 0)), tH = W('H14', 'hoodie');   /* from just behind his (hidden) head: her head to waist in frame */   /* cheated a touch low: her whole head stays in frame */
      const aim = EH0.clone().add(V(0, -0.55, 0)).lerp(heapP.clone().add(V(0, 0.3, 0)), 0.3 * sm((t - tH + 0.2) / 0.6) * (1 - sm((t - E0('H14') + 0.3) / 0.5)));
      { const wv = sm((t - tH + 0.2) / 0.6) * (1 - sm((t - E0('H14') + 0.3) / 0.5)); cam(studio, eye, eye.clone().addScaledVector(toE, 0.15), aim, aim, 52 + 10 * wv, 50 + 10 * wv, u); }   /* widens on the tilt: her head stays in */ studio.dofAmt = 0.2; break;
    }
    case 'stare': F.single(studio, emma, nick, u, { side: -1, angle: 28, fov: 28 }); break;
    case 'what': F.ots(studio, emma, nick, u, { side: -1, wide: 1.2 }); break;
    case 'resp': F.ots(studio, nick, emma, u, { side: 1, wide: 1.2 }); break;
    case 'bruh': F.single(studio, emma, nick, u, { side: -1, angle: 32, fov: 28 }); break;
    case 'hundred': F.single(studio, nick, emma, u, { side: 1, angle: 32, fov: 28 }); break;
    case 'ears': F.two(studio, nick, emma, u, { side: 1, size: 'MCU', fov: 32 }); break;   /* profile two-shot: her finger toward his ear */
    case 'oven': { const mid = NH.clone().lerp(EH0, 0.5); cam(studio, V(-EW / 2 + 0.45, 2.7, ED / 2 - 0.45), V(-EW / 2 + 0.6, 2.65, ED / 2 - 0.6), mid.clone().add(V(0, -0.7, 0)), mid.clone().add(V(0, -0.65, 0)), 50, 48, u); studio.dofAmt = 0; break; }   /* wide from the door corner: both, heads in, red light behind */
    case 'hour': { const mid = NH.clone().lerp(EH0, 0.5); cam(studio, V(-EW / 2 + 0.35, EH - 0.45, ED / 2 - 0.35), V(-EW / 2 + 0.5, EH - 0.6, ED / 2 - 0.5), mid.clone().add(V(0, -1.2, 0)), mid.clone().add(V(0, -1.05, 0)), 56, 52, u); } studio.dofAmt = 0; break;   /* high ceiling corner */
    case 'mom': F.single(studio, nick, emma, u, { side: -1, angle: 55, fov: 30, push: 0.18 }); break;   /* slow push on his sigh */
    default: F.single(studio, nick, emma, u, { side: -1, angle: 55, fov: 28 }); rew = 1; fade = sm((t - E0('H24') - 0.25) / 0.5);   /* back: rewind */
  }
  { /* wild walls: hide any wall the lens is behind */
    const cp = studio.camera.position, Wl = X.car.walls;
    Wl.L.visible = cp.x > -EW / 2 + 0.05; Wl.R.visible = cp.x < EW / 2 - 0.05; Wl.B.visible = cp.z > -ED / 2 + 0.05; Wl.D.visible = cp.z < ED / 2 - 0.05; X.car.ceil.visible = cp.y < EH - 0.05;
  }
  const fu = studio.final?.uniforms;
  if (fu) { if (fu.uWhip) fu.uWhip.value = 0; if (fu.uGlitch) fu.uGlitch.value = 0; if (fu.uLid) fu.uLid.value = 0; fu.uFade.value = fade; fu.uRewind.value = rew; if (fu.uGrain) fu.uGrain.value = 0; }

  // ---------- overlays + captions (dialogue in quotes)
  drawOverlay(X.ov, sh, t);
  let txt = '', dlg = false; for (const l of TM.lines) for (const c of l.chunks) if (t >= c.start && t < c.end + 0.12) { txt = c.text; dlg = !!SPEAK[l.id]; }
  txt = txt.replace(/["“”]/g, '').trim(); X.cap.textContent = txt && dlg ? '“' + txt + '”' : txt;
  for (let k = 0; k < (a.warm || 1); k++) studio.render(k ? 0 : dt);
}
