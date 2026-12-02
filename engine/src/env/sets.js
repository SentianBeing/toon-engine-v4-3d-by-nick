// Every location for "What If Your Crush Became a Ghost" (after the funeral), in the chapel's style:
// cel-shaded 3D props with ink outlines + hand-painted 2D walls/backdrops (unlit, so characters keep white skin).
// Each builder returns { name, root, origin, marks, bg, update(t), crowds, extra... }. Sets live far apart on X;
// the director shows one at a time. Marks are WORLD positions.
import * as THREE from 'three';
import { toonMat, toonMesh, canvasTex, inkPath, curve, rand, resetSeed, INK } from '../toon.js';
import { latheBody, limb, ball } from '../parts.js';
import { Crowd3D } from './crowd3d.js';

const V = (x, y, z) => new THREE.Vector3(x, y, z);
const PI = Math.PI;

// ---------------------------------------------------------------- helpers
function mk(name, ox) {
  const root = new THREE.Group(); root.name = name; root.position.x = ox; root.visible = false;
  const S = { name, root, origin: V(ox, 0, 0), marks: {}, crowds: [], anims: [], bg: new THREE.Color('#20242e') };
  S.w = (x, y = 0, z = 0) => V(ox + x, y, z);
  S.mark = (k, x, z, rot = 0, y = 0) => (S.marks[k] = { p: S.w(x, y, z), rot });
  S.update = (t) => { for (const a of S.anims) a(t); for (const c of S.crowds) c.update(t); };
  return S;
}
const box = (w, h, d, color, o = {}) => toonMesh(new THREE.BoxGeometry(w, h, d), o.mat || toonMat(color, o), { outlineScale: o.ol ?? 0.8, outline: o.outline });
const cyl = (r1, r2, h, color, o = {}) => toonMesh(new THREE.CylinderGeometry(r1, r2, h, o.seg || 20), o.mat || toonMat(color, o), { outlineScale: o.ol ?? 0.7, outline: o.outline });
const at = (m, x, y, z, ry = 0) => { m.position.set(x, y, z); m.rotation.y = ry; return m; };
const plane = (w, h, tex, o = {}) => new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: tex, transparent: !!o.transparent, side: o.side ?? THREE.FrontSide, depthWrite: o.depthWrite ?? true }));
function wallTex(w, h, base, draw, { seed = 1, lines = null } = {}) {
  return canvasTex(w, h, (ctx) => { resetSeed(seed); ctx.fillStyle = base; ctx.fillRect(0, 0, w, h); if (lines) for (let y = 0; y < h; y += lines.step) inkPath(ctx, [[0, y], [w, y]], { width: lines.width || 3, color: lines.color, jitter: 1.5 }); draw && draw(ctx, w, h); });
}
function room(S, { w, d, h, floor, walls, ceil = '#e8e4dc' }) {
  // floor (unlit painted), 4 painted walls facing inward, ceiling
  const f = plane(w, d, floor); f.rotation.x = -PI / 2; S.root.add(f);
  const mkWall = (tex, W, x, z, ry) => { const m = plane(W, h, tex); m.position.set(x, h / 2, z); m.rotation.y = ry; S.root.add(m); return m; };
  S.walls = { back: mkWall(walls.back, w, 0, -d / 2, 0), front: mkWall(walls.front || walls.back, w, 0, d / 2, PI), left: mkWall(walls.left, d, -w / 2, 0, PI / 2), right: mkWall(walls.right || walls.left, d, w / 2, 0, -PI / 2) };
  const c = new THREE.Mesh(new THREE.PlaneGeometry(w, d), new THREE.MeshBasicMaterial({ color: ceil })); c.rotation.x = PI / 2; c.position.y = h; S.root.add(c);
}
function tiles(w, h, a, b, n = 8, grout = '#00000022') {
  return canvasTex(512, 512, (ctx) => { const s = 512 / n; for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) { ctx.fillStyle = (i + j) % 2 ? a : b; ctx.fillRect(i * s, j * s, s, s); } ctx.strokeStyle = grout; ctx.lineWidth = 3; for (let i = 0; i <= n; i++) { ctx.beginPath(); ctx.moveTo(i * s, 0); ctx.lineTo(i * s, 512); ctx.moveTo(0, i * s); ctx.lineTo(512, i * s); ctx.stroke(); } });
}
const rep = (t, x, y) => { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(x, y); return t; };
function windowArt(ctx, x, y, w, h, sky, { night = false, frame = '#f4f2ec', bars = true, curtains = null, extra = null } = {}) {
  const g = ctx.createLinearGradient(0, y, 0, y + h); sky.forEach((c, i) => g.addColorStop(i / (sky.length - 1), c)); ctx.fillStyle = g; ctx.fillRect(x, y, w, h);
  if (night) { for (let i = 0; i < 25; i++) { ctx.fillStyle = 'rgba(255,255,255,0.8)'; ctx.fillRect(x + rand() * w, y + rand() * h * 0.6, 2, 2); } ctx.fillStyle = '#f6f1d0'; ctx.beginPath(); ctx.arc(x + w * 0.75, y + h * 0.25, Math.min(w, h) * 0.09, 0, 7); ctx.fill(); }
  else { ctx.fillStyle = 'rgba(255,255,255,0.85)'; for (let i = 0; i < 3; i++) { const cx = x + w * (0.2 + i * 0.3), cy = y + h * (0.25 + (i % 2) * 0.12); ctx.beginPath(); ctx.ellipse(cx, cy, w * 0.11, h * 0.05, 0, 0, 7); ctx.ellipse(cx + w * 0.06, cy - h * 0.03, w * 0.07, h * 0.05, 0, 0, 7); ctx.fill(); } }
  extra && extra(ctx);
  ctx.strokeStyle = frame; ctx.lineWidth = 14; ctx.strokeRect(x, y, w, h);
  if (bars) { ctx.lineWidth = 9; ctx.beginPath(); ctx.moveTo(x + w / 2, y); ctx.lineTo(x + w / 2, y + h); ctx.moveTo(x, y + h / 2); ctx.lineTo(x + w, y + h / 2); ctx.stroke(); }
  inkPath(ctx, [[x - 7, y - 7], [x + w + 7, y - 7], [x + w + 7, y + h + 7], [x - 7, y + h + 7]], { width: 5, color: INK, close: true });
  if (curtains) for (const s of [0, 1]) { const cx = s ? x + w - w * 0.12 : x - w * 0.08; inkPath(ctx, [[cx, y - 20], [cx + w * 0.2, y - 20], [cx + w * 0.14 + (s ? 10 : -10), y + h + 30], [cx + (s ? 30 : -10), y + h + 30]], { width: 5, color: INK, fill: curtains, close: true }); }
}
function poster(ctx, x, y, w, h, bg, title, { color = '#ffffff', size = 40, sub = null, rot = 0, draw = null } = {}) {
  ctx.save(); ctx.translate(x + w / 2, y + h / 2); ctx.rotate(rot); ctx.translate(-w / 2, -h / 2);
  ctx.fillStyle = bg; ctx.fillRect(0, 0, w, h); inkPath(ctx, [[0, 0], [w, 0], [w, h], [0, h]], { width: 5, color: INK, close: true });
  draw && draw(ctx, w, h);
  ctx.fillStyle = color; ctx.textAlign = 'center'; ctx.font = `900 ${size}px Nunito, Arial Black, Arial`;
  String(title).split('\n').forEach((l, i) => ctx.fillText(l, w / 2, h * 0.32 + i * size * 1.1));
  if (sub) { ctx.font = `700 ${size * 0.5}px Nunito, Arial`; ctx.fillText(sub, w / 2, h * 0.85); }
  ctx.restore();
}
function glowSprite(color = 'rgba(255,230,170,1)', size = 1) {
  const t = canvasTex(128, 128, (ctx, w, h) => { const g = ctx.createRadialGradient(64, 64, 0, 64, 64, 64); g.addColorStop(0, color); g.addColorStop(1, 'rgba(0,0,0,0)'); ctx.fillStyle = g; ctx.fillRect(0, 0, w, h); });
  const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: t, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending })); s.scale.setScalar(size); return s;
}
function chair(color = '#8a5a3a') {
  const g = new THREE.Group();
  g.add(at(box(1.2, 0.12, 1.1, color), 0, 0.9, 0));
  for (const [x, z] of [[-0.5, -0.45], [0.5, -0.45], [-0.5, 0.45], [0.5, 0.45]]) g.add(at(cyl(0.06, 0.06, 0.9, color, { seg: 8 }), x, 0.45, z));
  g.add(at(box(1.2, 1.3, 0.1, color), 0, 1.6, -0.5));
  return g;
}
function stool(color = '#d2a35a') { const g = new THREE.Group(); g.add(at(cyl(0.5, 0.5, 0.12, color), 0, 0.9, 0)); g.add(at(cyl(0.08, 0.12, 0.9, '#4a4a52', { seg: 8 }), 0, 0.45, 0)); return g; }
function tableBox(w, d, h, top = '#c8935a', leg = '#7a5232') {
  const g = new THREE.Group(); g.add(at(box(w, 0.14, d, top), 0, h - 0.07, 0));
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) g.add(at(box(0.14, h - 0.14, 0.14, leg), sx * (w / 2 - 0.2), (h - 0.14) / 2, sz * (d / 2 - 0.2)));
  return g;
}
function tree(h = 7, r = 2.4, leaf = '#4f9a4a', trunk = '#7a5232') {
  const g = new THREE.Group(); g.add(at(cyl(0.3, 0.4, h * 0.55, trunk, { seg: 10 }), 0, h * 0.27, 0));
  const l = toonMesh(new THREE.IcosahedronGeometry(r, 1), toonMat(leaf)); l.position.y = h * 0.7; g.add(l);
  const l2 = toonMesh(new THREE.IcosahedronGeometry(r * 0.7, 1), toonMat(leaf)); l2.position.set(r * 0.6, h * 0.62, 0.3); g.add(l2);
  return g;
}
function lampPost(h = 9) { const g = new THREE.Group(); g.add(at(cyl(0.12, 0.16, h, '#3a3e4a', { seg: 10 }), 0, h / 2, 0)); g.add(at(box(0.7, 0.35, 0.7, '#3a3e4a'), 0, h, 0)); const s = glowSprite('rgba(255,236,190,1)', 3.2); s.position.y = h - 0.3; g.add(s); g.userData.glow = s; return g; }

// ---------------------------------------------------------------- painted backdrops
function houseRowTex({ night = false, dusk = false } = {}) {
  return canvasTex(2048, 512, (ctx, w, h) => {
    resetSeed(night ? 21 : 22);
    const sky = ctx.createLinearGradient(0, 0, 0, h);
    if (night) { sky.addColorStop(0, '#0c1634'); sky.addColorStop(1, '#2a3a66'); } else if (dusk) { sky.addColorStop(0, '#6a7ac0'); sky.addColorStop(0.6, '#f2a58a'); sky.addColorStop(1, '#f6c98a'); } else { sky.addColorStop(0, '#9cc8ee'); sky.addColorStop(1, '#dcefff'); }
    ctx.fillStyle = sky; ctx.fillRect(0, 0, w, h);
    if (night) for (let i = 0; i < 80; i++) { ctx.fillStyle = 'rgba(255,255,255,0.8)'; ctx.fillRect(rand() * w, rand() * h * 0.45, 2, 2); }
    let x = -40;
    while (x < w) {
      const hw = 180 + rand() * 120, hh = 150 + rand() * 90, base = h * 0.92, col = night ? ['#2a2f45', '#33384f', '#2b3348'][Math.floor(rand() * 3)] : ['#e8d6b8', '#c9dbe8', '#e8c7b8', '#d8e6c8', '#f0e4c8'][Math.floor(rand() * 5)];
      inkPath(ctx, [[x, base], [x, base - hh], [x + hw / 2, base - hh - 70], [x + hw, base - hh], [x + hw, base]], { width: 5, color: INK, fill: col, close: true });
      inkPath(ctx, [[x - 10, base - hh + 2], [x + hw / 2, base - hh - 72], [x + hw + 10, base - hh + 2]], { width: 7, color: INK, fill: night ? '#1d2133' : ['#8a4a3a', '#5a6a8a', '#6a5a4a'][Math.floor(rand() * 3)], close: true });
      for (let k = 0; k < 2; k++) { const lit = night ? rand() < 0.7 : false; ctx.fillStyle = lit ? '#ffd98a' : night ? '#1b2238' : '#9fc4e6'; const wx = x + 25 + k * (hw - 90), wy = base - hh + 40; ctx.fillRect(wx, wy, 55, 50); inkPath(ctx, [[wx, wy], [wx + 55, wy], [wx + 55, wy + 50], [wx, wy + 50]], { width: 4, color: INK, close: true }); }
      ctx.fillStyle = night ? '#141826' : '#7a5232'; ctx.fillRect(x + hw / 2 - 20, base - 70, 40, 70);
      // trees between houses
      ctx.fillStyle = night ? '#1b2a22' : '#5aa05a'; ctx.beginPath(); ctx.arc(x + hw + 30, base - 90, 55, 0, 7); ctx.fill(); ctx.fillStyle = night ? '#141a16' : '#7a5232'; ctx.fillRect(x + hw + 24, base - 40, 12, 40);
      x += hw + 80;
    }
    ctx.fillStyle = night ? '#141b18' : '#7ab070'; ctx.fillRect(0, h * 0.92, w, h * 0.08);
  });
}

// ================================================================= BEDROOM
export function buildBedroom(ox) {
  const S = mk('bedroom', ox); S.bg.set('#2a2d3a');
  const wallBase = '#a9c6d8';
  const backDraw = (night) => (ctx, w, h) => {
    windowArt(ctx, w * 0.55, h * 0.2, w * 0.24, h * 0.36, night ? ['#0b1430', '#28396a'] : ['#8cc4f0', '#d8eefc'], { night, curtains: '#f28a2e' });
    poster(ctx, w * 0.12, h * 0.2, w * 0.1, h * 0.25, '#f4f1ea', '', { draw: (c, pw, ph) => { inkPath(c, curve(t => [pw * 0.2 + t * pw * 0.6, ph * 0.6 - Math.sin(t * 6) * ph * 0.15], 30), { width: 4 }); inkPath(c, curve(t => [pw * 0.5 + Math.cos(t * 6.3) * pw * 0.2, ph * 0.35 + Math.sin(t * 6.3) * pw * 0.2], 30), { width: 4 }); } });
    poster(ctx, w * 0.25, h * 0.15, w * 0.09, h * 0.2, '#f4f1ea', '', { draw: (c, pw, ph) => { for (let k = 0; k < 5; k++) inkPath(c, [[pw * 0.15, ph * (0.2 + k * 0.14)], [pw * (0.5 + rand() * 0.35), ph * (0.2 + k * 0.14)]], { width: 3 }); } });
    poster(ctx, w * 0.86, h * 0.14, w * 0.11, h * 0.08, '#2a5ad8', 'MATH CAMP', { size: 24, rot: -0.08 });
  };
  const back = { day: wallTex(2048, 1024, wallBase, backDraw(false), { seed: 3 }), night: wallTex(2048, 1024, wallBase, backDraw(true), { seed: 3 }) };
  const side = wallTex(2048, 1024, wallBase, (ctx, w, h) => { ctx.fillStyle = '#8fb0c4'; ctx.fillRect(0, h * 0.82, w, h * 0.18); inkPath(ctx, [[0, h * 0.82], [w, h * 0.82]], { width: 5, color: INK });
    poster(ctx, w * 0.6, h * 0.25, w * 0.12, h * 0.3, '#f6d55a', 'DRAW\nEVERY\nDAY', { color: '#1b2142', size: 34 }); }, { seed: 4 });
  const frontT = wallTex(2048, 1024, wallBase, (ctx, w, h) => { ctx.fillStyle = '#f4f1ea'; ctx.fillRect(w * 0.4, h * 0.18, w * 0.16, h * 0.82); inkPath(ctx, [[w * 0.4, h], [w * 0.4, h * 0.18], [w * 0.56, h * 0.18], [w * 0.56, h]], { width: 6, color: INK }); ctx.fillStyle = '#c9a24a'; ctx.beginPath(); ctx.arc(w * 0.54, h * 0.62, 10, 0, 7); ctx.fill();
    ctx.fillStyle = '#f4f1ea'; ctx.fillRect(w * 0.62, h * 0.55, 30, 50); inkPath(ctx, [[w * 0.62, h * 0.55], [w * 0.62 + 30, h * 0.55], [w * 0.62 + 30, h * 0.55 + 50], [w * 0.62, h * 0.55 + 50]], { width: 3, color: INK, close: true }); }, { seed: 5 });
  room(S, { w: 14, d: 12, h: 7.5, floor: rep(wallTex(256, 256, '#b98a5a', null, { lines: { step: 64, color: '#8a5a32', width: 4 } }), 4, 4), walls: { back: back.night, left: side, right: side, front: frontT }, ceil: '#e8e6e0' });
  S.setNight = (night) => { S.walls.back.material.map = night ? back.night : back.day; S.walls.back.material.needsUpdate = true; S.lamp.visible = !night || S.lampOn; };
  // bed (head against the back wall, x in [-4.2,-0.6])
  const bed = new THREE.Group(); bed.position.set(-2.4, 0, -3.5); S.root.add(bed);
  bed.add(at(box(3.8, 0.7, 5.2, '#7a4a2a'), 0, 0.35, 0));
  bed.add(at(box(3.6, 0.45, 5.0, '#f4f4f2'), 0, 0.92, 0));
  bed.add(at(box(3.9, 2.4, 0.25, '#7a4a2a'), 0, 1.2, -2.6));
  const blanket = box(3.7, 0.22, 3.2, '#f28a2e'); blanket.position.set(0, 1.2, 0.95); bed.add(blanket); S.blanket = blanket;
  const pillow = toonMesh(new THREE.SphereGeometry(1, 24, 12), toonMat('#ffffff')); pillow.scale.set(1.65, 0.28, 0.62); pillow.position.set(0, 1.36, -1.75); bed.add(pillow);
  S.bedTop = 1.15; S.pillowY = 1.55;
  // desk + lamp + sketchbook
  const desk = tableBox(3.2, 1.6, 1.9, '#d8b07a', '#8a6a42'); desk.position.set(4.6, 0, -4.6); S.root.add(desk);
  const ch = chair('#3f6ac8'); ch.position.set(4.6, 0, -3.2); ch.rotation.y = PI; S.root.add(ch);
  const lampG = new THREE.Group(); lampG.position.set(5.6, 1.9, -5.0); S.root.add(lampG);
  lampG.add(at(cyl(0.25, 0.3, 0.1, '#2a2a32'), 0, 0.05, 0)); lampG.add(at(cyl(0.04, 0.04, 1.0, '#2a2a32', { seg: 6 }), 0, 0.55, 0)); lampG.add(at(cyl(0.18, 0.4, 0.45, '#f6d55a'), 0, 1.1, 0.1));
  S.lamp = glowSprite('rgba(255,225,150,1)', 3.5); S.lamp.position.set(5.6, 2.8, -4.9); S.root.add(S.lamp); S.lampOn = true;
  const sketch = box(0.9, 0.06, 0.7, '#f4f1ea'); sketch.position.set(4.2, 1.95, -4.5); sketch.rotation.y = 0.2; S.root.add(sketch);
  // whiteboard on a stand (texture redrawn by the episode)
  const wb = new THREE.Group(); wb.position.set(2.0, 0, -1.2); wb.rotation.y = -0.35; S.root.add(wb);
  for (const x of [-1.7, 1.7]) wb.add(at(cyl(0.06, 0.06, 5.2, '#8a8f9a', { seg: 8 }), x, 2.6, 0));
  S.wbCanvas = canvasTex(1024, 640, (ctx, w, h) => { ctx.fillStyle = '#fbfbf8'; ctx.fillRect(0, 0, w, h); });
  const wbPanel = box(3.6, 2.3, 0.1, '#ffffff', { mat: [toonMat('#e8e8ec'), toonMat('#e8e8ec'), toonMat('#e8e8ec'), toonMat('#e8e8ec'), new THREE.MeshBasicMaterial({ map: S.wbCanvas }), toonMat('#e8e8ec')] });
  wbPanel.position.set(0, 3.7, 0); wb.add(wbPanel); S.wb = wb; S.wbPanel = wbPanel;
  // closet: freestanding wardrobe against the left wall, doors open, hoodies on the rail
  const cl = new THREE.Group(); cl.position.set(-6.2, 0, 2.2); cl.rotation.y = PI / 2; S.root.add(cl);
  cl.add(at(box(4.2, 6.2, 0.2, '#e8dcc6'), 0, 3.1, -1.1));
  for (const x of [-2.1, 2.1]) cl.add(at(box(0.2, 6.2, 2.4, '#e8dcc6'), x, 3.1, 0));
  cl.add(at(box(4.4, 0.2, 2.4, '#d8ccb6'), 0, 6.2, 0)); cl.add(at(box(4.4, 0.2, 2.4, '#d8ccb6'), 0, 0.1, 0));
  for (const s of [-1, 1]) { const door = box(2.1, 6.0, 0.12, '#f0e6d2'); door.position.set(s * 3.1, 3.1, 1.3); door.rotation.y = s * 0.9; cl.add(door); }
  cl.add(at(cyl(0.05, 0.05, 4.0, '#9a9aa4', { seg: 6 }), 0, 5.2, -0.1)); cl.children.at(-1).rotation.z = PI / 2;
  const hoodieTex = (col, txt) => canvasTex(256, 320, (ctx, w, h) => { ctx.fillStyle = col; ctx.fillRect(0, 0, w, h); inkPath(ctx, [[w * 0.3, h * 0.62], [w * 0.7, h * 0.62], [w * 0.75, h * 0.9], [w * 0.25, h * 0.9]], { width: 4, color: INK }); if (txt) { ctx.fillStyle = '#ffffff'; ctx.font = '900 34px Nunito, Arial'; ctx.textAlign = 'center'; txt.split('\n').forEach((l, i) => ctx.fillText(l, w / 2, h * 0.35 + i * 38)); } });
  S.hoodies = [];
  [['#f28a2e', null, -1.4], ['#f28a2e', null, -0.75], ['#7a8088', 'MATH\nCAMP\n2021', -0.1], ['#f5953a', null, 0.55], ['#1c1d24', null, 1.35]].forEach(([col, txt, x], i) => {
    const hg = new THREE.Group(); hg.position.set(x, 5.2, -0.1 - (i === 4 ? 0.5 : 0));
    const body = toonMesh(new THREE.BoxGeometry(1.0, 1.45, 0.25), [toonMat(col), toonMat(col), toonMat(col), toonMat(col), toonMat('#ffffff', { map: hoodieTex(col, txt) }), toonMat(col)]);
    body.position.y = -0.95; hg.add(body);
    for (const s of [-1, 1]) { const sl = limb(0.13, 1.1, col); sl.position.set(s * 0.55, -0.35, 0); sl.rotation.z = s * 0.25; hg.add(sl); }
    hg.add(at(cyl(0.02, 0.02, 0.5, '#9a9aa4', { seg: 5 }), 0, -0.1, 0));
    hg.rotation.y = PI / 2 * (i === 4 ? 0 : 1) * 0.0; cl.add(hg); S.hoodies.push(hg);
  });
  S.closet = cl; S.jacket = S.hoodies[4];
  // rug
  const rug = plane(4.5, 3, canvasTex(256, 170, (ctx, w, h) => { ctx.fillStyle = '#2fb3a3'; ctx.fillRect(0, 0, w, h); ctx.strokeStyle = '#f4f1ea'; ctx.lineWidth = 8; ctx.strokeRect(14, 14, w - 28, h - 28); })); rug.rotation.x = -PI / 2; rug.position.set(1.0, 0.02, 1.5); S.root.add(rug);
  // marks
  S.mark('bedMC', -2.95, -3.9); S.mark('bedZoe', -1.85, -3.9);
  S.mark('wbFront', 1.1, 0.9, PI - 0.35); S.mark('wbSide', 3.6, 0.5, PI - 0.9);
  S.mark('closetFront', -3.4, 2.2, -PI / 2); S.mark('mid', 0, 1.5, 0); S.mark('deskChair', 4.6, -3.2, PI);
  return S;
}

// ================================================================= KITCHEN / DINING
export function buildKitchen(ox) {
  const S = mk('kitchen', ox); S.bg.set('#2a2622');
  const wall = '#f2e2c4';
  const back = wallTex(2048, 1024, wall, (ctx, w, h) => {
    // cabinets, counter, fridge, window, clock, the MARCH calendar
    ctx.fillStyle = '#6aa0b8'; for (let i = 0; i < 4; i++) { const x = w * 0.08 + i * w * 0.1; ctx.fillRect(x, h * 0.12, w * 0.09, h * 0.22); inkPath(ctx, [[x, h * 0.12], [x + w * 0.09, h * 0.12], [x + w * 0.09, h * 0.34], [x, h * 0.34]], { width: 4, color: INK, close: true }); }
    ctx.fillStyle = '#e8e2d6'; ctx.fillRect(w * 0.06, h * 0.58, w * 0.44, h * 0.42); ctx.fillStyle = '#c9b89a'; ctx.fillRect(w * 0.06, h * 0.56, w * 0.44, h * 0.04);
    inkPath(ctx, [[w * 0.06, h * 0.56], [w * 0.5, h * 0.56]], { width: 5, color: INK });
    ctx.fillStyle = '#e9edf2'; ctx.fillRect(w * 0.53, h * 0.18, w * 0.1, h * 0.82); inkPath(ctx, [[w * 0.53, h], [w * 0.53, h * 0.18], [w * 0.63, h * 0.18], [w * 0.63, h]], { width: 5, color: INK }); inkPath(ctx, [[w * 0.53, h * 0.45], [w * 0.63, h * 0.45]], { width: 4, color: INK });
    windowArt(ctx, w * 0.68, h * 0.16, w * 0.2, h * 0.3, ['#1b2650', '#f2a26a'], { curtains: '#e86a6a' });
    ctx.fillStyle = '#ffffff'; ctx.beginPath(); ctx.arc(w * 0.94, h * 0.2, 44, 0, 7); ctx.fill(); inkPath(ctx, curve(t => [w * 0.94 + Math.cos(t * 6.29) * 44, h * 0.2 + Math.sin(t * 6.29) * 44], 30), { width: 5, color: INK }); inkPath(ctx, [[w * 0.94, h * 0.2], [w * 0.94, h * 0.2 - 30]], { width: 4, color: INK }); inkPath(ctx, [[w * 0.94, h * 0.2], [w * 0.94 + 22, h * 0.2 + 6]], { width: 4, color: INK });
    poster(ctx, w * 0.9, h * 0.36, w * 0.08, h * 0.24, '#ffffff', 'MARCH', { color: '#d0402e', size: 30, draw: (c, pw, ph) => { c.strokeStyle = '#9aa0ae'; c.lineWidth = 2; for (let r = 0; r < 4; r++) for (let k = 0; k < 5; k++) c.strokeRect(10 + k * (pw - 20) / 5, ph * 0.45 + r * 22, (pw - 20) / 5, 22); } });
  }, { seed: 6 });
  const side = wallTex(2048, 1024, wall, (ctx, w, h) => { ctx.fillStyle = '#e4cfa8'; ctx.fillRect(0, h * 0.7, w, h * 0.3); inkPath(ctx, [[0, h * 0.7], [w, h * 0.7]], { width: 5, color: INK }); poster(ctx, w * 0.4, h * 0.25, w * 0.14, h * 0.22, '#9fc4e6', '', { draw: (c, pw, ph) => { c.fillStyle = '#5aa05a'; c.beginPath(); c.arc(pw / 2, ph * 0.6, pw * 0.25, 0, 7); c.fill(); } }); }, { seed: 7 });
  room(S, { w: 16, d: 14, h: 7.5, floor: rep(tiles(512, 512, '#e8e2d6', '#c8bfae', 4), 6, 6), walls: { back, left: side }, ceil: '#f2ece2' });
  const table = tableBox(5.4, 2.8, 1.85, '#b98a5a', '#7a5232'); S.root.add(table);
  const seats = { mc: [-1.25, 1.95, PI], sister: [1.25, 1.95, PI], mom: [0, -2.05, 0], extra: [-3.6, 0.0, PI / 2] };
  for (const k of ['mc', 'sister', 'mom']) { const [x, z, r] = seats[k]; const c = chair('#6a4a32'); c.position.set(x, 0, z + (r ? 0.12 : -0.12)); c.rotation.y = r === PI ? PI : 0; /* back board behind the sitter */ S.root.add(c); S.mark('seat_' + k, x, z, r === PI ? PI : 0); }
  // plates, dumplings, bowls, chopsticks
  const dumplingTex = canvasTex(128, 64, (ctx, w, h) => { ctx.fillStyle = '#fbf6e8'; ctx.fillRect(0, 0, w, h); for (let i = 0; i < 6; i++) inkPath(ctx, [[10 + i * 20, 8], [16 + i * 20, 40]], { width: 3, color: '#c9b88a' }); });
  S.dumplings = [];
  const plateAt = (x, z, n) => {
    const p = cyl(0.62, 0.5, 0.08, '#ffffff', { seg: 28 }); p.position.set(x, 1.9, z); S.root.add(p);
    for (let i = 0; i < n; i++) { const d = toonMesh(new THREE.SphereGeometry(1, 16, 10, 0, PI * 2, 0, PI / 2), toonMat('#ffffff', { map: dumplingTex }), { outlineScale: 0.6 }); d.scale.set(0.2, 0.17, 0.13); d.position.set(x + (i - (n - 1) / 2) * 0.33, 1.94, z + (i % 2) * 0.12); d.rotation.y = 0.3 * i; S.root.add(d); S.dumplings.push(d); }
    for (const s of [-1, 1]) { const st = cyl(0.015, 0.015, 1.0, '#c9803a', { seg: 5, ol: 0.4 }); st.rotation.x = PI / 2; st.position.set(x + 0.75 + s * 0.04, 1.95, z); S.root.add(st); }
  };
  plateAt(-1.25, 0.85, 3); plateAt(1.25, 0.85, 3); plateAt(0, -0.85, 3);
  S.mcPlate = S.w(-1.25, 1.95, 0.85);
  const bowl = latheBody([[0, 0], [0.45, 0], [0.62, 0.3], [0.64, 0.42], [0, 0.42]], toonMat('#e86a4a'), { zScale: 1 }); bowl.position.set(0, 1.92, 0); S.root.add(bowl);
  for (let i = 0; i < 6; i++) { const d = toonMesh(new THREE.SphereGeometry(1, 14, 8, 0, PI * 2, 0, PI / 2), toonMat('#ffffff', { map: dumplingTex }), { outlineScale: 0.6 }); d.scale.set(0.18, 0.15, 0.12); d.position.set(Math.cos(i) * 0.3, 2.3, Math.sin(i) * 0.3); S.root.add(d); }
  const pend = new THREE.Group(); pend.position.set(0, 6.0, 0); S.root.add(pend); pend.add(at(cyl(0.02, 0.02, 1.5, '#2a2a32', { seg: 5 }), 0, 0.75, 0)); pend.add(at(cyl(0.3, 0.9, 0.6, '#f6d55a'), 0, -0.2, 0));
  const pg = glowSprite('rgba(255,230,170,1)', 4); pg.position.set(0, 5.6, 0); S.root.add(pg);
  S.mark('zoeByMC', -2.75, 1.7, PI * 0.82);
  return S;
}

// ================================================================= HOUSE EXTERIOR (lawn, porch, mailbox, street)
export function buildExterior(ox) {
  const S = mk('exterior', ox); S.bg.set('#0c1634');
  const grass = rep(canvasTex(256, 256, (ctx, w, h) => { resetSeed(8); ctx.fillStyle = '#4f8f4a'; ctx.fillRect(0, 0, w, h); for (let i = 0; i < 300; i++) { ctx.strokeStyle = rand() < 0.5 ? '#3f7a3c' : '#62a35a'; ctx.lineWidth = 2; const x = rand() * w, y = rand() * h; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + (rand() - 0.5) * 6, y - 8); ctx.stroke(); } }), 10, 8);
  const lawn = plane(80, 26, grass); lawn.rotation.x = -PI / 2; lawn.position.set(0, 0, 6.5); S.root.add(lawn);
  const side = plane(80, 3.2, rep(wallTex(256, 64, '#b9b9b2', null, { lines: null }), 20, 1)); side.rotation.x = -PI / 2; side.position.set(0, 0.03, 21.1); S.root.add(side);
  const road = plane(80, 12, rep(canvasTex(256, 128, (ctx, w, h) => { ctx.fillStyle = '#3a3c44'; ctx.fillRect(0, 0, w, h); ctx.fillStyle = '#f2d27a'; ctx.fillRect(0, h * 0.48, w * 0.5, 6); }), 12, 1)); road.rotation.x = -PI / 2; road.position.set(0, 0.01, 28.7); S.root.add(road);
  const curb = box(80, 0.25, 0.4, '#a9a9a2', { outline: false }); curb.position.set(0, 0.12, 22.7); S.root.add(curb);
  const far = plane(160, 22, houseRowTex({ night: true })); far.position.set(0, 9, 52); far.rotation.y = PI; S.root.add(far); S.far = far;
  S.farTex = { night: far.material.map, day: houseRowTex({}) };
  const back = plane(160, 40, canvasTex(16, 256, (ctx, w, h) => { const g = ctx.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#0b1430'); g.addColorStop(1, '#2a3a66'); ctx.fillStyle = g; ctx.fillRect(0, 0, w, h); })); back.position.set(0, 15, -30); S.root.add(back); S.sky = back;
  // the house (front faces +Z), porch + door + doorbell + porch light
  const facade = canvasTex(1024, 640, (ctx, w, h) => {
    resetSeed(9); ctx.fillStyle = '#e8dcc0'; ctx.fillRect(0, 0, w, h);
    for (let y = 20; y < h; y += 26) inkPath(ctx, [[0, y], [w, y]], { width: 2, color: '#c9b894', jitter: 1 });
    const win = (x, y, lit) => { ctx.fillStyle = lit ? '#ffd98a' : '#2a3350'; ctx.fillRect(x, y, 150, 130); inkPath(ctx, [[x, y], [x + 150, y], [x + 150, y + 130], [x, y + 130]], { width: 6, color: INK, close: true }); inkPath(ctx, [[x + 75, y], [x + 75, y + 130]], { width: 4, color: '#f4f2ec' }); inkPath(ctx, [[x, y + 65], [x + 150, y + 65]], { width: 4, color: '#f4f2ec' }); ctx.fillStyle = '#3a6a9a'; ctx.fillRect(x - 30, y, 24, 130); ctx.fillRect(x + 156, y, 24, 130); };
    win(110, 90, true); win(760, 90, false); win(110, 380, true); win(760, 380, true);
    ctx.fillStyle = '#3a6a9a'; ctx.fillRect(w / 2 - 70, h - 300, 140, 300); inkPath(ctx, [[w / 2 - 70, h], [w / 2 - 70, h - 300], [w / 2 + 70, h - 300], [w / 2 + 70, h]], { width: 6, color: INK });
    ctx.fillStyle = '#d4b25a'; ctx.beginPath(); ctx.arc(w / 2 + 45, h - 150, 9, 0, 7); ctx.fill();
    ctx.fillStyle = '#1b2142'; ctx.font = '900 30px Nunito, Arial'; ctx.textAlign = 'center'; ctx.fillText('1127', w / 2, h - 318);
  });
  const house = new THREE.Group(); house.position.set(0, 0, -9); S.root.add(house);
  house.add(at(box(22, 13, 10, '#e8dcc0', { mat: [toonMat('#e0d2b4'), toonMat('#e0d2b4'), toonMat('#e0d2b4'), toonMat('#e0d2b4'), new THREE.MeshBasicMaterial({ map: facade }), toonMat('#e0d2b4')] }), 0, 6.5, 0));
  const roofG = new THREE.CylinderGeometry(0.01, 8.5, 5, 4, 1); roofG.rotateY(PI / 4); const roof = toonMesh(roofG, toonMat('#6a3a32')); roof.scale.set(1.9, 1, 0.9); roof.position.set(0, 15.5, 0); house.add(roof);
  const porch = box(9, 0.6, 3.5, '#b9a88a'); porch.position.set(0, 0.3, -2.25); S.root.add(porch);
  for (const x of [-4.2, 4.2]) { S.root.add(at(cyl(0.18, 0.18, 6.4, '#f4f2ec', { seg: 10 }), x, 3.5, -0.7)); }
  const awning = box(9.6, 0.3, 4.2, '#6a3a32'); awning.position.set(0, 6.8, -2.3); S.root.add(awning);
  const step = box(3, 0.3, 1, '#a9987a'); step.position.set(0, 0.15, 0.0); S.root.add(step);
  S.doorbell = box(0.22, 0.4, 0.12, '#2a2a32', { ol: 0.5 }); S.doorbell.position.set(1.55, 3.0, -3.9); S.root.add(S.doorbell);
  const bellLens = glowSprite('rgba(120,200,255,1)', 0.35); bellLens.position.set(1.55, 3.05, -3.8); S.root.add(bellLens);
  S.porchLight = glowSprite('rgba(255,230,170,1)', 4.5); S.porchLight.position.set(-1.6, 5.2, -3.7); S.root.add(S.porchLight);
  // path stones
  for (let z = 1; z < 20; z += 1.6) { const st = cyl(0.7, 0.7, 0.06, '#b9b9b2', { seg: 14, outline: false }); st.scale.z = 0.7; st.position.set(Math.sin(z * 0.4) * 0.25, 0.03, z); S.root.add(st); }
  // mailbox at the curb (door opens: S.mailDoor.rotation.x)
  const mb = new THREE.Group(); mb.position.set(4.8, 0, 20.2); S.root.add(mb); S.mailbox = mb;
  mb.add(at(box(0.25, 2.6, 0.25, '#7a5232'), 0, 1.3, 0));
  const mbody = toonMesh(new THREE.CylinderGeometry(0.55, 0.55, 1.6, 20, 1, false, 0, PI).rotateZ(PI / 2).rotateY(PI / 2), toonMat('#3a4a6a')); mbody.position.set(0, 2.85, 0); mb.add(mbody);
  mb.add(at(box(1.1, 0.55, 1.6, '#3a4a6a'), 0, 2.6, 0));
  const doorPivot = new THREE.Group(); doorPivot.position.set(0, 2.33, 0.82); mb.add(doorPivot); S.mailDoor = doorPivot;
  const md = box(1.12, 1.05, 0.08, '#33415e'); md.position.set(0, 0.5, 0); doorPivot.add(md);
  const flag = box(0.08, 0.6, 0.25, '#d0402e'); flag.position.set(0.6, 2.9, 0.1); mb.add(flag); S.mailFlag = flag;
  const web = plane(1.0, 0.8, canvasTex(128, 100, (ctx, w, h) => { ctx.strokeStyle = 'rgba(240,240,240,0.9)'; ctx.lineWidth = 1.5; for (let k = 0; k < 8; k++) { ctx.beginPath(); ctx.moveTo(w / 2, h / 2); ctx.lineTo(w / 2 + Math.cos(k * 0.8) * 70, h / 2 + Math.sin(k * 0.8) * 60); ctx.stroke(); } for (let r = 8; r < 60; r += 9) { ctx.beginPath(); ctx.arc(w / 2, h / 2, r, 0, 7); ctx.stroke(); } }), { transparent: true, depthWrite: false });
  web.position.set(0, 2.85, 0.86); mb.add(web); S.web = web;
  S.envelope = box(0.7, 0.04, 0.45, '#5a9ad8', { ol: 0.5 }); S.envelope.position.set(0, 2.45, 0.3); mb.add(S.envelope);
  // street lamps, trees, fences
  for (const x of [-16, 16]) { const l = lampPost(); l.position.set(x, 0, 23.2); S.root.add(l); }
  for (const [x, z] of [[-13, 6], [14, 3], [-18, 14]]) { const t = tree(8, 2.6); t.position.set(x, 0, z); S.root.add(t); }
  // tether ring (10 m) on the ground: S.ring.position/scale/opacity driven by shots
  const ringTex = canvasTex(512, 512, (ctx, w, h) => { ctx.strokeStyle = 'rgba(160,220,255,1)'; ctx.lineWidth = 10; ctx.setLineDash([26, 16]); ctx.beginPath(); ctx.arc(256, 256, 240, 0, 7); ctx.stroke(); const g = ctx.createRadialGradient(256, 256, 200, 256, 256, 250); g.addColorStop(0, 'rgba(160,220,255,0)'); g.addColorStop(1, 'rgba(160,220,255,0.35)'); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(256, 256, 250, 0, 7); ctx.fill(); });
  S.ring = plane(42, 42, ringTex, { transparent: true, depthWrite: false }); S.ring.rotation.x = -PI / 2; S.ring.position.set(0, 0.08, -1.5); S.ring.material.opacity = 0; S.ring.material.blending = THREE.AdditiveBlending; S.root.add(S.ring);
  // invisible-wall ripple
  S.ripple = plane(4, 4, canvasTex(256, 256, (ctx) => { for (let r = 40; r < 128; r += 22) { ctx.strokeStyle = `rgba(170,225,255,${1 - r / 128})`; ctx.lineWidth = 8; ctx.beginPath(); ctx.arc(128, 128, r, 0, 7); ctx.stroke(); } }), { transparent: true, depthWrite: false }); S.ripple.material.blending = THREE.AdditiveBlending; S.ripple.material.opacity = 0; S.root.add(S.ripple);
  // rain (doorbell flashback)
  const N = 2600, pos = new Float32Array(N * 6); resetSeed(31);
  for (let i = 0; i < N; i++) { const x = (rand() - 0.5) * 40, y = rand() * 14, z = -6 + rand() * 34; pos.set([x, y, z, x - 0.05, y + 0.45, z], i * 6); }
  const rg = new THREE.BufferGeometry(); rg.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  S.rain = new THREE.LineSegments(rg, new THREE.LineBasicMaterial({ color: '#c9d6ee', transparent: true, opacity: 0.55 })); S.rain.frustumCulled = false; S.rain.visible = false; S.root.add(S.rain);
  S.rainT = 0;
  S.anims.push((t) => { if (!S.rain.visible) return; const a = S.rain.geometry.attributes.position.array; const dy = (t - S.rainT) * 16; S.rainT = t; for (let i = 0; i < a.length; i += 6) { let y = a[i + 1] - (Math.abs(dy) < 2 ? dy : 0.6); if (y < 0) y += 14; a[i + 1] = y; a[i + 4] = y + 0.45; } S.rain.geometry.attributes.position.needsUpdate = true; });
  // bike (Zoe's) + car headlights
  const bike = new THREE.Group(); S.bike = bike; S.root.add(bike);
  for (const x of [-1.0, 1.0]) { const wh = toonMesh(new THREE.TorusGeometry(0.75, 0.07, 8, 28), toonMat('#1b1d26'), { outlineScale: 0.5 }); wh.position.set(x, 0.8, 0); bike.add(wh); }
  const fr = (a, b, c = '#3fb3a3') => { const v = new THREE.Vector3().subVectors(b, a), m = cyl(0.06, 0.06, v.length(), c, { seg: 6, ol: 0.5 }); m.position.copy(a).addScaledVector(v, 0.5); m.quaternion.setFromUnitVectors(V(0, 1, 0), v.normalize()); bike.add(m); };
  fr(V(-1, 0.8, 0), V(0, 0.85, 0)); fr(V(0, 0.85, 0), V(0.75, 1.75, 0)); fr(V(-1, 0.8, 0), V(-0.35, 1.75, 0)); fr(V(-0.35, 1.75, 0), V(0.75, 1.75, 0)); fr(V(0, 0.85, 0), V(-0.4, 1.95, 0)); fr(V(1, 0.8, 0), V(0.8, 2.1, 0)); fr(V(0.8, 2.1, -0.45), V(0.8, 2.1, 0.45), '#1b1d26');
  bike.add(at(box(0.6, 0.14, 0.3, '#1b1d26'), -0.42, 2.0, 0));
  bike.position.set(-6, 0, 21.1); bike.rotation.y = 0;
  S.headlights = [glowSprite('rgba(255,250,220,1)', 6), glowSprite('rgba(255,250,220,1)', 6)]; S.headlights.forEach(h => { h.material.opacity = 0; S.root.add(h); });
  S.mark('door', 0, -1.6, 0); S.mark('porch', 0.6, -2.4, 0); S.mark('lawnMid', 0.5, 9, 0); S.mark('sidewalk', 0.3, 20.0, 0); S.mark('mailbox', 4.8, 21.4, PI);
  S.setMode = (m) => { // 'night' | 'rain' | 'day'
    const night = m !== 'day'; S.far.material.map = night ? S.farTex.night : S.farTex.day; S.far.material.needsUpdate = true;
    S.sky.material.color.set(night ? '#ffffff' : '#9cc8ee'); S.sky.material.map = night ? S.sky.material.map : null; S.sky.material.needsUpdate = true;
    S.rain.visible = m === 'rain'; S.porchLight.visible = night; S.root.children.forEach(o => { if (o.userData.glow) o.userData.glow.visible = night; });
    S.bg.set(night ? '#0c1634' : '#9cc8ee');
  };
  return S;
}

// ================================================================= PARKING LOT + CAR (after the funeral)
export function buildParking(ox) {
  const S = mk('parking', ox); S.bg.set('#b8c4d4');
  const asphalt = rep(canvasTex(256, 256, (ctx, w, h) => { resetSeed(11); ctx.fillStyle = '#5a5c64'; ctx.fillRect(0, 0, w, h); for (let i = 0; i < 400; i++) { ctx.fillStyle = rand() < 0.5 ? '#50525a' : '#64666e'; ctx.fillRect(rand() * w, rand() * h, 3, 3); } }), 12, 10);
  const g = plane(120, 90, asphalt); g.rotation.x = -PI / 2; g.position.z = 10; S.root.add(g);
  for (let i = -6; i <= 6; i++) { const l = plane(0.25, 6, canvasTex(4, 4, (ctx) => { ctx.fillStyle = '#f4f4f0'; ctx.fillRect(0, 0, 4, 4); })); l.rotation.x = -PI / 2; l.position.set(i * 5.5, 0.02, -1); S.root.add(l); }
  const chapelFront = plane(110, 40, canvasTex(2048, 760, (ctx, w, h) => {
    const sky = ctx.createLinearGradient(0, 0, 0, h); sky.addColorStop(0, '#9fb0c8'); sky.addColorStop(1, '#dde4ec'); ctx.fillStyle = sky; ctx.fillRect(0, 0, w, h);
    resetSeed(12); ctx.fillStyle = '#8f8070'; ctx.fillRect(w * 0.3, h * 0.25, w * 0.4, h * 0.75); inkPath(ctx, [[w * 0.3, h], [w * 0.3, h * 0.25], [w * 0.5, h * 0.05], [w * 0.7, h * 0.25], [w * 0.7, h]], { width: 8, color: INK, fill: '#9a8a78' });
    for (let y = h * 0.3; y < h; y += 34) for (let x = w * 0.3 + ((y / 34) % 2) * 30; x < w * 0.7; x += 60) { ctx.strokeStyle = '#7a6c5e'; ctx.lineWidth = 2; ctx.strokeRect(x, y, 60, 34); }
    ctx.fillStyle = '#4a2f22'; ctx.beginPath(); ctx.moveTo(w * 0.46, h); ctx.lineTo(w * 0.46, h * 0.7); ctx.arc(w * 0.5, h * 0.7, w * 0.04, PI, 0); ctx.lineTo(w * 0.54, h); ctx.fill();
    ctx.fillStyle = '#e2504a'; ctx.beginPath(); ctx.arc(w * 0.5, h * 0.42, 50, 0, 7); ctx.fill(); ctx.fillStyle = '#3f8fd8'; ctx.beginPath(); ctx.arc(w * 0.5, h * 0.42, 28, 0, 7); ctx.fill();
    for (const x of [0.08, 0.2, 0.82, 0.93]) { ctx.fillStyle = '#4f8a4a'; ctx.beginPath(); ctx.arc(w * x, h * 0.72, 90, 0, 7); ctx.fill(); ctx.fillStyle = '#6a4a32'; ctx.fillRect(w * x - 10, h * 0.72, 20, h * 0.28); }
  })); chapelFront.position.set(0, 18, -32); S.root.add(chapelFront);
  // gate (exit): brick pillars + open iron gates
  S.gateX = 32;
  for (const z of [6, 18]) { S.root.add(at(box(1.6, 6, 1.6, '#9a4a3a'), S.gateX, 3, z)); S.root.add(at(box(2, 0.4, 2, '#7a3a2e'), S.gateX, 6.2, z)); }
  for (const [z, r] of [[6.8, -1.2], [17.2, 1.2]]) { const gt = new THREE.Group(); gt.position.set(S.gateX, 0, z); gt.rotation.y = r; S.root.add(gt); for (let k = 0; k < 7; k++) gt.add(at(cyl(0.05, 0.05, 4.6, '#22242c', { seg: 5, ol: 0.5 }), 0, 2.3, k * 0.75)); gt.add(at(box(0.1, 0.12, 5, '#22242c', { ol: 0.5 }), 0, 4.4, 2.3)); }
  for (const [x, z] of [[-30, -10], [-22, 22], [20, -12], [44, 26]]) { const t = tree(9, 3, '#5a9a52'); t.position.set(x, 0, z); S.root.add(t); }
  // other parked cars (simple)
  S.car = makeCar('#3f6ac8'); S.root.add(S.car.g);
  for (const [x, c] of [[-16.5, '#d0402e'], [-11, '#e8e8ec'], [11, '#2b2b33'], [16.5, '#f2c94c']]) { const o = makeCar(c); o.g.position.set(x, 0, -1); o.g.rotation.y = PI / 2; S.root.add(o.g); }
  S.mark('chapelDoor', -6, -14, 0); S.mark('carStart', -4, 12, 0);
  return S;
}
export function makeCar(color = '#3f6ac8') {
  // body along +X; cabin open (pillars + roof) so the camera can look in; seats inside. Back seat right = +Z side.
  const g = new THREE.Group();
  const body = new THREE.Group(); g.add(body);
  body.add(at(box(7.4, 1.5, 3.3, color), 0, 1.35, 0));
  body.add(at(box(7.6, 0.5, 3.4, '#2a2c34'), 0, 0.55, 0));
  for (const [x, y, w] of [[2.9, 1.7, 1.2], [-3.0, 1.75, 1.0]]) body.add(at(box(w, 0.6, 3.25, color), x, y + 0.5, 0));
  const roof = box(3.6, 0.18, 3.1, color); roof.position.set(-0.4, 3.75, 0); body.add(roof);
  for (const [x, rz] of [[1.6, -0.45], [-2.3, 0.4]]) for (const z of [-1.5, 1.5]) { const p = box(0.18, 1.8, 0.18, color, { ol: 0.6 }); p.position.set(x, 2.95, z); p.rotation.z = rz; body.add(p); }
  for (const z of [-1.5, 1.5]) body.add(at(box(0.16, 1.7, 0.16, color, { ol: 0.6 }), -0.4, 2.95, z));
  for (const [x, z] of [[2.4, 1.7], [-2.4, 1.7], [2.4, -1.7], [-2.4, -1.7]]) { const w = toonMesh(new THREE.CylinderGeometry(0.7, 0.7, 0.5, 20).rotateX(PI / 2), toonMat('#1b1d26')); w.position.set(x, 0.7, z); body.add(w); const hub = cyl(0.3, 0.3, 0.52, '#c9ced8', { seg: 12, ol: 0.4 }); hub.rotation.x = PI / 2; hub.position.copy(w.position); body.add(hub); }
  for (const z of [-1.1, 1.1]) { const h = glowSprite('rgba(255,250,220,1)', 1.2); h.position.set(3.75, 1.7, z); body.add(h); }
  // seats
  for (const [x, z] of [[0.6, -0.8], [0.6, 0.8], [-1.6, -0.8], [-1.6, 0.8]]) { body.add(at(box(1.1, 0.4, 1.2, '#3a3c44'), x, 1.55, z)); body.add(at(box(0.25, 1.4, 1.2, '#3a3c44'), x - 0.6, 2.25, z)); }
  return { g, body, seats: { driver: V(0.6, 1.75, -0.8), front: V(0.6, 1.75, 0.8), backL: V(-1.6, 1.75, -0.8), backR: V(-1.6, 1.75, 0.8) } };
}

// ================================================================= SCHOOL HALLWAY
export function buildHallway(ox) {
  const S = mk('hallway', ox); S.bg.set('#e8e4dc');
  const W = 13, L = 70, H = 8;
  const wallT = (seed, banners) => wallTex(2048, 512, '#f2ecd8', (ctx, w, h) => {
    ctx.fillStyle = '#3a6ac8'; ctx.fillRect(0, h * 0.94, w, h * 0.06);
    banners.forEach(([x, bg, t, sub, col]) => poster(ctx, w * x, h * 0.1, w * 0.12, h * 0.24, bg, t, { color: col || '#ffffff', size: 26, sub }));
  }, { seed });
  room(S, { w: W, d: L, h: H, floor: rep(tiles(512, 512, '#e8e4d8', '#c9c2b2', 4), 3, 18), walls: { back: wallT(1, [[0.44, '#1b2142', 'WOLVES', 'go team']]), front: wallT(2, [[0.44, '#d0402e', 'GO\nWOLVES!']]),
    left: rep(wallT(3, [[0.05, '#e86aa0', 'SPRING\nDANCE ♥', 'in memory of Zoe Park'], [0.3, '#2fb3a3', 'FILM\nCLUB', 'tues 3pm'], [0.55, '#f2c94c', 'SWIM\nTEAM', 'state champs', '#1b2142'], [0.8, '#7b5cc4', 'ART\nSHOW', 'friday']]), 1, 1),
    right: wallT(4, [[0.12, '#3f7fd6', 'MATHLETES'], [0.42, '#e86aa0', 'SPRING\nDANCE ♥', 'in memory of Zoe Park'], [0.72, '#43a85a', 'RECYCLE!']]) }, ceil: '#f2f0ea' });
  // lockers (3D blocks with painted doors) both sides
  const lockTex = rep(canvasTex(256, 512, (ctx, w, h) => { const cols = 2; for (let i = 0; i < cols; i++) { const x = i * w / cols; ctx.fillStyle = '#4a7ac8'; ctx.fillRect(x, 0, w / cols, h); inkPath(ctx, [[x, 0], [x, h]], { width: 5, color: '#1b2142' }); for (let k = 0; k < 4; k++) inkPath(ctx, [[x + 20, 40 + k * 14], [x + w / cols - 20, 40 + k * 14]], { width: 4, color: '#2f5aa0' }); ctx.fillStyle = '#c9ced8'; ctx.fillRect(x + w / cols - 26, h * 0.48, 8, 40); } }), 1, 1);
  for (const s of [-1, 1]) for (let z = -L / 2 + 3; z < L / 2 - 3; z += 2.2) {
    if (s === -1 && Math.abs(z - 8) < 2.5) continue;          // gap for the vending machine
    const lk = box(1.1, 5.2, 2.15, '#4a7ac8', { mat: [new THREE.MeshToonMaterial({ color: '#4a7ac8' }), toonMat('#3a64aa'), toonMat('#3a64aa'), toonMat('#3a64aa'), toonMat('#3a64aa'), toonMat('#3a64aa')] });
    lk.material[s > 0 ? 1 : 0] = new THREE.MeshBasicMaterial({ map: lockTex }); lk.position.set(s * (W / 2 - 0.55), 2.6, z); S.root.add(lk);
  }
  // vending machine
  const vm = new THREE.Group(); vm.position.set(-W / 2 + 0.9, 0, 8); vm.rotation.y = PI / 2; S.root.add(vm);
  const vmTex = canvasTex(256, 512, (ctx, w, h) => { ctx.fillStyle = '#d0402e'; ctx.fillRect(0, 0, w, h); ctx.fillStyle = '#d8eefc'; ctx.fillRect(20, 40, w * 0.62, h * 0.7); const cols = ['#f2c94c', '#43a85a', '#3f7fd6', '#e86aa0', '#f28a2e']; for (let r = 0; r < 6; r++) for (let k = 0; k < 4; k++) { ctx.fillStyle = cols[(r + k) % 5]; ctx.fillRect(30 + k * 36, 52 + r * 56, 24, 44); } ctx.fillStyle = '#1b1d26'; ctx.fillRect(w * 0.72, 60, w * 0.2, 80); ctx.fillStyle = '#ffffff'; ctx.font = '900 36px Nunito, Arial'; ctx.fillText('SNAX', 30, h - 40); });
  const vmb = box(2.2, 5.6, 1.6, '#d0402e', { mat: [toonMat('#b8352a'), toonMat('#b8352a'), toonMat('#b8352a'), toonMat('#b8352a'), new THREE.MeshBasicMaterial({ map: vmTex }), toonMat('#b8352a')] }); vmb.position.y = 2.8; vm.add(vmb);
  const vglow = glowSprite('rgba(200,235,255,1)', 4); vglow.position.set(-W / 2 + 2, 3.2, 8); S.root.add(vglow);
  // trash can (Theo walks into it; S.trash.rotation.z animated)
  const tc = new THREE.Group(); tc.position.set(3.8, 0, -4); S.root.add(tc); S.trash = tc;
  const can = latheBody([[0, 0], [0.8, 0], [0.95, 2.6], [0, 2.6]], toonMat('#7a8a9a'), { zScale: 1 }); tc.add(can);
  tc.add(at(cyl(1.0, 1.0, 0.2, '#5a6a7a'), 0, 2.7, 0));
  // ceiling lights
  for (let z = -L / 2 + 6; z < L / 2; z += 8) { const l = plane(3, 1.2, canvasTex(8, 8, (ctx) => { ctx.fillStyle = '#fffdf2'; ctx.fillRect(0, 0, 8, 8); })); l.rotation.x = PI / 2; l.position.set(0, H - 0.02, z); S.root.add(l); }
  // students along the lockers (3D crowd, standing, chatting)
  resetSeed(41); const people = [];
  for (let z = -30; z < 30; z += 2.6) for (const s of [-1, 1]) {
    if (rand() < 0.35 || (s === -1 && Math.abs(z - 8) < 4) || Math.abs(z - (-4)) < 3) continue;
    people.push({ x: ox + s * (W / 2 - 1.9) + (rand() - 0.5) * 0.4, z: z + (rand() - 0.5) * 0.8, variant: ['kidTeeM', 'kidHoodM', 'kidTeeF', 'kidSkirtF', 'kidJacketF'][Math.floor(rand() * 5)], facing: s * PI / 2 + (rand() - 0.5) * 0.9, expr: rand() < 0.5 ? 'smile' : 'neutral' });
  }
  S.crowd = new Crowd3D(people, { posture: 'stand', seed: 42 }); S.root.parent; S.crowdGroup = S.crowd.group; S.crowds.push(S.crowd);
  S.mark('entrance', 0, 30, PI); S.mark('vending', -W / 2 + 2.6, 8, PI / 2); S.mark('lockerGirl', W / 2 - 1.8, 1.0, -PI / 2); S.mark('trash', 3.8, -4, 0);
  return S;
}

// ================================================================= ART ROOM (also used as a regular classroom)
export function buildArtRoom(ox) {
  const S = mk('artroom', ox); S.bg.set('#e8e4dc');
  const W = 22, D = 18, H = 8;
  const boardT = (txt, color = '#1b2142') => wallTex(2048, 1024, '#f2ead8', (ctx, w, h) => {
    ctx.fillStyle = '#ffffff'; ctx.fillRect(w * 0.25, h * 0.2, w * 0.5, h * 0.38); inkPath(ctx, [[w * 0.25, h * 0.2], [w * 0.75, h * 0.2], [w * 0.75, h * 0.58], [w * 0.25, h * 0.58]], { width: 8, color: '#9aa0ae', close: true });
    ctx.fillStyle = color; ctx.font = '700 70px Caveat, Nunito, Arial'; ctx.textAlign = 'center'; txt.split('\n').forEach((l, i) => ctx.fillText(l, w * 0.5, h * 0.32 + i * 80));
    for (let i = 0; i < 6; i++) poster(ctx, w * (0.03 + i * 0.035), h * (0.18 + (i % 2) * 0.2), w * 0.03, h * 0.16, ['#f6d55a', '#e86aa0', '#9fc4e6', '#a8d89a', '#f2a26a', '#c9b0ee'][i], '', { draw: (c, pw, ph) => { c.fillStyle = 'rgba(0,0,0,0.25)'; c.beginPath(); c.arc(pw / 2, ph / 2, pw * 0.3, 0, 7); c.fill(); } });
    for (let i = 0; i < 6; i++) poster(ctx, w * (0.79 + i * 0.033), h * (0.18 + (i % 2) * 0.2), w * 0.028, h * 0.16, ['#a8d89a', '#f6d55a', '#c9b0ee', '#9fc4e6', '#e86aa0', '#f2a26a'][i], '', { draw: (c, pw, ph) => { inkPath(c, [[pw * 0.2, ph * 0.8], [pw * 0.5, ph * 0.2], [pw * 0.8, ph * 0.8]], { width: 3 }); } });
  }, { seed: 13 });
  S.boards = { art: boardT('Still Life Day\n(draw what you SEE)'), math: boardT('Ch. 7 Quiz Friday\n∫ x dx = x²/2 + C', '#2a3a8a'), ack: boardT('Spring Art Show\n— sign up! —') };
  const winWall = wallTex(2048, 1024, '#f2ead8', (ctx, w, h) => { for (let i = 0; i < 3; i++) windowArt(ctx, w * (0.08 + i * 0.31), h * 0.15, w * 0.24, h * 0.5, ['#7ab8ee', '#d8eefc'], { extra: (c) => { c.fillStyle = '#5aa05a'; c.beginPath(); c.arc(w * (0.15 + i * 0.31), h * 0.6, 90, 0, 7); c.fill(); } }); ctx.fillStyle = '#d8c8a8'; ctx.fillRect(0, h * 0.8, w, h * 0.2); }, { seed: 14 });
  const shelfWall = wallTex(2048, 1024, '#f2ead8', (ctx, w, h) => { ctx.fillStyle = '#c8935a'; for (let r = 0; r < 3; r++) { ctx.fillRect(w * 0.1, h * (0.3 + r * 0.17), w * 0.8, 14); for (let k = 0; k < 18; k++) { ctx.fillStyle = ['#e2493c', '#f2c94c', '#3f7fd6', '#43a85a', '#7b5cc4', '#f28a2e'][(k + r) % 6]; ctx.fillRect(w * 0.12 + k * w * 0.043, h * (0.3 + r * 0.17) - 50, 46, 50); inkPath(ctx, [[w * 0.12 + k * w * 0.043, h * (0.3 + r * 0.17) - 50], [w * 0.12 + k * w * 0.043 + 46, h * (0.3 + r * 0.17) - 50]], { width: 3, color: INK }); ctx.fillStyle = '#c8935a'; } } poster(ctx, w * 0.4, h * 0.03, w * 0.2, h * 0.12, '#1b2142', 'ART ROOM 104', { size: 36 }); }, { seed: 15 });
  room(S, { w: W, d: D, h: H, floor: rep(tiles(512, 512, '#d8d2c2', '#c4bca8', 4), 4, 4), walls: { back: S.boards.art, left: winWall, right: shelfWall, front: shelfWall }, ceil: '#f2f0ea' });
  S.setBoard = (k) => { S.walls.back.material.map = S.boards[k]; S.walls.back.material.needsUpdate = true; };
  // tables (2 x 3) with stools; seat marks per table
  const people = []; resetSeed(51);
  S.tables = [];
  for (let r = 0; r < 3; r++) for (const c of [-1, 1]) {
    const tx = c * 5.2, tz = -3.5 + r * 5;
    const tb = tableBox(5.6, 2.4, 1.75, '#d8b07a', '#7a5a3a'); tb.position.set(tx, 0, tz); S.root.add(tb);
    const spill = plane(1.2, 0.9, canvasTex(64, 48, (ctx) => { ctx.fillStyle = ['#e2493c', '#3f7fd6', '#f2c94c'][r % 3]; ctx.beginPath(); ctx.ellipse(32, 24, 26, 14, 0.4, 0, 7); ctx.fill(); }), { transparent: true }); spill.rotation.x = -PI / 2; spill.position.set(tx + 1.4, 1.76, tz - 0.3); S.root.add(spill);
    for (const k of [-1.6, 1.6]) for (const side of [-1, 1]) {
      const sx = tx + k, sz = tz + side * 1.75;
      const st = stool(); st.position.set(sx, 0, sz); S.root.add(st);
      const key = `t${r}${c > 0 ? 'R' : 'L'}_${k < 0 ? 'a' : 'b'}${side > 0 ? 'S' : 'N'}`;
      S.mark(key, sx, sz, side > 0 ? PI : 0);
      people.push({ key, x: ox + sx, z: sz, variant: ['kidTeeM', 'kidHoodM', 'kidTeeF', 'kidSkirtF', 'kidJacketF'][Math.floor(rand() * 5)], facing: side > 0 ? 0 : PI, expr: rand() < 0.5 ? 'neutral' : 'smile' });
    }
    S.tables.push(V(ox + tx, 1.75, tz));
  }
  // easels with canvases near the windows
  for (const [x, z, art] of [[-9.5, -6.5, '#f2a26a'], [-9.5, 6.5, '#9fc4e6']]) {
    const e = new THREE.Group(); e.position.set(x, 0, z); e.rotation.y = PI / 2 - 0.4; S.root.add(e);
    for (const [lx, rz] of [[-0.7, 0.12], [0.7, -0.12]]) { const l = cyl(0.06, 0.07, 4.8, '#8a5c3d', { seg: 6 }); l.position.set(lx, 2.3, 0); l.rotation.z = rz; e.add(l); }
    const cv = box(2.2, 1.7, 0.08, '#ffffff', { mat: [toonMat('#f4f1ea'), toonMat('#f4f1ea'), toonMat('#f4f1ea'), toonMat('#f4f1ea'), new THREE.MeshBasicMaterial({ map: canvasTex(220, 170, (ctx, w, h) => { ctx.fillStyle = '#f8f4ea'; ctx.fillRect(0, 0, w, h); ctx.fillStyle = art; ctx.beginPath(); ctx.arc(w * 0.5, h * 0.55, 46, 0, 7); ctx.fill(); inkPath(ctx, curve(t => [w * 0.5 + Math.cos(t * 6.3) * 46, h * 0.55 + Math.sin(t * 6.3) * 46], 30), { width: 4 }); }) }), toonMat('#f4f1ea')] });
    cv.position.set(0, 3.2, 0.1); e.add(cv);
  }
  S.crowd = new Crowd3D(people, { posture: 'sit', seatY: 0.95, seed: 52 }); S.crowds.push(S.crowd);
  S.mark('front', 0, -7.0, 0); S.mark('door', 9, 7, -PI / 2);
  return S;
}

// ================================================================= CAFETERIA
export function buildCafeteria(ox) {
  const S = mk('cafeteria', ox); S.bg.set('#e8e4dc');
  const W = 30, D = 26, H = 9;
  const back = wallTex(2048, 1024, '#f6eed6', (ctx, w, h) => { ctx.fillStyle = '#c9ced8'; ctx.fillRect(w * 0.15, h * 0.5, w * 0.7, h * 0.5); inkPath(ctx, [[w * 0.15, h * 0.5], [w * 0.85, h * 0.5]], { width: 6, color: INK }); for (let i = 0; i < 6; i++) { ctx.fillStyle = ['#f2c94c', '#e2493c', '#43a85a'][i % 3]; ctx.fillRect(w * (0.2 + i * 0.1), h * 0.53, w * 0.06, h * 0.05); } poster(ctx, w * 0.35, h * 0.12, w * 0.3, h * 0.16, '#2fb3a3', "TODAY: TACO TUESDAY", { size: 44 }); poster(ctx, w * 0.05, h * 0.2, w * 0.08, h * 0.2, '#e86aa0', 'SPRING\nDANCE ♥', { size: 24 }); }, { seed: 16 });
  const win = wallTex(2048, 1024, '#f6eed6', (ctx, w, h) => { for (let i = 0; i < 4; i++) windowArt(ctx, w * (0.06 + i * 0.235), h * 0.15, w * 0.18, h * 0.45, ['#7ab8ee', '#d8eefc'], { extra: (c) => { c.fillStyle = '#5aa05a'; c.fillRect(w * (0.06 + i * 0.235), h * 0.5, w * 0.18, h * 0.1); } }); }, { seed: 17 });
  room(S, { w: W, d: D, h: H, floor: rep(tiles(512, 512, '#e8e2d2', '#d0c6b2', 4), 6, 5), walls: { back, left: win, right: win, front: back }, ceil: '#f6f4ee' });
  const people = []; resetSeed(61);
  S.tableSeats = [];
  for (const tx of [-9, 0, 9]) for (const tz of [-5, 3]) {
    const tb = tableBox(7, 2.2, 1.75, '#e8e8ec', '#8a8f9a'); tb.position.set(tx, 0, tz); S.root.add(tb);
    for (const side of [-1, 1]) { const bench = box(7, 0.18, 0.9, '#3f7fd6'); bench.position.set(tx, 0.9, tz + side * 1.7); S.root.add(bench); }
    for (let k = -2; k <= 2; k++) for (const side of [-1, 1]) {
      const key = `c${tx}_${tz}_${k}_${side}`;
      S.mark(key, tx + k * 1.35, tz + side * 1.7, side > 0 ? PI : 0);
      if (rand() < 0.22) continue;
      people.push({ key, x: ox + tx + k * 1.35, z: tz + side * 1.7, variant: ['kidTeeM', 'kidHoodM', 'kidTeeF', 'kidSkirtF', 'kidJacketF'][Math.floor(rand() * 5)], facing: side > 0 ? 0 : PI, expr: rand() < 0.6 ? 'smile' : 'neutral' });
    }
    // trays
    for (let k = -2; k <= 2; k += 2) for (const side of [-1, 1]) { const tr = box(0.9, 0.06, 0.65, '#e86a4a', { ol: 0.4 }); tr.position.set(tx + k * 1.35, 1.8, tz + side * 0.5); S.root.add(tr); }
  }
  // lunch counter at the back + lunch lady mark
  const counter = box(14, 2.0, 1.6, '#c9ced8'); counter.position.set(0, 1.0, -11.2); S.root.add(counter);
  const glass = new THREE.Mesh(new THREE.BoxGeometry(14, 0.9, 0.06), new THREE.MeshBasicMaterial({ color: '#cfe8ff', transparent: true, opacity: 0.35 })); glass.position.set(0, 2.6, -10.6); S.root.add(glass);
  S.crowd = new Crowd3D(people, { posture: 'sit', seatY: 0.95, seed: 62 }); S.crowds.push(S.crowd);
  S.mark('lunchLady', 2, -12.6, 0); S.mark('entrance', -12, 10, PI * 0.8); S.mark('ninaSeat', 9 + 2 * 1.35, 3 + 1.7, PI);
  return S;
}

// ================================================================= GYM (pep rally / spring dance)
export function buildGym(ox) {
  const S = mk('gym', ox); S.bg.set('#2a2622');
  const W = 44, D = 34, H = 14;
  const floorT = canvasTex(2048, 1600, (ctx, w, h) => { resetSeed(71); for (let x = 0; x < w; x += 48) { ctx.fillStyle = `hsl(32,${45 + rand() * 10}%,${58 + rand() * 6}%)`; ctx.fillRect(x, 0, 48, h); inkPath(ctx, [[x, 0], [x, h]], { width: 2, color: '#a0703a' }); }
    ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 10; ctx.strokeRect(w * 0.12, h * 0.12, w * 0.76, h * 0.76); ctx.beginPath(); ctx.moveTo(w / 2, h * 0.12); ctx.lineTo(w / 2, h * 0.88); ctx.stroke(); ctx.beginPath(); ctx.arc(w / 2, h / 2, h * 0.14, 0, 7); ctx.stroke();
    ctx.fillStyle = '#3a6ac8'; ctx.beginPath(); ctx.arc(w / 2, h / 2, h * 0.1, 0, 7); ctx.fill(); ctx.fillStyle = '#ffffff'; ctx.font = '900 90px Nunito, Arial'; ctx.textAlign = 'center'; ctx.fillText('W', w / 2, h / 2 + 32);
    for (const s of [0, 1]) { ctx.strokeStyle = '#d0402e'; ctx.beginPath(); ctx.arc(s ? w * 0.88 : w * 0.12, h / 2, h * 0.22, s ? PI / 2 : -PI / 2, s ? PI * 1.5 : PI / 2); ctx.stroke(); } });
  const wallBlocks = (banner) => wallTex(2048, 800, '#d8d2c6', (ctx, w, h) => { for (let y = 0; y < h; y += 40) for (let x = ((y / 40) % 2) * 40; x < w; x += 80) { ctx.strokeStyle = '#bdb6a8'; ctx.lineWidth = 3; ctx.strokeRect(x, y, 80, 40); } ctx.fillStyle = '#3a6ac8'; ctx.fillRect(0, h * 0.86, w, h * 0.14); banner && banner(ctx, w, h); }, { seed: 72 });
  S.wallRally = wallBlocks((ctx, w, h) => { poster(ctx, w * 0.25, h * 0.08, w * 0.5, h * 0.2, '#1b2142', 'IN LOVING MEMORY OF ZOE PARK', { size: 54, sub: 'swim captain · homecoming queen · friend' }); poster(ctx, w * 0.05, h * 0.1, w * 0.12, h * 0.25, '#d0402e', 'GO\nWOLVES', { size: 44 }); poster(ctx, w * 0.83, h * 0.1, w * 0.12, h * 0.25, '#f2c94c', 'PEP\nRALLY', { size: 44, color: '#1b2142' }); });
  S.wallDance = wallBlocks((ctx, w, h) => { poster(ctx, w * 0.2, h * 0.06, w * 0.6, h * 0.22, '#e86aa0', 'SPRING DANCE ♥ FOR ZOE', { size: 60 }); for (let i = 0; i < 40; i++) { ctx.fillStyle = ['#f2c94c', '#e86aa0', '#9fc4e6', '#ffffff'][i % 4]; ctx.beginPath(); ctx.arc(rand() * w, rand() * h * 0.8, 6, 0, 7); ctx.fill(); } });
  const sideW = wallBlocks((ctx, w, h) => { for (let i = 0; i < 5; i++) poster(ctx, w * (0.08 + i * 0.19), h * 0.08, w * 0.12, h * 0.16, ['#d0402e', '#3a6ac8', '#f2c94c', '#43a85a', '#7b5cc4'][i], ['STATE', '1998', '2014', 'SWIM', '2025'][i], { size: 30, sub: 'champions' }); });
  room(S, { w: W, d: D, h: H, floor: floorT, walls: { back: S.wallRally, front: sideW, left: sideW, right: sideW }, ceil: '#8a8a92' });
  S.setMode = (m) => { S.walls.back.material.map = m === 'dance' ? S.wallDance : S.wallRally; S.walls.back.material.needsUpdate = true; S.dance.visible = m === 'dance'; S.rally.visible = m !== 'dance'; S.mode = m; };
  // bleachers: 7 rows along both long sides (x = +-), facing the court
  S.rows = 7; S.rowRise = 0.95; S.rowDepth = 1.7; S.bx0 = 10.5;
  const bl = new THREE.Group(); S.root.add(bl); S.bleachers = bl;
  for (const s of [-1, 1]) for (let i = 0; i < S.rows; i++) {
    const x = s * (S.bx0 + i * S.rowDepth);
    bl.add(at(box(S.rowDepth, (i + 1) * S.rowRise, 28, i % 2 ? '#c9ced8' : '#b8bec8', { ol: 0.6 }), x, (i + 1) * S.rowRise / 2, 0));
  }
  S.seat = (s, row, z) => V(ox + s * (S.bx0 + row * S.rowDepth - 0.1), (row + 1) * S.rowRise, z);   // seat point (world); people sit facing the court
  // rally props: mic stand + podium
  const rally = new THREE.Group(); S.root.add(rally); S.rally = rally;
  rally.add(at(cyl(0.05, 0.05, 2.7, '#2a2a32', { seg: 8 }), -0.05, 1.35, 0.55)); rally.add(at(cyl(0.5, 0.5, 0.08, '#2a2a32'), -0.05, 0.04, 0.55));
  const micHead = ball(0.11, '#2a2a32'); micHead.position.set(-0.32, 2.55, 0.5); rally.add(micHead); S.micPos = V(ox - 0.3, 2.85, 0.4);
  const speaker = box(1.6, 3.2, 1.4, '#1b1d26'); speaker.position.set(-4.5, 1.6, -4); rally.add(speaker);
  // dance decorations: disco ball, coloured beams, string lights, balloons
  const dance = new THREE.Group(); S.root.add(dance); S.dance = dance; dance.visible = false;
  const discoTex = canvasTex(256, 128, (ctx, w, h) => { for (let x = 0; x < w; x += 16) for (let y = 0; y < h; y += 16) { const v = 150 + Math.floor(Math.random() * 105); ctx.fillStyle = `rgb(${v},${v},${v + 20})`; ctx.fillRect(x, y, 15, 15); } });
  const disco = toonMesh(new THREE.SphereGeometry(1.1, 20, 14), toonMat('#ffffff', { map: discoTex })); disco.position.set(0, H - 2.5, 0); dance.add(disco); dance.add(at(cyl(0.03, 0.03, 1.5, '#2a2a32', { seg: 5 }), 0, H - 0.8, 0));
  S.anims.push(t => { disco.rotation.y = t * 0.6; });
  S.spots = [];
  const spotTex = canvasTex(256, 256, (ctx, w, h) => { const g = ctx.createRadialGradient(128, 128, 0, 128, 128, 128); g.addColorStop(0, 'rgba(255,255,255,0.7)'); g.addColorStop(1, 'rgba(255,255,255,0)'); ctx.fillStyle = g; ctx.fillRect(0, 0, w, h); });
  ['#ff6ab0', '#6ac8ff', '#ffd86a', '#a88aff', '#6affc0', '#ff9a5a'].forEach((c, i) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(6, 6), new THREE.MeshBasicMaterial({ map: spotTex, color: c, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, opacity: 0.55 })); m.rotation.x = -PI / 2; m.position.y = 0.05; dance.add(m); S.spots.push(m); });
  S.anims.push(t => { S.spots.forEach((m, i) => { const a = t * (0.25 + i * 0.05) + i * 1.05, r = 6 + 6 * Math.sin(t * 0.21 + i); m.position.x = Math.cos(a) * r; m.position.z = Math.sin(a) * r * 0.8; }); });
  S.sparkles = [];
  for (let i = 0; i < 70; i++) { const sp = glowSprite('rgba(255,255,255,1)', 0.35); sp.position.set((Math.random() - 0.5) * 36, 1 + Math.random() * 11, (Math.random() - 0.5) * 28); dance.add(sp); S.sparkles.push(sp); }
  S.anims.push(t => { S.sparkles.forEach((s, i) => { s.material.opacity = 0.3 + 0.7 * Math.max(0, Math.sin(t * 2 + i * 1.7)); }); });
  for (const z of [-12, -6, 0, 6, 12]) for (let k = 0; k < 24; k++) { const x = -20 + k * (40 / 23), y = H - 1.2 - Math.sin(k / 23 * PI) * 2.2; const b = glowSprite(['rgba(255,220,140,1)', 'rgba(255,160,200,1)', 'rgba(160,220,255,1)'][k % 3], 0.9); b.position.set(x, y, z); dance.add(b); }
  for (let i = 0; i < 18; i++) { const c = ['#e86aa0', '#f2c94c', '#9fc4e6', '#ffffff'][i % 4]; const bl2 = ball(0.55, c); bl2.scale.y = 1.2; bl2.position.set((i % 2 ? -1 : 1) * (19 + Math.random()), 1 + (i % 3) * 1.3, -14 + i * 1.6); dance.add(bl2); }
  // crowds: bleacher crowd (sit) + same people standing (for "900 people stand up"), dance crowd (stand) on the floor
  resetSeed(73);
  const sit = [], dancers = [];
  const vlist = ['kidTeeM', 'kidHoodM', 'kidTeeF', 'kidSkirtF', 'kidJacketF'];
  for (const s of [-1, 1]) for (let row = 0; row < S.rows; row++) for (let z = -13; z <= 13; z += 1.25) {
    const key = `${s},${row},${Math.round(z * 4)}`;
    const p = S.seat(s, row, z + (rand() - 0.5) * 0.15);
    sit.push({ key, s, row, zz: z, x: p.x, z: p.z, seatY: p.y, variant: vlist[Math.floor(rand() * 5)], facing: s > 0 ? PI / 2 : -PI / 2, expr: rand() < 0.6 ? 'neutral' : 'smile', standT: 1e9 });
  }
  S.crowd = new Crowd3D(sit, { posture: 'sit', seed: 74 });
  const stand = sit.map(p => ({ ...p, seatY: undefined, floorY: p.seatY, x: p.x }));
  S.crowdStand = new Crowd3D(stand, { posture: 'stand', seed: 74 });
  S.crowd.visibleIf = (p, t) => t < p.standT; S.crowdStand.visibleIf = (p, t) => t >= p.standT;
  S.crowds.push(S.crowd, S.crowdStand);
  for (let i = 0; i < 150; i++) { const a = rand() * PI * 2, r = 5 + rand() * 11; dancers.push({ key: 'd' + i, x: ox + Math.cos(a) * r * 1.2, z: Math.sin(a) * r * 0.9, variant: vlist[Math.floor(rand() * 5)], facing: rand() * PI * 2, expr: 'smile', a0: a, r0: r }); }
  S.dancers = new Crowd3D(dancers, { posture: 'stand', seed: 75 }); S.crowds.push(S.dancers);
  S.mark('mic', 0, 1.2, PI);
  S.setMode('rally');
  return S;
}

// ================================================================= BARBER SHOP
export function buildBarber(ox) {
  const S = mk('barber', ox); S.bg.set('#2a2622');
  const back = wallTex(2048, 1024, '#e8f0e8', (ctx, w, h) => {
    for (let x = 0; x < w; x += 60) { ctx.fillStyle = (x / 60) % 2 ? '#e8f0e8' : '#d8e6d8'; ctx.fillRect(x, 0, 60, h * 0.55); }
    ctx.fillStyle = '#cfe6f2'; ctx.fillRect(w * 0.3, h * 0.15, w * 0.4, h * 0.42); inkPath(ctx, [[w * 0.3, h * 0.15], [w * 0.7, h * 0.15], [w * 0.7, h * 0.57], [w * 0.3, h * 0.57]], { width: 14, color: '#c9a24a', close: true });
    ctx.strokeStyle = 'rgba(255,255,255,0.7)'; ctx.lineWidth = 16; ctx.beginPath(); ctx.moveTo(w * 0.36, h * 0.5); ctx.lineTo(w * 0.46, h * 0.2); ctx.moveTo(w * 0.42, h * 0.52); ctx.lineTo(w * 0.5, h * 0.3); ctx.stroke();
    for (let i = 0; i < 4; i++) poster(ctx, w * (0.04 + (i % 2) * 0.12) + (i > 1 ? w * 0.68 : 0), h * 0.18, w * 0.1, h * 0.22, '#f4f1ea', '', { draw: (c, pw, ph) => { c.fillStyle = '#f2f2ef'; c.beginPath(); c.arc(pw / 2, ph * 0.55, pw * 0.3, 0, 7); c.fill(); inkPath(c, curve(t => [pw / 2 + Math.cos(t * 6.3) * pw * 0.3, ph * 0.55 + Math.sin(t * 6.3) * pw * 0.3], 30), { width: 3 }); c.fillStyle = ['#2a2228', '#6b4428', '#c79a52', '#1d1a22'][i]; c.beginPath(); c.arc(pw / 2, ph * 0.5, pw * 0.32, PI * 1.05, PI * 1.95); c.fill(); } });
    ctx.fillStyle = '#7a5232'; ctx.fillRect(0, h * 0.62, w, h * 0.38);
  }, { seed: 18 });
  const side = wallTex(2048, 1024, '#e8f0e8', (ctx, w, h) => { windowArt(ctx, w * 0.3, h * 0.12, w * 0.4, h * 0.5, ['#8cc4f0', '#d8eefc'], { extra: (c) => { c.fillStyle = '#d0402e'; c.font = '900 60px Nunito, Arial'; c.textAlign = 'center'; c.fillText('ODALYS · CUTS', w * 0.5, h * 0.5); } }); }, { seed: 19 });
  room(S, { w: 16, d: 12, h: 7.5, floor: rep(tiles(512, 512, '#f4f4f0', '#1b1d26', 8), 3, 3), walls: { back, left: side }, ceil: '#f2f0ea' });
  const ch = new THREE.Group(); ch.position.set(0, 0, -1.5); S.root.add(ch);
  ch.add(at(cyl(0.6, 0.8, 0.5, '#c9ced8'), 0, 0.25, 0)); ch.add(at(cyl(0.18, 0.18, 0.6, '#c9ced8', { seg: 10 }), 0, 0.7, 0));
  ch.add(at(box(1.6, 0.35, 1.5, '#d0402e'), 0, 1.15, 0)); ch.add(at(box(1.6, 2.0, 0.3, '#d0402e'), 0, 2.2, -0.75));
  for (const s of [-1, 1]) ch.add(at(box(0.25, 0.25, 1.4, '#c9ced8'), s * 0.9, 1.6, 0));
  S.root.add(at(box(9, 1.9, 1.4, '#7a5232'), 0, 0.95, -5.2));
  for (let i = 0; i < 6; i++) S.root.add(at(cyl(0.12, 0.12, 0.6, ['#3f7fd6', '#e2493c', '#43a85a'][i % 3], { seg: 8 }), -3 + i * 1.1, 2.2, -5.2));
  const pole = new THREE.Group(); pole.position.set(6.5, 0, -5); S.root.add(pole);
  const poleTex = rep(canvasTex(64, 128, (ctx) => { ctx.fillStyle = '#ffffff'; ctx.fillRect(0, 0, 64, 128); ctx.fillStyle = '#d0402e'; for (let i = -2; i < 6; i++) { ctx.beginPath(); ctx.moveTo(0, i * 32); ctx.lineTo(64, i * 32 + 40); ctx.lineTo(64, i * 32 + 56); ctx.lineTo(0, i * 32 + 16); ctx.fill(); } }), 1, 2);
  const pm = toonMesh(new THREE.CylinderGeometry(0.3, 0.3, 2.6, 16), toonMat('#ffffff', { map: poleTex })); pm.position.y = 3.2; pole.add(pm); S.anims.push(t => { poleTex.offset.y = -t * 0.5; });
  S.mark('chair', 0, -1.5, 0); S.mark('barber', 1.2, -3.0, 0); S.mark('zoeLean', -3.0, 0.2, 0.5);
  return S;
}

// ================================================================= STREET (sidewalk walk home, lost-cat poster)
export function buildStreet(ox) {
  const S = mk('street', ox); S.bg.set('#f2b58a');
  const grass = rep(canvasTex(128, 128, (ctx, w, h) => { resetSeed(81); ctx.fillStyle = '#5a9a50'; ctx.fillRect(0, 0, w, h); for (let i = 0; i < 120; i++) { ctx.strokeStyle = rand() < 0.5 ? '#4a8a44' : '#6aaa5e'; ctx.lineWidth = 2; const x = rand() * w, y = rand() * h; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x, y - 6); ctx.stroke(); } }), 20, 4);
  const g = plane(200, 30, grass); g.rotation.x = -PI / 2; g.position.z = -12; S.root.add(g);
  const sw = plane(200, 4, rep(canvasTex(128, 32, (ctx) => { ctx.fillStyle = '#c9c7c0'; ctx.fillRect(0, 0, 128, 32); inkPath(ctx, [[0, 0], [0, 32]], { width: 3, color: '#a9a7a0' }); }), 60, 1)); sw.rotation.x = -PI / 2; sw.position.set(0, 0.02, 0); S.root.add(sw);
  const road = plane(200, 14, rep(canvasTex(256, 128, (ctx, w, h) => { ctx.fillStyle = '#4a4c54'; ctx.fillRect(0, 0, w, h); ctx.fillStyle = '#f4f4f0'; ctx.fillRect(0, h * 0.48, w * 0.5, 5); }), 30, 1)); road.rotation.x = -PI / 2; road.position.set(0, 0.01, 9.4); S.root.add(road);
  S.backdrop = { dusk: houseRowTex({ dusk: true }), day: houseRowTex({}) };
  const far = plane(240, 30, S.backdrop.day); far.position.set(0, 12, -36); S.root.add(far); S.far = far;
  const sky = plane(300, 80, canvasTex(16, 256, (ctx, w, h) => { const g2 = ctx.createLinearGradient(0, 0, 0, h); g2.addColorStop(0, '#6a8ad0'); g2.addColorStop(1, '#f6c98a'); ctx.fillStyle = g2; ctx.fillRect(0, 0, w, h); })); sky.position.set(0, 30, -40); S.root.add(sky);
  for (let x = -90; x < 90; x += 14) { const t = tree(8 + (x % 3), 2.5 + (x % 2) * 0.4); t.position.set(x + 4, 0, -5.5); S.root.add(t); }
  for (let x = -96; x < 96; x += 1.2) { const p = box(0.15, 1.6, 0.12, '#f4f2ec', { ol: 0.5 }); p.position.set(x, 0.8, -3.2); S.root.add(p); }
  S.root.add(at(box(192, 0.14, 0.1, '#f4f2ec', { ol: 0.5 }), 0, 1.3, -3.2));
  for (let x = -80; x < 90; x += 32) { const l = lampPost(); l.position.set(x, 0, 2.6); S.root.add(l); }
  // telephone pole with the LOST CAT poster
  const tp = new THREE.Group(); tp.position.set(6, 0, -2.2); S.root.add(tp);
  tp.add(at(cyl(0.3, 0.36, 14, '#7a5232', { seg: 10 }), 0, 7, 0)); tp.add(at(box(4, 0.25, 0.25, '#7a5232'), 0, 12.5, 0));
  const lc = plane(1.6, 2.1, canvasTex(320, 420, (ctx, w, h) => { ctx.fillStyle = '#fdfbf2'; ctx.fillRect(0, 0, w, h); ctx.fillStyle = '#d0402e'; ctx.font = '900 64px Nunito, Arial'; ctx.textAlign = 'center'; ctx.fillText('LOST', w / 2, 70); ctx.fillText('CAT', w / 2, 132);
    ctx.fillStyle = '#f2a24a'; ctx.beginPath(); ctx.arc(w / 2, 240, 70, 0, 7); ctx.fill(); for (const s of [-1, 1]) { ctx.beginPath(); ctx.moveTo(w / 2 + s * 60, 200); ctx.lineTo(w / 2 + s * 40, 140); ctx.lineTo(w / 2 + s * 20, 185); ctx.fill(); }
    ctx.fillStyle = '#1b2142'; for (const s of [-1, 1]) { ctx.beginPath(); ctx.arc(w / 2 + s * 24, 235, 8, 0, 7); ctx.fill(); } ctx.font = '700 30px Nunito, Arial'; ctx.fillText('"Mr. Biscuits"', w / 2, 350); ctx.font = '600 22px Nunito, Arial'; ctx.fillText('answers to: nothing', w / 2, 390); }));
  lc.position.set(0, 4.2, 0.37); tp.add(lc); S.poster = V(ox + 6, 4.2, -1.8);
  S.setMode = (m) => { S.far.material.map = m === 'dusk' ? S.backdrop.dusk : S.backdrop.day; S.far.material.needsUpdate = true; S.bg.set(m === 'dusk' ? '#f2b58a' : '#9cc8ee'); };
  S.mark('poster', 6, -0.8, PI);
  return S;
}

// ================================================================= BATHROOM STALL (sixth-grade flashback)
export function buildStall(ox) {
  const S = mk('stall', ox); S.bg.set('#c9d6dc');
  const tile = rep(tiles(512, 512, '#e8f0f2', '#d0dde2', 8), 3, 2);
  room(S, { w: 12, d: 10, h: 7, floor: rep(tiles(512, 512, '#c9d0d6', '#b0b8c0', 8), 3, 3), walls: { back: tile, left: tile }, ceil: '#e8eef0' });
  const pc = '#7ab0d8';
  for (const x of [-2.2, 2.2]) S.root.add(at(box(0.12, 5, 5, pc), x, 3.0, -2.5));
  const door = box(4.3, 5, 0.12, pc); door.position.set(0, 3.0, 0.0); S.root.add(door); S.stallDoor = door;
  const toilet = new THREE.Group(); toilet.position.set(0, 0, -3.8); S.root.add(toilet);
  toilet.add(at(cyl(0.6, 0.45, 1.2, '#ffffff'), 0, 0.6, 0)); toilet.add(at(cyl(0.7, 0.7, 0.12, '#f4f4f2'), 0, 1.25, 0)); toilet.add(at(box(1.4, 1.4, 0.6, '#ffffff'), 0, 1.6, -0.7));
  const graffiti = plane(1.8, 1.0, canvasTex(256, 140, (ctx, w, h) => { ctx.strokeStyle = '#2a3a6a'; ctx.lineWidth = 3; ctx.font = '600 26px Caveat, Arial'; ctx.fillStyle = '#2a3a6a'; ctx.fillText('lunch 4 1 ☹', 20, 50); ctx.fillText('6th grade sux', 30, 100); }), { transparent: true });
  graffiti.position.set(2.13, 3.2, -2.5); graffiti.rotation.y = -PI / 2; S.root.add(graffiti);
  S.mark('toilet', 0, -3.6, 0);
  return S;
}

// ================================================================= FRANKLIN'S PARLOUR (explainer)
export function buildParlour(ox) {
  const S = mk('parlour', ox); S.bg.set('#3a2a1e');
  const panel = wallTex(2048, 1024, '#8a5a3a', (ctx, w, h) => {
    for (let x = 0; x < w; x += 256) { inkPath(ctx, [[x + 20, h * 0.55], [x + 236, h * 0.55], [x + 236, h * 0.95], [x + 20, h * 0.95]], { width: 6, color: '#5a3a22', close: true }); }
    ctx.fillStyle = '#6a3a22'; ctx.fillRect(w * 0.05, h * 0.08, w * 0.35, h * 0.44);
    for (let r = 0; r < 4; r++) for (let k = 0; k < 22; k++) { ctx.fillStyle = ['#7a2a2a', '#2a4a3a', '#2a3a6a', '#7a6a2a'][(k + r) % 4]; ctx.fillRect(w * 0.06 + k * w * 0.015, h * (0.1 + r * 0.105), w * 0.012, h * 0.09); }
    windowArt(ctx, w * 0.55, h * 0.12, w * 0.18, h * 0.36, ['#c9d6e8', '#f2ead8'], { frame: '#e8dcc6' });
    poster(ctx, w * 0.8, h * 0.12, w * 0.12, h * 0.3, '#2a1a10', '', { draw: (c, pw, ph) => { c.fillStyle = '#e8d8c0'; c.beginPath(); c.arc(pw / 2, ph * 0.45, pw * 0.28, 0, 7); c.fill(); } });
  }, { seed: 20 });
  room(S, { w: 16, d: 12, h: 8, floor: rep(wallTex(256, 256, '#7a4a2a', null, { lines: { step: 40, color: '#5a3420', width: 4 } }), 4, 4), walls: { back: panel, left: panel }, ceil: '#5a3a26' });
  const tb = tableBox(3.6, 2, 1.8, '#5a3420', '#3a2010'); tb.position.set(0, 0, -1.5); S.root.add(tb);
  for (const x of [-1.2, 1.2]) { const c = cyl(0.08, 0.08, 0.6, '#f4ead2', { seg: 8 }); c.position.set(x, 2.15, -1.8); S.root.add(c); const f = glowSprite('rgba(255,200,120,1)', 1.2); f.position.set(x, 2.6, -1.8); S.root.add(f); }
  S.mark('franklin', -2.4, 0.2, PI / 2 - 0.3); S.mark('rival', 2.4, 0.2, -PI / 2 + 0.3);
  return S;
}

// shared painting/prop helpers for other set files
export { mk, box, cyl, at, plane, wallTex, room, rep, windowArt, glowSprite, chair, poster, tableBox, stool, tiles, tree, lampPost };
