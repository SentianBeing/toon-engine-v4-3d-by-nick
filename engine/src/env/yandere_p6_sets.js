// s83 Part 6 sets (2026-11-29): dance studio, men's bathroom, the library, Mia's corkboard (schedules + red string).
// Same scale + kit as Parts 2/5: characters ~3.8 tall, seats 0.95, table tops 1.75.
import * as THREE from 'three';
import { rand, resetSeed } from '../toon.js';
import { std, glow, B, C, P, tex, mkSet, planksTex, font } from './yandere_p2_sets.js';
import { cleanEnv } from './outdoor.js';

const PI = Math.PI, V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
const tileTex = (base, line, rep, n = 8) => tex(512, 512, (ctx, w, h) => { ctx.fillStyle = base; ctx.fillRect(0, 0, w, h); ctx.strokeStyle = line; ctx.lineWidth = 4; for (let i = 0; i <= n; i++) { ctx.beginPath(); ctx.moveTo(i * w / n, 0); ctx.lineTo(i * w / n, h); ctx.moveTo(0, i * h / n); ctx.lineTo(w, i * h / n); ctx.stroke(); } }, rep);

// ===================================================================================== DANCE STUDIO
// Front = -z: the full mirror wall + barre. Door on the right wall near the back (Nick appears there). Windows on the left.
export function buildDanceStudio(ox) {
  const S = mkSet('dance', ox), g = S.root; resetSeed(23);
  const W = 22, D = 18, H = 9;
  P(g, W, D, std('#ffffff', { map: planksTex('#d8a56a', '#cf9b60', '#9a6a3a', [5, 5]), rough: 0.25, metal: 0.05 }), 0, 0, 0, 0, -PI / 2);
  const wallM = std('#f3e6ee', { rough: 0.9 });
  P(g, W, H, wallM, 0, H / 2, D / 2, PI); P(g, D, H, wallM, -W / 2, H / 2, 0, PI / 2); P(g, D, H, wallM, W / 2, H / 2, 0, -PI / 2); P(g, W, D, std('#efe6e8', { rough: 1 }), 0, H, 0, 0, PI / 2);
  // the mirror wall: a soft reflective gradient (reads as mirror), framed panels, barre in front
  const mirT = tex(512, 256, (ctx, w, h) => { const gr = ctx.createLinearGradient(0, 0, w, h); gr.addColorStop(0, '#dfe9f2'); gr.addColorStop(0.5, '#f5f9fc'); gr.addColorStop(1, '#d4e0ec'); ctx.fillStyle = gr; ctx.fillRect(0, 0, w, h); ctx.fillStyle = 'rgba(255,255,255,0.5)'; for (let i = 0; i < 6; i++) { ctx.save(); ctx.translate(60 + i * 90, 0); ctx.rotate(0.35); ctx.fillRect(0, -20, 18, h * 1.5); ctx.restore(); } });
  P(g, W - 0.2, H - 1.2, std('#ffffff', { map: mirT, rough: 0.05, metal: 0.4 }), 0, H / 2 + 0.3, -D / 2 + 0.02);
  for (let x = -W / 2 + 3.6; x < W / 2; x += 3.6) B(g, 0.12, H - 1.2, 0.08, std('#c8ccd4', { metal: 0.6 }), x, H / 2 + 0.3, -D / 2 + 0.06, { cast: false });
  for (const y of [2.6, 3.4]) { const r = C(g, 0.06, 0.06, W - 1, std('#b88a5a', { rough: 0.4 }), 0, y, -D / 2 + 0.7, 10); r.rotation.z = PI / 2; }
  for (let x = -W / 2 + 1; x < W / 2; x += 3) { B(g, 0.08, 0.08, 0.7, std('#c8ccd4', { metal: 0.7 }), x, 3.0, -D / 2 + 0.36, { cast: false }); }
  // windows (left wall) + light patches
  const winT = tex(256, 512, (ctx, w, h) => { const gr = ctx.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#a8d0f0'); gr.addColorStop(1, '#eef6fb'); ctx.fillStyle = gr; ctx.fillRect(0, 0, w, h); ctx.fillStyle = '#7aaa6a'; ctx.beginPath(); ctx.arc(w * 0.6, h * 0.95, w * 0.5, 0, 7); ctx.fill(); });
  for (const z of [-4, 1, 6]) { P(g, 2.4, 4.6, new THREE.MeshBasicMaterial({ map: winT }), -W / 2 + 0.03, 5.2, z, PI / 2); for (const [h, y, d] of [[0.2, 7.6, 2.8], [0.3, 2.8, 2.9]]) B(g, 0.35, h, d, std('#ffffff'), -W / 2 + 0.15, y, z, { cast: false }); for (const dz of [-1.3, 1.3]) B(g, 0.35, 5.0, 0.2, std('#ffffff'), -W / 2 + 0.15, 5.2, z + dz, { cast: false });
    const patch = new THREE.Mesh(new THREE.PlaneGeometry(3.2, 2.6), new THREE.MeshBasicMaterial({ color: '#ffe2b0', transparent: true, opacity: 0.22, blending: THREE.AdditiveBlending, depthWrite: false })); patch.rotation.x = -PI / 2; patch.position.set(-W / 2 + 2.8, 0.02, z + 0.6); g.add(patch); }
  // door (right wall, back) with a warm hall behind
  { const dz = 5.5, wx = W / 2; B(g, 0.3, 5.0, 0.25, std('#ffffff'), wx - 0.12, 2.5, dz - 1.45, { cast: false }); B(g, 0.3, 5.0, 0.25, std('#ffffff'), wx - 0.12, 2.5, dz + 1.45, { cast: false }); B(g, 0.3, 0.3, 3.15, std('#ffffff'), wx - 0.12, 5.1, dz, { cast: false });
    P(g, 2.7, 4.9, glow('#f6e2c0'), wx - 0.02, 2.45, dz, -PI / 2); const door = B(g, 0.12, 4.8, 2.6, std('#b07a4a', { rough: 0.5 }), wx - 1.2, 2.4, dz + 1.25, { cast: false, ry: 1.25 }); void door; S.door = V(ox + wx - 1.0, 0, dz); }
  // speaker on a cart, bench with bags + water bottles, a poster
  B(g, 1.2, 0.8, 0.8, std('#4a4a52', { rough: 0.5 }), W / 2 - 1.5, 0.4, -D / 2 + 1.6); B(g, 0.9, 1.6, 0.7, std('#1c1c22', { rough: 0.4 }), W / 2 - 1.5, 1.6, -D / 2 + 1.6); for (const y of [1.2, 2.0]) { const sp = C(g, 0.28, 0.28, 0.05, std('#3a3a44', { metal: 0.3 }), W / 2 - 1.5, y, -D / 2 + 1.96); sp.rotation.x = PI / 2; }
  B(g, 6, 0.15, 0.9, std('#b88a5a', { rough: 0.5 }), -2, 0.95, D / 2 - 0.8); for (const x of [-4.6, 0.6]) B(g, 0.15, 0.95, 0.8, std('#8a6a4a'), x, 0.47, D / 2 - 0.8);
  for (let i = 0; i < 4; i++) { const bag = B(g, 0.7, 0.55, 0.45, std(['#e86aa0', '#4a7ac8', '#2a2236', '#5ab08a'][i], { rough: 0.8 }), -4.6 + i * 0.95, 1.3, D / 2 - 0.85);   /* bags at the far end: her spot (x ~ 0.3) stays clear */ bag.rotation.y = (rand() - 0.5) * 0.4; C(g, 0.08, 0.08, 0.32, std('#cfe8f6', { rough: 0.1 }), -4.2 + i * 0.95, 1.19, D / 2 - 0.4, 10); }
  const posT = tex(400, 560, (ctx, w, h) => { ctx.fillStyle = '#e86aa0'; ctx.fillRect(0, 0, w, h); ctx.fillStyle = '#fff'; ctx.textAlign = 'center'; ctx.font = font(64, 800); ctx.fillText('WESTBROOK', w / 2, 120); ctx.fillText('DANCE', w / 2, 200); ctx.font = font(40, 600); ctx.fillText('Spring Showcase', w / 2, 300); ctx.fillText('★ ★ ★', w / 2, 380); });
  P(g, 2.0, 2.8, std('#ffffff', { map: posT }), 3.5, 5.0, D / 2 - 0.03, PI);
  // pendant light strips
  for (const x of [-6, 0, 6]) { B(g, 0.4, 0.12, 12, glow('#fff6e6'), x, H - 0.1, 0, { cast: false }); }
  const fill = new THREE.PointLight('#ffe6c8', 5, 26, 1.5); fill.position.set(0, H - 2, 0); g.add(fill);
  S.update = () => {};
  cleanEnv(g); return S;
}

// ===================================================================================== MEN'S BATHROOM
// Back wall (-z): three stalls (Nick's = the middle). Left wall: urinals. Right wall: sinks + mirror. Entrance: front right.
export function buildMensRoom(ox) {
  const S = mkSet('mens', ox), g = S.root; resetSeed(29);
  const W = 14, D = 12, H = 7.5;
  P(g, W, D, std('#ffffff', { map: tileTex('#d8dde6', '#b8c0cc', [4, 4]), rough: 0.35 }), 0, 0, 0, 0, -PI / 2);
  const wallT = tileTex('#cfe6ee', '#a8c8d4', [4, 2], 10), wallM = std('#ffffff', { map: wallT, rough: 0.4 });
  P(g, W, H, wallM, 0, H / 2, -D / 2); P(g, D, H, wallM, -W / 2, H / 2, 0, PI / 2); P(g, D, H, wallM, W / 2, H / 2, 0, -PI / 2); P(g, W, H, wallM, 0, H / 2, D / 2, PI); P(g, W, D, std('#eef0f2', { rough: 1 }), 0, H, 0, 0, PI / 2);
  for (const [w, x, z, ry] of [[W, 0, -D / 2 + 0.02, 0], [D, -W / 2 + 0.02, 0, PI / 2], [D, W / 2 - 0.02, 0, -PI / 2]]) P(g, w, 0.25, std('#2f7f9f'), x, 3.2, z, ry);   // accent stripe
  // stalls: partitions + doors (middle door can swing: S.setStallDoor(0..1))
  const partM = std('#8a9ab0', { rough: 0.4, metal: 0.2 }), doorM = std('#7a8aa4', { rough: 0.4, metal: 0.2 });
  const SZ = -D / 2 + 2.2;   // stall front line
  for (const x of [-4.5, -1.5, 1.5, 4.5]) B(g, 0.1, 4.6, 2.2, partM, x, 2.6, -D / 2 + 1.1);
  B(g, 9.1, 0.12, 0.12, std('#b8c0cc', { metal: 0.6 }), 0, 4.95, SZ);
  const doors = [];
  for (const [i, x] of [[0, -3], [1, 0], [2, 3]]) { const piv = new THREE.Group(); piv.position.set(x - 1.4, 0.3, SZ); g.add(piv); const d = B(piv, 2.6, 4.3, 0.08, doorM, 1.3, 2.15, 0); void d; B(piv, 0.08, 0.2, 0.08, std('#c8ccd4', { metal: 0.8 }), 2.35, 2.3, 0.08, { cast: false }); doors.push(piv);
    const toilet = C(g, 0.35, 0.3, 1.0, std('#ffffff', { rough: 0.2 }), x, 0.5, -D / 2 + 0.8); void toilet; }
  S.setStallDoor = (k) => { doors[1].rotation.y = -k * 1.3; };
  S.stallFront = V(ox + 0, 0, SZ + 0.8); S.stallIn = V(ox + 0, 0, SZ - 0.9);
  // urinals (left wall) with dividers
  for (const z of [-1.5, 0.5, 2.5]) { const u = B(g, 0.5, 1.2, 0.8, std('#ffffff', { rough: 0.2 }), -W / 2 + 0.3, 1.9, z); void u; B(g, 0.6, 1.6, 0.08, partM, -W / 2 + 0.5, 2.0, z + 1.0); }
  // sinks + mirror (right wall)
  B(g, 1.1, 0.25, 7.0, std('#e8e8ec', { rough: 0.2 }), W / 2 - 0.55, 2.0, 0.5); for (const z of [-1.5, 0.5, 2.5]) { const b = C(g, 0.3, 0.25, 0.15, std('#ffffff', { rough: 0.15 }), W / 2 - 0.55, 2.08, z); void b; B(g, 0.08, 0.4, 0.08, std('#c8ccd4', { metal: 0.9, rough: 0.2 }), W / 2 - 0.2, 2.3, z, { cast: false }); }
  P(g, 6.6, 2.6, std('#dfe9f2', { rough: 0.05, metal: 0.5 }), W / 2 - 0.03, 4.0, 0.5, -PI / 2);
  // entrance door (front wall, right) + MEN sign + hand dryer
  { const dx = 4.2, wz = D / 2; P(g, 2.6, 4.9, glow('#efe6d6'), dx, 2.45, wz - 0.02, PI); const piv = new THREE.Group(); piv.position.set(dx + 1.3, 0, wz - 0.1); g.add(piv); B(piv, 2.6, 4.8, 0.1, std('#6a7a94', { rough: 0.5 }), -1.3, 2.4, 0, { cast: false }); S.entryDoor = piv; S.setEntry = (k) => { piv.rotation.y = -k * 1.2; }; S.entry = V(ox + dx, 0, wz - 1.2); }
  const signT = tex(256, 128, (ctx, w, h) => { ctx.fillStyle = '#2f7f9f'; ctx.fillRect(0, 0, w, h); ctx.fillStyle = '#fff'; ctx.font = font(80, 800); ctx.textAlign = 'center'; ctx.fillText('MEN', w / 2, 95); }); P(g, 1.4, 0.7, std('#ffffff', { map: signT }), 4.2, 5.6, D / 2 - 0.03, PI);
  B(g, 0.35, 0.6, 0.7, std('#c8ccd4', { metal: 0.6, rough: 0.3 }), W / 2 - 0.2, 3.2, 4.4);
  for (const x of [-3, 3]) { B(g, 2.4, 0.08, 0.6, glow('#f4fbff'), x, H - 0.05, 0, { cast: false }); }
  const fill = new THREE.PointLight('#eef6ff', 4, 20, 1.5); fill.position.set(0, H - 1.5, 0); g.add(fill);
  S.update = () => {};
  cleanEnv(g); return S;
}

// ===================================================================================== LIBRARY
// Long reading tables (green banker lamps) in the middle, tall bookshelves along the walls + back, arched windows (left),
// a mezzanine railing at the back. Nick's usual seat: table 0, seat facing +z at (−1.4, z = TBL_Z − 1.65).
export const LIB = { tables: [[0, 0], [0, 6.5], [-9, 3], [9, 3]], tableLen: 7, top: 1.75, seat: 0.95 };
export function buildLibrary(ox) {
  const S = mkSet('library', ox), g = S.root; resetSeed(31);
  const W = 30, D = 26, H = 11;
  P(g, W, D, std('#ffffff', { map: tex(256, 256, (ctx, w, h) => { ctx.fillStyle = '#7a3a3a'; ctx.fillRect(0, 0, w, h); ctx.fillStyle = 'rgba(255,220,180,0.06)'; for (let i = 0; i < 300; i++) ctx.fillRect(Math.random() * w, Math.random() * h, 2, 2); }, [8, 8]), rough: 1 }), 0, 0, 0, 0, -PI / 2);
  const wallM = std('#e8dcc4', { rough: 0.9 });
  P(g, W, H, wallM, 0, H / 2, -D / 2); P(g, D, H, wallM, -W / 2, H / 2, 0, PI / 2); P(g, D, H, wallM, W / 2, H / 2, 0, -PI / 2); P(g, W, H, wallM, 0, H / 2, D / 2, PI); P(g, W, D, std('#d8ccb4', { rough: 1 }), 0, H, 0, 0, PI / 2);
  // bookshelves (book-spine texture), along the back wall + right wall
  const spines = tex(512, 512, (ctx, w, h) => { ctx.fillStyle = '#5a3a22'; ctx.fillRect(0, 0, w, h); const cols = ['#8a2a2a', '#2a4a7a', '#2a6a4a', '#c8a050', '#6a3a6a', '#3a3a3a', '#a85a2a', '#e8dcc0'];
    for (let r = 0; r < 4; r++) { let x = 6; while (x < w - 6) { const bw = 10 + Math.random() * 16, bh = 90 + Math.random() * 25; ctx.fillStyle = cols[Math.floor(Math.random() * cols.length)]; ctx.fillRect(x, r * 128 + 122 - bh, bw, bh); ctx.fillStyle = 'rgba(255,230,160,0.5)'; ctx.fillRect(x + 2, r * 128 + 122 - bh + 12, bw - 4, 3); x += bw + 1; } ctx.fillStyle = '#4a2e1a'; ctx.fillRect(0, r * 128 + 122, w, 6); } }, [1, 1]);
  const shelfM = std('#ffffff', { map: spines, rough: 0.8 }), caseM = std('#5a3a22', { rough: 0.6 });
  for (let x = -W / 2 + 2; x < W / 2 - 1; x += 3.2) { B(g, 3.0, 7.5, 1.0, caseM, x, 3.75, -D / 2 + 0.6); P(g, 2.8, 7.2, shelfM, x, 3.75, -D / 2 + 1.12); }
  for (let z = -D / 2 + 2.5; z < D / 2 - 2; z += 3.2) { B(g, 1.0, 7.5, 3.0, caseM, W / 2 - 0.6, 3.75, z); P(g, 2.8, 7.2, shelfM, W / 2 - 1.12, 3.75, z, -PI / 2); }
  // free-standing stacks (depth) at the back right
  for (const x of [7, 11]) for (const z of [-7, -3.5]) { B(g, 3.2, 6.0, 1.2, caseM, x, 3.0, z); P(g, 3.0, 5.8, shelfM, x, 3.0, z + 0.62); P(g, 3.0, 5.8, shelfM, x, 3.0, z - 0.62, PI); }
  // arched windows (left wall)
  const winT = tex(256, 512, (ctx, w, h) => { const gr = ctx.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#9fc8ea'); gr.addColorStop(1, '#eaf4fb'); ctx.fillStyle = gr; ctx.beginPath(); ctx.moveTo(0, h); ctx.lineTo(0, w / 2); ctx.arc(w / 2, w / 2, w / 2, PI, 0); ctx.lineTo(w, h); ctx.fill(); ctx.strokeStyle = '#f0e6d2'; ctx.lineWidth = 10; ctx.beginPath(); ctx.moveTo(w / 2, 0); ctx.lineTo(w / 2, h); ctx.moveTo(0, h * 0.55); ctx.lineTo(w, h * 0.55); ctx.stroke(); });
  for (const z of [-7, -1.5, 4, 9.5]) { const m = P(g, 2.6, 5.4, new THREE.MeshBasicMaterial({ map: winT, transparent: true }), -W / 2 + 0.04, 5.6, z, PI / 2); void m; B(g, 0.6, 0.18, 3.0, std('#d8c8a8'), -W / 2 + 0.3, 2.85, z, { cast: false });
    const patch = new THREE.Mesh(new THREE.PlaneGeometry(3.6, 2.8), new THREE.MeshBasicMaterial({ color: '#ffe0a8', transparent: true, opacity: 0.2, blending: THREE.AdditiveBlending, depthWrite: false })); patch.rotation.x = -PI / 2; patch.position.set(-W / 2 + 3.2, 0.02, z + 0.6); g.add(patch); }
  // mezzanine railing at the back (depth, upper level suggestion)
  B(g, W - 2, 0.25, 2.2, std('#6a4428'), 0, 7.9, -D / 2 + 2.2, { cast: false }); for (let x = -W / 2 + 1.5; x < W / 2 - 1; x += 0.7) B(g, 0.06, 1.0, 0.06, std('#4a2e1a'), x, 8.5, -D / 2 + 3.25, { cast: false }); B(g, W - 2, 0.12, 0.12, std('#6a4428'), 0, 9.0, -D / 2 + 3.25, { cast: false });
  // reading tables + benches + green banker lamps
  const tblM = std('#6a4428', { rough: 0.45 }), lampM = std('#2a7a4a', { rough: 0.25, metal: 0.2 });
  for (const [tx, tz] of LIB.tables) {
    B(g, LIB.tableLen, 0.14, 2.2, tblM, tx, LIB.top - 0.07, tz); for (const sx of [-1, 1]) B(g, 0.2, LIB.top - 0.14, 1.8, std('#4a2e1a'), tx + sx * (LIB.tableLen / 2 - 0.5), (LIB.top - 0.14) / 2, tz);
    for (const s of [-1, 1]) B(g, LIB.tableLen, 0.14, 0.8, tblM, tx, LIB.seat - 0.07, tz + s * 1.65);
    for (const lx of [-2.2, 0, 2.2]) { C(g, 0.16, 0.2, 0.06, std('#c8a050', { metal: 0.7 }), tx + lx, LIB.top + 0.03, tz); C(g, 0.025, 0.025, 0.45, std('#c8a050', { metal: 0.7 }), tx + lx, LIB.top + 0.27, tz); const sh = B(g, 0.6, 0.18, 0.28, lampM, tx + lx, LIB.top + 0.55, tz, { cast: false }); void sh; B(g, 0.5, 0.04, 0.2, glow('#fff2c8'), tx + lx, LIB.top + 0.45, tz, { cast: false }); }
    const pl = new THREE.PointLight('#ffe0a8', 2.2, 6, 1.6); pl.position.set(tx, LIB.top + 0.8, tz); g.add(pl);
  }
  // chandeliers (warm) + a wall clock
  for (const x of [-7, 0, 7]) { C(g, 0.03, 0.03, 1.5, std('#3a2a1a'), x, H - 0.75, 2, 6); const r = C(g, 0.9, 0.9, 0.1, std('#c8a050', { metal: 0.8 }), x, H - 1.6, 2, 18); void r; for (let i = 0; i < 6; i++) { const a = i / 6 * PI * 2; const b = new THREE.Mesh(new THREE.SphereGeometry(0.12, 8, 6), glow('#ffe6b0')); b.position.set(x + Math.cos(a) * 0.85, H - 1.45, 2 + Math.sin(a) * 0.85); g.add(b); } }
  const clockT = tex(256, 256, (ctx) => { ctx.fillStyle = '#fbf6e6'; ctx.beginPath(); ctx.arc(128, 128, 120, 0, 7); ctx.fill(); ctx.lineWidth = 12; ctx.strokeStyle = '#3a2a1a'; ctx.stroke(); for (let i = 0; i < 12; i++) { const a = i / 12 * PI * 2; ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(128 + Math.sin(a) * 96, 128 - Math.cos(a) * 96); ctx.lineTo(128 + Math.sin(a) * 110, 128 - Math.cos(a) * 110); ctx.stroke(); } });
  const clock = new THREE.Mesh(new THREE.CircleGeometry(0.9, 32), new THREE.MeshStandardMaterial({ map: clockT, roughness: 0.6 })); clock.position.set(-W / 2 + 0.06, 7.6, 1.2); clock.rotation.y = PI / 2; g.add(clock);
  const hands = new THREE.Group(); hands.position.set(-W / 2 + 0.1, 7.6, 1.2); hands.rotation.y = PI / 2; g.add(hands);
  const hm = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.65, 0.02), std('#2a1a0a')); hm.geometry.translate(0, 0.3, 0); const hh = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.42, 0.02), std('#2a1a0a')); hh.geometry.translate(0, 0.19, 0); hands.add(hm, hh);
  S.setClock = (minutes) => { hm.rotation.z = -minutes / 60 * PI * 2; hh.rotation.z = -(3 + minutes / 60) / 12 * PI * 2; };
  S.clockPos = V(ox - W / 2 + 0.1, 7.6, 1.2);
  const fill = new THREE.PointLight('#ffe6c0', 5, 30, 1.5); fill.position.set(0, H - 3, 2); g.add(fill);
  S.update = () => {};
  cleanEnv(g); return S;
}

// ===================================================================================== MIA'S CORKBOARD (her room wall)
// Three pinned sheets (class schedule, mom's work schedule, the dentist's), polaroids of Nick, red string between them.
export function buildBoardWall(ox) {
  const S = mkSet('board', ox), g = S.root;
  P(g, 14, 9, std('#3a2a3a', { rough: 0.95 }), 0, 4.5, 0); P(g, 14, 10, std('#2a1e26', { rough: 1 }), 0, 0, 5, 0, -PI / 2);
  const cork = tex(512, 340, (ctx, w, h) => { ctx.fillStyle = '#b8864e'; ctx.fillRect(0, 0, w, h); for (let i = 0; i < 2600; i++) { ctx.fillStyle = `rgba(${90 + Math.random() * 60},${60 + Math.random() * 40},30,0.35)`; ctx.fillRect(Math.random() * w, Math.random() * h, 2, 2); } });
  B(g, 7.4, 4.9, 0.2, std('#6a4428'), 0, 4.6, 0.1); P(g, 7.0, 4.5, std('#ffffff', { map: cork, rough: 1 }), 0, 4.6, 0.21);
  const sheet = (title, lines, color, x, y, rot) => { const t = tex(360, 460, (ctx, w, h) => { ctx.fillStyle = '#fbf8ee'; ctx.fillRect(0, 0, w, h); ctx.fillStyle = color; ctx.fillRect(0, 0, w, 70); ctx.fillStyle = '#fff'; ctx.font = font(30, 800); ctx.textAlign = 'center'; ctx.fillText(title, w / 2, 46); ctx.textAlign = 'left'; ctx.fillStyle = '#26304a'; ctx.font = font(22, 600); lines.forEach((l, i) => ctx.fillText(l, 22, 110 + i * 40)); ctx.strokeStyle = '#e0306e'; ctx.lineWidth = 4; ctx.beginPath(); ctx.ellipse(110, 150, 90, 26, 0, 0, 7); ctx.stroke(); ctx.fillStyle = '#e0306e'; ctx.font = font(26, 700); ctx.fillText('♡', 300, 440); });
    const m = P(g, 1.7, 2.2, std('#ffffff', { map: t, rough: 0.9 }), x, y, 0.24); m.rotation.z = rot; const pin = new THREE.Mesh(new THREE.SphereGeometry(0.07, 10, 8), std('#e0306e', { rough: 0.3 })); pin.position.set(x, y + 1.0, 0.3); g.add(pin); return V(ox + x, y, 0.3); };
  S.s1 = sheet("NICK'S CLASSES", ['Mon  ACCT 401  9:00', 'Tue  BIO 210  11:00', 'Wed  ACCT 401  9:00', 'Thu  STAT 220  2:00', 'Fri  lunch w/ me ♡'], '#4a7ac8', -2.3, 5.2, 0.04);
  S.s2 = sheet("MOM'S SHIFTS", ['St. Mary\'s Hospital', 'Mon-Thu  7am - 3pm', 'Fri  OFF', 'parking lot B', 'drives a blue Civic'], '#5ab08a', 0.1, 4.4, -0.05);
  S.s3 = sheet('DR. PATEL, DDS', ['cleaning: Nov 30', '  3:15 pm', 'flosses?? NO', 'remind him ♡', 'bring mints'], '#e86a2a', 2.5, 5.0, 0.06);
  // polaroids of Nick + red string
  const pol = tex(200, 240, (ctx, w, h) => { ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, w, h); ctx.fillStyle = '#c8b8a8'; ctx.fillRect(14, 14, w - 28, h - 70); ctx.fillStyle = '#f28a2e'; ctx.fillRect(60, 120, 80, 50); ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(100, 90, 34, 0, 7); ctx.fill(); ctx.fillStyle = '#6b4428'; ctx.beginPath(); ctx.arc(100, 78, 36, PI, 0); ctx.fill(); ctx.fillStyle = '#e0306e'; ctx.font = font(26, 700); ctx.textAlign = 'center'; ctx.fillText('♡ N ♡', 100, 220); });
  const pts = [];
  for (const [x, y, r] of [[-3.1, 3.0, -0.12], [-1.0, 6.3, 0.1], [1.5, 2.9, 0.08], [3.2, 3.3, -0.1], [1.4, 6.3, -0.06]]) { const m = P(g, 0.8, 0.96, std('#ffffff', { map: pol, rough: 0.6 }), x, y, 0.23); m.rotation.z = r; pts.push(V(x, y + 0.35, 0.3)); }
  const strM = new THREE.LineBasicMaterial({ color: '#d8202a' });
  const links = [[0, 1], [1, 4], [4, 3], [3, 2], [2, 0], [0, 4]]; for (const [a, b] of links) { const l = new THREE.Line(new THREE.BufferGeometry().setFromPoints([pts[a], pts[b]]), strM); g.add(l); }
  for (const p of [S.s1, S.s2, S.s3]) { const l = new THREE.Line(new THREE.BufferGeometry().setFromPoints([V(p.x - ox, p.y + 1.0, 0.3), pts[1]]), strM); g.add(l); }
  // a warm desk lamp glow from below-left (her room at night)
  const lamp = new THREE.PointLight('#ffc88a', 6, 12, 1.6); lamp.position.set(-3.5, 2.2, 3); g.add(lamp);
  S.update = () => {};
  cleanEnv(g); return S;
}
