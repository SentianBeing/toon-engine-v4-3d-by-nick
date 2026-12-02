// Jock cut (2026-11-28, Brad): textured blonde quiff swept up and back, messy clumped top, short faded sides + back.
// Clumps reuse the anime-hair blades (strand lines, shine band, dark undersides = shadow under the hair).
import * as THREE from 'three';
import { toonMat, toonMesh, canvasTex, inkPath, resetSeed, rand } from '../toon.js';
import { bladeTex, blade, sph } from './animehair.js';

export const JOCK_BLONDE = { hair: '#f2d888', hairDark: '#c0954a', hairLight: '#fffbe6', hairLine: '#8a6524' };   // pale golden blonde (warm light pushes it orange, so start cool)

export function buildJockHair(head, R, colors = {}) {
  const C = { ...JOCK_BLONDE, ...colors };
  const hair = new THREE.Group(); hair.name = 'hair'; head.add(hair);
  // short sides/back: a close cap with fine strand texture, darker toward the fade at the bottom
  const capTex = canvasTex(1024, 512, (ctx, w, h) => {
    resetSeed(21); ctx.fillStyle = C.hair; ctx.fillRect(0, 0, w, h);
    const g = ctx.createLinearGradient(0, 0, 0, h); g.addColorStop(0, C.hair + '00'); g.addColorStop(0.55, C.hairDark + '55'); g.addColorStop(1, C.hairDark + 'dd'); ctx.fillStyle = g; ctx.fillRect(0, 0, w, h);   // fade
    for (let i = 0; i < 4200; i++) { const x = rand() * w, y = rand() * h, l = 5 + rand() * 9; ctx.strokeStyle = rand() < 0.6 ? C.hairDark + '66' : C.hairLight + '55'; ctx.lineWidth = 1.4; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + (rand() - 0.5) * 3, y + l); ctx.stroke(); }   // fine buzzed fade
  });
  // tilted so the front edge sits high (forehead clear, hairline behind the quiff roots) and the back drops to the nape
  const cap = toonMesh(new THREE.SphereGeometry(R * 1.02, 48, 28, 0, Math.PI * 2, 0, Math.PI * 0.5), toonMat('#ffffff', { map: capTex, soft: true }));
  cap.rotation.x = -0.95; hair.add(cap);
  // sideburn notches in front of the ears
  for (const s of [-1, 1]) { const sb = toonMesh(new THREE.BoxGeometry(0.035, R * 0.26, R * 0.12), toonMat(C.hairDark), { outlineScale: 0.6 }); const p = sph(-4, s * 84, R * 1.02); sb.position.copy(p); sb.rotation.y = s * 0.2; hair.add(sb); }

  const mats = (seed) => [toonMat('#ffffff', { map: bladeTex(C, seed), soft: true }), toonMat(C.hairDark), toonMat(C.hair)];
  const mA = mats(31), mB = mats(37), mC = mats(41);
  const add = (pts, w, o = {}, m = mA) => hair.add(blade(pts.map(([el, az, r]) => sph(el, az, r * R)), w * R, m, { cup: 0.3, thick: 0.05, ...o }));
  resetSeed(9);
  // 1) the quiff: narrow clumps rising off the forehead at different heights, curling up and back (separate chunks, not a sheet)
  for (let i = 0; i < 9; i++) {
    const az = -40 + i * 10 + (rand() - 0.5) * 4, j = (rand() - 0.5) * 8, top = 82 + rand() * 10, rr = 1.24 + rand() * 0.1;
    add([[44 + rand() * 4, az * 1.05, 0.98], [58, az + j, 1.14], [70, az * 0.85 + j, rr], [top, az * 0.5 + j, rr - 0.02]], 0.2 + rand() * 0.06, { bend: (rand() - 0.5) * 0.1 * R }, [mA, mB, mC][i % 3]);
  }
  // 2) second row on top: shorter, tips flicking back
  for (let i = 0; i < 7; i++) {
    const az = -45 + i * 15 + (rand() - 0.5) * 8;
    add([[62, az, 0.98], [76, az * 1.05, 1.15], [88, az * 1.2 + 25, 1.18]], 0.26, { bend: (rand() - 0.5) * 0.1 * R }, i % 2 ? mC : mA);
  }
  // 3) crown + back: longer clumps lying back and down over the short back, tips separating at the fade
  for (let i = 0; i < 12; i++) {
    const az = 62 + i * 21 + (rand() - 0.5) * 8;
    add([[80, az * 0.5, 0.99], [60, az, 1.09], [34, az + (rand() - 0.5) * 8, 1.1], [18 + rand() * 10, az + (rand() - 0.5) * 12, 1.06]], 0.3, { cup: 0.22 }, [mB, mC, mA][i % 3]);
  }
  // 4) a few loose flicks breaking the quiff silhouette
  for (const [az, el] of [[-26, 92], [8, 96], [30, 88]]) add([[70, az, 1.0], [84, az + 6, 1.26], [el, az + 18, 1.38]], 0.12, { cup: 0.2, thick: 0.03 }, mB);
  return hair;
}
