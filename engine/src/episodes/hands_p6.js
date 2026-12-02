// PART 6 v3 - "The next morning, Ava was waiting outside your dorm..." -> "It was not just her face."  (2 AM Hands, 2026-11-27)
// Creative direction (user's redirect): INSIDE his dorm room, clean, subtle morning light.
//   * the ambush: he shuffles to the door yawning, opens it... and freezes. Ava outside in the corridor, arms crossed, foot
//     tapping, in HIS hoodie. Everything up to "Somewhere evil." plays across the doorway (her in the corridor, him inside).
//   * "Talk." snap-in; he spills everything while callback polaroids slap on; dead-eye ECU -> pinch insert -> MATCHED insert, yelp
//   * "Somewhere evil.": the room's light dips, a red rim comes up, low dutch push.
//   * from "Wait," she steps over the threshold and keeps coming; he backs up a step per line, across the room, until his calves
//     hit the end of his bed and he flops down sitting ("...Yes." squeaked on the flop).
//   * "She stepped closer": she plants her hands on his knees and leans right over his lap, looming. He leans back on his
//     elbows, trembling, about to be eaten. "This is just my face." from his low POV; snap + flash.
// Render: node tools/render_scene.mjs src/episodes/hands_p6.js <out.mp4> --sec 64.77 --fps 24 --look ref
import * as THREE from 'three';
import TM from './hands_p6_timing.js';
import { buildDorm } from '../env/dorm.js';
import { motion, ACT } from '../motion.js';
import { reach, handPos, faceSpot } from '../ik.js';
import { POSES } from '../rig.js';
import { toonMat, toonMesh, canvasTex } from '../toon.js';
import { makeHandsUI } from './hands_ui.js';

const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
const PI = Math.PI, clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const sm = (x) => { x = clamp(x); return x * x * (3 - 2 * x); };
const accel = (u) => 0.62 * u + 0.38 * u * u;
const ryan = (u) => 0.25 * u + 0.75 * u * u * u;
const LN = Object.fromEntries(TM.lines.map((l) => [l.id, l]));
const norm = (s) => s.toLowerCase().replace(/[^a-z0-9']/g, '').replace(/^'+|'+$/g, '');
function W(id, w, n = 0) { const l = LN[id]; let k = 0; for (const x of l.words) if (norm(x.w) === norm(w)) { if (k++ === n) return x.s; } throw new Error('word ' + w + ' #' + n + ' not in ' + id); }
const S0 = (id) => LN[id].start, E0 = (id) => LN[id].end;
export const TOTAL = TM.duration;

const SHOTS = [
  ['D1', 0], ['D2', W('U01', 'arms') - 0.08], ['D3', W('U01', 'wearing') - 0.08], ['D4', S0('U02') - 0.12], ['D5', S0('U03') - 0.1],
  ['D6', S0('U04') - 0.1], ['D7', S0('U05') - 0.1], ['D8', W('U05', 'and') - 0.08], ['D9', W('U05', 'hard') - 0.1], ['D10', S0('U06') - 0.1], ['D11', W('U06', 'and') - 0.08],
  ['D12', S0('U07') - 0.1], ['D13', W('U07', 'then') - 0.1], ['D14', S0('U08') - 0.1],
  ['D15', S0('U09') - 0.12], ['D16', S0('U10') - 0.1], ['D17', S0('U11') - 0.1], ['D18', S0('U12') - 0.1], ['D19', S0('U13') - 0.1], ['D20', W('U13', 'she') - 0.08],
  ['D21', W('U13', 'and') - 0.08], ['D22', S0('U14') - 0.1], ['D23', S0('U15') - 0.12], ['D24', S0('U16') - 0.12],
].map(([id, t0]) => ({ id, t0: Math.max(0, t0) }));
SHOTS.forEach((s, i) => { s.t1 = i + 1 < SHOTS.length ? SHOTS[i + 1].t0 : TOTAL; });

let X = null;
// Ava's evil face changes beat by beat (user picks: combine E, A, B, C). C carries the reference's head tilt.
const EVIL_BEATS = () => [[W('U13', 'and'), 'g_evilA'], [W('U13', 'nothing'), 'g_evilB'], [W('U13', 'about'), 'g_evilC'], [S0('U14'), 'g_evilB'],
  [S0('U15'), 'g_evilE'], [W('U15', 'this'), 'g_evilA'], [W('U15', 'my'), 'g_evilB'], [S0('U16'), 'g_evilC'], [W('U16', 'just'), 'g_evilB']];
function evilAt(t) { let e = null; for (const [t0, x] of EVIL_BEATS()) if (t >= t0 - 0.06) e = x; return e; }
function head(ch) { ch.root.updateMatrixWorld(true); return ch.J.head.localToWorld(V(0, ch.p.headR * 0.92, 0)); }
const jp = (ch, j) => { const p = V(); ch.J[j].getWorldPosition(p); return p; };
const face = (ch, e) => { if (X.expr[ch.root.uuid] !== e) { X.expr[ch.root.uuid] = e; ch.setExpression(e); } };
function camMove(studio, p0, p1, t0, t1, fov, u, { ease = accel, roll0 = 0, roll1 = 0, fov1, drift = 0.01, t = 0, shake = 0 } = {}) {
  const k = ease(u), pos = p0.clone().lerp(p1, k), tgt = t0.clone().lerp(t1, k);
  if (drift) { pos.x += Math.sin(t * 0.9) * drift; pos.y += Math.sin(t * 1.3 + 1) * drift * 0.6; }
  if (shake) { pos.x += Math.sin(t * 37) * shake; pos.y += Math.sin(t * 29 + 1) * shake; }
  studio.setCamera({ pos: pos.toArray(), target: tgt.toArray(), fov: fov1 ? fov + (fov1 - fov) * k : fov, roll: roll0 + (roll1 - roll0) * k });
}
function mcuH(studio, H, dir, dist, u, { fov = 30, push = 0.3, low = 0.02, roll0 = 0, roll1 = 0, ease = accel, t = 0, shake = 0 } = {}) {
  const d = dir.clone().normalize(), lift = V(0, -low, 0);
  camMove(studio, H.clone().add(d.clone().multiplyScalar(dist)).add(lift), H.clone().add(d.clone().multiplyScalar(dist - push)).add(lift), H.clone().add(V(0, -0.16, 0)), H.clone().add(V(0, -0.14, 0)), fov, u, { roll0, roll1, ease, t, shake });
}
function ikArms(ch, key, targets, { iters = 40, elbowDown = true } = {}) {
  const m = ch.motion, pose = X.ik[key] || JSON.parse(JSON.stringify({ ...m.base }));
  for (const [s, tg] of Object.entries(targets)) reach(ch, s, tg, pose, { iters: X.ik[key] ? iters : 220, elbowDown });
  X.ik[key] = pose; const g = {}; for (const s of Object.keys(targets)) { g['shoulder_' + s] = pose['shoulder_' + s]; g['elbow_' + s] = pose['elbow_' + s]; }
  return g;
}
const hold = (m, g) => m.gesture(g, { hold: 1 / 24 * 1.5 });
const env = (t) => TM.envelope[Math.round(t * 24)] || 0;
const within = (t, a, b) => t >= a && t < b;
const SITP = (o = {}) => ({ ...POSES.sit, ...o });
// a 2D path with times: keys = [[t, x, z], ...] -> { x, z, moving }
function path2(t, keys) { for (let i = 0; i < keys.length - 1; i++) { const [t0, x0, z0] = keys[i], [t1, x1, z1] = keys[i + 1]; if (t < t1) { if (t < t0) return { x: x0, z: z0, moving: false }; const q = sm((t - t0) / (t1 - t0)); return { x: x0 + (x1 - x0) * q, z: z0 + (z1 - z0) * q, moving: x1 !== x0 || z1 !== z0 }; } } const l = keys[keys.length - 1]; return { x: l[1], z: l[2], moving: false }; }
function light(studio, evil) {   // clean morning room light; "evil" dims it and brings up a red rim
  const k = 1 - evil * 0.4;
  studio.ambient.color.set(evil > 0.5 ? '#ece4f2' : '#f8f8fa'); studio.ambient.intensity = 0.74 * k;
  if (studio.hemi) { studio.hemi.color.set('#f2f6ff'); studio.hemi.groundColor.set('#8a7a6a'); studio.hemi.intensity = 0.6 * k; }
  if (studio.dusk) { studio.dusk.key.color.set('#fff6ec'); studio.dusk.key.intensity = 1.25 * k; }
  if (studio.rim) { studio.rim.color.set(evil > 0.3 ? '#ff4f7a' : '#fff4e6'); studio.rim.intensity = 0.6 + evil * 0.95; }
}
const DOOR_Z = 2.4, WALL_X = -8, BED = { x: -2.4, z: -3.95 }, SEAT_Z = -2.12;

function build(studio) {
  studio.clear(); if (studio.bg) studio.bg.visible = false;
  const set = buildDorm(0); studio.scene.add(set.root); set.root.visible = true;
  set.setLamp(0); if (set.moon) set.moon.intensity = 0; set.clock.set('8:14', true);
  set.root.updateMatrixWorld(true);
  // ---- a real doorway: swap the left wall plane for three UV-mapped pieces around the door, and hide the night window glow
  let leftWall = null;
  set.root.traverse((o) => { const g = o.geometry?.parameters; if (!o.isMesh || !g) return;
    if (g.width === 13 && g.height === 7.2 && Math.abs(o.position.x - WALL_X) < 0.05) leftWall = o;
  });
  set.root.traverse((o) => { if (o.isMesh && o.position.z < -6.2 && o.position.y > 3.5 && o.position.y < 5 && Math.abs(o.position.x) < 0.1 && o.material?.transparent) o.visible = false; });   // moon glow sprite
  const H = 7.2, D = 13, z0 = DOOR_Z - 1.05, z1 = DOOR_Z + 1.05, yTop = 4.75;
  if (leftWall) { leftWall.visible = false; const mat = leftWall.material;
    const piece = (za, zb, ya, yb) => { const g = new THREE.PlaneGeometry(zb - za, yb - ya); const uv = g.attributes.uv;
      for (let i = 0; i < uv.count; i++) { const px = g.attributes.position.getX(i), py = g.attributes.position.getY(i); const z = (za + zb) / 2 - px, y = (ya + yb) / 2 + py; uv.setXY(i, (D / 2 - z) / D, y / H); }
      const m = new THREE.Mesh(g, mat); m.position.set(WALL_X, (ya + yb) / 2, (za + zb) / 2); m.rotation.y = PI / 2; set.root.add(m); };
    piece(-D / 2, z0, 0, H); piece(z1, D / 2, 0, H); piece(z0, z1, yTop, H); }
  // door on a hinge (opens into the room), frame trims
  const pivot = new THREE.Group(); pivot.position.set(WALL_X + 0.08, 0, z1 - 0.02); set.root.add(pivot);
  set.door.position.set(0, 0, -1.03); pivot.add(set.door); X_door = pivot;
  for (const z of [z0 - 0.08, z1 + 0.08]) { const tr = toonMesh(new THREE.BoxGeometry(0.2, 4.8, 0.16), toonMat('#e8e2d2'), { outlineScale: 0.6 }); tr.position.set(WALL_X + 0.05, 2.4, z); set.root.add(tr); }
  // the corridor outside: clean, bright, a little life
  const C = new THREE.Group(); set.root.add(C);
  const tile = canvasTex(256, 256, (ctx, w, h) => { ctx.fillStyle = '#d9dce4'; ctx.fillRect(0, 0, w, h); ctx.strokeStyle = 'rgba(90,100,130,0.25)'; ctx.lineWidth = 3; ctx.strokeRect(0, 0, w, h); ctx.fillStyle = 'rgba(90,100,130,0.06)'; ctx.fillRect(10, 10, 40, 40); });
  tile.wrapS = tile.wrapT = THREE.RepeatWrapping; tile.repeat.set(4, 12);
  const fl = new THREE.Mesh(new THREE.PlaneGeometry(4.6, 14), toonMat('#ffffff', { map: tile, soft: true })); fl.rotation.x = -PI / 2; fl.position.set(WALL_X - 2.3, 0.005, DOOR_Z); C.add(fl);
  const farTex = canvasTex(2048, 720, (ctx, w, h) => { ctx.fillStyle = '#eee8dc'; ctx.fillRect(0, 0, w, h); ctx.fillStyle = '#c9b896'; ctx.fillRect(0, h * 0.86, w, h * 0.14);
    for (const [cx, n] of [[0.22, '214'], [0.78, '216']]) { ctx.fillStyle = '#b07a4a'; ctx.fillRect(w * cx - 90, h * 0.22, 180, h * 0.64); ctx.strokeStyle = '#7a4a2a'; ctx.lineWidth = 6; ctx.strokeRect(w * cx - 90, h * 0.22, 180, h * 0.64); ctx.fillStyle = '#d8c070'; ctx.beginPath(); ctx.arc(w * cx + 60, h * 0.56, 10, 0, 7); ctx.fill(); ctx.fillStyle = '#1b2142'; ctx.font = 'bold 30px Arial'; ctx.textAlign = 'center'; ctx.fillText(n, w * cx, h * 0.3); }
    ctx.fillStyle = '#b88352'; ctx.fillRect(w * 0.42, h * 0.26, w * 0.16, h * 0.3); const cols = ['#fbfbf6', '#f2c94c', '#9fd0f2', '#f3a9c4']; for (let i = 0; i < 6; i++) { ctx.fillStyle = cols[i % 4]; ctx.fillRect(w * 0.43 + (i % 3) * w * 0.05, h * 0.28 + Math.floor(i / 3) * h * 0.13, w * 0.04, h * 0.1); }
    ctx.fillStyle = '#1b2142'; ctx.font = 'bold 26px Arial'; ctx.textAlign = 'center'; ctx.fillText('FLOOR 2 - QUIET HOURS 11PM-8AM', w * 0.5, h * 0.2); });
  const far = new THREE.Mesh(new THREE.PlaneGeometry(14, H), toonMat('#ffffff', { map: farTex, soft: true })); far.position.set(WALL_X - 4.6, H / 2, DOOR_Z); far.rotation.y = PI / 2; C.add(far);
  const outer = new THREE.Mesh(new THREE.PlaneGeometry(14, H), toonMat('#eee8dc', { soft: true })); outer.position.set(WALL_X - 0.02, H / 2, DOOR_Z); outer.rotation.y = -PI / 2; C.add(outer);   // corridor side of his wall
  const ceil = new THREE.Mesh(new THREE.PlaneGeometry(4.6, 14), toonMat('#f4f2ee', { soft: true })); ceil.rotation.x = PI / 2; ceil.position.set(WALL_X - 2.3, 6.2, DOOR_Z); C.add(ceil);
  for (const z of [-2, 2.4, 6.8]) { const lp = new THREE.Mesh(new THREE.PlaneGeometry(1.0, 2.2), new THREE.MeshBasicMaterial({ color: '#fffef6' })); lp.rotation.x = PI / 2; lp.position.set(WALL_X - 2.3, 6.18, z); C.add(lp); }
  // morning window on his room's back wall (over the painted night one)
  const day = canvasTex(256, 300, (ctx, w, h) => { const g = ctx.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#8cc4f2'); g.addColorStop(1, '#e6f4ff'); ctx.fillStyle = g; ctx.fillRect(0, 0, w, h); ctx.fillStyle = 'rgba(255,255,255,0.9)'; for (const [x, y] of [[60, 70], [170, 110]]) { ctx.beginPath(); ctx.ellipse(x, y, 40, 14, 0, 0, 7); ctx.fill(); } ctx.fillStyle = '#6aa85a'; ctx.beginPath(); ctx.arc(70, h, 90, PI, 0); ctx.fill(); ctx.strokeStyle = '#d8d2c2'; ctx.lineWidth = 16; ctx.strokeRect(0, 0, w, h); ctx.lineWidth = 8; ctx.beginPath(); ctx.moveTo(w / 2, 0); ctx.lineTo(w / 2, h); ctx.moveTo(0, h / 2); ctx.lineTo(w, h / 2); ctx.stroke(); });
  const win = new THREE.Mesh(new THREE.PlaneGeometry(2.56, 3.03), new THREE.MeshBasicMaterial({ map: day })); win.position.set(0, 4.83, -6.47); set.root.add(win);
  // his rumpled duvet at the head of the bed (he just got up)
  const duv = toonMesh(new THREE.BoxGeometry(1.7, 0.3, 1.6), toonMat('#26306e', { soft: true }), { outlineScale: 0.6 }); duv.position.set(BED.x, 0.86, BED.z - 0.9); duv.rotation.set(0.05, 0.12, 0.04); set.root.add(duv);
  const nate = studio.add('mc2NoHat', { id: 'nate', colors: { hoodie: '#4a6fa8', hoodieDark: '#3a5888', hoodieLine: '#22355a', string: '#e9e9ee', aglet: '#e9e9ee' } });
  const ava = studio.add('girl', { id: 'ava', outfit: 'hoodie', colors: { hair: '#2e2346', top: '#f28a2e', pants: '#2b3350', skirt: '#2b3350', accent: '#ffffff' } });   // HIS hoodie
  const cast = { nate, ava };
  for (const c of Object.values(cast)) { c.anim = null; c.autoBlink = false; }
  const M = { nate: motion(nate), ava: motion(ava) };
  const ui = makeHandsUI();
  let cap = document.getElementById('cap'); if (!cap) { cap = document.createElement('div'); cap.id = 'cap'; document.body.appendChild(cap); }
  cap.style.cssText = 'position:fixed;left:0;right:0;bottom:7%;text-align:center;z-index:200;font:700 5.2vh Fredoka,sans-serif;color:#fff;-webkit-text-stroke:0.9vh #11142a;paint-order:stroke fill;letter-spacing:0.02em';
  const base = 'src/assets/hands_flash/';
  const cards = [['wish', 'the wish', W('U03', 'birthday')], ['slushie', 'the slushie', W('U03', 'slushie')], ['toe', 'the toe', W('U03', 'toe')], ['eyebrows', 'the eyebrows', W('U03', 'eyebrows')], ['hands', '2 AM...', W('U03', 'hands')]]
    .map(([f, label, t0]) => ({ src: base + f + '.jpg', label, t0: t0 - 0.05 }));
  const mkSprite = (draw, w = 0.3) => new THREE.Mesh(new THREE.PlaneGeometry(w, w), new THREE.MeshBasicMaterial({ map: canvasTex(128, 128, draw), transparent: true, depthWrite: false }));
  const sweat = mkSprite((ctx) => { ctx.fillStyle = '#bfe6ff'; ctx.strokeStyle = '#1b2142'; ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(64, 14); ctx.quadraticCurveTo(100, 70, 88, 92); ctx.arc(64, 88, 24, 0.2, PI - 0.2); ctx.quadraticCurveTo(28, 70, 64, 14); ctx.fill(); ctx.stroke(); }, 0.16); studio.scene.add(sweat);
  const shCv = document.createElement('canvas'); shCv.width = 650; shCv.height = 720; const shTex = new THREE.CanvasTexture(shCv); shTex.colorSpace = THREE.SRGBColorSpace;
  const shadow = new THREE.Mesh(new THREE.PlaneGeometry(6.5, 7.2), new THREE.MeshBasicMaterial({ map: shTex, transparent: true, depthWrite: false })); shadow.position.set(-4.65, 3.6, -6.44); set.root.add(shadow);
  X = { studio, set, cast, M, ui, cap, cards, door: X_door, sweat, shadow, shCv, shTex, last: 0, expr: {}, ik: {} };
  for (const k in M) M[k].update(1 / 24);
}
let X_door = null;

export default async function (studio, a = {}) {
  const t = a.t || 0;
  if (!X || (a.frame === 0 && X.last > t)) build(studio);
  const dt = Math.max(0, Math.min(0.1, t - X.last)) || 1 / 24; X.last = t;
  const { set, cast, M, ui } = X;
  const { nate, ava } = cast;
  const sh = SHOTS.find((s) => t < s.t1) || SHOTS[SHOTS.length - 1], u = clamp((t - sh.t0) / (sh.t1 - sh.t0)), k = t - sh.t0;
  for (const c of Object.values(cast)) { c.lipSync = null; c.motion.talk(0); c.motion.lookAt(null); c.motion.breath = 1; c.motion.breathRate = 1; c.motion.walk(0); }
  ui.hide(); X.sweat.visible = false;
  const fu = studio.final?.uniforms; if (fu) { if (fu.uWhip) fu.uWhip.value = 0; if (fu.uFlash) fu.uFlash.value = 0; }
  const mN = M.nate, mA = M.ava;

  // ------------------------------------------------ blocking
  const tOpen = W('U01', 'waiting') - 0.25, tIn = W('U09', 'so') - 0.1, tFlop = S0('U12') - 0.12, tLean = W('U13', 'stepped') - 0.05;
  // Nate: shuffles to the door; after "Wait," backs across the room to the foot of his bed
  const nP = path2(t, [[0, -4.6, 0.9], [tOpen - 0.1, -6.75, 2.6], [tIn + 0.2, -6.75, 2.6], [tIn + 1.4, -5.6, 1.5], [S0('U11'), -5.6, 1.5], [S0('U11') + 1.4, -4.1, 0.3], [W('U11', 'you') + 0.4, -4.1, 0.3], [tFlop, -2.4, -1.5]]);
  // Ava: in the corridor; from "Wait," over the threshold and after him
  const aP = path2(t, [[0, -9.15, 2.4], [tIn, -9.15, 2.4], [tIn + 1.7, -7.25, 2.15], [S0('U11') + 0.2, -7.25, 2.15], [S0('U11') + 1.6, -5.4, 1.2], [W('U11', 'you') + 0.5, -5.4, 1.2], [tFlop + 0.2, -3.9, -0.1], [tLean - 0.1, -3.9, -0.1], [tLean + 0.75, -2.4, -0.62]]);
  const flop = sm((t - tFlop) / 0.3), seated = t >= tFlop;
  const NHpre = V(nP.x, 0, nP.z), AHpre = V(aP.x, 0, aP.z);
  const face2 = (from, to) => Math.atan2(to.x - from.x, to.z - from.z);
  let ryN = t < tOpen + 0.2 ? (t < tOpen - 0.15 ? face2(V(-4.6, 0, 0.9), V(-6.75, 0, 2.6)) : -PI / 2) : face2(NHpre, AHpre);
  if (t < tOpen + 0.6 && t >= tOpen - 0.15) ryN = -PI / 2;
  if (seated) ryN = 0;
  if (!seated) { nate.rootY = 0; nate.root.position.set(nP.x, 0, nP.z); nate.root.rotation.set(0, ryN, 0); if (nP.moving) mN.walk(t > tIn ? 0.75 : 0.9); }
  else { const Lg = nate.p.thigh + nate.p.shin + nate.p.ankleH, seatY = 0.8 + (1 - flop) * 0.55 + Math.max(0, Math.sin((t - tFlop - 0.3) * 18)) * 0.05 * Math.exp(-(t - tFlop - 0.3) * 6) * (t > tFlop + 0.3 ? 1 : 0); nate.rootY = seatY - Lg; nate.root.position.set(BED.x, nate.rootY, -1.5 + (SEAT_Z + 1.5) * flop); nate.root.rotation.set(0, 0, 0); }
  const ryA = t >= tLean + 0.5 ? PI : face2(AHpre, NHpre);
  ava.rootY = 0; ava.root.position.set(aP.x, 0, aP.z); ava.root.rotation.set(0, ryA, 0); if (aP.moving) mA.walk(0.85);
  // yelp: a little hop
  const tYelp = W('U06', 'yelped');
  if (within(t, tYelp, tYelp + 0.35)) { const h = Math.sin((t - tYelp) / 0.35 * PI) * 0.14; nate.rootY += h; nate.root.position.y += h; }
  // the door: opens into the room and stays open
  X.door.rotation.y = -1.55 * sm((t - tOpen) / 0.45);
  let NH = head(nate), AH = head(ava);

  // ------------------------------------------------ Nate
  const lean = seated ? sm((t - tLean) / 0.6) : 0;
  mN.pose({ ...ACT.stand });
  if (t < tOpen + 0.9) { mN.pose({ ...ACT.stand, ...(t < tOpen - 0.3 ? { shoulder_R: [-130, 0, -30], elbow_R: [-120, 0, 0], head: [-10, 0, 0] } : {}) }); face(nate, t < tOpen + 0.2 ? 'm_sleepy' : 'm_stunned');   // yawning on the way; the door
    if (within(t, tOpen - 0.3, tOpen + 0.3)) { const knob = V(WALL_X + 0.3, 2.2, DOOR_Z - 0.72); hold(mN, ikArms(nate, 'knob', { R: knob })); } }
  else {
    const telling = within(t, S0('U03'), E0('U03'));
    if (telling) { mN.talk(0.8); nate.lipSync = 0.25 + 0.5 * Math.abs(Math.sin(t * 13)) * (Math.sin(t * 2.3) > -0.6 ? 1 : 0.2); mN.pose({ ...ACT.stand, ...[ACT.explain, ACT.explain2, ACT.handsUp, ACT.explain][Math.floor((t - S0('U03')) * 1.4) % 4] }); }
    if (within(t, S0('U10'), E0('U10')) || within(t, S0('U12'), E0('U12')) || within(t, S0('U14'), E0('U14'))) { nate.lipSync = env(t); mN.talk(0.35); }
    if (within(t, S0('U10'), E0('U10') + 0.2)) mN.gesture({ head: [12 * Math.max(0, Math.sin((t - S0('U10')) * 12)), 0, 0] }, { hold: 1 / 24 * 1.5 });
    if (!seated && t >= tIn) mN.pose({ ...ACT.stand, shoulder_L: [-38, 0, -18], shoulder_R: [-38, 0, 18], elbow_L: [-105, 0, 0], elbow_R: [-105, 0, 0], spine: [-6, 0, 0] });   // backing off, palms out at his chest
    if (within(t, W('U06', 'grabbed') - 0.1, E0('U06') + 0.8)) { const arm = jp(nate, 'elbow_L').lerp(jp(nate, 'wrist_L'), 0.5); mN.pose({ ...ACT.stand, shoulder_L: [-50, 0, -14], elbow_L: [-80, 0, 0], spine: [8, 0, 0] }); const g = ikArms(nate, 'grab', { R: arm.add(V(0, 0.08, 0.05)) }); hold(mN, g); }
    if (seated) {   // on the end of the bed, leaning back on his hands, then his elbows as she looms
      const back = -10 - 22 * lean;
      mN.pose(SITP({ spine: [back, 0, 0], chest: [-6 * lean, 0, 0], head: [10 * lean, 0, 0] }));
      const hp = jp(nate, 'hips'); const pointing = within(t, W('U14', 'i') - 0.1, E0('U14') + 0.3);
      const L = hp.clone().add(V(0.42, -0.02 + 0.25 * (1 - lean), -0.45 - 0.15 * lean)), R = hp.clone().add(V(-0.42, -0.02 + 0.25 * (1 - lean), -0.45 - 0.15 * lean));
      L.y = Math.max(L.y, 0.78); R.y = Math.max(R.y, 0.78);
      hold(mN, ikArms(nate, 'prop', pointing ? { L } : { L, R }, { elbowDown: false }));
      if (pointing) mN.gesture({ shoulder_R: [-70 + Math.sin(t * 30) * 4, 0, -4], elbow_R: [-25, 0, 0] }, { hold: 1 / 24 * 1.5 });   // a shaky finger at her face
      if (t >= tLean) { mN.gesture({ head: [Math.sin(t * 40) * 1.5, 0, 0] }, { hold: 1 / 24 * 1.5 }); mN.breath = 3; mN.breathRate = 5; }   // trembling
    }
    mN.lookAt(within(t, W('U06', 'grabbed') - 0.1, E0('U06') + 0.8) ? jp(nate, 'wrist_L') : AH);
    face(nate, t < S0('U02') ? 'm_stunned' : t < S0('U03') ? 'm_nervous' : t < S0('U04') ? 'm_awkward' : t < S0('U05') ? 'm_nervous' : t < tYelp ? 'm_worried' : t < E0('U06') + 0.8 ? 'm_pain'
      : t < S0('U09') ? 'm_worried' : t < S0('U11') ? 'm_nervous' : t < tFlop ? 'm_scared' : t < tFlop + 0.35 ? 'm_shocked' : t < tLean ? 'm_scared' : t < S0('U14') ? 'm_panic' : t < S0('U16') ? 'm_scared' : 'm_horror');
    if (t >= S0('U13')) { mN.breath = Math.max(mN.breath, 2.4); mN.breathRate = Math.max(mN.breathRate, 2.6); }
    if (t >= tLean + 0.3) { X.sweat.visible = true; X.sweat.position.copy(NH).add(V(-0.42, -0.15 - ((t * 0.8) % 1) * 0.3, 0.15)); X.sweat.quaternion.copy(studio.camera.quaternion); }
  }
  // ------------------------------------------------ Ava
  mA.pose({ ...ACT.stand, ...ACT.crossArms });
  if (t < S0('U02')) { if (Math.floor(t * 2.6) % 2 === 0) mA.gesture({ ankle_R: [-18, 0, 0], knee_R: [6, 0, 0] }, { hold: 0.12 }); }   // foot tapping
  mA.lookAt(NH);
  if (within(t, S0('U04'), E0('U04') + 0.2)) mA.lookAt(AH.clone().add(V(0.8, 2.5, -1)));   // the eye-roll
  if (within(t, W('U05', 'and') - 0.1, E0('U05') + 0.4)) {   // pinches her own forearm
    mA.pose({ ...ACT.stand, shoulder_L: [-50, 0, 14], elbow_L: [-80, 0, 0] });
    const arm = jp(ava, 'elbow_L').lerp(jp(ava, 'wrist_L'), 0.5); const pinch = within(t, W('U05', 'pinched'), E0('U05') + 0.4) ? 0 : 0.12;
    hold(mA, ikArms(ava, 'pinch', { R: arm.add(V(0, 0.07 + pinch, 0.04)) })); mA.lookAt(arm);
  }
  if (within(t, S0('U02') - 0.1, E0('U02') + 0.3)) mA.pose({ ...ACT.stand, ...ACT.crossArms, spine: [0, 0, 5], head: [-4, 0, 10] });   // "Talk."
  if (within(t, S0('U09'), W('U09', 'so'))) mA.pose({ ...ACT.stand, ...ACT.handChin });   // "Wait,"
  if (within(t, W('U09', 'so'), W('U09', 'i'))) mA.pose({ ...ACT.stand, shoulder_R: [-55, 0, -22], elbow_R: [-40, 0, 0], head: [0, 0, 6] });
  if (within(t, W('U09', 'i'), E0('U09') + 0.3)) mA.pose({ ...ACT.stand, shoulder_R: [-40, 0, 28], elbow_R: [-118, 0, 0], head: [-4, 0, -6] });
  if (within(t, W('U11', 'you') - 0.08, E0('U11') + 0.2)) mA.pose({ ...ACT.stand, ...ACT.point, shoulder_R: [-75, 0, 4], elbow_R: [-6, 0, 0] });
  if (within(t, S0('U13') - 0.05, W('U13', 'she'))) mA.pose({ ...ACT.stand, shoulder_L: [-28, 0, 72], shoulder_R: [-28, 0, -72], elbow_L: [-30, 0, 0], elbow_R: [-30, 0, 0], head: [-10, 0, 0], spine: [-4, 0, 0] });   // arms wide
  // the loom: hands on his knees, leaning right over his lap
  const loom = sm((t - tLean - 0.45) / 0.55);
  if (loom > 0) {
    const up = sm((t - S0('U15') + 0.3) / 0.5); const bend = 50 - 26 * up;
    const cT = (a0, b0) => sm((t - a0) / 0.3) * (1 - sm((t - b0) / 0.5)); const tilt = Math.max(cT(W('U13', 'about') - 0.06, S0('U14')), cT(S0('U16') - 0.06, W('U16', 'face') + 0.3));
    mA.pose({ ...ACT.stand, spine: [bend * loom, 0, 0], chest: [14 * loom * (1 - up * 0.5), 0, 0], head: [(-22 - 8 * up) * loom, 0, 6 * up - 16 * tilt] });
    const kL = jp(nate, 'knee_L').add(V(0, 0.1, 0)), kR = jp(nate, 'knee_R').add(V(0, 0.1, 0));
    const innocent = false;
    hold(mA, ikArms(ava, 'knees', innocent ? { R: kR } : { L: kL, R: kR }));
    if (innocent) mA.gesture({ shoulder_L: [-60, 0, -40], elbow_L: [-130, 0, 0], head: [-18, 0, 14] }, { hold: 1 / 24 * 1.5 });   // a finger to her cheek: "What face?"
    // never let the heads touch (see memory: no-head-clipping)
    NH = head(nate); AH = head(ava); const dmin = nate.p.headR + ava.p.headR + 0.16, d = NH.distanceTo(AH);
    if (d < dmin) { ava.root.position.z += dmin - d; AH = head(ava); }
  }
  const avaTalk = [[S0('U02'), E0('U02')], [S0('U09'), W('U09', 'she')], [W('U09', 'so'), E0('U09')], [S0('U11'), E0('U11')], [S0('U13'), W('U13', 'she')], [W('U13', 'and'), E0('U13')], [S0('U15'), W('U15', 'she')], [W('U15', 'this'), E0('U15')]];
  if (avaTalk.some(([a0, b0]) => within(t, a0, b0))) { ava.lipSync = env(t); mA.talk(0.35); }
  face(ava, t < S0('U02') ? 'g_unimpressed' : t < E0('U02') + 0.3 ? 'g_annoyed' : t < S0('U04') ? 'g_skeptical' : t < S0('U05') ? 'g_unimpressed' : t < W('U05', 'and') ? 'g_deadpan'
    : t < W('U05', 'hard') ? 'g_deadpan' : t < S0('U06') ? 'g_pain' : t < S0('U07') ? 'g_curious' : t < W('U07', 'then') ? 'g_shocked' : t < S0('U08') ? 'g_sly' : t < S0('U09') ? 'g_evil'
    : t < S0('U11') ? 'g_mischief' : t < S0('U13') ? 'g_sly' : t < W('U13', 'and') - 0.06 ? 'g_evil' : evilAt(t));
  if (within(t, W('U07', 'then'), S0('U08'))) mA.lookAt(NH.clone().add(V(0, 0.4, 1.6)));   // eyes slide away, plotting
  // ------------------------------------------------ her shadow on the wall behind him (horns + tail only on the shadow)
  const shOn = sm((t - S0('U13') + 0.2) / 0.8);
  X.shadow.visible = shOn > 0.01;
  if (X.shadow.visible) {
    const cv = X.shCv, g = cv.getContext('2d'), Lt = V(-1.0, 1.0, 3.6), zw = -6.44, PX = 100;
    const pr = (P) => { const sc = (zw - Lt.z) / (P.z - Lt.z); const q = Lt.clone().add(P.clone().sub(Lt).multiplyScalar(sc)); return [(q.x + 7.9) * PX, (7.2 - q.y) * PX, sc]; };
    g.clearRect(0, 0, cv.width, cv.height); g.save(); g.filter = 'blur(4px)'; g.fillStyle = g.strokeStyle = 'rgba(18,8,30,1)'; g.lineCap = g.lineJoin = 'round';
    const J = (n) => pr(jp(ava, n)), seg = (a1, b1, r) => { const A = J(a1), B = J(b1); g.lineWidth = r * A[2] * PX * 2; g.beginPath(); g.moveTo(A[0], A[1]); g.lineTo(B[0], B[1]); g.stroke(); };
    for (const sd of ['L', 'R']) { seg('hip_' + sd, 'knee_' + sd, 0.16); seg('knee_' + sd, 'ankle_' + sd, 0.13); seg('shoulder_' + sd, 'elbow_' + sd, 0.12); seg('elbow_' + sd, 'wrist_' + sd, 0.1); }
    seg('hips', 'chest', 0.3); seg('chest', 'neck', 0.22); seg('shoulder_L', 'shoulder_R', 0.17); seg('hip_L', 'hip_R', 0.2);
    const Hc = pr(head(ava).add(V(0, -ava.p.headR * 0.05, 0))), hr = ava.p.headR * Hc[2] * PX;
    g.beginPath(); g.arc(Hc[0], Hc[1], hr * 1.05, 0, 7); g.fill();
    const nk = J('neck'); g.beginPath(); g.moveTo(Hc[0] - hr * 1.02, Hc[1]); g.quadraticCurveTo(nk[0] - hr * 1.15, nk[1] + hr * 0.6, nk[0] - hr * 0.7, nk[1] + hr * 1.3); g.lineTo(nk[0] + hr * 0.7, nk[1] + hr * 1.3); g.quadraticCurveTo(nk[0] + hr * 1.15, nk[1] + hr * 0.6, Hc[0] + hr * 1.02, Hc[1]); g.fill();   // long hair
    for (const sd of [-1, 1]) { g.beginPath(); g.moveTo(Hc[0] + sd * hr * 0.35, Hc[1] - hr * 0.8); g.quadraticCurveTo(Hc[0] + sd * hr * 0.95, Hc[1] - hr * 1.35, Hc[0] + sd * hr * 0.8, Hc[1] - hr * 2.05); g.quadraticCurveTo(Hc[0] + sd * hr * 0.55, Hc[1] - hr * 1.3, Hc[0] + sd * hr * 0.05, Hc[1] - hr * 0.95); g.closePath(); g.fill(); }   // horns
    const hp = J('hips'), wag = Math.sin(t * 3.2) * 0.25, tl = hr * 2.6;   // the tail: an S-curve with a spade tip
    const tx = hp[0] + tl * (1.1 + wag), ty = hp[1] - tl * 0.55; g.lineWidth = hr * 0.16; g.beginPath(); g.moveTo(hp[0], hp[1] + hr * 0.2); g.bezierCurveTo(hp[0] + tl * 0.6, hp[1] + tl * 0.5, hp[0] + tl * (0.5 + wag), hp[1] - tl * 0.9, tx, ty); g.stroke();
    g.beginPath(); g.moveTo(tx + hr * 0.45, ty - hr * 0.2); g.lineTo(tx - hr * 0.05, ty + hr * 0.35); g.lineTo(tx - hr * 0.25, ty - hr * 0.45); g.closePath(); g.fill();
    g.restore(); X.shTex.needsUpdate = true; X.shadow.material.opacity = 0.62 * shOn;
  }
  // ------------------------------------------------ light
  const evil = within(t, W('U07', 'then') + 0.4, S0('U09')) ? sm((t - W('U07', 'then') - 0.4) / 0.8) * (1 - sm((t - S0('U09') + 0.5) / 0.6))
    : t >= S0('U16') - 0.1 ? 1 : sh.id === 'D21' ? 0.75 : within(t, S0('U13'), S0('U16')) ? 0.4 : 0;
  light(studio, evil);

  // ------------------------------------------------ CAMERA (inside the room unless noted)
  const st = studio, mid = NH.clone().lerp(AH, 0.5);
  const fN = V(Math.sin(nate.root.rotation.y), 0, Math.cos(nate.root.rotation.y)), fA = V(Math.sin(ava.root.rotation.y), 0, Math.cos(ava.root.rotation.y));
  const axis = AH.clone().sub(NH).setY(0).normalize(), side = V(-axis.z, 0, axis.x);
  switch (sh.id) {
    case 'D1': camMove(st, V(0.6, 3.1, 5.6), V(-0.6, 2.9, 5.0), V(-6.4, 2.2, 1.6), V(-7.4, 2.3, 2.2), 40, u, { ease: sm, t }); break;   // the room; he shuffles to the door and opens it
    case 'D2': camMove(st, NH.clone().add(V(1.4, 0.1, -0.95)), NH.clone().add(V(1.2, 0.08, -0.82)), AH.clone().add(V(0, -0.5, 0)), AH.clone().add(V(0, -0.42, 0)), 34, u, { t }); break;   // over his shoulder: her, in the doorway
    case 'D3': camMove(st, AH.clone().add(V(2.0, -1.0, 0.45)), AH.clone().add(V(1.75, -0.35, 0.4)), AH.clone().add(V(0, -1.0, 0)), AH.clone().add(V(0, -0.15, 0)), 34, u, { ease: sm, t }); break;   // tilt up the hoodie to her face
    case 'D4': { const ks = sm(k / 0.14), d = V(1, 0, -0.45).normalize(); const p = AH.clone().add(d.multiplyScalar(3.8 - ks * 0.85)).add(V(0, -0.02, 0)); st.setCamera({ pos: p.toArray(), target: AH.clone().add(V(0, -0.15, 0)).toArray(), fov: 30, roll: ks * 2 }); break; }   // "Talk."
    case 'D5': camMove(st, V(-4.0, 2.6, 0.2), V(-4.3, 2.55, 0.45), mid.clone().add(V(0, -0.55, 0)), mid.clone().add(V(0, -0.5, 0)), 38, u, { t }); ui.polaroids(X.cards, t, 1 - sm((t - E0('U03') - 0.3) / 0.3)); break;   // across the doorway + polaroids
    case 'D6': case 'D12': case 'D13': mcuH(st, AH, V(1, 0, -0.45), sh.id === 'D6' ? 3.0 : 2.8, u, { ease: sh.id === 'D6' ? accel : (x) => x, push: 0.35, roll0: 0, roll1: sh.id === 'D13' ? -4 : 0, t }); break;
    case 'D7': mcuH(st, AH, V(1, 0, -0.4), 1.9, u, { ease: (x) => x, push: 0.15, t }); break;   // dead in the eye
    case 'D8': case 'D9': { const arm = jp(ava, 'elbow_L').lerp(jp(ava, 'wrist_L'), 0.5); const tight = sh.id === 'D9'; camMove(st, arm.clone().add(V(1.3, 0.5, -0.6)), arm.clone().add(V(tight ? 0.8 : 1.1, 0.35, tight ? -0.4 : -0.5)), arm, arm, 34, u, { roll0: -3, roll1: -1, shake: tight ? 0.006 : 0, t }); break; }
    case 'D10': camMove(st, NH.clone().add(V(-0.9, 0.15, -2.0)), NH.clone().add(V(-0.8, 0.12, -1.75)), NH.clone().add(V(0, -0.2, 0)), NH.clone().add(V(0, -0.15, 0)), 32, u, { t, shake: within(t, tYelp, tYelp + 0.3) ? 0.025 : 0 }); break;   // the yelp
    case 'D11': { const arm = jp(nate, 'elbow_L').lerp(jp(nate, 'wrist_L'), 0.5); camMove(st, arm.clone().add(V(-0.3, 0.45, -0.95)), arm.clone().add(V(-0.25, 0.35, -0.78)), arm, arm, 30, u, { roll0: 3, roll1: 1, t }); break; }   // MATCHED insert
    case 'D14': mcuH(st, AH, V(1, 0, -0.45), 2.8, u, { ease: ryan, push: 0.5, low: 0.3, roll0: -6, roll1: -10, t }); break;   // "Somewhere evil."
    case 'D15': case 'D17': mcuH(st, AH, (sh.id === 'D15' && t < tIn + 1.0) ? V(1, 0, -0.45) : fA.clone().add(side.clone().multiplyScalar(1.0)), 3.2, u, { low: 0.15, t }); break;   // her, coming in: slightly low, clear of him
    case 'D16': case 'D18': mcuH(st, NH.clone(), fN.clone().add(V(0, 0.32, 0)).add(side.clone().multiplyScalar(0.35)), 2.3, u, { ease: sh.id === 'D18' ? (x) => x : accel, t }); break;   // him: high angle (small)
    case 'D19': { const p = NH.clone().sub(fN.clone().multiplyScalar(1.7)).add(side.clone().multiplyScalar(0.7)).add(V(0, 0.35, 0)); camMove(st, p, p.clone().add(fN.clone().multiplyScalar(0.2)), AH.clone().add(V(0, -0.4, 0)), AH.clone().add(V(0, -0.35, 0)), 36, u, { t }); break; }   // OTS behind him
    case 'D20': camMove(st, V(0.4, 2.4, -0.7), V(0.1, 2.35, -0.9), V(-2.6, 1.85, -1.2), V(-2.6, 1.9, -1.3), 44, u, { t }); break;   // side: she closes the gap
    case 'D21': camMove(st, V(-0.6, 2.2, 1.9), V(-0.8, 2.35, 1.5), V(-2.7, 2.7, -4.6), V(-2.7, 2.95, -4.6), 48, u, { ease: sm, roll0: -2, roll1: -5, t }); break;   // behind her: her horned shadow climbs the wall over him
    case 'D22': camMove(st, AH.clone().add(V(1.4, 0.3, 0.6)), AH.clone().add(V(1.25, 0.25, 0.5)), NH.clone().add(V(0, -0.2, 0)), NH.clone().add(V(0, -0.15, 0)), 34, u, { t }); break;   // over her shoulder: his face
    case 'D23': camMove(st, AH.clone().add(V(0.5, -0.1, -3.0)), AH.clone().add(V(0.42, -0.12, -2.6)), AH.clone().add(V(0, -0.5, 0)), AH.clone().add(V(0, -0.48, 0)), 32, u, { ease: (x) => x, t }); break;   // front-on, from just over his head: her face (kept above the captions)
    case 'D24': { const ks = sm(k / 0.12); const p = AH.clone().add(V(0.5 - ks * 0.1, -0.1, -3.0 + ks * 0.4)); st.setCamera({ pos: p.toArray(), target: AH.clone().add(V(0, -0.48, 0)).toArray(), fov: 32, roll: -4 }); if (fu?.uFlash && k < 0.25) fu.uFlash.value = 0.55 * (1 - k / 0.25); break; }
  }
  let txt = ''; for (const l of TM.lines) for (const c of l.chunks) if (t >= c.start && t < c.end + 0.12) txt = c.text;
  X.cap.textContent = txt.replace(/["“”]/g, '');
  for (let w = 0; w < (a.warm || 1); w++) { set.update(t); st.render(w ? 0 : dt); }
}
