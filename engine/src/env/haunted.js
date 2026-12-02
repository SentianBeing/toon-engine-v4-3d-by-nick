// Haunted room: purple night bedroom/den, moonlit window with a bare tree, tattered curtains, old CRT TV with static
// on a wooden cabinet, bookshelves, plank floor, plus ghost-light FX (floor puddle, aura, floating motes).
import * as THREE from 'three';
import { canvasTex, inkPath, rand, resetSeed } from '../toon.js';
import { ball } from '../parts.js';
import { mk, box, cyl, at, wallTex, room, rep, windowArt, glowSprite } from './sets.js';

const PI = Math.PI;

export function buildHauntedRoom(ox = 0) {
  const S = mk('haunted', ox); S.bg.set('#1a0f2e');
  const wall = '#4a2a86';
  const stripes = (ctx, w, h) => {
    for (let x = 0; x < w; x += 64) { ctx.fillStyle = (x / 64) % 2 ? 'rgba(20,6,50,0.20)' : 'rgba(150,110,230,0.08)'; ctx.fillRect(x, 0, 64, h); }
    ctx.fillStyle = 'rgba(10,0,30,0.35)'; ctx.fillRect(0, h * 0.86, w, h * 0.14); inkPath(ctx, [[0, h * 0.86], [w, h * 0.86]], { width: 5, color: '#1a0a33' });
    const vg = ctx.createRadialGradient(w * 0.4, h * 0.45, h * 0.1, w * 0.4, h * 0.45, w * 0.7); vg.addColorStop(0, 'rgba(0,0,0,0)'); vg.addColorStop(1, 'rgba(8,0,24,0.55)'); ctx.fillStyle = vg; ctx.fillRect(0, 0, w, h);
  };
  const back = wallTex(2048, 1024, wall, (ctx, w, h) => {
    stripes(ctx, w, h);
    const wx = w * 0.2, wy = h * 0.1, ww = w * 0.2, wh = h * 0.46;
    windowArt(ctx, wx, wy, ww, wh, ['#0a1450', '#2238a0', '#3a4ac0'], { frame: '#3a2266', bars: true, night: true, extra: (c) => {
      for (let i = 0; i < 30; i++) { c.fillStyle = 'rgba(255,255,255,0.7)'; c.fillRect(wx + rand() * ww, wy + rand() * wh * 0.5, 2, 2); }
      c.save(); c.shadowColor = '#cfe0ff'; c.shadowBlur = 70; c.fillStyle = '#f2f5ff'; c.beginPath(); c.arc(wx + ww * 0.75, wy + wh * 0.25, ww * 0.11, 0, 7); c.fill(); c.restore();
      c.fillStyle = 'rgba(180,190,235,0.45)'; c.beginPath(); c.arc(wx + ww * 0.72, wy + wh * 0.23, ww * 0.025, 0, 7); c.fill(); c.beginPath(); c.arc(wx + ww * 0.79, wy + wh * 0.29, ww * 0.018, 0, 7); c.fill();
      const br = (x, y, a, l, d) => { if (d === 0 || l < 5) return; const x2 = x + Math.cos(a) * l, y2 = y + Math.sin(a) * l; c.strokeStyle = '#0a0a26'; c.lineWidth = d * 2.6; c.lineCap = 'round'; c.beginPath(); c.moveTo(x, y); c.lineTo(x2, y2); c.stroke(); br(x2, y2, a - 0.45 - rand() * 0.25, l * 0.72, d - 1); br(x2, y2, a + 0.4 + rand() * 0.25, l * 0.68, d - 1); };
      br(wx + ww * 0.22, wy + wh, -PI / 2 - 0.15, wh * 0.3, 7);
      c.fillStyle = '#0a0a26'; c.beginPath(); c.moveTo(wx, wy + wh); for (let k = 0; k <= 10; k++) c.lineTo(wx + ww * k / 10, wy + wh * (0.84 + (k % 3) * 0.03)); c.lineTo(wx + ww, wy + wh); c.fill();
    } });
    const cur = (x0, x1, flip) => {
      const g = ctx.createLinearGradient(x0, 0, x1, 0); g.addColorStop(0, '#5a2496'); g.addColorStop(0.5, '#8a45d0'); g.addColorStop(1, '#5a2496');
      const pts = [[x0, wy - 40], [x1, wy - 40]];
      for (let k = 0; k <= 8; k++) { const x = x1 - (x1 - x0) * k / 8; pts.push([x, wy + wh + 70 + (k % 2 ? 45 : 0) + rand() * 30]); }
      inkPath(ctx, pts, { width: 5, color: '#1a0a33', fill: g, close: true });
      for (let k = 1; k < 5; k++) inkPath(ctx, [[x0 + (x1 - x0) * k / 5, wy], [x0 + (x1 - x0) * k / 5 + (flip ? 10 : -10), wy + wh + 60]], { width: 3, color: 'rgba(30,8,60,0.6)' });
    };
    cur(wx - ww * 0.34, wx + ww * 0.1, false); cur(wx + ww * 0.9, wx + ww * 1.34, true);
    const vp = [[wx - ww * 0.42, wy - 75], [wx + ww * 1.42, wy - 75]];
    for (let k = 0; k <= 12; k++) vp.push([wx + ww * 1.42 - ww * 1.84 * k / 12, wy - 5 + (k % 2 ? 28 : 0)]);
    inkPath(ctx, vp, { width: 5, color: '#1a0a33', fill: '#7a3cc0', close: true });
    ctx.strokeStyle = 'rgba(210,200,255,0.4)'; ctx.lineWidth = 2;
    for (let k = 0; k < 6; k++) { ctx.beginPath(); ctx.moveTo(w, 0); ctx.lineTo(w - 240 * Math.cos(k * 0.3), 240 * Math.sin(k * 0.3)); ctx.stroke(); }
    for (let r = 50; r < 240; r += 45) { ctx.beginPath(); ctx.arc(w, 0, r, PI / 2, PI); ctx.stroke(); }
  }, { seed: 31 });
  const side = wallTex(2048, 1024, wall, (ctx, w, h) => stripes(ctx, w, h), { seed: 32 });
  const planks = rep(wallTex(256, 256, '#4a2c55', (ctx, w, h) => {
    for (let y = 0; y < h; y += 32) { ctx.fillStyle = (y / 32) % 2 ? '#43284e' : '#51305c'; ctx.fillRect(0, y, w, 32); inkPath(ctx, [[0, y], [w, y]], { width: 3, color: '#24122e' }); const x = (y * 37) % w; inkPath(ctx, [[x, y], [x, y + 32]], { width: 3, color: '#24122e' }); }
  }), 3, 6);
  room(S, { w: 14, d: 12, h: 8, floor: planks, walls: { back, left: side, right: side }, ceil: '#2a1748' });

  // ---- old CRT TV on a wooden cabinet
  const wood = '#5a3424', woodD = '#3a2016';
  const cab = new THREE.Group(); cab.position.set(-1.6, 0, -5.1); S.root.add(cab);
  cab.add(at(box(3.0, 1.9, 1.4, wood), 0, 0.95, 0));
  for (const x of [-0.72, 0.72]) { cab.add(at(box(1.3, 1.4, 0.06, '#6a3e2a'), x, 0.95, 0.72)); cab.add(at(ball(0.06, '#c9a24a'), x + (x < 0 ? 0.5 : -0.5), 0.95, 0.78)); }
  const tv = new THREE.Group(); tv.position.set(0, 1.9, 0.05); cab.add(tv);
  tv.add(at(box(2.2, 1.7, 1.3, '#4a4250'), 0, 0.85, 0));
  tv.add(at(box(2.3, 0.12, 1.35, '#3a3440'), 0, 0.06, 0));
  tv.add(at(box(1.6, 1.3, 0.08, '#2a2630'), -0.2, 0.88, 0.66));
  const sc = document.createElement('canvas'); sc.width = 256; sc.height = 200;
  S.staticTex = new THREE.CanvasTexture(sc); S.staticTex.colorSpace = THREE.SRGBColorSpace;
  S.drawStatic = (seed) => {
    const c = sc.getContext('2d'), w = 256, h = 200; resetSeed(seed); const img = c.createImageData(w, h);
    for (let i = 0; i < w * h; i++) { const v = rand(); const b = v > 0.55 ? 235 : v > 0.3 ? 140 : 45; img.data[i * 4] = b * 0.8; img.data[i * 4 + 1] = b * 0.78; img.data[i * 4 + 2] = Math.min(255, b * 1.1 + 30); img.data[i * 4 + 3] = 255; }
    c.putImageData(img, 0, 0); const g = c.createRadialGradient(w / 2, h / 2, 20, w / 2, h / 2, w * 0.7); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(10,0,30,0.6)'); c.fillStyle = g; c.fillRect(0, 0, w, h);
    S.staticTex.needsUpdate = true;
  };
  S.drawStatic(1);
  const scr = new THREE.Mesh(new THREE.PlaneGeometry(1.4, 1.1), new THREE.MeshBasicMaterial({ map: S.staticTex })); scr.position.set(-0.2, 0.88, 0.71); tv.add(scr);
  S.tvGlow = glowSprite('rgba(170,180,255,1)', 3.4); S.tvGlow.position.set(-0.2, 0.9, 1.1); S.tvGlow.material.opacity = 0.35; tv.add(S.tvGlow);
  for (const y of [1.25, 0.85]) { const k = cyl(0.1, 0.1, 0.1, '#1e1a24', { seg: 14 }); k.position.set(0.8, y, 0.66); k.rotation.x = PI / 2; tv.add(k); }
  tv.add(at(box(0.3, 0.3, 0.05, '#2a2630'), 0.8, 0.4, 0.66));
  for (const s of [-1, 1]) { const a = cyl(0.025, 0.025, 1.6, '#6a6470', { seg: 6 }); a.position.set(s * 0.45, 2.35, 0); a.rotation.z = -s * 0.55; tv.add(a); tv.add(at(ball(0.07, '#6a6470'), s * 0.88, 3.0, 0)); }
  tv.add(at(ball(0.2, '#3a3440'), 0, 1.72, 0));

  // ---- bookshelves on the right wall
  const shelf = new THREE.Group(); shelf.position.set(6.4, 0, -2.0); shelf.rotation.y = -PI / 2; S.root.add(shelf);
  shelf.add(at(box(5.0, 7.0, 0.15, woodD), 0, 3.5, -0.6)); for (const x of [-2.5, 2.5]) shelf.add(at(box(0.15, 7.0, 1.2, wood), x, 3.5, 0));
  resetSeed(41); const bookCols = ['#7a3a8a', '#5a3a9a', '#8a4a6a', '#4a3a7a', '#9a5a4a', '#6a2a5a', '#3a4a8a'];
  for (let r = 0; r < 5; r++) {
    const y = 0.2 + r * 1.4; shelf.add(at(box(5.0, 0.12, 1.2, wood), 0, y, 0));
    let x = -2.35; while (x < 2.2) { const bw = 0.16 + rand() * 0.14, bh = 0.8 + rand() * 0.35; if (rand() < 0.08) { x += 0.3; continue; } const b = box(bw, bh, 0.85, bookCols[Math.floor(rand() * bookCols.length)], { ol: 0.5 }); b.position.set(x + bw / 2, y + 0.06 + bh / 2, 0.05); if (rand() < 0.1) b.rotation.z = 0.15; shelf.add(b); x += bw + 0.02; }
  }

  // ---- ghost light FX
  const pud = canvasTex(256, 256, (ctx, w, h) => { const g = ctx.createRadialGradient(w / 2, h / 2, 0, w / 2, h / 2, w / 2); g.addColorStop(0, 'rgba(140,200,255,0.9)'); g.addColorStop(0.45, 'rgba(70,130,255,0.5)'); g.addColorStop(0.68, 'rgba(130,200,255,0.75)'); g.addColorStop(0.76, 'rgba(60,110,255,0.2)'); g.addColorStop(1, 'rgba(0,0,0,0)'); ctx.fillStyle = g; ctx.fillRect(0, 0, w, h); });
  S.puddle = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: pud, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending })); S.puddle.rotation.x = -PI / 2; S.root.add(S.puddle);
  S.motes = []; resetSeed(43);
  for (let i = 0; i < 28; i++) { const m = glowSprite('rgba(140,200,255,1)', 0.1 + rand() * 0.16); m.userData = { a: rand() * 6.28, r: 1.0 + rand() * 1.3, y: rand() * 3.4, sp: 0.3 + rand() * 0.5 }; S.root.add(m); S.motes.push(m); }
  S.ghostGlow = [glowSprite('rgba(70,120,255,1)', 4.6), glowSprite('rgba(150,210,255,1)', 2.8)]; S.ghostGlow.forEach(g => { g.material.opacity = 0.2; S.root.add(g); });
  S.placeGhostFx = (p, t = 0) => {
    const x = p.x - ox, z = p.z;
    S.puddle.position.set(x, 0.02, z); S.puddle.scale.set(3.4, 2.4, 1);
    S.ghostGlow[0].position.set(x, 1.7, z - 0.6); S.ghostGlow[1].position.set(x, 1.6, z - 0.5);
    S.ghostGlow[0].material.opacity = 0.34 + 0.05 * Math.sin(t * 3); S.ghostGlow[1].material.opacity = 0.3 + 0.05 * Math.sin(t * 3);
    for (const m of S.motes) { const u = m.userData, a = u.a + t * u.sp; m.position.set(x + Math.cos(a) * u.r, 0.2 + ((u.y + t * 0.4 * u.sp) % 3.6), z + Math.sin(a) * u.r * 0.7); }
  };
  return S;
}
