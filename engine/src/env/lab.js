// Chemistry lab (daytime) for "2 AM Hands" part 1: two rows of lab benches (black tops), stools, beakers with coloured
// liquid, microscopes, a periodic-table poster, big windows. Lit toon materials. Marks: 'nateStool', 'avaStool', 'bench'.
import * as THREE from 'three';
import { toonMat, toonMesh, canvasTex, inkPath, rand, resetSeed } from '../toon.js';
import { mk, box, cyl, at, rep, windowArt, poster } from './sets.js';
const PI = Math.PI;
const lit = (tex) => toonMat('#ffffff', { map: tex, soft: true });
function wall(base, draw, seed) { return canvasTex(2048, 1024, (ctx, w, h) => { resetSeed(seed); ctx.fillStyle = base; ctx.fillRect(0, 0, w, h); ctx.fillStyle = 'rgba(0,0,0,0.035)'; for (let i = 0; i < 400; i++) ctx.fillRect(rand() * w, rand() * h, 3, 3); ctx.fillStyle = '#5a7a8a'; ctx.fillRect(0, h - 90, w, 90); draw && draw(ctx, w, h); }); }
export function microscope() {
  const g = new THREE.Group(); const c = '#e8e8ee', d = '#3a3f4e';
  g.add(at(box(0.32, 0.06, 0.4, d), 0, 0.03, 0)); g.add(at(box(0.08, 0.55, 0.1, c), 0, 0.33, -0.13));
  const arm = at(box(0.1, 0.08, 0.32, c), 0, 0.58, -0.02); g.add(arm);
  const tube = cyl(0.045, 0.05, 0.36, d); tube.position.set(0, 0.7, 0.08); tube.rotation.x = -0.45; g.add(tube);
  g.add(at(box(0.24, 0.03, 0.2, d), 0, 0.3, 0.05)); return g;
}
export function beaker(col = '#43c0e8', h = 0.32) {
  const g = new THREE.Group();
  const glass = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, h, 20, 1, true), new THREE.MeshBasicMaterial({ color: '#dff4ff', transparent: true, opacity: 0.35, side: THREE.DoubleSide, depthWrite: false })); glass.position.y = h / 2; g.add(glass);
  const liq = toonMesh(new THREE.CylinderGeometry(0.1, 0.1, h * 0.55, 20), toonMat(col), { outlineScale: 0.5 }); liq.position.y = h * 0.28; g.add(liq);
  return g;
}
export function buildLab(ox = 0) {
  const S = mk('lab', ox); S.bg.set('#cfe6f2');
  const W = 22, D = 16, H = 7.5;
  const back = wall('#e6eef0', (ctx, w, h) => {
    for (let i = 0; i < 3; i++) windowArt(ctx, w * (0.08 + i * 0.3), h * 0.12, w * 0.22, h * 0.5, ['#8fc8f2', '#e8f6ff'], { frame: '#f4f2ec' });
  }, 61);
  const side = wall('#e6eef0', (ctx, w, h) => {
    // periodic table poster
    const x = w * 0.2, y = h * 0.12, pw = w * 0.5, ph = h * 0.42; ctx.fillStyle = '#fbfbf6'; ctx.fillRect(x, y, pw, ph); inkPath(ctx, [[x, y], [x + pw, y], [x + pw, y + ph], [x, y + ph]], { width: 6, color: '#1b2142', close: true });
    const cols = ['#f2a03a', '#43a85a', '#3f7fd6', '#e86aa0', '#f2c94c', '#7b5cc4']; resetSeed(3);
    for (let r = 0; r < 7; r++) for (let c = 0; c < 18; c++) { if (r === 0 && c > 0 && c < 17) continue; if (r < 3 && c > 1 && c < 12) continue; ctx.fillStyle = cols[(r + c) % 6]; ctx.fillRect(x + 20 + c * (pw - 40) / 18, y + 50 + r * (ph - 70) / 7, (pw - 40) / 18 - 4, (ph - 70) / 7 - 4); }
    ctx.fillStyle = '#1b2142'; ctx.font = 'bold 34px Fredoka, Arial'; ctx.fillText('PERIODIC TABLE OF ELEMENTS', x + 24, y + 38);
    poster(ctx, w * 0.75, h * 0.16, w * 0.14, h * 0.3, '#f2c94c', 'SAFETY\nFIRST!\n🥽', { color: '#1b2142', size: 30 });
  }, 62);
  const floor = rep(canvasTex(512, 512, (ctx, w, h) => { for (let y = 0; y < 8; y++) for (let x = 0; x < 8; x++) { ctx.fillStyle = (x + y) % 2 ? '#dfe4ea' : '#cbd3dc'; ctx.fillRect(x * 64, y * 64, 64, 64); } }), 6, 5);
  const f = new THREE.Mesh(new THREE.PlaneGeometry(W, D), lit(floor)); f.rotation.x = -PI / 2; S.root.add(f);
  const mkWall = (tex, w, x, z, ry) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, H), lit(tex)); m.position.set(x, H / 2, z); m.rotation.y = ry; S.root.add(m); };
  mkWall(back, W, 0, -D / 2, 0); mkWall(side, D, -W / 2, 0, PI / 2); mkWall(side, D, W / 2, 0, -PI / 2); mkWall(side, W, 0, D / 2, PI);
  const ceil = new THREE.Mesh(new THREE.PlaneGeometry(W, D), toonMat('#f4f4f0', { soft: true })); ceil.rotation.x = PI / 2; ceil.position.y = H; S.root.add(ceil);
  // benches: top 1.75 high, 1.4 deep; sitters on stools (seat 1.25) on the +z side facing -z... we seat them facing +z (toward camera) on the -z side
  const benchCols = [-5, 0, 5], benchRows = [-3.5, 0.5, 4.5];
  resetSeed(9);
  for (const bz of benchRows) for (const bx of benchCols) {
    const g = new THREE.Group(); g.position.set(bx, 0, bz); S.root.add(g);
    g.add(at(box(4.2, 0.12, 1.4, '#22252e'), 0, 1.75, 0)); g.add(at(box(4.0, 1.69, 1.3, '#f2f2f4'), 0, 0.845, 0));
    for (let k = 0; k < 2; k++) { const b = beaker(['#43c0e8', '#e86aa0', '#7bd86a', '#f2c94c'][(k + Math.round(bx)) & 3], 0.28 + rand() * 0.12); b.position.set(-1.4 + k * 0.32, 1.81, -0.35 + rand() * 0.2); g.add(b); }
    const ms = microscope(); ms.position.set(1.2, 1.81, -0.2); ms.rotation.y = PI; g.add(ms);
    for (const sx of [-0.9, 0.9]) { const st = new THREE.Group(); st.position.set(sx, 0, -1.15); g.add(st); st.add(at(cyl(0.3, 0.3, 0.08, '#3a6aa8'), 0, 1.25, 0)); st.add(at(cyl(0.05, 0.05, 1.2, '#9aa3b2'), 0, 0.62, 0)); st.add(at(cyl(0.28, 0.32, 0.05, '#9aa3b2'), 0, 0.03, 0)); }
  }
  const sun = new THREE.DirectionalLight('#fff4e0', 0.6); sun.position.set(-4, 8, -10); sun.target.position.set(0, 0, 0); S.root.add(sun, sun.target);
  S.mark = (k, x, z, rot = 0) => { S.marks[k] = { p: new THREE.Vector3(ox + x, 0, z), rot }; };
  // Nate + Ava sit at the middle bench of the front row (bench at x 0, z 0.5), on the -z side, facing -z (toward the bench)
  S.mark('nateStool', -0.9, 0.5 - 1.15, 0); S.mark('avaStool', 0.9, 0.5 - 1.15, 0);   // they face +z (the bench); the camera shoots across the bench
  S.bench = new THREE.Vector3(ox, 1.81, 0.5);
  S.update = () => {};
  return S;
}
