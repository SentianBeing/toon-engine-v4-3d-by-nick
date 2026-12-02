// Westbrook High: sets for "What If Your Bully Turned Into a Girl".
// Same style as sets.js / camp: cel-shaded 3D props with ink outlines + hand-painted (unlit) 2D surfaces.
// Scale: MC is ~3.8 units tall (≈ 6'1"), so 1 unit ≈ 1.6 ft. Lockers ≈ 4.4 (head height) for the BANG shot.
//   buildWBHallway(ox)   the hero hallway: blue lockers, classroom doors, trophy case, banner, exit doors
// Every builder returns the sets.js shape { name, root, origin, marks, crowds, update(t), ... }; marks are WORLD positions.
import * as THREE from 'three';
import { toonMat, toonMesh, canvasTex, inkPath, rand, resetSeed, INK, REF } from '../toon.js';
import { mk, box, cyl, at, plane, wallTex, rep, windowArt, poster, glowSprite, tableBox } from './sets.js';
import { Crowd3D } from './crowd3d.js';

const PI = Math.PI, V = (x, y, z) => new THREE.Vector3(x, y, z);
const basic = (tex, o = {}) => new THREE.MeshBasicMaterial({ map: tex, transparent: !!o.transparent, side: o.side ?? THREE.FrontSide });
export const KIDS = ['kidTeeM', 'kidHoodM', 'kidTeeF', 'kidSkirtF', 'kidJacketF'];
const pick = (a) => a[Math.floor(rand() * a.length)];

// ---------------------------------------------------------------- shared textures
export const LOCKER = { blue: '#2f6fd6', dark: '#2456ad', line: '#16285c', vent: '#1a3a80', metal: '#cfd6e2' };
// a bank of n full-height lockers (front face), drawn like marker on paper
export function lockerBankTex(n, { seed = 1, numbers = 100, stickers = true, dents = true, pal = LOCKER } = {}) {
  return canvasTex(256 * n, 1024, (ctx, w, h) => {
    resetSeed(seed);
    const cw = w / n;
    for (let i = 0; i < n; i++) {
      const x = i * cw;
      ctx.fillStyle = pal.blue; ctx.fillRect(x, 0, cw, h);
      ctx.fillStyle = 'rgba(255,255,255,0.10)'; ctx.fillRect(x + cw * 0.12, h * 0.02, cw * 0.1, h * 0.96);       // soft sheen stripe
      ctx.fillStyle = pal.dark; ctx.fillRect(x + cw - 10, 0, 10, h);                                           // door edge shadow
      inkPath(ctx, [[x + 3, 4], [x + cw - 3, 4], [x + cw - 3, h - 4], [x + 3, h - 4]], { width: 5, color: pal.line, close: true, jitter: 1.2 });
      for (const vy of [0.06, 0.86]) for (let k = 0; k < 5; k++) {                                                 // vent slats top + bottom
        const y = h * vy + k * 16; ctx.fillStyle = pal.vent; ctx.fillRect(x + cw * 0.25, y, cw * 0.5, 7);
      }
      // latch handle + number plate
      ctx.fillStyle = pal.metal; ctx.fillRect(x + cw * 0.7, h * 0.44, cw * 0.13, h * 0.12); inkPath(ctx, [[x + cw * 0.7, h * 0.44], [x + cw * 0.83, h * 0.44], [x + cw * 0.83, h * 0.56], [x + cw * 0.7, h * 0.56]], { width: 3, color: pal.line, close: true });
      ctx.fillStyle = '#8a93a6'; ctx.fillRect(x + cw * 0.74, h * 0.48, cw * 0.05, h * 0.04);
      ctx.fillStyle = pal.metal; ctx.fillRect(x + cw * 0.36, h * 0.2, cw * 0.28, h * 0.035);
      ctx.fillStyle = pal.line; ctx.font = 'bold 26px Arial'; ctx.textAlign = 'center'; ctx.fillText(String(numbers + i), x + cw * 0.5, h * 0.2 + 26);
      if (dents && rand() < 0.35) { ctx.strokeStyle = 'rgba(16,40,92,0.55)'; ctx.lineWidth = 3; ctx.beginPath(); ctx.ellipse(x + cw * (0.3 + rand() * 0.4), h * (0.3 + rand() * 0.4), 14, 9, rand(), 0, 4); ctx.stroke(); }
      if (stickers && rand() < 0.3) {
        const sx = x + cw * (0.25 + rand() * 0.3), sy = h * (0.6 + rand() * 0.15), col = pick(['#f2c94c', '#e86aa0', '#43a85a', '#f28a2e', '#ffffff']);
        ctx.save(); ctx.translate(sx, sy); ctx.rotate((rand() - 0.5) * 0.6);
        if (rand() < 0.5) { ctx.fillStyle = col; ctx.beginPath(); ctx.arc(0, 0, 22, 0, 7); ctx.fill(); inkPath(ctx, [[-22, 0], [0, -22], [22, 0], [0, 22]], { width: 0 }); ctx.strokeStyle = pal.line; ctx.lineWidth = 3; ctx.stroke(); }
        else { ctx.fillStyle = col; ctx.fillRect(-34, -14, 68, 28); ctx.strokeStyle = pal.line; ctx.lineWidth = 3; ctx.strokeRect(-34, -14, 68, 28); ctx.fillStyle = pal.line; ctx.font = 'bold 15px Arial'; ctx.fillText(pick(['WOLVES', 'GO!', 'LOL', '#1']), 0, 6); }
        ctx.restore();
      }
    }
  });
}
// checker vinyl floor with soft reflections of the ceiling lights
export function vinylTex() {
  return canvasTex(1024, 1024, (ctx, w, h) => {
    resetSeed(9); const n = 8, s = w / n;
    for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) { ctx.fillStyle = (i + j) % 2 ? '#e9e4d6' : '#c8d2e0'; if ((i * 3 + j * 5) % 23 === 0) ctx.fillStyle = '#3f6fc4'; ctx.fillRect(i * s, j * s, s, s); }
    ctx.strokeStyle = 'rgba(40,50,80,0.18)'; ctx.lineWidth = 3; for (let i = 0; i <= n; i++) { ctx.beginPath(); ctx.moveTo(i * s, 0); ctx.lineTo(i * s, h); ctx.moveTo(0, i * s); ctx.lineTo(w, i * s); ctx.stroke(); }
    ctx.fillStyle = 'rgba(70,70,90,0.08)'; for (let i = 0; i < 60; i++) { ctx.beginPath(); ctx.ellipse(rand() * w, rand() * h, 6 + rand() * 20, 3 + rand() * 8, rand() * 3, 0, 7); ctx.fill(); }   // scuffs
  });
}
function floorShine(W, L, step) {   // light-panel reflections painted on the floor (transparent strip)
  const t = canvasTex(256, 1024, (ctx, w, h) => { const g = ctx.createLinearGradient(0, 0, w, 0); g.addColorStop(0, 'rgba(255,255,255,0)'); g.addColorStop(0.5, 'rgba(255,255,255,0.32)'); g.addColorStop(1, 'rgba(255,255,255,0)'); ctx.fillStyle = g; for (let y = 0; y < h; y += 128) ctx.fillRect(0, y + 10, w, 70); });
  t.wrapT = THREE.RepeatWrapping; t.repeat.set(1, L / step);
  const m = new THREE.Mesh(new THREE.PlaneGeometry(W * 0.3, L), new THREE.MeshBasicMaterial({ map: t, transparent: true, depthWrite: false }));
  m.rotation.x = -PI / 2; m.position.y = 0.01; return m;
}
export function ceilingTex() {
  return canvasTex(512, 512, (ctx, w, h) => { ctx.fillStyle = '#eeece4'; ctx.fillRect(0, 0, w, h); ctx.strokeStyle = '#c9c5b8'; ctx.lineWidth = 6; for (let i = 0; i <= 4; i++) { ctx.beginPath(); ctx.moveTo(i * w / 4, 0); ctx.lineTo(i * w / 4, h); ctx.moveTo(0, i * h / 4); ctx.lineTo(w, i * h / 4); ctx.stroke(); }
    ctx.fillStyle = 'rgba(150,145,130,0.35)'; resetSeed(4); for (let i = 0; i < 300; i++) ctx.fillRect(rand() * w, rand() * h, 2, 2); });
}
// cream upper wall with blue + red stripes and things pinned on it (draw(ctx,w,h) adds posters etc.)
function upperWallTex(len, draw, seed = 1) {
  const pxPerU = 64, w = Math.min(8192, Math.round(len * pxPerU)), h = 512;
  return canvasTex(w, h, (ctx) => {
    resetSeed(seed); ctx.fillStyle = '#f3ecd8'; ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = 'rgba(200,185,150,0.18)'; for (let i = 0; i < 200; i++) ctx.fillRect(rand() * w, rand() * h, 3, 3);   // painted-brick speckle
    for (let y = 40; y < h; y += 48) inkPath(ctx, [[0, y], [w, y]], { width: 1.5, color: 'rgba(160,140,110,0.35)', jitter: 1 });
    ctx.fillStyle = '#2f6fd6'; ctx.fillRect(0, h - 70, w, 26); ctx.fillStyle = '#d0402e'; ctx.fillRect(0, h - 38, w, 12);
    draw && draw(ctx, w, h, pxPerU);
  });
}
export function corkBoard(ctx, x, y, w, h) {
  ctx.fillStyle = '#c99a62'; ctx.fillRect(x, y, w, h); ctx.fillStyle = 'rgba(120,80,40,0.25)'; for (let i = 0; i < 120; i++) ctx.fillRect(x + rand() * w, y + rand() * h, 3, 3);
  inkPath(ctx, [[x, y], [x + w, y], [x + w, y + h], [x, y + h]], { width: 9, color: '#7a5232', close: true });
  const notes = [['#ffffff', 'CLUB FAIR'], ['#f6e58a', 'LOST CAT'], ['#9fc4e6', 'TUTORING'], ['#f7a6c1', 'BAKE SALE'], ['#a8d89a', 'SHADOW\nDAY']];
  notes.forEach(([c, t], i) => { const nx = x + 12 + i * (w - 24) / notes.length, ny = y + 14 + (i % 2) * h * 0.3; poster(ctx, nx, ny, (w - 40) / notes.length, h * 0.55, c, t, { color: '#1b2142', size: 13, rot: (rand() - 0.5) * 0.15 }); ctx.fillStyle = '#d0402e'; ctx.beginPath(); ctx.arc(nx + 18, ny + 6, 5, 0, 7); ctx.fill(); });
}

// ================================================================= HALLWAY
export function buildWBHallway(ox, { crowd = true, walkers = REF, college = false, crowdSkip = null } = {}) {   // crowdSkip(x, z): leave that spot to real (acting) extras   // college: university signage (s83+: the cast are college students)   // walkers: students walking the hall + chatting (default on in the HD look)
  const S = mk('wbHall', ox); S.bg.set('#f3ecd8');
  const W = 12, L = 64, H = 7.2, LH = 3.85, LD = 1.0, BASE = 0.26;
  S.W = W; S.L = L; S.H = H; S.LH = LH;
  // floor + shine + ceiling
  const fl = new THREE.Mesh(new THREE.PlaneGeometry(W, L), basic(rep(vinylTex(), 3, 16))); fl.rotation.x = -PI / 2; S.root.add(fl);
  S.root.add(floorShine(W, L, 8));
  const ce = new THREE.Mesh(new THREE.PlaneGeometry(W, L), basic(rep(ceilingTex(), 3, 16))); ce.rotation.x = PI / 2; ce.position.y = H; S.root.add(ce);
  // fluorescent panels + a faint glow under each
  for (let z = -L / 2 + 4; z < L / 2; z += 8) {
    const lp = new THREE.Mesh(new THREE.PlaneGeometry(2.4, 1.0), new THREE.MeshBasicMaterial({ color: '#fffef6' })); lp.rotation.x = PI / 2; lp.position.set(0, H - 0.02, z); S.root.add(lp);
    const fr = toonMesh(new THREE.BoxGeometry(2.6, 0.08, 1.2), toonMat('#d8d6ce'), { outlineScale: 0.5 }); fr.position.set(0, H - 0.04, z); S.root.add(fr);
  }
  // doorway / feature positions along each side (z centres); lockers fill the rest
  const DOORS = { '-1': [-20, 12], '1': [-8, 22] };            // classroom doors
  const TROPHY = { side: 1, z: 4, w: 5 };                       // trophy case on the right wall
  const FOUNTAIN = { side: -1, z: -11.5 };
  const BANG_Z = 0;                                              // the hero locker (left side) - keep clear of doors
  const gaps = (s) => [...DOORS[s].map(z => [z - 1.9, z + 1.9]), ...(s == TROPHY.side ? [[TROPHY.z - TROPHY.w / 2 - 0.2, TROPHY.z + TROPHY.w / 2 + 0.2]] : []), ...(s == FOUNTAIN.side ? [[FOUNTAIN.z - 1.1, FOUNTAIN.z + 1.1]] : [])];
  // lockers: banks between the gaps, each locker 0.85 wide
  const CW = 0.85; let num = 101, seed = 3;
  S.lockerBanks = [];
  for (const s of [-1, 1]) {
    const gs = gaps(s).sort((a, b) => a[0] - b[0]);
    let z0 = -L / 2 + 2.5; const runs = [];
    for (const [a, b] of gs) { if (a - z0 > CW) runs.push([z0, a]); z0 = b; }
    if (L / 2 - 2.5 - z0 > CW) runs.push([z0, L / 2 - 2.5]);
    for (const [a, b] of runs) {
      const n = Math.floor((b - a) / CW), len = n * CW, zc = (a + b) / 2;
      const front = lockerBankTex(n, { seed: seed++, numbers: num }); num += n + 7;
      const side = toonMat(LOCKER.dark), top = toonMat('#2a5fbf');
      const mats = [side, side, top, side, side, side];
      mats[s < 0 ? 0 : 1] = basic(front);                      // face pointing into the hallway
      const bank = toonMesh(new THREE.BoxGeometry(LD, LH, len), mats, { outlineScale: 0.9 });
      bank.position.set(s * (W / 2 - LD / 2), BASE + LH / 2, zc); S.root.add(bank);
      const kick = box(LD + 0.02, BASE, len, '#1d2b52', { ol: 0.6 }); kick.position.set(s * (W / 2 - LD / 2), BASE / 2, zc); S.root.add(kick);
      const cap = box(LD + 0.12, 0.14, len + 0.1, '#2456ad', { ol: 0.6 }); cap.position.set(s * (W / 2 - LD / 2 + 0.04), BASE + LH + 0.07, zc); S.root.add(cap);
      S.lockerBanks.push({ side: s, z0: a, z1: a + len, n, mesh: bank });
    }
  }
  // walls: upper painted wall above the lockers + full-height wall behind (also visible through gaps)
  const upper = (s) => upperWallTex(L, (ctx, w, h, k) => {
    const X = (z) => (s < 0 ? (z + L / 2) : (L / 2 - z)) * k;   // wall-space x for a world z
    // posters / banners above the lockers (y is from the top of the texture = ceiling)
    const P = college ? (s < 0
      ? [[-26, '#e86aa0', 'DANCE\nTEAM', 'tryouts fri'], [-16, '#7b5cc4', 'OPEN\nMIC', 'thurs 8pm'], [-4, '#c8894a', 'POTTERY\nCLUB', 'join us!'], [6, '#f2c94c', 'MID-\nTERMS', 'you got this'], [17, '#43a85a', 'BE KIND', "it's free"]]
      : [[-27, '#2fb3a3', 'BIO 101', 'lab rm 204'], [-15, '#f28a2e', 'STUDY\nABROAD', 'info sess.'], [-1, '#1b2142', 'WESTBROOK', 'est. 1891'], [14, '#e86aa0', 'CAREER\nFAIR', 'oct 12'], [27, '#43a85a', 'FOOD\nDRIVE', null]]) : (s < 0
      ? [[-26, '#d0402e', 'GO\nWOLVES!', null], [-16, '#7b5cc4', 'SPRING\nFLING', 'tix $5'], [-4, '#43a85a', 'RECYCLE\nIT!', null], [6, '#f2c94c', 'TALENT\nSHOW', 'fri 7pm'], [17, '#e86aa0', 'BE KIND', 'it\'s free'], [27, '#2fb3a3', 'CHESS\nCLUB', 'mon 3pm']]
      : [[-27, '#2fb3a3', 'SCIENCE\nFAIR', 'march'], [-15, '#f28a2e', 'WRESTLING', 'state qualifiers'], [-1, '#1b2142', 'WOLVES', 'est. 1962'], [14, '#e86aa0', 'YEARBOOK', 'smile!'], [27, '#43a85a', 'BOOK\nDRIVE', null]]);
    P.forEach(([z, bg, t, sub]) => poster(ctx, X(z) - 70, h * 0.2, 140, 170, bg, t, { color: bg === '#f2c94c' ? '#1b2142' : '#ffffff', size: 24, sub, rot: (rand() - 0.5) * 0.08 }));
    if (s < 0) corkBoard(ctx, X(-24) - 130, h * 0.12, 260, 190);
    // classroom door tops (painted transom + room number)
    for (const z of DOORS[s]) { ctx.fillStyle = '#ffffff'; ctx.fillRect(X(z) - 40, h * 0.26, 80, 40); inkPath(ctx, [[X(z) - 40, h * 0.26], [X(z) + 40, h * 0.26], [X(z) + 40, h * 0.26 + 40], [X(z) - 40, h * 0.26 + 40]], { width: 4, color: INK, close: true }); ctx.fillStyle = INK; ctx.font = 'bold 26px Arial'; ctx.textAlign = 'center'; ctx.fillText(String(100 + Math.abs(Math.round(z)) + (s > 0 ? 50 : 0)), X(z), h * 0.26 + 30); }
    // wall clock
    if (s > 0) { const cx = X(-2), cy = h * 0.14; ctx.fillStyle = '#ffffff'; ctx.beginPath(); ctx.arc(cx, cy, 34, 0, 7); ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 6; ctx.stroke(); inkPath(ctx, [[cx, cy], [cx, cy - 24]], { width: 4, color: INK }); inkPath(ctx, [[cx, cy], [cx + 16, cy + 6]], { width: 4, color: INK }); }
  }, s < 0 ? 11 : 12);
  for (const s of [-1, 1]) { const m = new THREE.Mesh(new THREE.PlaneGeometry(L, H), basic(upper(s))); m.position.set(s * W / 2, H / 2, 0); m.rotation.y = -s * PI / 2; S.root.add(m); }
  // classroom doors: 3D frame + wooden door with a narrow window
  const doorTex = canvasTex(256, 512, (ctx, w, h) => { ctx.fillStyle = '#b88352'; ctx.fillRect(0, 0, w, h); for (let i = 0; i < 9; i++) inkPath(ctx, [[i / 9 * w + 10, 0], [i / 9 * w + 14, h]], { width: 2, color: 'rgba(110,70,40,0.5)', jitter: 3 });
    ctx.fillStyle = '#bcd8ee'; ctx.fillRect(w * 0.18, h * 0.12, w * 0.2, h * 0.4); inkPath(ctx, [[w * 0.18, h * 0.12], [w * 0.38, h * 0.12], [w * 0.38, h * 0.52], [w * 0.18, h * 0.52]], { width: 5, color: INK, close: true });
    ctx.fillStyle = '#cfd6e2'; ctx.fillRect(w * 0.72, h * 0.5, w * 0.16, h * 0.04); inkPath(ctx, [[0, 0], [w, 0], [w, h], [0, h]], { width: 8, color: INK, close: true }); });
  for (const s of [-1, 1]) for (const z of DOORS[s]) {
    const g = new THREE.Group(); g.position.set(s * (W / 2 - 0.02), 0, z); g.rotation.y = -s * PI / 2; S.root.add(g);
    const d = new THREE.Mesh(new THREE.PlaneGeometry(2.6, 5.2), basic(doorTex)); d.position.set(0, 2.6, 0.03); g.add(d);
    for (const x of [-1.42, 1.42]) g.add(at(box(0.24, 5.5, 0.3, '#e8e2d2', { ol: 0.6 }), x, 2.75, 0.1));
    g.add(at(box(3.08, 0.26, 0.3, '#e8e2d2', { ol: 0.6 }), 0, 5.5, 0.1));
  }
  // trophy case (right): wooden cabinet, glass front, trophies + a framed wrestling team photo
  { const s = TROPHY.side, g = new THREE.Group(); g.position.set(s * (W / 2 - 0.6), 0, TROPHY.z); g.rotation.y = -s * PI / 2; S.root.add(g);
    g.add(at(box(TROPHY.w, 1.6, 1.1, '#7a5232'), 0, 0.8, 0)); g.add(at(box(TROPHY.w, 0.25, 1.1, '#7a5232'), 0, 5.05, 0));
    for (const x of [-TROPHY.w / 2, TROPHY.w / 2]) g.add(at(box(0.16, 3.6, 1.1, '#7a5232'), x, 3.4, 0));
    const back = new THREE.Mesh(new THREE.PlaneGeometry(TROPHY.w, 3.4), basic(canvasTex(1024, 700, (ctx, w, h) => { ctx.fillStyle = '#1d2b52'; ctx.fillRect(0, 0, w, h);
      ctx.fillStyle = '#f4f1ea'; ctx.fillRect(w * 0.36, h * 0.12, w * 0.28, h * 0.42); ctx.fillStyle = '#8fb6d8'; ctx.fillRect(w * 0.38, h * 0.15, w * 0.24, h * 0.3);
      for (let i = 0; i < 7; i++) { ctx.fillStyle = '#f1f1ee'; ctx.beginPath(); ctx.arc(w * (0.4 + i * 0.032), h * 0.33, 9, 0, 7); ctx.fill(); ctx.fillStyle = '#c8302a'; ctx.fillRect(w * (0.4 + i * 0.032) - 9, h * 0.35, 18, 22); }
      ctx.fillStyle = '#1b2142'; ctx.font = 'bold 20px Arial'; ctx.textAlign = 'center'; ctx.fillText(college ? 'DANCE TEAM - NATIONAL CHAMPS' : 'WRESTLING - REGIONAL CHAMPS', w * 0.5, h * 0.51);
      ctx.fillStyle = '#f2c94c'; ctx.font = 'bold 44px Arial Black, Arial'; ctx.fillText(college ? 'WESTBROOK UNIVERSITY' : 'WESTBROOK WOLVES', w * 0.5, h * 0.9); })));
    back.position.set(0, 3.4, -0.5); g.add(back);
    for (const y of [2.3, 3.6]) g.add(at(box(TROPHY.w - 0.2, 0.08, 0.9, '#e8e2d2', { ol: 0.4 }), 0, y, 0));
    const gold = toonMat('#f2c14c');
    for (const [x, y, k] of [[-1.8, 1.65, 1], [-0.9, 1.65, 0.8], [0.9, 1.65, 1.1], [1.8, 1.65, 0.75], [-1.7, 2.35, 0.7], [1.6, 2.35, 0.9]]) {
      const cup = toonMesh(new THREE.CylinderGeometry(0.22 * k, 0.08 * k, 0.4 * k, 14), gold, { outlineScale: 0.6 }); cup.position.set(x, y + 0.35 * k, 0); g.add(cup);
      g.add(at(cyl(0.05 * k, 0.05 * k, 0.25 * k, '#f2c14c', { seg: 8, ol: 0.5 }), x, y + 0.12 * k, 0)); g.add(at(box(0.3 * k, 0.1, 0.3 * k, '#3a2a20', { ol: 0.5 }), x, y + 0.05, 0));
    }
    const glass = new THREE.Mesh(new THREE.PlaneGeometry(TROPHY.w - 0.2, 3.4), new THREE.MeshBasicMaterial({ color: '#dff0ff', transparent: true, opacity: 0.16, depthWrite: false })); glass.position.set(0, 3.4, 0.56); g.add(glass);
    const glint = new THREE.Mesh(new THREE.PlaneGeometry(0.25, 3.0), new THREE.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: 0.35, depthWrite: false })); glint.position.set(-1.2, 3.4, 0.57); glint.rotation.z = 0.25; g.add(glint);
  }
  // water fountain (left)
  { const s = FOUNTAIN.side, g = new THREE.Group(); g.position.set(s * (W / 2 - 0.5), 0, FOUNTAIN.z); g.rotation.y = -s * PI / 2; S.root.add(g);
    g.add(at(box(1.5, 0.5, 0.9, '#cfd6e2'), 0, 2.4, 0)); g.add(at(box(0.5, 2.1, 0.5, '#aab3c2'), 0, 1.05, -0.2)); g.add(at(cyl(0.05, 0.05, 0.15, '#8a93a6', { seg: 8, ol: 0.4 }), 0.2, 2.72, 0.1)); }
  // end walls: double exit doors with push bars, daylight through the windows, red EXIT sign
  const endTex = (name) => canvasTex(1024, 640, (ctx, w, h) => {
    ctx.fillStyle = '#f3ecd8'; ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = '#2f6fd6'; ctx.fillRect(0, h - 64, w, 22); ctx.fillStyle = '#d0402e'; ctx.fillRect(0, h - 34, w, 10);
    const dx = w * 0.3, dw = w * 0.4, dy = h * 0.3;
    windowArt(ctx, w * 0.06, h * 0.12, w * 0.18, h * 0.4, ['#8cc4f0', '#e0f2fc'], { frame: '#e8e2d2' }); windowArt(ctx, w * 0.76, h * 0.12, w * 0.18, h * 0.4, ['#8cc4f0', '#e0f2fc'], { frame: '#e8e2d2' });
    for (const k of [0, 1]) { const x = dx + k * dw / 2; ctx.fillStyle = '#d6dbe4'; ctx.fillRect(x, dy, dw / 2, h - dy); windowArt(ctx, x + dw * 0.1, dy + 30, dw * 0.3, h * 0.3, ['#9fd0f2', '#f2fbff'], { frame: '#d6dbe4', bars: false });
      ctx.fillStyle = '#9aa3b4'; ctx.fillRect(x + 14, dy + h * 0.42, dw / 2 - 28, 18); inkPath(ctx, [[x, dy], [x + dw / 2, dy], [x + dw / 2, h], [x, h]], { width: 6, color: INK, close: true }); }
    ctx.fillStyle = '#d0402e'; ctx.fillRect(w / 2 - 70, dy - 70, 140, 50); ctx.fillStyle = '#fff'; ctx.font = 'bold 36px Arial'; ctx.textAlign = 'center'; ctx.fillText('EXIT', w / 2, dy - 32);
    if (name) { ctx.fillStyle = '#1b2142'; ctx.font = 'bold 30px Arial'; ctx.fillText(name, w / 2, h * 0.1); }
  });
  for (const s of [-1, 1]) { const m = new THREE.Mesh(new THREE.PlaneGeometry(W, H), basic(endTex(college ? (s < 0 ? 'LECTURE HALLS →' : 'STUDENT CENTER') : (s < 0 ? 'GYM →' : 'MAIN OFFICE')))); m.position.set(0, H / 2, s * L / 2); m.rotation.y = s < 0 ? 0 : PI; S.root.add(m);
    const glow = glowSprite('rgba(255,250,230,0.6)', 7); glow.position.set(0, 2.8, s * (L / 2 - 0.5)); S.root.add(glow); }
  // hanging WESTBROOK WOLVES banner across the hall
  { const t = canvasTex(1024, 256, (ctx, w, h) => { ctx.fillStyle = '#d0402e'; ctx.fillRect(0, 0, w, h); inkPath(ctx, [[8, 8], [w - 8, 8], [w - 8, h - 8], [8, h - 8]], { width: 10, color: '#f4f1ea', close: true });
      ctx.fillStyle = '#f4f1ea'; ctx.font = 'bold 110px Arial Black, Arial'; ctx.textAlign = 'center'; ctx.fillText(college ? 'WESTBROOK U' : 'WOLVES', w / 2, h * 0.68); for (const x of [0.1, 0.9]) { ctx.beginPath(); ctx.arc(w * x, h / 2, 34, 0, 7); ctx.fill(); } });
    const b = new THREE.Mesh(new THREE.PlaneGeometry(6, 1.5), basic(t, { side: THREE.DoubleSide })); b.position.set(0, H - 1.1, -16); S.root.add(b);
    for (const x of [-2.9, 2.9]) S.root.add(at(cyl(0.015, 0.015, 0.4, '#3a3a44', { seg: 4, outline: false }), x, H - 0.17, -16)); }
  // marks: the hero locker (left side, z=0), hallway centre lines, doors
  S.mark('bang', -W / 2 + LD + 0.42, BANG_Z, PI / 2);              // Jackie's back to the locker, facing +x
  S.mark('bangMC', -W / 2 + LD + 1.6, BANG_Z, -PI / 2);            // MC facing her (-x)
  S.mark('center', 0, 0, 0); S.mark('north', 0, -20, 0); S.mark('south', 0, 20, PI);
  S.mark('trophy', W / 2 - 2.2, TROPHY.z, -PI / 2); S.mark('fountain', -W / 2 + 1.6, FOUNTAIN.z, PI / 2);
  S.mark('lockerR', W / 2 - LD - 0.5, -3, -PI / 2);                 // MC's locker (right side, near the trophy case)
  S.doors = DOORS; S.BANG_Z = BANG_Z;
  // background students along the lockers (3D). Episode code can hide this and use its own crowd.
  if (crowd) {
    resetSeed(41); const people = [];
    for (let z = -28; z < 28; z += 2.4) for (const s of [-1, 1]) {
      if (rand() < 0.4 || Math.abs(z - BANG_Z) < 4 || (s === TROPHY.side && Math.abs(z - TROPHY.z) < 3) || (crowdSkip && crowdSkip(s * (W / 2 - LD - 0.9), z))) continue;
      people.push({ x: s * (W / 2 - LD - 0.9) + (rand() - 0.5) * 0.4, z: z + (rand() - 0.5) * 0.8, variant: pick(KIDS), facing: s * PI / 2 + (rand() - 0.5) * 1.2, expr: rand() < 0.5 ? 'smile' : 'neutral' });
    }
    if (walkers) {
      // like the reference: a steady flow of students up and down the hall in lanes that keep the middle (|x| < 1.7) clear for the cast
      people.forEach(p => { if (rand() < 0.35) p.chat = true; });
      const LANES = [-3.1, -2.3, 2.3, 3.1];
      for (let i = 0; i < 12; i++) {
        const lane = LANES[i % 4], dir = lane < 0 ? 1 : -1;   // keep-right traffic
        people.push({ x: lane + (rand() - 0.5) * 0.3, z: 0, variant: pick(KIDS), facing: 0, expr: rand() < 0.5 ? 'smile' : 'neutral',
          walk: { speed: 1.0 + rand() * 0.45, dir, z0: (Math.floor(i / 4) / 3) * 56 + (i % 4) * 4.7 } });   // evenly spread per lane: walkers never stack
      }
    }
    S.crowd = new Crowd3D(people, { posture: 'stand', seed: 42 }); S.root.add(S.crowd.group); S.crowds.push(S.crowd);
    if (walkers) S.crowd.motion = (p, t) => {
      if (!p.walk) return;
      const d = (p.walk.z0 + t * p.walk.speed) % 56;
      p.z = p.walk.dir > 0 ? -28 + d : 28 - d; p.facing = p.walk.dir > 0 ? Math.PI : 0; p.walkDist = t * p.walk.speed;
    };
  }
  return S;
}
