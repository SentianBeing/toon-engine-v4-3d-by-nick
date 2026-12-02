// Westbrook High rooms (classroom, cafeteria, boys' locker room, front office, campus exterior) + school props.
// Same hand-drawn style as westbrook.js. Scale: MC ≈ 3.8 units tall.
import * as THREE from 'three';
import { toonMat, toonMesh, canvasTex, inkPath, rand, resetSeed, INK } from '../toon.js';
import { mk, box, cyl, at, rep, windowArt, poster, tableBox, tiles } from './sets.js';
import { Crowd3D } from './crowd3d.js';
import { facade, lowPolyTree, bushLP, grassTufts, grandEntrance, stonePaving, hedge, benchWood, cleanEnv, lawnTex, monumentSign } from './outdoor.js';
import { ball } from '../parts.js';
import { KIDS, lockerBankTex, vinylTex, ceilingTex, corkBoard } from './westbrook.js';

const PI = Math.PI, V = (x, y, z) => new THREE.Vector3(x, y, z);
const basic = (tex, o = {}) => new THREE.MeshBasicMaterial({ map: tex, transparent: !!o.transparent, side: o.side ?? THREE.FrontSide });
const pick = (a) => a[Math.floor(rand() * a.length)];
const stripe = (ctx, w, h) => { ctx.fillStyle = '#2f6fd6'; ctx.fillRect(0, h - 40, w, 16); };

// ---------------------------------------------------------------- props
export function studentDesk(col = '#c8935a') {   // combo desk: top at 1.6, seat at 0.95 (sitter faces +z of the group)
  const g = new THREE.Group();
  g.add(at(box(1.5, 0.1, 1.0, col), 0, 1.6, 0.35)); g.add(at(box(1.1, 0.09, 1.0, '#3f6fc4'), 0, 0.95, -0.55)); g.add(at(box(1.1, 1.0, 0.09, '#3f6fc4'), 0, 1.45, -1.05));
  for (const [x, z] of [[-0.6, 0.7], [0.6, 0.7], [-0.45, -0.95], [0.45, -0.95]]) g.add(at(cyl(0.04, 0.04, z > 0 ? 1.6 : 0.95, '#8a93a6', { seg: 6, ol: 0.4 }), x, (z > 0 ? 1.6 : 0.95) / 2, z));
  return g;
}
export function milkCarton() {
  const g = new THREE.Group();
  const t = canvasTex(128, 128, (ctx, w, h) => { ctx.fillStyle = '#f4efe6'; ctx.fillRect(0, 0, w, h); ctx.fillStyle = '#7a4a2a'; ctx.fillRect(0, h * 0.45, w, h * 0.3); ctx.fillStyle = '#fff'; ctx.font = 'bold 22px Arial'; ctx.textAlign = 'center'; ctx.fillText('CHOC', w / 2, h * 0.66); });
  g.add(at(toonMesh(new THREE.BoxGeometry(0.2, 0.26, 0.2), toonMat('#ffffff', { map: t }), { outlineScale: 0.5 }), 0, 0.13, 0));
  const roof = toonMesh(new THREE.ConeGeometry(0.15, 0.1, 4), toonMat('#f4efe6'), { outlineScale: 0.5 }); roof.rotation.y = PI / 4; roof.position.y = 0.31; g.add(roof);
  return g;
}
export function tray(food = true) {
  const g = new THREE.Group(); g.add(at(box(0.95, 0.06, 0.66, '#e86a4a', { ol: 0.4 }), 0, 0.03, 0));
  if (food) { g.add(at(toonMesh(new THREE.CylinderGeometry(0.2, 0.18, 0.06, 14), toonMat('#f4f1ea'), { outlineScale: 0.4 }), -0.2, 0.09, 0)); g.add(at(ball(0.11, '#8a5a3a'), -0.2, 0.15, 0)); g.add(at(box(0.25, 0.08, 0.18, '#f2c94c', { ol: 0.4 }), 0.2, 0.1, -0.15)); }
  return g;
}
export function clipboard(names = ['Ava M.', 'Leo P.', 'Maya R.', 'Sam K.']) {
  const g = new THREE.Group(); g.add(at(box(0.6, 0.8, 0.04, '#a8784a', { ol: 0.5 }), 0, 0, 0));
  const p = new THREE.Mesh(new THREE.PlaneGeometry(0.52, 0.66), basic(canvasTex(260, 330, (ctx, w, h) => { ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, w, h); ctx.fillStyle = '#1b2142'; ctx.font = 'bold 22px Arial'; ctx.fillText('SHADOW DAY', 20, 36); ctx.font = '20px Arial'; names.forEach((n, i) => { ctx.fillText(n, 24, 80 + i * 40); inkPath(ctx, [[20, 88 + i * 40], [w - 20, 88 + i * 40]], { width: 1.5, color: '#9fb4d8' }); }); })));
  p.position.z = 0.025; g.add(p); g.add(at(box(0.25, 0.08, 0.06, '#cfd6e2', { ol: 0.4 }), 0, 0.38, 0.02)); return g;
}
function daylightWall(len, h, { windows = 3, seed = 2, draw } = {}) {
  return canvasTex(Math.min(4096, Math.round(len * 96)), Math.round(h * 96), (ctx, w, hh) => { resetSeed(seed); ctx.fillStyle = '#f3ecd8'; ctx.fillRect(0, 0, w, hh);
    for (let i = 0; i < windows; i++) { const x = w * (0.06 + i * (0.9 / windows)), ww = w * (0.7 / windows); windowArt(ctx, x, hh * 0.2, ww, hh * 0.5, ['#7ab8ee', '#d8eefc'], { frame: '#e8e2d2', extra: (c) => { c.fillStyle = '#6aa85a'; c.beginPath(); c.arc(x + ww * 0.3, hh * 0.7, ww * 0.25, 0, 7); c.fill(); } }); }
    stripe(ctx, w, hh); draw && draw(ctx, w, hh); });
}
function addRoom(S, W, D, H, { floor, back, front, left, right, ceil = true }) {
  const f = new THREE.Mesh(new THREE.PlaneGeometry(W, D), basic(floor)); f.rotation.x = -PI / 2; S.root.add(f);
  const wall = (tex, w, x, z, ry) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, H), basic(tex)); m.position.set(x, H / 2, z); m.rotation.y = ry; S.root.add(m); return m; };
  S.walls = { back: wall(back, W, 0, -D / 2, 0), front: wall(front || back, W, 0, D / 2, PI), left: wall(left, D, -W / 2, 0, PI / 2), right: wall(right || left, D, W / 2, 0, -PI / 2) };
  if (ceil) { const c = new THREE.Mesh(new THREE.PlaneGeometry(W, D), basic(rep(ceilingTex(), W / 4, D / 4))); c.rotation.x = PI / 2; c.position.y = H; S.root.add(c);
    for (let x = -W / 2 + 4; x < W / 2 - 2; x += 7) for (let z = -D / 2 + 3; z < D / 2 - 2; z += 6) { const lp = new THREE.Mesh(new THREE.PlaneGeometry(2.4, 1.0), new THREE.MeshBasicMaterial({ color: '#fffef6' })); lp.rotation.x = PI / 2; lp.position.set(x, H - 0.02, z); S.root.add(lp); } }
}

// ================================================================= CLASSROOM (chair kicks)
export function buildWBClassroom(ox) {
  const S = mk('wbClass', ox); S.bg.set('#f3ecd8');
  const W = 20, D = 18, H = 7.2;
  const board = canvasTex(2048, 740, (ctx, w, h) => { ctx.fillStyle = '#f3ecd8'; ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = '#ffffff'; ctx.fillRect(w * 0.2, h * 0.16, w * 0.6, h * 0.48); inkPath(ctx, [[w * 0.2, h * 0.16], [w * 0.8, h * 0.16], [w * 0.8, h * 0.64], [w * 0.2, h * 0.64]], { width: 10, color: '#8a93a6', close: true });
    ctx.fillStyle = '#2a3a8a'; ctx.font = 'bold 54px Arial'; ctx.fillText('BIO 210 - Group Presentations', w * 0.24, h * 0.27); ctx.font = '40px Arial'; ['Cell Transport & Membranes', '- 10 min per group', '- peer grading today'].forEach((l, i) => ctx.fillText(l, w * 0.25, h * 0.37 + i * 56));
    ctx.fillStyle = '#d0402e'; ctx.font = 'bold 44px Arial'; ctx.fillText('NO PHONES!', w * 0.6, h * 0.58);
    const cx = w * 0.88, cy = h * 0.2; ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(cx, cy, 46, 0, 7); ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 7; ctx.stroke(); inkPath(ctx, [[cx, cy], [cx, cy - 32]], { width: 5, color: INK }); inkPath(ctx, [[cx, cy], [cx + 22, cy + 8]], { width: 5, color: INK });
    poster(ctx, w * 0.04, h * 0.18, w * 0.11, h * 0.36, '#3f7fd6', 'OFFICE\nHOURS', { size: 34, sub: 'Tue 2-4' });
    stripe(ctx, w, h); });
  const side = daylightWall(D, H, { windows: 3, seed: 3 });
  const back = canvasTex(2048, 740, (ctx, w, h) => { ctx.fillStyle = '#f3ecd8'; ctx.fillRect(0, 0, w, h);
    for (let i = 0; i < 12; i++) { const x = w * 0.05 + i * w * 0.075; ctx.fillStyle = ['#e86aa0', '#f2c94c', '#43a85a', '#3f7fd6'][i % 4]; ctx.fillRect(x, h * 0.62, w * 0.065, h * 0.25); inkPath(ctx, [[x, h * 0.62], [x + w * 0.065, h * 0.62], [x + w * 0.065, h * 0.87], [x, h * 0.87]], { width: 4, color: INK, close: true }); }
    poster(ctx, w * 0.3, h * 0.15, w * 0.4, h * 0.3, '#f4f1ea', 'WESTBROOK UNIVERSITY', { color: '#1b2142', size: 50 }); stripe(ctx, w, h); });
  const doorWall = canvasTex(2048, 740, (ctx, w, h) => { ctx.fillStyle = '#f3ecd8'; ctx.fillRect(0, 0, w, h); ctx.fillStyle = '#b88352'; ctx.fillRect(w * 0.7, h * 0.22, w * 0.13, h * 0.78); inkPath(ctx, [[w * 0.7, h * 0.22], [w * 0.83, h * 0.22], [w * 0.83, h], [w * 0.7, h]], { width: 8, color: INK, close: true }); ctx.fillStyle = '#bcd8ee'; ctx.fillRect(w * 0.72, h * 0.3, w * 0.03, h * 0.25);
    poster(ctx, w * 0.1, h * 0.2, w * 0.14, h * 0.3, '#43a85a', 'READ!', { size: 40 }); poster(ctx, w * 0.35, h * 0.24, w * 0.14, h * 0.28, '#f28a2e', 'LAB\nSAFETY', { size: 30 }); stripe(ctx, w, h); });
  addRoom(S, W, D, H, { floor: rep(vinylTex(), 2.5, 2.2), back: board, front: back, left: side, right: doorWall });
  S.root.add(at(box(4, 1.7, 1.8, '#a8784a'), -5, 0.85, -6.5)); S.root.add(at(box(0.9, 0.7, 0.6, '#3a3e4a', { ol: 0.5 }), -5.6, 2.05, -6.6));
  // student desks: 4 rows x 4 cols, sitters face -z (the board)
  S.seats = {}; const people = []; resetSeed(71);
  for (let r = 0; r < 4; r++) for (let c = 0; c < 4; c++) {
    const x = -6 + c * 4, z = -2.5 + r * 3.4; const d = studentDesk(); d.position.set(x, 0, z); d.rotation.y = PI; S.root.add(d);
    const key = `r${r}c${c}`; S.mark(key, x, z + 0.55, PI);
    if (!['r1c1', 'r2c1', 'r1c2'].includes(key) && rand() < 0.85) people.push({ key, x, z: z + 0.55, variant: pick(KIDS), facing: 0, expr: 'neutral' });   // Crowd3D facing = rotY + PI
  }
  S.mark('mcSeat', -2, -2.5 + 3.4 + 0.55, PI); S.mark('kicker', -2, -2.5 + 6.8 + 0.55, PI); S.mark('jackieSeat', 2, -2.5 + 3.4 + 0.55, PI); S.mark('teacher', -3, -6.8, 0);
  S.crowd = new Crowd3D(people, { posture: 'sit', seatY: 0.95, seed: 72 }); S.root.add(S.crowd.group); S.crowds.push(S.crowd);
  return S;
}

// ================================================================= CAFETERIA
export function buildWBCafeteria(ox, { skip = null, noTray = null, banner = 'WOLVES WRESTLING' } = {}) {   // skip(ti, side, k): leave that seat empty (real cast sits there); noTray(ti, side)
  const S = mk('wbCafe', ox); S.bg.set('#f3ecd8');
  const W = 30, D = 24, H = 8;
  const back = canvasTex(3072, 820, (ctx, w, h) => { ctx.fillStyle = '#f3ecd8'; ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = '#c9ced8'; ctx.fillRect(w * 0.2, h * 0.42, w * 0.6, h * 0.58); inkPath(ctx, [[w * 0.2, h * 0.42], [w * 0.8, h * 0.42], [w * 0.8, h], [w * 0.2, h]], { width: 8, color: INK, close: true });
    ctx.fillStyle = '#1b2142'; ctx.fillRect(w * 0.36, h * 0.08, w * 0.28, h * 0.26); ctx.fillStyle = '#f4f1ea'; ctx.font = 'bold 56px Arial'; ctx.textAlign = 'center'; ctx.fillText('TODAY’S MENU', w * 0.5, h * 0.16); ctx.font = '40px Arial'; ctx.fillText('mystery meat  -  tater tots', w * 0.5, h * 0.23); ctx.fillText('chocolate milk  $1', w * 0.5, h * 0.29);
    poster(ctx, w * 0.04, h * 0.12, w * 0.12, h * 0.3, '#43a85a', 'EAT\nGREEN', { size: 46 }); poster(ctx, w * 0.84, h * 0.12, w * 0.12, h * 0.3, '#f2c94c', 'NO\nFOOD\nFIGHTS', { size: 40, color: '#1b2142' }); stripe(ctx, w, h); });
  const front = canvasTex(3072, 820, (ctx, w, h) => { ctx.fillStyle = '#f3ecd8'; ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = '#c8302a'; ctx.fillRect(w * 0.08, h * 0.1, w * 0.36, h * 0.24); inkPath(ctx, [[w * 0.08, h * 0.1], [w * 0.44, h * 0.1], [w * 0.44, h * 0.34], [w * 0.08, h * 0.34]], { width: 8, color: INK, close: true });
    ctx.fillStyle = '#f4f1ea'; ctx.font = 'bold 80px Arial Black, Arial'; ctx.textAlign = 'center'; let fs = 80; ctx.font = `bold ${fs}px Arial Black, Arial`; while (ctx.measureText(banner).width > w * 0.33 && fs > 20) { fs -= 2; ctx.font = `bold ${fs}px Arial Black, Arial`; } ctx.fillText(banner, w * 0.26, h * 0.22 + fs * 0.35);   // fit inside the banner
    ctx.fillStyle = '#b88352'; ctx.fillRect(w * 0.62, h * 0.3, w * 0.24, h * 0.7); inkPath(ctx, [[w * 0.62, h * 0.3], [w * 0.86, h * 0.3], [w * 0.86, h], [w * 0.62, h]], { width: 8, color: INK, close: true }); inkPath(ctx, [[w * 0.74, h * 0.3], [w * 0.74, h]], { width: 6, color: INK });
    stripe(ctx, w, h); });
  const side = daylightWall(D, H, { windows: 4, seed: 6 });
  addRoom(S, W, D, H, { floor: rep(vinylTex(), 4, 3), back, front, left: side, right: side });
  S.root.add(at(box(17, 2.0, 1.6, '#c9ced8'), 0, 1.0, -10.6)); S.root.add(at(box(17.2, 0.1, 1.8, '#9aa3b4', { ol: 0.5 }), 0, 2.05, -10.6));
  const glass = new THREE.Mesh(new THREE.BoxGeometry(17, 0.9, 0.06), new THREE.MeshBasicMaterial({ color: '#cfe8ff', transparent: true, opacity: 0.3 })); glass.position.set(0, 2.65, -10.0); S.root.add(glass);
  for (let x = -7; x <= 7; x += 2.2) S.root.add(at(box(1.6, 0.2, 0.9, ['#f2c94c', '#8a5a3a', '#43a85a', '#e86a4a'][Math.abs(Math.round(x)) % 4], { ol: 0.4 }), x, 2.15, -10.6));
  // long tables: 3 x 3, benches (seat 0.95), top 1.75. Table 4 (centre) = MC's table, table 8 (front right) = wrestling table (red benches)
  const people = []; resetSeed(81); S.tables = [];
  const T = [[-9, -4], [0, -4], [9, -4], [-9, 3], [0, 3], [9, 3], [-9, 9], [0, 9], [9, 9]];
  const WREST = 6;
  T.forEach(([tx, tz], ti) => {
    const tb = tableBox(7, 2.2, 1.75, '#e8e8ec', '#8a8f9a'); tb.position.set(tx, 0, tz); S.root.add(tb);
    for (const side of [-1, 1]) S.root.add(at(box(7, 0.16, 0.9, ti === WREST ? '#c8302a' : '#3f7fd6'), tx, 0.88, tz + side * 1.65));
    for (let k = -2; k <= 2; k++) for (const side of [-1, 1]) {
      const key = `t${ti}_${k}_${side}`; S.mark(key, tx + k * 1.35, tz + side * 1.65, side > 0 ? PI : 0);
      if (ti === 4 && side === -1 && Math.abs(k) <= 1) continue;
      if (skip && skip(ti, side, k)) continue;
      if (ti !== WREST && rand() < 0.5) continue;
      people.push({ key, x: tx + k * 1.35, z: tz + side * 1.65, variant: ti === WREST ? pick(['kidHoodM', 'kidTeeM']) : pick(KIDS), facing: side > 0 ? 0 : PI, expr: rand() < 0.6 ? 'smile' : 'neutral', top: ti === WREST ? '#c8302a' : undefined });
    }
    for (let k = -2; k <= 2; k += 2) for (const side of [-1, 1]) { if (ti === 4 && side === -1) continue; if (noTray && noTray(ti, side)) continue; const tr = tray(); tr.position.set(tx + k * 1.35, 1.76, tz + side * 0.55); S.root.add(tr); }
    S.tables.push(V(ox + tx, 1.75, tz));
  });
  S.mark('mcSeat', 0, 3 - 1.65, 0); S.mark('jackieSeat', 1.35, 3 - 1.65, 0); S.mark('jakeSeat', -1.35, 3 - 1.65, 0);
  S.mark('mcTray', 0, 3 - 0.55, 0); S.mark('jackieTray', 1.35, 3 - 0.55, 0);
  S.mark('seniorStand', 2.0, 3 - 2.9, 0); S.mark('wrestlingTable', -9, 9, 0); S.mark('entrance', -12, 10, PI * 0.8);
  S.crowd = new Crowd3D(people, { posture: 'sit', seatY: 0.95, seed: 82 }); S.root.add(S.crowd.group); S.crowds.push(S.crowd);
  return S;
}

// ================================================================= BOYS' LOCKER ROOM
export function buildWBLockerRoom(ox) {
  const S = mk('wbLocker', ox); S.bg.set('#dfe6ea');
  const W = 14, D = 14, H = 7;
  const tileWall = (draw) => canvasTex(2048, 1024, (ctx, w, h) => { ctx.fillStyle = '#e6eef0'; ctx.fillRect(0, 0, w, h); ctx.strokeStyle = 'rgba(120,150,160,0.5)'; ctx.lineWidth = 3;
    for (let x = 0; x < w; x += 48) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, h); ctx.stroke(); } for (let y = 0; y < h; y += 48) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(w, y); ctx.stroke(); }
    ctx.fillStyle = '#c8302a'; ctx.fillRect(0, h * 0.45, w, 30); draw && draw(ctx, w, h); });
  const back = tileWall((ctx, w, h) => { ctx.fillStyle = '#c8302a'; ctx.font = 'bold 120px Arial Black, Arial'; ctx.textAlign = 'center'; ctx.fillText('WOLVES', w / 2, h * 0.3);
    for (let i = 0; i < 4; i++) { const x = w * (0.12 + i * 0.2); ctx.fillStyle = '#c9d4d8'; ctx.fillRect(x, h * 0.55, w * 0.12, h * 0.45); inkPath(ctx, [[x, h * 0.55], [x + w * 0.12, h * 0.55], [x + w * 0.12, h], [x, h]], { width: 6, color: INK, close: true }); ctx.fillStyle = '#9aa3b4'; ctx.beginPath(); ctx.arc(x + w * 0.06, h * 0.6, 14, 0, 7); ctx.fill(); } });
  const mirrorWall = tileWall((ctx, w, h) => { ctx.fillStyle = '#cfe2ee'; ctx.fillRect(w * 0.2, h * 0.08, w * 0.6, h * 0.32); inkPath(ctx, [[w * 0.2, h * 0.08], [w * 0.8, h * 0.08], [w * 0.8, h * 0.4], [w * 0.2, h * 0.4]], { width: 8, color: INK, close: true }); ctx.strokeStyle = 'rgba(255,255,255,0.8)'; ctx.lineWidth = 12; ctx.beginPath(); ctx.moveTo(w * 0.3, h * 0.36); ctx.lineTo(w * 0.4, h * 0.12); ctx.stroke(); });
  const doorWall = tileWall((ctx, w, h) => { ctx.fillStyle = '#9aa3b4'; ctx.fillRect(w * 0.4, h * 0.3, w * 0.2, h * 0.7); inkPath(ctx, [[w * 0.4, h * 0.3], [w * 0.6, h * 0.3], [w * 0.6, h], [w * 0.4, h]], { width: 8, color: INK, close: true }); ctx.fillStyle = '#cfd6e2'; ctx.fillRect(w * 0.42, h * 0.62, w * 0.16, 16); });
  const floor = rep(canvasTex(256, 256, (ctx, w, h) => { ctx.fillStyle = '#b9c4c8'; ctx.fillRect(0, 0, w, h); ctx.strokeStyle = 'rgba(80,100,110,0.4)'; ctx.lineWidth = 2; for (let i = 0; i <= 8; i++) { ctx.beginPath(); ctx.moveTo(i * 32, 0); ctx.lineTo(i * 32, h); ctx.moveTo(0, i * 32); ctx.lineTo(w, i * 32); ctx.stroke(); } }), 6, 6);
  addRoom(S, W, D, H, { floor, back, front: doorWall, left: mirrorWall, right: mirrorWall });
  const GREY = { blue: '#7a8a98', dark: '#5f6e7c', line: '#2a323c', vent: '#4a5664', metal: '#d8dde4' };
  for (const s of [-1, 1]) { const n = 12, len = n * 0.85; const mats = Array(6).fill(toonMat(GREY.dark)); mats[s < 0 ? 0 : 1] = basic(lockerBankTex(n, { seed: 30 + s, numbers: 1, stickers: false, pal: GREY }));
    const b = toonMesh(new THREE.BoxGeometry(1.0, 3.85, len), mats, { outlineScale: 0.9 }); b.position.set(s * (W / 2 - 0.5), 0.26 + 1.925, 0.5); S.root.add(b); S.root.add(at(box(1.0, 0.26, len, '#3a424c', { ol: 0.6 }), s * (W / 2 - 0.5), 0.13, 0.5)); }
  for (const z of [-1.5, 2.5]) { S.root.add(at(box(6, 0.2, 0.9, '#c99a62'), 0, 0.95, z)); for (const x of [-2.5, 2.5]) S.root.add(at(box(0.2, 0.95, 0.5, '#7a8a98', { ol: 0.5 }), x, 0.47, z)); }
  const towel = box(1.2, 0.08, 0.7, '#f4f1ea', { ol: 0.5 }); towel.position.set(-1.8, 1.1, -1.5); towel.rotation.y = 0.3; S.root.add(towel);
  S.mark('door', 0, D / 2 - 1.2, PI); S.mark('jake', -0.8, 0.5, 0.3); S.mark('mc', 1.2, 4.6, PI + 0.3);
  return S;
}

// ================================================================= FRONT OFFICE
export function buildWBOffice(ox) {
  const S = mk('wbOffice', ox); S.bg.set('#f3ecd8');
  const W = 14, D = 11, H = 7;
  const back = canvasTex(2048, 1024, (ctx, w, h) => { ctx.fillStyle = '#e8eef4'; ctx.fillRect(0, 0, w, h); ctx.fillStyle = '#1b2142'; ctx.font = 'bold 90px Arial'; ctx.textAlign = 'center'; ctx.fillText('MAIN OFFICE', w / 2, h * 0.18);
    for (let i = 0; i < 4; i++) { const x = w * (0.08 + i * 0.12); ctx.fillStyle = '#a8b4c4'; ctx.fillRect(x, h * 0.3, w * 0.1, h * 0.6); inkPath(ctx, [[x, h * 0.3], [x + w * 0.1, h * 0.3], [x + w * 0.1, h * 0.9], [x, h * 0.9]], { width: 5, color: INK, close: true }); for (let k = 0; k < 4; k++) { ctx.fillStyle = '#cfd6e2'; ctx.fillRect(x + w * 0.02, h * (0.38 + k * 0.13), w * 0.06, 10); } }
    corkBoard(ctx, w * 0.6, h * 0.3, w * 0.32, h * 0.32); stripe(ctx, w, h); });
  const side = daylightWall(D, H, { windows: 2, seed: 9 });
  addRoom(S, W, D, H, { floor: rep(vinylTex(), 2, 2), back, left: side, right: side });
  S.root.add(at(box(9, 2.2, 1.4, '#a8784a'), 0, 1.1, -0.5)); S.root.add(at(box(9.2, 0.14, 1.6, '#e8e2d2', { ol: 0.6 }), 0, 2.27, -0.5));
  const cb = clipboard(); cb.rotation.x = -PI / 2 + 0.15; cb.position.set(1.0, 2.38, -0.4); S.root.add(cb); S.clipboard = cb;
  S.root.add(at(cyl(0.18, 0.2, 0.12, '#cfd6e2', { seg: 14, ol: 0.5 }), -2.5, 2.4, -0.4)); S.root.add(at(ball(0.08, '#cfd6e2'), -2.5, 2.5, -0.4));
  S.root.add(at(box(1.6, 1.0, 0.2, '#2a2e3a', { ol: 0.6 }), -3.5, 2.85, -0.9));
  S.mark('brooke', 0.9, 1.3, PI); S.mark('secretary', -2, -2.6, 0);
  return S;
}

// ================================================================= CAMPUS EXTERIOR
export function buildWBCampus(ox, { school = 'WESTBROOK HIGH', motto = 'HOME OF THE WOLVES', hq = false } = {}) {   // hq: outdoor kit (real sky set by the scene, lit grass with shadows, faceted trees, tufts, 3D facades)
  const S = mk('wbCampus', ox); S.bg.set('#9cc8ee');
  const sky = canvasTex(2048, 512, (ctx, w, h) => { const g = ctx.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#6aa8e6'); g.addColorStop(1, '#d8eefc'); ctx.fillStyle = g; ctx.fillRect(0, 0, w, h); resetSeed(3);
    ctx.fillStyle = 'rgba(255,255,255,0.9)'; for (let i = 0; i < 9; i++) { const x = rand() * w, y = h * (0.15 + rand() * 0.35); for (let k = 0; k < 4; k++) { ctx.beginPath(); ctx.ellipse(x + k * 40, y - (k % 2) * 16, 60, 26, 0, 0, 7); ctx.fill(); } }
    ctx.fillStyle = '#7aaa6a'; for (let x = 0; x < w; x += 70) { ctx.beginPath(); ctx.arc(x, h * 0.95, 60 + (x * 7) % 40, 0, 7); ctx.fill(); } });
  const dome = new THREE.Mesh(new THREE.CylinderGeometry(120, 120, 60, 48, 1, true), new THREE.MeshBasicMaterial({ map: sky, side: THREE.BackSide })); dome.position.y = 22; if (!hq) S.root.add(dome);
  const grass = rep(canvasTex(256, 256, (ctx, w, h) => { resetSeed(8); ctx.fillStyle = '#7ab86a'; ctx.fillRect(0, 0, w, h); for (let i = 0; i < 120; i++) { const x = rand() * w, y = rand() * h; inkPath(ctx, [[x, y], [x + 3, y - 10]], { width: 2, color: 'rgba(60,110,50,0.6)' }); } }), 30, 30);
  const g0 = new THREE.Mesh(new THREE.PlaneGeometry(240, 240), hq ? toonMat('#ffffff', { map: lawnTex(), soft: true }) : basic(grass)); g0.rotation.x = -PI / 2; S.root.add(g0);
  const walk = new THREE.Mesh(new THREE.PlaneGeometry(10, 60), basic(rep(tiles(512, 512, '#d8d2c2', '#c9c2b2', 4), 2, 12))); walk.rotation.x = -PI / 2; walk.position.set(0, 0.02, 18); if (!hq) S.root.add(walk);
  const brick = canvasTex(4096, 1024, (ctx, w, h) => { ctx.fillStyle = '#b8533a'; ctx.fillRect(0, 0, w, h); ctx.strokeStyle = 'rgba(90,40,30,0.5)'; ctx.lineWidth = 3;
    for (let y = 0; y < h; y += 24) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(w, y); ctx.stroke(); for (let x = ((y / 24) % 2) * 30; x < w; x += 60) { ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x, y + 24); ctx.stroke(); } }
    for (let r = 0; r < 2; r++) for (let i = 0; i < 14; i++) { if (i >= 6 && i <= 7) continue; windowArt(ctx, w * (0.03 + i * 0.07), h * (0.12 + r * 0.42), w * 0.045, h * 0.28, ['#9fd0f2', '#e8f6ff'], { frame: '#f4f1ea' }); }
    ctx.fillStyle = '#f4f1ea'; ctx.fillRect(0, h * 0.03, w, 26); });
  const fac = new THREE.Mesh(new THREE.PlaneGeometry(90, 22), basic(brick)); fac.position.set(0, 11, -14); if (!hq) S.root.add(fac);
  if (!hq) { S.root.add(at(box(14, 12, 2, '#f4f1ea'), 0, 6, -13)); S.root.add(at(box(15, 1.2, 3, '#e8e2d2'), 0, 12.4, -12.6)); }
  const sign = canvasTex(1024, 160, (ctx, w, h) => { ctx.fillStyle = '#f4f1ea'; ctx.fillRect(0, 0, w, h); ctx.fillStyle = '#1b2142'; ctx.font = 'bold 96px Georgia, serif'; ctx.textAlign = 'center'; ctx.font = (school.length > 15 ? 'bold 80px' : 'bold 96px') + ' Georgia, serif'; ctx.fillText(school, w / 2, h * 0.75); });
  if (!hq) { const sp = new THREE.Mesh(new THREE.PlaneGeometry(12, 1.9), basic(sign)); sp.position.set(0, 10.4, -11.95); S.root.add(sp); }
  if (!hq) { for (const x of [-2.6, 2.6]) { const d = new THREE.Mesh(new THREE.PlaneGeometry(2.4, 5.4), basic(canvasTex(128, 256, (ctx, w, h) => { ctx.fillStyle = '#2a5fbf'; ctx.fillRect(0, 0, w, h); ctx.fillStyle = '#bcd8ee'; ctx.fillRect(16, 20, w - 32, h * 0.45); inkPath(ctx, [[2, 2], [w - 2, 2], [w - 2, h - 2], [2, h - 2]], { width: 6, color: INK, close: true }); }))); d.position.set(x, 2.7 + 1.6, -11.95); S.root.add(d); } }
  if (!hq) { for (let i = 0; i < 4; i++) S.root.add(at(box(12 - i * 0.6, 0.4, 4 - i * 0.9, '#d8d2c2', { ol: 0.6 }), 0, 0.2 + i * 0.4, -10.2 - i * 0.45)); }
  if (!hq) { for (const x of [-6.5, 6.5]) S.root.add(at(cyl(0.45, 0.5, 11, '#f4f1ea', { seg: 16 }), x, 5.5, -11.4)); }
  const ms = new THREE.Group(); ms.position.set(-9, 0, 6); ms.rotation.y = 0.5; if (!hq) S.root.add(ms);   // hq: the sign sits off to the side, not in front of the entrance
  ms.add(at(box(7, 2.4, 0.9, '#8a5a42'), 0, 1.2, 0));
  const mt = new THREE.Mesh(new THREE.PlaneGeometry(6.4, 1.8), basic(canvasTex(1024, 288, (ctx, w, h) => { ctx.fillStyle = '#1b2142'; ctx.fillRect(0, 0, w, h); ctx.fillStyle = '#f2c94c'; ctx.font = 'bold 84px Georgia, serif'; ctx.textAlign = 'center'; ctx.fillText('WESTBROOK', w / 2, h * 0.45); ctx.fillStyle = '#f4f1ea'; ctx.font = 'bold 54px Arial'; ctx.fillText(motto, w / 2, h * 0.82); }))); mt.position.set(0, 1.3, 0.46); ms.add(mt);
  S.root.add(at(cyl(0.12, 0.14, 16, '#cfd6e2', { seg: 8 }), 9, 8, 2));
  const flag = new THREE.Mesh(new THREE.PlaneGeometry(3, 1.9), basic(canvasTex(300, 190, (ctx, w, h) => { for (let i = 0; i < 7; i++) { ctx.fillStyle = i % 2 ? '#f4f1ea' : '#c8302a'; ctx.fillRect(0, i * h / 7, w, h / 7); } ctx.fillStyle = '#2a3a7a'; ctx.fillRect(0, 0, w * 0.42, h * 0.55); }), { side: THREE.DoubleSide }));
  flag.position.set(10.55, 14.8, 2); S.root.add(flag); S.anims.push((t) => { flag.rotation.y = Math.sin(t * 2) * 0.12; });
  if (hq) { flag.material = basic(canvasTex(300, 190, (ctx, w, h) => { ctx.fillStyle = '#1b2142'; ctx.fillRect(0, 0, w, h); ctx.fillStyle = '#f2c94c'; ctx.fillRect(0, h - 22, w, 10); ctx.font = 'bold 110px Georgia, serif'; ctx.textAlign = 'center'; ctx.fillText('W', w / 2, h * 0.68); }), { side: THREE.DoubleSide }); }   // university flag
  if (!hq) for (const [x, z, h] of [[-22, -6, 9], [-16, 2, 7], [18, -5, 9], [24, 4, 8], [-28, 10, 8], [30, 12, 7]]) { const tr = new THREE.Group(); tr.position.set(x, 0, z); tr.add(at(cyl(0.35, 0.45, h * 0.5, '#7a5232', { seg: 10 }), 0, h * 0.25, 0)); const l = toonMesh(new THREE.IcosahedronGeometry(h * 0.38, 1), toonMat('#5aa05a')); l.position.y = h * 0.68; tr.add(l); S.root.add(tr); }
  if (hq) {
    for (const sx of [-1, 1]) { const f = facade({ w: 36, h: 20, floors: 3, cols: 7, wall: '#c8473a', trim: '#f4ecd2', seed: 4 + sx, lit: 0.28 }); f.position.set(sx * 25.5, 0, -14.2); S.root.add(f); }
    const back = facade({ w: 120, h: 26, floors: 4, cols: 26, wall: '#a8604a', trim: '#e8e2d2', seed: 9 }); back.position.set(0, 0, -40); S.root.add(back);
    const sign = monumentSign({ name: 'WESTBROOK', sub: 'UNIVERSITY', motto: motto }); sign.position.set(-8.4, 0, 9.5); sign.rotation.y = 0.42; S.root.add(sign);   // at the head of the walk, angled to greet whoever walks in
    const ge = grandEntrance({ name: school, motto, stone: '#efe6b8', trim: '#f6f0d4', cols: 4, pediment: false, banner: '#1b2a6a' }); ge.position.set(0, 0, -13.6); ge.traverse((o) => { if (o.isMesh) o.userData.forceCast = true; }); S.root.add(ge);   // columns throw real sun shadows
    resetSeed(77);
    for (const [x, z, h, r] of [[-16, -4, 9, 2.8], [-23, 3, 10, 3.2], [16, -4, 9, 2.8], [23, 3, 10, 3.2], [-30, 12, 8, 2.6], [31, 13, 9, 3.0], [-17, 21, 7, 2.4], [13, 18, 8, 2.6], [-40, -6, 11, 3.4], [40, -6, 11, 3.4], [-26, 26, 9, 3], [27, 28, 9, 3]]) {
      const t = lowPolyTree({ h, r, seed: Math.round(x * 3 + z) }); t.position.set(x, 0, z); t.rotation.y = rand() * 6; S.root.add(t); S.anims.push((tt) => { t.crown.rotation.z = Math.sin(tt * 0.8 + t.userData.sway) * 0.02; });
    }
    for (let i = 0; i < 16; i++) { const sx = i % 2 ? 1 : -1, b = bushLP({ r: 0.8 + rand() * 0.5, seed: 30 + i }); b.position.set(sx * (8.5 + (i >> 1) * 4.2), 0, -12.6 + rand() * 0.6); S.root.add(b); }
    for (let i = 0; i < 8; i++) { const b = bushLP({ r: 0.7 + rand() * 0.4, seed: 60 + i }); b.position.set((i % 2 ? 1 : -1) * (6.2 + rand() * 0.6), 0, 2 + i * 3.2); S.root.add(b); }
    // clean pale stone: the plaza before the steps + the long walk, with light curbs
    const plaza = stonePaving(34, 12, { slab: 1.7 }); plaza.position.set(0, 0.03, -5.0); S.root.add(plaza);
    const walk2 = stonePaving(9.6, 52, { slab: 1.6, seed: 7 }); walk2.position.set(0, 0.03, 25); S.root.add(walk2);
    for (const [x, z, w2, l2] of [[-17.1, -5, 0.3, 12], [17.1, -5, 0.3, 12], [-4.95, 25, 0.3, 52], [4.95, 25, 0.3, 52]]) S.root.add(at(box(w2, 0.14, l2, '#d4ccbc', { ol: 0.4 }), x, 0.07, z));
    // hedges + planting beds along the building, benches on the plaza
    for (const sx of [-1, 1]) { const hg = hedge(26, { seed: 3 + sx }); hg.position.set(sx * 26, 0, -12.9); S.root.add(hg);
      const bed = at(box(26, 0.25, 1.2, '#6a4a32', { ol: 0.4 }), sx * 26, 0.12, -11.9); S.root.add(bed);
      for (let i = 0; i < 22; i++) { const f = new THREE.Mesh(new THREE.SphereGeometry(0.16, 8, 6), toonMat(['#f2c94c', '#e86aa0', '#ffffff', '#9a6ad0'][i % 4])); f.position.set(sx * (14 + i * 1.1), 0.42, -11.9 + Math.sin(i * 2.3) * 0.35); S.root.add(f); } }
    for (const [x, z, r] of [[-12, -3.5, 0], [12, -3.5, 0], [-7.2, 9, PI / 2], [7.2, 15, -PI / 2]]) { const b = benchWood(); b.position.set(x, 0, z); b.rotation.y = r; b.traverse((o) => { if (o.isMesh) o.userData.forceCast = true; }); S.root.add(b); }
    S.root.add(grassTufts([[-60, 1.5, -5.4, 60], [5.4, 1.5, 60, 60], [-60, -12, -17.5, 1.5], [17.5, -12, 60, 1.5]], { count: 9000, seed: 8 }));
    for (const z of [2, 12, 22]) for (const sx of [-1, 1]) { const lp = new THREE.Group(); lp.position.set(sx * 5.6, 0, z); S.root.add(lp); lp.userData.cast = true; lp.add(at(cyl(0.08, 0.12, 4.2, '#2a2e3a', { seg: 8 }), 0, 2.1, 0)); const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.28, 14, 10), new THREE.MeshBasicMaterial({ color: '#fff4d8' })); bulb.position.y = 4.35; lp.add(bulb); }
  }
  S.mark('steps', 0, -6, PI); S.mark('walk', 0, 4, PI); S.mark('sign', -8, 9, PI * 0.8);
  if (hq) cleanEnv(S.root);   // scenery without outlines (only characters are inked, like the reference)
  return S;
}
