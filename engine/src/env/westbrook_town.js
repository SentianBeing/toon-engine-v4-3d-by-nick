// Town sets for the bully episode: MC's porch / kitchen / bedroom, the thrift store, the school bus interior,
// Jake's apartment kitchen and the walk home at sunset. Same hand-drawn-on-3D style; MC ≈ 3.8 units tall.
import * as THREE from 'three';
import { toonMat, toonMesh, canvasTex, inkPath, rand, resetSeed, INK } from '../toon.js';
import { mk, box, cyl, at, rep, windowArt, poster, tableBox, glowSprite, chair } from './sets.js';
import { ball } from '../parts.js';
import { ceilingTex } from './westbrook.js';

const PI = Math.PI;
const basic = (tex, o = {}) => new THREE.MeshBasicMaterial({ map: tex, transparent: !!o.transparent, side: o.side ?? THREE.FrontSide });
const rectInk = (ctx, x, y, w, h, wd = 6) => inkPath(ctx, [[x, y], [x + w, y], [x + w, y + h], [x, y + h]], { width: wd, color: INK, close: true });
function room(S, W, D, H, { floor, back, front, left, right, ceil = '#f4f0e6' }) {
  const f = new THREE.Mesh(new THREE.PlaneGeometry(W, D), basic(floor)); f.rotation.x = -PI / 2; S.root.add(f);
  const wall = (tex, w, x, z, ry) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, H), basic(tex)); m.position.set(x, H / 2, z); m.rotation.y = ry; S.root.add(m); return m; };
  S.walls = { back: wall(back, W, 0, -D / 2, 0), front: wall(front || back, W, 0, D / 2, PI), left: wall(left, D, -W / 2, 0, PI / 2), right: wall(right || left, D, W / 2, 0, -PI / 2) };
  if (ceil) { const c = new THREE.Mesh(new THREE.PlaneGeometry(W, D), new THREE.MeshBasicMaterial({ color: ceil })); c.rotation.x = PI / 2; c.position.y = H; S.root.add(c); }
}
const paper = (base, draw, w = 2048, h = 1024, seed = 1) => canvasTex(w, h, (ctx) => { resetSeed(seed); ctx.fillStyle = base; ctx.fillRect(0, 0, w, h); ctx.fillStyle = 'rgba(0,0,0,0.035)'; for (let i = 0; i < 400; i++) ctx.fillRect(rand() * w, rand() * h, 3, 3); draw && draw(ctx, w, h); });
const planks = (a = '#c99a62', b = '#d4a66e', line = '#8a5a32') => rep(canvasTex(512, 512, (ctx, w, h) => { for (let y = 0; y < h; y += 64) { ctx.fillStyle = (y / 64) % 2 ? a : b; ctx.fillRect(0, y, w, 64); inkPath(ctx, [[0, y], [w, y]], { width: 3, color: line }); const x = (y * 53) % w; inkPath(ctx, [[x, y], [x, y + 64]], { width: 3, color: line }); } }), 4, 4);
const wallpaper = (base, dot) => (draw, seed) => paper(base, (ctx, w, h) => { ctx.fillStyle = dot; for (let y = 30; y < h; y += 70) for (let x = (y / 70 % 2) * 35; x < w; x += 70) { ctx.beginPath(); ctx.arc(x, y, 5, 0, 7); ctx.fill(); } ctx.fillStyle = '#ffffff'; ctx.fillRect(0, h - 70, w, 70); inkPath(ctx, [[0, h - 70], [w, h - 70]], { width: 4, color: 'rgba(0,0,0,0.25)' }); draw && draw(ctx, w, h); }, 2048, 1024, seed);

// ---------------------------------------------------------------- props
export function pancakeStack(n = 9) {
  const g = new THREE.Group(); g.add(at(toonMesh(new THREE.CylinderGeometry(0.62, 0.55, 0.06, 24), toonMat('#f4f1ea'), { outlineScale: 0.5 }), 0, 0.03, 0));
  for (let i = 0; i < n; i++) { const p = toonMesh(new THREE.CylinderGeometry(0.42, 0.44, 0.1, 22), toonMat(i % 2 ? '#e8a85a' : '#dc9a4a'), { outlineScale: 0.45 }); p.position.set((i % 3 - 1) * 0.02, 0.1 + i * 0.1, 0); p.rotation.y = i; g.add(p); }
  const butter = toonMesh(new THREE.BoxGeometry(0.18, 0.08, 0.18), toonMat('#f6e48a'), { outlineScale: 0.5 }); butter.position.y = 0.12 + n * 0.1; g.add(butter);
  const syrup = toonMesh(new THREE.CylinderGeometry(0.45, 0.45, 0.02, 22), toonMat('#a8621e'), { outlineScale: 0.3 }); syrup.position.y = 0.06 + n * 0.1; g.add(syrup);
  g.userData.n = n; return g;
}
export function hangerTop(color = '#3f9a92', { duck = false } = {}) {   // a sweater on a hanger (for racks)
  const g = new THREE.Group();
  const t = canvasTex(128, 128, (ctx, w, h) => { ctx.fillStyle = color; ctx.fillRect(0, 0, w, h); for (let i = 0; i < 8; i++) inkPath(ctx, [[i * 16 + 8, 0], [i * 16 + 9, h]], { width: 2, color: 'rgba(0,0,0,0.2)' });
    if (duck) { ctx.fillStyle = '#f7cc3a'; ctx.beginPath(); ctx.ellipse(60, 74, 30, 18, 0, 0, 7); ctx.fill(); ctx.beginPath(); ctx.arc(84, 52, 14, 0, 7); ctx.fill(); ctx.fillStyle = '#f08a24'; ctx.beginPath(); ctx.moveTo(96, 50); ctx.lineTo(110, 54); ctx.lineTo(96, 58); ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 3; ctx.beginPath(); ctx.ellipse(60, 74, 30, 18, 0, 0, 7); ctx.stroke(); } });
  const body = toonMesh(new THREE.BoxGeometry(0.1, 1.2, 1.0), [toonMat(color), toonMat(color), toonMat(color), toonMat(color), toonMat('#ffffff', { map: t }), toonMat('#ffffff', { map: t })], { outlineScale: 0.5 });
  body.position.y = -0.7; g.add(body);
  for (const s of [-1, 1]) { const sl = toonMesh(new THREE.BoxGeometry(0.1, 0.9, 0.24), toonMat(color), { outlineScale: 0.5 }); sl.position.set(0, -0.75, s * 0.58); sl.rotation.x = s * 0.18; g.add(sl); }
  const hook = toonMesh(new THREE.TorusGeometry(0.07, 0.015, 6, 12, PI * 1.4), toonMat('#8a93a6'), { outlineScale: 0.3 }); hook.rotation.y = PI / 2; g.add(hook);
  return g;
}
export function noteProp(lines = ['Double shift again.', '$3 in the drawer.', 'Sorry, baby.', '- Mom ♥']) {
  return new THREE.Mesh(new THREE.PlaneGeometry(0.55, 0.42), basic(canvasTex(330, 250, (ctx, w, h) => { ctx.fillStyle = '#f6e48a'; ctx.fillRect(0, 0, w, h); ctx.fillStyle = '#2a2f6a'; ctx.font = 'italic 26px Georgia, serif'; lines.forEach((l, i) => ctx.fillText(l, 18, 46 + i * 50)); }), { side: THREE.DoubleSide }));
}
export function envelopeProp() { const g = new THREE.Group(); g.add(at(box(0.6, 0.02, 0.38, '#f4efe2', { ol: 0.4 }), 0, 0.01, 0)); const f = new THREE.Mesh(new THREE.PlaneGeometry(0.6, 0.38), basic(canvasTex(240, 152, (ctx, w, h) => { ctx.fillStyle = '#f4efe2'; ctx.fillRect(0, 0, w, h); inkPath(ctx, [[0, 0], [w / 2, h * 0.55], [w, 0]], { width: 3, color: '#b8ab8a' }); ctx.fillStyle = '#2a2f6a'; ctx.font = 'italic 22px Georgia'; ctx.fillText('Week 1', w * 0.36, h * 0.85); }))); f.rotation.x = -PI / 2; f.position.y = 0.025; g.add(f); return g; }
export function phoneStand() { const g = new THREE.Group(); g.add(at(box(0.16, 0.02, 0.3, '#22242e', { ol: 0.4 }), 0, 0.01, 0)); const sc = new THREE.Mesh(new THREE.PlaneGeometry(0.13, 0.26), new THREE.MeshBasicMaterial({ color: '#8ec3ef' })); sc.rotation.x = -PI / 2; sc.position.y = 0.022; g.add(sc); g.screen = sc; return g; }

// ================================================================= MC's HOUSE: porch (exterior)
export function buildPorch(ox) {
  const S = mk('porch', ox); S.bg.set('#9cc8ee');
  const sky = canvasTex(2048, 512, (ctx, w, h) => { const g = ctx.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#8cc0ee'); g.addColorStop(1, '#f2e2c8'); ctx.fillStyle = g; ctx.fillRect(0, 0, w, h); resetSeed(4); ctx.fillStyle = 'rgba(255,255,255,0.85)'; for (let i = 0; i < 7; i++) { const x = rand() * w, y = h * (0.15 + rand() * 0.3); for (let k = 0; k < 3; k++) { ctx.beginPath(); ctx.ellipse(x + k * 40, y, 60, 24, 0, 0, 7); ctx.fill(); } } });
  const dome = new THREE.Mesh(new THREE.CylinderGeometry(80, 80, 50, 40, 1, true), new THREE.MeshBasicMaterial({ map: sky, side: THREE.BackSide })); dome.position.y = 18; S.root.add(dome);
  const grass = rep(canvasTex(256, 256, (ctx, w, h) => { resetSeed(8); ctx.fillStyle = '#86c070'; ctx.fillRect(0, 0, w, h); for (let i = 0; i < 100; i++) { const x = rand() * w, y = rand() * h; inkPath(ctx, [[x, y], [x + 3, y - 10]], { width: 2, color: 'rgba(60,110,50,0.6)' }); } }), 20, 20);
  const g0 = new THREE.Mesh(new THREE.PlaneGeometry(160, 160), basic(grass)); g0.rotation.x = -PI / 2; S.root.add(g0);
  // house facade: pale blue siding, two windows, white trim
  const siding = canvasTex(2048, 1024, (ctx, w, h) => { ctx.fillStyle = '#a9c6e6'; ctx.fillRect(0, 0, w, h); for (let y = 0; y < h; y += 34) inkPath(ctx, [[0, y], [w, y]], { width: 3, color: 'rgba(60,90,130,0.5)', jitter: 1 });
    for (const x of [0.12, 0.72]) { windowArt(ctx, w * x, h * 0.3, w * 0.16, h * 0.34, ['#bfe2fa', '#f2fbff'], { frame: '#ffffff', curtains: '#f2c94c' }); ctx.fillStyle = '#4a6a9a'; ctx.fillRect(w * x - 30, h * 0.3, 24, h * 0.34); ctx.fillRect(w * (x + 0.16) + 6, h * 0.3, 24, h * 0.34); }
    ctx.fillStyle = '#ffffff'; ctx.fillRect(0, 0, w, 30); });
  const fac = new THREE.Mesh(new THREE.PlaneGeometry(24, 12), basic(siding)); fac.position.set(0, 6, -3); S.root.add(fac);
  const roof = toonMesh(new THREE.BoxGeometry(26, 0.5, 6), toonMat('#5a4a6a')); roof.position.set(0, 12.2, -1.4); roof.rotation.x = -0.35; S.root.add(roof);
  // porch: deck, roof posts, steps, railing, light, mat, plant
  S.root.add(at(box(12, 0.8, 5, '#c9a27a'), 0, 0.4, -0.4));
  for (let i = 0; i < 3; i++) S.root.add(at(box(3.6, 0.27, 0.9, '#b8916a', { ol: 0.6 }), 0, 0.13 + i * 0.27 - 0.0, 2.5 - i * 0.6));
  for (const x of [-5.6, -1.9, 1.9, 5.6]) S.root.add(at(cyl(0.16, 0.16, 6.2, '#f4f1ea', { seg: 10 }), x, 3.9, 1.8));
  S.root.add(at(box(12.4, 0.35, 5.6, '#f4f1ea'), 0, 7.0, -0.4));
  for (const s of [-1, 1]) { S.root.add(at(box(3.6, 0.12, 0.12, '#f4f1ea', { ol: 0.5 }), s * 3.8, 2.2, 1.8)); for (let k = 0; k < 7; k++) S.root.add(at(box(0.08, 1.4, 0.08, '#f4f1ea', { ol: 0.3 }), s * (2.2 + k * 0.5), 1.5, 1.8)); }
  // front door (hinged: S.door.rotation.y opens it inward)
  const frame = new THREE.Group(); frame.position.set(0, 0.8, -2.9); S.root.add(frame);
  for (const x of [-1.45, 1.45]) frame.add(at(box(0.3, 5.6, 0.3, '#ffffff', { ol: 0.6 }), x, 2.8, 0)); frame.add(at(box(3.2, 0.3, 0.3, '#ffffff', { ol: 0.6 }), 0, 5.6, 0));
  const dark = new THREE.Mesh(new THREE.PlaneGeometry(2.6, 5.4), new THREE.MeshBasicMaterial({ color: '#3a3428' })); dark.position.set(0, 2.7, -0.12); frame.add(dark);
  const hinge = new THREE.Group(); hinge.position.set(-1.3, 0, 0); frame.add(hinge); S.door = hinge;
  const doorTex = canvasTex(256, 512, (ctx, w, h) => { ctx.fillStyle = '#c8302a'; ctx.fillRect(0, 0, w, h); for (const [y, hh] of [[0.08, 0.36], [0.52, 0.4]]) { rectInk(ctx, w * 0.15, h * y, w * 0.7, h * hh, 5); } ctx.fillStyle = '#f2c94c'; ctx.beginPath(); ctx.arc(w * 0.82, h * 0.5, 12, 0, 7); ctx.fill(); rectInk(ctx, 2, 2, w - 4, h - 4, 8); });
  const dm = toonMesh(new THREE.BoxGeometry(2.6, 5.4, 0.14), [toonMat('#a8261e'), toonMat('#a8261e'), toonMat('#a8261e'), toonMat('#a8261e'), basic(doorTex), toonMat('#a8261e')], { outlineScale: 0.8 }); dm.position.set(1.3, 2.7, 0); hinge.add(dm);
  const lamp = glowSprite('rgba(255,236,190,0.9)', 1.4); lamp.position.set(2.2, 5.3, -2.6); S.root.add(lamp); S.root.add(at(box(0.3, 0.5, 0.25, '#2a2a32', { ol: 0.5 }), 2.2, 5.3, -2.75));
  const mat = new THREE.Mesh(new THREE.PlaneGeometry(2.4, 1.2), basic(canvasTex(240, 120, (ctx, w, h) => { ctx.fillStyle = '#8a6a3a'; ctx.fillRect(0, 0, w, h); ctx.fillStyle = '#f4e8c8'; ctx.font = 'bold 40px Georgia'; ctx.textAlign = 'center'; ctx.fillText('HELLO', w / 2, h * 0.65); }))); mat.rotation.x = -PI / 2; mat.position.set(0, 0.81, -1.6); S.root.add(mat);
  const pot = new THREE.Group(); pot.position.set(-4.6, 0.8, -1.6); pot.add(at(cyl(0.45, 0.35, 0.8, '#c86a3a', { seg: 14 }), 0, 0.4, 0)); const bush = toonMesh(new THREE.IcosahedronGeometry(0.7, 1), toonMat('#5aa05a')); bush.position.y = 1.2; pot.add(bush); S.root.add(pot);
  for (const [x, z, h] of [[-14, -6, 9], [15, -5, 8], [-18, 6, 7], [20, 8, 8]]) { const tr = new THREE.Group(); tr.position.set(x, 0, z); tr.add(at(cyl(0.35, 0.45, h * 0.5, '#7a5232', { seg: 10 }), 0, h * 0.25, 0)); const l = toonMesh(new THREE.IcosahedronGeometry(h * 0.38, 1), toonMat('#5aa05a')); l.position.y = h * 0.68; tr.add(l); S.root.add(tr); }
  // interior side of the front wall (seen from inside the house through the open door) + hallway floor + a framed photo
  const inT = canvasTex(1024, 512, (ctx, w, h) => { ctx.fillStyle = '#f2e4cc'; ctx.fillRect(0, 0, w, h); ctx.fillStyle = 'rgba(200,150,90,0.18)'; for (let y = 20; y < h; y += 46) for (let x = (y / 46 % 2) * 23; x < w; x += 46) { ctx.beginPath(); ctx.arc(x, y, 4, 0, 7); ctx.fill(); } ctx.fillStyle = '#ffffff'; ctx.fillRect(0, h - 40, w, 40); });
  const inMat = new THREE.MeshBasicMaterial({ map: inT, side: THREE.BackSide });
  for (const [cx, wd] of [[-6.73, 10.5], [6.73, 10.5]]) { const m = new THREE.Mesh(new THREE.PlaneGeometry(wd, 12), inMat); m.position.set(cx, 6, -3.06); S.root.add(m); }
  { const m = new THREE.Mesh(new THREE.PlaneGeometry(3.0, 5.8), inMat); m.position.set(0, 9.1, -3.06); S.root.add(m); }
  const hf = new THREE.Mesh(new THREE.PlaneGeometry(10, 9), basic(planks('#a8784a', '#b8885a', '#6a4a2a'))); hf.rotation.x = -PI / 2; hf.position.set(0, 0.81, -7.5); S.root.add(hf);
  const backW = new THREE.Mesh(new THREE.PlaneGeometry(10, 8), new THREE.MeshBasicMaterial({ map: inT })); backW.position.set(0, 4.8, -12); S.root.add(backW);
  for (const x of [-5, 5]) { const sw = new THREE.Mesh(new THREE.PlaneGeometry(9, 8), new THREE.MeshBasicMaterial({ map: inT, side: THREE.DoubleSide })); sw.position.set(x, 4.8, -7.5); sw.rotation.y = PI / 2; S.root.add(sw); }
  const ph = new THREE.Mesh(new THREE.PlaneGeometry(1.4, 1.0), basic(canvasTex(140, 100, (ctx, w, h) => { ctx.fillStyle = '#8a5a3a'; ctx.fillRect(0, 0, w, h); ctx.fillStyle = '#bfe2fa'; ctx.fillRect(10, 10, w - 20, h - 20); ctx.fillStyle = '#f28a2e'; ctx.beginPath(); ctx.arc(w * 0.4, h * 0.55, 14, 0, 7); ctx.fill(); ctx.fillStyle = '#7a4b2a'; ctx.beginPath(); ctx.arc(w * 0.62, h * 0.5, 14, 0, 7); ctx.fill(); })));
  ph.position.set(-4.95, 4.2, -7); ph.rotation.y = PI / 2; S.root.add(ph);
  S.mark('jackie', 0, -0.6, 0, 0.8);     // on the porch, facing out (+z) towards the door... the camera
  S.mark('jackieDoor', 0, -1.4, PI, 0.8); S.mark('mom', 0, -2.4, 0, 0.8); S.mark('mcInside', 0.8, -4.4, 0, 0.8);
  return S;
}

// ================================================================= MC's KITCHEN (pancakes)
export function buildKitchen(ox) {
  const S = mk('kitchenB', ox); S.bg.set('#f6efd8');
  const W = 16, D = 12, H = 7.2;
  const wp = wallpaper('#f6efd8', 'rgba(240,160,90,0.25)');
  const back = wp((ctx, w, h) => { windowArt(ctx, w * 0.4, h * 0.14, w * 0.2, h * 0.36, ['#f6d8a8', '#fff4e0'], { frame: '#ffffff', curtains: '#e86a4a' });
    ctx.fillStyle = '#ffffff'; for (let i = 0; i < 2; i++) { ctx.fillRect(w * (0.06 + i * 0.66), h * 0.1, w * 0.26, h * 0.26); rectInk(ctx, w * (0.06 + i * 0.66), h * 0.1, w * 0.26, h * 0.26, 5); inkPath(ctx, [[w * (0.19 + i * 0.66), h * 0.1], [w * (0.19 + i * 0.66), h * 0.36]], { width: 4, color: INK }); }
    ctx.fillStyle = '#9fc4e6'; ctx.fillRect(0, h * 0.38, w, h * 0.16); for (let x = 0; x < w; x += 40) inkPath(ctx, [[x, h * 0.38], [x, h * 0.54]], { width: 2, color: 'rgba(40,70,110,0.35)' }); }, 21);
  const side = wp((ctx, w, h) => { const cx = w * 0.5, cy = h * 0.22; ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(cx, cy, 50, 0, 7); ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 7; ctx.stroke(); inkPath(ctx, [[cx, cy], [cx, cy - 36]], { width: 5, color: INK }); inkPath(ctx, [[cx, cy], [cx + 20, cy + 12]], { width: 5, color: INK });
    for (let i = 0; i < 3; i++) poster(ctx, w * (0.15 + i * 0.25), h * 0.36, w * 0.12, h * 0.16, ['#f7a6c1', '#9fc4e6', '#a8d89a'][i], '', { draw: (c, ww, hh) => { c.fillStyle = '#f4f1ea'; c.beginPath(); c.arc(ww / 2, hh / 2, ww * 0.25, 0, 7); c.fill(); } }); }, 22);
  room(S, W, D, H, { floor: rep(canvasTex(256, 256, (ctx, w, h) => { for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) { ctx.fillStyle = (i + j) % 2 ? '#f4efe2' : '#d8c8a8'; ctx.fillRect(i * 64, j * 64, 64, 64); } }), 5, 4), back, left: side, right: side, front: side });
  // counters + stove (back wall), fridge
  S.root.add(at(box(14, 2.1, 1.6, '#ffffff'), 0, 1.05, -D / 2 + 0.8)); S.root.add(at(box(14.2, 0.14, 1.8, '#d8c8a8', { ol: 0.6 }), 0, 2.17, -D / 2 + 0.8));
  S.root.add(at(box(2.4, 0.1, 1.4, '#2a2a32', { ol: 0.6 }), -3.5, 2.27, -D / 2 + 0.8));
  const pan = new THREE.Group(); pan.position.set(-3.5, 2.32, -D / 2 + 0.8); pan.add(at(cyl(0.55, 0.5, 0.12, '#3a3a44', { seg: 20 }), 0, 0.06, 0)); pan.add(at(box(0.9, 0.06, 0.12, '#3a3a44', { ol: 0.5 }), 0.95, 0.1, 0)); pan.add(at(cyl(0.38, 0.38, 0.06, '#e8a85a', { seg: 18, ol: 0.4 }), 0, 0.14, 0)); S.root.add(pan); S.pan = pan;
  S.root.add(at(box(2.4, 5.6, 1.8, '#f4f4f2'), W / 2 - 1.4, 2.8, -D / 2 + 1.1)); S.root.add(at(box(0.12, 1.2, 0.12, '#9aa3b4', { ol: 0.4 }), W / 2 - 2.4, 3.8, -D / 2 + 2.05));
  // table + chairs + the pancake stack
  const tb = tableBox(5, 3, 1.6, '#c8935a', '#7a5232'); tb.position.set(0, 0, 1.5); S.root.add(tb);
  for (const [x, z, r] of [[-1.3, 3.4, PI], [1.3, 3.4, PI], [-1.3, -0.4, 0], [1.3, -0.4, 0]]) { const c = chair('#b8784a'); c.position.set(x, 0, z); c.rotation.y = r; c.scale.setScalar(0.85); S.root.add(c); }
  const stack = pancakeStack(9); stack.position.set(1.3, 1.6, 2.1); S.root.add(stack); S.stack = stack;
  S.mark('jackieSeat', 1.3, 3.2, PI); S.mark('mcSeat', -1.3, 3.2, PI); S.mark('mom', 0.2, -0.6, 0); S.mark('stove', -3.5, -2.8, PI);
  return S;
}

// ================================================================= MC's BEDROOM (6:04 a.m., the channel)
export function buildBedroom(ox) {
  const S = mk('bedroomB', ox); S.bg.set('#2a3050');
  const W = 15, D = 12, H = 7;
  const wp = wallpaper('#3a4a7a', 'rgba(255,255,255,0.06)');
  const back = wp((ctx, w, h) => {
    windowArt(ctx, w * 0.62, h * 0.14, w * 0.22, h * 0.4, ['#2a3a7a', '#f2a58a', '#f6d8a8'], { frame: '#e8e2d2', curtains: '#2a5a8a' });   // dawn
    // conspiracy cork board: photos, notes, red string
    const bx = w * 0.08, by = h * 0.12, bw = w * 0.42, bh = h * 0.44; ctx.fillStyle = '#c99a62'; ctx.fillRect(bx, by, bw, bh); rectInk(ctx, bx, by, bw, bh, 10);
    const pins = [];
    [['#ffffff', 'MYSTERY\nMEAT'], ['#f6e58a', 'ART TEACHER\n1998?'], ['#9fc4e6', 'BELL RINGS\n2 MIN EARLY'], ['#f7a6c1', 'WHO IS\nTHE JANITOR'], ['#a8d89a', 'POOL\nCLOSED?!']].forEach(([c, t], i) => {
      const x = bx + 30 + (i % 3) * bw * 0.32, y = by + 30 + Math.floor(i / 3) * bh * 0.48; poster(ctx, x, y, bw * 0.24, bh * 0.36, c, t, { color: '#1b2142', size: 22, rot: (i % 2 ? 1 : -1) * 0.06 }); pins.push([x + bw * 0.12, y + 8]); });
    ctx.strokeStyle = '#d0402e'; ctx.lineWidth = 5; ctx.beginPath(); pins.forEach(([x, y], i) => i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)); ctx.lineTo(pins[0][0], pins[0][1]); ctx.lineTo(pins[2][0], pins[2][1]); ctx.stroke();
    pins.forEach(([x, y]) => { ctx.fillStyle = '#d0402e'; ctx.beginPath(); ctx.arc(x, y, 9, 0, 7); ctx.fill(); });
  }, 31);
  const side = wp((ctx, w, h) => { poster(ctx, w * 0.2, h * 0.14, w * 0.2, h * 0.4, '#1b2142', 'THE TRUTH\nIS IN THE\nCAFETERIA', { size: 34, color: '#7af0a0', draw: (c, ww, hh) => { c.fillStyle = '#7af0a0'; c.beginPath(); c.ellipse(ww / 2, hh * 0.78, ww * 0.3, hh * 0.06, 0, 0, 7); c.fill(); } }); poster(ctx, w * 0.55, h * 0.18, w * 0.16, h * 0.3, '#f28a2e', 'WESTBROOK\nUNEXPLAINED', { size: 26 }); }, 32);
  room(S, W, D, H, { floor: planks('#7a5a4a', '#86644f', '#4a3428'), back, left: side, right: side, front: side, ceil: '#2e3658' });
  // bed (right), nightstand + phone, desk + monitor + ring light (left)
  const bed = new THREE.Group(); bed.position.set(4.2, 0, -1.6); S.root.add(bed); S.bed = bed;
  bed.add(at(box(4.2, 1.1, 7, '#5a4a3a'), 0, 0.55, 0)); bed.add(at(box(4.0, 0.6, 6.8, '#f4f1ea'), 0, 1.4, 0)); bed.add(at(box(4.1, 0.5, 4.6, '#f28a2e'), 0, 1.6, 1.1)); bed.add(at(box(2.4, 0.5, 1.2, '#f4f1ea'), 0, 1.9, -2.6)); bed.add(at(box(4.2, 2.6, 0.3, '#5a4a3a'), 0, 1.3, -3.5));
  S.root.add(at(box(1.4, 1.6, 1.3, '#8a6a4a'), 1.3, 0.8, -4.6));
  const phone = new THREE.Group(); phone.position.set(1.3, 1.62, -4.5); phone.rotation.y = 0.4; phone.add(at(box(0.16, 0.03, 0.3, '#22242e', { ol: 0.4 }), 0, 0, 0)); const ps = new THREE.Mesh(new THREE.PlaneGeometry(0.13, 0.26), new THREE.MeshBasicMaterial({ color: '#8ec3ef' })); ps.rotation.x = -PI / 2; ps.position.y = 0.02; phone.add(ps); S.root.add(phone); S.phone = phone; S.phoneScreen = ps;
  const pg = glowSprite('rgba(150,200,255,0.8)', 0.9); pg.position.set(1.3, 1.75, -4.5); S.root.add(pg); S.phoneGlow = pg;
  S.root.add(at(box(4.6, 0.14, 2.0, '#c8935a'), -4.5, 2.0, -4.6)); for (const x of [-6.6, -2.4]) S.root.add(at(box(0.14, 2.0, 1.9, '#a8784a', { ol: 0.5 }), x, 1.0, -4.6));
  const monTex = canvasTex(640, 380, (ctx, w, h) => { ctx.fillStyle = '#121624'; ctx.fillRect(0, 0, w, h); ctx.fillStyle = '#f28a2e'; ctx.fillRect(0, 0, w, 64); ctx.fillStyle = '#fff'; ctx.font = 'bold 34px Arial'; ctx.fillText('WESTBROOK UNEXPLAINED', 18, 44); ctx.font = '24px Arial'; ctx.fillStyle = '#9fb4d8'; ctx.fillText('212 followers', 20, 100);
    for (let i = 0; i < 3; i++) { ctx.fillStyle = ['#43a85a', '#7b5cc4', '#d0402e'][i]; ctx.fillRect(20 + i * 205, 130, 190, 110); ctx.fillStyle = '#fff'; ctx.font = 'bold 20px Arial'; ctx.fillText(['MYSTERY MEAT', 'AGELESS TEACHER', 'THE BELL'][i], 26 + i * 205, 270); ctx.fillStyle = '#9fb4d8'; ctx.font = '16px Arial'; ctx.fillText(['31 views', '58 views', '12 views'][i], 26 + i * 205, 295); } });
  const mon = new THREE.Group(); mon.position.set(-4.5, 2.07, -5.0); mon.add(at(box(2.4, 1.5, 0.12, '#1a1a22', { ol: 0.6 }), 0, 1.05, 0)); const scr = new THREE.Mesh(new THREE.PlaneGeometry(2.2, 1.3), basic(monTex)); scr.position.set(0, 1.05, 0.07); mon.add(scr); mon.add(at(box(0.2, 0.3, 0.2, '#1a1a22', { ol: 0.5 }), 0, 0.15, 0)); S.root.add(mon); S.monitor = scr;
  const ring = toonMesh(new THREE.TorusGeometry(0.45, 0.06, 8, 32), toonMat('#f4f4f2'), { outlineScale: 0.5 }); ring.position.set(-2.9, 3.4, -4.4); S.root.add(ring); S.root.add(at(cyl(0.03, 0.03, 1.4, '#3a3a44', { seg: 6, ol: 0.3 }), -2.9, 2.7, -4.4));
  const mglow = glowSprite('rgba(150,190,255,0.5)', 3); mglow.position.set(-4.5, 3.1, -4.6); S.root.add(mglow);
  const c = chair('#2a2e3a'); c.position.set(-4.5, 0, -2.9); c.rotation.y = PI; c.scale.setScalar(0.85); S.root.add(c);
  S.mark('bed', 4.2, -2.4, PI / 2, 1.9); S.mark('desk', -4.5, -2.7, PI); S.mark('door', -1, 4.5, PI);
  return S;
}

// ================================================================= THRIFT STORE
export function buildThrift(ox) {
  const S = mk('thrift', ox); S.bg.set('#f6efd8');
  const W = 20, D = 16, H = 7.5;
  const wp = wallpaper('#f2e2c8', 'rgba(200,120,80,0.18)');
  const back = wp((ctx, w, h) => { ctx.fillStyle = '#2f8a7a'; ctx.fillRect(w * 0.25, h * 0.06, w * 0.5, h * 0.18); rectInk(ctx, w * 0.25, h * 0.06, w * 0.5, h * 0.18, 8); ctx.fillStyle = '#f6efd8'; ctx.font = 'bold 62px Georgia, serif'; ctx.textAlign = 'center'; ctx.fillText('SECOND CHANCE THRIFT', w / 2, h * 0.17);
    poster(ctx, w * 0.06, h * 0.3, w * 0.12, h * 0.22, '#f2c94c', '50% OFF\nTUESDAYS', { size: 34, color: '#1b2142' }); poster(ctx, w * 0.82, h * 0.3, w * 0.12, h * 0.22, '#e86aa0', 'ALL\nSIZES', { size: 40 }); }, 41);
  const side = wp((ctx, w, h) => { windowArt(ctx, w * 0.2, h * 0.15, w * 0.6, h * 0.42, ['#9fd0f2', '#e8f6ff'], { frame: '#2f8a7a' }); }, 42);
  room(S, W, D, H, { floor: planks('#b88a5a', '#c4966a', '#7a5232'), back, left: side, right: side, front: side });
  // clothing racks with hanging tops
  const cols = ['#e2493c', '#f2c94c', '#7b5cc4', '#2fb3a3', '#e86aa0', '#3f7fd6', '#f28a2e', '#8a6a4a', '#43a85a'];
  resetSeed(43);
  for (const [x, z, r] of [[-6, -3, 0], [-6, 2, 0], [6, -5, 0], [6, -2, 0]]) {
    const rack = new THREE.Group(); rack.position.set(x, 0, z); rack.rotation.y = r; S.root.add(rack);
    { const rod = at(cyl(0.05, 0.05, 6, '#9aa3b4', { seg: 6, ol: 0.4 }), 0, 4.0, 0); rod.rotation.z = PI / 2; rack.add(rod); }
    for (const s of [-3, 3]) rack.add(at(cyl(0.05, 0.05, 4.0, '#9aa3b4', { seg: 6, ol: 0.4 }), s, 2.0, 0));
    for (let i = 0; i < 9; i++) { const h = hangerTop(cols[Math.floor(rand() * cols.length)]); h.position.set(-2.6 + i * 0.65, 3.95, 0); h.rotation.y = PI / 2 + (rand() - 0.5) * 0.3; rack.add(h); }
  }
  // the duck sweater: on its own rack near the front, centre
  const dr = new THREE.Group(); dr.position.set(0, 0, -1); S.root.add(dr);
  { const rod = at(cyl(0.05, 0.05, 3, '#9aa3b4', { seg: 6, ol: 0.4 }), 0, 4.0, 0); rod.rotation.z = PI / 2; dr.add(rod); } for (const s of [-1.5, 1.5]) dr.add(at(cyl(0.05, 0.05, 4.0, '#9aa3b4', { seg: 6, ol: 0.4 }), s, 2.0, 0));
  const duck = hangerTop('#3f9a92', { duck: true }); duck.position.set(0, 3.95, 0); duck.rotation.y = PI / 2; dr.add(duck); S.duck = duck;
  for (const x of [-0.9, 0.9]) { const h = hangerTop(cols[x > 0 ? 2 : 6]); h.position.set(x, 3.95, 0); h.rotation.y = PI / 2; dr.add(h); }
  // XXL bin
  const bin = new THREE.Group(); bin.position.set(-3, 0, 5); S.root.add(bin); bin.add(at(box(3, 1.6, 2, '#8a6a4a'), 0, 0.8, 0));
  for (let i = 0; i < 5; i++) bin.add(at(box(1.0, 0.3, 0.9, cols[i], { ol: 0.4 }), -0.9 + i * 0.45, 1.7 + (i % 2) * 0.12, (i % 3 - 1) * 0.4));
  const bs = new THREE.Mesh(new THREE.PlaneGeometry(2, 0.6), basic(canvasTex(200, 60, (ctx, w, h) => { ctx.fillStyle = '#f4f1ea'; ctx.fillRect(0, 0, w, h); ctx.fillStyle = '#d0402e'; ctx.font = 'bold 40px Arial'; ctx.textAlign = 'center'; ctx.fillText('XXL', w / 2, 46); }))); bs.position.set(0, 1.0, 1.02); bin.add(bs);
  // counter + register showing $11.00
  const ct = new THREE.Group(); ct.position.set(5, 0, 5.4); S.root.add(ct);
  ct.add(at(box(5, 2.2, 1.4, '#7a5232'), 0, 1.1, 0)); ct.add(at(box(5.2, 0.12, 1.6, '#c99a62', { ol: 0.5 }), 0, 2.26, 0));
  const reg = new THREE.Group(); reg.position.set(-1.2, 2.32, -0.1); reg.rotation.y = PI; ct.add(reg);   // display faces the customers reg.add(at(box(1.2, 0.6, 0.9, '#3a3e4a'), 0, 0.3, 0));
  const rt = new THREE.Mesh(new THREE.PlaneGeometry(0.9, 0.36), basic(canvasTex(180, 72, (ctx, w, h) => { ctx.fillStyle = '#123'; ctx.fillRect(0, 0, w, h); ctx.fillStyle = '#7af0a0'; ctx.font = 'bold 44px monospace'; ctx.textAlign = 'center'; ctx.fillText('$11.00', w / 2, 54); }))); rt.position.set(0, 0.85, 0.1); rt.rotation.x = -0.25; reg.add(rt); reg.add(at(box(0.95, 0.42, 0.06, '#2a2e3a', { ol: 0.4 }), 0, 0.85, 0.06)); S.register = rt;
  S.mark('duck', 0, 0.6, PI); S.mark('counterMC', 5.6, 3.6, 0); S.mark('counterJackie', 4.2, 3.6, 0); S.mark('cashier', 5, 6.8, PI); S.mark('bin', -3, 3.4, PI);
  return S;
}

// ================================================================= SCHOOL BUS INTERIOR
export function buildBusInterior(ox) {
  const S = mk('busIn', ox); S.bg.set('#f2e2a8');
  const W = 8, L = 30, H = 6;
  const f = new THREE.Mesh(new THREE.PlaneGeometry(W, L), basic(rep(canvasTex(128, 128, (ctx, w, h) => { ctx.fillStyle = '#4a4e5a'; ctx.fillRect(0, 0, w, h); ctx.strokeStyle = 'rgba(0,0,0,0.3)'; ctx.lineWidth = 2; for (let y = 0; y < h; y += 16) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(w, y); ctx.stroke(); } }), 2, 8)));
  f.rotation.x = -PI / 2; S.root.add(f);
  const ceil = new THREE.Mesh(new THREE.CylinderGeometry(W / 2, W / 2, L, 24, 1, true, -PI / 2, PI), new THREE.MeshBasicMaterial({ color: '#f4f1ea', side: THREE.BackSide })); ceil.rotation.x = PI / 2; ceil.position.y = H - W / 2 + 0.4; S.root.add(ceil);
  // outside world: a long painted strip that scrolls past the windows (S.update moves the texture offset)
  const out = canvasTex(4096, 512, (ctx, w, h) => { resetSeed(51); const g = ctx.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#8cc0ee'); g.addColorStop(0.6, '#e8f4fc'); ctx.fillStyle = g; ctx.fillRect(0, 0, w, h);
    for (let x = 0; x < w; x += 160 + rand() * 120) { const hh = 120 + rand() * 120, col = ['#e8d6b8', '#c9dbe8', '#e8c7b8', '#d8e6c8'][Math.floor(rand() * 4)]; inkPath(ctx, [[x, h * 0.8], [x, h * 0.8 - hh], [x + 90, h * 0.8 - hh - 50], [x + 180, h * 0.8 - hh], [x + 180, h * 0.8]], { width: 5, color: INK, fill: col, close: true }); ctx.fillStyle = '#5aa05a'; ctx.beginPath(); ctx.arc(x + 210, h * 0.8 - 60, 50, 0, 7); ctx.fill(); }
    ctx.fillStyle = '#8a8f9a'; ctx.fillRect(0, h * 0.8, w, h * 0.2); ctx.fillStyle = '#f2e2a8'; for (let x = 0; x < w; x += 120) ctx.fillRect(x, h * 0.88, 60, 8); });
  out.wrapS = THREE.RepeatWrapping;
  for (const s of [-1, 1]) {
    const o = new THREE.Mesh(new THREE.PlaneGeometry(L * 1.4, 6), basic(out)); o.position.set(s * (W / 2 + 3), 3, 0); o.rotation.y = -s * PI / 2; S.root.add(o);
    // the bus wall with window holes: built from strips (below sill, above windows, pillars between)
    const yel = toonMat('#f4f1ea');
    S.root.add(at(box(0.2, 2.6, L, '#e8e2d2'), s * W / 2, 1.3, 0));
    S.root.add(at(box(0.2, 1.0, L, '#e8e2d2'), s * W / 2, H - 0.9, 0));
    for (let z = -L / 2; z <= L / 2; z += 3) S.root.add(at(box(0.24, 2.6, 0.5, '#e8e2d2'), s * W / 2, 3.9, z));
  }
  S.anims.push((t) => { out.offset.x = (t * 0.05) % 1; });
  // seats: green bench seats both sides
  const seats = []; for (let z = -L / 2 + 3; z < L / 2 - 2; z += 3) for (const s of [-1, 1]) {
    const g = new THREE.Group(); g.position.set(s * (W / 2 - 1.45), 0, z); S.root.add(g);
    g.add(at(box(2.5, 0.3, 1.3, '#2f8a5a'), 0, 0.8, 0)); g.add(at(box(2.5, 2.0, 0.35, '#2f8a5a'), 0, 1.75, -0.62)); g.add(at(box(0.15, 0.65, 1.2, '#8a93a6', { ol: 0.4 }), -s * 1.2, 0.33, 0));   // seat top 0.95
    seats.push(g);
  }
  const ceilT = canvasTex(128, 512, (ctx, w, h) => { ctx.fillStyle = '#f4f1ea'; ctx.fillRect(0, 0, w, h); for (let y = 0; y < h; y += 64) { ctx.fillStyle = '#fffef6'; ctx.fillRect(w * 0.35, y + 10, w * 0.3, 30); inkPath(ctx, [[0, y], [w, y]], { width: 2, color: 'rgba(0,0,0,0.15)' }); } });
  ceilT.wrapT = THREE.RepeatWrapping; ceilT.repeat.set(1, 6);
  const cp = new THREE.Mesh(new THREE.PlaneGeometry(W, L), basic(ceilT)); cp.rotation.x = PI / 2; cp.position.y = H - 0.6; S.root.add(cp);
  const wind = canvasTex(1024, 768, (ctx, w, h) => { ctx.fillStyle = '#f4f1ea'; ctx.fillRect(0, 0, w, h); const g = ctx.createLinearGradient(0, 0, 0, h * 0.6); g.addColorStop(0, '#8cc0ee'); g.addColorStop(1, '#e8f4fc'); ctx.fillStyle = g; ctx.fillRect(w * 0.06, h * 0.12, w * 0.88, h * 0.4); rectInk(ctx, w * 0.06, h * 0.12, w * 0.88, h * 0.4, 10); inkPath(ctx, [[w / 2, h * 0.12], [w / 2, h * 0.52]], { width: 10, color: INK });
    ctx.fillStyle = '#6a6e7a'; ctx.fillRect(w * 0.06, h * 0.42, w * 0.88, h * 0.1); ctx.fillStyle = '#2a2e3a'; ctx.beginPath(); ctx.arc(w * 0.25, h * 0.7, 90, 0, 7); ctx.fill(); ctx.fillStyle = '#f2c94c'; ctx.fillRect(w * 0.6, h * 0.6, w * 0.25, h * 0.16); ctx.fillStyle = '#1b2142'; ctx.font = 'bold 40px Arial'; ctx.fillText('SCHOOL BUS 12', w * 0.61, h * 0.7); });
  const fw = new THREE.Mesh(new THREE.PlaneGeometry(W, H), basic(wind)); fw.position.set(0, H / 2, L / 2 - 0.1); fw.rotation.y = PI; S.root.add(fw);
  S.root.add(at(box(W, H, 0.2, '#f4f1ea'), 0, H / 2, -L / 2));
  S.mark('mcSeat', -W / 2 + 2.05, 0, 0.3); S.mark('jackieSeat', -W / 2 + 0.85, 0, 0.3);
  S.seatZ = (i) => -L / 2 + 3 + i * 3 + 0.15;
  return S;
}

// ================================================================= JAKE's APARTMENT KITCHEN
export function buildApartment(ox) {
  const S = mk('apartment', ox); S.bg.set('#e8e0cc');
  const W = 12, D = 10, H = 7;
  const wp = wallpaper('#e2dcc4', 'rgba(120,110,80,0.15)');
  const back = wp((ctx, w, h) => { windowArt(ctx, w * 0.38, h * 0.14, w * 0.24, h * 0.34, ['#c8d8e8', '#eef2f6'], { frame: '#f4f1ea', bars: true }); ctx.fillStyle = 'rgba(120,100,60,0.18)'; ctx.fillRect(w * 0.7, h * 0.1, 160, 90);   // faded patch
    ctx.fillStyle = '#c8b898'; ctx.fillRect(0, h * 0.42, w, h * 0.14); }, 61);
  const side = wp((ctx, w, h) => { poster(ctx, w * 0.3, h * 0.16, w * 0.18, h * 0.28, '#c8302a', 'WOLVES\nWRESTLING', { size: 30, sub: 'regional champs' }); ctx.fillStyle = '#ffffff'; ctx.fillRect(w * 0.6, h * 0.2, 160, 120); rectInk(ctx, w * 0.6, h * 0.2, 160, 120, 5); ctx.fillStyle = '#8fb6d8'; ctx.fillRect(w * 0.6 + 12, h * 0.2 + 12, 136, 96); }, 62);
  room(S, W, D, H, { floor: rep(canvasTex(256, 256, (ctx, w, h) => { for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) { ctx.fillStyle = (i + j) % 2 ? '#d8d0b8' : '#c4b898'; ctx.fillRect(i * 64, j * 64, 64, 64); } }), 4, 3), back, left: side, right: side, front: side, ceil: '#ece6d4' });
  // counter run with drawers (the drawer is a separate box that slides out: S.drawer.position.z)
  S.root.add(at(box(8, 2.1, 1.6, '#b8a07a'), -0.5, 1.05, -D / 2 + 0.8)); S.root.add(at(box(8.2, 0.14, 1.8, '#e8e2d2', { ol: 0.6 }), -0.5, 2.17, -D / 2 + 0.8));
  for (let i = 0; i < 4; i++) { const dx = -3.5 + i * 2; const front = toonMesh(new THREE.BoxGeometry(1.7, 0.5, 0.08), toonMat('#a8906a'), { outlineScale: 0.6 }); front.position.set(dx, 1.75, -D / 2 + 1.64); S.root.add(front); S.root.add(at(box(0.5, 0.06, 0.06, '#8a93a6', { ol: 0.3 }), dx, 1.75, -D / 2 + 1.71)); }
  const drawer = new THREE.Group(); drawer.position.set(0.5, 1.75, -D / 2 + 1.64); S.root.add(drawer); S.drawer = drawer;   // the "$3" drawer (empty)
  drawer.add(at(box(1.7, 0.5, 0.08, '#a8906a'), 0, 0, 0)); drawer.add(at(box(0.5, 0.06, 0.06, '#8a93a6', { ol: 0.3 }), 0, 0, 0.07));
  drawer.add(at(box(1.6, 0.06, 1.2, '#d8c8a8', { ol: 0.4 }), 0, -0.2, -0.62)); for (const s of [-1, 1]) drawer.add(at(box(0.06, 0.4, 1.2, '#c8b898', { ol: 0.4 }), s * 0.78, 0, -0.62));
  // fridge (door hinged on the left: S.fridgeDoor.rotation.y), interior: mustard + pickles only
  const fr = new THREE.Group(); fr.position.set(W / 2 - 1.5, 0, -D / 2 + 1.1); S.root.add(fr);
  // open cabinet (back, sides, top, bottom) so the inside shows when the door swings open
  fr.add(at(box(2.2, 5.4, 0.12, '#e8e8e2'), 0, 2.7, -0.84)); for (const x of [-1.04, 1.04]) fr.add(at(box(0.12, 5.4, 1.8, '#e8e8e2'), x, 2.7, 0));
  fr.add(at(box(2.2, 0.12, 1.8, '#e8e8e2'), 0, 5.34, 0)); fr.add(at(box(2.2, 0.5, 1.8, '#d8d8d2'), 0, 0.25, 0));
  const inside = new THREE.Mesh(new THREE.PlaneGeometry(1.9, 5.0), new THREE.MeshBasicMaterial({ color: '#f2f8fb' })); inside.position.set(0, 2.7, -0.8); fr.add(inside);   // back wall of the fridge (behind the jars)
  for (const y of [1.5, 2.8, 4.0]) fr.add(at(box(1.9, 0.05, 1.5, '#dfe8ee', { ol: 0.3 }), 0, y, 0.1));
  const must = new THREE.Group(); must.position.set(-0.4, 2.85, 0.4); must.add(at(cyl(0.13, 0.13, 0.5, '#f2c94c', { seg: 12, ol: 0.5 }), 0, 0.25, 0)); must.add(at(cyl(0.06, 0.08, 0.14, '#d0402e', { seg: 10, ol: 0.4 }), 0, 0.57, 0)); fr.add(must);
  const pick = new THREE.Group(); pick.position.set(0.4, 2.85, 0.35); pick.add(at(cyl(0.2, 0.2, 0.55, '#a8d89a', { seg: 14, ol: 0.5 }), 0, 0.28, 0)); pick.add(at(cyl(0.21, 0.21, 0.1, '#e8e2d2', { seg: 14, ol: 0.4 }), 0, 0.6, 0)); fr.add(pick);
  const fglow = glowSprite('rgba(220,240,255,0.7)', 2.4); fglow.position.set(0, 3.0, 1.2); fr.add(fglow); fglow.visible = false; S.fridgeGlow = fglow;
  const fh = new THREE.Group(); fh.position.set(-1.1, 0, 0.92); fr.add(fh); S.fridgeDoor = fh;
  fh.add(at(box(2.2, 5.4, 0.14, '#f4f4ee'), 1.1, 2.7, 0)); fh.add(at(box(0.1, 1.2, 0.1, '#9aa3b4', { ol: 0.3 }), 1.9, 3.2, 0.1));
  // the note on the counter
  const note = noteProp(); note.rotation.x = -PI / 2; note.rotation.z = 0.2; note.position.set(-1.6, 2.25, -D / 2 + 0.9); S.root.add(note); S.note = note;
  S.root.add(at(box(2, 0.12, 2, '#a8784a'), -3.5, 2.0, 2)); S.root.add(at(cyl(0.08, 0.08, 2, '#7a5232', { seg: 6 }), -3.5, 1.0, 2));
  S.mark('jackie', 0.4, -1.6, PI); S.mark('mc', -1.6, 0.6, PI * 0.85); S.mark('fridge', W / 2 - 1.8, -1.4, PI);
  return S;
}

// ================================================================= WALK HOME (sunset street)
export function buildWalkHome(ox) {
  const S = mk('walkHome', ox); S.bg.set('#f2a58a');
  const sky = canvasTex(4096, 768, (ctx, w, h) => { resetSeed(71); const g = ctx.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#6a7ac0'); g.addColorStop(0.55, '#f2a58a'); g.addColorStop(1, '#f6d8a0'); ctx.fillStyle = g; ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = 'rgba(255,240,220,0.7)'; for (let i = 0; i < 8; i++) { const x = rand() * w, y = h * (0.15 + rand() * 0.25); ctx.beginPath(); ctx.ellipse(x, y, 140, 20, 0, 0, 7); ctx.fill(); }
    let x = -40; while (x < w) { const hw = 220 + rand() * 140, hh = 180 + rand() * 120, b = h * 0.92, col = ['#e8c8b8', '#c9c8e0', '#e8d0b0', '#d0d8c8'][Math.floor(rand() * 4)]; inkPath(ctx, [[x, b], [x, b - hh], [x + hw / 2, b - hh - 80], [x + hw, b - hh], [x + hw, b]], { width: 5, color: INK, fill: col, close: true });
      for (let k = 0; k < 2; k++) { ctx.fillStyle = rand() < 0.5 ? '#ffd98a' : '#8a9ac8'; ctx.fillRect(x + 30 + k * (hw - 100), b - hh + 50, 60, 54); } ctx.fillStyle = '#5a7a4a'; ctx.beginPath(); ctx.arc(x + hw + 40, b - 100, 70, 0, 7); ctx.fill(); x += hw + 100; } });
  const dome = new THREE.Mesh(new THREE.CylinderGeometry(70, 70, 40, 48, 1, true), new THREE.MeshBasicMaterial({ map: sky, side: THREE.BackSide })); dome.position.y = 14; S.root.add(dome);
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(160, 160), new THREE.MeshBasicMaterial({ color: '#86a870' })); ground.rotation.x = -PI / 2; S.root.add(ground);
  const road = new THREE.Mesh(new THREE.PlaneGeometry(12, 160), basic(rep(canvasTex(128, 256, (ctx, w, h) => { ctx.fillStyle = '#6a6e7a'; ctx.fillRect(0, 0, w, h); ctx.fillStyle = '#f2e2a8'; ctx.fillRect(w / 2 - 4, 0, 8, h * 0.5); }), 1, 12))); road.rotation.x = -PI / 2; road.position.set(9, 0.01, 0); S.root.add(road);
  const walk = new THREE.Mesh(new THREE.PlaneGeometry(4, 160), basic(rep(canvasTex(128, 128, (ctx, w, h) => { ctx.fillStyle = '#d8d0c0'; ctx.fillRect(0, 0, w, h); inkPath(ctx, [[0, 2], [w, 2]], { width: 3, color: 'rgba(80,70,60,0.5)' }); }), 1, 40))); walk.rotation.x = -PI / 2; walk.position.set(1, 0.02, 0); S.root.add(walk);
  for (let z = -60; z < 60; z += 14) { const tr = new THREE.Group(); tr.position.set(-3.5, 0, z); tr.add(at(cyl(0.3, 0.4, 4, '#7a5232', { seg: 10 }), 0, 2, 0)); const l = toonMesh(new THREE.IcosahedronGeometry(2.6, 1), toonMat('#6a9a5a')); l.position.y = 5.2; tr.add(l); S.root.add(tr); }
  for (let z = -56; z < 60; z += 20) { const lp = new THREE.Group(); lp.position.set(3.4, 0, z); lp.add(at(cyl(0.1, 0.13, 8, '#3a3e4a', { seg: 8 }), 0, 4, 0)); lp.add(at(box(0.6, 0.3, 0.6, '#3a3e4a'), 0, 8, 0)); S.root.add(lp); }
  S.mark('start', 1, 10, PI); S.mark('mid', 1, 0, PI);
  return S;
}
