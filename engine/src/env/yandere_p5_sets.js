// s83 Part 5 sets (2026-11-29): the ACCT 401 lecture hall (tiered rows, projector screen, tall windows, warm lamps), a campus
// picnic table, the pigeon (rigged: walk / peck / hop / freeze / bow, holds a fry in its beak), the MISSING pigeon poster.
// Scale: characters ~3.8 tall, seats 0.95 above their floor, desk tops 1.75 above it (same proportions as the cafeteria).
import * as THREE from 'three';
import { rand, resetSeed } from '../toon.js';
import { toonMat, toonMesh } from '../toon.js';
import { std, glow, B, C, P, tex, mkSet, planksTex, font } from './yandere_p2_sets.js';
import { cleanEnv } from './outdoor.js';

const PI = Math.PI, V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);

// ===================================================================================== LECTURE HALL
// Front = -z (stage, lectern, projector screen). Rows climb toward +z: row r has floor y = r * RISE, seats at z = ROW_Z(r),
// a long desk in front of each row. Two seat blocks (x < -1.4 and x > 1.4) with a centre aisle of steps.
export const LH = { W: 28, D: 26, H: 11, RISE: 0.5, ROWS: 6, rowZ: (r) => -4.2 + r * 2.5, x0: 1.4, x1: 11.5 };
export function buildLectureHall(ox) {
  const S = mkSet('lecture', ox), g = S.root; resetSeed(17);
  const { W, D, H, RISE, ROWS } = LH;
  // floor + walls: warm wood floor, cream plaster walls with a wood wainscot, acoustic panels on the back wall
  P(g, W, D, std('#ffffff', { map: planksTex('#b07a4a', '#a8724a', '#6a4428', [6, 6]), rough: 0.55 }), 0, 0, 0, 0, -PI / 2);
  const wallT = tex(512, 512, (ctx, w, h) => { ctx.fillStyle = '#efe4d2'; ctx.fillRect(0, 0, w, h); ctx.fillStyle = '#8a5a36'; ctx.fillRect(0, h * 0.78, w, h * 0.22); ctx.fillStyle = 'rgba(0,0,0,0.12)'; ctx.fillRect(0, h * 0.78, w, 6); for (let x = 0; x < w; x += 64) { ctx.fillStyle = 'rgba(0,0,0,0.08)'; ctx.fillRect(x, h * 0.78, 3, h * 0.22); } }, [4, 1]);
  const wallM = std('#ffffff', { map: wallT, rough: 0.95 });
  P(g, W, H, wallM, 0, H / 2, -D / 2); P(g, D, H, wallM, -W / 2, H / 2, 0, PI / 2); P(g, D, H, wallM, W / 2, H / 2, 0, -PI / 2); P(g, W, H, wallM, 0, H / 2, D / 2, PI);
  P(g, W, D, std('#e6dccb', { rough: 1 }), 0, H, 0, 0, PI / 2);
  for (let i = 0; i < 6; i++) B(g, 3.2, 2.4, 0.15, std(['#7a4a3a', '#5a4a6a', '#3a5a5a'][i % 3], { rough: 1 }), -10 + i * 4, 6.6, D / 2 - 0.1, { cast: false });   // acoustic panels
  // stage + lectern + the front board / projector screen
  B(g, 20, 0.35, 4.0, std('#8a5a36', { rough: 0.6 }), 0, 0.175, -D / 2 + 2.0);
  const lec = new THREE.Group(); lec.position.set(6.6, 0.35, -D / 2 + 2.6); g.add(lec);   // podium on the RIGHT, by the door
  B(lec, 1.5, 1.55, 1.0, std('#6a4428', { rough: 0.5 }), 0, 0.78, 0); B(lec, 1.7, 0.12, 1.2, std('#4a2e1a'), 0, 1.6, 0.05, { cast: false });   // chibi-height podium (his chest)
  const lap = new THREE.Group(); lap.position.set(0.5, 1.67, 0.1); lap.rotation.y = -0.5; lec.add(lap);   // to the side, not in front of his face
  B(lap, 0.8, 0.04, 0.55, std('#c8ccd4', { metal: 0.6, rough: 0.3 }), 0, 0, 0); const lid = new THREE.Group(); lid.position.set(0, 0.02, -0.27); lap.add(lid);
  B(lid, 0.8, 0.55, 0.03, std('#c8ccd4', { metal: 0.6, rough: 0.3 }), 0, 0.27, 0); const lscr = P(lid, 0.72, 0.46, glow('#9ab8ff'), 0, 0.27, 0.017);
  S.laptopLid = lid; S.laptopScreen = lscr; S.lectern = V(ox + 6.6, 0.35, -D / 2 + 2.6);
  const scrA = tex(1600, 900, (ctx, w, h) => {
    ctx.fillStyle = '#f7f8fb'; ctx.fillRect(0, 0, w, h); ctx.fillStyle = '#1f3a6a'; ctx.fillRect(0, 0, w, 120);
    ctx.fillStyle = '#ffffff'; ctx.font = font(64, 700); ctx.fillText('ACCT 401  ·  Advanced Accounting', 50, 82);
    ctx.fillStyle = '#1f3a6a'; ctx.font = font(44, 600); ctx.fillText('Lecture 12 - Consolidated Statements', 50, 190);
    const cols = ['Account', 'Q1', 'Q2', 'Q3', 'Q4'], rows = [['Revenue', '48,200', '51,900', '50,300', '62,800'], ['COGS', '(21,400)', '(22,100)', '(23,050)', '(27,600)'], ['Gross Profit', '26,800', '29,800', '27,250', '35,200'], ['Opex', '(14,900)', '(15,200)', '(15,800)', '(17,300)'], ['EBIT', '11,900', '14,600', '11,450', '17,900']];
    const x0 = 60, y0 = 250, cw = [420, 250, 250, 250, 250];
    ctx.fillStyle = '#dfe6f2'; ctx.fillRect(x0, y0, cw.reduce((a, b) => a + b), 70);
    ctx.font = font(40, 700); ctx.fillStyle = '#1f3a6a'; let x = x0; cols.forEach((c, i) => { ctx.fillText(c, x + 20, y0 + 50); x += cw[i]; });
    rows.forEach((r, j) => { let xx = x0; ctx.fillStyle = j % 2 ? '#f0f3f8' : '#ffffff'; ctx.fillRect(x0, y0 + 70 + j * 90, 1420, 90); ctx.font = font(38, j === 4 ? 700 : 500); ctx.fillStyle = '#26304a'; r.forEach((c, i) => { ctx.fillText(c, xx + 20, y0 + 130 + j * 90); xx += cw[i]; }); });
    ctx.strokeStyle = '#2a9a5a'; ctx.lineWidth = 8; ctx.beginPath(); ctx.moveTo(1180, 860); ctx.lineTo(1290, 800); ctx.lineTo(1400, 830); ctx.lineTo(1530, 720); ctx.stroke(); });
  const scrB = tex(1600, 900, (ctx, w, h) => { ctx.fillStyle = '#1f3a6a'; ctx.fillRect(0, 0, w, h); ctx.fillStyle = '#ffffff'; ctx.textAlign = 'center'; ctx.font = font(150, 800); ctx.fillText('CLASS CANCELLED', w / 2, h / 2 + 30); ctx.font = font(54, 500); ctx.fillText('(see you Thursday)', w / 2, h / 2 + 140); });
  const screen = P(g, 12.8, 7.2, new THREE.MeshBasicMaterial({ map: scrA, toneMapped: false }), 1.5, 5.4, -D / 2 + 0.06);
  B(g, 13.4, 0.3, 0.3, std('#2a2a30'), 1.5, 9.15, -D / 2 + 0.2, { cast: false });
  S.setScreen = (k) => { screen.material.map = k ? scrB : scrA; screen.material.needsUpdate = true; };
  const screenLight = new THREE.RectAreaLight ? null : null; void screenLight;
  // LEFT WALL: four tall recessed windows (deep sills, mullions, curtains, radiators), pilasters between them, warm light patches
  const winT = tex(256, 512, (ctx, w, h) => { const gr = ctx.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#8fc2ee'); gr.addColorStop(0.7, '#dff0fb'); gr.addColorStop(1, '#f4f6ee'); ctx.fillStyle = gr; ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = '#6a9a5a'; for (let i = 0; i < 5; i++) { ctx.beginPath(); ctx.arc(w * (0.1 + i * 0.22), h * 0.95, w * 0.22, 0, 7); ctx.fill(); } ctx.fillStyle = '#b8743a'; ctx.fillRect(w * 0.55, h * 0.62, w * 0.35, h * 0.3); ctx.fillStyle = '#f4ecdc'; for (let i = 0; i < 3; i++) ctx.fillRect(w * 0.6 + i * w * 0.1, h * 0.67, w * 0.05, h * 0.06); });
  const frameM = std('#f2ebde', { rough: 0.6 }), curtM = std('#8a3a3a', { rough: 0.95 }), radM = std('#d8d4cc', { rough: 0.5, metal: 0.3 });
  for (const z of [-8.5, -3.0, 2.5, 8.0]) {
    const wx = -W / 2;
    P(g, 2.4, 5.4, new THREE.MeshBasicMaterial({ map: winT }), wx - 0.25, 5.2, z, PI / 2);                              // glass set back into the wall
    B(g, 0.5, 5.8, 0.18, frameM, wx + 0.0, 5.2, z - 1.3, { cast: false }); B(g, 0.5, 5.8, 0.18, frameM, wx + 0.0, 5.2, z + 1.3, { cast: false });   // reveals (depth)
    B(g, 0.5, 0.2, 2.8, frameM, wx + 0.0, 8.05, z, { cast: false }); B(g, 0.75, 0.16, 2.9, frameM, wx + 0.12, 2.42, z, { cast: false });           // head + deep sill
    B(g, 0.12, 5.4, 0.1, frameM, wx - 0.1, 5.2, z, { cast: false }); for (const y of [3.9, 6.4]) B(g, 0.12, 0.1, 2.4, frameM, wx - 0.1, y, z, { cast: false });   // mullions
    for (const s2 of [-1, 1]) { B(g, 0.22, 6.2, 0.7, curtM, wx + 0.35, 5.0, z + s2 * 1.75, { cast: true }); for (let k = 0; k < 3; k++) B(g, 0.08, 6.1, 0.12, std('#6a2a2a', { rough: 1 }), wx + 0.47, 5.0, z + s2 * 1.75 - 0.24 + k * 0.24, { cast: false }); }
    B(g, 0.06, 0.06, 4.4, std('#5a4a3a', { metal: 0.4 }), wx + 0.4, 8.25, z, { cast: false });                                                    // curtain rod
    B(g, 0.3, 1.0, 2.0, radM, wx + 0.3, 1.3, z, { cast: true }); for (let k = 0; k < 9; k++) B(g, 0.32, 0.9, 0.05, radM, wx + 0.32, 1.3, z - 0.9 + k * 0.225, { cast: false });   // radiator
    const patch = new THREE.Mesh(new THREE.PlaneGeometry(3.4, 2.6), new THREE.MeshBasicMaterial({ color: '#ffd9a0', transparent: true, opacity: 0.2, blending: THREE.AdditiveBlending, depthWrite: false })); patch.rotation.x = -PI / 2; patch.position.set(wx + 3.0, 0.02, z + 0.6); g.add(patch);
  }
  for (const z of [-11.2, -5.75, -0.25, 5.25, 10.6]) { B(g, 0.45, H, 0.9, std('#e6d9c4', { rough: 0.8 }), -W / 2 + 0.2, H / 2, z, { cast: false }); B(g, 0.45, H, 0.9, std('#e6d9c4', { rough: 0.8 }), W / 2 - 0.2, H / 2, z, { cast: false }); }   // pilasters
  // RIGHT WALL: the door near the podium (deep frame, glass strip, push bar), glowing EXIT sign, a wall clock, sconces, notice board
  { const dz = -8.4, wx = W / 2; B(g, 0.35, 5.0, 0.25, frameM, wx - 0.15, 2.5, dz - 1.45, { cast: false }); B(g, 0.35, 5.0, 0.25, frameM, wx - 0.15, 2.5, dz + 1.45, { cast: false }); B(g, 0.35, 0.3, 3.15, frameM, wx - 0.15, 5.1, dz, { cast: false });
    B(g, 0.14, 4.85, 2.65, std('#7a4a2e', { rough: 0.55 }), wx - 0.12, 2.43, dz, { cast: false });
    B(g, 0.16, 1.6, 0.4, std('#cfe6f6', { rough: 0.1 }), wx - 0.2, 3.3, dz - 0.7, { cast: false }); B(g, 0.2, 0.1, 1.8, std('#c8ccd4', { metal: 0.8, rough: 0.25 }), wx - 0.3, 2.3, dz + 0.1, { cast: false });
    B(g, 0.16, 0.45, 1.3, glow('#2ad06a'), wx - 0.12, 5.6, dz, { cast: false }); S.door = V(ox + wx - 0.6, 0, dz);
    const clockT = tex(256, 256, (ctx, w, h) => { ctx.fillStyle = '#fbfaf4'; ctx.beginPath(); ctx.arc(128, 128, 120, 0, 7); ctx.fill(); ctx.lineWidth = 12; ctx.strokeStyle = '#26304a'; ctx.stroke(); ctx.lineCap = 'round'; for (let i = 0; i < 12; i++) { const a = i / 12 * PI * 2; ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(128 + Math.sin(a) * 96, 128 - Math.cos(a) * 96); ctx.lineTo(128 + Math.sin(a) * 108, 128 - Math.cos(a) * 108); ctx.stroke(); } ctx.lineWidth = 9; ctx.beginPath(); ctx.moveTo(128, 128); ctx.lineTo(183, 108); ctx.moveTo(128, 128); ctx.lineTo(118, 46); ctx.stroke(); });
    const clock = new THREE.Mesh(new THREE.CircleGeometry(0.7, 32), new THREE.MeshStandardMaterial({ map: clockT, roughness: 0.6 })); clock.position.set(wx - 0.05, 7.2, 1.5); clock.rotation.y = -PI / 2; g.add(clock);
    const nbT = tex(512, 320, (ctx, w, h) => { ctx.fillStyle = '#b8864e'; ctx.fillRect(0, 0, w, h); const cols = ['#fdf3c8', '#cfe8f6', '#f6d0dc', '#ffffff', '#d8f0c8']; for (let i = 0; i < 9; i++) { ctx.save(); ctx.translate(40 + (i % 5) * 92, 40 + Math.floor(i / 5) * 140); ctx.rotate((i % 3 - 1) * 0.06); ctx.fillStyle = cols[i % 5]; ctx.fillRect(0, 0, 76, 100); ctx.fillStyle = 'rgba(40,40,60,0.5)'; for (let k = 0; k < 5; k++) ctx.fillRect(8, 14 + k * 16, 60 - (k % 2) * 18, 5); ctx.fillStyle = '#d8302a'; ctx.beginPath(); ctx.arc(38, 6, 6, 0, 7); ctx.fill(); ctx.restore(); } });
    P(g, 4.0, 2.5, std('#ffffff', { map: nbT }), wx - 0.06, 4.2, 5.0, -PI / 2);
    for (const z of [-2.5, 8.0]) C(g, 0.25, 0.12, 0.5, std('#e8d8b8', { emissive: '#ffcf8a', ei: 0.6 }), wx - 0.3, 6.0, z); }
  // FRONT: whiteboards flanking the screen (with notes), a ceiling projector with a faint beam, plants, a bin
  const wbT = tex(800, 400, (ctx, w, h) => { ctx.fillStyle = '#fbfcfd'; ctx.fillRect(0, 0, w, h); ctx.strokeStyle = '#2a4ad0'; ctx.lineWidth = 6; ctx.font = font(44, 600); ctx.fillStyle = '#2a4ad0'; ctx.fillText('Assets = L + E', 40, 80); ctx.fillStyle = '#c8302a'; ctx.fillText('Midterm: Nov 30!', 40, 160); ctx.fillStyle = '#26304a'; ctx.font = font(34, 500); ctx.fillText('- intercompany elimination', 40, 240); ctx.fillText('- goodwill impairment', 40, 300); ctx.strokeStyle = '#2a9a5a'; ctx.beginPath(); ctx.moveTo(560, 330); ctx.lineTo(620, 260); ctx.lineTo(680, 290); ctx.lineTo(760, 190); ctx.stroke(); });
  for (const x of [-9.6, 12.4]) { P(g, 4.4, 2.6, std('#ffffff', { map: wbT, rough: 0.2 }), x, 4.6, -D / 2 + 0.07); B(g, 4.6, 0.12, 0.25, std('#b8bcc6', { metal: 0.6 }), x, 3.25, -D / 2 + 0.15, { cast: false }); }
  { const pj = new THREE.Group(); pj.position.set(1.5, H - 0.9, 2.5); g.add(pj); C(pj, 0.04, 0.04, 0.9, std('#222'), 0, 0.45, 0, 6); B(pj, 1.0, 0.35, 0.8, std('#e8e8ec', { rough: 0.4 }), 0, 0, 0); const lens = C(pj, 0.12, 0.12, 0.1, glow('#fff6e0'), 0, -0.02, -0.42); lens.rotation.x = PI / 2;
    const beam = new THREE.Mesh(new THREE.ConeGeometry(4.2, 15.0, 24, 1, true), new THREE.MeshBasicMaterial({ color: '#fff3dc', transparent: true, opacity: 0.045, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide })); beam.position.set(0, -1.3, -7.5); beam.rotation.x = -PI / 2 + 0.17; pj.add(beam); }
  const potM = std('#c8693a', { rough: 0.7 }), leafM = std('#4f9a4a', { rough: 0.8 });
  for (const x of [-12.6, 12.6]) { C(g, 0.45, 0.35, 0.9, potM, x, 0.45, -D / 2 + 1.0); for (let i = 0; i < 7; i++) { const l = new THREE.Mesh(new THREE.SphereGeometry(0.42, 10, 8), leafM); l.position.set(x + Math.sin(i * 1.7) * 0.35, 1.3 + (i % 3) * 0.35, -D / 2 + 1.0 + Math.cos(i * 1.7) * 0.3); l.scale.y = 1.4; l.castShadow = true; g.add(l); } }
  C(g, 0.35, 0.3, 0.8, std('#3a4a5a', { rough: 0.6 }), W / 2 - 1.2, 0.4, -5.8);
  // CEILING: deep beams running across
  for (let z = -10; z <= 10; z += 5) B(g, W, 0.7, 0.5, std('#e2d6c2', { rough: 0.9 }), 0, H - 0.35, z, { cast: false });
  // tiers: risers, long desks, bench seats (two blocks + centre steps)
  const deskM = std('#c8935a', { rough: 0.5 }), riserM = std('#9a6a40', { rough: 0.7 }), seatM = std('#3a4a7a', { rough: 0.6 });
  S.rows = [];
  for (let r = 0; r < ROWS; r++) {
    const y = r * RISE, z = LH.rowZ(r), next = r + 1 < ROWS ? LH.rowZ(r + 1) : D / 2;
    if (r > 0) B(g, W - 0.2, y, next - z + 1.25, riserM, 0, y / 2, (z - 1.25 + next) / 2, { cast: false });
    for (const s of [-1, 1]) {
      const cx = s * (LH.x0 + LH.x1) / 2, len = LH.x1 - LH.x0;
      B(g, len, 0.12, 1.0, deskM, cx, y + 1.75, z - 1.15); B(g, len, 1.6, 0.1, deskM, cx, y + 0.95, z - 1.6);   // desk top + modesty panel
      B(g, len, 0.14, 0.75, seatM, cx, y + 0.88, z); B(g, len, 0.8, 0.1, seatM, cx, y + 1.35, z + 0.42);         // bench seat + low back
    }
    S.rows.push({ y, z, seat: y + 0.95, top: y + 1.75 });
  }
  // warm pendant lamps + a soft fill
  for (const x of [-8, 0, 8]) for (const z of [-4, 4]) { C(g, 0.02, 0.02, 1.6, std('#222'), x, H - 0.8, z, 6); const sh = C(g, 0.15, 0.6, 0.5, std('#2a2a2a', { metal: 0.4, rough: 0.4 }), x, H - 1.8, z); sh.material.side = THREE.DoubleSide; const b = new THREE.Mesh(new THREE.SphereGeometry(0.2, 12, 8), glow('#ffe2b0')); b.position.set(x, H - 2.0, z); g.add(b); }
  const lampFill = new THREE.PointLight('#ffd6a0', 6, 30, 1.5); lampFill.position.set(0, H - 2.5, 0); g.add(lampFill);
  S.update = (t) => {};
  cleanEnv(g); return S;
}

// ===================================================================================== PICNIC TABLE (campus lunch)
export function picnicTable() {
  const g = new THREE.Group(), wood = std('#a8784a', { rough: 0.75 }), dark = std('#6a4a2e', { rough: 0.8 });
  for (let i = 0; i < 5; i++) B(g, 4.2, 0.1, 0.36, wood, 0, 1.75, -0.76 + i * 0.38);   // top planks (top at 1.8)
  for (const s of [-1, 1]) { for (let i = 0; i < 2; i++) B(g, 4.2, 0.1, 0.34, wood, 0, 0.9, s * (1.55 + i * 0.36 - 0.18)); }   // bench planks (seat 0.95)
  for (const x of [-1.6, 1.6]) for (const s of [-1, 1]) { const l = B(g, 0.14, 1.95, 0.14, dark, x, 0.9, s * 0.95); l.rotation.x = s * 0.52; }
  for (const x of [-1.6, 1.6]) B(g, 0.12, 0.12, 3.8, dark, x, 0.75, 0);
  g.top = 1.8; g.seat = 0.95; g.seatZ = 1.55;
  return g;
}

// ===================================================================================== THE PIGEON
// Rig: root (position on the ground, ry facing) > body (bob / hop) > neck > head (peck / look). Holds a fry in its beak.
//   p.set({ walk, peck, hop, freeze, bow, look }) every frame + p.update(t)
export function makePigeon() {
  const root = new THREE.Group(), body = new THREE.Group(), neck = new THREE.Group(), head = new THREE.Group();
  root.add(body); body.add(neck); neck.add(head);
  const grey = toonMat('#8e95a6', { soft: true }), dark = toonMat('#5a6072', { soft: true }), irid = toonMat('#4a8a7a', { soft: true }), pink = toonMat('#e07a7a');
  const b = toonMesh(new THREE.SphereGeometry(0.28, 18, 14), grey, { outlineScale: 0.6 }); b.scale.set(1, 0.85, 1.35); body.add(b);
  for (const s of [-1, 1]) { const w = toonMesh(new THREE.SphereGeometry(0.22, 14, 10), dark, { outlineScale: 0.5 }); w.scale.set(0.35, 0.7, 1.25); w.position.set(s * 0.2, 0.04, -0.05); body.add(w);
    for (let k = 0; k < 2; k++) { const bar = toonMesh(new THREE.BoxGeometry(0.03, 0.04, 0.16), toonMat('#2a2e3a'), { outlineScale: 0 }); bar.position.set(s * 0.29, 0.02 - k * 0.07, -0.08 - k * 0.04); body.add(bar); } }
  const tail = toonMesh(new THREE.BoxGeometry(0.22, 0.05, 0.32), dark, { outlineScale: 0.5 }); tail.position.set(0, 0.05, -0.48); tail.rotation.x = -0.35; body.add(tail);
  neck.position.set(0, 0.16, 0.26); const n = toonMesh(new THREE.SphereGeometry(0.15, 14, 10), irid, { outlineScale: 0.5 }); n.scale.set(1, 1.2, 1); n.position.y = 0.08; neck.add(n);
  head.position.set(0, 0.24, 0.05); const h = toonMesh(new THREE.SphereGeometry(0.14, 16, 12), grey, { outlineScale: 0.6 }); head.add(h);
  const beak = toonMesh(new THREE.ConeGeometry(0.035, 0.12, 8), toonMat('#3a3030'), { outlineScale: 0.3 }); beak.rotation.x = PI / 2; beak.position.set(0, -0.02, 0.17); head.add(beak);
  const cere = toonMesh(new THREE.SphereGeometry(0.03, 8, 6), toonMat('#f2f2f2'), { outlineScale: 0 }); cere.position.set(0, 0.015, 0.13); head.add(cere);
  for (const s of [-1, 1]) { const e = toonMesh(new THREE.SphereGeometry(0.035, 10, 8), toonMat('#e86a2a'), { outlineScale: 0.3 }); e.position.set(s * 0.1, 0.04, 0.07); head.add(e); const p = toonMesh(new THREE.SphereGeometry(0.018, 8, 6), toonMat('#111'), { outlineScale: 0 }); p.position.set(s * 0.125, 0.045, 0.085); head.add(p); }
  const legs = []; for (const s of [-1, 1]) { const leg = new THREE.Group(); leg.position.set(s * 0.09, -0.2, 0.02); root.add(leg); const l = toonMesh(new THREE.CylinderGeometry(0.018, 0.018, 0.18, 6), pink, { outlineScale: 0.3 }); l.position.y = -0.09; leg.add(l);
    for (const a of [-0.5, 0, 0.5]) { const toe = toonMesh(new THREE.BoxGeometry(0.02, 0.015, 0.1), pink, { outlineScale: 0 }); toe.position.set(Math.sin(a) * 0.04, -0.18, Math.cos(a) * 0.05); toe.rotation.y = a; leg.add(toe); } legs.push(leg); }
  const fry = toonMesh(new THREE.BoxGeometry(0.025, 0.025, 0.2), toonMat('#f6c94a'), { outlineScale: 0.35 }); fry.position.set(0.04, -0.03, 0.24); fry.rotation.y = 0.5; head.add(fry); fry.visible = false;
  body.position.y = 0.44; root.scale.setScalar(1.15);
  const st = { walk: 0, peck: 0, hop: 0, freeze: 0, bow: 0, look: 0 };
  return {
    root, head, fry, beakTip: () => head.localToWorld(V(0, -0.02, 0.26)),
    set(o) { Object.assign(st, o); return this; },
    update(t) {
      const f = 1 - st.freeze, w = st.walk * f, ph = t * 9;
      neck.position.z = 0.26 + Math.max(0, Math.sin(ph)) * 0.08 * w;            // the pigeon head-bob
      legs.forEach((l, i) => { l.rotation.x = Math.sin(ph + i * PI) * 0.45 * w; });
      body.position.y = 0.44 + Math.abs(Math.sin(ph)) * 0.02 * w + st.hop * 0.55;
      body.rotation.y = Math.sin(ph * 0.5) * 0.06 * w;
      const pk = st.peck * f * Math.max(0, Math.sin(t * 7)) ** 2;
      neck.rotation.x = 0.9 * pk + 0.6 * st.bow; body.rotation.x = 0.25 * st.bow + 0.15 * pk;
      head.rotation.y = st.look; head.rotation.x = -0.1 * st.freeze;
    },
  };
}

// ===================================================================================== MISSING poster on a lamppost
export function missingPoster() {
  const g = new THREE.Group();
  C(g, 0.12, 0.16, 9, std('#2e3440', { metal: 0.5, rough: 0.4 }), 0, 4.5, 0, 10);
  const lamp = C(g, 0.5, 0.3, 0.5, std('#2e3440', { metal: 0.5, rough: 0.4 }), 0, 9.1, 0); void lamp;
  const t = tex(512, 680, (ctx, w, h) => { ctx.fillStyle = '#fbf6e6'; ctx.fillRect(0, 0, w, h); ctx.fillStyle = '#c8302a'; ctx.font = font(96, 800); ctx.textAlign = 'center'; ctx.fillText('MISSING', w / 2, 110);
    ctx.fillStyle = '#d8dde8'; ctx.fillRect(86, 150, 340, 300); ctx.fillStyle = '#8e95a6'; ctx.beginPath(); ctx.ellipse(250, 330, 110, 80, 0, 0, 7); ctx.fill(); ctx.fillStyle = '#4a8a7a'; ctx.beginPath(); ctx.arc(330, 260, 52, 0, 7); ctx.fill(); ctx.fillStyle = '#8e95a6'; ctx.beginPath(); ctx.arc(345, 215, 42, 0, 7); ctx.fill(); ctx.fillStyle = '#e86a2a'; ctx.beginPath(); ctx.arc(360, 208, 9, 0, 7); ctx.fill(); ctx.fillStyle = '#3a3030'; ctx.beginPath(); ctx.moveTo(385, 215); ctx.lineTo(415, 222); ctx.lineTo(385, 228); ctx.fill();
    ctx.fillStyle = '#26304a'; ctx.font = font(44, 700); ctx.fillText('Have you seen', w / 2, 520); ctx.fillText('this pigeon?', w / 2, 572); ctx.font = font(30, 500); ctx.fillText('Last seen: near the fries', w / 2, 630); });
  const poster = P(g, 1.3, 1.73, new THREE.MeshStandardMaterial({ map: t, roughness: 0.9 }), 0, 4.6, 0.14); poster.rotation.z = 0.04;
  for (const [x, y] of [[-0.55, 5.35], [0.55, 5.35]]) { const tp = B(g, 0.22, 0.08, 0.02, std('#e8e2c8'), x, y, 0.15, { cast: false }); tp.rotation.z = x < 0 ? 0.4 : -0.4; }
  cleanEnv(g); return g;
}
