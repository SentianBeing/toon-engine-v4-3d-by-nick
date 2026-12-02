// College sets for "2 AM Hands" part 9 (2026-11-27): the university library and a tiered lecture hall, plus small props
// (banker's lamp that can fall over, water fountain, war-room corkboard). Lit toon materials so the warm rigs shape them.
// Sitters face -z unless a mark says otherwise. Marks are WORLD positions (S.marks[k].p).
import * as THREE from 'three';
import { toonMat, toonMesh, canvasTex, rand, resetSeed } from '../toon.js';
import { mk, box, cyl, at, rep } from './sets.js';
import { Crowd3D } from './crowd3d.js';
import { Reflector } from 'three/addons/objects/Reflector.js';
const PI = Math.PI;
const lit = (tex) => toonMat('#ffffff', { map: tex, soft: true });
const STUDENTS = ['kidTeeM', 'kidHoodM', 'kidTeeF', 'kidSkirtF', 'kidJacketF', 'studentM', 'studentHood'];

// ------------------------------------------------------------------ props
export function bankerLamp() {   // brass base + green glass shade; pivot at the base edge so it can tip over (rotation.z)
  const g = new THREE.Group(), body = new THREE.Group(); g.add(body);
  body.add(at(cyl(0.13, 0.15, 0.05, '#c9a040', { seg: 16 }), 0, 0.025, 0)); body.add(at(cyl(0.025, 0.025, 0.42, '#c9a040', { seg: 8 }), 0, 0.24, 0));
  const shade = toonMesh(new THREE.CylinderGeometry(0.08, 0.1, 0.42, 16, 1, false, 0, PI), toonMat('#1f7a4a'), { outlineScale: 0.6 }); shade.rotation.z = PI / 2; shade.rotation.y = PI / 2; shade.position.set(0, 0.48, 0.04); body.add(shade);
  const glow = new THREE.Mesh(new THREE.PlaneGeometry(0.36, 0.14), new THREE.MeshBasicMaterial({ color: '#fff2c0' })); glow.rotation.x = PI / 2; glow.position.set(0, 0.42, 0.04); body.add(glow);
  g.userData.body = body; return g;
}
export function fountainProp() {   // wall-mounted steel drinking fountain
  const g = new THREE.Group();
  g.add(at(box(0.7, 0.35, 0.5, '#c9ced8', { ol: 0.5 }), 0, 1.45, 0)); g.add(at(box(0.5, 0.06, 0.36, '#9aa3b2', { ol: 0.4 }), 0, 1.64, 0.02));
  g.add(at(cyl(0.03, 0.03, 0.08, '#e8ecf2', { seg: 8 }), 0.12, 1.7, 0.06)); g.add(at(box(0.3, 0.9, 0.3, '#aab2c0', { ol: 0.5 }), 0, 0.75, -0.08));
  const jet = new THREE.Mesh(new THREE.TorusGeometry(0.09, 0.012, 6, 16, PI), new THREE.MeshBasicMaterial({ color: '#bfe6ff', transparent: true, opacity: 0.8 })); jet.position.set(0.05, 1.7, 0.06); jet.rotation.y = PI / 2; g.add(jet); g.userData.jet = jet;
  return g;
}
export function warBoard() {   // corkboard: OPERATION NATE, three mission photos joined by red string
  const tex = canvasTex(1024, 720, (ctx, w, h) => { ctx.fillStyle = '#b88352'; ctx.fillRect(0, 0, w, h); resetSeed(5); ctx.fillStyle = 'rgba(80,50,20,0.25)'; for (let i = 0; i < 900; i++) ctx.fillRect(rand() * w, rand() * h, 3, 3);
    ctx.fillStyle = '#fbfbf6'; ctx.fillRect(250, 30, 520, 90); ctx.fillStyle = '#e2342a'; ctx.font = '900 64px Arial Black, Arial'; ctx.textAlign = 'center'; ctx.fillText('OPERATION: NICK', w / 2, 100);
    const cards = [[150, 250, 'LIBRARY', '#9fd0f2'], [512, 400, 'PRESENTATION', '#f2c94c'], [860, 260, 'LECTURE', '#f3a9c4']];
    ctx.strokeStyle = '#d0202a'; ctx.lineWidth = 6; ctx.beginPath(); cards.forEach(([x, y], i) => (i ? ctx.lineTo(x, y + 60) : ctx.moveTo(x, y + 60))); ctx.stroke();
    cards.forEach(([x, y, l, c], i) => { ctx.save(); ctx.translate(x, y); ctx.rotate([-0.08, 0.05, 0.07][i]); ctx.fillStyle = '#fbfbf6'; ctx.fillRect(-110, -10, 220, 200); ctx.fillStyle = c; ctx.fillRect(-95, 5, 190, 130);
      ctx.fillStyle = '#1b2142'; ctx.beginPath(); ctx.arc(0, 60, 34, 0, 7); ctx.fill(); ctx.fillRect(-40, 92, 80, 40); ctx.font = 'bold 30px Arial'; ctx.fillText(l, 0, 175); ctx.fillStyle = '#e2342a'; ctx.beginPath(); ctx.arc(0, 0, 12, 0, 7); ctx.fill(); ctx.restore(); });
    ctx.fillStyle = '#e2342a'; ctx.font = '900 46px Arial'; ctx.fillText('NO MERCY', w / 2, 680); });
  const m = new THREE.Mesh(new THREE.PlaneGeometry(2.2, 1.55), lit(tex)); const g = new THREE.Group(); g.add(m); g.add(at(box(2.32, 1.67, 0.04, '#6a4428', { ol: 0.5 }), 0, 0, -0.03)); return g;
}

// ------------------------------------------------------------------ LIBRARY (afternoon). Nate's table on the left, Ava's table across the room facing him
export function buildLibrary(ox = 0) {
  const S = mk('library', ox); S.bg.set('#e8d6b8');
  const W = 26, D = 22, H = 9;
  const shelfTex = (seed) => canvasTex(2048, 1024, (ctx, w, h) => { resetSeed(seed); ctx.fillStyle = '#6a4428'; ctx.fillRect(0, 0, w, h); const rows = 6, rh = h / rows;
    for (let r = 0; r < rows; r++) { ctx.fillStyle = '#4a2e1a'; ctx.fillRect(0, r * rh + rh - 14, w, 14); let x = 8; while (x < w - 20) { const bw = 14 + rand() * 22, bh = rh * (0.62 + rand() * 0.3);
      ctx.fillStyle = ['#8c2b3a', '#2a4a7a', '#3f6a3a', '#c9a040', '#6a3a6a', '#b84a3a', '#2a6a6a', '#e8dcc0', '#3a3444'][Math.floor(rand() * 9)]; ctx.fillRect(x, r * rh + rh - 14 - bh, bw, bh);
      ctx.fillStyle = 'rgba(255,230,160,0.55)'; ctx.fillRect(x + 3, r * rh + rh - 14 - bh * 0.7, bw - 6, 3); ctx.fillRect(x + 3, r * rh + rh - 14 - bh * 0.3, bw - 6, 3); x += bw + 2; if (rand() < 0.04) x += 30; } } });
  const floor = canvasTex(512, 512, (ctx, w, h) => { for (let i = 0; i < 8; i++) for (let j = 0; j < 8; j++) { ctx.fillStyle = (i + j) % 2 ? '#a8784a' : '#b8865a'; ctx.fillRect(i * 64, j * 64, 64, 64); ctx.strokeStyle = 'rgba(60,30,10,0.25)'; ctx.strokeRect(i * 64, j * 64, 64, 64); } });
  const f = new THREE.Mesh(new THREE.PlaneGeometry(W, D), lit(rep(floor, 6, 5))); f.rotation.x = -PI / 2; S.root.add(f);
  const wall = (tex, w, x, z, ry) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, H), lit(tex)); m.position.set(x, H / 2, z); m.rotation.y = ry; S.root.add(m); return m; };
  wall(shelfTex(3), W, 0, -D / 2, 0); wall(shelfTex(4), D, W / 2, 0, -PI / 2); wall(shelfTex(5), W, 0, D / 2, PI);
  // left wall: tall arched windows with the afternoon sun pouring in
  const win = canvasTex(2048, 720, (ctx, w, h) => { ctx.fillStyle = '#e8d6b8'; ctx.fillRect(0, 0, w, h); for (let i = 0; i < 4; i++) { const x = w * (0.06 + i * 0.24), ww = w * 0.16, y0 = h * 0.12, hh = h * 0.72;
    const g = ctx.createLinearGradient(0, y0, 0, y0 + hh); g.addColorStop(0, '#ffe8b0'); g.addColorStop(1, '#ffd08a'); ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(x, y0 + hh); ctx.lineTo(x, y0 + ww / 2); ctx.arc(x + ww / 2, y0 + ww / 2, ww / 2, PI, 0); ctx.lineTo(x + ww, y0 + hh); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = '#6a4428'; ctx.lineWidth = 12; ctx.stroke(); ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(x + ww / 2, y0); ctx.lineTo(x + ww / 2, y0 + hh); ctx.moveTo(x, y0 + hh * 0.5); ctx.lineTo(x + ww, y0 + hh * 0.5); ctx.stroke(); }
    ctx.fillStyle = '#6a4428'; ctx.fillRect(0, h * 0.88, w, h * 0.12); });
  wall(win, D, -W / 2, 0, PI / 2);
  const ceil = new THREE.Mesh(new THREE.PlaneGeometry(W, D), toonMat('#efe2c8', { soft: true })); ceil.rotation.x = PI / 2; ceil.position.y = H; S.root.add(ceil);
  for (const x of [-6, 0, 6]) for (const z of [-5, 3]) { const ch = new THREE.Group(); ch.position.set(x, H - 1.4, z); S.root.add(ch); ch.add(at(cyl(0.02, 0.02, 1.4, '#3a2a1a', { seg: 6 }), 0, 0.7, 0)); ch.add(at(cyl(0.5, 0.7, 0.35, '#c9a040', { seg: 16 }), 0, 0, 0)); const b = new THREE.Mesh(new THREE.CircleGeometry(0.45, 16), new THREE.MeshBasicMaterial({ color: '#fff2c8' })); b.rotation.x = PI / 2; b.position.y = -0.18; ch.add(b); }
  // sunbeams (additive, soft) across the floor
  for (let i = 0; i < 4; i++) { const beam = new THREE.Mesh(new THREE.PlaneGeometry(2.6, 14), new THREE.MeshBasicMaterial({ color: '#ffd890', transparent: true, opacity: 0.08, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide })); beam.position.set(-W / 2 + 4, 4, -7.5 + i * 5.7); beam.rotation.set(0, 0, -0.75); S.root.add(beam); }
  // free-standing shelf islands at the back for depth
  for (const x of [-7, 7]) { const sh = new THREE.Mesh(new THREE.BoxGeometry(5, 3.6, 0.8), [lit(shelfTex(11)), lit(shelfTex(12)), toonMat('#4a2e1a'), toonMat('#4a2e1a'), lit(shelfTex(13)), lit(shelfTex(14))].map((m) => m)); sh.position.set(x, 1.8, -7.6); S.root.add(sh); }
  // long reading tables (top 1.6) with benches (seat 0.95), green banker's lamps
  S.lamps = [];
  const table = (x, z, len, ry) => { const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = ry; S.root.add(g);
    g.add(at(box(len, 0.1, 1.6, '#7a4a2a', { ol: 0.5 }), 0, 1.55, 0)); for (const sx of [-1, 1]) g.add(at(box(0.14, 1.5, 1.3, '#5a3a20'), sx * (len / 2 - 0.4), 0.75, 0));
    for (const sz of [-1, 1]) g.add(at(box(len - 0.4, 0.1, 0.5, '#6a4428', { ol: 0.5 }), 0, 0.9, sz * 1.15));
    return g; };
  const T1 = table(-4.2, -1.0, 5, 0), T2 = table(4.6, 1.8, 5, 0), T3 = table(-4.2, 4.6, 5, 0), T4 = table(4.6, -4.2, 5, 0);
  for (const [T, xs] of [[T1, [-1.6, 0.85]], [T2, [1.2, 2.2]], [T3, [-1.0, 1.4]], [T4, [-1.0, 1.4]]]) for (const lx of xs) { const l = bankerLamp(); l.position.set(lx, 1.6, 0); T.add(l); S.lamps.push(l); }
  S.nateLamp = S.lamps[1];   // T1, the lamp at his left elbow: the one he knocks over
  // books + papers on the tables
  resetSeed(21); for (const T of [T1, T2, T3, T4]) for (let i = 0; i < 3; i++) { const b = toonMesh(new THREE.BoxGeometry(0.42, 0.08 + rand() * 0.1, 0.3), toonMat(['#8c2b3a', '#2a4a7a', '#c9a040', '#3f6a3a'][i % 4]), { outlineScale: 0.5 }); b.position.set(-2 + i * 1.6 + rand() * 0.4, 1.66, -0.3 + rand() * 0.4); b.rotation.y = rand(); T.add(b); }
  // QUIET sign
  const sign = new THREE.Mesh(new THREE.PlaneGeometry(2.6, 0.7), new THREE.MeshBasicMaterial({ map: canvasTex(512, 140, (ctx, w, h) => { ctx.fillStyle = '#1b2142'; ctx.fillRect(0, 0, w, h); ctx.fillStyle = '#f4e6c8'; ctx.font = 'bold 64px Georgia'; ctx.textAlign = 'center'; ctx.fillText('QUIET PLEASE', w / 2, 92); }) }));
  sign.position.set(0, 6.4, -D / 2 + 0.05); S.root.add(sign);
  // seats: Nate at T1 (back bench, faces +z); Ava at T2 (back bench, faces -z... across the room toward him)
  S.mark('nate', -4.6, -1.0 - 1.15, 0); S.mark('ava', 4.3, 1.8 + 1.15, PI);
  // students studying (seated, heads down-ish)
  const people = [];
  for (const [x, z, fc] of [[6.4, -5.35, PI], [-5.6, 5.75, 0], [-3.0, 3.45, PI], [5.6, 0.65, PI], [3.4, -5.35, PI], [6.0, -3.05, 0], [-6.2, 3.45, PI]]) people.push({ key: 'p' + people.length, x, z, variant: STUDENTS[people.length % STUDENTS.length], facing: fc, expr: 'neutral' });
  S.crowd = new Crowd3D(people, { posture: 'sit', seatY: 0.95, seed: 33 }); S.root.add(S.crowd.group); S.crowds.push(S.crowd);
  const sun = new THREE.DirectionalLight('#ffd8a0', 0.5); sun.position.set(-12, 9, 2); S.root.add(sun);
  return S;
}

// ------------------------------------------------------------------ LECTURE HALL. Screen at -z; six tiers rising toward +z; aisle stairs at x = +6.4; exit door front-right.
// Row r: floor y = 0.45r, bench seat at y + 0.95, desk top at y + 1.6 (0.75 in front of the seat), sitter z = -2.6 + 2.2r.
export function buildLectureHall(ox = 0) {
  const S = mk('lecture', ox); S.bg.set('#e8e0d4');
  const W = 22, D = 24, H = 9;
  const floor = canvasTex(256, 256, (ctx, w, h) => { ctx.fillStyle = '#5a5a78'; ctx.fillRect(0, 0, w, h); resetSeed(2); ctx.fillStyle = 'rgba(255,255,255,0.05)'; for (let i = 0; i < 200; i++) ctx.fillRect(rand() * w, rand() * h, 3, 3); });
  const f = new THREE.Mesh(new THREE.PlaneGeometry(W, D), lit(rep(floor, 8, 8))); f.rotation.x = -PI / 2; S.root.add(f);
  const panel = (len, seed) => canvasTex(Math.round(len * 90), Math.round(H * 90), (ctx, w, h) => { ctx.fillStyle = '#efe6d6'; ctx.fillRect(0, 0, w, h); ctx.fillStyle = '#a8784a'; ctx.fillRect(0, h * 0.62, w, h * 0.38); ctx.strokeStyle = 'rgba(60,30,10,0.35)'; ctx.lineWidth = 4; for (let x = 0; x < w; x += 90) { ctx.beginPath(); ctx.moveTo(x, h * 0.62); ctx.lineTo(x, h); ctx.stroke(); } ctx.fillStyle = '#6a4428'; ctx.fillRect(0, h * 0.6, w, h * 0.03); });
  const wall = (tex, w, x, z, ry) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, H), lit(tex)); m.position.set(x, H / 2, z); m.rotation.y = ry; S.root.add(m); return m; };
  wall(panel(W, 1), W, 0, -D / 2, 0); wall(panel(W, 2), W, 0, D / 2, PI); wall(panel(D, 4), D, W / 2, 0, -PI / 2);
  const winTex = canvasTex(2160, 810, (ctx, w, h) => { ctx.fillStyle = '#efe6d6'; ctx.fillRect(0, 0, w, h); for (let i = 0; i < 5; i++) { const x = w * (0.05 + i * 0.19), ww = w * 0.13; const g = ctx.createLinearGradient(0, h * 0.1, 0, h * 0.55); g.addColorStop(0, '#9fd0f2'); g.addColorStop(1, '#e8f6ff'); ctx.fillStyle = g; ctx.fillRect(x, h * 0.1, ww, h * 0.45); ctx.strokeStyle = '#e8e2d2'; ctx.lineWidth = 14; ctx.strokeRect(x, h * 0.1, ww, h * 0.45); ctx.fillStyle = '#7aaa6a'; ctx.beginPath(); ctx.arc(x + ww * 0.4, h * 0.55, ww * 0.35, PI, 0); ctx.fill(); } ctx.fillStyle = '#a8784a'; ctx.fillRect(0, h * 0.62, w, h * 0.38); ctx.fillStyle = '#6a4428'; ctx.fillRect(0, h * 0.6, w, h * 0.03); });
  wall(winTex, D, -W / 2, 0, PI / 2);
  const ceil = new THREE.Mesh(new THREE.PlaneGeometry(W, D), toonMat('#f4f2ee', { soft: true })); ceil.rotation.x = PI / 2; ceil.position.y = H; S.root.add(ceil);
  for (let x = -7; x <= 7; x += 7) for (let z = -8; z <= 8; z += 5.5) { const lp = new THREE.Mesh(new THREE.PlaneGeometry(2.6, 1.0), new THREE.MeshBasicMaterial({ color: '#fffef6' })); lp.rotation.x = PI / 2; lp.position.set(x, H - 0.02, z); S.root.add(lp); }
  // stage + screen + podium + whiteboard strip
  S.root.add(at(box(W, 0.3, 4.4, '#4a4a64', { ol: 0.4 }), 0, 0.15, -D / 2 + 2.2));
  const slides = {
    pres: (ctx, w, h) => { ctx.fillStyle = '#ffffff'; ctx.fillRect(0, 0, w, h); ctx.fillStyle = '#2a5ab8'; ctx.fillRect(0, 0, w, 120); ctx.fillStyle = '#fff'; ctx.font = 'bold 72px Arial'; ctx.fillText('CONCLUSION', 50, 88); ctx.fillStyle = '#1b2142'; ctx.font = '46px Arial'; ['Cell membranes are selectively permeable', 'Transport proteins regulate the flow of ions', 'Our results support the hypothesis (p < 0.05)'].forEach((l, i) => { ctx.fillText('• ' + l, 70, 230 + i * 90); }); ctx.font = '30px Arial'; ctx.fillStyle = '#7a8199'; ctx.fillText('BIO 210  |  N. & A.  |  12 / 12', 70, h - 40); },
    lecture: (ctx, w, h) => { ctx.fillStyle = '#ffffff'; ctx.fillRect(0, 0, w, h); ctx.fillStyle = '#1b2142'; ctx.font = 'bold 64px Arial'; ctx.fillText('ECON 201 — Marginal Utility', 50, 90); ctx.strokeStyle = '#1b2142'; ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(200, 160); ctx.lineTo(200, 560); ctx.lineTo(980, 560); ctx.stroke(); ctx.strokeStyle = '#e2342a'; ctx.beginPath(); ctx.moveTo(200, 200); ctx.quadraticCurveTo(320, 520, 960, 540); ctx.stroke(); ctx.fillStyle = '#7a8199'; ctx.font = '34px Arial'; ctx.fillText('utility', 60, 200); ctx.fillText('quantity', 860, 610); ctx.font = '30px Arial'; ctx.fillText('(this will be on the final)', 600, 300); },
  };
  const scr = new THREE.Mesh(new THREE.PlaneGeometry(9, 5.06), new THREE.MeshBasicMaterial({ color: '#ffffff' })); scr.position.set(1.5, 4.6, -D / 2 + 0.06); S.root.add(scr);
  S.root.add(at(box(9.3, 5.36, 0.05, '#2a2a36', { ol: 0.3 }), 1.5, 4.6, -D / 2 + 0.02));
  S.slideTex = {}; for (const k in slides) S.slideTex[k] = canvasTex(1280, 720, slides[k]);
  S.setSlide = (k) => { if (scr.material.map !== S.slideTex[k]) { scr.material.map = S.slideTex[k]; scr.material.needsUpdate = true; } };
  S.setSlide('lecture');
  const pod = new THREE.Group(); pod.position.set(-5.5, 0.3, -D / 2 + 2.6); S.root.add(pod); pod.add(at(box(1.2, 1.5, 0.8, '#7a4a2a', { ol: 0.5 }), 0, 0.75, 0)); pod.add(at(box(1.3, 0.08, 0.9, '#5a3a20', { ol: 0.4 }), 0, 1.54, 0.02));
  // exit door, front right (on the right wall), EXIT sign
  const door = new THREE.Group(); door.position.set(W / 2 - 0.06, 0, -D / 2 + 5.2); door.rotation.y = -PI / 2; S.root.add(door); door.add(at(box(1.8, 3.6, 0.1, '#7a4a2a', { ol: 0.5 }), 0, 1.8, 0)); door.add(at(box(0.5, 0.08, 0.1, '#c9ced8'), -0.5, 1.8, 0.1));
  const ex = new THREE.Mesh(new THREE.PlaneGeometry(1.1, 0.4), new THREE.MeshBasicMaterial({ map: canvasTex(256, 96, (ctx, w, h) => { ctx.fillStyle = '#1a7a3a'; ctx.fillRect(0, 0, w, h); ctx.fillStyle = '#fff'; ctx.font = 'bold 64px Arial'; ctx.textAlign = 'center'; ctx.fillText('EXIT', w / 2, 72); }) })); ex.position.set(0, 3.95, 0.08); door.add(ex); S.door = door;
  // tiers
  const rowZ = (r) => -2.6 + 2.2 * r, rowY = (r) => 0.45 * r;
  for (let r = 0; r < 6; r++) { const y = rowY(r), z = rowZ(r);
    if (r > 0) S.root.add(at(box(W - 1, y, 2.2, '#5a5a78', { ol: 0.3 }), -0.5, y / 2, z - 0.15));
    S.root.add(at(box(14, 0.12, 0.55, '#b88352', { ol: 0.5 }), -1.2, y + 0.9, z));            // bench
    S.root.add(at(box(14, 0.4, 0.08, '#8a5a3a'), -1.2, y + 1.18, z + 0.3));                     // bench back
    if (r > 0) { S.root.add(at(box(14, 0.08, 0.6, '#c9935a', { ol: 0.5 }), -1.2, y + 1.6, z - 0.75));       // desk
    S.root.add(at(box(14, 0.7, 0.06, '#8a5a3a'), -1.2, y + 1.2, z - 1.02)); }                   // desk front panel
  }
  for (let r = 1; r < 6; r++) S.root.add(at(box(1.6, 0.45 * r, 2.2, '#4a4a64', { ol: 0.3 }), 6.4, 0.225 * r, rowZ(r) - 0.15));   // aisle steps
  // marks
  S.mark('presenter', 0.4, -D / 2 + 3.0, 0, 0.3); S.mark('prof', -5.5, -D / 2 + 3.2, 0.35, 0.3);
  S.mark('avaFront', 0.6, rowZ(0), PI, rowY(0)); S.mark('nateLec', 0.4, rowZ(2), PI, rowY(2)); S.mark('avaLec', -3.0, rowZ(2), PI, rowY(2));
  S.mark('aisle', 6.4, rowZ(2), PI, rowY(2)); S.mark('door', W / 2 - 1.0, -D / 2 + 5.2, PI / 2, 0.3);
  S.rowZ = rowZ; S.rowY = rowY;
  // students, leaving gaps around Nate and Ava
  const people = []; resetSeed(44);
  for (let r = 0; r < 6; r++) for (let c = 0; c < 11; c++) { const x = -7.4 + c * 1.25; const z = rowZ(r);
    if ((r === 0 && Math.abs(x - 0.6) < 1.2) || (r === 2 && x > -4.4) || (r === 1 && x > -5.0 && x < 2.4) || (r === 0 && x > -3.6 && x < 2.2) || rand() < 0.3) continue;
    people.push({ key: `s${r}_${c}`, x, z, seatY: rowY(r) + 0.95, variant: STUDENTS[Math.floor(rand() * STUDENTS.length)], facing: 0, expr: 'neutral' }); }
  S.people = people;
  S.crowd = new Crowd3D(people, { posture: 'sit', seatY: 0.95, seed: 45 }); S.root.add(S.crowd.group); S.crowds.push(S.crowd);
  const sun = new THREE.DirectionalLight('#fff2dc', 0.35); sun.position.set(-12, 8, 0); S.root.add(sun);
  return S;
}

// ------------------------------------------------------------------ CAMPUS RESTROOM (part 9 ending)
// Sinks + a REAL mirror (three.js Reflector) on the back wall (-z); stalls along the front (+z); the door on the right.
// S.mirror.camera sees layer 1 too: anything on layer 1 shows ONLY in the mirror (Brad).
// Marks: 'sink' (stand here facing -z), 'lean' (back to the counter, facing the room).
export function buildRestroom(ox = 0) {
  const S = mk('restroom', ox); S.bg.set('#dfe6ea');
  const W = 12, D = 9, H = 6.6;
  const tile = (a, b, n, grout = 'rgba(60,80,90,0.28)') => canvasTex(512, 512, (ctx) => { const s = 512 / n; for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) { ctx.fillStyle = (i + j) % 2 ? a : b; ctx.fillRect(i * s, j * s, s, s); } ctx.strokeStyle = grout; ctx.lineWidth = 3; for (let i = 0; i <= n; i++) { ctx.beginPath(); ctx.moveTo(i * s, 0); ctx.lineTo(i * s, 512); ctx.moveTo(0, i * s); ctx.lineTo(512, i * s); ctx.stroke(); } });
  const wallTex = (len) => canvasTex(Math.round(len * 90), Math.round(H * 90), (ctx, w, h) => { ctx.fillStyle = '#eef2f0'; ctx.fillRect(0, 0, w, h); const s = 44; ctx.strokeStyle = 'rgba(80,110,110,0.22)'; ctx.lineWidth = 2;
    for (let y = h * 0.45; y < h; y += s) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(w, y); ctx.stroke(); } for (let y = h * 0.45, r = 0; y < h; y += s, r++) for (let x = (r % 2) * s / 2; x < w; x += s) { ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x, y + s); ctx.stroke(); }
    ctx.fillStyle = '#2fa39a'; ctx.fillRect(0, h * 0.43, w, h * 0.03); ctx.fillStyle = '#d8e2e0'; ctx.fillRect(0, h * 0.96, w, h * 0.04); });
  const f = new THREE.Mesh(new THREE.PlaneGeometry(W, D), lit(rep(tile('#d6dde4', '#c9d1d9', 8), 3, 2.5))); f.rotation.x = -PI / 2; S.root.add(f);
  const mkWall = (w, x, z, ry) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, H), lit(wallTex(w))); m.position.set(x, H / 2, z); m.rotation.y = ry; S.root.add(m); return m; };
  mkWall(W, 0, -D / 2, 0); mkWall(D, -W / 2, 0, PI / 2); mkWall(D, W / 2, 0, -PI / 2); mkWall(W, 0, D / 2, PI);
  const c = new THREE.Mesh(new THREE.PlaneGeometry(W, D), toonMat('#f4f6f6', { soft: true })); c.rotation.x = PI / 2; c.position.y = H; S.root.add(c);
  S.lights = [];
  for (const x of [-3.5, 0, 3.5]) { const p = new THREE.Mesh(new THREE.PlaneGeometry(2.4, 0.7), new THREE.MeshBasicMaterial({ color: '#fffef4' })); p.rotation.x = PI / 2; p.position.set(x, H - 0.02, 0.3); S.root.add(p); S.lights.push(p); }
  // vanity counter + 3 sinks + faucets + soap
  const zc = -D / 2 + 0.45;
  S.root.add(at(box(7.6, 0.14, 0.95, '#3a4450', { ol: 0.6 }), 0, 1.62, zc)); S.root.add(at(box(7.6, 1.5, 0.08, '#4a5664'), 0, 0.85, zc + 0.44));
  S.sinks = [];
  for (const x of [-2.4, 0, 2.4]) { S.root.add(at(cyl(0.34, 0.26, 0.18, '#f4f6f8', { seg: 20 }), x, 1.6, zc + 0.02)); const drain = new THREE.Mesh(new THREE.CircleGeometry(0.06, 12), new THREE.MeshBasicMaterial({ color: '#8a96a2' })); drain.rotation.x = -PI / 2; drain.position.set(x, 1.7, zc + 0.02); S.root.add(drain);
    const fa = new THREE.Group(); fa.position.set(x, 1.69, zc - 0.36); S.root.add(fa); fa.add(at(cyl(0.035, 0.035, 0.32, '#c9d0d8', { seg: 10 }), 0, 0.16, 0)); const sp = at(cyl(0.03, 0.03, 0.26, '#c9d0d8', { seg: 10 }), 0, 0.31, 0.12); sp.rotation.x = PI / 2; fa.add(sp);
    S.root.add(at(cyl(0.06, 0.07, 0.2, '#7bd8c8', { seg: 10 }), x + 0.5, 1.79, zc - 0.3)); S.sinks.push({ x, z: zc }); }
  const stream = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.026, 0.3, 8), new THREE.MeshBasicMaterial({ color: '#bfe6ff', transparent: true, opacity: 0.75 })); stream.position.set(0, 1.84, zc - 0.12); stream.visible = false; S.root.add(stream); S.stream = stream;
  // THE MIRROR: a real reflection, framed
  const Wm = 7.4, Hm = 2.5, ym = 1.69 + 0.25 + Hm / 2;
  const mirror = new Reflector(new THREE.PlaneGeometry(Wm, Hm), { textureWidth: 1600, textureHeight: Math.round(1600 * Hm / Wm), color: '#c9d2d8', clipBias: 0.003 });
  mirror.position.set(0, ym, -D / 2 + 0.06); S.root.add(mirror); S.mirror = mirror; mirror.camera.layers.enable(1);
  for (const [w, h, x, y] of [[Wm + 0.2, 0.1, 0, ym + Hm / 2 + 0.05], [Wm + 0.2, 0.1, 0, ym - Hm / 2 - 0.05], [0.1, Hm + 0.2, -Wm / 2 - 0.05, ym], [0.1, Hm + 0.2, Wm / 2 + 0.05, ym]]) S.root.add(at(box(w, h, 0.06, '#2a3038', { ol: 0.4 }), x, y, -D / 2 + 0.06));
  // stalls along the front wall (+z), doors slightly ajar
  S.stallDoors = [];
  for (let i = 0; i < 4; i++) { const x = -4.5 + i * 2.2;
    if (i > 0) S.root.add(at(box(0.08, 3.2, 1.9, '#5aa6c0', { ol: 0.5 }), x - 1.1, 1.85, D / 2 - 0.95));
    const dg = new THREE.Group(); dg.position.set(x - 1.0, 0.25, D / 2 - 1.9); S.root.add(dg); const door = at(box(1.95, 3.0, 0.07, '#6ab4cc', { ol: 0.5 }), 0.98, 1.6, 0); dg.add(door); dg.add(at(box(0.18, 0.08, 0.08, '#c9d0d8'), 1.75, 1.6, -0.06)); dg.rotation.y = -(0.08 + (i % 2) * 0.12); S.stallDoors.push(dg); }
  S.root.add(at(box(0.08, 3.2, 1.9, '#5aa6c0', { ol: 0.5 }), 4.3, 1.85, D / 2 - 0.95));
  S.root.add(at(box(9.0, 0.1, 0.1, '#c9d0d8'), -0.3, 3.5, D / 2 - 1.92));
  // hand dryer, paper towels, bin, wet-floor sign, door + sign
  const dry = new THREE.Group(); dry.position.set(W / 2 - 0.08, 2.4, -1.4); dry.rotation.y = -PI / 2; S.root.add(dry); dry.add(at(box(0.55, 0.45, 0.3, '#c9d0d8', { ol: 0.5 }), 0, 0, 0.15)); dry.add(at(cyl(0.06, 0.06, 0.12, '#3a4450', { seg: 10 }), 0, -0.26, 0.2));
  S.root.add(at(box(0.5, 0.65, 0.22, '#f4f6f8', { ol: 0.5 }), W / 2 - 0.12, 2.6, -2.6, -PI / 2)); S.root.add(at(cyl(0.3, 0.26, 0.8, '#5a6470', { seg: 14 }), W / 2 - 0.5, 0.4, -2.6));
  const wet = new THREE.Group(); wet.position.set(2.8, 0, 1.6); wet.rotation.y = -0.5; S.root.add(wet);
  const signTex = canvasTex(128, 192, (ctx, w, h) => { ctx.fillStyle = '#f2c94c'; ctx.fillRect(0, 0, w, h); ctx.fillStyle = '#1b2142'; ctx.font = 'bold 22px Arial'; ctx.textAlign = 'center'; ctx.fillText('CAUTION', w / 2, 40); ctx.fillText('WET', w / 2, 140); ctx.fillText('FLOOR', w / 2, 166); ctx.beginPath(); ctx.moveTo(64, 56); ctx.lineTo(96, 116); ctx.lineTo(32, 116); ctx.closePath(); ctx.lineWidth = 5; ctx.stroke(); });
  for (const sx of [-1, 1]) { const pnl = new THREE.Mesh(new THREE.PlaneGeometry(0.55, 0.85), toonMat('#ffffff', { map: signTex, side: THREE.DoubleSide })); pnl.position.set(0, 0.45, sx * 0.12); pnl.rotation.x = sx * 0.25; wet.add(pnl); }
  const door = new THREE.Group(); door.position.set(W / 2 - 0.06, 0, 2.2); door.rotation.y = -PI / 2; S.root.add(door); door.add(at(box(1.8, 3.8, 0.1, '#7a8a96', { ol: 0.5 }), 0, 1.9, 0)); door.add(at(box(0.6, 0.08, 0.1, '#c9d0d8'), -0.55, 1.9, 0.1));
  const ds = new THREE.Mesh(new THREE.PlaneGeometry(1.4, 0.36), new THREE.MeshBasicMaterial({ map: canvasTex(384, 100, (ctx, w, h) => { ctx.fillStyle = '#1b2142'; ctx.fillRect(0, 0, w, h); ctx.fillStyle = '#f4f6f8'; ctx.font = 'bold 34px Arial'; ctx.textAlign = 'center'; ctx.fillText('RESTROOM  2F', w / 2, 64); }) })); ds.position.set(W / 2 - 0.05, 4.4, 2.2); ds.rotation.y = -PI / 2; S.root.add(ds);
  S.mark('sink', 0, zc + 0.95, PI); S.mark('lean', -0.2, zc + 0.95, 0);
  S.flicker = 0;
  S.update = (t) => { const on = S.flicker > 0 ? (Math.sin(t * 47) > 0.2 ? 1 : 0.25) : 1; S.lights.forEach((p) => p.material.color.setScalar(on)); };
  return S;
}
