// Sets + props for "2 AM Hands" part 2 (2026-11-26): dorm bathroom (morning), brow bar (threading salon), birthday props
// (cake with live candle flames, balloons, banner), toothbrush, fork, plates, projector screen with a chem slide.
// Lit toon materials (like lab.js) so the warm/cool rigs shape them.
import * as THREE from 'three';
import { toonMat, toonMesh, canvasTex, inkPath, rand, resetSeed } from '../toon.js';
import { mk, box, cyl, at, rep, windowArt, poster } from './sets.js';
const PI = Math.PI;
const lit = (tex) => toonMat('#ffffff', { map: tex, soft: true });
function litRoom(S, W, D, H, { floor, back, side, front, ceil = '#f4f2ee' }) {
  const f = new THREE.Mesh(new THREE.PlaneGeometry(W, D), lit(floor)); f.rotation.x = -PI / 2; S.root.add(f);
  const mkWall = (tex, w, x, z, ry) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, H), lit(tex)); m.position.set(x, H / 2, z); m.rotation.y = ry; S.root.add(m); return m; };
  mkWall(back, W, 0, -D / 2, 0); mkWall(side, D, -W / 2, 0, PI / 2); mkWall(side, D, W / 2, 0, -PI / 2); mkWall(front || side, W, 0, D / 2, PI);
  const c = new THREE.Mesh(new THREE.PlaneGeometry(W, D), toonMat(ceil, { soft: true })); c.rotation.x = PI / 2; c.position.y = H; S.root.add(c);
}
const tileTex = (a, b, n, grout = 'rgba(40,60,80,0.25)') => canvasTex(512, 512, (ctx) => { const s = 512 / n; for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) { ctx.fillStyle = (i + j) % 2 ? a : b; ctx.fillRect(i * s, j * s, s, s); } ctx.strokeStyle = grout; ctx.lineWidth = 3; for (let i = 0; i <= n; i++) { ctx.beginPath(); ctx.moveTo(i * s, 0); ctx.lineTo(i * s, 512); ctx.moveTo(0, i * s); ctx.lineTo(512, i * s); ctx.stroke(); } });

// ------------------------------------------------------------------ DORM BATHROOM (morning). Mark 'mirror' = where Nate stands (facing -z, the mirror)
export function buildBathroom(ox = 0) {
  const S = mk('bath', ox); S.bg.set('#dfeef2');
  const W = 10, D = 9, H = 7;
  const wall = canvasTex(1024, 720, (ctx, w, h) => { ctx.fillStyle = '#eef4f2'; ctx.fillRect(0, 0, w, h); const s = 48;
    for (let y = h * 0.45; y < h; y += s) for (let x = 0; x < w; x += s) { ctx.fillStyle = ((x + y) / s) % 2 ? '#bfe0dc' : '#cde8e4'; ctx.fillRect(x, y, s - 3, s - 3); }
    ctx.fillStyle = '#8ac4bc'; ctx.fillRect(0, h * 0.44, w, 10); });
  const back = canvasTex(1024, 720, (ctx, w, h) => { ctx.drawImage(wall.image, 0, 0); windowArt(ctx, w * 0.74, h * 0.1, w * 0.18, h * 0.3, ['#ffe6b8', '#fff6e0'], { frame: '#f4f2ec' }); });
  litRoom(S, W, D, H, { floor: rep(tileTex('#e8eef2', '#d8e2ea', 8), 4, 4), back, side: wall });
  // vanity: counter + basin + mirror with frame + shelf (toothbrush cup, soap)
  S.root.add(at(box(3.6, 1.8, 1.3, '#f2efe8'), 0, 0.9, -D / 2 + 0.66));
  S.root.add(at(box(3.8, 0.12, 1.4, '#d8dde4'), 0, 1.86, -D / 2 + 0.7));
  const basin = toonMesh(new THREE.CylinderGeometry(0.62, 0.48, 0.2, 24), toonMat('#ffffff'), { outlineScale: 0.5 }); basin.position.set(0, 1.84, -D / 2 + 0.75); S.root.add(basin);
  S.basin = basin.position.clone().add(new THREE.Vector3(ox, 0, 0));
  S.root.add(at(cyl(0.05, 0.05, 0.4, '#c9ced8', { seg: 8 }), 0, 2.1, -D / 2 + 0.25));   // tap
  const mirror = new THREE.Mesh(new THREE.PlaneGeometry(2.8, 2.2), new THREE.MeshBasicMaterial({ color: '#cfe6ee' })); mirror.position.set(0, 3.6, -D / 2 + 0.03); S.root.add(mirror);
  S.root.add(at(box(3.0, 0.14, 0.12, '#8ac4bc'), 0, 4.75, -D / 2 + 0.06)); S.root.add(at(box(3.0, 0.14, 0.12, '#8ac4bc'), 0, 2.45, -D / 2 + 0.06));
  const cup = toonMesh(new THREE.CylinderGeometry(0.1, 0.09, 0.22, 14), toonMat('#f28a2e'), { outlineScale: 0.5 }); cup.position.set(1.3, 2.03, -D / 2 + 0.5); S.root.add(cup);
  S.root.add(at(box(0.25, 0.1, 0.16, '#e86aa0', { ol: 0.4 }), -1.3, 1.97, -D / 2 + 0.55));
  // towel rail + towel, shower curtain on the left
  const towel = at(box(1.4, 1.1, 0.08, '#7bb0e8'), -W / 2 + 0.1, 3.0, -1.0); towel.rotation.y = PI / 2; S.root.add(towel);
  const curtain = toonMesh(new THREE.BoxGeometry(0.08, 4.6, 2.8), toonMat('#f6d36a', { soft: true })); curtain.position.set(W / 2 - 0.1, 2.9, -2.2); S.root.add(curtain);
  const sun = new THREE.DirectionalLight('#fff1d8', 0.7); sun.position.set(3, 6, -6); S.root.add(sun);
  S.mark = (k, x, z, rot = 0) => { S.marks[k] = { p: new THREE.Vector3(ox + x, 0, z), rot }; };
  S.mark('mirror', 0, -D / 2 + 2.05, PI);   // facing -z (toward the mirror)
  S.update = () => {};
  return S;
}

// ------------------------------------------------------------------ BROW BAR (threading salon). Marks 'chair' (Ava reclined, faces +z), 'threader'
export function buildBrowBar(ox = 0) {
  const S = mk('brow', ox); S.bg.set('#f6dfe6');
  const W = 14, D = 12, H = 7;
  const back = canvasTex(2048, 1024, (ctx, w, h) => { ctx.fillStyle = '#f7dde6'; ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = '#f3c9d8'; for (let x = 0; x < w; x += 90) ctx.fillRect(x, 0, 45, h * 0.62);
    // big lit mirror
    const mx = w * 0.36, my = h * 0.1, mw = w * 0.28, mh = h * 0.42; ctx.fillStyle = '#e8f4f8'; ctx.fillRect(mx, my, mw, mh); inkPath(ctx, [[mx, my], [mx + mw, my], [mx + mw, my + mh], [mx, my + mh]], { width: 10, color: '#c9a24a', close: true });
    for (let i = 0; i < 7; i++) { ctx.fillStyle = '#fff6d6'; ctx.beginPath(); ctx.arc(mx + mw * (i / 6), my - 18, 14, 0, 7); ctx.fill(); }
    ctx.fillStyle = '#d64f86'; ctx.font = '700 92px Georgia, serif'; ctx.textAlign = 'center'; ctx.fillText('Brow Bar', w * 0.17, h * 0.26); ctx.font = '500 44px Georgia, serif'; ctx.fillText('threading  •  tint  •  wax', w * 0.17, h * 0.33);
    poster(ctx, w * 0.76, h * 0.12, w * 0.14, h * 0.3, '#ffffff', 'BROWS\nON\nFLEEK', { color: '#d64f86', size: 40 });
    ctx.fillStyle = '#e9b8c8'; ctx.fillRect(0, h * 0.62, w, h * 0.38); });
  const side = canvasTex(2048, 1024, (ctx, w, h) => { ctx.fillStyle = '#f7dde6'; ctx.fillRect(0, 0, w, h); windowArt(ctx, w * 0.3, h * 0.12, w * 0.4, h * 0.42, ['#9fd0f2', '#e8f6ff'], { frame: '#ffffff', curtains: '#f3a9c4' }); ctx.fillStyle = '#e9b8c8'; ctx.fillRect(0, h * 0.62, w, h * 0.38); });
  litRoom(S, W, D, H, { floor: rep(tileTex('#f4ece6', '#ead8d0', 6, 'rgba(120,80,80,0.18)'), 3, 3), back, side, ceil: '#fff4f6' });
  // reclining salon chair (seat 1.2, backrest tilted back ~40 deg), cushion pink
  const ch = new THREE.Group(); ch.position.set(0, 0, -1.6); S.root.add(ch);
  ch.add(at(cyl(0.55, 0.7, 0.3, '#c9ced8'), 0, 0.15, 0)); ch.add(at(cyl(0.14, 0.14, 0.7, '#c9ced8', { seg: 10 }), 0, 0.6, 0));
  ch.add(at(box(1.5, 0.3, 1.5, '#f08ab0'), 0, 1.05, 0));
  const backrest = at(box(1.5, 2.1, 0.3, '#f08ab0'), 0, 1.9, -0.95); backrest.rotation.x = -0.75; ch.add(backrest);
  ch.add(at(box(1.4, 0.25, 1.2, '#f08ab0'), 0, 0.9, 1.25));   // leg rest
  // trolley with tools, plants, shelves of little bottles
  S.root.add(at(box(1.0, 1.5, 0.7, '#ffffff'), 2.2, 0.75, -2.2)); for (let i = 0; i < 5; i++) S.root.add(at(cyl(0.07, 0.07, 0.25, ['#d64f86', '#f2c94c', '#7bd86a'][i % 3], { seg: 8 }), 1.9 + i * 0.15, 1.63, -2.2));
  resetSeed(14); for (let r = 0; r < 2; r++) { S.root.add(at(box(3.2, 0.08, 0.5, '#ffffff'), -4.6, 2.6 + r * 0.9, -5.7)); for (let i = 0; i < 8; i++) S.root.add(at(cyl(0.08, 0.08, 0.3 + rand() * 0.2, ['#d64f86', '#f6c94a', '#9fd0f2', '#ffffff'][i % 4], { seg: 8 }), -5.9 + i * 0.37, 2.8 + r * 0.9, -5.7)); }
  for (const x of [-6, 6]) { const pot = new THREE.Group(); pot.position.set(x, 0, -5.2); pot.add(at(cyl(0.4, 0.3, 0.7, '#ffffff'), 0, 0.35, 0)); const l = toonMesh(new THREE.IcosahedronGeometry(0.85, 1), toonMat('#5aa05a')); l.position.y = 1.4; pot.add(l); S.root.add(pot); }
  const key = new THREE.PointLight('#fff0f4', 1.2, 14, 2); key.position.set(0, 5.5, 1.5); S.root.add(key);
  S.mark = (k, x, z, rot = 0) => { S.marks[k] = { p: new THREE.Vector3(ox + x, 0, z), rot }; };
  S.mark('chair', 0, -1.6, 0); S.mark('threader', 0.95, -2.4, -0.9);
  S.update = () => {};
  return S;
}

// ------------------------------------------------------------------ props
export function cakeProp() {
  const g = new THREE.Group();
  g.add(at(cyl(0.48, 0.48, 0.05, '#ffffff', { seg: 28 }), 0, 0.025, 0));                                         // plate
  const t1 = toonMesh(new THREE.CylinderGeometry(0.38, 0.38, 0.28, 28), toonMat('#f6c2d8'), { outlineScale: 0.5 }); t1.position.y = 0.19; g.add(t1);
  const t2 = toonMesh(new THREE.CylinderGeometry(0.39, 0.39, 0.06, 28), toonMat('#fff4f8'), { outlineScale: 0.4 }); t2.position.y = 0.34; g.add(t2);   // frosting rim
  resetSeed(4); for (let i = 0; i < 10; i++) { const a = i / 10 * PI * 2, b = toonMesh(new THREE.SphereGeometry(0.035, 8, 6), toonMat(['#e2342a', '#3f7fd6', '#f2c94c', '#7bd86a'][i % 4]), { outlineScale: 0.3 }); b.position.set(Math.cos(a) * 0.3, 0.38, Math.sin(a) * 0.3); g.add(b); }
  g.flames = [];
  for (let i = 0; i < 5; i++) { const a = i / 5 * PI * 2 + 0.3, c = new THREE.Group(); c.position.set(Math.cos(a) * 0.17, 0.37, Math.sin(a) * 0.17); g.add(c);
    c.add(at(cyl(0.018, 0.018, 0.16, ['#7bb0e8', '#f6c94a', '#e86aa0'][i % 3], { seg: 6 }), 0, 0.08, 0));
    const fl = new THREE.Mesh(new THREE.ConeGeometry(0.03, 0.09, 8), new THREE.MeshBasicMaterial({ color: '#ffcf5a' })); fl.position.y = 0.2; c.add(fl); g.flames.push(fl);
    const smoke = new THREE.Mesh(new THREE.SphereGeometry(0.03, 8, 6), new THREE.MeshBasicMaterial({ color: '#d8dce6', transparent: true, opacity: 0 })); smoke.position.y = 0.2; c.add(smoke); fl.smoke = smoke; }
  g.light = new THREE.PointLight('#ffb860', 1.4, 3.0, 2); g.light.position.y = 0.6; g.add(g.light);
  // candles on/off (k 0..1) + flicker; smoke puffs drift up after blowing out (s = seconds since out)
  g.set = (on, t, s = 0) => { g.flames.forEach((f, i) => { f.visible = on > 0.5; f.scale.set(1, 1 + Math.sin(t * 17 + i * 2) * 0.18, 1); f.smoke.visible = on <= 0.5 && s < 1.6; f.smoke.position.y = 0.2 + s * 0.35; f.smoke.scale.setScalar(1 + s * 2.2); f.smoke.material.opacity = Math.max(0, 0.6 - s * 0.4); }); g.light.intensity = on > 0.5 ? 0.55 + Math.sin(t * 13) * 0.08 : 0; };
  return g;
}
export function balloon(col) {
  const g = new THREE.Group(); const b = toonMesh(new THREE.SphereGeometry(0.32, 18, 14), toonMat(col), { outlineScale: 0.6 }); b.scale.y = 1.18; b.position.y = 0.0; g.add(b);
  const str = new THREE.Mesh(new THREE.CylinderGeometry(0.006, 0.006, 1.6, 4), new THREE.MeshBasicMaterial({ color: '#f4f4f4' })); str.position.y = -1.18; g.add(str); return g;
}
export function bannerProp(text = 'HAPPY BIRTHDAY AVA') {
  const tex = canvasTex(2048, 256, (ctx, w, h) => { const n = text.length; for (let i = 0; i < n; i++) { const x = i * w / n; ctx.fillStyle = ['#e86aa0', '#f2c94c', '#7bb0e8', '#7bd86a'][i % 4]; ctx.beginPath(); ctx.moveTo(x + 6, 10); ctx.lineTo(x + w / n - 6, 10); ctx.lineTo(x + w / n / 2, h - 10); ctx.closePath(); ctx.fill(); ctx.fillStyle = '#ffffff'; ctx.font = '700 64px Fredoka, Arial'; ctx.textAlign = 'center'; ctx.fillText(text[i], x + w / n / 2, 100); } });
  const m = new THREE.Mesh(new THREE.PlaneGeometry(7, 0.9), new THREE.MeshBasicMaterial({ map: tex, transparent: true })); return m;
}
export function plateProp(cake = true) {
  const g = new THREE.Group(); g.add(at(cyl(0.2, 0.17, 0.03, '#ffffff', { seg: 20 }), 0, 0.015, 0));
  if (cake) { const s = toonMesh(new THREE.CylinderGeometry(0.12, 0.12, 0.12, 3, 1, false, 0, PI / 3), toonMat('#f6c2d8'), { outlineScale: 0.4 }); s.position.y = 0.08; g.add(s); g.slice = s; }
  return g;
}
export function forkProp() {
  const g = new THREE.Group(); g.add(at(box(0.025, 0.24, 0.012, '#d8dde4', { ol: 0.35 }), 0, 0, 0));
  for (let i = -1; i <= 1; i++) g.add(at(box(0.008, 0.08, 0.008, '#d8dde4', { ol: 0.25 }), i * 0.012, 0.15, 0)); return g;
}
export function toothbrushProp() {
  const g = new THREE.Group(); g.add(at(box(0.03, 0.32, 0.03, '#3f7fd6', { ol: 0.35 }), 0, 0, 0)); g.add(at(box(0.04, 0.06, 0.045, '#ffffff', { ol: 0.3 }), 0, 0.17, 0.02));
  const foam = toonMesh(new THREE.SphereGeometry(0.05, 10, 8), toonMat('#ffffff'), { outlineScale: 0.3 }); foam.position.set(0, 0.2, 0.05); g.add(foam); g.foam = foam; return g;
}
export function projectorScreen() {
  const tex = canvasTex(1600, 1000, (ctx, w, h) => { ctx.fillStyle = '#ffffff'; ctx.fillRect(0, 0, w, h); ctx.fillStyle = '#2a3a8a'; ctx.fillRect(0, 0, w, 140);
    ctx.fillStyle = '#ffffff'; ctx.font = '700 70px Fredoka, Arial'; ctx.fillText('Reaction Rates & Catalysts', 60, 96);
    ctx.fillStyle = '#1b2142'; ctx.font = '500 52px Fredoka, Arial'; ['• temperature ↑ = rate ↑', '• catalysts lower Ea', '• group 4: Nate'].forEach((l, i) => ctx.fillText(l, 70, 260 + i * 90));
    const cx = w * 0.76, cy = h * 0.56, r = 190; const sl = [[0.45, '#e86aa0'], [0.3, '#f2c94c'], [0.25, '#7bb0e8']]; let a = -PI / 2; for (const [p, c] of sl) { ctx.fillStyle = c; ctx.beginPath(); ctx.moveTo(cx, cy); ctx.arc(cx, cy, r, a, a + p * PI * 2); ctx.closePath(); ctx.fill(); a += p * PI * 2; } });
  const g = new THREE.Group(); const sc = new THREE.Mesh(new THREE.PlaneGeometry(5.6, 3.5), new THREE.MeshBasicMaterial({ map: tex })); g.add(sc);
  g.add(at(box(5.9, 0.16, 0.16, '#3a3e4a'), 0, 1.84, 0)); return g;
}

// ------------------------------------------------------------------ WEIGHT ROOM (Brad's natural habitat). Mark 'brad' (faces +z)
export function buildWeightRoom(ox = 0) {
  const S = mk('weights', ox); S.bg.set('#2a2e38');
  const W = 16, D = 12, H = 7;
  const back = canvasTex(2048, 900, (ctx, w, h) => { ctx.fillStyle = '#3a4252'; ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = '#cfe2ee'; ctx.fillRect(w * 0.05, h * 0.18, w * 0.9, h * 0.5); ctx.fillStyle = 'rgba(255,255,255,0.35)'; for (let i = 0; i < 9; i++) { ctx.beginPath(); ctx.moveTo(w * (0.08 + i * 0.1), h * 0.66); ctx.lineTo(w * (0.13 + i * 0.1), h * 0.2); ctx.lineTo(w * (0.15 + i * 0.1), h * 0.2); ctx.lineTo(w * (0.1 + i * 0.1), h * 0.66); ctx.fill(); }   // mirror wall
    ctx.fillStyle = '#e2342a'; ctx.fillRect(0, h * 0.72, w, 14);
    ctx.font = '900 78px Impact, Arial Black, Arial'; ctx.textAlign = 'center'; ctx.fillStyle = '#ffffff'; ctx.fillText('NO PAIN  NO GAIN', w * 0.5, h * 0.12); });
  const side = canvasTex(2048, 900, (ctx, w, h) => { ctx.fillStyle = '#3a4252'; ctx.fillRect(0, 0, w, h); ctx.fillStyle = '#e2342a'; ctx.fillRect(0, h * 0.72, w, 14);
    // neon PROTEIN sign
    ctx.shadowColor = '#ff4fa0'; ctx.shadowBlur = 40; ctx.strokeStyle = '#ff8cc8'; ctx.lineWidth = 12; ctx.font = '900 150px Arial Black, Arial'; ctx.textAlign = 'center'; ctx.strokeText('PROTEIN', w * 0.5, h * 0.42); ctx.shadowBlur = 0;
    poster(ctx, w * 0.08, h * 0.14, w * 0.14, h * 0.36, '#f2c94c', 'LEG\nDAY', { color: '#1b2142', size: 52 }); poster(ctx, w * 0.78, h * 0.14, w * 0.14, h * 0.36, '#43c0e8', 'BEAST\nMODE', { color: '#1b2142', size: 46 }); });
  litRoom(S, W, D, H, { floor: rep(tileTex('#2a2c34', '#30323c', 4, 'rgba(0,0,0,0.3)'), 4, 3), back, side, ceil: '#2a2e38' });
  // dumbbell rack
  const rack = new THREE.Group(); rack.position.set(-4.2, 0, -5.0); S.root.add(rack);
  rack.add(at(box(4.4, 0.12, 0.8, '#1b1d24'), 0, 0.8, 0)); rack.add(at(box(4.4, 0.12, 0.8, '#1b1d24'), 0, 1.4, 0));
  for (const x of [-2.1, 2.1]) rack.add(at(box(0.12, 1.5, 0.8, '#1b1d24'), x, 0.75, 0));
  for (let r = 0; r < 2; r++) for (let i = 0; i < 6; i++) { const d = dumbbell(0.11 + i * 0.015); d.position.set(-1.7 + i * 0.68, 0.95 + r * 0.6, 0); d.rotation.y = PI / 2; rack.add(d); }
  // bench + barbell rack
  const bench = new THREE.Group(); bench.position.set(4.0, 0, -2.6); S.root.add(bench);
  bench.add(at(box(0.8, 0.25, 2.6, '#c8302a'), 0, 1.0, 0)); bench.add(at(box(0.2, 0.9, 0.2, '#9aa3b2'), 0, 0.45, -0.9)); bench.add(at(box(0.2, 0.9, 0.2, '#9aa3b2'), 0, 0.45, 0.9));
  for (const x of [-0.7, 0.7]) bench.add(at(box(0.12, 2.6, 0.12, '#9aa3b2'), x, 1.3, -1.25));
  const bar = cyl(0.05, 0.05, 3.4, '#c9ced8', { seg: 10 }); bar.rotation.z = PI / 2; bar.position.set(0, 2.5, -1.25); bench.add(bar);
  for (const x of [-1.4, 1.4]) { const pl = cyl(0.45, 0.45, 0.16, '#1b1d24', { seg: 20 }); pl.rotation.z = PI / 2; pl.position.set(x, 2.5, -1.25); bench.add(pl); }
  const key = new THREE.PointLight('#ffffff', 1.4, 16, 2); key.position.set(0, 6, 2); S.root.add(key);
  const neon = new THREE.PointLight('#ff6fb8', 1.1, 10, 2); neon.position.set(W / 2 - 1, 3.5, 0); S.root.add(neon);
  S.mark = (k, x, z, rot = 0) => { S.marks[k] = { p: new THREE.Vector3(ox + x, 0, z), rot }; };
  S.mark('brad', 0, -1.2, 0);
  S.update = () => {};
  return S;
}
export function dumbbell(r = 0.13) {
  const g = new THREE.Group(); const h = cyl(0.035, 0.035, 0.42, '#9aa3b2', { seg: 8 }); h.rotation.z = PI / 2; g.add(h);
  for (const x of [-0.2, 0.2]) { const p = cyl(r, r, 0.12, '#1b1d24', { seg: 12 }); p.rotation.z = PI / 2; p.position.x = x; g.add(p); }
  return g;
}
export function shakerProp() {
  const g = new THREE.Group();
  const tex = canvasTex(256, 256, (ctx, w, h) => { ctx.fillStyle = '#1b1d24'; ctx.fillRect(0, 0, w, h); ctx.fillStyle = '#f2c94c'; ctx.font = '900 64px Arial Black, Arial'; ctx.textAlign = 'center'; ctx.fillText('WHEY', w / 2, h * 0.55); ctx.font = '700 28px Arial'; ctx.fillStyle = '#ffffff'; ctx.fillText('100% GAINS', w / 2, h * 0.75); });
  const b = toonMesh(new THREE.CylinderGeometry(0.11, 0.1, 0.36, 16), toonMat('#ffffff', { map: tex }), { outlineScale: 0.5 }); g.add(b);
  const cap = toonMesh(new THREE.CylinderGeometry(0.115, 0.115, 0.08, 16), toonMat('#e2342a'), { outlineScale: 0.5 }); cap.position.y = 0.22; g.add(cap);
  return g;
}

// ------------------------------------------------------------------ DORM EXTERIOR (morning): brick hall, 3 steps up to a
// hinged glass door, MAPLE HALL sign, bike rack, lamp post, a tree, crows on the canopy (S.crows: fly off with S.scare(t0)).
// Steps: tops 0.35 / 0.7 / 1.05 at z -3.4 / -4.2 / -5.0, landing (1.05) to the door at z -6. S.stepY(z) gives the floor height.
export function buildDormExterior(ox = 0) {
  const S = mk('dormExt', ox); S.bg.set('#bfe2f6');
  const sky = canvasTex(2048, 512, (ctx, w, h) => { const g = ctx.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#8cc6f0'); g.addColorStop(1, '#f2e6d4'); ctx.fillStyle = g; ctx.fillRect(0, 0, w, h); resetSeed(5);
    ctx.fillStyle = 'rgba(255,255,255,0.9)'; for (let i = 0; i < 8; i++) { const x = rand() * w, y = h * (0.12 + rand() * 0.3); for (let k = 0; k < 4; k++) { ctx.beginPath(); ctx.ellipse(x + k * 38, y - (k % 2) * 14, 56, 24, 0, 0, 7); ctx.fill(); } } });
  const dome = new THREE.Mesh(new THREE.CylinderGeometry(90, 90, 50, 40, 1, true), new THREE.MeshBasicMaterial({ map: sky, side: THREE.BackSide })); dome.position.y = 18; S.root.add(dome);
  const grass = rep(canvasTex(256, 256, (ctx, w, h) => { resetSeed(8); ctx.fillStyle = '#86c070'; ctx.fillRect(0, 0, w, h); for (let i = 0; i < 140; i++) { const x = rand() * w, y = rand() * h; inkPath(ctx, [[x, y], [x + 3, y - 10]], { width: 2, color: 'rgba(60,110,50,0.5)' }); } }), 24, 24);
  const g0 = new THREE.Mesh(new THREE.PlaneGeometry(180, 180), lit(grass)); g0.rotation.x = -PI / 2; S.root.add(g0);
  const walk = new THREE.Mesh(new THREE.PlaneGeometry(4.2, 30), lit(rep(tileTex('#d8d2c2', '#cfc8b8', 4), 2, 14))); walk.rotation.x = -PI / 2; walk.position.set(0, 0.015, 12); S.root.add(walk);
  const brick = canvasTex(4096, 1400, (ctx, w, h) => { ctx.fillStyle = '#b8553c'; ctx.fillRect(0, 0, w, h); ctx.strokeStyle = 'rgba(90,40,30,0.45)'; ctx.lineWidth = 3;
    for (let y = 0; y < h; y += 26) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(w, y); ctx.stroke(); for (let x = ((y / 26) % 2) * 32; x < w; x += 64) { ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x, y + 26); ctx.stroke(); } }
    for (let r = 0; r < 3; r++) for (let i = 0; i < 12; i++) { if (r === 2 && (i === 5 || i === 6)) continue; windowArt(ctx, w * (0.04 + i * 0.08), h * (0.08 + r * 0.3), w * 0.05, h * 0.2, ['#9fd0f2', '#e8f6ff'], { frame: '#f4f1ea', curtains: ['#e8a0b8', '#a0c8e8', '#f2d27a'][(i + r) % 3] }); }
    ctx.fillStyle = '#f4f1ea'; ctx.fillRect(0, h * 0.02, w, 22); });
  const fac = new THREE.Mesh(new THREE.PlaneGeometry(40, 14), lit(brick)); fac.position.set(0, 7, -6.02); S.root.add(fac);
  for (let k = 1; k <= 3; k++) S.root.add(at(box(5.4 - k * 0.3, 0.35 * k, 0.8 + (k === 3 ? 0.8 : 0), '#d8d2c2', { ol: 0.6 }), 0, 0.175 * k, -3.4 - (k - 1) * 0.8 - (k === 3 ? 0.4 : 0)));
  S.root.add(at(box(5.2, 0.25, 1.9, '#f4f1ea'), 0, 5.4, -5.1)); for (const x of [-2.3, 2.3]) S.root.add(at(cyl(0.16, 0.18, 4.3, '#f4f1ea', { seg: 12 }), x, 3.25, -4.4));
  S.root.add(at(box(3.6, 4.0, 0.12, '#1b2142'), 0, 3.05, -5.98));
  const glass = () => new THREE.Mesh(new THREE.PlaneGeometry(1.55, 3.6), new THREE.MeshBasicMaterial({ color: '#bfe0f2', transparent: true, opacity: 0.85 }));
  const doorR = new THREE.Group(); doorR.position.set(1.7, 1.05, -5.9); S.root.add(doorR);
  const leaf = glass(); leaf.position.set(-0.8, 1.8, 0); doorR.add(leaf); doorR.add(at(box(0.08, 3.6, 0.08, '#1b2142'), -1.58, 1.8, 0)); doorR.add(at(box(0.1, 0.5, 0.12, '#c9ced8'), -1.4, 1.8, 0.06)); S.doorR = doorR;
  const doorL = glass(); doorL.position.set(-0.85, 2.85, -5.92); S.root.add(doorL);
  const sign = canvasTex(1024, 220, (ctx, w, h) => { ctx.fillStyle = '#1b2142'; ctx.fillRect(0, 0, w, h); ctx.fillStyle = '#f2c94c'; ctx.font = 'bold 110px Georgia, serif'; ctx.textAlign = 'center'; ctx.fillText('MAPLE HALL', w / 2, h * 0.6); ctx.fillStyle = '#f4f1ea'; ctx.font = '600 40px Arial'; ctx.fillText('RESIDENCE  -  WESTBROOK UNIVERSITY', w / 2, h * 0.88); });
  const sp = new THREE.Mesh(new THREE.PlaneGeometry(4.6, 1.0), new THREE.MeshBasicMaterial({ map: sign })); sp.position.set(0, 6.1, -4.12); S.root.add(sp);
  const rack = new THREE.Group(); rack.position.set(5.2, 0, -3.6); S.root.add(rack); for (let i = 0; i < 5; i++) { const r = cyl(0.45, 0.45, 0.06, '#9aa3b2', { seg: 16 }); r.rotation.x = PI / 2; r.position.set(-1 + i * 0.5, 0.5, 0); rack.add(r); }
  const lamp = new THREE.Group(); lamp.position.set(-4.4, 0, -2.2); S.root.add(lamp); lamp.add(at(cyl(0.09, 0.12, 5.2, '#2a2e3e', { seg: 8 }), 0, 2.6, 0)); lamp.add(at(box(0.6, 0.5, 0.6, '#f4f1ea', { ol: 0.6 }), 0, 5.3, 0));
  const tr = new THREE.Group(); tr.position.set(-8, 0, -1.5); S.root.add(tr); tr.add(at(cyl(0.35, 0.45, 4.5, '#7a5232', { seg: 10 }), 0, 2.25, 0)); const leaves = toonMesh(new THREE.IcosahedronGeometry(2.6, 1), toonMat('#5aa05a')); leaves.position.y = 5.6; tr.add(leaves);
  for (const x of [-3.4, 3.4, -6, 6.6]) { const bu = toonMesh(new THREE.IcosahedronGeometry(0.7, 1), toonMat('#4f9a4a')); bu.scale.set(1.3, 0.8, 1); bu.position.set(x, 0.5, -5.4); S.root.add(bu); }
  // ---- set dressing (2026-11-27): depth and life so the front of the hall never reads flat
  resetSeed(77);
  // 3D window sills + flower boxes under the ground-floor windows
  for (let r = 0; r < 3; r++) for (let i = 0; i < 12; i++) { if (r === 2 && (i === 5 || i === 6)) continue;
    const x = -20 + (0.04 + i * 0.08 + 0.025) * 40, y = 14 - (0.08 + r * 0.3 + 0.2) * 14;
    S.root.add(at(box(2.3, 0.14, 0.3, '#f4f1ea', { ol: 0.5 }), x, y, -5.86));
    if (r === 2) { const fb = at(box(2.0, 0.3, 0.32, '#7a4a2a', { ol: 0.5 }), x, y - 0.22, -5.8); S.root.add(fb); for (let f = 0; f < 6; f++) { const b = toonMesh(new THREE.SphereGeometry(0.13, 8, 6), toonMat(['#e86aa0', '#f2c94c', '#ffffff', '#e2342a'][f % 4]), { outlineScale: 0.4 }); b.position.set(x - 0.8 + f * 0.32, y + 0.02, -5.78); S.root.add(b); } }
  }
  // ivy climbing the left side of the facade
  for (let i = 0; i < 60; i++) { const lf = toonMesh(new THREE.IcosahedronGeometry(0.28 + rand() * 0.22, 0), toonMat(rand() < 0.5 ? '#4f9a4a' : '#5aa85a'), { outlineScale: 0.4 }); lf.position.set(-12.5 + rand() * 3.5 - (i / 60) * 1.5, 0.4 + (i / 60) * 9 + rand() * 0.6, -5.85); lf.scale.z = 0.4; S.root.add(lf); }
  // hedge row along the front, broken by the steps
  for (const sx of [-1, 1]) for (let i = 0; i < 6; i++) { const h = toonMesh(new THREE.BoxGeometry(2.1, 1.0, 0.9), toonMat(i % 2 ? '#4f9a4a' : '#579f50'), { outlineScale: 0.6 }); h.position.set(sx * (3.6 + i * 2.1), 0.5, -5.25); S.root.add(h); }
  // planters with flowers flanking the steps
  for (const sx of [-1, 1]) { const pl = new THREE.Group(); pl.position.set(sx * 3.05, 0, -3.3); S.root.add(pl);
    pl.add(at(box(0.9, 0.8, 0.9, '#c9ced8', { ol: 0.6 }), 0, 0.4, 0)); const shrub = toonMesh(new THREE.IcosahedronGeometry(0.62, 1), toonMat('#4f9a4a')); shrub.position.y = 1.15; pl.add(shrub);
    for (let f = 0; f < 7; f++) { const b = toonMesh(new THREE.SphereGeometry(0.11, 8, 6), toonMat(['#f2a03a', '#e86aa0', '#f2c94c'][f % 3]), { outlineScale: 0.4 }); const a = f / 7 * PI * 2; b.position.set(Math.cos(a) * 0.5, 1.15 + Math.sin(f * 2.1) * 0.25, Math.sin(a) * 0.5); pl.add(b); } }
  // wall lamps beside the door + a welcome mat + a notice board
  for (const sx of [-1, 1]) { S.root.add(at(box(0.35, 0.55, 0.25, '#1b2142', { ol: 0.5 }), sx * 2.25, 4.3, -5.85)); const g = new THREE.Mesh(new THREE.BoxGeometry(0.25, 0.4, 0.05), new THREE.MeshBasicMaterial({ color: '#fff1c8' })); g.position.set(sx * 2.25, 4.3, -5.71); S.root.add(g); }
  const mat = new THREE.Mesh(new THREE.PlaneGeometry(1.6, 0.8), lit(canvasTex(256, 128, (ctx, w, h) => { ctx.fillStyle = '#7a4a2a'; ctx.fillRect(0, 0, w, h); ctx.fillStyle = '#f2c94c'; ctx.font = 'bold 40px Arial'; ctx.textAlign = 'center'; ctx.fillText('WELCOME', w / 2, h * 0.62); })));
  mat.rotation.x = -PI / 2; mat.position.set(0, 1.065, -5.55); S.root.add(mat);
  const board = new THREE.Mesh(new THREE.PlaneGeometry(1.4, 1.0), lit(canvasTex(280, 200, (ctx, w, h) => { ctx.fillStyle = '#b88352'; ctx.fillRect(0, 0, w, h); const cols = ['#fbfbf6', '#f2c94c', '#9fd0f2', '#f3a9c4']; for (let i = 0; i < 6; i++) { ctx.save(); ctx.translate(30 + (i % 3) * 85, 25 + Math.floor(i / 3) * 90); ctx.rotate((i % 2 ? -1 : 1) * 0.08); ctx.fillStyle = cols[i % 4]; ctx.fillRect(0, 0, 70, 70); ctx.fillStyle = '#1b2142'; ctx.font = '12px Arial'; ['STUDY', 'GROUP', 'tue'].forEach((l, k) => ctx.fillText(l, 6, 18 + k * 16)); ctx.restore(); } })));
  board.position.set(3.4, 2.6, -5.88); S.root.add(board);
  // a bench with a backpack on it, to the left of the path
  const bench = new THREE.Group(); bench.position.set(-5.6, 0, -2.4); bench.rotation.y = 0.25; S.root.add(bench);
  bench.add(at(box(2.6, 0.12, 0.7, '#a8784a', { ol: 0.6 }), 0, 0.85, 0)); bench.add(at(box(2.6, 0.6, 0.1, '#a8784a', { ol: 0.6 }), 0, 1.25, -0.32));
  for (const x of [-1.1, 1.1]) bench.add(at(box(0.12, 0.85, 0.6, '#2a2e3e'), x, 0.42, 0));
  const pack = toonMesh(new THREE.BoxGeometry(0.55, 0.65, 0.35), toonMat('#3f7fd6'), { outlineScale: 0.6 }); pack.position.set(0.6, 1.25, 0.05); pack.rotation.y = 0.3; bench.add(pack);
  // neighbouring halls (depth in the wides) + more trees + lamp posts along the path
  for (const sx of [-1, 1]) { const nb = new THREE.Mesh(new THREE.PlaneGeometry(26, 12), lit(brick)); nb.position.set(sx * 30, 6, 4); nb.rotation.y = -sx * 1.05; S.root.add(nb); }
  for (const [x, z, h] of [[-10.5, 2.5, 7], [10, 1.5, 8], [-14, -1, 9], [14.5, -2, 7.5], [-7.5, 8, 6.5], [8, 9, 7]]) { const t2 = new THREE.Group(); t2.position.set(x, 0, z); S.root.add(t2); t2.add(at(cyl(0.3, 0.42, h * 0.5, '#7a5232', { seg: 10 }), 0, h * 0.25, 0)); for (let k = 0; k < 3; k++) { const l = toonMesh(new THREE.IcosahedronGeometry(h * (0.28 - k * 0.04), 1), toonMat(['#5aa05a', '#4f9a4a', '#66b060'][k])); l.position.set((k - 1) * h * 0.12, h * (0.62 + k * 0.1), (k % 2) * 0.4); t2.add(l); } }
  for (const z of [3, 9, 15]) for (const sx of [-1, 1]) { const lp = new THREE.Group(); lp.position.set(sx * 2.6, 0, z); S.root.add(lp); lp.add(at(cyl(0.07, 0.1, 4.2, '#2a2e3e', { seg: 8 }), 0, 2.1, 0)); lp.add(at(box(0.45, 0.4, 0.45, '#f4f1ea', { ol: 0.5 }), 0, 4.3, 0)); }
  S.crows = [];
  for (let i = 0; i < 4; i++) { const c = new THREE.Group(); const body = toonMesh(new THREE.SphereGeometry(0.16, 10, 8), toonMat('#1b1d24'), { outlineScale: 0.5 }); body.scale.set(1, 0.85, 1.5); c.add(body);
    const hd = toonMesh(new THREE.SphereGeometry(0.1, 8, 6), toonMat('#1b1d24'), { outlineScale: 0.5 }); hd.position.set(0, 0.12, 0.18); c.add(hd);
    const bk = toonMesh(new THREE.ConeGeometry(0.035, 0.12, 6), toonMat('#f2c94c'), { outlineScale: 0.3 }); bk.rotation.x = PI / 2; bk.position.set(0, 0.11, 0.32); c.add(bk);
    c.wings = [];
    for (const sx of [-1, 1]) { const wg = toonMesh(new THREE.BoxGeometry(0.34, 0.03, 0.2), toonMat('#1b1d24'), { outlineScale: 0.4 }); wg.position.set(sx * 0.18, 0.02, 0); c.add(wg); c.wings.push(wg); }
    c.home = new THREE.Vector3(-2 + i * 1.3, 5.7, -4.3); c.position.copy(c.home); c.rotation.y = (i % 2 ? 0.3 : -0.3); S.root.add(c); S.crows.push(c); }
  S.scareT = 1e9; S.scare = (t0) => { S.scareT = t0; };
  S.stepY = (z) => (z > -3.0 ? 0 : z > -3.8 ? 0.35 : z > -4.6 ? 0.7 : 1.05);
  const sun = new THREE.DirectionalLight('#fff1d8', 0.6); sun.position.set(-6, 10, 8); S.root.add(sun);
  S.mark = (k, x, z, rot = 0) => { S.marks[k] = { p: new THREE.Vector3(ox + x, 0, z), rot }; };
  S.mark('door', 0, -5.55, 0); S.mark('ava', 0.15, -1.6, PI);
  S.update = (t) => { S.crows.forEach((c, i) => { const q = t - S.scareT - i * 0.08; if (q < 0) { c.position.copy(c.home); c.position.y += Math.abs(Math.sin(t * 3 + i)) * 0.02; c.wings.forEach((w) => { w.rotation.z = 0; }); return; }
    c.position.set(c.home.x + q * (i % 2 ? 2.5 : -2.5), c.home.y + q * 3.2, c.home.z + q * 1.2); const fl = Math.sin(t * 40 + i) * 0.9; c.wings[0].rotation.z = -fl; c.wings[1].rotation.z = fl; }); };
  return S;
}

export function lavenderProp() {   // little purple glass bottle with a dropper cap and a hand-written label
  const g = new THREE.Group();
  const glass = toonMesh(new THREE.CylinderGeometry(0.09, 0.1, 0.26, 16), toonMat('#8a5ad8'), { outlineScale: 0.5 }); glass.position.y = 0.13; g.add(glass);
  const neck = toonMesh(new THREE.CylinderGeometry(0.04, 0.05, 0.06, 12), toonMat('#8a5ad8'), { outlineScale: 0.4 }); neck.position.y = 0.29; g.add(neck);
  const cap = toonMesh(new THREE.CylinderGeometry(0.05, 0.05, 0.08, 12), toonMat('#1b1d24'), { outlineScale: 0.4 }); cap.position.y = 0.36; g.add(cap);
  const bulb = toonMesh(new THREE.SphereGeometry(0.045, 10, 8), toonMat('#1b1d24'), { outlineScale: 0.4 }); bulb.position.y = 0.43; g.add(bulb);
  const lab = canvasTex(256, 128, (ctx, w, h) => { ctx.fillStyle = '#fbfbf6'; ctx.fillRect(0, 0, w, h); ctx.fillStyle = '#6a3ab8'; ctx.font = 'bold 44px Georgia, serif'; ctx.textAlign = 'center'; ctx.fillText('lavender', w / 2, 62); ctx.font = '26px Georgia'; ctx.fillText('~ relax ~', w / 2, 100); });
  const label = new THREE.Mesh(new THREE.CylinderGeometry(0.093, 0.093, 0.12, 16, 1, true, -0.9, 1.8), new THREE.MeshBasicMaterial({ map: lab })); label.position.y = 0.12; g.add(label);
  return g;
}
export function textbookProp(title = 'MASSAGE THERAPY 101') {
  const g = new THREE.Group(); const cover = canvasTex(256, 340, (ctx, w, h) => { ctx.fillStyle = '#2fb3a3'; ctx.fillRect(0, 0, w, h); ctx.fillStyle = '#ffffff'; ctx.font = 'bold 34px Arial'; ctx.textAlign = 'center'; title.split(' ').forEach((wd, i) => ctx.fillText(wd, w / 2, 70 + i * 42));
    ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 6; ctx.beginPath(); ctx.arc(w / 2, 250, 46, 0, 7); ctx.stroke(); ctx.beginPath(); ctx.moveTo(w / 2, 204); ctx.lineTo(w / 2, 296); ctx.stroke(); });
  const b = toonMesh(new THREE.BoxGeometry(0.42, 0.08, 0.56), toonMat('#f4f1ea'), { outlineScale: 0.5 }); g.add(b);
  const c = new THREE.Mesh(new THREE.PlaneGeometry(0.42, 0.56), toonMat('#ffffff', { map: cover })); c.rotation.x = -PI / 2; c.position.y = 0.041; g.add(c);
  return g;
}

// ------------------------------------------------------------------ TRACK BLEACHERS AT SUNSET (after the reference's bleacher scene):
// orange-brown wooden tiers with red rails, a red running track, the field, a silhouetted tree line, a low sun in a golden sky.
// Rows k = 1..9: top y = 0.35k, front edge z = -3.0 - 0.8(k-1) (they rise toward -z; people face +z, toward the field and the sun).
// Same step geometry as buildDormExterior, so blocking written for those steps works here. S.birds fly with S.update.
export function buildBleachers(ox = 0, { openBack = true } = {}) {   // openBack=false: the original 4 m back wall (part 7 as rendered)
  const S = mk('bleach', ox); S.bg.set('#f2a35a');
  const sky = canvasTex(2048, 1024, (ctx, w, h) => { const g = ctx.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#5a4a8a'); g.addColorStop(0.35, '#c86a7a'); g.addColorStop(0.62, '#f2945a'); g.addColorStop(0.8, '#ffc36a'); g.addColorStop(1, '#ffe2a0'); ctx.fillStyle = g; ctx.fillRect(0, 0, w, h);
    resetSeed(12); for (let i = 0; i < 14; i++) { const x = rand() * w, y = h * (0.15 + rand() * 0.45), c = y / h < 0.4 ? 'rgba(255,170,190,0.55)' : 'rgba(255,220,170,0.6)'; ctx.fillStyle = c; for (let k = 0; k < 5; k++) { ctx.beginPath(); ctx.ellipse(x + k * 46, y - (k % 2) * 10, 80, 16, 0, 0, 7); ctx.fill(); } } });
  const dome = new THREE.Mesh(new THREE.SphereGeometry(150, 40, 20, 0, PI * 2, 0, PI * 0.55), new THREE.MeshBasicMaterial({ map: sky, side: THREE.BackSide, fog: false })); dome.rotation.y = PI; S.root.add(dome);
  // the low sun + halo, over the far end of the field
  const sunTex = canvasTex(256, 256, (ctx, w, h) => { const g = ctx.createRadialGradient(128, 128, 10, 128, 128, 128); g.addColorStop(0, 'rgba(255,250,220,1)'); g.addColorStop(0.18, 'rgba(255,236,170,1)'); g.addColorStop(0.35, 'rgba(255,190,110,0.55)'); g.addColorStop(1, 'rgba(255,160,90,0)'); ctx.fillStyle = g; ctx.fillRect(0, 0, w, h); });
  const sun = new THREE.Mesh(new THREE.PlaneGeometry(46, 46), new THREE.MeshBasicMaterial({ map: sunTex, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending })); sun.position.set(8, 10, 120); sun.rotation.y = PI; S.root.add(sun); S.sun = sun;
  // ground: field (stripes + lines), the red track, grass verge
  const field = canvasTex(1024, 1024, (ctx, w, h) => { for (let i = 0; i < 12; i++) { ctx.fillStyle = i % 2 ? '#6aa04a' : '#74aa52'; ctx.fillRect(0, i * h / 12, w, h / 12); } ctx.strokeStyle = 'rgba(255,255,255,0.85)'; ctx.lineWidth = 8; ctx.strokeRect(60, 60, w - 120, h - 120); ctx.beginPath(); ctx.moveTo(60, h / 2); ctx.lineTo(w - 60, h / 2); ctx.stroke(); ctx.beginPath(); ctx.arc(w / 2, h / 2, 110, 0, 7); ctx.stroke(); });
  const fld = new THREE.Mesh(new THREE.PlaneGeometry(70, 110), lit(field)); fld.rotation.x = -PI / 2; fld.position.set(0, 0.01, 66); S.root.add(fld);
  const grass = new THREE.Mesh(new THREE.PlaneGeometry(400, 400), toonMat('#6a9a48', { soft: true })); grass.rotation.x = -PI / 2; S.root.add(grass);
  const trackTex = canvasTex(1024, 512, (ctx, w, h) => { ctx.fillStyle = '#b84a3a'; ctx.fillRect(0, 0, w, h); ctx.strokeStyle = 'rgba(255,255,255,0.8)'; ctx.lineWidth = 4; for (let i = 1; i < 7; i++) { ctx.beginPath(); ctx.moveTo(0, i * h / 7); ctx.lineTo(w, i * h / 7); ctx.stroke(); } resetSeed(3); ctx.fillStyle = 'rgba(0,0,0,0.05)'; for (let i = 0; i < 600; i++) ctx.fillRect(rand() * w, rand() * h, 3, 3); });
  const track = new THREE.Mesh(new THREE.PlaneGeometry(120, 9), lit(rep(trackTex, 6, 1))); track.rotation.x = -PI / 2; track.position.set(0, 0.02, 2.6); S.root.add(track);
  // bleachers: 9 tiers, seat boards with a dark riser, aisles with red handrails, the front rail
  const W = 30;
  for (let k = 1; k <= 9; k++) { const zf = -3.0 - 0.8 * (k - 1), y = 0.35 * k;
    S.root.add(at(box(W, 0.12, 0.8, k % 2 ? '#c98a52' : '#c08048', { ol: 0.4 }), 0, y - 0.06, zf - 0.4));       // the plank
    S.root.add(at(box(W, y - 0.12, 0.08, '#8a5636'), 0, (y - 0.12) / 2, zf - 0.04));                                     // riser
  }
  if (!openBack) S.root.add(at(box(W, 4.0, 0.3, '#8a5636'), 0, 2.2 + 3.15 - 2, -3.0 - 0.8 * 9 - 0.2));
  if (openBack) {
  // open back (2026-11-27): a skirt under the top row + a red back rail, so low front cameras see sky and skyline behind the stands
  const zb = -3.0 - 0.8 * 9; S.root.add(at(box(W, 3.15, 0.12, '#7a4a30'), 0, 3.15 / 2, zb - 0.02));
  for (let x = -W / 2; x <= W / 2; x += 2.5) S.root.add(at(cyl(0.045, 0.045, 1.0, '#d23a2a', { seg: 8 }), x, 3.15 + 0.5, zb + 0.06));
  { const r = cyl(0.045, 0.045, W, '#d23a2a', { seg: 8 }); r.rotation.z = PI / 2; r.position.set(0, 4.15, zb + 0.06); S.root.add(r); const r2 = r.clone(); r2.position.y = 3.65; S.root.add(r2); }
  // press box off to one side, at the top
  { const pb = new THREE.Group(); pb.position.set(-10.5, 3.15, zb - 0.4); S.root.add(pb); pb.add(at(box(4.2, 2.2, 2.0, '#e8dccb', { ol: 0.6 }), 0, 1.1, 0)); pb.add(at(box(4.6, 0.25, 2.4, '#b84a3a', { ol: 0.6 }), 0, 2.3, 0));
    const gl = new THREE.Mesh(new THREE.PlaneGeometry(3.6, 0.8), new THREE.MeshBasicMaterial({ color: '#ffd9a0' })); gl.position.set(0, 1.4, 1.01); pb.add(gl);
    const sign = new THREE.Mesh(new THREE.PlaneGeometry(3.4, 0.5), new THREE.MeshBasicMaterial({ map: canvasTex(512, 76, (ctx, w, h) => { ctx.fillStyle = '#1b2142'; ctx.fillRect(0, 0, w, h); ctx.fillStyle = '#f2c94c'; ctx.font = 'bold 44px Arial'; ctx.textAlign = 'center'; ctx.fillText('WESTBROOK WOLVES', w / 2, 54); }) })); sign.position.set(0, 0.45, 1.01); pb.add(sign); }
  // the skyline behind the stands: light towers, a tree line, campus roofs (silhouettes against the pink sky)
  for (const x of [-15, 15]) { const lt = new THREE.Group(); lt.position.set(x, 0, -16); S.root.add(lt); lt.add(at(cyl(0.3, 0.45, 22, '#6a6478', { seg: 8 }), 0, 11, 0)); lt.add(at(box(4.4, 2.0, 0.6, '#3a3444'), 0, 22, 0)); for (let i = 0; i < 6; i++) { const b = new THREE.Mesh(new THREE.CircleGeometry(0.28, 10), new THREE.MeshBasicMaterial({ color: '#fff2c8' })); b.position.set(-1.6 + (i % 3) * 1.6, 21.6 + Math.floor(i / 3) * 0.8, 0.31); lt.add(b); } }
  resetSeed(31);
  for (let i = 0; i < 40; i++) { const x = -80 + i * 4 + rand() * 2, z = -42 - rand() * 8, hgt = 8 + rand() * 6; const tr = new THREE.Group(); tr.position.set(x, 0, z); S.root.add(tr);
    tr.add(at(cyl(0.4, 0.5, hgt * 0.45, '#5a3a3a', { seg: 6 }), 0, hgt * 0.22, 0)); const l = toonMesh(new THREE.IcosahedronGeometry(hgt * 0.4, 1), toonMat(['#7a5a6a', '#6e5266', '#86627a'][i % 3])); l.position.y = hgt * 0.62; tr.add(l); }
  for (const [x, w, h] of [[-34, 16, 11], [22, 20, 9], [44, 12, 14]]) { const bd = new THREE.Group(); bd.position.set(x, 0, -60); S.root.add(bd); bd.add(at(box(w, h, 8, '#9a6a7a'), 0, h / 2, 0)); bd.add(at(box(w + 1, 0.8, 9, '#7a5068'), 0, h + 0.4, 0)); for (let i = 0; i < Math.floor(w / 2.5); i++) for (let r = 0; r < Math.floor(h / 3); r++) { const wn = new THREE.Mesh(new THREE.PlaneGeometry(1.1, 1.2), new THREE.MeshBasicMaterial({ color: (i + r) % 3 ? '#ffd9a0' : '#c88a8a' })); wn.position.set(-w / 2 + 1.5 + i * 2.5, 2 + r * 3, 4.01); bd.add(wn); } }
  }
  const rail = (x0, z0, x1, z1, y0, y1) => { const a = new THREE.Vector3(x0, y0, z0), b = new THREE.Vector3(x1, y1, z1), d = b.clone().sub(a); const m = cyl(0.045, 0.045, d.length(), '#d23a2a', { seg: 8 }); m.position.copy(a).add(b).multiplyScalar(0.5); m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize()); S.root.add(m); };
  rail(-W / 2, -2.85, W / 2, -2.85, 1.0, 1.0); rail(-W / 2, -2.85, W / 2, -2.85, 0.55, 0.55); for (let x = -W / 2; x <= W / 2; x += 2.5) rail(x, -2.85, x, -2.85, 0, 1.0);
  for (const ax of [-6.5, 6.5]) { rail(ax, -3.0, ax, -3.0 - 0.8 * 8.6, 1.35, 0.35 * 9 + 1.0); for (let k = 1; k <= 9; k += 2) rail(ax, -3.0 - 0.8 * (k - 1) - 0.4, ax, -3.0 - 0.8 * (k - 1) - 0.4, 0.35 * k, 0.35 * k + 1.0 + 0.0); }
  // beyond the field: tree line (silhouetted, warm), light towers, a distant school building, a scoreboard
  resetSeed(19);
  for (let i = 0; i < 46; i++) { const x = -90 + i * 4 + rand() * 2, z = 120 + rand() * 10, hgt = 7 + rand() * 6; const tr = new THREE.Group(); tr.position.set(x, 0, z);
    tr.add(at(cyl(0.4, 0.5, hgt * 0.45, '#4a3428', { seg: 6 }), 0, hgt * 0.22, 0)); const l = toonMesh(new THREE.IcosahedronGeometry(hgt * 0.38, 1), toonMat(['#5a6a38', '#667a40', '#4e5e34'][i % 3])); l.position.y = hgt * 0.62; tr.add(l); S.root.add(tr); }
  const school = new THREE.Group(); school.position.set(-26, 0, 112); S.root.add(school); school.add(at(box(26, 9, 6, '#b8664a'), 0, 4.5, 0)); school.add(at(box(6, 14, 6, '#c0705a'), 8, 7, 0)); school.add(at(box(7, 0.8, 7, '#f4e6d4'), 8, 14.4, 0));
  for (const x of [-40, 40]) { const lt = new THREE.Group(); lt.position.set(x, 0, 60); S.root.add(lt); lt.add(at(cyl(0.35, 0.5, 26, '#7a8090', { seg: 8 }), 0, 13, 0)); lt.add(at(box(5, 2.4, 0.8, '#3a3e4a'), 0, 26, 0)); }
  const sb = new THREE.Group(); sb.position.set(30, 0, 108); sb.rotation.y = PI - 0.2; S.root.add(sb); sb.add(at(cyl(0.3, 0.3, 6, '#3a3e4a', { seg: 8 }), -3, 3, 0)); sb.add(at(cyl(0.3, 0.3, 6, '#3a3e4a', { seg: 8 }), 3, 3, 0));
  const sbt = canvasTex(512, 256, (ctx, w, h) => { ctx.fillStyle = '#1b2142'; ctx.fillRect(0, 0, w, h); ctx.fillStyle = '#f2c94c'; ctx.font = 'bold 54px Arial'; ctx.textAlign = 'center'; ctx.fillText('WOLVES', w / 2, 70); ctx.fillStyle = '#ff6a4a'; ctx.font = 'bold 80px Courier New'; ctx.fillText('21 : 14', w / 2, 180); });
  const sbp = new THREE.Mesh(new THREE.PlaneGeometry(10, 5), new THREE.MeshBasicMaterial({ map: sbt })); sbp.position.set(0, 8, -0.1); sb.add(sbp); S.board = sbp;
  for (const x of [-20, 20]) { const gp = new THREE.Group(); gp.position.set(x * 0.25, 0, x > 0 ? 118 : 14); S.root.add(gp); for (const sx of [-2.6, 2.6]) gp.add(at(cyl(0.08, 0.08, 4, '#f4f4f0', { seg: 8 }), sx, 2, 0)); const cb = cyl(0.08, 0.08, 5.2, '#f4f4f0', { seg: 8 }); cb.rotation.z = PI / 2; cb.position.y = 1.8; gp.add(cb); }
  // birds: a little V crossing the sky now and then
  const birdTex = canvasTex(128, 64, (ctx) => { ctx.strokeStyle = '#2a1e2e'; ctx.lineWidth = 7; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(8, 22); ctx.quadraticCurveTo(36, 4, 64, 34); ctx.quadraticCurveTo(92, 4, 120, 22); ctx.stroke(); });
  S.birds = []; for (let i = 0; i < 5; i++) { const b = new THREE.Mesh(new THREE.PlaneGeometry(1.6, 0.8), new THREE.MeshBasicMaterial({ map: birdTex, transparent: true, depthWrite: false })); b.rotation.y = PI; S.root.add(b); S.birds.push(b); }
  // warm low sun light from the field side
  const key = new THREE.DirectionalLight('#ffb070', 0.9); key.position.set(8, 9, 60); S.root.add(key);
  S.stepY = (z) => { if (z > -3.0) return 0; const k = Math.min(9, Math.floor((-3.0 - z) / 0.8) + 1); return 0.35 * k; };
  S.mark = (k, x, z, rot = 0) => { S.marks[k] = { p: new THREE.Vector3(ox + x, 0, z), rot }; };
  S.update = (t) => { S.birds.forEach((b, i) => { const q = ((t * 0.07 + i * 0.012) % 1); b.position.set(-60 + q * 120 + (i % 2) * 2.2 - i * 0.6, 22 + Math.abs(i - 2) * 1.2 + Math.sin(t * 2 + i) * 0.3, 70 - Math.abs(i - 2) * 1.6); b.scale.y = 0.6 + Math.abs(Math.sin(t * 6 + i)) * 0.6; }); };
  return S;
}

// ------------------------------------------------------------------ AVA'S BATHROOM (night, candles) - part 10
// Clawfoot tub along z (head end at -z). The bath water is OPAQUE milky lavender with foam: nothing below her neck can show.
// S.waterY = the surface height; S.seat = where she sits (faces +z); S.ripple(t0, x, z) spawns a heartbeat ring.
export function buildAvaBath(ox = 0) {
  const S = mk('avaBath', ox); S.bg.set('#2a2036');
  const W = 9, D = 8, H = 6.4;
  const tiles = (a, b, n) => canvasTex(512, 512, (ctx) => { const s = 512 / n; for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) { ctx.fillStyle = (i + j) % 2 ? a : b; ctx.fillRect(i * s, j * s, s, s); } ctx.strokeStyle = 'rgba(80,60,110,0.25)'; ctx.lineWidth = 3; for (let i = 0; i <= n; i++) { ctx.beginPath(); ctx.moveTo(i * s, 0); ctx.lineTo(i * s, 512); ctx.moveTo(0, i * s); ctx.lineTo(512, i * s); ctx.stroke(); } });
  const wallTex = canvasTex(1024, 768, (ctx, w, h) => { ctx.fillStyle = '#f3e8f2'; ctx.fillRect(0, 0, w, h); const s = 48; ctx.strokeStyle = 'rgba(150,120,170,0.3)'; ctx.lineWidth = 2; for (let y = h * 0.42; y < h; y += s) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(w, y); ctx.stroke(); } for (let x = 0; x < w; x += s) { ctx.beginPath(); ctx.moveTo(x, h * 0.42); ctx.lineTo(x, h); ctx.stroke(); } ctx.fillStyle = '#c9a8d8'; ctx.fillRect(0, h * 0.4, w, h * 0.025); });
  const f = new THREE.Mesh(new THREE.PlaneGeometry(W, D), lit(rep(tiles('#d8c8e6', '#e8dcf0', 8), 3, 3))); f.rotation.x = -PI / 2; S.root.add(f);
  const mkWall = (w, x, z, ry) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, H), lit(wallTex)); m.position.set(x, H / 2, z); m.rotation.y = ry; S.root.add(m); return m; };
  mkWall(W, 0, -D / 2, 0); mkWall(D, -W / 2, 0, PI / 2); mkWall(D, W / 2, 0, -PI / 2); mkWall(W, 0, D / 2, PI);
  const c = new THREE.Mesh(new THREE.PlaneGeometry(W, D), toonMat('#efe6f2', { soft: true })); c.rotation.x = PI / 2; c.position.y = H; S.root.add(c);
  // the tub: white enamel, rolled rim, gold clawfeet
  const tub = new THREE.Group(); S.root.add(tub); tub.position.set(0, 0, -1.2);
  const TW = 2.1, TL = 3.6, TH = 1.15;
  tub.add(at(box(TW, TH - 0.25, TL, '#fbfbfd', { ol: 0.7 }), 0, 0.25 + (TH - 0.25) / 2, 0));
  for (const [x, z, w, d] of [[-TW / 2, 0, 0.16, TL + 0.1], [TW / 2, 0, 0.16, TL + 0.1], [0, -TL / 2, TW + 0.1, 0.16], [0, TL / 2, TW + 0.1, 0.16]]) tub.add(at(box(w, 0.14, d, '#ffffff', { ol: 0.6 }), x, TH + 0.02, z));
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) tub.add(at(cyl(0.1, 0.07, 0.3, '#d8b04a', { seg: 10 }), sx * (TW / 2 - 0.25), 0.15, sz * (TL / 2 - 0.35)));
  tub.add(at(cyl(0.05, 0.05, 0.5, '#c9ced8', { seg: 8 }), 0, TH + 0.25, -TL / 2 - 0.05)); tub.add(at(box(0.1, 0.08, 0.35, '#c9ced8'), 0, TH + 0.5, -TL / 2 + 0.12));   // faucet
  S.waterY = TH - 0.12;
  const foam = canvasTex(512, 512, (ctx, w, h) => { ctx.fillStyle = '#efe2f6'; ctx.fillRect(0, 0, w, h); resetSeed(9); for (let i = 0; i < 260; i++) { const x = rand() * w, y = rand() * h, r = 6 + rand() * 22; ctx.fillStyle = rand() < 0.5 ? '#ffffff' : '#f6eefb'; ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fill(); ctx.strokeStyle = 'rgba(170,140,200,0.35)'; ctx.lineWidth = 2; ctx.stroke(); } });
  const water = new THREE.Mesh(new THREE.PlaneGeometry(TW - 0.12, TL - 0.12), toonMat('#ffffff', { map: foam, soft: true })); water.rotation.x = -PI / 2; water.position.set(0, S.waterY, 0); tub.add(water);   // opaque
  // foam heaps: a ring that hugs her neck + clusters around the tub
  S.foam = []; resetSeed(17);
  const cz = -TL / 2 + 0.75;
  for (let i = 0; i < 150; i++) { const neck = i < 60, r = neck ? 0.09 + rand() * 0.11 : 0.07 + rand() * 0.14; const b = toonMesh(new THREE.SphereGeometry(r, 12, 9), toonMat(rand() < 0.3 ? '#f4e8fa' : '#ffffff', { soft: true }), { outlineScale: 0.35 });
    const a = rand() * PI * 2, rr = neck ? 0.3 + rand() * 0.28 : 0.55 + rand() * 0.85;   // a thick collar of foam around her neck, then the rest of the tub
    b.userData = { r, a, rr, sp: (rand() - 0.5) * 0.08, ph: rand() * 7, neck }; b.position.set(Math.cos(a) * rr * 0.9, S.waterY + r * 0.35, cz + Math.sin(a) * rr); tub.add(b); S.foam.push(b); }
  // little bubbles that rise off the water and pop
  S.fizz = []; for (let i = 0; i < 14; i++) { const b = new THREE.Mesh(new THREE.SphereGeometry(0.03 + rand() * 0.03, 12, 9), new THREE.MeshBasicMaterial({ color: '#f6efff', transparent: true, opacity: 0.75, depthWrite: false })); b.userData = { a: rand() * PI * 2, rr: 0.35 + rand() * 1.0, ph: rand(), sp: 0.25 + rand() * 0.3 }; tub.add(b); S.fizz.push(b); }
  // candles on the rim + a shelf; real warm light
  S.flames = [];
  const flameTex = canvasTex(64, 128, (ctx) => { const g = ctx.createRadialGradient(32, 80, 2, 32, 74, 40); g.addColorStop(0, 'rgba(255,250,220,1)'); g.addColorStop(0.4, 'rgba(255,190,90,0.9)'); g.addColorStop(1, 'rgba(255,120,40,0)'); ctx.fillStyle = g; ctx.beginPath(); ctx.ellipse(32, 76, 18, 46, 0, 0, 7); ctx.fill(); });
  const candle = (x, y, z, h = 0.3) => { const g = new THREE.Group(); g.position.set(x, y, z); S.root.add(g); g.add(at(cyl(0.07, 0.07, h, '#fff4dc', { seg: 12 }), 0, h / 2, 0)); const fl = new THREE.Mesh(new THREE.PlaneGeometry(0.12, 0.24), new THREE.MeshBasicMaterial({ map: flameTex, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending })); fl.position.y = h + 0.1; g.add(fl); S.flames.push(fl); return g; };
  candle(-TW / 2 + 0.05, TH + 0.09, -1.2 + TL / 2 - 0.1, 0.26); candle(TW / 2 - 0.05, TH + 0.09, -1.2 + TL / 2 - 0.1, 0.34); candle(TW / 2 - 0.02, TH + 0.09, -1.2 - TL / 2 + 0.25, 0.22); candle(-TW / 2 + 0.02, TH + 0.09, -1.2 - TL / 2 + 0.3, 0.3);
  const shelf = at(box(2.2, 0.08, 0.4, '#c9a8d8', { ol: 0.5 }), -2.6, 2.4, -D / 2 + 0.22); S.root.add(shelf);
  for (let i = 0; i < 4; i++) S.root.add(at(cyl(0.08, 0.09, 0.3 + (i % 2) * 0.12, ['#f3a9c4', '#9fd0f2', '#ffffff', '#c9a8f0'][i], { seg: 10 }), -3.4 + i * 0.5, 2.6, -D / 2 + 0.22));
  candle(-1.9, 2.44, -D / 2 + 0.22, 0.24);
  const warm = new THREE.PointLight('#ffb070', 2.2, 9, 1.6); warm.position.set(0.4, 2.2, 0.8); S.root.add(warm); S.warm = warm;
  // fogged mirror (a heart drawn in the steam), moonlit window, towel
  const mirror = new THREE.Mesh(new THREE.PlaneGeometry(1.6, 2.0), new THREE.MeshBasicMaterial({ map: canvasTex(256, 320, (ctx, w, h) => { const g = ctx.createLinearGradient(0, 0, w, h); g.addColorStop(0, '#dfe8f2'); g.addColorStop(1, '#c8d4e6'); ctx.fillStyle = g; ctx.fillRect(0, 0, w, h); resetSeed(4); ctx.fillStyle = 'rgba(255,255,255,0.55)'; for (let i = 0; i < 40; i++) { ctx.beginPath(); ctx.arc(rand() * w, rand() * h, 10 + rand() * 30, 0, 7); ctx.fill(); } ctx.strokeStyle = '#c9a8d8'; ctx.lineWidth = 14; ctx.strokeRect(0, 0, w, h); ctx.strokeStyle = 'rgba(120,90,150,0.6)'; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(128, 172); ctx.bezierCurveTo(70, 130, 100, 86, 128, 120); ctx.bezierCurveTo(156, 86, 186, 130, 128, 172); ctx.stroke(); }) }));
  mirror.position.set(W / 2 - 0.02, 3.4, -2.2); mirror.rotation.y = -PI / 2; S.root.add(mirror);
  const win = new THREE.Mesh(new THREE.PlaneGeometry(1.4, 1.6), new THREE.MeshBasicMaterial({ map: canvasTex(256, 300, (ctx, w, h) => { ctx.fillStyle = '#141a3a'; ctx.fillRect(0, 0, w, h); ctx.fillStyle = '#fff6d8'; ctx.beginPath(); ctx.arc(180, 80, 30, 0, 7); ctx.fill(); ctx.fillStyle = '#141a3a'; ctx.beginPath(); ctx.arc(192, 72, 26, 0, 7); ctx.fill(); resetSeed(6); ctx.fillStyle = '#ffffff'; for (let i = 0; i < 30; i++) ctx.fillRect(rand() * w, rand() * h * 0.6, 2, 2); ctx.strokeStyle = '#e8dcf0'; ctx.lineWidth = 14; ctx.strokeRect(0, 0, w, h); ctx.lineWidth = 7; ctx.beginPath(); ctx.moveTo(w / 2, 0); ctx.lineTo(w / 2, h); ctx.stroke(); }) }));
  win.position.set(1.6, 3.8, -D / 2 + 0.02); S.root.add(win);
  S.root.add(at(box(0.9, 1.3, 0.08, '#f3a9c4', { ol: 0.5 }), -W / 2 + 0.06, 2.6, 1.4, PI / 2));
  // lavender bottle on the rim + a rubber duck
  const lav = new THREE.Group(); lav.add(at(cyl(0.09, 0.1, 0.26, '#8a5ad8', { seg: 14 }), 0, 0.13, 0)); lav.add(at(cyl(0.035, 0.035, 0.08, '#2a2e3e', { seg: 8 }), 0, 0.3, 0)); lav.add(at(box(0.12, 0.08, 0.005, '#fbfbf6'), 0, 0.13, 0.1));
  lav.position.set(TW / 2 - 0.05, TH + 0.09, -1.2 + 0.4); S.root.add(lav); S.lav = lav;
  const duck = new THREE.Group(); duck.add(at(toonMesh(new THREE.SphereGeometry(0.16, 14, 10), toonMat('#f2c94c'), { outlineScale: 0.5 }), 0, 0.08, 0)); duck.add(at(toonMesh(new THREE.SphereGeometry(0.1, 12, 9), toonMat('#f2c94c'), { outlineScale: 0.5 }), 0, 0.26, 0.08)); duck.add(at(box(0.08, 0.04, 0.1, '#f28a2e'), 0, 0.24, 0.2));
  duck.position.set(0.55, S.waterY, -1.2 + 0.9); S.root.add(duck); S.duck = duck;
  // steam
  const steamTex = canvasTex(128, 128, (ctx) => { const g = ctx.createRadialGradient(64, 64, 4, 64, 64, 62); g.addColorStop(0, 'rgba(255,255,255,0.55)'); g.addColorStop(1, 'rgba(255,255,255,0)'); ctx.fillStyle = g; ctx.fillRect(0, 0, 128, 128); });
  S.steam = []; for (let i = 0; i < 10; i++) { const m = new THREE.Mesh(new THREE.PlaneGeometry(1.2, 1.2), new THREE.MeshBasicMaterial({ map: steamTex, transparent: true, depthWrite: false })); S.root.add(m); S.steam.push(m); }
  // heartbeat ripple rings on the water
  S.rings = []; for (let i = 0; i < 6; i++) { const r = new THREE.Mesh(new THREE.RingGeometry(0.9, 1.0, 40), new THREE.MeshBasicMaterial({ color: '#b48ae0', transparent: true, depthWrite: false, side: THREE.DoubleSide })); r.rotation.x = -PI / 2; r.visible = false; S.root.add(r); S.rings.push({ m: r, t0: -99, x: 0, z: 0 }); }
  let ri = 0; S.ripple = (t0, x, z) => { if (S.rings.some((r) => r.t0 === t0)) return; const r = S.rings[ri++ % S.rings.length]; r.t0 = t0; r.x = x; r.z = z; };
  S.seat = { x: ox, z: -1.2 - TL / 2 + 0.75 };
  S.update = (t) => {
    S.flames.forEach((fl, i) => { fl.scale.set(1 + Math.sin(t * 13 + i) * 0.08, 1 + Math.sin(t * 17 + i * 2) * 0.15, 1); });
    S.warm.intensity = 2.2 + Math.sin(t * 11) * 0.12 + Math.sin(t * 23) * 0.06;
    S.steam.forEach((m, i) => { const q = ((t * 0.12 + i / 10) % 1); m.position.set(Math.sin(i * 2.7) * 0.8 + Math.sin(t * 0.5 + i) * 0.2, S.waterY + 0.2 + q * 2.6, -1.2 + Math.cos(i * 1.9) * 1.1); m.material.opacity = Math.sin(q * PI) * 0.55; m.scale.setScalar(0.6 + q * 1.4); });
    S.duck.position.y = S.waterY + Math.sin(t * 1.6) * 0.015; S.duck.rotation.y = Math.sin(t * 0.4) * 0.6;
    S.foam.forEach((b, i) => { const d = b.userData, a = d.a + t * d.sp, rr = d.rr + Math.sin(t * 0.7 + d.ph) * (d.neck ? 0.02 : 0.05);   // drifting, swelling, bobbing
      b.position.set(Math.cos(a) * rr * 0.9, S.waterY + d.r * 0.35 + Math.sin(t * 1.6 + d.ph) * 0.02, cz + Math.sin(a) * rr); b.scale.setScalar(1 + Math.sin(t * 1.1 + d.ph) * 0.08); });
    S.fizz.forEach((b) => { const d = b.userData, q = (t * d.sp + d.ph) % 1; b.position.set(Math.cos(d.a + q) * d.rr * 0.9, S.waterY + 0.05 + q * 0.7, cz + Math.sin(d.a + q) * d.rr); b.scale.setScalar(q > 0.9 ? 1 + (q - 0.9) * 8 : 1); b.material.opacity = q > 0.9 ? (1 - q) * 7 : 0.75; });
    S.rings.forEach((r) => { const q = (t - r.t0) / 1.1; r.m.visible = q >= 0 && q < 1; if (r.m.visible) { r.m.position.set(r.x - ox + ox, S.waterY + 0.015, r.z); r.m.scale.setScalar(0.15 + q * 0.9); r.m.material.opacity = (1 - q) * 0.8; } });
  };
  return S;
}
