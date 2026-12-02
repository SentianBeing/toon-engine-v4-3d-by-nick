// s83 Part 7 sets (2026-11-29): Mia's apartment (kitchenette + living room; day / evening / dark) + a couch for Nick's room.
import * as THREE from 'three';
import { rand, resetSeed } from '../toon.js';
import { std, glow, B, C, P, tex, mkSet, planksTex, font } from './yandere_p2_sets.js';
import { cleanEnv } from './outdoor.js';

const PI = Math.PI, V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);

// a 3-seat couch: seat top at 0.95 (same seating scale as benches), back toward -z of its local frame; seats at local x = -1.1, 0, 1.1
export function couchProp(color = '#b85a6a') {
  const g = new THREE.Group(), m = std(color, { rough: 0.9 }), d = std(new THREE.Color(color).multiplyScalar(0.75).getStyle(), { rough: 0.9 });
  B(g, 3.8, 0.55, 1.4, d, 0, 0.42, 0); for (const x of [-1.15, 0, 1.15]) { const cu = B(g, 1.12, 0.26, 1.25, m, x, 0.82, 0.05); void cu; const bk = B(g, 1.12, 1.0, 0.36, m, x, 1.35, -0.55); bk.rotation.x = -0.12; }
  for (const s of [-1, 1]) B(g, 0.32, 0.95, 1.4, d, s * 2.05, 0.72, 0);
  for (const [x, z] of [[-1.7, -0.6], [1.7, -0.6], [-1.7, 0.6], [1.7, 0.6]]) C(g, 0.06, 0.05, 0.15, std('#3a2a1a'), x, 0.07, z, 8);
  const pil = B(g, 0.6, 0.55, 0.22, std('#f2c94c', { rough: 0.95 }), -1.55, 1.25, -0.3); pil.rotation.set(-0.2, 0.3, 0.15);
  g.seat = 0.95; g.seats = [-1.1, 0, 1.1];
  return g;
}

// LIVED-IN DRESSING (2026-11-30, the reference's rooms are full): walls, counter, couch + table tops only - off every walking path.
function aptClutter(g, W, D) {
  const XL = -W / 2, XR = W / 2, ZB = -D / 2, wood = std('#8a6040', { rough: 0.55 }), white = std('#fbf7f2', { rough: 0.5 });
  const frame = (w, h, x, y, z, ry, draw) => { const fr = B(g, w + 0.14, h + 0.14, 0.06, wood, x, y, z, { cast: false }); fr.rotation.y = ry;
    const pl = P(g, w, h, std('#ffffff', { map: tex(160, Math.round(160 * h / w), draw), rough: 0.7 }), x + Math.sin(ry) * 0.035, y, z + Math.cos(ry) * 0.035, ry); return pl; };
  // gallery wall right of the window (back wall)
  frame(1.1, 1.4, 6.4, 6.0, ZB + 0.2, 0, (c, w, h) => { const gr = c.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#f6c6b8'); gr.addColorStop(1, '#e8869a'); c.fillStyle = gr; c.fillRect(0, 0, w, h); c.fillStyle = '#fff5e8'; c.beginPath(); c.arc(w / 2, h * 0.55, 34, 0, 7); c.fill(); });
  frame(0.9, 0.9, 7.85, 6.35, ZB + 0.2, 0, (c, w, h) => { c.fillStyle = '#f4efe6'; c.fillRect(0, 0, w, h); c.strokeStyle = '#3a3a4a'; c.lineWidth = 5; c.beginPath(); c.moveTo(20, h - 30); c.quadraticCurveTo(w / 2, 10, w - 20, h - 40); c.stroke(); c.fillStyle = '#e86aa0'; c.beginPath(); c.arc(w * 0.65, h * 0.4, 14, 0, 7); c.fill(); });
  frame(0.9, 0.7, 7.85, 5.35, ZB + 0.2, 0, (c, w, h) => { c.fillStyle = '#7fb8d8'; c.fillRect(0, 0, w, h); c.fillStyle = '#fff'; c.font = font(22, 800); c.textAlign = 'center'; c.fillText('DANCE', w / 2, h * 0.45); c.fillText('IS LIFE', w / 2, h * 0.8); });
  // wall clock + open shelf with jars and a trailing plant (back wall, left of the window)
  { const ck = new THREE.Mesh(new THREE.CylinderGeometry(0.5, 0.5, 0.08, 32), white); ck.rotation.x = PI / 2; ck.position.set(-5.0, 6.2, ZB + 0.2); g.add(ck);
    const face = P(g, 0.86, 0.86, std('#ffffff', { map: tex(128, 128, (c, w, h) => { c.fillStyle = '#fff'; c.fillRect(0, 0, w, h); c.strokeStyle = '#2a2a34'; c.lineWidth = 6; c.beginPath(); c.arc(w / 2, h / 2, 58, 0, 7); c.stroke(); for (let i = 0; i < 12; i++) { const a = i / 12 * PI * 2; c.fillRect(w / 2 + Math.cos(a) * 48 - 2, h / 2 + Math.sin(a) * 48 - 2, 4, 4); } c.lineWidth = 5; c.beginPath(); c.moveTo(w / 2, h / 2); c.lineTo(w / 2 + 22, h / 2 - 18); c.moveTo(w / 2, h / 2); c.lineTo(w / 2 - 6, h / 2 - 40); c.stroke(); }), transparent: true }), -5.0, 6.2, ZB + 0.25); void face; }
  B(g, 2.6, 0.1, 0.5, wood, -5.2, 4.3, ZB + 0.3);
  for (const [x, h, col] of [[-6.2, 0.5, '#f2e6c8'], [-5.75, 0.38, '#e8c8a0'], [-5.35, 0.55, '#d8e8e0']]) { C(g, 0.17, 0.17, h, std(col, { rough: 0.3 }), x, 4.35 + h / 2, ZB + 0.3); C(g, 0.18, 0.18, 0.06, wood, x, 4.38 + h, ZB + 0.3); }
  { C(g, 0.22, 0.18, 0.36, std('#e8d8c8'), -4.4, 4.53, ZB + 0.3); for (let i = 0; i < 7; i++) { const l = new THREE.Mesh(new THREE.SphereGeometry(0.13, 8, 6), std('#4f9a4a', { rough: 0.9 })); l.scale.set(1, 0.7, 0.8); l.position.set(-4.4 + (rand() - 0.5) * 0.35, 4.6 - i * 0.22, ZB + 0.35 + (rand() - 0.5) * 0.1); g.add(l); } }
  // counter top: kettle, fruit bowl, cutting board, utensil jar (clear of the cilantro bowls around z -1)
  const top = 1.78, cx = XL + 0.85;
  { const k = new THREE.Group(); k.position.set(cx, top, -4.5); g.add(k); C(k, 0.24, 0.3, 0.42, std('#e86a6a', { rough: 0.3, metal: 0.2 }), 0, 0.21, 0); C(k, 0.05, 0.05, 0.1, std('#2a2a30'), 0, 0.47, 0); B(k, 0.06, 0.25, 0.06, std('#2a2a30'), 0, 0.32, -0.3); }
  { const fb = new THREE.Mesh(new THREE.SphereGeometry(0.36, 18, 10, 0, PI * 2, PI / 2, PI / 2), std('#f4f0ea', { rough: 0.4, side: THREE.DoubleSide })); fb.position.set(cx, top + 0.33, 1.0); g.add(fb);
    for (const [dx, dz, col] of [[-0.1, 0, '#f2a03a'], [0.12, 0.08, '#e84a3a'], [0, -0.14, '#f2d03a']]) { const f = new THREE.Mesh(new THREE.SphereGeometry(0.12, 10, 8), std(col, { rough: 0.5 })); f.position.set(cx + dx, top + 0.12, 1.0 + dz); g.add(f); } }
  B(g, 0.55, 0.04, 0.8, std('#c89a62', { rough: 0.6 }), cx, top + 0.02, -3.6);
  { C(g, 0.13, 0.12, 0.36, std('#5a7a9a', { rough: 0.4 }), cx + 0.1, top + 0.18, 0.2); for (let i = 0; i < 3; i++) { const u = B(g, 0.04, 0.45, 0.04, std('#c8a878'), cx + 0.1 + (i - 1) * 0.05, top + 0.45, 0.2); u.rotation.z = (i - 1) * 0.2; } }
  // couch: a second cushion + a folded throw on the arm
  { const pil = B(g, 0.6, 0.55, 0.22, std('#7fd0e8', { rough: 0.95 }), 3.2 + 1.55, 1.25, -3.0 - 0.3); pil.rotation.set(-0.2, -0.3, -0.15);
    const th = B(g, 0.42, 0.12, 1.3, std('#f4e6d0', { rough: 1 }), 3.2 - 2.05, 1.25, -3.0); th.rotation.z = 0.05; }
  // coffee table: a candle, two magazines, a mug (corners, clear of the middle)
  { const tt = 1.11; C(g, 0.1, 0.1, 0.2, std('#fbf2e0'), 3.2 + 1.0, tt + 0.1, -1.3 - 0.35); const fl = new THREE.Mesh(new THREE.SphereGeometry(0.035, 6, 5), glow('#ffcf6a')); fl.position.set(3.2 + 1.0, tt + 0.25, -1.65); g.add(fl);
    const mg = B(g, 0.55, 0.03, 0.42, std('#e86aa0'), 3.2 - 0.85, tt + 0.015, -1.3 + 0.25); mg.rotation.y = 0.3; const mg2 = B(g, 0.55, 0.03, 0.42, std('#5ab0d8'), 3.2 - 0.8, tt + 0.045, -1.3 + 0.2); mg2.rotation.y = -0.15;
    C(g, 0.09, 0.08, 0.16, std('#f2c94c', { rough: 0.4 }), 3.2 + 1.0, tt + 0.08, -1.3 + 0.35); }
  // right wall: a round mirror + a pinboard of dance photos (above the couch end, below the shelves' height)
  { const mr = new THREE.Mesh(new THREE.CylinderGeometry(0.75, 0.75, 0.06, 32), std('#d8b060', { metal: 0.6, rough: 0.3 })); mr.rotation.z = PI / 2; mr.position.set(XR - 0.08, 5.2, -2.6); g.add(mr);
    const gl = new THREE.Mesh(new THREE.CircleGeometry(0.66, 32), std('#cfe0ea', { metal: 0.7, rough: 0.08 })); gl.position.set(XR - 0.12, 5.2, -2.6); gl.rotation.y = -PI / 2; g.add(gl); }
  frame(1.6, 1.1, XR - 0.1, 5.0, -5.0, -PI / 2, (c, w, h) => { c.fillStyle = '#c8945a'; c.fillRect(0, 0, w, h); const cols = ['#ffd6e0', '#fff4a8', '#d0f0ff', '#ffffff', '#ffd6a8']; for (let i = 0; i < 6; i++) { c.save(); c.translate(22 + (i % 3) * 48, 26 + Math.floor(i / 3) * 50); c.rotate((rand() - 0.5) * 0.4); c.fillStyle = cols[i % 5]; c.fillRect(-18, -18, 40, 36); c.fillStyle = '#e86aa0'; c.fillRect(-12, -12, 28, 18); c.restore(); } });
}

// ===================================================================================== MIA'S APARTMENT
// back wall (-z): big window (city). Left: kitchenette (counter top 1.75, stove, fridge, shelves). Right: living area - couch facing
// -z?? no: the couch faces +z toward a low TV console; coffee table between. Door: front right. Modes: setMode('day'|'eve'|'dark').
export function buildMiaApt(ox) {
  const S = mkSet('miaApt', ox), g = S.root; resetSeed(41);
  const W = 18, D = 14, H = 8;
  P(g, W, D, std('#ffffff', { map: planksTex('#c89a6a', '#bf9060', '#7a5a3a', [5, 4]), rough: 0.5 }), 0, 0, 0, 0, -PI / 2);
  const wallT = tex(512, 512, (ctx, w, h) => { ctx.fillStyle = '#f2dcd6'; ctx.fillRect(0, 0, w, h); for (let x = 0; x < w; x += 48) { ctx.fillStyle = 'rgba(255,255,255,0.25)'; ctx.fillRect(x, 0, 2, h); } }, [3, 1]);
  const wallM = std('#ffffff', { map: wallT, rough: 0.95 });
  P(g, D, H, wallM, -W / 2, H / 2, 0, PI / 2); P(g, D, H, wallM, W / 2, H / 2, 0, -PI / 2); P(g, W, H, wallM, 0, H / 2, D / 2, PI); P(g, W, D, std('#f4ece6', { rough: 1 }), 0, H, 0, 0, PI / 2);
  // back wall with the big window: a city view that swaps day / evening / night
  const city = (mode) => tex(1024, 512, (ctx, w, h) => { const sky = mode === 'day' ? ['#9fd0f2', '#e8f4fb'] : mode === 'eve' ? ['#f2a07a', '#ffd6a0'] : ['#0b1230', '#26304e'];
    const gr = ctx.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, sky[0]); gr.addColorStop(1, sky[1]); ctx.fillStyle = gr; ctx.fillRect(0, 0, w, h); resetSeed(5);
    for (let i = 0; i < 14; i++) { const bw = 50 + rand() * 60, bh = 140 + rand() * 260, x = i * 76 - 20; ctx.fillStyle = mode === 'dark' ? '#121628' : mode === 'eve' ? '#6a4a5a' : '#8a9ab0'; ctx.fillRect(x, h - bh, bw, bh);
      for (let r = 0; r < bh / 26; r++) for (let c = 0; c < bw / 18; c++) if (rand() < (mode === 'day' ? 0.15 : 0.45)) { ctx.fillStyle = mode === 'day' ? 'rgba(220,235,250,0.7)' : 'rgba(255,214,140,0.9)'; ctx.fillRect(x + 4 + c * 18, h - bh + 8 + r * 26, 9, 12); } }
    if (mode === 'dark') { ctx.fillStyle = '#f4f0dc'; ctx.beginPath(); ctx.arc(w * 0.78, h * 0.2, 34, 0, 7); ctx.fill(); } });
  const T = { day: city('day'), eve: city('eve'), dark: city('dark') };
  const winM = new THREE.MeshBasicMaterial({ map: T.day }); P(g, 8, 4.6, winM, 1.0, 4.4, -D / 2 - 0.3);
  const WX0 = -3, WX1 = 5, WY0 = 2.1, WY1 = 6.7;
  B(g, WX0 + W / 2, H, 0.3, wallM, (-W / 2 + WX0) / 2, H / 2, -D / 2, { cast: false }); B(g, W / 2 - WX1, H, 0.3, wallM, (WX1 + W / 2) / 2, H / 2, -D / 2, { cast: false });
  B(g, WX1 - WX0, WY0, 0.3, wallM, 1, WY0 / 2, -D / 2, { cast: false }); B(g, WX1 - WX0, H - WY1, 0.3, wallM, 1, (H + WY1) / 2, -D / 2, { cast: false });
  const trim = std('#ffffff', { rough: 0.5 }); for (const x of [-1, 1, 3]) B(g, 0.12, WY1 - WY0, 0.15, trim, x, (WY0 + WY1) / 2, -D / 2 + 0.05, { cast: false }); B(g, 8.4, 0.25, 0.6, trim, 1, WY0 - 0.1, -D / 2 + 0.3, { cast: false });
  const curtM = std('#e8a0b8', { rough: 1 }); for (const x of [WX0 - 0.5, WX1 + 0.5]) B(g, 1.0, 5.6, 0.18, curtM, x, 4.3, -D / 2 + 0.35);
  // kitchenette (left)
  const cabM = std('#f6f0ea', { rough: 0.5 }), topM = std('#5a4a4a', { rough: 0.3 });
  B(g, 1.2, 1.65, 6.0, cabM, -W / 2 + 0.6, 0.83, -2.0); B(g, 1.4, 0.12, 6.2, topM, -W / 2 + 0.7, 1.72, -2.0);
  B(g, 0.6, 1.4, 5.0, cabM, -W / 2 + 0.3, 5.6, -2.3); for (let i = 0; i < 5; i++) B(g, 0.05, 1.3, 0.04, std('#c8b8a8'), -W / 2 + 0.62, 5.6, -4.4 + i * 1.05, { cast: false });
  B(g, 1.3, 3.8, 1.4, std('#e8eef4', { rough: 0.25, metal: 0.4 }), -W / 2 + 0.7, 1.9, 2.2);   // fridge
  for (const [x, z] of [[-W / 2 + 0.9, -3.6], [-W / 2 + 0.9, -2.9]]) C(g, 0.25, 0.25, 0.04, std('#2a2a30'), x, 1.8, z, 16);   // hob rings
  S.counter = V(ox - W / 2 + 1.0, 1.8, -1.0);
  // living area (right): couch facing the TV console (+z side), coffee table, rug, floor lamp, shelves, plants, fairy lights
  const couch = couchProp('#c86a7a'); couch.position.set(3.2, 0, -3.0); g.add(couch); S.couch = couch; S.couchSeat = (i) => V(ox + 3.2 + couch.seats[i], 0, -3.0 + 0.05);
  const rug = new THREE.Mesh(new THREE.CircleGeometry(2.6, 40), std('#e8c8a8', { rough: 1 })); rug.rotation.x = -PI / 2; rug.position.set(3.2, 0.02, -0.8); g.add(rug);
  B(g, 2.6, 0.12, 1.2, std('#8a5a3a', { rough: 0.4 }), 3.2, 1.05, -1.3); for (const [x, z] of [[-1.1, -0.45], [1.1, -0.45], [-1.1, 0.45], [1.1, 0.45]]) B(g, 0.1, 1.0, 0.1, std('#6a4428'), 3.2 + x, 0.5, -1.3 + z);
  S.table = V(ox + 3.2, 1.11, -1.3);
  B(g, 4.0, 1.0, 0.8, std('#4a3a3a', { rough: 0.5 }), 3.2, 0.5, D / 2 - 0.6); B(g, 3.0, 1.8, 0.12, std('#14161c', { rough: 0.2, metal: 0.3 }), 3.2, 2.1, D / 2 - 0.5);   // TV
  const lampPole = C(g, 0.05, 0.05, 4.2, std('#2a2a2a'), 6.8, 2.1, -4.6, 8); void lampPole; const shade = C(g, 0.4, 0.6, 0.7, std('#f6e6c8', { emissive: '#ffcf8a', ei: 0.5 }), 6.8, 4.3, -4.6, 16); S.lampShade = shade;
  const lamp = new THREE.PointLight('#ffcf8a', 6, 14, 1.6); lamp.position.set(6.8, 4.0, -4.6); g.add(lamp); S.lamp = lamp;
  for (let i = 0; i < 3; i++) B(g, 2.4, 0.1, 0.6, std('#e8dccf'), W / 2 - 0.35, 3.2 + i * 1.1, 1.8, { cast: false });
  for (let i = 0; i < 7; i++) { const b = B(g, 0.16, 0.5, 0.4, std(['#e86aa0', '#7fd0e8', '#f2c94c', '#5ab08a'][i % 4]), W / 2 - 0.35, 3.5 + Math.floor(i / 3) * 1.1, 1.0 + (i % 3) * 0.3, { cast: false }); void b; }
  for (const [x, z] of [[W / 2 - 1, -5.6], [-W / 2 + 1.0, 5.4]]) { C(g, 0.4, 0.3, 0.8, std('#c8693a'), x, 0.4, z); for (let i = 0; i < 6; i++) { const l = new THREE.Mesh(new THREE.SphereGeometry(0.4, 10, 8), std('#4f9a4a', { rough: 0.8 })); l.position.set(x + Math.sin(i * 1.7) * 0.3, 1.2 + (i % 3) * 0.3, z + Math.cos(i * 1.7) * 0.3); l.scale.y = 1.3; g.add(l); } }
  const fairy = []; for (let i = 0; i < 24; i++) { const b = new THREE.Mesh(new THREE.SphereGeometry(0.06, 8, 6), glow('#ffd98a')); b.position.set(-3 + i * 0.35, 6.9 - Math.sin(i / 23 * PI) * 0.5, -D / 2 + 0.4); g.add(b); fairy.push(b); }
  // door (front right) + photo of the dance team on the wall
  B(g, 2.6, 4.9, 0.15, std('#a8744a', { rough: 0.5 }), W / 2 - 2.2, 2.45, D / 2 - 0.1, { cast: false }); S.door = V(ox + W / 2 - 2.2, 0, D / 2 - 1.0);
  const ph = tex(400, 300, (ctx, w, h) => { ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, w, h); ctx.fillStyle = '#e86aa0'; ctx.fillRect(14, 14, w - 28, h - 60); ctx.fillStyle = '#fff'; ctx.font = font(28, 700); ctx.textAlign = 'center'; ctx.fillText('DANCE TEAM ♡', w / 2, h - 20); for (let i = 0; i < 5; i++) { ctx.fillStyle = '#fbe0d0'; ctx.beginPath(); ctx.arc(60 + i * 70, 110, 26, 0, 7); ctx.fill(); } });
  P(g, 1.6, 1.2, std('#ffffff', { map: ph }), -W / 2 + 0.06, 4.6, 4.2, PI / 2);
  const moon = new THREE.DirectionalLight('#9ab0ff', 0); moon.position.set(1, 8, -12); g.add(moon); moon.target.position.set(3, 0, -2); g.add(moon.target);
  S.setMode = (m) => { winM.map = T[m]; winM.needsUpdate = true; lamp.intensity = m === 'dark' ? 0 : m === 'eve' ? 7 : 2; shade.material.emissiveIntensity = m === 'dark' ? 0 : 0.6; moon.intensity = m === 'dark' ? 1.2 : 0; fairy.forEach((b) => { b.visible = m !== 'dark'; }); };
  S.update = () => {};
  aptClutter(g, W, D);   // (2026-11-30) lived-in dressing
  cleanEnv(g); return S;
}
