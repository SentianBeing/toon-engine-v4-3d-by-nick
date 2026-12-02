// Casual summer outfit: coral crew-neck tee with a heart print, high-waist denim
// shorts with belt + rolled cuffs, crew socks, sneakers. Fits the slim female body.
import * as THREE from 'three';
import { toonMat, toonMesh, canvasTex, inkPath, curve, resetSeed } from '../toon.js';
import { latheBody, limb, sneaker } from '../parts.js';

export const TEE_COLORS = {
  tee: '#ff8b8f', teeDark: '#e8676e', teeLine: '#b8434c', print: '#ffffff',
  denim: '#5f86d4', denimDark: '#4569b4', denimLine: '#d9e4ff', belt: '#7a4a2c', buckle: '#f2c94c',
  sock: '#f6f6f3', sockStripe: '#2fb3a3', shoe: '#f4f5f7', shoeAccent: '#2fb3a3',
};

export function buildTeeOutfit(J, p, colors = {}) {
  const C = { ...TEE_COLORS, ...colors };
  const T = p.torsoLen;

  // ---- tee ----
  const teeTex = canvasTex(1024, 1024, (ctx, w, h) => {
    resetSeed(52);
    ctx.fillStyle = C.tee; ctx.fillRect(0, 0, w, h);
    const cx = w * 0.5;
    // heart print, hand inked
    ctx.save(); ctx.translate(cx, h * 0.42);
    const heart = curve(t => { const a = t * Math.PI * 2; return [16 * Math.sin(a) ** 3 * 5.2, -(13 * Math.cos(a) - 5 * Math.cos(2 * a) - 2 * Math.cos(3 * a) - Math.cos(4 * a)) * 5.2]; }, 60);
    inkPath(ctx, heart, { width: 6, color: C.teeLine, close: true, fill: C.print });
    inkPath(ctx, [[-30, -20], [-16, -34]], { width: 7, color: C.tee });          // little shine
    ctx.restore();
    for (const dx of [-250, 250]) inkPath(ctx, [[cx + dx, h * 0.15], [cx + dx, h]], { width: 2.5, color: C.teeLine }); // side seams
    // a couple of soft fold lines near the tuck
    for (const dx of [-90, -30, 60]) inkPath(ctx, [[cx + dx, h * 0.97], [cx + dx * 1.3, h * 0.8]], { width: 2.5, color: C.teeDark, jitter: 2 });
  });
  const torso = latheBody([
    [0.0, 0.0], [0.245, 0.0], [0.255, 0.15], [0.262, 0.45], [0.275, 0.72], [0.27, 0.86], [0.225, 0.95], [0.1, 1.0], [0.0, 1.0],
  ].map(([r, y]) => [r, y * T]), toonMat('#ffffff', { map: teeTex }), { zScale: 0.72 });
  torso.position.y = -T * 0.5;
  J.chest.add(torso);
  // ribbed crew neck
  const collar = toonMesh(new THREE.TorusGeometry(0.098, 0.022, 10, 36), toonMat(C.teeDark), { outlineScale: 0.8 });
  collar.rotation.x = Math.PI / 2 + 0.12; collar.scale.set(1, 0.8, 1); collar.position.set(0, T * 0.485, 0.012);
  J.chest.add(collar);
  // short sleeves following the upper arm
  for (const s of ['L', 'R']) {
    const sleeve = limb(0.104, 0.11, C.tee, { taper: 1.06 });
    sleeve.position.y = 0.02; J['shoulder_' + s].add(sleeve);
    const hem = toonMesh(new THREE.TorusGeometry(0.106, 0.016, 8, 28), toonMat(C.teeDark), { outlineScale: 0.7 });
    hem.rotation.x = Math.PI / 2; hem.position.y = -0.19; J['shoulder_' + s].add(hem);
  }

  // ---- denim shorts (high waist, tee tucked in) ----
  const denimTex = canvasTex(1024, 512, (ctx, w, h) => {
    resetSeed(61);
    ctx.fillStyle = C.denim; ctx.fillRect(0, 0, w, h);
    const cx = w * 0.5, dash = (pts) => { ctx.setLineDash([10, 9]); inkPath(ctx, pts, { width: 2.5, color: C.denimLine, jitter: 0.5 }); ctx.setLineDash([]); };
    dash([[cx + 28, h * 0.18], [cx + 30, h * 0.66], [cx, h * 0.8]]);            // fly stitching
    inkPath(ctx, [[cx, h * 0.15], [cx, h * 0.85]], { width: 3, color: C.denimDark });
    for (const s of [-1, 1]) dash(curve(t => [cx + s * (110 + t * 120), h * 0.2 + Math.sin(t * Math.PI * 0.5) * h * 0.25], 10)); // front pockets
    for (let i = 0; i < 6; i++) inkPath(ctx, [[(i + 0.5) / 6 * w, h * 0.12], [(i + 0.5) / 6 * w, h * 0.22]], { width: 7, color: C.denimDark }); // belt loops
  });
  const shorts = latheBody([[0.0, -0.18], [0.285, -0.18], [0.282, -0.08], [0.268, 0.04], [0.258, 0.13], [0.0, 0.13]],
    toonMat('#ffffff', { map: denimTex }), { zScale: 0.8 });
  shorts.position.y = p.pelvisH;
  J.hips.add(shorts);
  // belt + buckle
  const belt = toonMesh(new THREE.CylinderGeometry(0.262, 0.265, 0.035, 48, 1, true).scale(1, 1, 0.82), toonMat(C.belt, { side: THREE.DoubleSide }), { outlineScale: 0.7 });
  belt.position.y = p.pelvisH + 0.095; J.hips.add(belt);
  const buckle = toonMesh(new THREE.BoxGeometry(0.06, 0.045, 0.015), toonMat(C.buckle), { outlineScale: 0.6 });
  buckle.position.set(0, p.pelvisH + 0.095, 0.22); J.hips.add(buckle);
  // leg openings with rolled cuffs, following the thighs
  for (const s of ['L', 'R']) {
    const leg = toonMesh(new THREE.CylinderGeometry(0.128, 0.142, 0.24, 24, 1, true).translate(0, -0.1, 0), toonMat(C.denim, { side: THREE.DoubleSide }));
    J['hip_' + s].add(leg);
    const cuff = toonMesh(new THREE.TorusGeometry(0.142, 0.028, 10, 28), toonMat(C.denimDark), { outlineScale: 0.8 });
    cuff.rotation.x = Math.PI / 2; cuff.position.y = -0.22; J['hip_' + s].add(cuff);
  }
}

// crew socks + sneakers, attached per leg
export function teeLegwear(J, p, s, colors = {}) {
  const C = { ...TEE_COLORS, ...colors };
  const sockTex = canvasTex(256, 256, (ctx, w, h) => {
    ctx.fillStyle = C.sock; ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = C.sockStripe; ctx.fillRect(0, h * 0.1, w, h * 0.1); ctx.fillRect(0, h * 0.3, w, h * 0.07);
  });
  const sock = toonMesh(new THREE.CylinderGeometry(0.076, 0.074, 0.2, 24, 1, true).translate(0, -0.1, 0), toonMat('#ffffff', { map: sockTex, side: THREE.DoubleSide }));
  sock.position.y = -p.shin + 0.14;
  J['knee_' + s].add(sock);
  const shoe = sneaker({ upper: C.shoe, sole: C.shoeAccent, lace: '#ffffff', len: 0.34, w: 0.15, h: 0.13 });
  shoe.position.set(0, -p.ankleH, 0.04);
  J['ankle_' + s].add(shoe);
}
